// Wake alarms: a schedule that moves earlier for early classes and exams, and a bedside Sleep mode
// that keeps the screen on, fades in a sunrise, rings, and logs the night when you tap "I'm up".
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Moon, AlarmClock, X, Volume2, Music } from "lucide-react";
import { SOUNDS, soundByKey, previewSound } from "./sounds.tsx";
import { send, localDate, shiftDate, prettyDate, clock, nowTime } from "./lib.ts";
import { useWakeLock } from "./cook.tsx";

type Event = { date: string; start: string; title: string; kind: string };
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, "0")}:${String(((m % 60) + 60) % 60).padStart(2, "0")}`;

export function alarmFor(date: string, settings: Record<string, string>, calendar: Event[]) {
  let overrides: Record<string, string> = {};
  try { overrides = JSON.parse(settings.alarm_overrides || "{}"); } catch { /* none */ }
  if (overrides[date]) return { time: overrides[date], why: "set by you" };
  const base = settings.wake || "08:30";
  const first = calendar.filter((e) => e.date === date && (e.kind === "class" || e.kind === "exam") && e.start).sort((a, b) => a.start.localeCompare(b.start))[0];
  if (first) {
    const lead = first.kind === "exam" ? 120 : 90;
    const early = toMin(first.start) - lead;
    if (early < toMin(base)) return { time: toTime(early), why: `${first.title.split(" ").slice(0, 3).join(" ")} at ${clock(first.start)}` };
  }
  return { time: base, why: "your wake time" };
}

export function AlarmSchedule({ settings, calendar }: { settings: Record<string, string>; calendar: Event[] }) {
  const today = localDate();
  const days = Array.from({ length: 7 }, (_, i) => shiftDate(today, i + (new Date().getHours() >= 12 ? 1 : 0)));
  const [editing, setEditing] = useState<string | null>(null);
  const [val, setVal] = useState("");
  const save = async (date: string, time: string) => {
    let o: Record<string, string> = {};
    try { o = JSON.parse(settings.alarm_overrides || "{}"); } catch { /* none */ }
    if (time) o[date] = time; else delete o[date];
    for (const k of Object.keys(o)) if (k < today) delete o[k];
    await send("POST", "/api/settings", { key: "alarm_overrides", value: JSON.stringify(o) });
    setEditing(null);
  };
  return (
    <div className="border-t border-[#262524]">
      {days.map((d) => {
        const a = alarmFor(d, settings, calendar);
        return (
          <div key={d} className="flex items-center gap-4 border-b border-[#262524] py-3">
            <span className="w-24 shrink-0 text-[14px]">{prettyDate(d, true)}</span>
            {editing === d ? (
              <div className="flex flex-1 items-center gap-2">
                <input type="time" value={val} onChange={(e) => setVal(e.target.value)} className="h-9 rounded-[2px] border border-[#262524] bg-transparent px-2 outline-none focus:border-[#c9b48a]" />
                <button onClick={() => save(d, val)} className="lux-eyebrow lux-gold">Save</button>
                <button onClick={() => save(d, "")} className="lux-eyebrow">Auto</button>
              </div>
            ) : (
              <button onClick={() => { setEditing(d); setVal(a.time); }} className="flex flex-1 items-baseline justify-between text-left">
                <span className="lux-display shrink-0 whitespace-nowrap text-[24px] tabular-nums">{clock(a.time)}</span>
                <span className="truncate pl-3 text-ui-xs text-muted-foreground">{a.why}</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// A suggested wake song link (Apple Music); people set their own.
const WAKE_SONG = "https://music.apple.com/us/album/champagne-coast-intense-piano-version-single/1896404420";

export type AlarmChoice = { sound: string; link: string };

/** The sheet before sleep: pick tonight's sound (tap to preview), your own file, or a wake song link. */
export function SleepStart({ onStart, onCancel }: { onStart: (c: AlarmChoice) => void; onCancel: () => void }) {
  const [sound, setSound] = useState(localStorage.getItem("bulk-alarm-sound") || "piano");
  const [link, setLink] = useState(localStorage.getItem("bulk-alarm-link") ?? "");
  const [own, setOwn] = useState(localStorage.getItem("bulk-alarm-file-name") || "");
  const [editLink, setEditLink] = useState(false);
  const pickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    await saveOwnSound(f);
    localStorage.setItem("bulk-alarm-file-name", f.name);
    setOwn(f.name); setSound("own");
  };
  const start = () => {
    localStorage.setItem("bulk-alarm-sound", sound);
    localStorage.setItem("bulk-alarm-link", link.trim());
    onStart({ sound, link: link.trim() });
  };
  const chip = (on: boolean) => `flex h-11 items-center justify-between rounded-[2px] border px-3 text-left text-[13px] ${on ? "border-[#c9b48a] text-foreground" : "border-[#262524] text-muted-foreground"}`;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onCancel}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-t-[14px] border-t border-[#262524] bg-[#0f0f0f] px-5 pt-5" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 20px)" }}>
        <div className="lux-eyebrow lux-gold">Wake up to</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SOUNDS.map((x) => (
            <button key={x.key} onClick={() => { setSound(x.key); previewSound(x.key); }} className={chip(sound === x.key)}>
              {x.name}<Volume2 className="size-3.5 opacity-60" />
            </button>
          ))}
          <label className={`${chip(sound === "own")} cursor-pointer`}>
            <input type="file" accept="audio/*" className="sr-only" onChange={pickFile} />
            <span className="truncate">{own ? own.replace(/\.[^.]+$/, "") : "Your own song…"}</span><Music className="size-3.5 shrink-0 opacity-60" />
          </label>
          {own && sound !== "own" && <button onClick={() => setSound("own")} className="lux-eyebrow">Use my song</button>}
        </div>
        <div className="mt-5 lux-eyebrow">Wake song</div>
        {link === WAKE_SONG && !editLink ? (
          <div className="mt-2 flex items-center gap-3 rounded-[2px] border border-[#262524] px-4 py-3">
            <Music className="size-4 shrink-0 lux-gold" />
            <div className="min-w-0 flex-1"><div className="truncate text-[14px]">Champagne Coast (Intense)</div><div className="truncate text-[12px] text-muted-foreground">Egemen Piano · Apple Music</div></div>
            <button onClick={() => setEditLink(true)} className="lux-eyebrow">Change</button>
          </div>
        ) : (
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Apple Music or Spotify link" className="mt-2 h-11 w-full rounded-[2px] border border-[#262524] bg-transparent px-3 text-[14px] outline-none focus:border-[#c9b48a]" />
        )}
        <button onClick={start} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-foreground text-[12px] font-medium uppercase tracking-[0.2em] text-background">
          <Moon className="size-4" />Start sleep
        </button>
      </div>
    </div>
  );
}

// A song he uploads is kept on this device only (IndexedDB), never sent anywhere.
const DB = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open("bulk-alarm", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("files");
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function saveOwnSound(f: Blob) {
  const db = await DB();
  await new Promise((res, rej) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(f, "own"); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
}
async function loadOwnSound(): Promise<Blob | null> {
  const db = await DB();
  return new Promise((res) => { const r = db.transaction("files").objectStore("files").get("own"); r.onsuccess = () => res((r.result as Blob) ?? null); r.onerror = () => res(null); });
}

export function SleepMode({ settings, calendar, onClose, choice }: { settings: Record<string, string>; calendar: Event[]; onClose: () => void; choice: AlarmChoice }) {
  useWakeLock(true);
  const started = useRef(nowTime());
  const now0 = new Date();
  const wakeDate = now0.getHours() >= 12 ? shiftDate(localDate(), 1) : localDate();
  const alarm = alarmFor(wakeDate, settings, calendar);
  const [snoozeUntil, setSnoozeUntil] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const audio = useRef<AudioContext | null>(null);
  const ownBuf = useRef<AudioBuffer | null>(null);
  const ownSrc = useRef<{ src: AudioBufferSourceNode; gain: GainNode } | null>(null);
  useEffect(() => {
    // Started from a tap, so sound is allowed; a silent tone keeps the audio alive all night.
    const ctx = new AudioContext(); audio.current = ctx;
    if (choice.sound === "own") loadOwnSound().then(async (b) => { if (b) ownBuf.current = await ctx.decodeAudioData(await b.arrayBuffer()); }).catch(() => {});
    const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0; o.connect(g).connect(ctx.destination); o.start();
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(id); ctx.close().catch(() => {}); };
  }, []);
  const [y, m, d] = wakeDate.split("-").map(Number);
  const at = new Date(y, m - 1, d, Number(alarm.time.slice(0, 2)), Number(alarm.time.slice(3, 5))).getTime();
  const due = snoozeUntil ?? at;
  const ringing = now >= due;
  const dawn = Math.max(0, Math.min(1, 1 - (due - now) / (15 * 60000)));
  useEffect(() => {
    if (!ringing || !audio.current) return;
    const ctx = audio.current;
    const secs = Math.min(60, (now - due) / 1000);
    const vol = 0.05 + 0.3 * (secs / 60);
    if (choice.sound === "own" && ownBuf.current) {
      // His song plays once from the start, looping, and fades up over a minute.
      if (!ownSrc.current) {
        const src = ctx.createBufferSource(), gain = ctx.createGain();
        src.buffer = ownBuf.current; src.loop = true; gain.gain.value = 0.05;
        src.connect(gain).connect(ctx.destination); src.start();
        ownSrc.current = { src, gain };
      }
      ownSrc.current.gain.gain.linearRampToValueAtTime(Math.min(1, 0.1 + secs / 60), ctx.currentTime + 1.5);
    } else {
      soundByKey(choice.sound).play(ctx, ctx.currentTime, vol);
    }
    navigator.vibrate?.(400);
  }, [ringing && Math.floor(now / 2000)]);
  const stopSong = () => { ownSrc.current?.src.stop(); ownSrc.current = null; };
  const up = async () => {
    stopSong();
    await send("POST", "/api/sleep", { date: localDate(), bed: started.current, wake: nowTime() }).catch(() => {});
    onClose();
  };
  const t = new Date(now);
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center" style={{
      background: `radial-gradient(120% 80% at 50% 110%, rgba(232,170,110,${0.85 * dawn}) 0%, rgba(201,140,90,${0.5 * dawn}) 35%, #050505 75%)`,
      paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)",
    }}>
      {!ringing && <button aria-label="Leave sleep mode" onClick={onClose} className="absolute right-5 top-5 p-2 text-[#3a3835]"><X className="size-5" /></button>}
      <div className={`lux-display tabular-nums leading-none ${ringing ? "text-[96px] text-[#f2efe9]" : "text-[84px] text-[#3a3835]"}`}>
        {t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/, "")}
      </div>
      <div className={`mt-4 flex items-center gap-2 text-[12px] uppercase tracking-[0.22em] ${ringing ? "text-[#f2efe9]" : "text-[#3a3835]"}`}>
        <AlarmClock className="size-4" />{ringing ? "Good morning" : `Alarm ${clock(toTime(Math.floor((due - new Date(y, m - 1, d).getTime()) / 60000)))}`}
      </div>
      {ringing && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 24px)" }}>
          <button onClick={up} className="h-16 rounded-[4px] bg-[#f2efe9] text-[13px] font-medium uppercase tracking-[0.24em] text-black">I'm up</button>
          {choice.link && (
            <a href={choice.link} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-[4px] border border-[#f2efe9]/40 text-[12px] uppercase tracking-[0.2em] text-[#f2efe9]">
              <Music className="size-4" />{choice.link === WAKE_SONG ? "Play Champagne Coast" : "Play wake song"}
            </a>
          )}
          <button onClick={() => { stopSong(); setSnoozeUntil(Date.now() + 9 * 60000); }} className="h-12 text-[11px] uppercase tracking-[0.22em] text-[#f2efe9]/70">Snooze 9 min</button>
        </div>
      )}
      {!ringing && <p className="absolute bottom-10 px-8 text-center text-[11px] text-[#3a3835]">Leave this open and plugged in. <Moon className="inline size-3" /></p>}
    </div>
  );
}
