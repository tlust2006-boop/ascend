// Graphics: macro rings, a sleep bar chart, and lift progress lines, all drawn in SVG.
import { prettyDate } from "./lib.ts";

const GOLD = "#c9b48a", TRACK = "#1c1c1c";

export function Ring({ value, goal, size = 92, stroke = 7, color = GOLD, label, sub }: {
  value: number; goal: number; size?: number; stroke?: number; color?: string; label: string; sub: string;
}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const pct = goal ? Math.min(1, value / goal) : 0;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={TRACK} strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset 600ms ease" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="lux-display text-[22px] leading-none tabular-nums">{Math.round(pct * 100)}<span className="text-[13px]">%</span></span>
        </div>
      </div>
      <div className="text-center">
        <div className="lux-eyebrow">{label}</div>
        <div className="text-ui-xs tabular-nums text-muted-foreground">{sub}</div>
      </div>
    </div>
  );
}

/** Calories as a big ring, protein / carbs / fat as three small ones. */
export function MacroRings({ sum, settings }: { sum: { cal: number; protein: number; carbs: number; fat: number }; settings: Record<string, string> }) {
  const g = (k: string, d: number) => Number(settings[k]) || d;
  const cal = g("cal", 2900);
  return (
    <div className="flex items-center gap-6 phone:flex-col phone:gap-5">
      <Ring value={sum.cal} goal={cal} size={150} stroke={10} label="Calories" sub={`${sum.cal.toLocaleString()} / ${cal.toLocaleString()}`} />
      <div className="grid flex-1 grid-cols-3 gap-3">
        <Ring value={sum.protein} goal={g("protein", 153)} size={82} stroke={6} color="#e8dcc0" label="Protein" sub={`${sum.protein} / ${g("protein", 153)} g`} />
        <Ring value={sum.carbs} goal={g("carbs", 390)} size={82} stroke={6} color="#a99470" label="Carbs" sub={`${sum.carbs} / ${g("carbs", 390)} g`} />
        <Ring value={sum.fat} goal={g("fat", 81)} size={82} stroke={6} color="#6f6556" label="Fat" sub={`${sum.fat} / ${g("fat", 81)} g`} />
      </div>
    </div>
  );
}

/** Hours slept per night, with the target as a line and late mornings dimmed. */
export function SleepBars({ nights, target = 8.5, wake }: { nights: { date: string; hours: number; late: boolean }[]; target?: number; wake: string }) {
  const list = [...nights].reverse().slice(-14);
  if (!list.length) return null;
  const max = 11, h = 120;
  return (
    <div>
      <div className="relative flex h-[120px] items-end gap-1.5">
        <div className="absolute inset-x-0 border-t border-dashed border-[#3a3835]" style={{ bottom: (target / max) * h }} />
        {list.map((n) => (
          <div key={n.date} className="flex flex-1 flex-col items-center justify-end" title={`${prettyDate(n.date)}: ${n.hours.toFixed(1)} h`}>
            <div className="w-full max-w-6 rounded-t-[2px]" style={{ height: Math.max(4, (Math.min(n.hours, max) / max) * h), background: n.late ? "#4a4640" : GOLD }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>{prettyDate(list[0].date)}</span><span>Gold = up by {wake}</span><span>{prettyDate(list[list.length - 1].date)}</span>
      </div>
    </div>
  );
}

/** A lift's top working weight over time. */
export function LiftLine({ name, points }: { name: string; points: { date: string; weight: number }[] }) {
  if (points.length < 2) return null;
  const w = 300, h = 70, pad = 6;
  const ws = points.map((p) => p.weight), lo = Math.min(...ws), hi = Math.max(...ws);
  const x = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const y = (v: number) => hi === lo ? h / 2 : h - pad - ((v - lo) / (hi - lo)) * (h - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.weight).toFixed(1)}`).join(" ");
  const first = points[0].weight, last = points[points.length - 1].weight;
  return (
    <div className="lux-tile rounded-[4px] p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-[14px]">{name}</span>
        <span className="lux-display text-[22px] tabular-nums">{last}<span className={`ml-2 text-[13px] ${last > first ? "lux-gold" : "text-muted-foreground"}`}>{last > first ? `+${last - first}` : last < first ? `${last - first}` : "±0"}</span></span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-[70px] w-full" preserveAspectRatio="none">
        <path d={`${d} L${x(points.length - 1)},${h} L${x(0)},${h} Z`} fill="url(#g)" opacity="0.25" />
        <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={GOLD} /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></linearGradient></defs>
        <path d={d} fill="none" stroke={GOLD} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-muted-foreground"><span>{prettyDate(points[0].date)}</span><span>{prettyDate(points[points.length - 1].date)}</span></div>
    </div>
  );
}
