// Cook mode: one step at a time, large type, the screen kept awake, and a timer on every timed step.
import { useEffect, useState, type ReactNode } from "react";
import { X, ChevronLeft, ChevronRight, Timer as TimerIcon, Check, Minus, Plus } from "lucide-react";
import { send, errorText, macroLine, type Recipe } from "./lib.ts";
import { startTimer, fmt, useTimers } from "./timers.tsx";

const amountText = (amount: number | null, unit: string, scale: number) => {
  if (amount === null || amount === undefined) return unit;
  const v = Math.round(Number(amount) * scale * 4) / 4;
  const whole = Math.floor(v), frac = v - whole;
  const f = frac === 0.25 ? "¼" : frac === 0.5 ? "½" : frac === 0.75 ? "¾" : frac ? String(frac).slice(1) : "";
  return `${whole || !f ? whole : ""}${f}${unit ? ` ${unit}` : ""}`.trim();
};

export function useWakeLock(on: boolean) {
  // Full-screen modes hide the tab bar, so the timer dock drops to the bottom edge.
  useEffect(() => {
    document.body.classList.add("overlay-open");
    return () => document.body.classList.remove("overlay-open");
  }, []);
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    const get = () => navigator.wakeLock.request("screen").then((l) => { lock = l; }).catch(() => {});
    get();
    const again = () => document.visibilityState === "visible" && get();
    document.addEventListener("visibilitychange", again);
    return () => { document.removeEventListener("visibilitychange", again); lock?.release().catch(() => {}); };
  }, [on]);
}

export function CookMode({ id, onClose }: { id: string; onClose: () => void }) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState(-1); // -1 = ingredients
  const [portions, setPortions] = useState(0);
  const [got, setGot] = useState<Set<string>>(new Set());
  const timers = useTimers();
  useWakeLock(true);
  useEffect(() => {
    send<Recipe>("GET", `/api/recipes/${id}`).then((r) => { setRecipe(r); setPortions(r.servings); }).catch((e) => setError(errorText(e)));
  }, [id]);
  const scale = recipe ? portions / recipe.servings : 1;
  const byId = new Map((recipe?.ingredients ?? []).map((i) => [i.id, i]));
  const render = (text: string): ReactNode[] =>
    text.split(/(\{\d+\})/).map((part, i) => {
      const ing = byId.get(part.slice(1, -1));
      return ing ? <span key={i} className="lux-gold">{ing.name}</span> : part;
    });

  const total = recipe?.steps.length ?? 0;
  const current = recipe && step >= 0 ? recipe.steps[step] : null;
  const label = current ? `${recipe!.title}: ${current.title || `Step ${step + 1}`}` : "";
  const running = current && timers.some((t) => t.label === label);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center gap-3 border-b lux-hair px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="lux-eyebrow">Cook mode{recipe ? ` · ${step < 0 ? "Ingredients" : `Step ${step + 1} of ${total}`}` : ""}</div>
          <div className="truncate text-ui-sm">{recipe?.title ?? "Loading"}</div>
        </div>
        <button aria-label="Close cook mode" className="p-2 text-muted-foreground hover:text-foreground" onClick={onClose}><X className="size-5" /></button>
      </div>
      <div className="h-px bg-border"><div className="h-px bg-[#c9b48a] transition-all" style={{ width: `${total ? ((step + 1) / total) * 100 : 0}%` }} /></div>

      <div className="flex-1 overflow-y-auto px-5 pb-48 pt-8">
        <div className="mx-auto flex max-w-xl flex-col gap-6">
          {error && <p role="alert" className="text-destructive">{error}</p>}
          {recipe && step < 0 && (
            <>
              {(recipe as Recipe & { image?: string }).image && <img src={(recipe as Recipe & { image?: string }).image} alt="" className="-mx-5 aspect-[4/3] w-[calc(100%+2.5rem)] max-w-none object-cover" />}
              <h1 className="lux-display text-[40px] leading-tight">{recipe.title}</h1>
              <p className="text-ui-sm text-muted-foreground">{recipe.description}</p>
              <div className="flex items-center justify-between border-y lux-hair py-3">
                <span className="lux-eyebrow">Portions</span>
                <div className="flex items-center gap-4">
                  <button aria-label="Fewer portions" className="p-1" onClick={() => setPortions((p) => Math.max(1, p - 1))}><Minus className="size-4" /></button>
                  <span className="lux-display w-6 text-center text-[26px] tabular-nums">{portions}</span>
                  <button aria-label="More portions" className="p-1" onClick={() => setPortions((p) => Math.min(12, p + 1))}><Plus className="size-4" /></button>
                </div>
              </div>
              {recipe.cal > 0 && <p className="lux-eyebrow">Per portion · {macroLine(recipe)}</p>}
              <ul className="flex flex-col">
                {recipe.ingredients.map((ing) => {
                  const have = got.has(ing.id);
                  return (
                    <li key={ing.id}>
                      <button className="flex w-full items-center gap-4 border-b lux-hair py-3 text-left"
                        onClick={() => setGot((s) => { const n = new Set(s); if (n.has(ing.id)) n.delete(ing.id); else n.add(ing.id); return n; })}>
                        <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${have ? "border-[#c9b48a] bg-[#c9b48a] text-black" : "lux-hair"}`}>{have && <Check className="size-3" />}</span>
                        <span className={`flex-1 text-[15px] ${have ? "text-muted-foreground line-through" : ""}`}>{ing.name}</span>
                        <span className="text-ui-sm tabular-nums text-muted-foreground">{amountText(ing.amount, ing.unit, scale)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {recipe.steps.length > 0 && (
                <div className="flex flex-col gap-4 pt-2">
                  <div className="lux-eyebrow lux-gold">Directions</div>
                  <ol className="flex flex-col gap-4">
                    {recipe.steps.map((st, i) => (
                      <li key={i}>
                        <button onClick={() => setStep(i)} className="flex w-full gap-4 text-left">
                          <span className="lux-display w-6 shrink-0 text-[24px] leading-none lux-gold">{i + 1}</span>
                          <span className="flex-1">
                            {st.title && <span className="block text-[15px] font-medium">{st.title}{st.timer > 0 && <span className="ml-2 text-ui-sm font-normal text-muted-foreground">{fmt(st.timer)}</span>}</span>}
                            <span className="block text-[14px] leading-relaxed text-muted-foreground">{render(st.content)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  {recipe.notes && <p className="border-l-2 border-[#c9b48a] pl-4 text-ui-sm text-muted-foreground">{recipe.notes}</p>}
                </div>
              )}
            </>
          )}
          {current && (
            <>
              <div className="lux-eyebrow lux-gold">Step {step + 1}</div>
              <h2 className="lux-display text-[38px] leading-tight">{current.title || `Step ${step + 1}`}</h2>
              <p className="text-[20px] leading-relaxed">{render(current.content)}</p>
              {current.timer > 0 && (
                <button disabled={!!running} onClick={() => startTimer(label, current.timer)}
                  className="lux-tile flex items-center justify-center gap-3 rounded-[4px] py-5 text-[15px] disabled:opacity-50">
                  <TimerIcon className="size-5 lux-gold" />
                  {running ? "Timer running" : <>Start <span className="lux-display text-[26px] leading-none">{fmt(current.timer)}</span> timer</>}
                </button>
              )}
              {step === total - 1 && recipe?.notes && <p className="border-l-2 border-[#c9b48a] pl-4 text-ui-sm text-muted-foreground">{recipe.notes}</p>}
            </>
          )}
        </div>
      </div>

      {recipe && (
        <div className="fixed inset-x-0 z-30 flex justify-center gap-3 px-5" style={{ bottom: `calc(env(safe-area-inset-bottom) + ${timers.length ? 16 + timers.length * 76 : 16}px)` }}>
          <button disabled={step < 0} onClick={() => setStep((s) => s - 1)} className="lux-tile flex h-14 w-14 items-center justify-center rounded-[4px] disabled:opacity-30" aria-label="Previous step"><ChevronLeft /></button>
          <button onClick={() => (step < total - 1 ? setStep((s) => s + 1) : onClose())}
            className="flex h-14 max-w-md flex-1 items-center justify-center gap-2 rounded-[4px] bg-foreground text-[13px] font-medium uppercase tracking-[0.2em] text-background">
            {step < 0 ? "Start cooking" : step < total - 1 ? "Next step" : "Done"}{step < total - 1 && <ChevronRight className="size-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
