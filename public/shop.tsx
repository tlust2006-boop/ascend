import { useEffect, useRef, useState } from "react";
import { Check, Plus, Star, Timer as TimerIcon, Sparkles } from "lucide-react";
import { Input } from "@blob/ui";
import { send, errorText, prettyDate, macroLine, type Eat } from "./lib.ts";
import { TastePanel, readTaste } from "./taste.tsx";

const ORDER = ["Meat & seafood", "Produce", "Dairy & eggs", "Bread & grains", "Frozen", "Pantry", "Other", "Added"];

export function Groceries({ eat }: { eat: Eat }) {
  const [hide, setHide] = useState(false);
  const [item, setItem] = useState("");
  const [error, setError] = useState("");
  // Once per plan or kitchen change, the coach trims the raw list: no garnishes, nothing fiddly,
  // one of each kind, and nothing the kitchen already covers.
  const [tidying, setTidying] = useState(false);
  const tried = useRef("");
  useEffect(() => {
    const key = `${eat.week}:${eat.grocery.length}:${eat.stock?.length ?? 0}`;
    if (eat.tidy || !eat.grocery.length || tried.current === key) return;
    tried.current = key;
    setTidying(true);
    send("POST", "/api/grocery/tidy", { week: eat.week }).catch((e) => setError(errorText(e))).finally(() => setTidying(false));
  }, [eat.tidy, eat.week, eat.grocery.length, eat.stock?.length]);
  const haveIt = eat.grocery.filter((g) => g.have && !g.checked);
  const left = eat.grocery.filter((g) => !g.checked && !g.have).length;
  const toggle = (id: string, checked: boolean) => send("PATCH", `/api/grocery/${id}`, { checked }).catch((e) => setError(errorText(e)));
  const add = async () => {
    if (!item.trim()) return;
    try { await send("POST", "/api/grocery", { week: eat.week, item }); setItem(""); } catch (e) { setError(errorText(e)); }
  };
  if (!eat.grocery.length) {
    return <p className="py-10 text-center text-ui-sm text-muted-foreground">Plan the week first.</p>;
  }
  if (tidying) {
    return <div className="flex flex-col items-center gap-3 py-16 text-center"><div className="lux-display text-[26px]">Simplifying your list</div><p className="text-ui-sm text-muted-foreground">Cutting garnishes, merging duplicates, and checking your kitchen.</p></div>;
  }
  const cooks = eat.cooks.map((c) => ({ ...c, title: eat.recipes.find((r) => r.id === c.recipe)?.title ?? "" }));
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div>
          <div className="lux-eyebrow">Shopping list · week of {prettyDate(eat.week)}</div>
          <div className="lux-display mt-1 text-[30px] leading-none">{left} <span className="text-[18px] text-muted-foreground">of {eat.grocery.length - haveIt.length} left</span></div>
          {!!eat.groceryTotal && <div className="mt-2 text-ui-sm"><span className="lux-gold">≈ ${eat.groceryTotal}</span>{eat.budget && <span className="text-muted-foreground"> · budget ${eat.budget}</span>}</div>}
        </div>
        <button onClick={() => setHide(!hide)} className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">{hide ? "Show all" : "Hide checked"}</button>
      </div>
      <div className="lux-tile rounded-[4px] p-4 text-ui-sm">
        <div className="lux-eyebrow mb-2">For these cooks</div>
        {cooks.map((c) => <div key={c.date + c.recipe} className="flex justify-between gap-3 py-0.5"><span className="truncate">{c.title}</span><span className="shrink-0 text-muted-foreground">{prettyDate(c.date, true)} · {c.portions} portions</span></div>)}
      </div>
      {ORDER.map((aisle) => {
        const items = eat.grocery.filter((g) => g.aisle === aisle && !g.have && !(hide && g.checked));
        if (!items.length) return null;
        return (
          <section key={aisle}>
            <div className="lux-eyebrow border-b lux-hair pb-2">{aisle}</div>
            {items.map((g) => (
              <button key={g.id} onClick={() => toggle(g.id, !g.checked)} className="flex w-full items-center gap-4 border-b lux-hair py-3.5 text-left">
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${g.checked ? "border-[#c9b48a] bg-[#c9b48a] text-black" : "lux-hair"}`}>{g.checked && <Check className="size-3.5" />}</span>
                <span className={`flex-1 ${g.checked ? "text-muted-foreground line-through" : ""}`}>
                  <span className="block text-[16px] first-letter:uppercase">{g.item}</span>
                  {g.note && <span className="block text-ui-xs text-muted-foreground">{g.note}</span>}
                </span>
                <span className="flex flex-col items-end text-ui-sm tabular-nums text-muted-foreground"><span>{g.amount}</span>{!!g.price && <span className="text-ui-xs">${g.price.toFixed(2).replace(/\.00$/, "")}</span>}</span>
              </button>
            ))}
          </section>
        );
      })}
      {haveIt.length > 0 && (
        <section>
          <div className="lux-eyebrow lux-gold border-b lux-hair pb-2">Already in your kitchen · skip these</div>
          {haveIt.map((g) => (
            <button key={g.id} onClick={() => send("PATCH", `/api/grocery/${g.id}`, { checked: true, stock: false }).catch((e) => setError(errorText(e)))}
              className="flex w-full items-center gap-4 border-b lux-hair py-3 text-left text-muted-foreground">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full border lux-hair" />
              <span className="flex-1 text-[15px] first-letter:uppercase">{g.item}</span>
              <span className="truncate text-ui-sm">have: {g.have}</span>
            </button>
          ))}
        </section>
      )}
      <div className="flex gap-2">
        <Input placeholder="Add an item" value={item} onChange={(e) => setItem(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button aria-label="Add item" onClick={add} className="flex size-9 shrink-0 items-center justify-center rounded-[2px] bg-foreground text-background"><Plus className="size-4" /></button>
      </div>
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </div>
  );
}

export function Recipes({ eat, onCook, settings }: { eat: Eat; onCook: (id: string) => void; settings: Record<string, string> }) {
  const [tasteOpen, setTasteOpen] = useState(!readTaste(settings));
  const [ask, setAsk] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const filling = useRef(false);
  const missing = eat.recipes.filter((r) => !r.cal).length;
  useEffect(() => {
    if (!missing || filling.current) return;
    filling.current = true;
    send("POST", "/api/recipes/macros").catch(() => {}).finally(() => { filling.current = false; });
  }, [missing]);
  const write = async () => {
    setBusy(true); setError(""); setMsg("");
    try {
      const r = await send<{ id: string; title: string }>("POST", "/api/recipes", { ask });
      setAsk(""); setMsg(`Added ${r.title}.`);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const list = [...eat.recipes].sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.title.localeCompare(b.title));
  return (
    <div className="flex flex-col gap-6">
      {tasteOpen ? <TastePanel settings={settings} onDone={() => setTasteOpen(false)} /> : (
        <button onClick={() => setTasteOpen(true)} className="lux-eyebrow w-fit hover:text-foreground">Your taste · {readTaste(settings)?.cuisines.slice(0, 3).join(", ")} · edit</button>
      )}
      <div className="flex gap-2">
        <Input placeholder="A dish you crave, rebuilt for your macros" value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask.trim() && write()} />
        <button disabled={busy || !ask.trim()} onClick={write} aria-label="Write recipe" className="flex h-9 shrink-0 items-center gap-2 rounded-[2px] bg-foreground px-3 text-[11px] uppercase tracking-[0.16em] text-background disabled:opacity-50">
          <Sparkles className="size-4" />{busy ? "Writing…" : "Write"}
        </button>
      </div>
      {msg && <p role="status" className="text-ui-sm">{msg}</p>}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      {missing > 0 && <p className="text-ui-xs text-muted-foreground">Working out macros for {missing} recipes…</p>}
      <div className="grid grid-cols-2 gap-3 phone:grid-cols-1">
        {list.map((r) => (
          <div key={r.id} className="lux-tile flex flex-col overflow-hidden rounded-[4px]">
            <button onClick={() => onCook(r.id)} className="flex flex-1 flex-col text-left">
              {r.image && <img src={r.image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-t-[4px] object-cover" />}
              <div className="flex flex-col gap-2 p-4">
              <div className="lux-display text-[22px] leading-tight">{r.title}</div>
              <div className="line-clamp-2 text-ui-xs text-muted-foreground">{r.description}</div>
              </div>
            </button>
            <div className="flex items-center gap-3 border-t lux-hair px-4 py-2.5 text-ui-xs text-muted-foreground">
              <span className="flex-1 truncate">{macroLine(r)}</span>
              {r.timers > 0 && <span className="flex items-center gap-1"><TimerIcon className="size-3" />{r.timers}</span>}
              <button aria-label={r.favorite ? "Unfavorite" : "Favorite"} onClick={() => send("PATCH", `/api/recipes/${r.id}`, { favorite: !r.favorite })}>
                <Star className={`size-4 ${r.favorite ? "fill-[#c9b48a] text-[#c9b48a]" : ""}`} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
