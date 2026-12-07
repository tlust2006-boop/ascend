export type Food = { id?: string; name: string; cal: number; protein: number; carbs: number; fat: number; time?: string };
export type ProgramRow = { id: string; day: number; grp: string; exercise: string; sets: number; rep_low: number; rep_high: number };
export type LoggedSet = { id: string; exercise: string; set_no: number; weight: number; reps: number };
export type State = {
  settings: Record<string, string>;
  nextDay: number;
  dayNames: string[];
  program: ProgramRow[];
  lifts: Record<string, { id: string; weight: number; step: number }>;
  last: Record<string, { date: string; sets: [number, number][] }>;
  open: { id: string; date: string; day: number; day_name: string; sets: LoggedSet[] } | null;
  sessions: { id: string; date: string; day_name: string; source: string; sets: number }[];
  meals: Food[];
  foods: Food[];
  sleep: { date: string; bed: string; wake: string }[];
  weights: { date: string; lb: number }[];
  plan: PlanMeal[];
};

export type PlanMeal = {
  id: string; date?: string; slot: number; time: string; kind: string; title: string; recipe: string;
  cal: number; protein: number; carbs: number; fat: number; eaten: boolean; quick?: string; scale?: number;
};
export type QuickMeal = { key: string; title: string; buy: { name: string; amount: number; unit: string }[]; fixed: boolean; steps?: string[] };
export type RecipeCard = {
  id: string; title: string; description: string; servings: number; cal: number; protein: number;
  carbs: number; fat: number; favorite: boolean; timers: number; image?: string;
};
export type Recipe = RecipeCard & {
  ingredients: { id: string; name: string; amount: number | null; unit: string }[];
  steps: { title: string; content: string; timer: number }[];
  notes: string;
};
export type Eat = {
  week: string; cooks: { date: string; recipe: string; portions: number }[]; outs: string[]; why: string; notes: string;
  meals: PlanMeal[]; grocery: { id: string; item: string; amount: string; aisle: string; checked: boolean; have: string; note?: string; price?: number }[]; tidy?: boolean; groceryTotal?: number; budget?: string; recipes: RecipeCard[];
  quick?: QuickMeal[];
  stock: { id: string; item: string; amount: string; place: string; added: string }[];
};
export const SLOTS = ["", "Breakfast", "Lunch", "Snack", "Dinner", "Evening"];
export const weekOf = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return shiftDate(date, -((day + 6) % 7));
};
export const macroLine = (f: { cal: number; protein: number; carbs: number; fat: number }) =>
  f.cal ? `${f.cal.toLocaleString()} cal · ${f.protein}P ${f.carbs}C ${f.fat}F` : "Macros not set";

export async function send<T = { ok?: boolean; id?: string }>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { error?: string }).error ?? "Couldn't save that.");
  return data as T;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

const pad = (n: number) => String(n).padStart(2, "0");
export const nowTime = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
export const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const shiftDate = (date: string, days: number) => {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days));
};
export const prettyDate = (date: string, withDay = false) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: withDay ? "short" : undefined,
    month: "short",
    day: "numeric",
  });
};
export const lb = (w: number) => (Number.isInteger(w) ? String(w) : w.toFixed(1).replace(/\.0$/, ""));
export const setText = (sets: [number, number][]) => sets.map(([w, r]) => (w ? `${lb(w)}×${r}` : `${r}`)).join(", ");

export const totals = (meals: Food[]) =>
  meals.reduce(
    (t, m) => ({ cal: t.cal + m.cal, protein: t.protein + m.protein, carbs: t.carbs + m.carbs, fat: t.fat + m.fat }),
    { cal: 0, protein: 0, carbs: 0, fat: 0 },
  );

// "00:30" bed and "08:45" wake: hours asleep across midnight.
export const hoursSlept = (bed: string, wake: string) => {
  const [bh, bm] = bed.split(":").map(Number);
  const [wh, wm] = wake.split(":").map(Number);
  let mins = wh * 60 + wm - (bh * 60 + bm);
  if (mins <= 0) mins += 24 * 60;
  return mins / 60;
};
export const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

// Fitbod's export: Date, Exercise, Reps, Weight(kg), ..., isWarmup, ...
export function parseFitbod(text: string) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const head = lines.shift()?.split(",").map((h) => h.trim()) ?? [];
  const col = (name: string) => head.indexOf(name);
  const [cDate, cEx, cReps, cKg, cWarm] = ["Date", "Exercise", "Reps", "Weight(kg)", "isWarmup"].map(col);
  if (cDate < 0 || cEx < 0 || cReps < 0 || cKg < 0) throw new Error("That isn't a Fitbod workout export.");
  const sessions = new Map<string, { ext: string; date: string; sets: { exercise: string; weight: number; reps: number }[] }>();
  for (const line of lines) {
    const cells = line.split(",");
    if (cWarm >= 0 && cells[cWarm]?.trim() === "true") continue;
    const ext = cells[cDate].trim();
    const when = new Date(ext.replace(" +0000", "Z").replace(" ", "T"));
    if (Number.isNaN(when.getTime())) continue;
    const reps = Number(cells[cReps]);
    if (!reps) continue;
    const weight = Math.round(Number(cells[cKg]) * 2.20462 * 2) / 2;
    const s = sessions.get(ext) ?? { ext, date: localDate(when), sets: [] };
    s.sets.push({ exercise: cells[cEx].trim(), weight, reps });
    sessions.set(ext, s);
  }
  // The last year is what progress and "last time" need; older history stays in Fitbod.
  const since = shiftDate(localDate(), -365);
  return [...sessions.values()].filter((s) => s.date >= since).sort((a, b) => a.ext.localeCompare(b.ext));
}

/**
 * Today's remaining meals re-timed from now when he's running late (the first uneaten meal is more
 * than 30 minutes past due): start now (or 2.5 h after the last thing he ate), then space the rest
 * evenly up to an hour before bed, 1h45 to 3 h apart. Other days, and on-time days, are unchanged.
 */
export function retime<T extends { slot: number; time: string; eaten: boolean; kind: string; date?: string }>(
  meals: T[], settings: Record<string, string>, lastAte?: string, now = new Date(),
): { meals: T[]; moved: boolean } {
  const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const hhmm = (v: number) => { const x = ((Math.round(v / 5) * 5) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
  const left = meals.filter((x) => !x.eaten && x.kind !== "out").sort((a, b) => a.slot - b.slot);
  const nowM = now.getHours() * 60 + now.getMinutes();
  if (!left.length || m(left[0].time) >= nowM - 30) return { meals, moved: false };
  const start = Math.max(Math.ceil(nowM / 15) * 15, lastAte ? m(lastAte) + 150 : 0);
  let bed = m(settings.bed || "00:00");
  if (bed < 6 * 60) bed += 1440;
  const end = Math.max(start, bed - 60);
  const gap = left.length > 1 ? Math.min(180, Math.max(105, (end - start) / (left.length - 1))) : 0;
  const at = new Map(left.map((x, i) => [x, hhmm(start + i * gap)]));
  return { meals: meals.map((x) => (at.has(x) ? { ...x, time: at.get(x)! } : x)), moved: true };
}
