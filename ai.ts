import type { Env } from "@blob/app";
import type { Ingredient } from "./plan.ts";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

function parseJson(text: string): unknown {
  const body = text.replace(/```(?:json)?/g, "");
  const starts = [...body.matchAll(/[[{]/g)].map((m) => m.index ?? 0).slice(0, 5);
  for (const start of starts) {
    const close = body[start] === "[" ? "]" : "}";
    // Try the widest span first, then shrink to each earlier closing bracket.
    for (let end = body.lastIndexOf(close); end > start; end = body.lastIndexOf(close, end - 1)) {
      try { return JSON.parse(body.slice(start, end + 1)); } catch { /* keep shrinking */ }
    }
  }
  throw new Error("No JSON in the answer.");
}

// Who the person is, built from their own profile (the setup screens and Settings): goal, body,
// targets, kitchen and anything they or their coach noted. Nothing here is about one person.
const GOAL_TEXT: Record<string, string> = { bulk: "building muscle on a lean bulk", cut: "losing fat while keeping muscle", maintain: "maintaining weight while getting stronger", recomp: "a body recomposition (lose fat, gain muscle at about the same weight)" };
const ftin = (inches: number) => `${Math.floor(inches / 12)}'${Math.round((inches % 12) * 10) / 10}"`;
function profile(s: Record<string, string>) {
  const h = Number(s.height_in || 0), goal = GOAL_TEXT[s.goal || "bulk"] ?? GOAL_TEXT.bulk;
  const pron = s.sex === "female" ? "She (she/her; where these instructions say he/his, use she/her)" : s.sex === "other" ? "They (they/them; where these instructions say he/his, use they/their)" : "He";
  return `The person: ${s.name || "the user"}, ${s.age ? `${s.age} years old, ` : ""}${h ? `${ftin(h)}, ` : ""}${s.weight ? `~${s.weight} lb, ` : ""}${goal}${s.goal_weight ? ` toward ${s.goal_weight} lb` : ""}. ${pron}. Targets per day: ${s.cal ?? "?"} calories, ${s.protein ?? "?"} g protein, ${s.carbs ?? "?"} g carbs, ${s.fat ?? "?"} g fat, over ${s.meals_per_day || "5"} meals about 3 hours apart. Trains ${s.train_days || "4"} days a week${s.experience ? ` (${s.experience})` : ""}. Kitchen: ${s.kitchen || "a home kitchen with an oven and stovetop"}; the app's style is simple oven tray-bakes in disposable foil tin trays, stored in the fridge in them and eaten from them, unless a dish is clearly better in a pan.${s.situation ? ` Life: ${s.situation}.` : ""}${s.grocery_budget ? ` Groceries: ${s.store || "a regular store"}, about $${s.grocery_budget} a week, so favor budget-friendly proteins and staples (larger cuts bought at once, frozen veg, dry rice and pasta).` : ""}${s.profile_note ? ` ${s.profile_note}` : ""}`;
}

const tasteLine = (s: Record<string, string>) => {
  try {
    const t = JSON.parse(s.taste || "") as Record<string, unknown>;
    const list = (k: string) => (Array.isArray(t[k]) ? (t[k] as string[]).join(", ") : "");
    return `HIS TASTE (he chose this; design around it): cuisines he loves: ${list("cuisines") || "not set"}; proteins: ${list("proteins") || "not set"}; spice: ${String(t.spice || "medium")}; dishes he loves: ${String(t.loves || "")}; won't eat: ${String(t.dislikes || "")}.\n`;
  } catch { return ""; }
};

export const about = (s: Record<string, string>) =>
  tasteLine(s) + (s.location || s.gym ? `WHERE HE IS NOW: ${s.location || "home"}. Gym: ${s.gym || "full commercial gym"}. Plan around these.\n` : "") +
  profile(s);

export async function estimateFood(env: Env, text: string, known: string, clock = "") {
  const { text: out } = await env.AI.complete({
    system: `You estimate food macros. Answer with only a JSON array: [{"name": string, "cal": number, "protein": number, "carbs": number, "fat": number, "time": "HH:MM" or ""}], one item per food or dish, grams for macros, whole numbers. Use typical US portions unless amounts are given. "time" is when he ate it, 24-hour, only if the text says or implies an earlier time ("this morning" = 09:00 unless a time is given, "for lunch" = 12:30, "last night" belongs to yesterday so use ""); otherwise "". It is now ${clock || "unknown"}. When a food matches one of his saved foods, use its numbers exactly:\n${known}`,
    messages: [{ role: "user", content: text }],
    maxOutputTokens: 1500,
  });
  const items = parseJson(out);
  if (!Array.isArray(items)) return [];
  return items.slice(0, 12).map((it: Record<string, unknown>) => ({
    name: str(it.name).slice(0, 120), cal: Math.round(num(it.cal)), protein: Math.round(num(it.protein)),
    carbs: Math.round(num(it.carbs)), fat: Math.round(num(it.fat)), time: /^\d{2}:\d{2}$/.test(str(it.time)) ? str(it.time) : "",
  }));
}

export async function recipeMacros(env: Env, r: { title: string; servings: number; ingredients: Ingredient[]; description: string }) {
  const list = r.ingredients.map((i) => `${i.amount ?? ""} ${i.unit} ${i.name}`.trim()).join("\n");
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5",
    system: `Estimate the macros of ONE serving of this recipe (the whole recipe makes ${r.servings} serving${r.servings === 1 ? "" : "s"}). If the description states calories or protein per serving, use those. Reply with a single JSON object and nothing else, no prose or code fence: {"cal": number, "protein": number, "carbs": number, "fat": number}.`,
    prompt: `${r.title}\n${r.description}\n\nIngredients:\n${list}\n\nJSON only.`,
    maxOutputTokens: 600,
  });
  // Read each number by its key, so stray prose or a second object can't break it.
  const pick = (k: string) => Math.round(num(text.match(new RegExp(`"${k}"\\s*:\\s*([\\d.]+)`))?.[1]));
  return { cal: pick("cal"), protein: pick("protein"), carbs: pick("carbs"), fat: pick("fat") };
}

export type Choice = { day: number; recipe: string; portions: number };

export async function choosePlan(env: Env, opts: {
  settings: Record<string, string>; library: { id: string; title: string; cal: number; protein: number; carbs: number; fat: number; servings: number; source?: string; favorite?: boolean }[];
  cookDays: number[]; notes: string; recent: string[]; stock?: string[];
}) {
  const lib = opts.library.map((r) => `${r.id} | ${r.source === "ai" || r.source === "chef" ? "★ " : ""}${r.favorite ? "♥ " : ""}${r.title} | recipe as written makes ${r.servings} portion${r.servings === 1 ? "" : "s"} | per portion ${r.cal} cal ${r.protein}P ${r.carbs}C ${r.fat}F`).join("\n");
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5",
    system: `${about(opts.settings)}\n\nYou plan his cooking for one week (days numbered 0=Mon to 6=Sun). Default to oven tray-bakes made in a disposable foil tin tray and stored in it: anything chicken, potatoes, roasted veg, salmon or cod, meatballs, baked pasta always go in the oven. Only pick a stovetop dish when it is clearly better in a pan (a seared steak, smash burgers, fried rice). Pick exactly one dish for each of his cook days, and never two on one day. Each cook is 2-3 portions: dinner that night and lunch the next day, plus a 3rd portion when the next day isn't a cook day; the app sets portions itself, so use 2. Strongly prefer ★ dishes (chef-written, the most flavorful) and ♥ favorites; use the plainer older ones only for variety. Pick dishes from his library by id, favor variety and lean protein, avoid repeating what he cooked recently unless he asks, and follow his notes. If his notes ask for something new that isn't in the library, use the id "NEW: <short dish name>" and it will be written for him.\n\nAnswer only JSON: {"cooks": [{"day": number, "recipe": string, "portions": number}], "why": string (one plain sentence)}`,
    prompt: `Cook days: ${opts.cookDays.join(", ")}\nIn his kitchen now (cook from these first so he buys less, fridge proteins and produce before they spoil; a NEW dish built around them is fine): ${opts.stock?.length ? opts.stock.join("; ") : "nothing logged"}\nNotes: ${opts.notes || "none"}\nRecently cooked: ${opts.recent.join(", ") || "nothing logged"}\n\nLibrary:\n${lib}`,
    maxOutputTokens: 2500,
  });
  // Read each cook object on its own, so a cut-off or chatty answer still yields the cooks.
  const found = [...text.matchAll(/\{[^{}]*"recipe"[^{}]*\}/g)].map((m) => { try { return JSON.parse(m[0]) as Record<string, unknown>; } catch { return null; } });
  const out = { cooks: found.filter((c): c is Record<string, unknown> => !!c), why: text.match(/"why"\s*:\s*"((?:[^"\\]|\\.)*)"/)?.[1] ?? "" };
  const cooks: Choice[] = out.cooks.slice(0, 10).map((c) => ({
    day: Math.min(6, Math.max(0, Math.round(num(c.day)))), recipe: str(c.recipe), portions: Math.min(8, Math.max(1, Math.round(num(c.portions)))),
  }));
  return { cooks, why: str(out.why) };
}

export async function writeRecipe(env: Env, settings: Record<string, string>, ask: string) {
  const system = `${about(settings)}\n\nYou are a Michelin-starred chef working with a world-class sports nutritionist. Start from the dish he asks for and keep its soul: the same flavors and feel he loves, rebuilt (leaner cuts, smarter fats, bigger carb portion, right portion size) so one portion lands near ${Math.round(Number(settings.cal || 2900) * 0.3 / 10) * 10} cal with 45-60 g protein. Write one simple but genuinely flavorful recipe he can batch-cook in 30-45 minutes, designed for the oven in a disposable foil tin tray: protein, carb and veg roast or bake together in the tray (a sheet-pan or tray-bake style dish), the same tray goes in the fridge with the other portions and he eats straight out of it, so no pans to wash. Rice or grains: bake them covered in the tray with the liquid, or use microwave pouches. Use the stovetop only when a dish truly needs it, and then just one pan. Nothing fiddly to prep: jarred minced garlic or garlic powder, never fresh cloves; ginger paste, never fresh ginger; bottled lemon or lime juice; no garnish-only herbs (parsley, cilantro, scallions) unless they ARE the sauce. Flavor from smart shortcuts: a quick sauce or glaze, a spice rub or marinade, jarred flavor bombs (chili crisp, pesto, gochujang, harissa, tzatziki, miso, hot honey), pickled onions, herbs, citrus, a real sear. Never bland. Lean protein, 45-60 g protein and lots of carbs per portion, fat under ~25 g. At most 10 ingredients beyond salt, pepper and oil; at most 7 steps; reheats well for 3 days. Reply in exactly this plain format, nothing else:
TITLE: <name>
DESC: <time> · <portions> portions · ~<cal> cal, <protein> g protein each
SERVINGS: <number>
MACROS: <cal>, <protein>, <carbs>, <fat>   (per portion)
INGREDIENTS:
- <amount> | <unit or blank> | <ingredient>
STEPS:
- <2-4 word title> | <one short instruction naming the ingredients, exact temps and times> | <timer seconds or 0>
NOTES: <one line on storing and reheating>`;
  let lastErr = "";
  for (const model of ["claude-sonnet-5-5", "claude-haiku-5-5", "claude-sonnet-5-5"]) {
    const res = await env.AI.complete({ model, system, messages: [{ role: "user", content: ask }], maxOutputTokens: 4096 });
    const text = res.text ?? "";
    const field = (k: string) => text.match(new RegExp(`^${k}:\\s*(.+)$`, "m"))?.[1]?.trim() ?? "";
    const block = (k: string) => (text.split(new RegExp(`^${k}:\\s*$`, "m"))[1] ?? "").split(/^[A-Z]+:/m)[0];
    const ingredients = block("INGREDIENTS").split("\n").filter((l) => l.trim().startsWith("-")).slice(0, 20).map((l, n) => {
      const [amount, unit, name] = l.replace(/^\s*-\s*/, "").split("|").map((x) => x.trim());
      const a = Number(amount);
      return { id: String(n + 1).padStart(4, "0"), name: name || unit || amount, amount: Number.isFinite(a) && amount !== "" ? a : null, unit: name ? unit ?? "" : "" };
    });
    const steps = block("STEPS").split("\n").filter((l) => l.trim().startsWith("-")).slice(0, 12).map((l) => {
      const [title, content, timer] = l.replace(/^\s*-\s*/, "").split("|").map((x) => x.trim());
      return { title: title ?? "", content: content ?? title ?? "", timer: Math.round(num(timer)) };
    });
    const [cal, protein, carbs, fat] = field("MACROS").split(",").map((x) => Math.round(num(x.trim())));
    // NOTES is the last line, so its absence means the answer was cut off mid-steps.
    if (field("TITLE") && ingredients.length && steps.length >= 3 && /^NOTES:/m.test(text)) {
      return {
        title: field("TITLE").slice(0, 120), description: field("DESC").slice(0, 300), servings: Math.max(1, Math.round(num(field("SERVINGS"))) || 2),
        ingredients, steps, notes: field("NOTES").slice(0, 500), cal: cal || 0, protein: protein || 0, carbs: carbs || 0, fat: fat || 0,
      };
    }
    lastErr = `${model}: ${res.stop_reason}, ${text.length} chars`;
  }
  throw new Error(`Recipe came back empty (${lastErr}).`);
}

/** Dish ideas from his taste profile, each something he'd crave, to be written as recipes. */
export async function tasteIdeas(env: Env, settings: Record<string, string>, have: string[], count: number) {
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5",
    system: `${about(settings)}\nYou are a Michelin-starred chef and sports nutritionist planning his rotation. Suggest dishes he'd genuinely crave from his taste profile, simple to batch-cook in the oven in a disposable foil tin tray, that can be made to fit a bulk (lean protein, big carbs). Mix his cuisines and proteins. Skip anything he already has: ${have.join("; ")}.`,
    messages: [{ role: "user", content: `Give ${count} dish ideas, one per line, each a short appetizing description (under 15 words). No numbering, nothing else.` }],
    maxOutputTokens: 2000,
  });
  return text.split("\n").map((l) => l.replace(/^[-*\d.)\s]+/, "").trim()).filter((l) => l.length > 8).slice(0, count);
}
