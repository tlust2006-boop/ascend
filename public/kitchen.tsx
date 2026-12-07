// Kitchen: what's in the fridge, freezer and pantry right now. The planner cooks from it and the
// grocery list skips it; ticking off groceries stocks it.
import { useState } from "react";
import { Plus, X, Refrigerator, Snowflake, Package } from "lucide-react";
import { send, errorText, type Eat } from "./lib.ts";

const PLACES = [
  { key: "fridge", label: "Fridge", icon: Refrigerator },
  { key: "freezer", label: "Freezer", icon: Snowflake },
  { key: "pantry", label: "Pantry", icon: Package },
];

const ago = (date: string) => {
  if (!date) return "";
  const d = Math.round((Date.now() - new Date(`${date}T12:00:00`).getTime()) / 86400000);
  return d <= 0 ? "today" : d === 1 ? "1 day" : `${d} days`;
};

export function Kitchen({ eat, onPlan }: { eat: Eat; onPlan: () => void }) {
  const [text, setText] = useState("");
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stock = eat.stock ?? [];
  const add = async () => {
    if (!text.trim()) return;
    setBusy(true); setError("");
    try { await send("POST", "/api/stock", { text, place }); setText(""); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  };
  const used = (id: string) => send("PATCH", `/api/stock/${id}`, { archived: true }).catch((e) => setError(errorText(e)));
  const move = (id: string, to: string) => send("PATCH", `/api/stock/${id}`, { place: to }).catch((e) => setError(errorText(e)));
  const counts = PLACES.map((p) => stock.filter((s) => s.place === p.key).length);

  return (
    <div className="flex flex-col gap-7">
      <div>
        <div className="lux-eyebrow">In your kitchen</div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {PLACES.map((p, i) => (
            <div key={p.key} className="lux-tile flex flex-col items-center gap-1 rounded-[4px] py-4">
              <p.icon className="size-5 lux-gold" strokeWidth={1.5} />
              <span className="lux-display text-[28px] leading-none">{counts[i]}</span>
              <span className="lux-eyebrow">{p.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); add(); } }}
          placeholder="2 lb chicken thighs, rice, 12 eggs, frozen broccoli"
          className="rounded-[2px] border border-[#262524] bg-transparent px-3 py-2.5 text-[15px] outline-none focus:border-[#c9b48a]" />
        <div className="flex items-center gap-2">
          {[{ key: "", label: "Auto" }, ...PLACES].map((p) => (
            <button key={p.key} onClick={() => setPlace(p.key)}
              className={`h-8 rounded-full border px-3 text-[11px] uppercase tracking-[0.16em] ${place === p.key ? "border-[#c9b48a] text-foreground" : "border-[#262524] text-muted-foreground"}`}>{p.label}</button>
          ))}
          <button aria-label="Add to kitchen" disabled={busy} onClick={add} className="ml-auto flex size-9 items-center justify-center rounded-[2px] bg-foreground text-background disabled:opacity-50"><Plus className="size-4" /></button>
        </div>
      </div>

      {PLACES.map((p) => {
        const items = stock.filter((s) => s.place === p.key);
        if (!items.length) return null;
        return (
          <section key={p.key}>
            <div className="lux-eyebrow flex items-center gap-2 border-b lux-hair pb-2"><p.icon className="size-3.5" />{p.label}</div>
            {items.map((s) => (
              <div key={s.id} className="flex items-center gap-3 border-b lux-hair py-3">
                <span className="flex-1 text-[15px] first-letter:uppercase">{s.item}</span>
                {s.amount && <span className="text-ui-sm tabular-nums text-muted-foreground">{s.amount}</span>}
                <span className="w-14 text-right text-[11px] text-muted-foreground">{ago(s.added)}</span>
                <select aria-label="Move" value={s.place} onChange={(e) => move(s.id, e.target.value)}
                  className="bg-transparent text-[11px] uppercase tracking-[0.12em] text-muted-foreground outline-none">
                  {PLACES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                </select>
                <button aria-label={`Used up ${s.item}`} onClick={() => used(s.id)} className="p-1 text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
              </div>
            ))}
          </section>
        );
      })}
      {!stock.length && <p className="text-center text-ui-sm text-muted-foreground">Add what you've got. Groceries you tick off land here too.</p>}
      {stock.length > 0 && (
        <button onClick={onPlan} className="lux-tile rounded-[4px] py-4 text-[12px] uppercase tracking-[0.2em]">Plan the week from my kitchen</button>
      )}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </div>
  );
}
