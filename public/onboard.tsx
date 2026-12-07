// First open for a new person: a few calm screens that become their profile, then the app writes
// their targets and training program, the same smart way it does for everyone.
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { send, errorText, localDate } from "./lib.ts";
import { Chip } from "./week.tsx";

const GOALS = [
  { key: "bulk", label: "Build muscle", sub: "Lean bulk: eat a little over, lift heavy" },
  { key: "cut", label: "Lose fat", sub: "Cut: eat a little under, keep the muscle" },
  { key: "recomp", label: "Recomp", sub: "Lose fat and gain muscle at the same weight" },
  { key: "maintain", label: "Maintain", sub: "Hold your weight, get stronger" },
];
const PACE: Record<string, [string, number][]> = {
  bulk: [["Slow · 0.25 lb/wk", 0.25], ["Standard · 0.5 lb/wk", 0.5], ["Fast · 0.75 lb/wk", 0.75]],
  cut: [["Gentle · 0.5 lb/wk", -0.5], ["Standard · 1 lb/wk", -1], ["Aggressive · 1.5 lb/wk", -1.5]],
};
const CUISINES = ["American", "Mexican", "Italian", "Thai", "Chinese", "Japanese", "Korean", "Indian", "Mediterranean / Greek", "Middle Eastern", "Cajun / Southern"];
const PROTEINS = ["Chicken", "Ground beef", "Steak", "Ground turkey", "Pork", "Salmon", "Shrimp", "White fish", "Eggs", "Tofu"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type P = Record<string, string | number | string[]>;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex flex-col gap-2"><span className="lux-eyebrow">{label}</span>{children}</label>;
}
const input = "h-12 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] outline-none focus:border-[#c9b48a]";
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function Onboarding({ name, onDone, preview }: { name: string; onDone: () => void; preview?: boolean }) {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<P>({
    name: preview ? "" : name, goal: "", sex: "", age: "", ft: "", inch: "", weight: "", goal_weight: "", gain_rate: "",
    experience: "", train_days: 4, session_min: 75, equipment: "Full gym", injuries: "", priorities: "", lifts: "",
    wake: "08:00", bed: "23:30", weigh_days: ["1", "3", "5"], gym_days: [] as string[], meals_per_day: "5",
    cuisines: [] as string[], proteins: [] as string[], dislikes: "", store: "", grocery_budget: "100-150", kitchen: ["Oven", "Stovetop", "Microwave"], situation: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ cal: number; macros: { protein: number; carbs: number; fat: number }; days: string[] } | null>(null);
  const set = (k: string, v: P[string]) => setP((x) => {
    const next = { ...x, [k]: v };
    // The goal follows the numbers: a goal weight under today's means a cut, over it a bulk.
    if (k === "goal_weight" || k === "weight") {
      const w = Number(next.weight), g = Number(next.goal_weight);
      if (w > 60 && g > 60) {
        if (g < w - 1 && next.goal !== "cut") Object.assign(next, { goal: "cut", gain_rate: -1 });
        else if (g > w + 1 && next.goal !== "bulk") Object.assign(next, { goal: "bulk", gain_rate: 0.5 });
        else if (Math.abs(g - w) <= 1 && (next.goal === "cut" || next.goal === "bulk")) Object.assign(next, { goal: "recomp", gain_rate: 0 });
      }
    }
    return next;
  });
  const list = (k: string) => (p[k] as string[]) ?? [];

  const ok = [
    !!p.goal && String(p.name).trim().length > 0,
    !!p.sex && Number(p.age) >= 13 && Number(p.ft) >= 4 && Number(p.weight) > 60,
    !!p.experience,
    true,
    true,
  ][step];

  const finish = async () => {
    setBusy(true); setError("");
    try {
      const r = await send<{ cal: number; macros: { protein: number; carbs: number; fat: number }; days: string[] }>("POST", "/api/onboard", {
        ...p, height_in: Number(p.ft) * 12 + Number(p.inch || 0), weigh_days: list("weigh_days").join(","), gym_days: list("gym_days").join(","),
        preview: !!preview, kitchen: list("kitchen").join(", "), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, date: localDate(),
      });
      setResult(r);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };

  if (result) {
    return (
      <Shell>
        <div className="lux-eyebrow lux-gold">You're set</div>
        <h1 className="lux-display text-[44px] leading-[1.05]">Your plan, {String(p.name) || "athlete"}.</h1>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[["Cal", result.cal.toLocaleString()], ["Protein", `${result.macros.protein}g`], ["Carbs", `${result.macros.carbs}g`], ["Fat", `${result.macros.fat}g`]].map(([l, v]) => (
            <div key={l} className="lux-tile rounded-[4px] py-4"><div className="lux-display text-[24px] leading-none">{v}</div><div className="lux-eyebrow mt-2">{l}</div></div>
          ))}
        </div>
        <div className="lux-tile rounded-[4px] p-4">
          <div className="lux-eyebrow mb-2">Your training rotation</div>
          {result.days.map((d, i) => <div key={d} className="flex justify-between border-b lux-hair py-2 text-[15px] last:border-0"><span>Day {i + 1}</span><span className="text-muted-foreground">{d}</span></div>)}
        </div>
        <p className="text-ui-sm text-muted-foreground">Calories adjust every week from your weigh-ins and what you log. Your coach can change any of this.</p>
        <button onClick={onDone} className="flex h-13 items-center justify-center gap-2 rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background">Show me around <ArrowRight className="size-4" /></button>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex items-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-[2px] flex-1 ${i <= step ? "bg-[#c9b48a]" : "bg-[#262524]"}`} />)}</div>
      {step === 0 && (
        <>
          <div className="lux-wordmark">ASCEND</div>
          <h1 className="lux-display text-[42px] leading-[1.05]">Welcome{name && !preview ? `, ${name}` : ""}. What are you working toward?</h1>
          <div className="flex flex-col gap-2">
            {GOALS.map((g) => (
              <button key={g.key} onClick={() => { set("goal", g.key); set("gain_rate", g.key === "bulk" ? 0.5 : g.key === "cut" ? -1 : 0); }}
                className={`rounded-[4px] border p-4 text-left ${p.goal === g.key ? "border-[#c9b48a]" : "border-[#262524]"}`}>
                <div className="lux-display text-[24px] leading-tight">{g.label}</div>
                <div className="mt-1 text-ui-sm text-muted-foreground">{g.sub}</div>
              </button>
            ))}
          </div>
          <Field label="Your first name"><input className={input} value={String(p.name)} placeholder="First name" autoComplete="given-name" onChange={(e) => set("name", e.target.value)} /></Field>
        </>
      )}
      {step === 1 && (
        <>
          <h1 className="lux-display text-[38px] leading-[1.05]">Your body, today.</h1>
          <div className="flex flex-wrap gap-2">{[["male", "Male"], ["female", "Female"], ["other", "Other"]].map(([k, l]) => <Chip key={k} on={p.sex === k} onClick={() => set("sex", k)}>{l}</Chip>)}</div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Age"><input className={input} inputMode="numeric" value={String(p.age)} onChange={(e) => set("age", e.target.value)} /></Field>
            <Field label="Height ft"><input className={input} inputMode="numeric" value={String(p.ft)} onChange={(e) => set("ft", e.target.value)} /></Field>
            <Field label="in"><input className={input} inputMode="decimal" value={String(p.inch)} onChange={(e) => set("inch", e.target.value)} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Weight (lb)"><input className={input} inputMode="decimal" value={String(p.weight)} onChange={(e) => set("weight", e.target.value)} /></Field>
            <Field label="Goal weight (lb)"><input className={input} inputMode="decimal" value={String(p.goal_weight)} placeholder="optional" onChange={(e) => set("goal_weight", e.target.value)} /></Field>
          </div>
          {!!p.goal && <p className="text-ui-sm lux-gold">Plan: {GOALS.find((g) => g.key === p.goal)?.label}{Number(p.goal_weight) > 60 ? ` · ${Math.abs(Number(p.goal_weight) - Number(p.weight || 0)).toFixed(0)} lb to go` : ""}</p>}
          {PACE[String(p.goal)] && (
            <Field label="Pace">
              <div className="flex flex-wrap gap-2">{PACE[String(p.goal)].map(([l, v]) => <Chip key={l} on={Number(p.gain_rate) === v} onClick={() => set("gain_rate", v)}>{l}</Chip>)}</div>
            </Field>
          )}
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="lux-display text-[38px] leading-[1.05]">How you train.</h1>
          <Field label="Experience">
            <div className="flex flex-wrap gap-2">{["New (under 1 year)", "1-3 years", "3+ years"].map((x) => <Chip key={x} on={p.experience === x} onClick={() => set("experience", x)}>{x}</Chip>)}</div>
          </Field>
          <Field label="Days a week">
            <div className="flex gap-2">{[2, 3, 4, 5, 6].map((d) => <Chip key={d} on={Number(p.train_days) === d} onClick={() => set("train_days", d)}>{d}</Chip>)}</div>
          </Field>
          <Field label="Which days, usually (optional)">
            <div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <Chip key={d} on={list("gym_days").includes(String(i))} onClick={() => set("gym_days", toggle(list("gym_days"), String(i)))}>{d}</Chip>)}</div>
          </Field>
          <Field label="Session length">
            <div className="flex gap-2">{[45, 60, 75, 90].map((d) => <Chip key={d} on={Number(p.session_min) === d} onClick={() => set("session_min", d)}>{d} min</Chip>)}</div>
          </Field>
          <Field label="Equipment">
            <div className="flex flex-wrap gap-2">{["Full gym", "Home dumbbells + bench", "Bodyweight only"].map((x) => <Chip key={x} on={p.equipment === x} onClick={() => set("equipment", x)}>{x}</Chip>)}</div>
          </Field>
          <Field label="Current lifts (optional)"><input className={input} value={String(p.lifts)} placeholder="e.g. bench 155x8, squat 185x6" onChange={(e) => set("lifts", e.target.value)} /></Field>
          <Field label="Injuries or limits (optional)"><input className={input} value={String(p.injuries)} placeholder="e.g. bad left shoulder" onChange={(e) => set("injuries", e.target.value)} /></Field>
          <Field label="Priorities (optional)"><input className={input} value={String(p.priorities)} placeholder="e.g. arms and shoulders, glutes" onChange={(e) => set("priorities", e.target.value)} /></Field>
        </>
      )}
      {step === 3 && (
        <>
          <h1 className="lux-display text-[38px] leading-[1.05]">Your days.</h1>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Usual wake"><input type="time" className={input} value={String(p.wake)} onChange={(e) => set("wake", e.target.value)} /></Field>
            <Field label="Usual bed"><input type="time" className={input} value={String(p.bed)} onChange={(e) => set("bed", e.target.value)} /></Field>
          </div>
          <Field label="Meals a day">
            <div className="flex gap-2">{["3", "4", "5", "6"].map((d) => <Chip key={d} on={p.meals_per_day === d} onClick={() => set("meals_per_day", d)}>{d}</Chip>)}</div>
          </Field>
          <Field label="Weigh-in mornings">
            <div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <Chip key={d} on={list("weigh_days").includes(String(i))} onClick={() => set("weigh_days", toggle(list("weigh_days"), String(i)))}>{d}</Chip>)}</div>
          </Field>
          <Field label="Anything about your life we should plan around? (optional)"><input className={input} value={String(p.situation)} placeholder="e.g. college student, night shifts, travel a lot" onChange={(e) => set("situation", e.target.value)} /></Field>
        </>
      )}
      {step === 4 && (
        <>
          <h1 className="lux-display text-[38px] leading-[1.05]">What you like to eat.</h1>
          <Field label="Cuisines you love"><div className="flex flex-wrap gap-2">{CUISINES.map((c) => <Chip key={c} on={list("cuisines").includes(c)} onClick={() => set("cuisines", toggle(list("cuisines"), c))}>{c}</Chip>)}</div></Field>
          <Field label="Proteins you eat"><div className="flex flex-wrap gap-2">{PROTEINS.map((c) => <Chip key={c} on={list("proteins").includes(c)} onClick={() => set("proteins", toggle(list("proteins"), c))}>{c}</Chip>)}</div></Field>
          <Field label="Won't eat (optional)"><input className={input} value={String(p.dislikes)} placeholder="e.g. mushrooms, spicy food, dairy" onChange={(e) => set("dislikes", e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Where you shop"><input className={input} value={String(p.store)} placeholder="e.g. Trader Joe's" onChange={(e) => set("store", e.target.value)} /></Field>
            <Field label="Weekly grocery budget">
              <select className={input} value={String(p.grocery_budget)} onChange={(e) => set("grocery_budget", e.target.value)}>
                {["50-75", "75-100", "100-150", "150-200", "200-250"].map((b) => <option key={b} value={b}>${b}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Your kitchen"><div className="flex flex-wrap gap-2">{["Oven", "Stovetop", "Air fryer", "Microwave", "Rice cooker"].map((c) => <Chip key={c} on={list("kitchen").includes(c)} onClick={() => set("kitchen", toggle(list("kitchen"), c))}>{c}</Chip>)}</div></Field>
        </>
      )}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      <div className="flex gap-3 pt-2">
        {step > 0 && <button aria-label="Back" onClick={() => setStep(step - 1)} className="flex h-13 w-14 items-center justify-center rounded-[2px] border lux-hair"><ArrowLeft className="size-4" /></button>}
        {step < 4 ? (
          <button disabled={!ok} onClick={() => setStep(step + 1)} className="flex h-13 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background disabled:opacity-30">Continue <ArrowRight className="size-4" /></button>
        ) : (
          <button disabled={busy} onClick={finish} className="flex h-13 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background disabled:opacity-60">
            <Sparkles className="size-4" />{busy ? "Building your program…" : "Build my plan"}
          </button>
        )}
      </div>
      {busy && <p className="text-center text-ui-xs text-muted-foreground">Writing your training program and targets. About 30 seconds.</p>}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 px-6 pb-16" style={{ paddingTop: "calc(env(safe-area-inset-top) + 28px)" }}>
      {children}
    </div>
  );
}
