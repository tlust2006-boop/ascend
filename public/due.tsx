// "Due now": check-ins that pop up when the app opens, so nothing gets forgotten.
import { useState } from "react";
import { Scale, Moon, Camera, Pill, CalendarDays, Package, X } from "lucide-react";
import { localDate, send, type State, type Eat } from "./lib.ts";
import type { Extras } from "./supps.tsx";

type Item = { key: string; icon: typeof Scale; title: string; action: string; go: [string, string?] };

function firstSunday(date: string) {
  const [y, m] = date.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  d.setDate(1 + ((7 - d.getDay()) % 7));
  return localDate(d);
}

export function dueItems(data: State, extras: Extras | undefined, eat: Eat | undefined): Item[] {
  const today = localDate(), now = new Date(), h = now.getHours();
  const items: Item[] = [];
  const weighDays = (data.settings.weigh_days ?? "1,3,5").split(",").map(Number);
  if (weighDays.includes(now.getDay()) && h >= 5 && h < 15 && !data.weights.some((w) => w.date === today))
    items.push({ key: "weigh", icon: Scale, title: "Weigh-in", action: "Log weight", go: ["today"] });
  if (h >= 5 && h < 14 && !data.sleep.some((s) => s.date === today))
    items.push({ key: "sleep", icon: Moon, title: "Log last night's sleep", action: "Log sleep", go: ["sleep"] });
  if (extras && today >= firstSunday(today) && !extras.progress.some((p) => p.date.slice(0, 7) === today.slice(0, 7)))
    items.push({ key: "progress", icon: Camera, title: "Monthly progress photo", action: "Check in", go: ["body"] });
  const missed = extras?.supplements.filter((s) => s.active && !s.taken && !/boost/i.test(s.name)) ?? [];
  if (h >= 19 && missed.length)
    items.push({ key: "supps", icon: Pill, title: `Take ${missed.map((s) => s.name.split(" ")[0].toLowerCase()).join(", ")}`, action: "Check off", go: ["eat", "supps"] });
  const low = extras?.supplements.find((s) => s.active && s.servings_left >= 0 && s.servings_left / Math.max(1, s.per_day) <= 7);
  if (low) items.push({ key: `reorder-${low.id}`, icon: Package, title: `Reorder ${low.name.split(" ")[0].toLowerCase()}`, action: "See stock", go: ["eat", "supps"] });
  if (now.getDay() === 0 && h >= 10 && eat && !eat.meals.length)
    items.push({ key: "plan", icon: CalendarDays, title: "Plan next week's meals", action: "Plan", go: ["eat", "plan"] });
  return items;
}

export function DueSheet({ items, go }: { items: Item[]; go: (tab: string, sub?: string) => void }) {
  const key = `bulk-due-${localDate()}`;
  const [hidden, setHidden] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { return []; } });
  const [closed, setClosed] = useState(false);
  const shown = items.filter((i) => !hidden.includes(i.key));
  const hide = (k: string[]) => { const next = [...hidden, ...k]; setHidden(next); localStorage.setItem(key, JSON.stringify(next)); };
  if (closed || !shown.length) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={() => setClosed(true)}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-t-[14px] border-t border-[#262524] bg-[#0f0f0f] px-5 pt-5"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 20px)" }}>
        <div className="flex items-center justify-between">
          <span className="lux-eyebrow lux-gold">Due now</span>
          <button aria-label="Close" onClick={() => setClosed(true)} className="p-1 text-muted-foreground"><X className="size-4" /></button>
        </div>
        <div className="mt-3">
          {shown.map((i) => (
            <div key={i.key} className="flex items-center gap-4 border-b border-[#262524] py-4">
              <i.icon className="size-5 shrink-0 text-[#c9b48a]" strokeWidth={1.5} />
              <span className="flex-1 text-[16px]">{i.title}</span>
              <button onClick={() => hide([i.key])} className="lux-eyebrow px-1">Later</button>
              <button onClick={() => { hide([i.key]); setClosed(true); go(i.go[0], i.go[1]); }}
                className="h-9 rounded-[2px] bg-foreground px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-background">{i.action}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { send };
