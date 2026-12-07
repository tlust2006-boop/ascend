// Builds a week of meals and its grocery list from what's cooked on which days.
import { QUICK, type Quick } from "./seed.ts";

export type Ingredient = { id: string; name: string; amount: number | null; unit: string };
export type Recipe = {
  id: string; title: string; servings: number; ingredients: Ingredient[];
  cal: number; protein: number; carbs: number; fat: number;
};
export type Cook = { date: string; recipe: string; portions: number };
export type PlannedMeal = {
  date: string; slot: number; time: string; kind: "cook" | "leftover" | "quick" | "out";
  title: string; recipe: string; quick: string; scale: number; cal: number; protein: number; carbs: number; fat: number;
};
export type GroceryItem = { item: string; amount: string; aisle: string; sort: number };

export const SLOT_NAMES = ["", "Breakfast", "Lunch", "Snack", "Dinner", "Evening"];
const COOKED_SLOTS = [2, 4];

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function slotTime(wake: string, slot: number) {
  const [h, m] = (/^\d{2}:\d{2}$/.test(wake) ? wake : "08:30").split(":").map(Number);
  const mins = h * 60 + m + 30 + (slot - 1) * 180;
  return `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

export function buildWeek(opts: {
  weekStart: string; cooks: Cook[]; outs: string[]; wake: string; calTarget: number; recipes: Map<string, Recipe>;
  /** Whether his kitchen already has an ingredient; no-cook meals are built from what he has. */
  has?: (name: string) => boolean;
  /** No-cook meals that are someone's own (a local smoothie shop, a shake they keep): only for whoever turned them on. */
  extras?: string[];
}): PlannedMeal[] {
  const { weekStart, cooks, outs, wake, calTarget, recipes, has } = opts;
  const allowed = QUICK.filter((q) => !q.personal || (opts.extras ?? []).includes(q.key));
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const grid = new Map<string, PlannedMeal>();
  const key = (d: string, s: number) => `${d}:${s}`;
  const blank = (date: string, slot: number): PlannedMeal => ({
    date, slot, time: slotTime(wake, slot), kind: "quick", title: "", recipe: "", quick: "", scale: 1, cal: 0, protein: 0, carbs: 0, fat: 0,
  });
  for (const o of outs) {
    const [date, slot] = o.split(":");
    if (days.includes(date)) grid.set(o, { ...blank(date, Number(slot)), kind: "out", title: "Eating out" });
  }
  // The rule: a cook is dinner that night plus the next day's lunch (2 portions). When the next
  // day isn't a cook day, a 3rd portion covers the lunch after. Never more than 3, never the same
  // dish twice in one day, and one cook per day. Anything left (Monday lunch, dinners on days
  // he doesn't cook) gets a single no-cook meal. Each cook's portions are set to what it covers,
  // so the grocery list buys exactly that.
  const sorted = [...cooks].sort((a, b) => a.date.localeCompare(b.date));
  const cookDates = new Set<string>();
  for (const cook of sorted) {
    const r = recipes.get(cook.recipe);
    if (!r || cookDates.has(cook.date) || !days.includes(cook.date)) { cook.portions = 0; continue; }
    cookDates.add(cook.date);
    // Eating out that night: cook it the next night instead.
    const start = grid.has(key(cook.date, 4)) && days.includes(addDays(cook.date, 1)) ? addDays(cook.date, 1) : cook.date;
    const nextCookSoon = sorted.some((c) => c.date === addDays(start, 1));
    const targets: [string, number][] = [[start, 4], [addDays(start, 1), 2]];
    if (!nextCookSoon) targets.push([addDays(start, 2), 2]);
    let used = 0;
    for (const [date, slot] of targets) {
      if (!days.includes(date) || grid.has(key(date, slot))) continue;
      grid.set(key(date, slot), {
        ...blank(date, slot), kind: used === 0 ? "cook" : "leftover", title: r.title, recipe: r.id,
        cal: r.cal, protein: r.protein, carbs: r.carbs, fat: r.fat,
      });
      used++;
    }
    cook.portions = Math.max(1, used);
    cook.date = start;
  }
  // Fill the rest with no-cook meals, rotated across the week (no two days the same breakfast)
  // and scaled so each day lands on its calorie target.
  const weekUse = new Map<string, number>();
  let yesterdayBreakfast = "";
  for (const date of days) {
    const open = [1, 3, 5, 2, 4].filter((s) => !grid.has(key(date, s)));
    let have = [1, 2, 3, 4, 5].reduce((sum, s) => sum + (grid.get(key(date, s))?.cal ?? 0), 0);
    const used = new Set<string>();
    open.forEach((slot, idx) => {
      const need = Math.max(0, calTarget - have) / (open.length - idx);
      // Day already covered: leave this one light rather than overshoot the target.
      if (need < 250 && slot !== 1) {
        grid.set(key(date, slot), { ...blank(date, slot), title: "Optional: something small if you're hungry", quick: "" });
        return;
      }
      const fits = allowed.filter((q) => q.slots.includes(slot) || (COOKED_SLOTS.includes(slot) && q.slots.some((s) => s !== 1)));
      // Share of the meal's ingredients already in his kitchen: the more he has, the better.
      const onHand = (q: Quick) => (has && q.buy.length ? q.buy.filter((b) => has(b.name)).length / q.buy.length : 0);
      const cost = (q: Quick) => Math.abs(q.cal - need) * 0.3 - onHand(q) * 900 + (used.has(q.key) ? 600 : 0) + (weekUse.get(q.key) ?? 0) * 180
        + (slot === 1 && q.key === yesterdayBreakfast ? 1000 : 0);
      const pick = [...fits].sort((a, b) => cost(a) - cost(b))[0];
      used.add(pick.key);
      weekUse.set(pick.key, (weekUse.get(pick.key) ?? 0) + 1);
      if (slot === 1) yesterdayBreakfast = pick.key;
      const scale = pick.fixed ? 1 : Math.min(1.5, Math.max(0.75, Math.round((need / pick.cal) * 4) / 4));
      const x = (v: number) => Math.round(v * scale);
      have += x(pick.cal);
      grid.set(key(date, slot), { ...blank(date, slot), title: pick.title, quick: pick.key, scale, cal: x(pick.cal), protein: x(pick.protein), carbs: x(pick.carbs), fat: x(pick.fat) });
    });
  }
  return days.flatMap((date) => [1, 2, 3, 4, 5].map((s) => grid.get(key(date, s))!));
}

const AISLES: [string, RegExp][] = [
  ["Meat & seafood", /chicken|beef|steak|turkey|lamb|salmon|cod|shrimp|sausage|bacon|pork|tenders|cutlet|fish|strip|chop/i],
  ["Produce", /potato|banana|broccoli|onion|garlic|lemon|lime|pepper|spinach|avocado|tomato|mushroom|berr|basil|parsley|cilantro|scallion|ginger|apple|lettuce|kale|carrot/i],
  ["Dairy & eggs", /egg|milk|cheese|yogurt|butter|cream|parmesan|mozzarella|gruy|cottage|boost/i],
  ["Bread & grains", /bread|bagel|rice|pasta|rigatoni|penne|fettuccine|tortilla|oats|bun|brioche|panko|flour|noodle/i],
  ["Frozen", /frozen/i],
];
const PANTRY = /salt|black pepper|olive oil|vegetable oil|canola|oil spray|garlic powder|paprika|chili flake|onion powder|cumin|oregano|soy sauce|vinegar|seasoning|spice|baking|sugar|vanilla|cornstarch|miso|honey|jam|peanut butter|pesto|marinara|sauce|salsa|mayo|mustard|ketchup|water/i;

export function aisleOf(name: string) {
  if (/frozen/i.test(name)) return "Frozen";
  if (PANTRY.test(name)) return "Pantry";
  return AISLES.find(([, re]) => re.test(name))?.[0] ?? "Other";
}
export const AISLE_ORDER = ["Meat & seafood", "Produce", "Dairy & eggs", "Bread & grains", "Frozen", "Other", "Pantry"];

const clean = (name: string) => name.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
const nice = (n: number) => {
  if (n >= 10) return String(Math.round(n));
  const q = Math.round(n * 4) / 4;
  return String(q).replace(/\.0+$/, "");
};

export function buildGrocery(meals: PlannedMeal[], recipes: Map<string, Recipe>, cooks: Cook[]): GroceryItem[] {
  const sum = new Map<string, { name: string; unit: string; amount: number; counted: boolean }>();
  const add = (name: string, amount: number | null, unit: string) => {
    if (/^(cold |warm |hot )?water\b|^ice\b/i.test(name.trim())) return;
    const k = `${clean(name)}|${unit}`;
    const row = sum.get(k) ?? { name: clean(name), unit, amount: 0, counted: amount !== null };
    row.amount += amount ?? 0;
    sum.set(k, row);
  };
  for (const c of cooks) {
    const r = recipes.get(c.recipe);
    if (!r || c.portions <= 0) continue;
    const scale = Math.max(1, c.portions) / Math.max(1, r.servings);
    for (const ing of r.ingredients) add(ing.name, ing.amount === null ? null : Number(ing.amount) * scale, ing.unit);
  }
  const quickBy = new Map<string, Quick>(QUICK.map((q) => [q.key, q]));
  for (const m of meals) {
    const q = m.kind === "quick" ? quickBy.get(m.quick) : undefined;
    for (const b of q?.buy ?? []) add(b.name, b.amount * (m.scale || 1), b.unit);
  }
  return [...sum.values()]
    .map((r) => {
      const whole = !r.unit;
      const amount = !r.counted ? "" : `${whole ? Math.ceil(r.amount) : nice(r.amount)}${r.unit ? ` ${r.unit}` : ""}`;
      return { item: r.name, amount, aisle: aisleOf(r.name), sort: 0 };
    })
    .sort((a, b) => AISLE_ORDER.indexOf(a.aisle) - AISLE_ORDER.indexOf(b.aisle) || a.item.localeCompare(b.item))
    .map((r, i) => ({ ...r, sort: i }));
}
