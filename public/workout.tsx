// Workout mode: one exercise at a time, big steppers for weight and reps, the screen kept awake,
// supersets alternating on their own, and the rest timer started after every set.
import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, Minus, Plus, Check, Flag } from "lucide-react";
import { send, errorText, lb, setText, prettyDate, type State, type ProgramRow } from "./lib.ts";
import { startTimer, useTimers } from "./timers.tsx";
import { useWakeLock } from "./cook.tsx";

const range = (r: ProgramRow) => (r.rep_low === r.rep_high ? `${r.rep_high}` : `${r.rep_low}–${r.rep_high}`);

function Stepper({ label, value, step, onChange, unit }: { label: string; value: number; step: number; onChange: (v: number) => void; unit: string }) {
  const btn = "flex size-14 shrink-0 items-center justify-center rounded-full border border-[#262524] text-muted-foreground active:border-[#c9b48a] active:text-[#c9b48a]";
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="lux-eyebrow">{label}</span>
      <div className="flex items-center gap-5">
        <button aria-label={`Less ${label.toLowerCase()}`} className={btn} onClick={() => onChange(Math.max(0, Math.round((value - step) * 10) / 10))}><Minus className="size-5" /></button>
        <div className="w-28 text-center">
          <input aria-label={label} inputMode="decimal" value={String(value)}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="lux-display w-full bg-transparent text-center text-[64px] leading-none tabular-nums outline-none" />
          <div className="lux-eyebrow mt-1">{unit}</div>
        </div>
        <button aria-label={`More ${label.toLowerCase()}`} className={btn} onClick={() => onChange(Math.round((value + step) * 10) / 10)}><Plus className="size-5" /></button>
      </div>
    </div>
  );
}

export function WorkoutMode({ data, onClose, onFinish }: { data: State; onClose: () => void; onFinish: () => void }) {
  useWakeLock(true);
  const open = data.open!;
  const rows = data.program.filter((p) => p.day === open.day);
  const loggedFor = (ex: string) => open.sets.filter((s) => s.exercise === ex);
  const firstOpen = Math.max(0, rows.findIndex((r) => loggedFor(r.exercise).length < r.sets));
  const [idx, setIdx] = useState(firstOpen);
  const row = rows[idx];
  const logged = loggedFor(row.exercise);
  const lift = data.lifts[row.exercise];
  const target = lift?.weight ?? 0;
  const [weight, setWeight] = useState(target);
  const [reps, setReps] = useState(row.rep_high);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const timers = useTimers();

  // Each exercise opens on its target weight, or the weight of its last set this session.
  useEffect(() => {
    const done = loggedFor(row.exercise);
    setWeight(done[done.length - 1]?.weight ?? target);
    setReps(done[done.length - 1]?.reps ?? row.rep_high);
  }, [idx]);

  const partner = (r: ProgramRow) => {
    const m = r.grp.match(/^(\d+)([ab])$/);
    if (!m) return -1;
    return rows.findIndex((x) => x.grp === `${m[1]}${m[2] === "a" ? "b" : "a"}`);
  };

  const log = async () => {
    setBusy(true); setError("");
    try {
      const setNo = logged.length + 1;
      await send("POST", "/api/sets", { session: open.id, date: open.date, exercise: row.exercise, set_no: setNo, weight, reps });
      const isA = /a$/.test(row.grp), isB = /b$/.test(row.grp);
      const rest = isA ? 0 : isB ? 90 : Number(row.grp) <= 3 ? 150 : 90;
      if (rest) startTimer(`After ${row.exercise}, set ${setNo}`, rest, "rest");
      const p = partner(row);
      // Supersets alternate: a then b, then back to a while sets remain.
      if (p >= 0 && loggedFor(rows[p].exercise).length < rows[p].sets) setIdx(p);
      else if (setNo >= row.sets) {
        const next = Math.max(idx, p) + 1;
        if (next < rows.length) setIdx(next);
      }
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const remove = async (id: string) => { try { await send("DELETE", `/api/sets/${id}`); } catch (e) { setError(errorText(e)); } };

  const totalSets = rows.reduce((n, r) => n + r.sets, 0);
  const doneSets = rows.reduce((n, r) => n + Math.min(r.sets, loggedFor(r.exercise).length), 0);
  const last = data.last[row.exercise];
  const exerciseDone = logged.length >= row.sets;
  const p = partner(row);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center gap-3 border-b border-[#262524] px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="lux-eyebrow">Workout mode · {open.day_name} · exercise {idx + 1} of {rows.length}</div>
          <div className="text-ui-sm">{doneSets} of {totalSets} sets done</div>
        </div>
        <button aria-label="Close workout mode" className="p-2 text-muted-foreground hover:text-foreground" onClick={onClose}><X className="size-5" /></button>
      </div>
      <div className="h-px bg-border"><div className="h-px bg-[#c9b48a] transition-all" style={{ width: `${totalSets ? (doneSets / totalSets) * 100 : 0}%` }} /></div>

      <div className="flex-1 overflow-y-auto px-5 pb-56 pt-8">
        <div className="mx-auto flex max-w-xl flex-col gap-8">
          <div className="text-center">
            <div className="lux-eyebrow lux-gold">{row.grp}{p >= 0 ? ` · superset with ${rows[p].exercise}` : ""}</div>
            <h1 className="lux-display mt-3 text-[40px] leading-tight">{row.exercise}</h1>
            <div className="mt-2 text-ui-sm text-muted-foreground">{row.sets} × {range(row)}{target ? ` at ${lb(target)} lb` : ""}</div>
            {last && <div className="mt-1 text-ui-xs text-muted-foreground">Last, {prettyDate(last.date)}: {setText(last.sets)}</div>}
          </div>

          <div className="flex justify-center gap-2">
            {Array.from({ length: Math.max(row.sets, logged.length) }, (_, i) => (
              <span key={i} className={`h-1 w-10 ${i < logged.length ? (logged[i].reps >= row.rep_high ? "bg-[#c9b48a]" : "bg-foreground") : "bg-[#262524]"}`} />
            ))}
          </div>

          <Stepper label="Weight" unit={row.exercise === "Pull Up" ? "lb added" : "lb"} value={weight} step={lift?.step || 5} onChange={setWeight} />
          <Stepper label="Reps" unit={`target ${range(row)}`} value={reps} step={1} onChange={setReps} />

          {error && <p role="alert" className="text-center text-ui-sm text-destructive">{error}</p>}

          {logged.length > 0 && (
            <div className="border-t border-[#262524]">
              {logged.map((s, i) => (
                <div key={s.id} className="flex items-center gap-4 border-b border-[#262524] py-3">
                  <span className="lux-eyebrow w-12">Set {i + 1}</span>
                  <span className="lux-display flex-1 text-[22px] tabular-nums">{s.weight ? `${lb(s.weight)} × ${s.reps}` : `${s.reps} reps`}</span>
                  {s.reps >= row.rep_high && <span className="lux-eyebrow lux-gold">Top of range</span>}
                  <button aria-label={`Remove set ${i + 1}`} onClick={() => remove(s.id)} className="p-2 text-muted-foreground"><X className="size-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 z-30 flex justify-center gap-3 px-5" style={{ bottom: `calc(env(safe-area-inset-bottom) + ${timers.length ? 16 + timers.length * 76 : 16}px)` }}>
        <button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="lux-tile flex h-14 w-14 items-center justify-center rounded-[4px] disabled:opacity-30" aria-label="Previous exercise"><ChevronLeft /></button>
        {exerciseDone && idx === rows.length - 1 ? (
          <button onClick={onFinish} className="flex h-14 max-w-md flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#c9b48a] text-[13px] font-medium uppercase tracking-[0.2em] text-black"><Flag className="size-4" />Finish workout</button>
        ) : (
          <button disabled={busy || reps <= 0} onClick={log} className="flex h-14 max-w-md flex-1 items-center justify-center gap-2 rounded-[4px] bg-foreground text-[13px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-50">
            <Check className="size-4" />{exerciseDone ? "Log extra set" : `Log set ${logged.length + 1}`}
          </button>
        )}
        <button disabled={idx === rows.length - 1} onClick={() => setIdx(idx + 1)} className="lux-tile flex h-14 w-14 items-center justify-center rounded-[4px] disabled:opacity-30" aria-label="Next exercise"><ChevronRight /></button>
      </div>
    </div>
  );
}
