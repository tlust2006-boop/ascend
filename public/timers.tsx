// Live timers shared by cook mode and rest between sets. They keep their end time in
// localStorage, so a reload or a locked phone doesn't lose them.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play, X, Plus } from "lucide-react";

export type Timer = { id: string; label: string; kind: "cook" | "rest"; total: number; endsAt: number | null; left: number; rang: boolean };

const KEY = "bulk-timers";
let timers: Timer[] = (() => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Timer[]; } catch { return []; }
})();
const listeners = new Set<() => void>();
const save = () => {
  localStorage.setItem(KEY, JSON.stringify(timers));
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export const remaining = (t: Timer, now = Date.now()) =>
  t.endsAt === null ? t.left : Math.max(0, Math.round((t.endsAt - now) / 1000));

export function startTimer(label: string, seconds: number, kind: Timer["kind"] = "cook") {
  if (kind === "rest") timers = timers.filter((t) => t.kind !== "rest");
  timers = [...timers, { id: crypto.randomUUID(), label, kind, total: seconds, endsAt: Date.now() + seconds * 1000, left: seconds, rang: false }];
  save();
  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
}
export function toggleTimer(id: string) {
  timers = timers.map((t) => t.id !== id ? t : t.endsAt === null
    ? { ...t, endsAt: Date.now() + t.left * 1000 }
    : { ...t, left: remaining(t), endsAt: null });
  save();
}
export function addTime(id: string, seconds: number) {
  timers = timers.map((t) => t.id !== id ? t : t.endsAt === null
    ? { ...t, left: t.left + seconds }
    : { ...t, endsAt: Math.max(Date.now(), t.endsAt) + seconds * 1000, rang: false });
  save();
}
export function stopTimer(id: string) { timers = timers.filter((t) => t.id !== id); save(); }
export const useTimers = () => useSyncExternalStore(subscribe, () => timers);

export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

let audio: AudioContext | null = null;
function chime() {
  try {
    audio ??= new AudioContext();
    const now = audio.currentTime;
    [0, 0.35, 0.7].forEach((at, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain();
      o.type = "sine"; o.frequency.value = [880, 1175, 1568][i];
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(0.25, now + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.6);
      o.connect(g).connect(audio!.destination); o.start(now + at); o.stop(now + at + 0.65);
    });
  } catch { /* no sound available */ }
  navigator.vibrate?.([200, 100, 200, 100, 300]);
}
// Browsers only allow sound after a tap; unlock it on the first one.
document.addEventListener("pointerdown", () => { audio ??= new AudioContext(); audio.resume().catch(() => {}); }, { once: true });

export function useTick(ms = 250) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}

export function TimerDock() {
  const list = useTimers();
  const now = useTick();
  useEffect(() => {
    let changed = false;
    timers = timers.map((t) => {
      if (t.rang || t.endsAt === null || remaining(t, now) > 0) return t;
      changed = true;
      chime();
      if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
        new Notification(t.kind === "rest" ? "Rest's up" : "Timer done", { body: t.label });
      }
      return { ...t, rang: true };
    });
    if (changed) save();
  }, [now]);
  if (!list.length) return null;
  return (
    <div className="timer-dock fixed inset-x-0 bottom-0 z-40 flex justify-center px-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      <div className="flex w-full max-w-xl flex-col gap-2">
        {list.map((t) => {
          const left = remaining(t, now);
          const done = left === 0;
          const pct = t.total ? (1 - left / t.total) * 100 : 100;
          return (
            <div key={t.id} className={`lux-tile relative overflow-hidden rounded-[4px] ${done ? "border-[#c9b48a]" : ""}`}>
              <div className="absolute inset-y-0 left-0 bg-[#c9b48a]/10" style={{ width: `${pct}%` }} />
              <div className="relative flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="lux-eyebrow">{t.kind === "rest" ? "Rest" : "Timer"}</div>
                  <div className="truncate text-ui-sm">{t.label}</div>
                </div>
                <div className={`lux-display text-[30px] leading-none tabular-nums ${done ? "lux-gold" : ""}`}>{done ? "Done" : fmt(left)}</div>
                {!done && (
                  <button aria-label="Add 30 seconds" className="p-2 text-muted-foreground hover:text-foreground" onClick={() => addTime(t.id, 30)}><Plus className="size-4" /></button>
                )}
                {!done && (
                  <button aria-label={t.endsAt === null ? "Resume" : "Pause"} className="p-2 text-muted-foreground hover:text-foreground" onClick={() => toggleTimer(t.id)}>
                    {t.endsAt === null ? <Play className="size-4" /> : <Pause className="size-4" />}
                  </button>
                )}
                <button aria-label="Dismiss timer" className="p-2 text-muted-foreground hover:text-foreground" onClick={() => stopTimer(t.id)}><X className="size-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
