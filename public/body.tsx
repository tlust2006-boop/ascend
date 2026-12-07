import { NotifySetting, AccountSection } from "./notify.tsx";
import { useEffect, useState, type ChangeEvent } from "react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@blob/ui";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine } from "recharts";
import { Upload, Moon } from "lucide-react";
import { SleepMode, SleepStart, AlarmSchedule, alarmFor, type AlarmChoice } from "./sleepmode.tsx";
import { SleepBars } from "./viz.tsx";
import { GoalPanel, type Brain } from "./goals.tsx";
import type { Extras } from "./supps.tsx";
import { Progress, TrainingSetup } from "./progress.tsx";
import { send, errorText, shiftDate, localDate, prettyDate, hoursSlept, clock, lb, parseFitbod, type State } from "./lib.ts";

const field = "h-11 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] tabular-nums outline-none focus:border-[#c9b48a]";
const primary = "flex h-12 items-center justify-center gap-2 rounded-[2px] bg-foreground px-6 text-[12px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-50";

function Note({ text, error }: { text: string; error: string }) {
  if (error) return <p role="alert" className="text-ui-sm text-destructive">{error}</p>;
  return text ? <p role="status" className="border-l-2 border-[#c9b48a] pl-4 text-ui-sm">{text}</p> : null;
}

export function SleepTab({ data, extras }: { data: State; extras?: Extras }) {
  const [sleeping, setSleeping] = useState(false);
  const [picking, setPicking] = useState(false);
  const [choice, setChoice] = useState<AlarmChoice>({ sound: "chime", link: "" });
  const calendar = extras?.calendar ?? [];
  const tonight = alarmFor(new Date().getHours() >= 12 ? shiftDate(localDate(), 1) : localDate(), data.settings, calendar);
  const today = localDate();
  const mine = data.sleep.find((s) => s.date === today);
  const bedTarget = data.settings.bed ?? "00:00", wakeTarget = data.settings.wake ?? "08:30";
  const [bed, setBed] = useState(mine?.bed ?? bedTarget);
  const [wake, setWake] = useState(mine?.wake ?? wakeTarget);
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const hours = hoursSlept(bed, wake);
  const save = async () => {
    setError(""); setMsg("");
    try { await send("POST", "/api/sleep", { date: today, bed, wake }); setMsg(`Saved last night: ${hours.toFixed(1)} h.`); } catch (e) { setError(errorText(e)); }
  };
  const nights = data.sleep.slice(0, 14);
  const onTime = nights.filter((s) => s.wake <= wakeTarget).length;
  const avg = nights.length ? nights.reduce((t, s) => t + hoursSlept(s.bed, s.wake), 0) / nights.length : 0;

  return (
    <div className="flex flex-col gap-10">
      {picking && <SleepStart onCancel={() => setPicking(false)} onStart={(c) => { setChoice(c); setPicking(false); setSleeping(true); }} />}
      {sleeping && <SleepMode settings={data.settings} calendar={calendar} choice={choice} onClose={() => setSleeping(false)} />}
      <div className="lux-tile flex items-center gap-5 rounded-[4px] p-5" style={{ background: "radial-gradient(120% 120% at 100% 0%, #1d1a15 0%, #121212 60%)" }}>
        <div className="min-w-0 flex-1">
          <div className="lux-eyebrow lux-gold">Next alarm</div>
          <div className="lux-display mt-1 text-[52px] leading-none tabular-nums">{clock(tonight.time)}</div>
          <div className="mt-1 truncate text-ui-xs text-muted-foreground">{tonight.why}</div>
        </div>
        <button onClick={() => setPicking(true)} className="flex h-14 shrink-0 items-center gap-2 rounded-[2px] bg-foreground px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background">
          <Moon className="size-4" />Sleep
        </button>
      </div>

      <div>
        <div className="lux-eyebrow">Last night</div>
      </div>

      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-4 border-y border-[#262524] py-6">
        <label className="flex min-w-0 flex-col gap-2"><span className="lux-eyebrow">In bed</span>
          <input type="time" className={`${field} w-full px-2 text-[16px]`} value={bed} onChange={(e) => setBed(e.target.value)} /></label>
        <label className="flex min-w-0 flex-col gap-2"><span className="lux-eyebrow">Up</span>
          <input type="time" className={`${field} w-full px-2 text-[16px]`} value={wake} onChange={(e) => setWake(e.target.value)} /></label>
        <div className="text-right">
          <div className="lux-display text-[48px] leading-none tabular-nums">{hours.toFixed(1)}</div>
          <div className="lux-eyebrow mt-1">hours</div>
        </div>
      </div>
      <button onClick={save} className={primary}>{mine ? "Update last night" : "Save last night"}</button>
      <Note text={msg} error={error} />

      <section className="flex flex-col gap-3">
        <span className="lux-eyebrow">Alarms</span>
        <AlarmSchedule settings={data.settings} calendar={calendar} />
      </section>

      {nights.length > 0 && <SleepBars nights={nights.map((s) => ({ date: s.date, hours: hoursSlept(s.bed, s.wake), late: s.wake > wakeTarget }))} wake={clock(wakeTarget)} />}

      <section>
        <div className="flex items-baseline justify-between border-b border-[#262524] pb-2">
          <span className="lux-eyebrow">Last two weeks</span>
          {nights.length > 0 && <span className="lux-eyebrow">{avg.toFixed(1)} h avg · up on time {onTime} of {nights.length}</span>}
        </div>
        {nights.map((s) => {
          const h = hoursSlept(s.bed, s.wake);
          const late = s.wake > wakeTarget;
          return (
            <div key={s.date} className="flex items-center gap-4 border-b border-[#262524] py-3.5">
              <span className="w-24 shrink-0 text-[14px]">{prettyDate(s.date, true)}</span>
              <div className="h-[3px] flex-1 bg-[#1c1c1c]"><div className="h-[3px]" style={{ width: `${Math.min(100, (h / 10) * 100)}%`, background: late ? "#8d8880" : "#c9b48a" }} /></div>
              <span className="w-36 shrink-0 text-right text-ui-xs tabular-nums text-muted-foreground">{clock(s.bed)} to {clock(s.wake)}</span>
              <span className="lux-display w-12 shrink-0 text-right text-[20px] tabular-nums">{h.toFixed(1)}</span>
            </div>
          );
        })}
        {!nights.length && <p className="py-4 text-ui-sm text-muted-foreground">No nights logged yet.</p>}
      </section>
    </div>
  );
}

const TARGETS = [
  ["bed", "Bedtime", ""], ["wake", "Wake time", ""], ["height_in", "Height", "in"], ["age", "Age", ""],
] as const;

export function BodyTab({ data, brain, extras, onCoach }: { data: State; brain?: Brain; extras?: Extras; onCoach: () => void }) {
  const [weight, setWeight] = useState("");
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const [targets, setTargets] = useState<Record<string, string>>(data.settings);
  const [importing, setImporting] = useState(false);
  const goal = Number(data.settings.goal_weight) || 165;
  const latest = data.weights[data.weights.length - 1];
  const first = data.weights[0];
  const config = { lb: { label: "Bodyweight", color: "#c9b48a" } };
  const run = async (fn: () => Promise<string>) => {
    setError(""); setMsg("");
    try { setMsg(await fn()); } catch (e) { setError(errorText(e)); }
  };
  const logWeight = () => run(async () => {
    const r = await send<{ cal?: number; macros?: { protein: number } }>("POST", "/api/weights", { date: localDate(), lb: Number(weight) });
    setWeight("");
    return `Saved ${weight} lb for today. Targets: ${r.cal?.toLocaleString() ?? "?"} cal, ${r.macros?.protein ?? "?"} g protein.`;
  });
  const saveTarget = (key: string, label: string) => run(async () => {
    await send("POST", "/api/settings", { key, value: targets[key] });
    return `${label} set to ${targets[key]}.`;
  });
  const importFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImporting(true);
    run(async () => {
      const sessions = parseFitbod(await file.text());
      let added = 0, sets = 0;
      for (let i = 0; i < sessions.length; i += 40) {
        const r = await send<{ sessions: number; sets: number }>("POST", "/api/import", { sessions: sessions.slice(i, i + 40) });
        added += r.sessions; sets += r.sets;
      }
      return `Imported ${added} new workouts (${sets} sets) from Fitbod. ${sessions.length - added} were already here.`;
    }).finally(() => setImporting(false));
  };

  return (
    <div className="flex flex-col gap-10">
      <div>
        <div className="lux-eyebrow">Body</div>
        <div className="mt-2 flex items-end gap-3">
          <h1 className="lux-display text-[64px] leading-none tabular-nums">{latest ? lb(latest.lb) : "—"}</h1>
          <span className="lux-display pb-2 text-[22px] text-muted-foreground">lb</span>
        </div>
        {latest && (
          <p className="mt-2 text-ui-sm text-muted-foreground">
            {prettyDate(latest.date)} · {lb(Math.max(0, goal - latest.lb))} lb to {goal}
            {(() => {
              const since = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
              const recent = data.weights.filter((w) => w.date >= since);
              return recent.length >= 3 ? ` · 2-week average ${lb(Math.round((recent.reduce((t, w) => t + w.lb, 0) / recent.length) * 10) / 10)}` : "";
            })()}
            {first && first !== latest ? ` · ${latest.lb >= first.lb ? "+" : ""}${lb(Math.round((latest.lb - first.lb) * 10) / 10)} lb since ${prettyDate(first.date)}` : ""}
          </p>
        )}
      </div>

      <div className="flex items-end gap-3">
        <label className="flex flex-col gap-2"><span className="lux-eyebrow">Today, fasted</span>
          <input className={`${field} w-32`} inputMode="decimal" placeholder="lb" value={weight} onChange={(e) => setWeight(e.target.value)} onKeyDown={(e) => e.key === "Enter" && weight && logWeight()} /></label>
        <button disabled={!weight} onClick={logWeight} className={`${primary} flex-1`}>Log weight</button>
      </div>
      <Note text={msg} error={error} />

      {data.weights.length > 1 && (
        <ChartContainer config={config} className="h-64">
          <LineChart data={data.weights.map((w) => ({ ...w, day: prettyDate(w.date) }))} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="#1c1c1c" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={36} allowDecimals={false}
              domain={[(min: number) => Math.floor((min - 3) / 5) * 5, Math.max(goal, 155)]} />
            <ReferenceLine y={goal} stroke="#8d8880" strokeDasharray="3 4" />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line dataKey="lb" stroke="var(--color-lb)" strokeWidth={1.5} dot={{ r: 2.5, fill: "#c9b48a" }} />
          </LineChart>
        </ChartContainer>
      )}

      <GoalPanel data={data} brain={brain} />

      {extras && <Progress data={data} extras={extras} />}

      <TrainingSetup data={data} onReview={onCoach} />

      <section>
        <div className="lux-eyebrow border-b border-[#262524] pb-2">Schedule and profile</div>
        {TARGETS.map(([key, label, unit]) => (
          <div key={key} className="flex items-center gap-3 border-b border-[#262524] py-3">
            <span className="flex-1 text-[15px]">{label}</span>
            {targets[key] !== data.settings[key] && (
              <button onClick={() => saveTarget(key, label)} className="lux-eyebrow lux-gold px-2">Save</button>
            )}
            <input className="w-24 bg-transparent text-right text-[17px] tabular-nums outline-none focus:text-[#c9b48a]" aria-label={label}
              value={targets[key] ?? ""} onChange={(e) => setTargets({ ...targets, [key]: e.target.value })} />
            <span className="w-4 text-ui-xs text-muted-foreground">{unit}</span>
          </div>
        ))}
      </section>

      <NotifySetting />
      <InstallApp />
      <AccountSection />

      <section className="flex flex-col gap-3">
        <div className="lux-eyebrow border-b border-[#262524] pb-2">Fitbod history</div>

        <label className="w-fit cursor-pointer">
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={importFile} />
          <span className="flex h-11 items-center gap-2 rounded-[2px] border border-[#262524] px-5 text-[11px] uppercase tracking-[0.2em] hover:border-[#c9b48a]">
            <Upload className="size-4" />{importing ? "Importing…" : "Import Fitbod CSV"}
          </span>
        </label>
      </section>
    </div>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global { interface Window { __install?: InstallEvent } }

// Shown only in a browser that offers to install ASCEND as its own app (Chrome on a Mac).
function InstallApp() {
  const [can, setCan] = useState(!!window.__install);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const on = () => setCan(true);
    window.addEventListener("bulk-installable", on);
    return () => window.removeEventListener("bulk-installable", on);
  }, []);
  if (!can) return null;
  const install = async () => {
    const e = window.__install;
    if (!e) return;
    await e.prompt();
    const { outcome } = await e.userChoice;
    setMsg(outcome === "accepted" ? "Installed. ASCEND is in your Applications folder and Launchpad." : "Not installed.");
    window.__install = undefined;
    setCan(false);
  };
  return (
    <section className="flex flex-col gap-3">
      <div className="lux-eyebrow border-b border-[#262524] pb-2">This device</div>
      <button onClick={install} className="h-11 w-fit rounded-[2px] border border-[#262524] px-5 text-[11px] uppercase tracking-[0.2em] hover:border-[#c9b48a]">Install ASCEND as an app</button>
      {msg && <p role="status" className="text-ui-sm">{msg}</p>}
    </section>
  );
}
