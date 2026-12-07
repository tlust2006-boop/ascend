import { useState } from "react";
import { Check, Plus, X, Play, Flag, Maximize2 } from "lucide-react";
import { WorkoutMode } from "./workout.tsx";
import { LiftLine } from "./viz.tsx";
import { startTimer } from "./timers.tsx";
import { Chip } from "./week.tsx";
import { send, errorText, lb, setText, prettyDate, localDate, type State, type ProgramRow, type LoggedSet } from "./lib.ts";

const range = (r: ProgramRow) => (r.rep_low === r.rep_high ? `${r.rep_high}` : `${r.rep_low}–${r.rep_high}`);
const field = "h-11 rounded-[2px] border border-[#262524] bg-transparent px-3 text-center text-[17px] tabular-nums outline-none focus:border-[#c9b48a]";

function SetRow({ n, target, row, logged, onLog, onRemove }: {
  n: number; target: number; row: ProgramRow; logged?: LoggedSet;
  onLog: (weight: number, reps: number) => Promise<void>; onRemove: (id: string) => Promise<void>;
}) {
  const [weight, setWeight] = useState(String(target));
  const [reps, setReps] = useState("");
  const [busy, setBusy] = useState(false);
  if (logged) {
    const hit = logged.reps >= row.rep_high;
    return (
      <div className="flex items-center gap-4 py-2">
        <span className="lux-eyebrow w-10">Set {n}</span>
        <span className="lux-display flex-1 text-[24px] leading-none tabular-nums">
          {logged.weight ? `${lb(logged.weight)} × ${logged.reps}` : `${logged.reps} reps`}
          {hit && <span className="lux-eyebrow lux-gold ml-3 align-middle">Top of range</span>}
        </span>
        <button aria-label="Remove set" onClick={() => onRemove(logged.id)} className="p-2 text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
      </div>
    );
  }
  const log = async () => {
    setBusy(true);
    try { await onLog(Number(weight) || 0, Number(reps)); setReps(""); } finally { setBusy(false); }
  };
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="lux-eyebrow w-10">Set {n}</span>
      <input className={`${field} w-20`} inputMode="decimal" aria-label={`Set ${n} weight`} value={weight} onChange={(e) => setWeight(e.target.value)} />
      <span className="text-ui-xs text-muted-foreground">lb ×</span>
      <input className={`${field} w-16`} inputMode="numeric" aria-label={`Set ${n} reps`} placeholder={range(row)} value={reps}
        onChange={(e) => setReps(e.target.value)} onKeyDown={(e) => e.key === "Enter" && reps && log()} />
      <button aria-label={`Log set ${n}`} disabled={!reps || busy} onClick={log}
        className="ml-auto flex size-10 items-center justify-center rounded-full border border-[#262524] text-muted-foreground transition-colors enabled:hover:border-[#c9b48a] enabled:hover:text-[#c9b48a] disabled:opacity-40">
        <Check className="size-4" />
      </button>
    </div>
  );
}

function Exercise({ row, data, onError }: { row: ProgramRow; data: State; onError: (e: string) => void }) {
  const open = data.open!;
  const target = data.lifts[row.exercise]?.weight ?? 0;
  const logged = open.sets.filter((s) => s.exercise === row.exercise);
  const [extra, setExtra] = useState(0);
  const count = Math.max(row.sets, logged.length + (logged.length >= row.sets ? extra : 0));
  const last = data.last[row.exercise];
  const done = logged.length >= row.sets;
  const log = async (weight: number, reps: number) => {
    try {
      await send("POST", "/api/sets", { session: open.id, date: open.date, exercise: row.exercise, set_no: logged.length + 1, weight, reps });
      // Rest per the coach: 2:30 on the main lifts, straight into the partner of a superset, 1:30 after the pair.
      const rest = /a$/.test(row.grp) ? 0 : /b$/.test(row.grp) ? 90 : Number(row.grp) <= 3 ? 150 : 90;
      if (rest) startTimer(`After ${row.exercise}, set ${logged.length + 1}`, rest, "rest");
    } catch (e) { onError(errorText(e)); }
  };
  const remove = async (id: string) => { try { await send("DELETE", `/api/sets/${id}`); } catch (e) { onError(errorText(e)); } };
  return (
    <section className={`border-b border-[#262524] pb-5 ${done ? "opacity-70" : ""}`}>
      <div className="flex items-baseline gap-3 pt-6">
        <span className="lux-eyebrow lux-gold w-8">{row.grp}</span>
        <h3 className="lux-display flex-1 text-[26px] leading-tight">{row.exercise}</h3>
        <span className="text-ui-sm tabular-nums text-muted-foreground">{row.sets} × {range(row)}{target ? ` · ${lb(target)}` : ""}</span>
      </div>
      {last && <p className="mb-2 mt-1 pl-11 text-ui-xs text-muted-foreground">Last, {prettyDate(last.date)}: {setText(last.sets)}</p>}
      <div className="pl-11">
        {Array.from({ length: count }, (_, i) => (
          <SetRow key={logged[i]?.id ?? `new-${i}`} n={i + 1} target={logged[i - 1]?.weight ?? target} row={row} logged={logged[i]} onLog={log} onRemove={remove} />
        ))}
        {done && logged.length >= count && (
          <button onClick={() => setExtra((x) => x + 1)} className="lux-eyebrow mt-2 flex items-center gap-1.5 hover:text-foreground"><Plus className="size-3" />Add set</button>
        )}
      </div>
    </section>
  );
}

export function Lift({ data, onCoach, lifts }: { data: State; onCoach: () => void; lifts?: { name: string; points: { date: string; weight: number }[] }[] }) {
  const [reviewing, setReviewing] = useState(false);
  const review = async () => {
    setReviewing(true);
    try { await send("POST", "/api/review/program", { date: localDate(), focus: "He asked for a review now." }); onCoach(); } catch (e) { setError(errorText(e)); } finally { setReviewing(false); }
  };
  const [day, setDay] = useState(data.nextDay);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(false);
  const open = data.open;
  const shownDay = open ? open.day : day;
  const rows = data.program.filter((p) => p.day === shownDay);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const start = () => run(async () => { setNotice(""); await send("POST", "/api/sessions", { date: localDate(), day }); setMode(true); });
  const finish = () => run(async () => {
    setNotice("Saving and reviewing your workout…");
    const { changes, stalled, review } = await send<{ changes: { exercise: string; from: number; to: number }[]; stalled?: string[]; review?: string }>("POST", `/api/sessions/${open!.id}/finish`);
    const up = changes.length
      ? `Weight goes up next time: ${changes.map((c) => `${c.exercise} ${lb(c.from)} to ${lb(c.to)}`).join("; ")}.`
      : "No weight jumps this time: hit the top of the range on every set to earn one.";
    const stuck = stalled?.length ? ` Stalled 3 sessions: ${stalled.join(", ")}.` : "";
    setNotice(`${up}${stuck}${review ? `\n\n${review}` : ""}`);
  });
  const discard = () => {
    if (!confirm("Discard this workout? Its sets won't count.")) return;
    run(async () => { await send("POST", `/api/sessions/${open!.id}/discard`); setNotice("Workout discarded."); });
  };
  const total = rows.reduce((n, r) => n + r.sets, 0);
  if (mode && open) {
    return <WorkoutMode data={data} onClose={() => setMode(false)} onFinish={() => { setMode(false); finish(); }} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="lux-eyebrow">{open ? `In progress · started ${prettyDate(open.date)}` : `Up next · Day ${data.nextDay}`}</div>
        <h1 className="lux-display mt-2 text-[44px] leading-[1.05]">{data.dayNames[shownDay - 1]}</h1>
        <div className="mt-2 text-ui-sm text-muted-foreground">
          {open ? `${open.sets.length} of ${total} sets logged` : `${rows.length} exercises · ${total} working sets`}
        </div>
      </div>

      {!open && (
        <div className="flex flex-wrap gap-2">
          {data.dayNames.map((name, i) => <Chip key={name} on={day === i + 1} onClick={() => setDay(i + 1)}>{name}</Chip>)}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {open ? (
          <>
            <button onClick={() => setMode(true)} className="flex h-12 w-full basis-full items-center justify-center gap-2 rounded-[2px] bg-[#c9b48a] text-[12px] font-medium uppercase tracking-[0.2em] text-black"><Maximize2 className="size-4" />Workout mode</button>
            <button disabled={busy} onClick={finish} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[12px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-50"><Flag className="size-4" />Finish workout</button>
            <button disabled={busy} onClick={discard} className="h-12 rounded-[2px] border border-[#262524] px-5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Discard</button>
          </>
        ) : (
          <button disabled={busy} onClick={start} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[12px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-50"><Play className="size-4" />Start {data.dayNames[day - 1]}</button>
        )}
      </div>
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="whitespace-pre-wrap border-l-2 border-[#c9b48a] pl-4 text-[15px] leading-relaxed">{notice}</p>}

      {open ? (
        <div>{rows.map((row) => <Exercise key={row.id} row={row} data={data} onError={setError} />)}</div>
      ) : (
        <div className="border-t border-[#262524]">
          {rows.map((row) => {
            const lift = data.lifts[row.exercise];
            const last = data.last[row.exercise];
            return (
              <div key={row.id} className="flex items-start gap-3 border-b border-[#262524] py-4">
                <span className="lux-eyebrow lux-gold w-8 pt-1.5">{row.grp}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[16px]">{row.exercise}</div>
                  <div className="mt-0.5 truncate text-ui-xs text-muted-foreground">{last ? `Last, ${prettyDate(last.date)}: ${setText(last.sets)}` : "No history yet"}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="lux-display text-[24px] leading-none tabular-nums">{lift?.weight ? lb(lift.weight) : "BW"}</div>
                  <div className="mt-1 text-ui-xs text-muted-foreground">{row.sets} × {range(row)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <section>
        <div className="mb-8 flex flex-col gap-3">
          <div className="lux-eyebrow border-b border-[#262524] pb-2">Program review</div>
          <button disabled={reviewing} onClick={review} className="h-11 w-fit rounded-[2px] border border-[#262524] px-5 text-[11px] uppercase tracking-[0.2em] hover:border-[#c9b48a] disabled:opacity-50">{reviewing ? "Reviewing…" : `Review program${data.settings.last_review ? ` · last ${prettyDate(data.settings.last_review)}` : ""}`}</button>
        </div>
        {lifts && lifts.length > 0 && (
          <div className="mb-8 flex flex-col gap-3">
            <div className="lux-eyebrow border-b border-[#262524] pb-2">Progress</div>
            <div className="grid grid-cols-2 gap-3 phone:grid-cols-1">{lifts.map((l) => <LiftLine key={l.name} name={l.name} points={l.points} />)}</div>
          </div>
        )}
        <div className="lux-eyebrow border-b border-[#262524] pb-2">Recent workouts</div>
        {data.sessions.slice(0, 10).map((s) => (
          <div key={s.id} className="flex items-center justify-between border-b border-[#262524] py-3.5">
            <span className="text-[15px]">{s.day_name === "Fitbod" ? "Fitbod session" : s.day_name}</span>
            <span className="text-ui-sm tabular-nums text-muted-foreground">{prettyDate(s.date, true)} · {s.sets} sets</span>
          </div>
        ))}
        {!data.sessions.length && <p className="py-4 text-ui-sm text-muted-foreground">No workouts yet.</p>}
      </section>
    </div>
  );
}
