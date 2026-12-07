// A no-cook meal opened up: exactly what to put on the plate, sized so the day hits its target.
import { X } from "lucide-react";
import { macroLine, SLOTS, clock, type PlanMeal, type QuickMeal } from "./lib.ts";

const COUNTED = /^(|slice|slices|scoop|scoops|bottle)$/;
function amount(a: number, unit: string, scale: number) {
  const v = a * scale;
  if (COUNTED.test(unit)) {
    const n = Math.max(1, Math.round(v));
    return unit ? `${n} ${n === 1 ? unit.replace(/s$/, "") : unit.replace(/([^s])$/, "$1s")}` : String(n);
  }
  const q = Math.round(v * 4) / 4;
  const whole = Math.floor(q), frac = q - whole;
  const f = frac === 0.25 ? "¼" : frac === 0.5 ? "½" : frac === 0.75 ? "¾" : "";
  return `${whole || !f ? whole : ""}${f} ${unit}`.trim();
}

export function QuickSheet({ meal, quick, onClose }: { meal: PlanMeal; quick?: QuickMeal; onClose: () => void }) {
  const scale = meal.scale || 1;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-[14px] border-t border-[#262524] bg-[#0f0f0f] px-5 pt-5" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 24px)" }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="lux-eyebrow lux-gold">{SLOTS[meal.slot]} · {clock(meal.time)}</div>
            <h2 className="lux-display mt-2 text-[28px] leading-tight">{quick?.title ?? meal.title}</h2>
          </div>
          <button aria-label="Close" onClick={onClose} className="p-1 text-muted-foreground"><X className="size-5" /></button>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {[["Cal", meal.cal], ["Protein", `${meal.protein} g`], ["Carbs", `${meal.carbs} g`], ["Fat", `${meal.fat} g`]].map(([l, v]) => (
            <div key={l} className="lux-tile rounded-[4px] py-3"><div className="lux-display text-[22px] leading-none">{typeof v === "number" ? v.toLocaleString() : v}</div><div className="lux-eyebrow mt-1.5">{l}</div></div>
          ))}
        </div>
        <div className="lux-eyebrow mt-6 border-b lux-hair pb-2">On your plate</div>
        {quick?.buy.length ? (
          <ul>
            {quick.buy.map((b) => (
              <li key={b.name} className="flex items-center justify-between gap-4 border-b lux-hair py-3">
                <span className="text-[15px] first-letter:uppercase">{b.name}</span>
                <span className="lux-display text-[20px] tabular-nums">{amount(b.amount, b.unit, scale)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="py-3 text-[15px]">{meal.title}</p>}
        {!!quick?.steps?.length && (
          <>
            <div className="lux-eyebrow lux-gold mt-6 border-b lux-hair pb-2">How to make it</div>
            <ol className="mt-3 flex flex-col gap-3">
              {quick.steps.map((st, i) => (
                <li key={i} className="flex gap-3"><span className="lux-display w-5 shrink-0 text-[20px] leading-none lux-gold">{i + 1}</span><span className="text-[14px] leading-relaxed">{st}</span></li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-4 text-ui-sm text-muted-foreground">
          {scale !== 1 ? `Sized ${scale > 1 ? "up" : "down"} to ${Math.round(scale * 100)}% so today lands on your calories. ` : ""}{macroLine(meal)}
        </p>
      </div>
    </div>
  );
}
