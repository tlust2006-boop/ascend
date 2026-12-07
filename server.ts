import type { App, Env } from "@blob/app";
import { SETTINGS } from "./seed.ts";
import { RECIPES } from "./recipes-seed.ts";
import { eatRoutes, refitWeek } from "./eat.ts";
import { kitchenRoutes } from "./kitchen.ts";
import { asUser, SHARED, TABLE_NAMES } from "./tenant.ts";
import { onboardRoutes } from "./onboard.ts";
import { authRoutes, accountFrom, deleteAccount } from "./auth.ts";
import { pushRoutes, notify } from "./push.ts";
import { estimateFood } from "./ai.ts";
import { coachRoutes } from "./coach.ts";
import { analyze, applyTargets, weeklyCheck } from "./brain.ts";
import { dailyNote, stalls, workoutReview } from "./smart.ts";
import { extrasRoutes, programReview, sundayRecap } from "./extras.ts";


type Tables = Parameters<Env["BLOB"]["defineTable"]>[0][];
const num = (v: unknown) => (v === null || v === undefined || v === "" ? 0 : Number(v));
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const t = (name: string) => ({ name, type: "text" as const });
const n = (name: string) => ({ name, type: "number" as const });
const i = (name: string) => ({ name, type: "integer" as const });
const b = (name: string) => ({ name, type: "boolean" as const });

const RAW: Tables = [
  {
    name: "program",
    fields: [i("day"), t("day_name"), i("pos"), t("grp"), t("exercise"), i("sets"), i("rep_low"), i("rep_high"), b("active")],
  },
  { name: "lifts", fields: [t("exercise"), n("weight"), n("step")] },
  { name: "sessions", fields: [t("date"), i("day"), t("day_name"), t("status"), t("source"), t("ext"), b("progressed")] },
  { name: "sets", fields: [t("session"), t("date"), t("exercise"), i("set_no"), n("weight"), i("reps"), t("source"), b("removed")] },
  { name: "meals", fields: [t("date"), t("name"), n("cal"), n("protein"), n("carbs"), n("fat"), b("removed"), t("time")] },
  { name: "foods", fields: [t("name"), n("cal"), n("protein"), n("carbs"), n("fat")] },
  { name: "sleep", fields: [t("date"), t("bed"), t("wake")] },
  { name: "weights", fields: [t("date"), n("lb")] },
  { name: "settings", fields: [t("key"), t("value")] },
  {
    name: "recipes",
    fields: [t("title"), { name: "description", type: "longtext" }, i("servings"), { name: "ingredients", type: "longtext" },
      { name: "steps", type: "longtext" }, { name: "notes", type: "longtext" }, n("cal"), n("protein"), n("carbs"), n("fat"),
      b("favorite"), b("archived"), t("source"), t("image")],
    records: RECIPES.map((r) => ({
      title: r.title, description: r.description, servings: r.servings, notes: r.notes,
      ingredients: JSON.stringify(r.ingredients), steps: JSON.stringify(r.steps),
      cal: r.cal, protein: r.protein, carbs: r.carbs, fat: r.fat, favorite: false, archived: false, source: r.source, image: r.image,
    })),
  },
  { name: "weeks", fields: [t("week"), t("stock_seen"), t("tidy_seen"), n("grocery_total"), { name: "cooks", type: "longtext" }, { name: "outs", type: "longtext" }, t("cook_days"), { name: "notes", type: "longtext" }, { name: "why", type: "longtext" }] },
  {
    name: "plan_meals",
    fields: [t("week"), t("date"), i("slot"), t("time"), t("kind"), t("title"), t("recipe"), t("quick"), n("scale"),
      n("cal"), n("protein"), n("carbs"), n("fat"), b("eaten"), t("meal_id"), b("archived")],
  },
  { name: "chat", fields: [t("role"), { name: "content", type: "longtext" }, { name: "actions", type: "longtext" }, b("archived")] },
  {
    name: "supplements",
    fields: [t("name"), t("dose"), t("timing"), i("slot"), n("per_day"), t("unit"), b("active"), n("servings_left"), { name: "guide", type: "longtext" }],
  },
  { name: "supp_log", fields: [t("key"), t("date"), t("supplement"), t("name"), b("taken")] },
  { name: "progress", fields: [t("date"), n("weight"), n("arm"), n("chest"), n("waist"), n("thigh"), { name: "photo", type: "longtext" }, { name: "notes", type: "longtext" }] },
  { name: "calendar", fields: [t("ext"), t("date"), t("start"), t("finish"), t("title"), t("kind"), t("synced_at")] },
  { name: "insights", fields: [t("date"), t("kind"), t("title"), { name: "body", type: "longtext" }, b("archived")] },
  { name: "grocery", fields: [t("week"), t("item"), t("amount"), t("aisle"), t("note"), t("have"), n("price"), i("sort"), b("checked"), b("extra"), b("archived")] },
  { name: "stock", fields: [t("item"), t("amount"), t("place"), t("added"), b("archived")] },
  // ASCEND's own sign-ins, for people without Blob (read only by auth.ts, never scoped to a person).
  { name: "push", fields: [t("endpoint"), t("p256dh"), t("auth"), t("device"), b("active")] },
  { name: "accounts", fields: [t("email"), t("name"), t("salt"), t("hash"), t("reset_hash"), t("reset_exp")] },
];
// Every table is per person: a `user` field holds whose record it is (tenant.ts scopes every read and write).
const TABLES: Tables = RAW.map((tb) => ({ ...tb, fields: [t("uid"), ...tb.fields] }));

const json = (data: unknown, status = 200) => Response.json(data, { status });
const mondayOf = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isTime = (s: unknown): s is string => typeof s === "string" && /^\d{2}:\d{2}$/.test(s);

async function state(env: Env, date: string) {
  const B = env.BLOB;
  const [program, lifts, sessions, meals, foods, sleep, weights, settings, plan] = await B.readTables([
    { table: "program", where: "active=true", sort: "day,pos", limit: 200 },
    { table: "lifts", limit: 200 },
    { table: "sessions", sort: "-date,-created_at", limit: 30 },
    { table: "meals", where: `date=${date}`, sort: "created_at", limit: 200 },
    { table: "foods", sort: "name", limit: 200 },
    { table: "sleep", sort: "-date", limit: 30 },
    { table: "weights", sort: "date", limit: 500 },
    { table: "settings", limit: 50 },
    { table: "plan_meals", where: `date=${date},archived=false`, sort: "slot", limit: 20 },
  ]);
  const open = sessions.records.find((s) => s.status === "open") ?? null;
  const openId = open ? str(open.id) : "";
  const [openSets, last, counts] = await Promise.all([
    open
      ? B.readTable("sets", { where: `session=${openId}`, sort: "created_at", limit: 200 })
      : Promise.resolve({ records: [] as Record<string, unknown>[] }),
    B.query(
      `SELECT s.exercise, s.date, s.weight, s.reps FROM sets s
       JOIN (SELECT exercise, max(date) AS d FROM sets
             WHERE session <> $1 AND coalesce(removed, false) = false
               AND session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded') GROUP BY exercise) m
         ON m.exercise = s.exercise AND m.d = s.date
       WHERE s.session <> $1 AND coalesce(s.removed, false) = false
         AND s.session NOT IN (SELECT id::text FROM sessions WHERE status = 'discarded')
       ORDER BY s.exercise, s.set_no, s.created_at`,
      [openId],
    ),
    B.query(
      `SELECT session, count(*) FROM sets WHERE coalesce(removed, false) = false
       AND session IN (SELECT id::text FROM sessions ORDER BY date DESC LIMIT 30) GROUP BY session`,
    ),
  ]);
  const lastBy: Record<string, { date: string; sets: [number, number][] }> = {};
  for (const [ex, d, w, r] of last.rows) {
    const k = str(ex);
    (lastBy[k] ??= { date: str(d), sets: [] }).sets.push([num(w), num(r)]);
  }
  const countBy = new Map(counts.rows.map(([s, c]) => [str(s), num(c)]));
  const cfg = Object.fromEntries(settings.records.map((s) => [str(s.key), str(s.value)]));
  const done = sessions.records.find((s) => s.status === "done" && (s.source === "app" || s.source === "text" || s.source === "fitbod") && num(s.day) > 0);
  const names = dayNamesOf(program.records);
  const nextDay = done ? (num(done.day) % Math.max(1, names.length)) + 1 : num(cfg.next_day) || 1;
  return {
    settings: cfg,
    nextDay,
    dayNames: names,
    program: program.records.map((p) => ({
      id: str(p.id), day: num(p.day), grp: str(p.grp), exercise: str(p.exercise),
      sets: num(p.sets), rep_low: num(p.rep_low), rep_high: num(p.rep_high),
    })),
    lifts: Object.fromEntries(lifts.records.map((l) => [str(l.exercise), { id: str(l.id), weight: num(l.weight), step: num(l.step) }])),
    last: lastBy,
    open: open
      ? {
          id: openId, date: str(open.date), day: num(open.day), day_name: str(open.day_name),
          sets: openSets.records.filter((s) => s.removed !== true).map((s) => ({
            id: str(s.id), exercise: str(s.exercise), set_no: num(s.set_no), weight: num(s.weight), reps: num(s.reps),
          })),
        }
      : null,
    sessions: sessions.records
      .filter((s) => s.status === "done")
      .map((s) => ({ id: str(s.id), date: str(s.date), day_name: str(s.day_name), source: str(s.source), sets: countBy.get(str(s.id)) ?? 0 })),
    meals: meals.records.filter((m) => m.removed !== true).sort((a, b) => str(a.time).localeCompare(str(b.time))).map((m) => ({
      id: str(m.id), name: str(m.name), time: str(m.time), cal: num(m.cal), protein: num(m.protein), carbs: num(m.carbs), fat: num(m.fat),
    })),
    foods: foods.records.map((f) => ({ id: str(f.id), name: str(f.name), cal: num(f.cal), protein: num(f.protein), carbs: num(f.carbs), fat: num(f.fat) })),
    sleep: sleep.records.map((s) => ({ date: str(s.date), bed: str(s.bed), wake: str(s.wake) })),
    weights: weights.records.map((w) => ({ date: str(w.date), lb: num(w.lb) })),
    plan: plan.records.map((p) => ({
      id: str(p.id), slot: num(p.slot), time: str(p.time), kind: str(p.kind), title: str(p.title), recipe: str(p.recipe),
      cal: num(p.cal), protein: num(p.protein), carbs: num(p.carbs), fat: num(p.fat), eaten: p.eaten === true,
    })),
  };
}

/** Workouts logged by text skip the Finish button, so run their weight increases the next morning. */
async function progressTexted(env: Env, today: string) {
  // Texted workouts and ones synced from Fitbod both skip the Finish button.
  const [t, f] = await env.BLOB.readTables([
    { table: "sessions", where: "source=text,status=done", sort: "-date", limit: 20 },
    { table: "sessions", where: "source=fitbod,status=done", sort: "-date", limit: 20 },
  ]);
  const r = { records: [...t.records, ...f.records] };
  for (const s of r.records.filter((x) => x.progressed !== true && str(x.date) < today && num(x.day) > 0)) {
    await finish(env, str(s.id)).catch(() => null);
  }
}

async function finish(env: Env, id: string) {
  const B = env.BLOB;
  const [sessions, sets, program, lifts] = await B.readTables([
    { table: "sessions", where: `id=${id}`, limit: 1 },
    { table: "sets", where: `session=${id}`, limit: 300 },
    { table: "program", where: "active=true", limit: 200 },
    { table: "lifts", limit: 200 },
  ]);
  const session = sessions.records[0];
  if (!session) return json({ error: "That workout isn't there." }, 404);
  const day = num(session.day);
  const liftBy = new Map(lifts.records.map((l) => [str(l.exercise), l]));
  const changes: { exercise: string; from: number; to: number }[] = [];
  const updates: { id: string; values: Record<string, unknown> }[] = [];
  for (const row of program.records.filter((p) => num(p.day) === day)) {
    const ex = str(row.exercise);
    const lift = liftBy.get(ex);
    const logged = sets.records.filter((s) => s.exercise === ex && s.removed !== true);
    if (!lift || num(lift.step) <= 0 || logged.length < num(row.sets)) continue;
    const weight = num(lift.weight);
    const hit = logged.every((s) => num(s.reps) >= num(row.rep_high) && num(s.weight) >= weight);
    if (!hit || updates.some((u) => u.id === str(lift.id))) continue;
    const to = weight + num(lift.step);
    updates.push({ id: str(lift.id), values: { weight: to } });
    changes.push({ exercise: ex, from: weight, to });
  }
  if (updates.length) await B.updateRecords("lifts", updates);
  await B.updateRecord("sessions", id, { status: "done", progressed: true });
  const dayRows = program.records.filter((p) => num(p.day) === day).map((p) => str(p.exercise));
  const stalled = await stalls(env, dayRows.filter((ex) => !changes.some((c) => c.exercise === ex)));
  const logged = dayRows.map((ex) => {
    const ss = sets.records.filter((s) => s.exercise === ex && s.removed !== true);
    return ss.length ? `${ex} ${ss.map((s) => `${num(s.weight)}x${num(s.reps)}`).join(", ")}` : "";
  }).filter(Boolean).join("; ");
  let review = "";
  try {
    review = await workoutReview(env, str(session.date),
      `${str(session.day_name)} day. Sets: ${logged || "none"}. Weight goes up next time: ${changes.map((c) => `${c.exercise} ${c.from} to ${c.to}`).join("; ") || "none"}. Stalled 3 sessions: ${stalled.join(", ") || "none"}.`);
  } catch { /* the review is a nicety; the workout is saved either way */ }
  return json({ changes, stalled, review });
}

async function estimate(env: Env, text: string, clock = "") {
  const foods = await env.BLOB.readTable("foods", { limit: 200 });
  const known = foods.records.map((f) => `${str(f.name)}: ${num(f.cal)} cal, ${num(f.protein)}P ${num(f.carbs)}C ${num(f.fat)}F`).join("\n");
  return estimateFood(env, text, known, clock);
}

// Two imports at once can each add the same Fitbod workout: keep the first, drop the rest.
async function dedupe(env: Env) {
  const B = env.BLOB;
  const dups = await B.query(
    `SELECT id::text FROM (
       SELECT id, row_number() OVER (PARTITION BY ext ORDER BY created_at, id) AS n
       FROM sessions WHERE source = 'fitbod' AND status = 'done') x WHERE n > 1`,
  );
  for (const [id] of dups.rows) {
    const sid = str(id);
    await B.updateRecord("sessions", sid, { status: "discarded" });
    const sets = await B.readTable("sets", { where: `session=${sid}`, limit: 300 });
    if (sets.records.length) {
      await B.updateRecords("sets", sets.records.map((s) => ({ id: str(s.id), values: { removed: true } })));
    }
  }
}

type ImportSession ={ ext: string; date: string; sets: { exercise: string; weight: number; reps: number }[] };

async function importSessions(env: Env, list: ImportSession[]) {
  const B = env.BLOB;
  const have = await B.query(`SELECT ext FROM sessions WHERE source = 'fitbod' AND status = 'done'`);
  const seen = new Set(have.rows.map(([e]) => str(e)));
  const fresh = list.filter((s) => s.ext && isDate(s.date) && !seen.has(s.ext)).slice(0, 60);
  let sets = 0;
  for (const s of fresh) {
    const { ids } = await B.createRecords("sessions", { date: s.date, day: 0, day_name: "Fitbod", status: "done", source: "fitbod", ext: s.ext });
    const counter = new Map<string, number>();
    const rows = s.sets.slice(0, 200).map((x) => {
      const k = str(x.exercise).slice(0, 80);
      counter.set(k, (counter.get(k) ?? 0) + 1);
      return { session: ids[0], date: s.date, exercise: k, set_no: counter.get(k), weight: num(x.weight), reps: Math.round(num(x.reps)), source: "fitbod" };
    });
    if (rows.length) await B.createRecords("sets", rows);
    sets += rows.length;
  }
  return { sessions: fresh.length, sets, skipped: list.length - fresh.length };
}

export default {
  async setup(env) {
    await Promise.all(TABLES.map((table) => env.BLOB.defineTable(table)));
    await dedupe(env);
    const bad = await env.BLOB.readTable("recipes", { where: "title~u00e8", limit: 5 });
    if (bad.records.length) {
      await env.BLOB.updateRecords("recipes", bad.records.map((r) => ({ id: str(r.id), values: { title: str(r.title).replace(/\\u00e8/g, "è") } })));
    }
  },

  // Hourly, for each person who has set up the app, in their own time zone.
  async scheduled(_event, root) {
    const people = await root.BLOB.query(`SELECT "uid", max(CASE WHEN key = 'tz' THEN value END) FROM settings WHERE coalesce("uid", '') NOT IN ('', 'app') AND "uid" NOT LIKE 'deleted-%' GROUP BY "uid"`);
    const owner = await ownerId(root);
    if (owner) await adopt(root, owner).catch(() => null);
    for (const [uid, tz] of people.rows) {
      const env = asUser(root, String(uid));
      await hourly(env, String(tz || "America/Detroit")).catch(() => null);
      await nudges(env, root, String(tz || "America/Detroit")).catch(() => null);
    }
  },

  async fetch(request, env) {
    return handle(request, env);
  },
} satisfies App;

/** Each person's rotation: day 1..n with its name, from their program. */
function dayNamesOf(rows: Record<string, unknown>[]) {
  const by = new Map<number, string>();
  for (const r of rows) if (num(r.day) > 0 && !by.has(num(r.day))) by.set(num(r.day), str(r.day_name));
  const n = Math.max(0, ...by.keys());
  return Array.from({ length: n }, (_, i) => by.get(i + 1) || `Day ${i + 1}`);
}

// The app's owner inherits records written with no user: the original data, and what the
// texting skill and automations write straight into the tables.
let adopted = 0;
async function adopt(root: Env, owner: string) {
  if (Date.now() - adopted < 60_000) return;
  adopted = Date.now();
  const known = (await root.BLOB.readTable("settings", { where: "uid=app,key=owner", limit: 1 })).records[0];
  if (!known) await root.BLOB.createRecords("settings", { uid: "app", key: "owner", value: owner });
  for (const table of TABLE_NAMES) {
    for (let pass = 0; pass < 20; pass++) {
      const r = await root.BLOB.query(`SELECT id::text FROM ${table} WHERE coalesce("uid", '') = '' LIMIT 500`);
      if (!r.rows.length) break;
      const who = table === "recipes" ? SHARED : owner;
      await root.BLOB.updateRecords(table, r.rows.map(([id]) => ({ id: String(id), values: { uid: who } })));
    }
  }
}
async function ownerId(root: Env) {
  return str((await root.BLOB.readTable("settings", { where: "uid=app,key=owner", limit: 1 })).records[0]?.value);
}

/** Phone notifications, each at most once a day: the morning plan at wake time, a 3 PM nudge only
 *  when they're behind on food, and Sunday evening's reminder to plan the week. */
async function nudges(env: Env, root: Env, tz: string) {
  if (!(await env.BLOB.readTable("push", { where: "active=true", limit: 1 })).records.length) return;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", weekday: "short", hour12: false }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const date = `${parts.year}-${parts.month}-${parts.day}`, hour = Number(parts.hour) % 24;
  const st = await state(env, date);
  const s = st.settings;
  let sent: Record<string, string> = {};
  try { sent = JSON.parse(s.push_sent || "{}"); } catch { /* fresh */ }
  const once = async (kind: string, msg: { title: string; body: string; url?: string }) => {
    if (sent[kind] === date) return;
    sent[kind] = date;
    await env.BLOB.upsertRecord("settings", "key", { key: "push_sent", value: JSON.stringify(sent) });
    await notify(env, root, { ...msg, tag: kind });
  };
  const clock = (t: string) => { const [h, mm] = t.split(":").map(Number); return `${h % 12 || 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
  const meals = st.plan.filter((p: { kind: string }) => p.kind !== "out") as { time: string; title: string; eaten: boolean }[];
  const eaten = st.meals.reduce((a: number, x: { cal: number }) => a + Number(x.cal || 0), 0);
  const target = Number(s.cal || 0);
  const wakeH = Number((s.wake || "08:00").slice(0, 2));
  if (hour === wakeH) {
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const weigh = (s.weigh_days ?? "1,3,5").split(",").map(Number).includes(weekday) && !st.weights.some((w: { date: string }) => w.date === date);
    const first = meals[0];
    await once("morning", {
      title: `${st.dayNames[st.nextDay - 1] ? `${st.dayNames[st.nextDay - 1]} day` : "Today"} · ${target.toLocaleString()} cal`,
      body: [first ? `First up ${clock(first.time)}: ${first.title}.` : "Plan your meals in Eat.", weigh ? "Weigh-in morning: fasted, then log it." : ""].filter(Boolean).join(" "),
    });
  }
  if (hour === 15 && target && eaten < target * 0.45) {
    const next = meals.find((x) => !x.eaten && x.time >= "15:00");
    await once("afternoon", { title: `${Math.round(eaten).toLocaleString()} of ${target.toLocaleString()} cal`, body: next ? `A little behind. Have ${next.title} at ${clock(next.time)} and you're back on track.` : "A little behind. Get a real meal in before 5." });
  }
  if (parts.weekday === "Sun" && hour === 18) await once("sunday", { title: "Plan next week", body: "Pick your cook days and proteins in Eat, and your grocery list builds itself.", url: "/#eat" });
}

async function hourly(env: Env, tz: string) {
  {
    const now = new Date();
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false })
      .formatToParts(now).map((p) => [p.type, p.value]));
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    const hour = Number(parts.hour);
    // Kitchen stocked by text since the week was planned: re-pick no-cook meals from it.
    await refitWeek(env, mondayOf(date)).catch(() => null);
    if (hour >= 7) {
      await progressTexted(env, date).catch(() => null);
      await weeklyCheck(env, date).catch(() => null);
      // Sunday evening recap, and a program review every 4 weeks.
      const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
      if (weekday === 0 && hour >= 18) await sundayRecap(env, date).catch(() => null);
      const last = (await env.BLOB.readTable("settings", { where: "key=last_review", limit: 1 })).records[0];
      if (!last || str(last.value) <= new Date(Date.parse(date) - 28 * 86400000).toISOString().slice(0, 10)) {
        await programReview(env, date, "This is the scheduled 4-week review.").catch(() => null);
      }
      await dailyNote(env, date, now.toLocaleString("en-US", { timeZone: tz, weekday: "short", hour: "numeric", minute: "2-digit" })).catch(() => null);
    }
  }
}

async function handle(request: Request, env: Env): Promise<Response> {
  {
    const url = new URL(request.url);
    const auth = await authRoutes(request, env, url.pathname, request.method);
    if (auth) return auth;
    // Signed in with Blob, or with an ASCEND account from the shared link.
    const acct = request.headers.get("blob-user-id") ? null : await accountFrom(request, env);
    const me = request.headers.get("blob-user-id") ?? acct?.uid;
    if (!me) return json({ error: "Sign in to use ASCEND.", signin: true }, 401);
    const owner = request.headers.get("blob-app-owner") ?? "";
    // Records written without an owner (texted logs, the original data) belong to the app's owner.
    if (me === owner) await adopt(env, owner).catch(() => null);
    const root = env;
    env = asUser(env, me);
    const B = env.BLOB;
    const path = url.pathname;
    const m = request.method;
    const body: Record<string, unknown> = m === "GET" ? {} : await request.json().catch(() => ({}));

    if (path === "/api/account/delete" && m === "POST") {
      if (body.confirm !== "DELETE") return json({ error: "Type DELETE to confirm." }, 400);
      if (me === owner) return json({ error: "The app's owner can't delete their account here." }, 400);
      return deleteAccount(root, me, TABLE_NAMES);
    }
    const pr = await pushRoutes(env, root, path, m, body);
    if (pr) return pr;
    const ob = await onboardRoutes(env, path, m, body, { name: request.headers.get("blob-user-name") ?? acct?.name ?? "", owner: me === owner, account: !!acct });
    if (ob) return ob;
    if (path === "/api/state" && m === "GET") {
      const date = url.searchParams.get("date");
      if (!isDate(date)) return json({ error: "Bad date." }, 400);
      return json(await state(env, date));
    }
    const eat = await eatRoutes(request, env, path, m, body);
    if (eat) return eat;
    const kitchen = await kitchenRoutes(env, path, m, body);
    if (kitchen) {
      // His kitchen changed: re-pick this week's no-cook meals from what he has now.
      if (m !== "GET" && kitchen.ok) await refitWeek(env, mondayOf(new Date().toLocaleDateString("en-CA", { timeZone: "America/Detroit" }))).catch(() => null);
      return kitchen;
    }
    const coach = await coachRoutes(request, env, path, m, body);
    if (coach) return coach;
    const extra = await extrasRoutes(request, env, path, m, body);
    if (extra) return extra;
    if (path === "/api/sessions" && m === "POST") {
      const day = num(body.day);
      const names = dayNamesOf((await B.readTable("program", { where: "active=true", limit: 200 })).records);
      if (!isDate(body.date) || day < 1 || day > names.length) return json({ error: "Pick a day." }, 400);
      const open = await B.readTable("sessions", { where: "status=open", limit: 1 });
      if (open.records.length) return json({ error: "Finish the workout you started first." }, 409);
      const { ids } = await B.createRecords("sessions", { date: body.date, day, day_name: names[day - 1], status: "open", source: "app" });
      return json({ id: ids[0] }, 201);
    }
    const fin = path.match(/^\/api\/sessions\/([^/]+)\/finish$/);
    if (fin && m === "POST") return finish(env, fin[1]);
    const drop = path.match(/^\/api\/sessions\/([^/]+)\/discard$/);
    if (drop && m === "POST") {
      await B.updateRecord("sessions", drop[1], { status: "discarded" });
      return json({ ok: true });
    }
    if (path === "/api/sets" && m === "POST") {
      const weight = num(body.weight), reps = Math.round(num(body.reps));
      if (!isDate(body.date) || !body.session || !body.exercise || reps <= 0) return json({ error: "Enter the reps." }, 400);
      const { ids } = await B.createRecords("sets", {
        session: str(body.session), date: body.date, exercise: str(body.exercise).slice(0, 80),
        set_no: Math.round(num(body.set_no)), weight, reps, source: "app",
      });
      return json({ id: ids[0] }, 201);
    }
    const one = path.match(/^\/api\/(sets|meals)\/([^/]+)$/);
    if (one && m === "DELETE") {
      await B.updateRecord(one[1], one[2], { removed: true });
      return json({ ok: true });
    }
    if (path === "/api/meals" && m === "POST") {
      const items = Array.isArray(body.items) ? (body.items as Record<string, unknown>[]) : [];
      if (!isDate(body.date) || !items.length) return json({ error: "Nothing to add." }, 400);
      await B.createRecords("meals", items.slice(0, 20).map((x) => ({
        date: body.date, name: str(x.name).slice(0, 120) || "Food",
        cal: Math.round(num(x.cal)), protein: Math.round(num(x.protein)), carbs: Math.round(num(x.carbs)), fat: Math.round(num(x.fat)),
        // When he ate it: the time he gave ("this morning"), else the time he logged it.
        time: isTime(x.time) ? x.time : isTime(body.time) ? body.time : "", removed: false,
      })));
      return json({ ok: true }, 201);
    }
    if (path === "/api/foods" && m === "POST") {
      const name = str(body.name).trim().slice(0, 120);
      if (!name) return json({ error: "Name the food." }, 400);
      await B.upsertRecord("foods", "name", { name, cal: num(body.cal), protein: num(body.protein), carbs: num(body.carbs), fat: num(body.fat) });
      return json({ ok: true });
    }
    if (path === "/api/estimate" && m === "POST") {
      const text = str(body.text).trim().slice(0, 1000);
      if (!text) return json({ error: "Say what you ate." }, 400);
      try {
        return json({ items: await estimate(env, text, str(body.clock).slice(0, 40)) });
      } catch {
        return json({ error: "Couldn't estimate that one. Try again or enter it by hand." }, 502);
      }
    }
    if (path === "/api/sleep" && m === "POST") {
      if (!isDate(body.date) || !isTime(body.bed) || !isTime(body.wake)) return json({ error: "Enter both times." }, 400);
      await B.upsertRecord("sleep", "date", { date: body.date, bed: body.bed, wake: body.wake });
      return json({ ok: true });
    }
    if (path === "/api/weights" && m === "POST") {
      const lb = num(body.lb);
      if (!isDate(body.date) || lb < 80 || lb > 400) return json({ error: "Enter your weight in lb." }, 400);
      await B.upsertRecord("weights", "date", { date: body.date, lb });
      // Protein follows bodyweight, and smart calories follow the new estimate.
      const after = await applyTargets(env, body.date, `New weigh-in: ${lb} lb.`);
      return json({ ok: true, cal: after.cal, macros: after.macros });
    }
    if (path === "/api/settings" && m === "POST") {
      const key = str(body.key), value = str(body.value).slice(0, key === "taste" ? 3000 : 400);
      const KEYS = [...SETTINGS.map((s) => s.key), "height_in", "age", "gain_rate", "targets_mode", "cal_offset", "location", "gym", "kitchen", "weigh_days", "taste", "alarm_overrides", "gym_days", "gym_overrides", "name", "sex", "goal", "train_days", "experience", "meals_per_day", "situation", "tz", "session_min", "equipment", "store", "grocery_budget"];
      if (!KEYS.includes(key)) return json({ error: "Unknown setting." }, 400);
      await B.upsertRecord("settings", "key", { key, value });
      // Anything the targets depend on recalculates them; setting calories by hand means manual mode.
      if (key === "cal") await B.upsertRecord("settings", "key", { key: "targets_mode", value: "manual" });
      if (["cal", "goal_weight", "gain_rate", "height_in", "age", "targets_mode"].includes(key)) {
        const today = isDate(body.date) ? body.date : new Date().toISOString().slice(0, 10);
        await applyTargets(env, today, key === "targets_mode" ? (value === "smart" ? "Smart targets on." : "Manual targets.") : "Settings changed.");
      }
      return json({ ok: true });
    }
    if (path === "/api/brain" && m === "GET") {
      const date = url.searchParams.get("date");
      if (!isDate(date)) return json({ error: "Bad date." }, 400);
      const [a, notes] = await Promise.all([
        analyze(env, date),
        B.readTable("insights", { where: "archived=false", sort: "-created_at", limit: 30 }),
      ]);
      const pick = (kind: string, sameDay = false) => {
        const r = notes.records.find((n) => n.kind === kind && str(n.body).trim() && (!sameDay || n.date === date));
        return r ? { id: str(r.id), title: str(r.title), body: str(r.body), date: str(r.date) } : null;
      };
      return json({ analysis: a, daily: pick("daily", true), weekly: pick("weekly"), targets: pick("targets"), workout: pick("workout", true) });
    }
    if (path === "/api/brain/daily" && m === "POST") {
      if (!isDate(body.date)) return json({ error: "Bad date." }, 400);
      if (body.refresh === true) {
        const old = await B.readTable("insights", { where: `kind=daily,date=${body.date}`, limit: 10 });
        if (old.records.length) await B.updateRecords("insights", old.records.map((r) => ({ id: str(r.id), values: { archived: true, kind: "daily-old" } })));
      }
      try { return json({ note: await dailyNote(env, body.date, str(body.clock)) }); } catch { return json({ error: "No note right now." }, 502); }
    }
    const ins = path.match(/^\/api\/insights\/([^/]+)\/archive$/);
    if (ins && m === "POST") {
      await B.updateRecord("insights", ins[1], { archived: true });
      return json({ ok: true });
    }
    if (path === "/api/brain/weekly" && m === "POST") {
      if (!isDate(body.date)) return json({ error: "Bad date." }, 400);
      return json({ result: await weeklyCheck(env, body.date) });
    }
    if (path === "/api/lifts" && m === "POST") {
      const exercise = str(body.exercise);
      if (!exercise) return json({ error: "Which lift?" }, 400);
      await B.upsertRecord("lifts", "exercise", { exercise, weight: num(body.weight), step: num(body.step) });
      return json({ ok: true });
    }
    if (path === "/api/import" && m === "POST") {
      const list = Array.isArray(body.sessions) ? (body.sessions as ImportSession[]) : [];
      return json(await importSessions(env, list));
    }
    return json({ error: "Not found" }, 404);
  }
}
