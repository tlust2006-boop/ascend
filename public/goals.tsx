// Goal and targets: the CBUM numbers, where they come from, and smart or manual calories.
import { useState } from "react";
import { send, errorText, localDate, type State } from "./lib.ts";
import { Chip } from "./week.tsx";

export type Brain = {
  analysis: {
    weight: number; bmrMaintenance: number; maintenance: number; adaptive: boolean; gainPerWeek: number | null;
    intakeAvg: number | null; loggedDays: number; adherence: number | null; recommended: number; hits7: number; logged7: number;
    macros: { protein: number; fat: number; carbs: number }; mode: string; current: number; rate: number;
  };
  daily: Note | null; weekly: Note | null; targets: Note | null; workout: Note | null;
};
export type Note = { title: string; body: string; date: string };

const RATES = [["0.25", "0.25 lb/wk"], ["0.5", "0.5 lb/wk"], ["0.75", "0.75 lb/wk"]];

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-[#262524] py-3">
      <span className="flex-1 text-[15px]">{label}{sub && <span className="ml-2 text-ui-xs text-muted-foreground">{sub}</span>}</span>
      <span className="lux-display text-[22px] tabular-nums">{value}</span>
    </div>
  );
}

export function GoalPanel({ data, brain }: { data: State; brain: Brain | undefined }) {
  const s = data.settings;
  const [goal, setGoal] = useState(s.goal_weight ?? "165");
  const [cal, setCal] = useState(s.cal ?? "3400");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async (key: string, value: string) => {
    setBusy(true); setError("");
    try { await send("POST", "/api/settings", { key, value, date: localDate() }); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const a = brain?.analysis;
  const smart = (s.targets_mode ?? "manual") === "smart";
  return (
    <section className="flex flex-col gap-5">
      <div className="lux-eyebrow border-b border-[#262524] pb-2">Goal and targets</div>

      <div className="flex items-end gap-3">
        <label className="flex flex-col gap-2"><span className="lux-eyebrow">Goal weight</span>
          <input className="h-11 w-28 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] tabular-nums outline-none focus:border-[#c9b48a]"
            inputMode="decimal" value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
        {goal !== (s.goal_weight ?? "") && <button disabled={busy} onClick={() => save("goal_weight", goal)} className="lux-eyebrow lux-gold h-11">Save</button>}
      </div>

      <div className="flex flex-col gap-2">
        <span className="lux-eyebrow">Gain rate</span>
        <div className="flex flex-wrap gap-2">
          {RATES.map(([v, l]) => <Chip key={v} on={Number(s.gain_rate ?? 0.5) === Number(v)} onClick={() => save("gain_rate", v)}>{l}</Chip>)}
        </div>
        <p className="text-ui-xs text-muted-foreground">{a ? `${Math.max(0, Math.ceil((Number(goal) - a.weight) / Number(s.gain_rate ?? 0.5)))} weeks to ${goal} lb` : ""}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="lux-eyebrow">Calories</span>
        <div className="flex flex-wrap gap-2">
          <Chip on={smart} onClick={() => save("targets_mode", "smart")}>Smart</Chip>
          <Chip on={!smart} onClick={() => save("targets_mode", "manual")}>Manual</Chip>
        </div>
        {!smart && (
          <div className="flex items-end gap-3">
            <input className="h-11 w-28 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] tabular-nums outline-none focus:border-[#c9b48a]"
              inputMode="numeric" value={cal} onChange={(e) => setCal(e.target.value)} aria-label="Daily calories" />
            {cal !== (s.cal ?? "") && <button disabled={busy} onClick={() => save("cal", cal)} className="lux-eyebrow lux-gold h-11">Save</button>}
          </div>
        )}
      </div>

      {a && (
        <div>
          <Row label="Maintenance" sub={a.adaptive ? "from your log" : "estimated"} value={a.maintenance.toLocaleString()} />
          <Row label="Smart target" sub={`maintenance + ${a.rate} lb/wk`} value={a.recommended.toLocaleString()} />
          <Row label="Your target" sub={smart ? "smart" : "manual"} value={Number(s.cal).toLocaleString()} />
          <Row label="Protein" sub="1 g per lb" value={`${s.protein} g`} />
          <Row label="Fat" sub="25% of calories" value={`${s.fat} g`} />
          <Row label="Carbs" sub="the rest" value={`${s.carbs} g`} />
          <Row label="Weight trend" sub="4 weeks" value={a.gainPerWeek === null ? "—" : `${a.gainPerWeek > 0 ? "+" : ""}${a.gainPerWeek} lb/wk`} />
          <Row label="This week" sub="5 of 7 earns +100" value={`${a.hits7} / 7`} />
          {a.intakeAvg !== null && <Row label="You've averaged" sub={`${a.loggedDays} logged days`} value={`${a.intakeAvg.toLocaleString()} cal`} />}
        </div>
      )}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </section>
  );
}
