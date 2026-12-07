// The app's judgment: calorie and macro targets from the CBUM framework, adjusted by what the
// scale and the food log actually show, plus the weekly check and the insights it writes.
import type { Env } from "@blob/app";
import { addDays } from "./plan.ts";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const round = (n: number, to: number) => Math.round(n / to) * to;

export async function settingsOf(env: Env) {
  const s = await env.BLOB.readTable("settings", { limit: 100 });
  return Object.fromEntries(s.records.map((r) => [str(r.key), str(r.value)]));
}
export async function setSettings(env: Env, values: Record<string, string | number>) {
  for (const [key, value] of Object.entries(values)) await env.BLOB.upsertRecord("settings", "key", { key, value: String(value) });
}

export type Goal = "bulk" | "cut" | "maintain" | "recomp";
export const goalOf = (s: Record<string, string>): Goal => (["bulk", "cut", "maintain", "recomp"].includes(s.goal) ? s.goal as Goal : "bulk");

// Protein at least 1 g per lb (1.1 on a cut or recomp, to hold muscle); fat 25% of calories but never
// under 0.3 g/lb; carbs fill the rest (CBUM's framework for a bulk, the same split works for a cut).
export function macrosFor(cal: number, lb: number, goal: Goal = "bulk") {
  const protein = Math.round(lb * (goal === "cut" || goal === "recomp" ? 1.1 : 1));
  const fat = Math.max(round(lb * 0.3, 1), round((cal * 0.25) / 9, 1));
  const carbs = Math.max(0, round((cal - protein * 4 - fat * 9) / 4, 5));
  return { protein, fat, carbs };
}

/** Least-squares slope of weight over time, in lb per week. */
function trend(points: { date: string; lb: number }[]) {
  if (points.length < 3) return null;
  const t0 = Date.parse(points[0].date);
  const xs = points.map((p) => (Date.parse(p.date) - t0) / 86400000), ys = points.map((p) => p.lb);
  const span = xs[xs.length - 1] - xs[0];
  if (span < 10) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return { perWeek: slope * 7, span };
}

export type Analysis = {
  weight: number; bmrMaintenance: number; maintenance: number; adaptive: boolean; gainPerWeek: number | null;
  intakeAvg: number | null; loggedDays: number; adherence: number | null; recommended: number;
  macros: { protein: number; fat: number; carbs: number }; mode: string; current: number; rate: number;
  hits7: number; logged7: number; goal: Goal;
};

export async function analyze(env: Env, today: string): Promise<Analysis> {
  const B = env.BLOB;
  const s = await settingsOf(env);
  const [weights, intake] = await Promise.all([
    B.readTable("weights", { sort: "date", limit: 500 }),
    B.query(`SELECT date, sum(cal) FROM meals WHERE coalesce(removed, false) = false AND date >= $1 AND date < $2 GROUP BY date`, [addDays(today, -21), today]),
  ]);
  const all = weights.records.map((w) => ({ date: str(w.date), lb: num(w.lb) })).filter((w) => w.lb > 0);
  const recent = all.filter((w) => w.date >= addDays(today, -28));
  const weight = all.length ? all[all.length - 1].lb : 150;
  // Mifflin-St Jeor by sex, times an activity factor from training days a week.
  const kg = weight / 2.2046, cm = num(s.height_in || 70.5) * 2.54, age = num(s.age || 20);
  const days7 = num(s.train_days || 4);
  const factor = days7 <= 2 ? 1.375 : days7 >= 6 ? 1.725 : 1.55;
  const bmrMaintenance = round((10 * kg + 6.25 * cm - 5 * age + (s.sex === "female" ? -161 : 5)) * factor, 10);
  // Days logged at 1,500+ count as real days; lighter ones are usually half-logged.
  const days = intake.rows.map(([, c]) => num(c)).filter((c) => c >= 1500);
  const intakeAvg = days.length ? days.reduce((a, b) => a + b, 0) / days.length : null;
  const t = trend(recent);
  let maintenance = bmrMaintenance, adaptive = false;
  if (t && intakeAvg !== null && days.length >= 10) {
    // What he ate minus what the scale gained (3,500 cal per lb) is what he burns. Blend with the formula.
    const observed = intakeAvg - (t.perWeek * 3500) / 7;
    maintenance = round(Math.min(5000, Math.max(1200, 0.6 * observed + 0.4 * bmrMaintenance)), 10);
    adaptive = true;
  }
  const goal = goalOf(s);
  // Signed lb per week: positive to gain, negative to lose.
  const rate = s.gain_rate !== undefined && s.gain_rate !== "" ? num(s.gain_rate) : goal === "bulk" ? 0.5 : goal === "cut" ? -1 : 0;
  // The weekly check's corrections pile up in cal_offset, on top of the estimate.
  const recommended = round(maintenance + (rate * 3500) / 7 + num(s.cal_offset), 50);
  const mode = s.targets_mode || "manual";
  const current = num(s.cal || 3400);
  const target = target_cal(mode, current, recommended);
  const adherence = intakeAvg !== null && days.length >= 5 ? intakeAvg / current : null;
  // Days in the last week he actually hit the target (within 5%): the measure for earning a raise.
  const week = intake.rows.filter(([d]) => str(d) >= addDays(today, -7));
  const logged7 = week.filter(([, c]) => num(c) >= 1500).length;
  // A hit: within 5% of the target (on a cut, under it counts too, down to 85%).
  const hits7 = week.filter(([, c]) => goal === "cut" ? num(c) >= current * 0.85 && num(c) <= current * 1.05 : num(c) >= current * 0.95).length;
  return { weight, bmrMaintenance, maintenance, adaptive, gainPerWeek: t ? Math.round(t.perWeek * 100) / 100 : null, intakeAvg: intakeAvg && Math.round(intakeAvg), loggedDays: days.length, adherence, recommended, macros: macrosFor(target, weight, goal), mode, current, rate, hits7, logged7, goal };
}
const target_cal = (mode: string, current: number, recommended: number) => (mode === "smart" ? recommended : current);

/** Writes calories (in smart mode) and CBUM macros for them. */
export async function applyTargets(env: Env, today: string, reason: string) {
  const a = await analyze(env, today);
  const cal = a.mode === "smart" ? a.recommended : a.current;
  const m = macrosFor(cal, a.weight, a.goal);
  const before = await settingsOf(env);
  await setSettings(env, { cal, protein: m.protein, carbs: m.carbs, fat: m.fat, weight: a.weight });
  if (num(before.cal) !== cal || num(before.protein) !== m.protein) {
    await note(env, today, "targets", `Targets now ${cal.toLocaleString()} cal`,
      `${cal.toLocaleString()} cal · ${m.protein}P ${m.carbs}C ${m.fat}F`);
  }
  return { ...a, cal, macros: m };
}

export async function note(env: Env, date: string, kind: string, title: string, body: string) {
  await env.BLOB.createRecords("insights", { date, kind, title, body, archived: false });
}

/** Once a week: is the bulk working? Adjust calories in smart mode, explain either way. */
export async function weeklyCheck(env: Env, today: string) {
  const last = await env.BLOB.readTable("insights", { where: "kind=weekly", sort: "-date", limit: 1 });
  if (last.records[0] && str(last.records[0].date) > addDays(today, -7)) return null;
  const a = await analyze(env, today);
  let title = "Weekly check: hold", body: string;
  let change = 0;
  const hit = `Hit ${a.hits7} of 7 days.`;
  const pct = a.gainPerWeek !== null ? (a.gainPerWeek / a.weight) * 100 : null;
  if (a.goal === "cut") {
    if (a.adherence !== null && a.adherence > 1.1) body = `${hit} Averaging ${a.intakeAvg?.toLocaleString()} of ${a.current.toLocaleString()}. Hit the number first.`;
    else if (pct !== null && pct < -1.0) { change = 100; title = "Weekly check: a little more food"; body = `${a.gainPerWeek} lb/wk is faster than 1% a week; that costs muscle.`; }
    else if (a.gainPerWeek !== null && a.gainPerWeek > -0.25 && a.hits7 >= 5) { change = -100; title = "Weekly check: calories down"; body = `${hit} Scale is stuck, so 100 less.`; }
    else body = a.gainPerWeek === null ? `${hit} Weigh in on your weigh-in days.` : `${hit} ${a.gainPerWeek} lb/wk, right on pace.`;
  } else if (a.goal === "maintain" || a.goal === "recomp") {
    if (a.gainPerWeek !== null && a.gainPerWeek > 0.3) { change = -100; title = "Weekly check: calories down"; body = `+${a.gainPerWeek} lb/wk; holding steady needs a bit less.`; }
    else if (a.gainPerWeek !== null && a.gainPerWeek < -0.3) { change = 100; title = "Weekly check: calories up"; body = `${a.gainPerWeek} lb/wk; holding steady needs a bit more.`; }
    else body = `${hit} Weight steady.`;
  } else if (a.gainPerWeek !== null && a.gainPerWeek > 0.75) {
    change = -150; title = "Weekly check: calories down";
    body = `+${a.gainPerWeek} lb/wk is faster than lean gain.`;
  } else if (a.hits7 >= 5) {
    // Earned: hitting the number consistently means he can handle more food. Bigger step if the scale is stuck.
    change = a.gainPerWeek !== null && a.gainPerWeek < 0.25 ? 150 : 100;
    title = "Weekly check: you earned more food";
    body = `${hit} Earned.`;
  } else if (a.gainPerWeek === null) {
    body = `${hit} 5 of 7 earns +100. Weigh in Mon, Wed, Fri.`;
  } else if (a.adherence !== null && a.adherence < 0.9) {
    body = `${hit} Averaging ${a.intakeAvg?.toLocaleString()} of ${a.current.toLocaleString()}. Hit the number first.`;
  } else if (a.gainPerWeek < 0.25) {
    change = 150; title = "Weekly check: calories up";
    body = `On target but only +${a.gainPerWeek} lb/wk.`;
  } else {
    body = `${hit} +${a.gainPerWeek} lb/wk, right on pace.`;
  }
  if (change && a.mode === "smart") {
    const s = await settingsOf(env);
    await setSettings(env, { cal_offset: num(s.cal_offset) + change });
    const after = await applyTargets(env, today, "Weekly check.");
    body += ` Calories ${change > 0 ? "up" : "down"} to ${after.cal.toLocaleString()}.`;
  } else if (change) {
    body += ` Suggested ${change > 0 ? "+" : ""}${change} cal.`;
  }
  await note(env, today, "weekly", title, body);
  return { title, body };
}
