// Coach-written notes (daily, after a workout) and the changes the coach can make for him.
import type { Env } from "@blob/app";
import { context } from "./coach.ts";
import { applyTargets, setSettings, note, settingsOf } from "./brain.ts";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

const VOICE = "You are their hypertrophy and nutrition coach inside the ASCEND app (who they are and their goal are in what the app knows; use their pronouns). Write like a coach texting them: direct, warm, their real numbers, no emoji, no headings, no lists unless asked.";

export async function dailyNote(env: Env, date: string, clock: string) {
  const have = await env.BLOB.readTable("insights", { where: `kind=daily,date=${date}`, limit: 5 });
  if (have.records.some((r) => str(r.body).trim())) return null;
  const ctx = await context(env, date);
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5",
    system: `${VOICE}\n\nWHAT THE APP KNOWS:\n${ctx}`,
    messages: [{ role: "user", content: `It's ${clock}. Write today's note for the top of his app: ONE short sentence, under 18 words, the single most useful thing for today. Cover the one or two things that matter most today (the workout and weights to hit, the meal timing, or a sleep fix), using his numbers. If yesterday or recent days slipped, name it plainly once and move on.` }],
    maxOutputTokens: 4000,
  });
  if (!text.trim()) throw new Error("Empty note.");
  await note(env, date, "daily", "Today", text.trim());
  return text.trim();
}

/** Lifts that haven't added weight or reps over their last three sessions. */
export async function stalls(env: Env, exercises: string[]) {
  const out: string[] = [];
  for (const ex of exercises.slice(0, 10)) {
    const r = await env.BLOB.query(
      `SELECT date, max(weight), sum(reps) FROM sets WHERE exercise = $1 AND coalesce(removed, false) = false
         AND session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded')
       GROUP BY date ORDER BY date DESC LIMIT 3`, [ex]);
    if (r.rows.length < 3) continue;
    const [a, b, c] = r.rows.map(([, w, reps]) => ({ w: num(w), reps: num(reps) }));
    if (a.w <= c.w && a.reps <= c.reps && b.w <= c.w) out.push(ex);
  }
  return out;
}

export async function workoutReview(env: Env, date: string, summary: string) {
  const ctx = await context(env, date);
  const { text } = await env.AI.complete({
    model: "claude-sonnet-5-5",
    system: `${VOICE}\n\nWHAT THE APP KNOWS:\n${ctx}`,
    messages: [{ role: "user", content: `He just finished a workout. ${summary}\nWrite his post-workout note: 2 short sentences, under 40 words. Say what went well with numbers, what to do next session (especially for any stalled lift: a drop set on the last set, a rep target, or a swap), and what to eat in the next hour.` }],
    maxOutputTokens: 4000,
  });
  if (!text.trim()) throw new Error("Empty review.");
  await note(env, date, "workout", "After your workout", text.trim());
  return text.trim();
}

export type Action = Record<string, unknown> & { type: string };

export function describe(a: Action) {
  switch (a.type) {
    case "set_goal": return [a.goal_weight ? `Goal weight ${num(a.goal_weight)} lb` : "", a.gain_rate ? `gain ${num(a.gain_rate)} lb/week` : ""].filter(Boolean).join(", ");
    case "set_mode": return a.mode === "smart" ? "Let the app set calories (smart targets)" : "Set calories by hand";
    case "set_calories": return `Calories ${num(a.cal).toLocaleString()} a day`;
    case "set_lift": return `${str(a.exercise)}: ${num(a.weight)} lb`;
    case "swap_exercise": return `Day ${num(a.day)}: ${str(a.from)} → ${str(a.to)}`;
    case "set_sleep": return `Bed ${str(a.bed)}, up ${str(a.wake)}`;
    default: return "";
  }
}

export async function applyAction(env: Env, a: Action, today: string) {
  const B = env.BLOB;
  switch (a.type) {
    case "set_goal": {
      const v: Record<string, number> = {};
      if (num(a.goal_weight) >= 120 && num(a.goal_weight) <= 260) v.goal_weight = num(a.goal_weight);
      if (num(a.gain_rate) >= 0.1 && num(a.gain_rate) <= 1.5) v.gain_rate = num(a.gain_rate);
      await setSettings(env, v);
      await applyTargets(env, today, "New goal.");
      return;
    }
    case "set_mode":
      await setSettings(env, { targets_mode: a.mode === "smart" ? "smart" : "manual" });
      await applyTargets(env, today, a.mode === "smart" ? "Smart targets on." : "Manual targets.");
      return;
    case "set_calories": {
      const cal = Math.round(num(a.cal) / 50) * 50;
      if (cal < 1800 || cal > 5000) throw new Error("That calorie number looks off.");
      await setSettings(env, { targets_mode: "manual", cal });
      await applyTargets(env, today, "Calories set by hand.");
      return;
    }
    case "set_lift": {
      const ex = str(a.exercise);
      const have = await B.readTable("lifts", { where: `exercise=${ex}`, limit: 1 });
      if (!have.records[0]) throw new Error(`No lift named ${ex}.`);
      await B.updateRecord("lifts", str(have.records[0].id), { weight: num(a.weight) });
      return;
    }
    case "swap_exercise": {
      const rows = await B.readTable("program", { where: `day=${num(a.day)},active=true`, limit: 50 });
      const row = rows.records.find((r) => str(r.exercise).toLowerCase() === str(a.from).toLowerCase());
      if (!row) throw new Error(`${str(a.from)} isn't on day ${num(a.day)}.`);
      const to = str(a.to).slice(0, 80);
      await B.updateRecord("program", str(row.id), {
        exercise: to, sets: num(a.sets) || num(row.sets), rep_low: num(a.rep_low) || num(row.rep_low), rep_high: num(a.rep_high) || num(row.rep_high),
      });
      const lift = await B.readTable("lifts", { where: `exercise=${to}`, limit: 1 });
      if (!lift.records[0]) await B.createRecords("lifts", { exercise: to, weight: num(a.weight), step: 5 });
      else if (num(a.weight)) await B.updateRecord("lifts", str(lift.records[0].id), { weight: num(a.weight) });
      return;
    }
    case "set_sleep": {
      const ok = (t: unknown) => /^\d{2}:\d{2}$/.test(str(t));
      const v: Record<string, string> = {};
      if (ok(a.bed)) v.bed = str(a.bed);
      if (ok(a.wake)) v.wake = str(a.wake);
      await setSettings(env, v);
      return;
    }
    default:
      throw new Error("Unknown change.");
  }
}

export { settingsOf };
