// The first-run walkthrough: a card at the bottom that moves through each tab and says what it's for.
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { send } from "./lib.ts";

const STEPS: { tab: string; sub?: string; title: string; body: string }[] = [
  { tab: "today", title: "Today is your home base", body: "The rings show calories and macros as you eat. Below: your coach's note, your next meal and anything due, like a weigh-in." },
  { tab: "eat", sub: "plan", title: "Plan your week", body: "Pick the days you'll cook, the proteins and cuisines you want, and any dishes. You get a full week of meals timed to your day, with the gym slotted in where you're fueled." },
  { tab: "eat", sub: "kitchen", title: "Tell it what you have", body: "List what's in your fridge, freezer and pantry. Plans use it first, and Groceries skips what you already have." },
  { tab: "eat", sub: "shop", title: "One clean grocery list", body: "Sorted by aisle, merged, no garnishes. Tick things off in the store; they land in your Kitchen." },
  { tab: "eat", sub: "plan", title: "Cook mode and logging", body: "Tap a dish for Cook mode: big steps, built-in timers, screen stays on. Tap the check when you eat a meal and it's logged." },
  { tab: "train", title: "Train", body: "Your program with working weights. Start a workout for a focused, set-by-set mode. Hit the top of the rep range on every set and the weight goes up next time." },
  { tab: "sleep", title: "Sleep", body: "Log last night and set wake alarms. Sleep mode keeps the screen dim and wakes you with the sound you pick." },
  { tab: "body", title: "Body", body: "Weigh in on your weigh-in mornings. Calories adjust weekly from your trend, so the scale and the food log keep each other honest." },
  { tab: "coach", title: "Your coach", body: "Ask anything: what to eat now, a lift that stalled, a rough week. Type or tap the mic. When it suggests a change, one tap applies it." },
];

export function Tour({ go, onDone }: { go: (tab: string, sub?: string) => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  useEffect(() => { go(s.tab, s.sub); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => { send("POST", "/api/tour").catch(() => {}); onDone(); go("eat", "plan"); };
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 76px)" }}>
      <div className="w-full max-w-lg rounded-[8px] border border-[#c9b48a]/50 bg-[#0f0f0f]/97 p-5 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="lux-eyebrow lux-gold">{i + 1} of {STEPS.length}</span>
          <button aria-label="Skip tour" onClick={end} className="p-1 text-muted-foreground"><X className="size-4" /></button>
        </div>
        <div className="lux-display mt-2 text-[26px] leading-tight">{s.title}</div>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
        <div className="mt-4 flex gap-2">
          {i > 0 && <button onClick={() => setI(i - 1)} className="h-11 rounded-[2px] border lux-hair px-4 text-[11px] uppercase tracking-[0.2em]">Back</button>}
          <button onClick={() => (i < STEPS.length - 1 ? setI(i + 1) : end())}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[11px] font-medium uppercase tracking-[0.2em] text-background">
            {i < STEPS.length - 1 ? <>Next <ArrowRight className="size-4" /></> : "Plan my first week"}
          </button>
        </div>
      </div>
    </div>
  );
}
