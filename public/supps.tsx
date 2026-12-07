// Supplements: today's checklist, stock and reorder warnings, the coach's guide for each, and adding new ones.
import { useState } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { send, errorText, localDate, SLOTS } from "./lib.ts";

export type Supp = {
  id: string; name: string; dose: string; timing: string; slot: number; per_day: number; unit: string;
  active: boolean; servings_left: number; guide: string; taken: boolean;
};
export type Extras = {
  supplements: Supp[];
  progress: { id: string; date: string; weight: number; arm: number; chest: number; waist: number; thigh: number; photo: string; notes: string }[];
  calendar: { date: string; start: string; end: string; title: string; kind: string }[];
  recap: { date: string; body: string } | null;
  lifts?: { name: string; points: { date: string; weight: number }[] }[];
};

const daysLeft = (s: Supp) => (s.servings_left >= 0 ? Math.floor(s.servings_left / Math.max(1, s.per_day)) : null);

export function SuppCheck({ s, compact }: { s: Supp; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    try { await send("POST", `/api/supps/${s.id}/take`, { date: localDate(), taken: !s.taken }); } finally { setBusy(false); }
  };
  const left = daysLeft(s);
  return (
    <div className={`flex items-center gap-4 border-b border-[#262524] ${compact ? "py-3" : "py-4"}`}>
      <button aria-label={s.taken ? `Mark ${s.name} not taken` : `Took ${s.name}`} disabled={busy} onClick={toggle}
        className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${s.taken ? "border-[#c9b48a] bg-[#c9b48a] text-black" : "border-[#262524] text-muted-foreground"}`}>
        <Check className="size-4" />
      </button>
      <div className="min-w-0 flex-1">
        <div className={`text-[15px] ${s.taken ? "text-muted-foreground line-through" : ""}`}>{s.name}</div>
        <div className="truncate text-ui-xs text-muted-foreground">{s.dose} · {s.timing}</div>
      </div>
      {left !== null && left <= 10 && <span className="lux-eyebrow text-[#d0745f]">{left} days left</span>}
    </div>
  );
}

function Card({ s }: { s: Supp }) {
  const [open, setOpen] = useState(false);
  const [stock, setStock] = useState(s.servings_left >= 0 ? String(s.servings_left) : "");
  const [error, setError] = useState("");
  const save = (values: Record<string, unknown>) => send("POST", "/api/supps", { name: s.name, ...values }).catch((e) => setError(errorText(e)));
  const left = daysLeft(s);
  return (
    <div className="border-b border-[#262524] py-4">
      <div className="flex items-center gap-3">
        <button onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left">
          <div className={`text-[16px] ${s.active ? "" : "text-muted-foreground"}`}>{s.name}</div>
          <div className="mt-0.5 text-ui-xs text-muted-foreground">{s.dose}</div>
        </button>
        <button role="switch" aria-checked={s.active} aria-label={`${s.active ? "Stop" : "Start"} taking ${s.name}`} onClick={() => save({ active: !s.active })}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${s.active ? "bg-[#c9b48a]" : "bg-[#262524]"}`}>
          <span className={`absolute top-1 size-5 rounded-full bg-[#f2efe9] transition-all ${s.active ? "left-6" : "left-1"}`} />
        </button>
      </div>
      {open && (
        <div className="mt-4 flex flex-col gap-4">
          {s.guide && <p className="border-l-2 border-[#c9b48a] pl-4 text-[15px] leading-relaxed">{s.guide}</p>}
          {s.active && <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-2"><span className="lux-eyebrow">{s.unit || "servings"} left</span>
              <input className="h-10 w-24 rounded-[2px] border border-[#262524] bg-transparent px-3 tabular-nums outline-none focus:border-[#c9b48a]" inputMode="numeric"
                value={stock} placeholder="?" onChange={(e) => setStock(e.target.value)} /></label>
            {stock !== (s.servings_left >= 0 ? String(s.servings_left) : "") && <button onClick={() => save({ servings_left: Number(stock) || 0 })} className="lux-eyebrow lux-gold h-10">Save</button>}
            {left !== null && <span className="h-10 text-ui-sm leading-10 text-muted-foreground">about {left} days{left <= 10 ? ", reorder now" : ""}</span>}
          </div>}
          {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
        </div>
      )}
    </div>
  );
}

export function Supplements({ extras }: { extras: Extras }) {
  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const active = extras.supplements.filter((s) => s.active).sort((a, b) => a.slot - b.slot);
  const others = extras.supplements.filter((s) => !s.active);
  const add = async (n: string, d?: string) => {
    setBusy(true); setError(""); setMsg("");
    try {
      await send("POST", "/api/supps", { name: n, ...(d ? { dose: d } : {}), active: true, date: localDate() });
      setName(""); setDose(""); setMsg(`Added ${n}.`);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const done = active.filter((s) => s.taken).length;
  return (
    <div className="flex flex-col gap-8">
      {active.length > 0 && <div>
        <div className="lux-eyebrow">Today · {done} of {active.length} taken</div>
        <div className="mt-2 border-t border-[#262524]">{active.map((s) => <SuppCheck key={s.id} s={s} />)}</div>
      </div>}
      <section>
        <div className="lux-eyebrow border-b border-[#262524] pb-2">Supplements</div>
        {[...active, ...others].map((s) => <Card key={s.id} s={s} />)}
      </section>
      <section className="flex flex-col gap-3">
        <div className="lux-eyebrow border-b border-[#262524] pb-2">Other</div>
        <div className="flex flex-wrap gap-2">
          <input className="h-10 min-w-40 flex-1 rounded-[2px] border border-[#262524] bg-transparent px-3 outline-none focus:border-[#c9b48a]" placeholder="Name, e.g. fish oil" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="h-10 w-40 rounded-[2px] border border-[#262524] bg-transparent px-3 outline-none focus:border-[#c9b48a]" placeholder="Dose (optional)" value={dose} onChange={(e) => setDose(e.target.value)} />
          <button disabled={busy || !name.trim()} onClick={() => add(name.trim(), dose.trim())} className="h-10 rounded-[2px] bg-foreground px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-background disabled:opacity-50">{busy ? "Asking coach…" : "Add"}</button>
        </div>
        {msg && <p role="status" className="text-ui-sm">{msg}</p>}
        {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      </section>
    </div>
  );
}
