// Supplements, progress check-ins, calendar, program reviews and the Sunday recap.
import type { Env } from "@blob/app";
import { addDays } from "./plan.ts";
import { context } from "./coach.ts";
import { describe, type Action } from "./smart.ts";
import { note } from "./brain.ts";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const json = (data: unknown, status = 200) => Response.json(data, { status });
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const VOICE = "You are their hypertrophy and nutrition coach inside the ASCEND app (who they are and their goal are in what the app knows; use their pronouns). Write like a coach texting them: direct, warm, their real numbers, no emoji.";

async function ask(env: Env, date: string, prompt: string) {
  const ctx = await context(env, date);
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5", system: `${VOICE}\n\nWHAT THE APP KNOWS:\n${ctx}`,
    messages: [{ role: "user", content: prompt }], maxOutputTokens: 4000,
  });
  return text.trim();
}

/** The program review lands in the Coach chat, so its proposed changes get Apply buttons. */
export async function programReview(env: Env, date: string, focus: string) {
  const volume = await env.BLOB.query(
    `SELECT exercise, count(*), max(weight) FROM sets WHERE coalesce(removed, false) = false AND date >= $1
       AND session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded') GROUP BY exercise ORDER BY count(*) DESC LIMIT 40`,
    [addDays(date, -42)]);
  const s = await env.BLOB.readTable("settings", { limit: 100 });
  const set = Object.fromEntries(s.records.map((r) => [str(r.key), str(r.value)]));
  const reply = await ask(env, date, `Run his program review (you do one every 4-6 weeks). ${focus}
Sets per exercise over the last 6 weeks (count, top weight): ${volume.rows.map(([e, c, w]) => `${str(e)} ${num(c)} sets, top ${num(w)}`).join("; ") || "almost nothing logged in the app yet"}.
Where he trains now: ${set.location || "home"}; gym: ${set.gym || "full commercial gym"}; kitchen: ${set.kitchen || "home kitchen"}.
Cover: what's progressing, what's stalled, weekly sets per muscle vs 10-20 (and any priorities in their notes), whether any muscle group is missing from the rotation, and a lighter week if he's been grinding. Keep it under 150 words, then propose concrete program changes as an <actions> block (swap_exercise, set_lift), at most 5.`);
  const block = reply.match(/<actions>([\s\S]*?)<\/actions>/);
  let actions: Action[] = [];
  try { actions = block ? (JSON.parse(block[1]) as Action[]).filter((a) => a && typeof a.type === "string" && describe(a)).slice(0, 6) : []; } catch { actions = []; }
  const content = `**Program review, ${date}**\n\n${reply.replace(/<actions>[\s\S]*?<\/actions>/, "").trim()}`;
  await env.BLOB.createRecords("chat", { role: "assistant", content, actions: JSON.stringify(actions), archived: false });
  await env.BLOB.upsertRecord("settings", "key", { key: "last_review", value: date });
  return content;
}

export async function sundayRecap(env: Env, date: string) {
  const have = await env.BLOB.readTable("insights", { where: `kind=recap,date=${date}`, limit: 1 });
  if (have.records.length) return null;
  const text = await ask(env, date, `It's Sunday evening. Write his week-in-review, under 45 words, plain sentences, only the numbers that matter: workouts done vs planned (with the best lift), calories hit on how many days and the average, weight trend, sleep wake-ups vs 8:30, supplements consistency, then the one focus for next week. Honest, encouraging, no fluff.`);
  if (text) await note(env, date, "recap", "Your week", text);
  return text;
}

async function guideFor(env: Env, date: string, name: string, dose: string) {
  return ask(env, date, `He just added "${name}" (${dose || "dose not given"}) to his supplements. In under 45 words: what it does for his bulk, the dose and timing that fit his day, what to watch for, and if it's not worth it for him, say so plainly. If it needs a doctor's OK, say that.`);
}

export async function extrasRoutes(request: Request, env: Env, path: string, m: string, body: Record<string, unknown>): Promise<Response | null> {
  const B = env.BLOB;
  const url = new URL(request.url);
  if (path === "/api/extras" && m === "GET") {
    const date = url.searchParams.get("date");
    if (!isDate(date)) return json({ error: "Bad date." }, 400);
    const [supps, taken, progress, calendar, notes] = await B.readTables([
      { table: "supplements", sort: "name", limit: 50 },
      { table: "supp_log", where: `date=${date}`, limit: 50 },
      { table: "progress", sort: "-date", limit: 12 },
      { table: "calendar", sort: "-date", limit: 300 },
      { table: "insights", where: "kind=recap", sort: "-date", limit: 1 },
    ]);
    const KEY = ["Barbell Bench Press", "Dumbbell Incline Bench Press", "Lat Pulldown", "Cable Row", "Dumbbell Shoulder Press", "EZ-Bar Curl"];
    const liftRows = await B.query(
      `SELECT exercise, date, max(weight) FROM sets WHERE coalesce(removed, false) = false AND date >= $1
         AND session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded')
         AND exercise IN ('Barbell Bench Press','Dumbbell Incline Bench Press','Lat Pulldown','Cable Row','Dumbbell Shoulder Press','EZ-Bar Curl')
       GROUP BY exercise, date ORDER BY date`, [addDays(date, -150)]);
    const lifts: Record<string, { date: string; weight: number }[]> = {};
    for (const [e, d, w] of liftRows.rows) (lifts[str(e)] ??= []).push({ date: str(d), weight: num(w) });
    const takenIds = new Set(taken.records.filter((t) => t.taken === true).map((t) => str(t.supplement)));
    return json({
      supplements: supps.records.map((x) => ({
        id: str(x.id), name: str(x.name), dose: str(x.dose), timing: str(x.timing), slot: num(x.slot), per_day: num(x.per_day) || 1,
        unit: str(x.unit), active: x.active === true, servings_left: x.servings_left === null || x.servings_left === undefined ? -1 : num(x.servings_left),
        guide: str(x.guide), taken: takenIds.has(str(x.id)),
      })),
      progress: progress.records.map((p) => ({ id: str(p.id), date: str(p.date), weight: num(p.weight), arm: num(p.arm), chest: num(p.chest), waist: num(p.waist), thigh: num(p.thigh), photo: str(p.photo), notes: str(p.notes) })),
      calendar: calendar.records.filter((c) => str(c.date) >= date && str(c.date) <= addDays(date, 14)).sort((a, b) => (str(a.date) + str(a.start)).localeCompare(str(b.date) + str(b.start))).map((c) => ({ date: str(c.date), start: str(c.start), end: str(c.finish), title: str(c.title), kind: str(c.kind) })),
      lifts: KEY.filter((k) => (lifts[k]?.length ?? 0) >= 2).map((k) => ({ name: k, points: lifts[k] })),
      recap: notes.records[0] ? { date: str(notes.records[0].date), body: str(notes.records[0].body) } : null,
    });
  }
  if (path === "/api/supps" && m === "POST") {
    const name = str(body.name).trim().slice(0, 80);
    if (!name) return json({ error: "Name the supplement." }, 400);
    const have = await B.readTable("supplements", { where: `name=${name}`, limit: 1 });
    const values: Record<string, unknown> = { name };
    for (const k of ["dose", "timing", "unit"]) if (typeof body[k] === "string") values[k] = str(body[k]).slice(0, 120);
    for (const k of ["slot", "per_day", "servings_left"]) if (body[k] !== undefined) values[k] = num(body[k]);
    if (typeof body.active === "boolean") values.active = body.active;
    if (!have.records[0]) {
      const date = isDate(body.date) ? body.date : new Date().toISOString().slice(0, 10);
      values.guide = await guideFor(env, date, name, str(body.dose)).catch(() => "");
      values.active = values.active ?? true;
      values.slot = values.slot ?? 1; values.per_day = values.per_day ?? 1; values.servings_left = values.servings_left ?? -1;
    }
    await B.upsertRecord("supplements", "name", values);
    return json({ ok: true });
  }
  const take = path.match(/^\/api\/supps\/([^/]+)\/take$/);
  if (take && m === "POST") {
    if (!isDate(body.date)) return json({ error: "Bad date." }, 400);
    const s = (await B.readTable("supplements", { where: `id=${take[1]}`, limit: 1 })).records[0];
    if (!s) return json({ error: "No such supplement." }, 404);
    const taken = body.taken !== false;
    await B.upsertRecord("supp_log", "key", { key: `${body.date}:${take[1]}`, date: body.date, supplement: take[1], name: str(s.name), taken });
    const left = num(s.servings_left);
    if (s.servings_left !== null && left >= 0) await B.updateRecord("supplements", take[1], { servings_left: Math.max(0, left + (taken ? -1 : 1) * (num(s.per_day) || 1)) });
    return json({ ok: true });
  }
  if (path === "/api/progress" && m === "POST") {
    if (!isDate(body.date)) return json({ error: "Bad date." }, 400);
    const photo = str(body.photo);
    if (photo && (!photo.startsWith("data:image/") || photo.length > 600000)) return json({ error: "That photo is too big." }, 400);
    await B.upsertRecord("progress", "date", {
      date: body.date, weight: num(body.weight), arm: num(body.arm), chest: num(body.chest), waist: num(body.waist), thigh: num(body.thigh),
      ...(photo ? { photo } : {}), notes: str(body.notes).slice(0, 500),
    });
    return json({ ok: true });
  }
  if (path === "/api/review/program" && m === "POST") {
    const date = isDate(body.date) ? body.date : new Date().toISOString().slice(0, 10);
    try { return json({ review: await programReview(env, date, str(body.focus).slice(0, 400)) }); }
    catch { return json({ error: "The review couldn't run just now. Try again." }, 502); }
  }
  if (path === "/api/recap" && m === "POST") {
    const date = isDate(body.date) ? body.date : new Date().toISOString().slice(0, 10);
    try { return json({ recap: await sundayRecap(env, date) }); } catch { return json({ error: "No recap right now." }, 502); }
  }
  return null;
}
