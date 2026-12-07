import { NotifyCard } from "./notify.tsx";
import { useEffect, useRef, useState } from "react";
import type { Brain } from "./goals.tsx";
import { SuppCheck, type Extras } from "./supps.tsx";
import { ArrowRight, Check, ChefHat } from "lucide-react";
import { send, errorText, prettyDate, localDate, nowTime, shiftDate, hoursSlept, clock, lb, totals, retime, type State, type Eat } from "./lib.ts";
import { MacroRings } from "./viz.tsx";

function Row({ label, value, sub, onOpen }: { label: string; value: string; sub?: string; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="group flex w-full items-center gap-4 border-b lux-hair py-5 text-left">
      <div className="lux-eyebrow w-20 shrink-0">{label}</div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[16px]">{value}</div>
        {sub && <div className="mt-0.5 truncate text-ui-xs text-muted-foreground">{sub}</div>}
      </div>
      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

const greeting = (h: number) => (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");

function CoachNote({ brain, go }: { brain?: Brain; go: (tab: string) => void }) {
  const asked = useRef(false);
  const [busy, setBusy] = useState(false);
  const today = localDate();
  useEffect(() => {
    // The morning note is written by the hourly job; if it hasn't run yet, write it now.
    if (!brain || brain.daily || asked.current || new Date().getHours() < 6) return;
    asked.current = true;
    setBusy(true);
    send("POST", "/api/brain/daily", { date: today, clock: new Date().toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }) })
      .catch(() => {}).finally(() => setBusy(false));
  }, [brain?.daily]);
  const note = brain?.workout ?? brain?.daily;
  const [open, setOpen] = useState(false);
  if (!note && !busy) return null;
  return (
    <button onClick={() => (open ? go("coach") : setOpen(true))} className="flex w-full items-start gap-3 text-left">
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#c9b48a]" />
      <span className={`text-[15px] leading-relaxed text-[#d9d5ce] ${open ? "" : "line-clamp-2"}`}>
        {busy && !note ? "…" : note!.body}
        {open && <span className="lux-eyebrow lux-gold ml-2">Ask coach ›</span>}
      </span>
    </button>
  );
}

/** The week at a glance: three numbers instead of a paragraph. */
function WeekTiles({ data, brain, recap }: { data: State; brain?: Brain; recap?: { date: string; body: string } | null }) {
  const [open, setOpen] = useState(false);
  const today = localDate();
  const monday = shiftDate(today, -((new Date().getDay() + 6) % 7));
  const workouts = data.sessions.filter((s) => s.date >= monday && s.day_name !== "Fitbod").length;
  const nights = data.sleep.filter((s) => s.date > shiftDate(today, -7));
  const avg = nights.length ? nights.reduce((t, s) => t + hoursSlept(s.bed, s.wake), 0) / nights.length : null;
  const tiles = [
    { label: "On target", value: brain ? `${brain.analysis.hits7}/7` : "–", sub: "days" },
    { label: "Workouts", value: String(workouts), sub: "this week" },
    { label: "Sleep", value: avg ? avg.toFixed(1) : "–", sub: "avg hours" },
  ];
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <span className="lux-eyebrow">This week</span>
        {recap && <button onClick={() => setOpen(!open)} className="lux-eyebrow hover:text-foreground">{open ? "Hide recap" : "Recap ›"}</button>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map((t) => (
          <div key={t.label} className="lux-tile flex flex-col items-center rounded-[4px] px-2 py-4">
            <span className="lux-display text-[34px] leading-none tabular-nums">{t.value}</span>
            <span className="lux-eyebrow mt-2">{t.label}</span>
          </div>
        ))}
      </div>
      {open && recap && <p className="text-[14px] leading-relaxed text-muted-foreground">{recap.body}</p>}
    </section>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// On weigh-in mornings (Mon, Wed, Fri by default), a prompt until the weight is logged.
function WeighIn({ data }: { data: State }) {
  const today = localDate();
  const days = (data.settings.weigh_days ?? "1,3,5").split(",").map(Number);
  const [lb, setLb] = useState("");
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const done = data.weights.some((w) => w.date === today);
  const now = new Date();
  if (!days.includes(now.getDay()) || done || now.getHours() >= 15) return msg ? <p role="status" className="text-ui-sm">{msg}</p> : null;
  const save = async () => {
    setError("");
    try {
      const r = await send<{ cal?: number }>("POST", "/api/weights", { date: today, lb: Number(lb) });
      const prev = data.weights[data.weights.length - 1];
      const d = prev ? Math.round((Number(lb) - prev.lb) * 10) / 10 : null;
      setMsg(`Logged ${lb} lb${d !== null ? ` (${d > 0 ? "+" : ""}${d} since ${prettyDate(prev.date)})` : ""}. Trend matters, not one reading.`);
    } catch (e) { setError(errorText(e)); }
  };
  return (
    <div className="lux-tile flex flex-col gap-3 rounded-[4px] p-5">
      <div className="lux-eyebrow lux-gold">{DAYS[now.getDay()]} weigh-in · fasted</div>
      <div className="flex gap-2">
        <input className="h-11 w-28 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] tabular-nums outline-none focus:border-[#c9b48a]" inputMode="decimal" placeholder="lb"
          value={lb} onChange={(e) => setLb(e.target.value)} onKeyDown={(e) => e.key === "Enter" && lb && save()} />
        <button disabled={!lb} onClick={save} className="h-11 flex-1 rounded-[2px] bg-foreground text-[11px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-40">Log weight</button>
      </div>
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </div>
  );
}

export function Today({ data, eat, go, onCook, brain, extras }: {
  data: State; eat: Eat; go: (tab: string, sub?: string) => void; onCook: (id: string) => void; brain?: Brain; extras?: Extras;
}) {
  const today = localDate();
  const [error, setError] = useState("");
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const sum = totals(data.meals);
  const sleep = data.sleep.find((s) => s.date === today);
  const latest = data.weights[data.weights.length - 1];
  const lifted = data.sessions.find((s) => s.date === today);
  // Running late: the rest of today's meals slide to fit the hours left.
  const lastAte = data.meals.map((x) => x.time).filter(Boolean).sort().pop();
  const plan = retime(data.plan, data.settings, lastAte, now).meals.filter((p) => p.kind !== "out");
  const next = plan.find((p) => !p.eaten);
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const late = next && toMin(next.time) < mins - 30 && !next.eaten;
  const cookToday = eat.cooks.find((c) => c.date === today);
  const cookRecipe = cookToday && eat.recipes.find((r) => r.id === cookToday.recipe);
  const ate = async () => {
    if (!next) return;
    try { await send("PATCH", `/api/plan_meals/${next.id}`, { eaten: true, time: nowTime() }); } catch (e) { setError(errorText(e)); }
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-baseline justify-between">
        <h1 className="lux-display text-[30px] leading-none">{greeting(now.getHours())}</h1>
        <span className="lux-eyebrow">{prettyDate(today, true)}</span>
      </div>

      <section className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between">
          <div className="lux-eyebrow">Fuel</div>
          <button onClick={() => go("eat", "log")} className="lux-eyebrow hover:text-foreground">Log food</button>
        </div>
        <MacroRings sum={sum} settings={data.settings} />
        {brain && brain.analysis.mode === "smart" && (
          <p className="text-ui-sm text-muted-foreground">
            <span className="lux-gold">{brain.analysis.hits7} / 7</span> days on target · 5 earns +100
          </p>
        )}
      </section>

      <NotifyCard />
      <CoachNote brain={brain} go={go} />

      <WeighIn data={data} />



      {next ? (
        <div className="lux-tile rounded-[4px] p-5">
          <div className="flex items-center justify-between">
            <div className={`lux-eyebrow ${late ? "text-[#d0745f]" : ""}`}>{late ? "Overdue" : "Next meal"} · {clock(next.time)}</div>
            <div className="lux-eyebrow">{plan.filter((p) => p.eaten).length} of {plan.length} eaten</div>
          </div>
          {eat.recipes.find((r) => r.id === next.recipe)?.image && <img src={eat.recipes.find((r) => r.id === next.recipe)!.image} alt="" className="mt-4 aspect-[16/9] w-full rounded-[2px] object-cover" />}
          <div className="lux-display mt-3 text-[28px] leading-tight">{next.title}</div>
          <div className="mt-1 text-ui-sm text-muted-foreground">{next.cal.toLocaleString()} cal · {next.protein} g protein</div>
          <div className="mt-5 flex gap-2">
            <button onClick={ate} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[11px] font-medium uppercase tracking-[0.2em] text-background">
              <Check className="size-4" />Ate it
            </button>
            {next.recipe && (
              <button onClick={() => onCook(next.recipe)} className="flex h-11 items-center gap-2 rounded-[2px] border lux-hair px-4 text-[11px] uppercase tracking-[0.2em]">
                <ChefHat className="size-4" />Recipe
              </button>
            )}
          </div>
          {error && <p role="alert" className="mt-3 text-ui-sm text-destructive">{error}</p>}
        </div>
      ) : (
        <button onClick={() => go("eat", !plan.length && eat.grocery.length ? "shop" : "plan")} className="lux-tile rounded-[4px] p-5 text-left">
          <div className="lux-eyebrow">Eating program</div>
          <div className="lux-display mt-2 text-[26px]">
            {plan.length ? "All meals done" : eat.meals.length ? `Week of ${prettyDate(eat.week)} planned` : "Plan your week"}
          </div>
          {!plan.length && eat.meals.length > 0 && <div className="mt-1 text-ui-sm text-muted-foreground">{eat.grocery.filter((g) => !g.checked).length} to buy</div>}
        </button>
      )}


      {extras && extras.supplements.some((s) => s.active) && (
        <section>
          <div className="flex items-baseline justify-between border-b border-[#262524] pb-2">
            <span className="lux-eyebrow">Supplements</span>
            <button onClick={() => go("eat", "supps")} className="lux-eyebrow hover:text-foreground">Stack</button>
          </div>
          {extras.supplements.filter((s) => s.active).sort((a, b) => Number(a.taken) - Number(b.taken) || a.slot - b.slot).map((s) => <SuppCheck key={s.id} s={s} compact />)}
        </section>
      )}

      <WeekTiles data={data} brain={brain} recap={extras?.recap} />

      <section>
        <Row label="Train" onOpen={() => go("train")}
          value={lifted ? `Done · ${lifted.day_name}` : data.open ? `In progress · ${data.open.day_name}` : `Day ${data.nextDay} · ${data.dayNames[data.nextDay - 1]}`}
          sub={lifted ? `${lifted.sets} sets logged` : data.open ? `${data.open.sets.length} sets so far` : "Up next in your rotation"} />
        {cookRecipe && <Row label="Cook" onOpen={() => onCook(cookRecipe.id)} value={cookRecipe.title} sub={`${cookToday!.portions} portions · open cook mode`} />}
        <Row label="Sleep" onOpen={() => go("sleep")}
          value={sleep ? `${hoursSlept(sleep.bed, sleep.wake).toFixed(1)} h` : "Log last night"}
          sub={sleep ? `${clock(sleep.bed)} to ${clock(sleep.wake)}` : `Target: up at ${clock(data.settings.wake ?? "08:30")}`} />
        <Row label="Body" onOpen={() => go("body")}
          value={latest ? `${lb(latest.lb)} lb` : "Log your weight"}
          sub={latest ? `${prettyDate(latest.date)} · ${lb(Math.max(0, Number(data.settings.goal_weight || 165) - latest.lb))} lb to ${data.settings.goal_weight || 165}` : undefined} />
      </section>
    </div>
  );
}
