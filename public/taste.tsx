// What he likes to eat. Meals are designed from this, then fitted to his macros.
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { send, errorText } from "./lib.ts";
import { Chip } from "./week.tsx";

const CUISINES = ["Italian-American", "Japanese / hibachi", "Korean", "Mexican", "Mediterranean / Greek", "Middle Eastern", "Thai", "Chinese", "Indian", "American / BBQ"];
const PROTEINS = ["Chicken", "Steak", "Ground beef", "Turkey", "Salmon", "Cod / white fish", "Shrimp", "Lamb", "Pork", "Eggs"];
const SPICE = ["Mild", "Medium", "Hot"];

type Taste = { cuisines: string[]; proteins: string[]; spice: string; loves: string; dislikes: string };
export const readTaste = (s: Record<string, string>): Taste | null => {
  try { return JSON.parse(s.taste || "") as Taste; } catch { return null; }
};

export function TastePanel({ settings, onDone }: { settings: Record<string, string>; onDone?: () => void }) {
  const saved = readTaste(settings);
  const [t, setT] = useState<Taste>(saved ?? { cuisines: [], proteins: [], spice: "Medium", loves: "", dislikes: "" });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const flip = (k: "cuisines" | "proteins", v: string) => setT({ ...t, [k]: t[k].includes(v) ? t[k].filter((x) => x !== v) : [...t[k], v] });
  const design = async () => {
    setBusy(true); setError("");
    try {
      await send("POST", "/api/settings", { key: "taste", value: JSON.stringify(t) });
      setStatus("Picking dishes for you…");
      const { ideas } = await send<{ ideas: string[] }>("POST", "/api/taste/ideas", { count: 6 });
      let made = 0;
      for (const [i, idea] of ideas.entries()) {
        setStatus(`Writing ${i + 1} of ${ideas.length}: ${idea}`);
        try { await send("POST", "/api/recipes", { ask: idea }); made++; } catch { /* skip one that fails */ }
      }
      setStatus(`${made} new recipes added.`);
      onDone?.();
    } catch (e) { setError(errorText(e)); setStatus(""); } finally { setBusy(false); }
  };
  const area = "w-full rounded-[2px] border border-[#262524] bg-transparent p-3 text-[15px] outline-none focus:border-[#c9b48a]";
  return (
    <section className="flex flex-col gap-5">
      <div>
        <div className="lux-eyebrow lux-gold">Your taste</div>
        <h2 className="lux-display mt-2 text-[30px] leading-tight">What do you love to eat?</h2>
      </div>
      <div className="flex flex-col gap-2">
        <span className="lux-eyebrow">Cuisines</span>
        <div className="flex flex-wrap gap-2">{CUISINES.map((c) => <Chip key={c} on={t.cuisines.includes(c)} onClick={() => flip("cuisines", c)}>{c}</Chip>)}</div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="lux-eyebrow">Proteins</span>
        <div className="flex flex-wrap gap-2">{PROTEINS.map((p) => <Chip key={p} on={t.proteins.includes(p)} onClick={() => flip("proteins", p)}>{p}</Chip>)}</div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="lux-eyebrow">Spice</span>
        <div className="flex gap-2">{SPICE.map((s) => <Chip key={s} on={t.spice === s} onClick={() => setT({ ...t, spice: s })}>{s}</Chip>)}</div>
      </div>
      <label className="flex flex-col gap-2"><span className="lux-eyebrow">Dishes you love</span>
        <textarea rows={2} className={area} placeholder="Chicken francese, penne vodka, hibachi, smash burgers…" value={t.loves} onChange={(e) => setT({ ...t, loves: e.target.value })} /></label>
      <label className="flex flex-col gap-2"><span className="lux-eyebrow">Won't eat</span>
        <input className={`${area} h-11 py-0`} placeholder="Fairlife, anything greasy…" value={t.dislikes} onChange={(e) => setT({ ...t, dislikes: e.target.value })} /></label>
      <button disabled={busy || !t.cuisines.length} onClick={design}
        className="flex h-12 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[12px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-40">
        <Sparkles className="size-4" />{busy ? "Designing…" : saved ? "Save and design new meals" : "Design my meals"}
      </button>
      {status && <p role="status" className="text-ui-sm text-muted-foreground">{status}</p>}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </section>
  );
}
