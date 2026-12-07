// Eating program routes: recipes, weekly plans and the grocery list.
import type { Env } from "@blob/app";
import { buildWeek, buildGrocery, addDays, type Recipe, type Cook } from "./plan.ts";
import { choosePlan, writeRecipe, recipeMacros, tasteIdeas } from "./ai.ts";
import { QUICK, QUICK_STEPS } from "./seed.ts";
import { readStock, addStock, covers } from "./kitchen.ts";
import { tidyGrocery } from "./grocery-ai.ts";
export { saveWeek };

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const json = (data: unknown, status = 200) => Response.json(data, { status });
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const parse = <T>(s: unknown, fallback: T): T => { try { return JSON.parse(str(s)) as T; } catch { return fallback; } };

type Row = Record<string, unknown>;
const toRecipe = (r: Row): Recipe & { description: string; favorite: boolean; steps: unknown[]; notes: string; source: string; image: string } => ({
  id: str(r.id), title: str(r.title), servings: Math.max(1, num(r.servings)), description: str(r.description),
  ingredients: parse(r.ingredients, []), steps: parse(r.steps, []), notes: str(r.notes),
  cal: num(r.cal), protein: num(r.protein), carbs: num(r.carbs), fat: num(r.fat), favorite: r.favorite === true, source: str(r.source), image: str(r.image),
});

async function settings(env: Env) {
  const s = await env.BLOB.readTable("settings", { limit: 50 });
  return Object.fromEntries(s.records.map((r) => [str(r.key), str(r.value)]));
}

// The recipe library is shared; each person's favorites and hidden recipes are their own (settings).
async function marks(env: Env) {
  const s = await settings(env);
  const list = (k: string) => new Set((s[k] ?? "").split(",").filter(Boolean));
  return { fav: list("fav_recipes"), hidden: list("hidden_recipes") };
}
async function allRecipes(env: Env) {
  const [r, mk] = await Promise.all([env.BLOB.readTable("recipes", { where: "archived=false", sort: "title", limit: 300 }), marks(env)]);
  return r.records.filter((x) => !mk.hidden.has(str(x.id))).map((x) => ({ ...toRecipe(x), favorite: mk.fav.has(str(x.id)) }));
}

let lastError = "";
async function fillMacros(env: Env, list: ReturnType<typeof toRecipe>[]) {
  // One at a time: the model refuses bursts of parallel calls.
  lastError = "";
  const updates: { id: string; values: { cal: number; protein: number; carbs: number; fat: number } }[] = [];
  for (const r of list.filter((r) => !r.cal).slice(0, 6)) {
    try {
      const m = await recipeMacros(env, r);
      if (!m.cal) continue;
      Object.assign(r, m);
      updates.push({ id: r.id, values: m });
    } catch (e) { lastError = e instanceof Error ? e.message : String(e); }
  }
  if (updates.length) await env.BLOB.updateRecords("recipes", updates);
  return updates.length;
}

const stockStamp = (stock: { id: string; place: string }[]) => stock.map((k) => `${k.id}:${k.place}`).sort().join(",");

/** Re-plan a week's no-cook meals when his kitchen has changed since it was planned (same cooks). */
export async function refitWeek(env: Env, week: string) {
  const w = (await env.BLOB.readTable("weeks", { where: `week=${week}`, limit: 1 })).records[0];
  const cooks = w ? parse<Cook[]>(w.cooks, []) : [];
  if (!w || !cooks.length) return false;
  const stamp = stockStamp(await readStock(env));
  if (str(w.stock_seen) === stamp) return false;
  await saveWeek(env, week, cooks, str(w.outs).split(",").filter(Boolean), {});
  return true;
}

async function saveWeek(env: Env, week: string, cooks: Cook[], outs: string[], extra: Row) {
  const B = env.BLOB;
  const [s, recipes, oldMeals, oldGrocery, stock] = await Promise.all([
    settings(env), allRecipes(env),
    B.readTable("plan_meals", { where: `week=${week},archived=false`, limit: 100 }),
    B.readTable("grocery", { where: `week=${week},archived=false,extra=false`, limit: 300 }),
    readStock(env),
  ]);
  const byId = new Map(recipes.map((r) => [r.id, r]));
  await fillMacros(env, cooks.map((c) => byId.get(c.recipe)).filter((r): r is NonNullable<typeof r> => !!r));
  const meals = buildWeek({ weekStart: week, cooks, outs, wake: s.wake ?? "08:30", calTarget: num(s.cal) || 3400, recipes: byId, has: (name) => stock.some((k) => covers(k.item, name)), extras: (s.quick_extras ?? "").split(",").filter(Boolean) });
  // buildWeek sets each cook's portions to what it covers; drop cooks it skipped (two on one day).
  cooks = cooks.filter((c) => c.portions > 0);
  const grocery = buildGrocery(meals, byId, cooks);
  const archive = (rows: Row[]) => rows.map((r) => ({ id: str(r.id), values: { archived: true } }));
  // Keep what was already eaten this week.
  const eaten = new Map(oldMeals.records.filter((m) => m.eaten === true).map((m) => [`${str(m.date)}:${num(m.slot)}`, m]));
  if (oldMeals.records.length) await B.updateRecords("plan_meals", archive(oldMeals.records.filter((m) => m.eaten !== true)));
  if (oldGrocery.records.length) await B.updateRecords("grocery", archive(oldGrocery.records));
  const fresh = meals.filter((m) => !eaten.has(`${m.date}:${m.slot}`));
  if (fresh.length) await B.createRecords("plan_meals", fresh.map((m) => ({ ...m, week, eaten: false, archived: false })));
  if (grocery.length) await B.createRecords("grocery", grocery.map((g) => ({ ...g, week, checked: false, extra: false, archived: false })));
  await B.upsertRecord("weeks", "week", { week, cooks: JSON.stringify(cooks), outs: outs.join(","), stock_seen: stockStamp(stock), tidy_seen: "", ...extra });
}

export async function eatRoutes(request: Request, env: Env, path: string, m: string, body: Row): Promise<Response | null> {
  const B = env.BLOB;
  const url = new URL(request.url);

  if (path === "/api/eat" && m === "GET") {
    const week = url.searchParams.get("week");
    if (!isDate(week)) return json({ error: "Bad week." }, 400);
    const [meta, meals, grocery, recipes] = await B.readTables([
      { table: "weeks", where: `week=${week}`, limit: 1 },
      { table: "plan_meals", where: `week=${week},archived=false`, sort: "date,slot", limit: 100 },
      { table: "grocery", where: `week=${week},archived=false`, sort: "sort", limit: 300 },
      { table: "recipes", where: "archived=false", sort: "title", limit: 300 },
    ]);
    const mk = await marks(env);
    recipes.records = recipes.records.filter((x) => !mk.hidden.has(str(x.id))).map((x) => ({ ...x, favorite: mk.fav.has(str(x.id)) }));
    const w = meta.records[0];
    const stock = await readStock(env);
    const tidied = !!w && str(w.tidy_seen) !== "" && str(w.tidy_seen) === (stockStamp(stock) || "empty");
    return json({
      stock,
      week, cooks: w ? parse(w.cooks, []) : [], outs: w ? str(w.outs).split(",").filter(Boolean) : [], why: str(w?.why), notes: str(w?.notes),
      meals: meals.records.map((r) => ({
        id: str(r.id), date: str(r.date), slot: num(r.slot), time: str(r.time), kind: str(r.kind), title: str(r.title),
        recipe: str(r.recipe), cal: num(r.cal), protein: num(r.protein), carbs: num(r.carbs), fat: num(r.fat), eaten: r.eaten === true,
        quick: str(r.quick), scale: num(r.scale) || 1,
      })),
      quick: QUICK.map((q) => ({ key: q.key, title: q.title, buy: q.buy, fixed: !!q.fixed, steps: QUICK_STEPS[q.key] ?? [] })),
      // "have" = something in his kitchen covers it, so he can skip buying it.
      tidy: tidied, groceryTotal: tidied ? num(w?.grocery_total) : 0, budget: (await settings(env)).grocery_budget ?? "",
      grocery: grocery.records.map((g) => ({
        id: str(g.id), item: str(g.item), amount: str(g.amount), aisle: str(g.aisle), checked: g.checked === true, note: str(g.note), price: num(g.price),
        have: g.checked !== true ? str(g.have) || (tidied || str(g.aisle) === "Added" ? "" : stock.find((k) => covers(k.item, str(g.item)))?.item ?? "") : "",
      })),
      recipes: recipes.records.map((r) => {
        const x = toRecipe(r);
        return { id: x.id, title: x.title, description: x.description, servings: x.servings, cal: x.cal, protein: x.protein, carbs: x.carbs, fat: x.fat, favorite: x.favorite, image: str(r.image), timers: (x.steps as { timer?: number }[]).filter((s) => s.timer).length };
      }),
    });
  }

  const one = path.match(/^\/api\/recipes\/([^/]+)$/);
  if (one && m === "GET") {
    const r = await B.readTable("recipes", { where: `id=${one[1]}`, limit: 1 });
    return r.records[0] ? json(toRecipe(r.records[0])) : json({ error: "No such recipe." }, 404);
  }
  if (one && m === "PATCH") {
    const mk = await marks(env);
    const id = one[1];
    if (typeof body.favorite === "boolean") { if (body.favorite) mk.fav.add(id); else mk.fav.delete(id); }
    if (typeof body.archived === "boolean") { if (body.archived) mk.hidden.add(id); else mk.hidden.delete(id); }
    await B.upsertRecord("settings", "key", { key: "fav_recipes", value: [...mk.fav].join(",") });
    await B.upsertRecord("settings", "key", { key: "hidden_recipes", value: [...mk.hidden].join(",") });
    return json({ ok: true });
  }
  if (path === "/api/taste/ideas" && m === "POST") {
    const list = await allRecipes(env);
    try {
      return json({ ideas: await tasteIdeas(env, await settings(env), list.map((r) => r.title), Math.min(8, Math.max(1, num(body.count) || 6))) });
    } catch { return json({ error: "Couldn't come up with ideas just now." }, 502); }
  }
  if (path === "/api/recipes/macros" && m === "POST") {
    return json({ filled: await fillMacros(env, await allRecipes(env)), error: lastError });
  }
  if (path === "/api/recipes" && m === "POST") {
    const ask = str(body.ask).trim().slice(0, 600);
    if (!ask) return json({ error: "Say what you want to cook." }, 400);
    try {
      const r = await writeRecipe(env, await settings(env), ask);
      const values = { ...r, ingredients: JSON.stringify(r.ingredients), steps: JSON.stringify(r.steps), source: "ai" };
      // Rewrite an existing recipe in place, so plans that use it keep pointing at it.
      if (typeof body.replace === "string" && /^r_[0-9a-f]+$/.test(body.replace)) {
        await B.updateRecord("recipes", body.replace, values);
        return json({ id: body.replace, title: r.title });
      }
      const { ids } = await B.createRecords("recipes", { ...values, favorite: false, archived: false });
      return json({ id: ids[0], title: r.title }, 201);
    } catch (e) {
      return json({ error: "Couldn't write that recipe. Try again.", reason: e instanceof Error ? e.message.slice(0, 200) : "" }, 502);
    }
  }

  if (path === "/api/weeks/generate" && m === "POST") {
    const week = body.week;
    if (!isDate(week)) return json({ error: "Bad week." }, 400);
    const cookDays = (Array.isArray(body.cookDays) ? body.cookDays : []).map(num).filter((d) => d >= 0 && d <= 6);
    if (!cookDays.length) return json({ error: "Pick at least one cook day." }, 400);
    const outs = (Array.isArray(body.outs) ? body.outs : []).map(str).filter((o) => /^\d{4}-\d{2}-\d{2}:[1-5]$/.test(o));
    const notes = str(body.notes).slice(0, 600);
    // Dishes he asked for by name, each on a day (0-6) or anywhere (-1). A dish with a day makes it a cook day.
    const wants = (Array.isArray(body.dishes) ? body.dishes : []).map((d: Row) => ({ name: str(d.name).trim().slice(0, 80), day: Number.isInteger(d.day) ? Number(d.day) : -1 }))
      .filter((d: { name: string }) => d.name).slice(0, 7) as { name: string; day: number }[];
    for (const w of wants) if (w.day >= 0 && w.day <= 6 && !cookDays.includes(w.day)) cookDays.push(w.day);
    const [s, recipes, recent, stock] = await Promise.all([
      settings(env), allRecipes(env),
      B.query(`SELECT DISTINCT title FROM plan_meals WHERE kind = 'cook' AND date >= $1 AND date < $2`, [addDays(week, -14), week]),
      readStock(env),
    ]);
    let plan;
    for (let attempt = 0; attempt < 2 && !plan; attempt++) {
      try {
        plan = await choosePlan(env, { settings: s, library: recipes, cookDays, notes: [
          wants.length ? `HE ASKED FOR THESE DISHES, include every one (use a library id if one matches closely, else "NEW: <dish>"): ${wants.map((w) => `${w.name}${w.day >= 0 ? ` on day ${w.day}` : " (any cook day)"}`).join("; ")}.` : "",
          notes,
        ].filter(Boolean).join(" "), recent: recent.rows.map(([t]) => str(t)), stock: stock.map((k) => `${k.amount ? k.amount + " " : ""}${k.item} (${k.place})`) });
      } catch { /* one more try */ }
    }
    if (!plan) return json({ error: "Couldn't plan the week just now. Try again." }, 502);
    const ids = new Set(recipes.map((r) => r.id));
    const cooks: Cook[] = [];
    const byTitle = new Map(recipes.map((r) => [r.title.toLowerCase(), r.id]));
    for (const c of plan.cooks.slice(0, 7)) {
      // Accept a title for an id, and snap a day it wasn't given to the nearest cook day.
      let id = ids.has(c.recipe) ? c.recipe : byTitle.get(c.recipe.toLowerCase()) ?? c.recipe;
      if (!cookDays.includes(c.day)) c.day = [...cookDays].sort((a, b) => Math.abs(a - c.day) - Math.abs(b - c.day))[0];
      if (!ids.has(id) && /^NEW:/i.test(id)) {
        try {
          const r = await writeRecipe(env, s, id.replace(/^NEW:\s*/i, ""));
          const made = await B.createRecords("recipes", { ...r, ingredients: JSON.stringify(r.ingredients), steps: JSON.stringify(r.steps), source: "ai", favorite: false, archived: false });
          id = made.ids[0];
          ids.add(id);
        } catch { continue; }
      }
      if (ids.has(id)) cooks.push({ date: addDays(week, c.day), recipe: id, portions: c.portions });
    }
    // Make sure each requested dish made it in, on its day; write it if the plan skipped it.
    const words = (t: string) => t.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length > 3);
    const titleOf = (id: string) => recipes.find((r) => r.id === id)?.title ?? "";
    const matches = (id: string, name: string) => { const a = words(titleOf(id)), b = words(name); return b.filter((w) => a.includes(w)).length >= Math.max(1, Math.ceil(b.length / 2)); };
    for (const w of wants) {
      const found = cooks.find((c) => matches(c.recipe, w.name));
      const date = w.day >= 0 ? addDays(week, w.day) : found?.date;
      if (found && (w.day < 0 || found.date === date)) continue;
      if (found && date) { const other = cooks.find((c) => c.date === date && c !== found); if (other) other.date = found.date; found.date = date; continue; }
      let id = recipes.find((r) => matches(r.id, w.name))?.id;
      if (!id) {
        try {
          const r = await writeRecipe(env, s, `${w.name}, as an oven tray-bake in a disposable foil tin tray if it works that way`);
          id = (await B.createRecords("recipes", { ...r, ingredients: JSON.stringify(r.ingredients), steps: JSON.stringify(r.steps), source: "ai", favorite: false, archived: false })).ids[0];
          recipes.push({ ...r, id, favorite: false, source: "ai", description: r.description, image: "" } as never);
        } catch { continue; }
      }
      const target = date ?? addDays(week, cookDays.find((d) => !cooks.some((c) => c.date === addDays(week, d))) ?? cookDays[0]);
      const i = cooks.findIndex((c) => c.date === target);
      if (i >= 0) cooks[i] = { date: target, recipe: id, portions: 2 }; else cooks.push({ date: target, recipe: id, portions: 2 });
    }
    if (!cooks.length) return json({ error: "The plan came back empty. Try again.", got: plan.cooks }, 502);
    await saveWeek(env, week, cooks, outs, { why: plan.why, notes, cook_days: cookDays.join(",") });
    return json({ ok: true, why: plan.why });
  }

  if (path === "/api/weeks/clear" && m === "POST") {
    const week = body.week;
    if (!isDate(week)) return json({ error: "Bad week." }, 400);
    const [meals, grocery] = await B.readTables([
      { table: "plan_meals", where: `week=${week},archived=false,eaten=false`, limit: 100 },
      { table: "grocery", where: `week=${week},archived=false`, limit: 300 },
    ]);
    const off = (rows: Row[]) => rows.map((r) => ({ id: str(r.id), values: { archived: true } }));
    if (meals.records.length) await B.updateRecords("plan_meals", off(meals.records));
    if (grocery.records.length) await B.updateRecords("grocery", off(grocery.records));
    await B.upsertRecord("weeks", "week", { week, cooks: "[]", outs: "", why: "" });
    return json({ ok: true });
  }

  if (path === "/api/weeks/build" && m === "POST") {
    const week = body.week;
    if (!isDate(week)) return json({ error: "Bad week." }, 400);
    const cooks = (Array.isArray(body.cooks) ? body.cooks : []).map((c: Row) => ({ date: str(c.date), recipe: str(c.recipe), portions: Math.max(1, num(c.portions)) })).filter((c: Cook) => isDate(c.date) && c.recipe);
    const outs = (Array.isArray(body.outs) ? body.outs : []).map(str);
    await saveWeek(env, week, cooks, outs, {});
    return json({ ok: true });
  }

  const pm = path.match(/^\/api\/plan_meals\/([^/]+)$/);
  if (pm && m === "PATCH") {
    const r = (await B.readTable("plan_meals", { where: `id=${pm[1]}`, limit: 1 })).records[0];
    if (!r) return json({ error: "No such meal." }, 404);
    const values: Row = {};
    if (typeof body.slot_time === "string" && /^\d{2}:\d{2}$/.test(body.slot_time)) values.time = body.slot_time;
    if (typeof body.eaten === "boolean" && body.eaten !== (r.eaten === true)) {
      if (body.eaten) {
        const time = typeof body.time === "string" && /^\d{2}:\d{2}$/.test(body.time) ? body.time : str(r.time);
        const { ids } = await B.createRecords("meals", { date: str(r.date), name: str(r.title), cal: num(r.cal), protein: num(r.protein), carbs: num(r.carbs), fat: num(r.fat), removed: false, time });
        values.meal_id = ids[0];
      } else if (r.meal_id) {
        await B.updateRecord("meals", str(r.meal_id), { removed: true });
        values.meal_id = "";
      }
      values.eaten = body.eaten;
    }
    if (typeof body.quick === "string") {
      const q = QUICK.find((x) => x.key === body.quick);
      if (q) Object.assign(values, { kind: "quick", quick: q.key, scale: 1, recipe: "", title: q.title, cal: q.cal, protein: q.protein, carbs: q.carbs, fat: q.fat });
    }
    if (body.out === true) Object.assign(values, { kind: "out", title: "Eating out", recipe: "", quick: "", cal: 0, protein: 0, carbs: 0, fat: 0 });
    await B.updateRecord("plan_meals", pm[1], values);
    return json({ ok: true });
  }

  const g = path.match(/^\/api\/grocery\/([^/]+)$/);
  if (g && m === "PATCH") {
    const values: Row = {};
    if (typeof body.checked === "boolean") values.checked = body.checked;
    if (typeof body.archived === "boolean") values.archived = body.archived;
    await B.updateRecord("grocery", g[1], values);
    // Bought it: it's in the kitchen now (unless he ticked it because he already had it).
    if (body.checked === true && body.stock !== false) {
      const row = (await B.readTable("grocery", { where: `id=${g[1]}`, limit: 1 })).records[0];
      if (row && str(row.aisle) !== "Pantry") await addStock(env, [{ item: str(row.item), amount: str(row.amount) }], new Date().toLocaleDateString("en-CA", { timeZone: "America/Detroit" }));
    }
    return json({ ok: true });
  }
  // Simplify the week's list with what he has (runs once per plan or kitchen change).
  if (path === "/api/grocery/tidy" && m === "POST") {
    const week = body.week;
    if (!isDate(week)) return json({ error: "Bad week." }, 400);
    const [w, rows, stock, s, recipes] = await Promise.all([
      B.readTable("weeks", { where: `week=${week}`, limit: 1 }).then((r) => r.records[0]),
      B.readTable("grocery", { where: `week=${week},archived=false,extra=false`, limit: 300 }),
      readStock(env), settings(env), allRecipes(env),
    ]);
    if (!w) return json({ error: "Plan the week first." }, 400);
    const stamp = stockStamp(stock);
    if (str(w.tidy_seen) === (stamp || "empty")) return json({ ok: true, already: true });
    // Rebuild from the raw sums so a second tidy doesn't simplify an already-simplified list.
    const cooks = parse<Cook[]>(w.cooks, []);
    const byId = new Map(recipes.map((r) => [r.id, r]));
    const meals = (await B.readTable("plan_meals", { where: `week=${week},archived=false`, limit: 100 })).records.map((r) => ({ kind: str(r.kind), quick: str(r.quick), scale: num(r.scale) || 1 }));
    const raw = buildGrocery(meals as never, byId, cooks);
    const quickTitles = [...new Set((await B.readTable("plan_meals", { where: `week=${week},archived=false,kind=quick`, limit: 100 })).records.map((r) => str(r.title)).filter((t) => t && !t.startsWith("Optional")))];
    const dishes = [...cooks.map((c) => byId.get(c.recipe)?.title ?? "").filter(Boolean), ...quickTitles.map((t) => `${t} (no-cook breakfast/snack: keep its ingredients, e.g. protein powder, chia, berries, unless the kitchen covers them)`)];
    let tidy;
    try {
      tidy = await tidyGrocery(env, s, raw, stock.map((k) => `${k.item}${k.amount ? ` (${k.amount})` : ""}`), dishes);
    } catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't simplify the list." }, 502); }
    const wasChecked = new Set(rows.records.filter((g) => g.checked === true).map((g) => str(g.item).toLowerCase()));
    if (rows.records.length) await B.updateRecords("grocery", rows.records.map((g) => ({ id: str(g.id), values: { archived: true } })));
    const fresh = [
      ...tidy.buy.map((x, i) => ({ week, item: x.item, amount: x.amount, aisle: x.aisle, note: x.note, price: x.price, have: "", sort: i, checked: wasChecked.has(x.item.toLowerCase()), extra: false, archived: false })),
      ...tidy.have.map((x, i) => ({ week, item: x.item, amount: "", aisle: "Have", note: "", have: x.using || "in your kitchen", sort: 500 + i, checked: false, extra: false, archived: false })),
    ];
    if (fresh.length) await B.createRecords("grocery", fresh);
    await B.updateRecord("weeks", str(w.id), { tidy_seen: stamp || "empty", grocery_total: tidy.total });
    return json({ ok: true, buy: tidy.buy.length, have: tidy.have.length });
  }
  if (path === "/api/grocery" && m === "POST") {
    const item = str(body.item).trim().slice(0, 80);
    if (!isDate(body.week) || !item) return json({ error: "Name the item." }, 400);
    await B.createRecords("grocery", { week: body.week, item, amount: str(body.amount).slice(0, 30), aisle: "Added", sort: 999, checked: false, extra: true, archived: false });
    return json({ ok: true }, 201);
  }
  return null;
}
