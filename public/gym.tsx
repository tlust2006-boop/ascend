// When to train each lift day: fed but digested going in, and a real meal soon after.
// Rules (sports nutrition): start 1.5-3 h after a full meal or 45-90 min after a small one; the
// next meal within about 1.5 h of finishing; clear of classes and exams (+20 min to get there);
// done 2.5 h before bed so it doesn't cost sleep. A gym block on his calendar wins.
import { Dumbbell } from "lucide-react";
import { clock, type PlanMeal } from "./lib.ts";

type Ev = { date: string; start: string; end: string; title: string; kind: string };
export type GymSlot = { start: string; end: string; why: string; fixed: boolean };

const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hh = (v: number) => `${String(Math.floor(v / 60) % 24).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
const LEN = 75;

export const gymDays = (s: Record<string, string>) => (s.gym_days ?? "1,2,4,5").split(",").filter(Boolean).map(Number);

export function planGym(date: string, meals: PlanMeal[], calendar: Ev[], s: Record<string, string>): GymSlot | null {
  const overrides = (() => { try { return JSON.parse(s.gym_overrides || "{}") as Record<string, string>; } catch { return {}; } })();
  const weekday = new Date(`${date}T12:00:00`).getDay();
  const on = overrides[date] ? overrides[date] !== "rest" : gymDays(s).includes(weekday);
  if (!on) return null;
  const eats = meals.filter((x) => x.kind !== "out" && x.cal > 0).map((x) => ({ at: m(x.time), cal: x.cal, title: x.title, cook: x.kind === "cook" })).sort((a, b) => a.at - b.at);
  const busy = calendar.filter((e) => e.date === date && e.kind !== "lift" && e.start && e.end).map((e) => [m(e.start) - 20, m(e.end) + 20, e.title] as const);
  const lift = calendar.find((e) => e.date === date && e.kind === "lift" && e.start);
  let bed = m(s.bed || "00:00"); if (bed < 360) bed += 1440;
  const wake = m(s.wake || "08:30");
  const now = new Date(); const today = date === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const nowM = now.getHours() * 60 + now.getMinutes();

  const judge = (start: number) => {
    const end = start + LEN;
    const before = [...eats].reverse().find((e) => e.at <= start);
    const after = eats.find((e) => e.at >= end);
    let pen = 0;
    if (!before) pen += 400;
    else {
      const gap = start - before.at, big = before.cal >= 600;
      const [lo, hi] = big ? [90, 180] : [45, 90];
      pen += gap < lo ? (lo - gap) * 4 : gap > hi ? (gap - hi) * 2 : 0; // too full is worse than a little hungry
    }
    if (!after) pen += 300;
    else {
      pen += Math.max(0, after.at - end - 90) * 2;
      // A dinner he still has to cook needs ~45 min after he's home.
      if (after.cook && after.at - end < 45) pen += (45 - (after.at - end)) * 3;
    }
    if (end > bed - 150) pen += (end - (bed - 150)) * 3;
    return { pen, before, after };
  };
  if (lift) {
    const start = m(lift.start), { before, after } = judge(start);
    return { start: hh(start), end: lift.end || hh(start + LEN), fixed: true, why: reason(start, before, after, true) };
  }
  let best: { start: number; pen: number; before?: typeof eats[0]; after?: typeof eats[0] } | null = null;
  for (let t = Math.max(wake + 90, today ? Math.ceil((nowM + 15) / 15) * 15 : 0); t + LEN <= bed - 60; t += 15) {
    if (busy.some(([a, b]) => t < b && t + LEN > a)) continue;
    const j = judge(t);
    if (!best || j.pen < best.pen) best = { start: t, ...j };
  }
  if (!best) return null;
  return { start: hh(best.start), end: hh(best.start + LEN), fixed: false, why: reason(best.start, best.before, best.after, false) };
}

function reason(start: number, before?: { at: number; title: string }, after?: { at: number; end?: number; title: string }, fixed?: boolean) {
  const short = (t: string) => t.split(/,| with /)[0].trim();
  const parts: string[] = [];
  if (before) { const g = start - before.at; parts.push(`${g >= 60 ? `${Math.floor(g / 60)}h${g % 60 ? ` ${g % 60}m` : ""}` : `${g} min`} after ${short(before.title)}`); }
  if (after) parts.push(`${short(after.title)} right after`);
  return `${fixed ? "From your calendar · " : ""}${parts.join(" · ") || "Eat something first"}`;
}

export function GymRow({ slot, dayName, onToggle }: { slot: GymSlot; dayName?: string; onToggle: () => void }) {
  return (
    <div className="flex items-start gap-4 border-b lux-hair py-4">
      <div className="w-16 shrink-0 pt-0.5">
        <div className="lux-display text-[22px] leading-none lux-gold">{clock(slot.start)}</div>
        <div className="lux-eyebrow mt-1.5 lux-gold">Gym</div>
      </div>
      <Dumbbell className="mt-1 size-5 shrink-0 lux-gold" strokeWidth={1.5} />
      <div className="min-w-0 flex-1">
        <div className="text-[15px] leading-snug">{dayName ? `${dayName} · ` : ""}until {clock(slot.end)}</div>
        <div className="mt-1 text-ui-xs text-muted-foreground">{slot.why}</div>
      </div>
      <button onClick={onToggle} className="shrink-0 p-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground">Rest</button>
    </div>
  );
}
