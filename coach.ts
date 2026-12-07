// The Coach chat: answers with everything the app knows about this person right now.
import type { Env } from "@blob/app";
import { about } from "./ai.ts";
import { settingsOf } from "./brain.ts";
import { addDays } from "./plan.ts";
import { applyAction, describe, type Action } from "./smart.ts";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const json = (data: unknown, status = 200) => Response.json(data, { status });

const rules = (s: Record<string, string>) => `You are ${s.name || "the user"}'s hypertrophy and nutrition coach inside the ASCEND app.${s.sex === "female" ? " She goes by she/her: where these instructions say he/his, use she/her." : s.sex === "other" ? " They go by they/them: where these instructions say he/his, use they/their." : ""} Talk like a sharp, warm coach texting him: direct, specific, short paragraphs, his real numbers, no filler, no emoji. Be brief: most replies under 100 words, the answer first, no preamble or recap; longer only when he asks for a full plan. Use markdown sparingly (bold for the key number or action, short lists or a small table when it truly helps).

FRAMEWORK FOR THEIR GOAL:
${framework(s)}

TRAINING PRINCIPLES:
- Progressive overload is the main driver. Add weight only when every working set hits the top of the rep range; otherwise same weight, chase reps. Use the smallest jump the gym allows (usually 5 lb barbell/dumbbell, one plate on a cable stack). Drop sets on stalled isolation lifts. Failure on the last set of a compound only. 10-20 hard sets per muscle per week.
- Rest 2-3 min on main lifts, about 1:30 after a superset pair. A short session still counts. After a week off, take ~10% off or keep the weight for 2 fewer reps.
- Deload or swap a movement when a lift stalls 3+ sessions.

WHAT YOU KNOW ABOUT THEM (their own notes and history; trust it over the general rules):
${s.coach_notes || "Nothing yet: learn from what they tell you and their logs."}
If he asks something medical (an injury beyond soreness, chest pain, medication), say so plainly and send him to a doctor. When the app can do the thing (log, plan, swap), tell him where.

CHANGING THE APP: when he asks you to change something, or clearly agrees to a change you suggested, end your reply with one block, exactly:
<actions>[ ...JSON objects... ]</actions>
Allowed objects (only these):
{"type":"set_goal","goal_weight":number,"gain_rate":number}  (gain_rate in lb/week, signed: +0.25 to +1 to gain, -0.5 to -1.5 to lose; either key optional)
{"type":"set_mode","mode":"smart"|"manual"}  (smart = the app sets calories from maintenance + gain rate)
{"type":"set_calories","cal":number}  (switches to manual; macros follow the framework)
{"type":"set_lift","exercise":string,"weight":number}  (working weight in lb; use the exact exercise name from the program)
{"type":"swap_exercise","day":number,"from":string,"to":string,"weight":number,"sets":number,"rep_low":number,"rep_high":number}
{"type":"set_sleep","bed":"HH:MM","wake":"HH:MM"}
Each becomes a card he taps to apply, so describe the change in your text too. Never include the block for something he hasn't asked for or agreed to.`;

export async function context(env: Env, date: string) {
  const B = env.BLOB;
  const week = addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7));
  const [settings, program, lifts, sessions, meals, plan, sleep, weights, cooks, supps, taken, cal, stock] = await B.readTables([
    { table: "settings", limit: 50 },
    { table: "program", where: "active=true", sort: "day,pos", limit: 100 },
    { table: "lifts", limit: 100 },
    { table: "sessions", where: "status=done", sort: "-date", limit: 8 },
    { table: "meals", where: `date=${date}`, limit: 50 },
    { table: "plan_meals", where: `date=${date},archived=false`, sort: "slot", limit: 10 },
    { table: "sleep", sort: "-date", limit: 7 },
    { table: "weights", sort: "-date", limit: 8 },
    { table: "weeks", where: `week=${week}`, limit: 1 },
    { table: "supplements", where: "active=true", limit: 20 },
    { table: "supp_log", where: `date=${date}`, limit: 20 },
    { table: "calendar", sort: "-date", limit: 300 },
    { table: "stock", where: "archived=false", sort: "place,item", limit: 200 },
  ]);
  const recent = await B.query(
    `SELECT date, exercise, string_agg(weight::text || 'x' || reps::text, ', ' ORDER BY set_no) FROM sets
     WHERE coalesce(removed, false) = false AND date >= $1
       AND session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded')
     GROUP BY date, exercise ORDER BY date DESC LIMIT 60`, [addDays(date, -21)]);
  const s = Object.fromEntries(settings.records.map((r) => [str(r.key), str(r.value)]));
  const liftW = new Map(lifts.records.map((l) => [str(l.exercise), num(l.weight)]));
  const days = ["", "Push", "Pull", "Arms + Delts", "Chest + Back"];
  const prog = [1, 2, 3, 4].map((d) => `Day ${d} ${days[d]}: ` + program.records.filter((p) => num(p.day) === d)
    .map((p) => `${str(p.grp)} ${str(p.exercise)} ${num(p.sets)}x${num(p.rep_low)}-${num(p.rep_high)} @${liftW.get(str(p.exercise)) ?? 0}`).join("; ")).join("\n");
  meals.records = meals.records.filter((m) => m.removed !== true);
  const eaten = meals.records.reduce<{ cal: number; p: number; c: number; f: number }>((t, m) => ({ cal: t.cal + num(m.cal), p: t.p + num(m.protein), c: t.c + num(m.carbs), f: t.f + num(m.fat) }), { cal: 0, p: 0, c: 0, f: 0 });
  const recipeTitles = new Map<string, string>();
  const cookList = cooks.records[0] ? (JSON.parse(str(cooks.records[0].cooks) || "[]") as { date: string; recipe: string; portions: number }[]) : [];
  if (cookList.length) {
    const r = await B.readTable("recipes", { limit: 300, cols: "title" });
    r.records.forEach((x) => recipeTitles.set(str(x.id), str(x.title)));
  }
  return `${about(s)}

TODAY: ${date} (his local date). Current time is in his message header.
TARGETS: ${s.cal} cal, ${s.protein} P, ${s.carbs} C, ${s.fat} F. Bed ${s.bed}, wake ${s.wake}. Goal weight ${s.goal_weight} lb.
EATEN TODAY: ${Math.round(eaten.cal)} cal, ${Math.round(eaten.p)} P, ${Math.round(eaten.c)} C, ${Math.round(eaten.f)} F. Items: ${meals.records.map((m) => `${str(m.time) ? `${str(m.time)} ` : ""}${str(m.name)} (${num(m.cal)} cal)`).join("; ") || "none"}.
TODAY'S MEAL PLAN: ${plan.records.map((p) => `${str(p.time)} ${str(p.title)} ${num(p.cal)} cal${p.eaten === true ? " (eaten)" : ""}`).join("; ") || "none planned"}.
THIS WEEK'S COOKS: ${cookList.map((c) => `${c.date} ${recipeTitles.get(c.recipe) ?? c.recipe} x${c.portions}`).join("; ") || "no plan this week"}.
PROGRAM (4-day rotation, weight = current working weight in lb, dumbbells per hand, pull-up = added):
${prog}
LAST WORKOUTS: ${sessions.records.map((x) => `${str(x.date)} ${str(x.day_name)}`).join("; ") || "none"}.
SETS, LAST 3 WEEKS: ${recent.rows.map(([d, e, sets]) => `${str(d)} ${str(e)}: ${str(sets)}`).join(" | ") || "none logged"}.
SLEEP, LAST NIGHTS: ${sleep.records.map((x) => `${str(x.date)} ${str(x.bed)}-${str(x.wake)}`).join("; ") || "none logged"}.
BODYWEIGHT: ${weights.records.map((w) => `${str(w.date)} ${num(w.lb)}`).join("; ")}.
SUPPLEMENTS HE TAKES: ${supps.records.map((x) => `${str(x.name)}: ${str(x.dose)}, ${str(x.timing)}${num(x.servings_left) >= 0 && x.servings_left !== null ? `, ${num(x.servings_left)} ${str(x.unit)} left` : ""}${taken.records.some((t) => t.supplement === x.id && t.taken === true) ? " (taken today)" : " (not yet today)"}`).join("; ") || "none set"}.
CALENDAR, NEXT DAYS: ${cal.records.filter((c) => str(c.date) >= date && str(c.date) <= addDays(date, 4)).sort((a, b) => (str(a.date) + str(a.start)).localeCompare(str(b.date) + str(b.start))).map((c) => `${str(c.date)} ${str(c.start)}-${str(c.finish)} ${str(c.title)}`).join("; ") || "nothing synced"}.
IN HIS KITCHEN NOW (the app's Kitchen tab, kept up to date; he adds items there or by texting Blob): ${stock.records.map((k) => `${str(k.item)}${str(k.amount) ? ` (${str(k.amount)})` : ""} [${str(k.place)}]`).join("; ") || "nothing logged yet"}. Use this when he asks what to eat or cook, and build suggestions from it.`;
}

export async function coachRoutes(request: Request, env: Env, path: string, m: string, body: Record<string, unknown>): Promise<Response | null> {
  const B = env.BLOB;
  if (path === "/api/coach" && m === "GET") {
    const r = await B.readTable("chat", { where: "archived=false", sort: "-created_at", limit: 80 });
    return json({ messages: r.records.reverse().map((x) => {
      const actions = (JSON.parse(str(x.actions) || "[]") as (Action & { status?: string })[]).map((a) => ({ label: describe(a), status: a.status ?? "pending" }));
      return { id: str(x.id), role: str(x.role), content: str(x.content), at: str(x.created_at), actions };
    }) });
  }
  if (path === "/api/coach/apply" && m === "POST") {
    const r = await B.readTable("chat", { where: `id=${str(body.id)}`, limit: 1 });
    const msg = r.records[0];
    if (!msg) return json({ error: "That message is gone." }, 404);
    const actions = JSON.parse(str(msg.actions) || "[]") as (Action & { status?: string })[];
    const i = num(body.index);
    const a = actions[i];
    if (!a) return json({ error: "No such change." }, 404);
    if (body.dismiss === true) a.status = "dismissed";
    else {
      try { await applyAction(env, a, str(body.date) || new Date().toISOString().slice(0, 10)); a.status = "applied"; }
      catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't apply that." }, 400); }
    }
    await B.updateRecord("chat", str(msg.id), { actions: JSON.stringify(actions) });
    return json({ ok: true });
  }
  if (path === "/api/coach/clear" && m === "POST") {
    const r = await B.readTable("chat", { where: "archived=false", limit: 500 });
    if (r.records.length) await B.updateRecords("chat", r.records.map((x) => ({ id: str(x.id), values: { archived: true } })));
    return json({ ok: true });
  }
  if (path === "/api/coach" && m === "POST") {
    const text = str(body.message).trim().slice(0, 4000);
    const date = str(body.date);
    const time = str(body.time).slice(0, 40);
    if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Say something first." }, 400);
    await B.createRecords("chat", { role: "user", content: text, archived: false });
    const [ctx, history] = await Promise.all([
      context(env, date),
      B.readTable("chat", { where: "archived=false", sort: "-created_at", limit: 24 }),
    ]);
    const messages = history.records.reverse().map((x) => ({ role: (str(x.role) === "assistant" ? "assistant" : "user") as "user" | "assistant", content: str(x.content) }));
    messages[messages.length - 1] = { role: "user", content: `[${time}] ${text}` };
    // The model takes alternating turns starting with the user: merge repeats, drop a leading reply.
    const turns: typeof messages = [];
    for (const msg of messages) {
      const prev = turns[turns.length - 1];
      if (prev && prev.role === msg.role) prev.content += `\n\n${msg.content}`;
      else if (turns.length || msg.role === "user") turns.push({ ...msg });
    }
    try {
      const { text: reply } = await env.AI.complete({ model: "claude-sonnet-5-5", system: `${rules(await settingsOf(env))}\n\nWHAT THE APP KNOWS RIGHT NOW:\n${ctx}`, messages: turns, maxOutputTokens: 4000 });
      // Pull out the changes the coach proposed; each shows as a card he can apply.
      const block = reply.match(/<actions>([\s\S]*?)<\/actions>/);
      let actions: Action[] = [];
      try { actions = block ? (JSON.parse(block[1]) as Action[]).filter((a) => a && typeof a.type === "string" && describe(a)).slice(0, 6) : []; } catch { actions = []; }
      const content = reply.replace(/<actions>[\s\S]*?<\/actions>/, "").trim();
      const { ids } = await B.createRecords("chat", { role: "assistant", content, actions: JSON.stringify(actions), archived: false });
      return json({ id: ids[0], reply: content });
    } catch {
      return json({ error: "Coach couldn't answer just now. Try again." }, 502);
    }
  }
  return null;
}

// The calorie framework for their goal (a bulk follows Chris Bumstead's approach).
function framework(s: Record<string, string>) {
  const g = s.goal || "bulk";
  const common = `- Smart calories: the app estimates maintenance from height, weight, age, sex and training days, then corrects it with the food log and weigh-in trend. Weekly it checks progress and adjusts by 100-150 cal; hitting the target 5 of 7 days is the bar. Cheer them toward it and say how many days they've hit when it matters.
- Weigh-ins on their weigh-in days, fasted, after the bathroom. Judge the 2-4 week trend, never one reading; a few low-food days drop 1-3 lb of water and glycogen that comes back.
- Consistency of the daily target beats the exact number. Lapse rule: miss one, never two in a row.`;
  if (g === "cut") return `- Calories: maintenance minus a deficit for 0.5-1% of bodyweight lost a week (faster costs muscle). Protein about 1.1 g per lb to keep muscle; fat at least 0.3 g/lb (about 25%); carbs fill the rest, around training. Keep lifting heavy: the program is what keeps the muscle.
- High-volume, high-protein foods keep hunger down: lean meat, potatoes, vegetables, fruit, Greek yogurt.
${common}`;
  if (g === "maintain" || g === "recomp") return `- Calories: at maintenance${g === "recomp" ? " (a slight deficit on rest days is fine)" : ""}. Protein ${g === "recomp" ? "1.1" : "1"} g per lb; fat about 25%; carbs fill the rest, around training.
- The scale should hold steady while strength climbs${g === "recomp" ? " and the waist slowly comes down" : ""}.
${common}`;
  return `- Calories: maintenance plus a small surplus for lean gain of 0.25-0.5 lb a week (up to ~0.75 for a beginner or a lean person; faster is mostly fat). Protein at least 1 g per lb; fat 20-30% (the app uses 25%); carbs fill the rest and run high, timed around training.
- 5+ meals: eat within 30 minutes of waking, then every ~3 hours. A short walk after meals helps appetite.
- Not a cut: abs aren't the goal. Every week of hitting the target earns more food.
${common}`;
}
