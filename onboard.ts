// A new person's setup: their profile becomes settings, their first weigh-in, a training program
// written for their goal, experience, days and equipment, and smart targets: the same engine as the owner's.
import type { Env } from "@blob/app";
import { SUPPLEMENTS } from "./extras-seed.ts";
import { applyTargets, settingsOf, setSettings } from "./brain.ts";

type Row = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const json = (data: unknown, status = 200) => Response.json(data, { status });

const GOALS = ["bulk", "cut", "maintain", "recomp"];
const RATE: Record<string, number> = { bulk: 0.5, cut: -1, maintain: 0, recomp: 0 };

export type ProgramRow = { day: number; day_name: string; grp: string; exercise: string; sets: number; rep_low: number; rep_high: number; weight: number };

/** A hypertrophy program for their days, experience and equipment: one rotation of named days. */
export async function writeProgram(env: Env, p: Record<string, string>): Promise<ProgramRow[]> {
  const days = Math.min(6, Math.max(2, num(p.train_days) || 4));
  const system = `You are an elite hypertrophy coach writing a training program for one person. Use proven, simple programming: a rotation of ${days} named training days (e.g. Upper/Lower, Push/Pull/Legs, Full Body for 2-3 days), 4-6 exercises a day, compounds first then isolation, 10-20 hard sets per muscle per week, every major muscle hit at least twice a week. Fit the equipment they have and their experience; a beginner gets fewer, simpler movements. Use common exercise names (e.g. "Barbell Bench Press", "Lat Pulldown", "Dumbbell Lateral Raise"). Give a conservative starting working weight in lb for each (their own numbers if they gave them; otherwise a weight a ${p.sex === "female" ? "woman" : "man"} of ${p.weight || "?"} lb with their experience can do for the reps with 2 left in the tank; 0 for bodyweight moves).
Answer ONLY lines, nothing else:
DAY | <number 1-${days}> | <day name>
EX | <day number> | <muscle group> | <exercise> | <sets> | <rep low> | <rep high> | <starting lb>`;
  const prompt = `Goal: ${p.goal}. Experience: ${p.experience || "intermediate"}. Days a week: ${days}. Session length: ${p.session_min || 75} minutes. Equipment: ${p.equipment || "full commercial gym"}. Sex: ${p.sex || "unspecified"}. Age: ${p.age || "?"}. Bodyweight: ${p.weight || "?"} lb. Current lifts or notes: ${p.lifts || "none given"}. Injuries or limits: ${p.injuries || "none"}. Priorities: ${p.priorities || "balanced"}.`;
  let last = "";
  for (const model of ["claude-sonnet-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]) {
    try {
      const { text } = await env.AI.complete({ model, system, messages: [{ role: "user", content: prompt }], maxOutputTokens: 4000 });
      const names = new Map<number, string>();
      const rows: ProgramRow[] = [];
      for (const line of (text ?? "").split("\n")) {
        const c = line.split("|").map((x) => x.trim());
        if (c[0] === "DAY" && num(c[1]) > 0) names.set(num(c[1]), c[2] || `Day ${c[1]}`);
        if (c[0] === "EX" && num(c[1]) > 0 && c[3]) {
          rows.push({ day: num(c[1]), day_name: "", grp: c[2] || "", exercise: c[3].slice(0, 80), sets: Math.max(1, num(c[4]) || 3), rep_low: num(c[5]) || 8, rep_high: num(c[6]) || 12, weight: Math.max(0, num(c[7])) });
        }
      }
      if (rows.length >= days * 3) return rows.map((r) => ({ ...r, day_name: names.get(r.day) || `Day ${r.day}` }));
      last = `${model}: ${rows.length} exercises`;
    } catch (e) { last = e instanceof Error ? e.message : String(e); }
  }
  throw new Error(`Couldn't write the program (${last}).`);
}

export async function onboardRoutes(env: Env, path: string, m: string, body: Row, who: { name: string; owner: boolean; account?: boolean }): Promise<Response | null> {
  const B = env.BLOB;
  if (path === "/api/me" && m === "GET") {
    const s = await settingsOf(env);
    // Anyone who already has targets (the owner's original setup) counts as set up.
    let done = s.profile_done === "1", toured = s.tour_done === "1";
    if (!done && s.cal && (await B.readTable("program", { limit: 1 })).records.length) {
      await setSettings(env, { profile_done: "1", tour_done: "1", ...(s.name ? {} : { name: who.name.split(" ")[0] }) });
      done = true; toured = true;
    }
    // needsTour: set up but hasn't had the walkthrough yet.
    return json({ done, needsTour: done && !toured, name: s.name || "", owner: who.owner, account: !!who.account });
  }
  if (path === "/api/tour" && m === "POST") {
    await setSettings(env, { tour_done: "1" });
    return json({ ok: true });
  }
  if (path === "/api/onboard" && m === "POST") {
    const p: Record<string, string> = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : str(v).slice(0, 600)]));
    const weight = num(p.weight), height = num(p.height_in), age = num(p.age), gw = num(p.goal_weight);
    // No goal picked: read it from the numbers (goal weight under today's is a cut, over is a bulk).
    const goal = GOALS.includes(p.goal) ? p.goal : gw && gw < weight - 1 ? "cut" : gw && gw > weight + 1 ? "bulk" : "recomp";
    if (!(weight > 60 && weight < 600) || !(height > 48 && height < 96) || !(age >= 13 && age < 100)) return json({ error: "Check your weight, height and age." }, 400);
    // The owner can run the whole setup as a dry run (nothing saved) to preview what a new person gets.
    if (body.preview === true && who.owner) {
      const program = await writeProgram(env, { ...p, goal }).catch((e) => { throw e; });
      const kg = weight / 2.2046, cm = height * 2.54, days = num(p.train_days) || 4;
      const tdee = (10 * kg + 6.25 * cm - 5 * age + (p.sex === "female" ? -161 : 5)) * (days <= 2 ? 1.375 : days >= 6 ? 1.725 : 1.55);
      const rate = p.gain_rate !== undefined && p.gain_rate !== "" ? num(p.gain_rate) : RATE[goal];
      const cal = Math.round((tdee + (rate * 3500) / 7) / 50) * 50;
      const protein = Math.round(weight * (goal === "cut" || goal === "recomp" ? 1.1 : 1)), fat = Math.max(Math.round(weight * 0.3), Math.round(cal * 0.25 / 9));
      return json({ ok: true, preview: true, cal, macros: { protein, fat, carbs: Math.round((cal - protein * 4 - fat * 9) / 4) }, days: [...new Set(program.map((r) => r.day_name))], program }, 201);
    }
    if ((await settingsOf(env)).profile_done === "1") return json({ error: "Already set up." }, 409);
    const today = /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : new Date().toISOString().slice(0, 10);

    let program: ProgramRow[];
    try { program = await writeProgram(env, { ...p, goal }); } catch (e) { return json({ error: e instanceof Error ? e.message : "Couldn't write your program." }, 502); }

    const rate = p.gain_rate !== undefined && p.gain_rate !== "" ? num(p.gain_rate) : RATE[goal];
    const taste = { cuisines: (p.cuisines || "").split(",").map((x) => x.trim()).filter(Boolean), proteins: (p.proteins || "").split(",").map((x) => x.trim()).filter(Boolean), spice: p.spice || "Medium", loves: p.loves || "", dislikes: p.dislikes || "" };
    await setSettings(env, {
      name: p.name || who.name.split(" ")[0] || "", sex: p.sex || "male", age, height_in: height, weight, goal, goal_weight: num(p.goal_weight) || weight,
      gain_rate: rate, targets_mode: "smart", cal_offset: 0, cal: 2500, protein: Math.round(weight), carbs: 250, fat: 70,
      train_days: num(p.train_days) || 4, experience: p.experience || "", session_min: num(p.session_min) || 75, equipment: p.equipment || "",
      gym: p.equipment || "", wake: /^\d{2}:\d{2}$/.test(p.wake) ? p.wake : "08:00", bed: /^\d{2}:\d{2}$/.test(p.bed) ? p.bed : "23:30",
      weigh_days: p.weigh_days || "1,3,5", gym_days: p.gym_days || "", meals_per_day: p.meals_per_day || "5", kitchen: p.kitchen || "", situation: p.situation || "",
      coach_notes: [p.injuries ? `Injuries/limits: ${p.injuries}.` : "", p.priorities ? `Priorities: ${p.priorities}.` : "", p.lifts ? `Lifts they reported at setup: ${p.lifts}.` : "", p.notes || ""].filter(Boolean).join(" "),
      store: p.store || "", grocery_budget: p.grocery_budget || "100-150", taste: JSON.stringify(taste), tz: p.tz || "America/New_York", next_day: 1, profile_done: "1", tour_done: "0",
    });
    await B.createRecords("weights", { date: today, lb: weight });
    await B.createRecords("program", program.map((r, i) => ({ day: r.day, day_name: r.day_name, pos: i, grp: r.grp, exercise: r.exercise, sets: r.sets, rep_low: r.rep_low, rep_high: r.rep_high, active: true })));
    const seen = new Set<string>();
    await B.createRecords("lifts", program.filter((r) => !seen.has(r.exercise) && seen.add(r.exercise)).map((r) => ({ exercise: r.exercise, weight: r.weight, step: /cable|machine|pulldown|row/i.test(r.exercise) ? 10 : 5 })));
    await B.createRecords("supplements", SUPPLEMENTS.map((x) => ({ ...x, active: false })));
    const t = await applyTargets(env, today, "Setup.");
    return json({ ok: true, cal: t.cal, macros: t.macros, days: [...new Set(program.map((r) => r.day_name))] }, 201);
  }
  return null;
}
