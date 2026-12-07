import { useState } from "react";
import { Check, ChefHat, ChevronLeft, ChevronRight, MoreHorizontal, Sparkles, Plus } from "lucide-react";
import { TastePanel, readTaste } from "./taste.tsx";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Textarea } from "@blob/ui";
import { QuickSheet } from "./quick.tsx";
import { planGym, GymRow } from "./gym.tsx";
import { send, errorText, shiftDate, prettyDate, localDate, nowTime, clock, macroLine, SLOTS, retime, type Eat, type PlanMeal, type QuickMeal } from "./lib.ts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const KIND: Record<string, string> = { cook: "Cook", leftover: "Leftover", quick: "No cook", out: "Out" };
const QUICK = [
  ["breakfast", "Eggs, bagel, banana, milk"], ["eggbagel", "Egg and cheddar bagel"], ["oats", "Oatmeal bowl"],
  ["overnight", "Protein overnight oats"], ["parfait", "Yogurt parfait"], ["pbtoast", "PB banana toast"],
  ["pbj", "PB&J and chocolate milk"], ["cottage", "Cottage cheese plate"], ["boost", "Boost"], ["smoothie", "Valor smoothie"],
];

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on}
      className={`h-9 min-w-11 rounded-full border px-3 text-[12px] uppercase tracking-[0.14em] transition-colors ${on ? "border-foreground bg-foreground text-background" : "lux-hair text-muted-foreground hover:text-foreground"}`}>
      {children}
    </button>
  );
}

const CUISINES = ["American", "Mexican", "Italian", "Thai", "Chinese", "Japanese", "Korean", "Indian", "Mediterranean / Greek", "Middle Eastern", "Cajun / Southern"];

function Planner({ eat, onDone, onCancel, settings }: { eat: Eat; onDone: () => void; onCancel?: () => void; settings: Record<string, string> }) {
  const taste = readTaste(settings);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const PROTEINS = ["Chicken", "Ground beef", "Steak", "Ground turkey", "Ground chicken", "Pork", "Salmon", "Shrimp", "White fish", "Eggs", "Tofu"];
  const [proteins, setProteins] = useState<string[]>(() => {
    // Start from the proteins in his kitchen.
    const have = (eat.stock ?? []).map((k) => k.item.toLowerCase());
    const word = (p: string) => (p === "White fish" ? "cod" : p.toLowerCase());
    return PROTEINS.filter((p) => have.some((h) => h.includes(word(p)) && !(p === "Chicken" && h.includes("ground"))));
  });
  const [dishes, setDishes] = useState<{ name: string; day: number }[]>([]);
  const [dish, setDish] = useState("");
  const [dishDay, setDishDay] = useState(-1);
  const mine = taste?.cuisines ?? [];
  // His saved favorites first; skip a stock one he already has a variant of ("American" vs "American / BBQ").
  const allCuisines = [...mine, ...CUISINES.filter((c) => !mine.some((x) => x.split(" /")[0].toLowerCase() === c.split(" /")[0].toLowerCase()))];
  const saved = eat.cooks.map((c) => (new Date(`${c.date}T12:00`).getDay() + 6) % 7);
  const [cookDays, setCookDays] = useState<number[]>(saved.length ? [...new Set(saved)] : [0, 2, 4, 6]);
  const [outs, setOuts] = useState<string[]>(eat.outs);
  const [notes, setNotes] = useState(eat.notes.replace(/Cuisines he wants[^.]*\.\s*|Kinds of meals he wants[^.]*\.\s*|Match these;[^.]*\.\s*/g, "").trim());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const build = async () => {
    setBusy(true); setError("");
    try {
      const mood = [
        proteins.length ? `Proteins he wants this week (build the dinners around these, spread across the week): ${proteins.join(", ")}.` : "",
        cuisines.length ? `Cuisines he wants this week: ${cuisines.join(", ")}.` : "",
        cuisines.length ? "Match these; if his library lacks a good fit, write NEW dishes in them, built around what's in his kitchen." : "",
      ].filter(Boolean).join(" ");
      await send("POST", "/api/weeks/generate", { week: eat.week, cookDays, outs, dishes: dish.trim() ? [...dishes, { name: dish.trim(), day: dishDay }] : dishes, notes: [mood, notes].filter(Boolean).join(" ") });
      onDone();
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="lux-eyebrow">Plan the week</div>
        <h2 className="lux-display mt-2 text-[34px] leading-tight">When are you cooking?</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {DAYS.map((d, i) => <Chip key={d} on={cookDays.includes(i)} onClick={() => setCookDays(toggle(cookDays, i))}>{d}</Chip>)}
      </div>
      <div className="flex flex-col gap-3">
        <div className="lux-eyebrow">Eating out</div>
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS.map((d, i) => {
            const date = shiftDate(eat.week, i);
            return (
              <div key={d} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">{d}</span>
                {[2, 4].map((slot) => {
                  const k = `${date}:${slot}`;
                  return <button key={slot} aria-pressed={outs.includes(k)} onClick={() => setOuts(toggle(outs, k))}
                    className={`h-8 w-full rounded-[2px] border text-[10px] uppercase tracking-[0.1em] ${outs.includes(k) ? "border-[#c9b48a] text-[#c9b48a]" : "lux-hair text-muted-foreground"}`}>{slot === 2 ? "L" : "D"}</button>;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="lux-eyebrow">What are you in the mood for?</div>
        <div className="flex flex-wrap gap-2">
          {allCuisines.map((c) => <Chip key={c} on={cuisines.includes(c)} onClick={() => setCuisines(toggle(cuisines, c))}>{c}</Chip>)}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="lux-eyebrow">Proteins this week</div>
        <div className="flex flex-wrap gap-2">
          {PROTEINS.map((p) => <Chip key={p} on={proteins.includes(p)} onClick={() => setProteins(toggle(proteins, p))}>{p}</Chip>)}
        </div>
        <p className="text-ui-xs text-muted-foreground">Already picked: what's in your kitchen.</p>
      </div>
      <div className="flex flex-col gap-3">
        <div className="lux-eyebrow">Any specific dishes?</div>
        {dishes.map((d, i) => (
          <div key={i} className="flex items-center gap-3 border-b lux-hair pb-2">
            <span className="flex-1 text-[15px]">{d.name}</span>
            <span className="text-ui-xs uppercase tracking-[0.14em] lux-gold">{d.day >= 0 ? DAYS[d.day] : "Any day"}</span>
            <button aria-label={`Remove ${d.name}`} onClick={() => setDishes(dishes.filter((_, j) => j !== i))} className="p-1 text-muted-foreground">×</button>
          </div>
        ))}
        <div className="flex gap-2">
          <input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="e.g. chicken tikka, smash burgers"
            onKeyDown={(e) => { if (e.key === "Enter" && dish.trim()) { setDishes([...dishes, { name: dish.trim(), day: dishDay }]); setDish(""); } }}
            className="h-10 min-w-0 flex-1 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[15px] outline-none focus:border-[#c9b48a]" />
          <select aria-label="Which day" value={dishDay} onChange={(e) => setDishDay(Number(e.target.value))}
            className="h-10 rounded-[2px] border border-[#262524] bg-transparent px-2 text-[12px] uppercase tracking-[0.1em] outline-none">
            <option value={-1}>Any day</option>
            {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
          <button aria-label="Add dish" disabled={!dish.trim()} onClick={() => { setDishes([...dishes, { name: dish.trim(), day: dishDay }]); setDish(""); }}
            className="flex size-10 shrink-0 items-center justify-center rounded-[2px] bg-foreground text-background disabled:opacity-30"><Plus className="size-4" /></button>
        </div>
        <p className="text-ui-xs text-muted-foreground">A dish on a day makes that a cook day. Not in your recipes yet? It gets written for you.</p>
      </div>
      <p className="-mt-4 text-ui-xs text-muted-foreground">Built around what's in your Kitchen, in a foil tin in the oven whenever it can be.</p>
      <label className="flex flex-col gap-2">
        <span className="lux-eyebrow">Anything this week</span>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. no thighs, lamb once" />
      </label>
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      <div className="flex gap-3">
        <button disabled={busy || !cookDays.length} onClick={build}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[2px] bg-foreground text-[12px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-50">
          <Sparkles className="size-4" />{busy ? "Building your week…" : "Build my week"}
        </button>
        {onCancel && <button onClick={onCancel} className="h-12 rounded-[2px] border lux-hair px-5 text-[12px] uppercase tracking-[0.2em] text-muted-foreground">Cancel</button>}
      </div>
      
    </div>
  );
}

export function MealRow({ meal, onCook, onError, image, quick }: { meal: PlanMeal; onCook: (id: string) => void; onError: (e: string) => void; image?: string; quick?: QuickMeal[] }) {
  const [open, setOpen] = useState(false);
  const isQuick = meal.kind === "quick" && !!meal.quick;
  const act = (body: Record<string, unknown>) => send("PATCH", `/api/plan_meals/${meal.id}`, { ...body, time: undefined, ...(body.eaten === true && meal.date === localDate() ? { time: nowTime() } : {}) }).catch((e) => onError(errorText(e)));
  return (
    <div className={`flex items-start gap-4 border-b lux-hair py-4 ${meal.eaten ? "opacity-50" : ""}`}>
      <div className="w-16 shrink-0 pt-0.5">
        <div className="lux-display text-[22px] leading-none">{clock(meal.time).replace(" ", " ")}</div>
        <div className="lux-eyebrow mt-1.5">{SLOTS[meal.slot]}</div>
      </div>
      {image && <img src={image} alt="" loading="lazy" onClick={() => onCook(meal.recipe)} className="size-14 shrink-0 cursor-pointer rounded-[2px] object-cover" />}
      <div className="min-w-0 flex-1">
        {isQuick ? (
          <button onClick={() => setOpen(true)} className="text-left text-[15px] leading-snug underline decoration-[#c9b48a]/40 underline-offset-4">{meal.title}</button>
        ) : (
          <div className={`text-[15px] leading-snug ${meal.recipe && meal.kind !== "out" ? "cursor-pointer" : ""}`} onClick={() => meal.recipe && meal.kind !== "out" && onCook(meal.recipe)}>{meal.title}</div>
        )}
        <div className="mt-1 text-ui-xs text-muted-foreground">
          <span className={meal.kind === "cook" ? "lux-gold" : ""}>{KIND[meal.kind] ?? meal.kind}</span>
          {meal.kind !== "out" && ` · ${macroLine(meal)}`}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {meal.recipe && meal.kind !== "out" && (
          <button aria-label="Open recipe" onClick={() => onCook(meal.recipe)} className="p-2 text-muted-foreground hover:text-foreground"><ChefHat className="size-4" /></button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild><button aria-label="Change meal" className="p-2 text-muted-foreground hover:text-foreground"><MoreHorizontal className="size-4" /></button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => act({ out: true })}>Eating out</DropdownMenuItem>
            {QUICK.map(([k, l]) => <DropdownMenuItem key={k} onSelect={() => act({ quick: k })}>Swap for {l}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        {open && <QuickSheet meal={meal} quick={quick?.find((q) => q.key === meal.quick)} onClose={() => setOpen(false)} />}
        {meal.kind !== "out" && (
          <button aria-label={meal.eaten ? "Mark not eaten" : "Ate it"} onClick={() => act({ eaten: !meal.eaten })}
            className={`flex size-8 items-center justify-center rounded-full border ${meal.eaten ? "border-[#c9b48a] bg-[#c9b48a] text-black" : "lux-hair text-muted-foreground"}`}>
            <Check className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function WeekPlan({ eat, setWeek, onCook, settings, calendar, onKitchen }: { onKitchen?: () => void; eat: Eat; setWeek: (w: string) => void; onCook: (id: string) => void; settings: Record<string, string>; calendar: { date: string; start: string; end: string; title: string; kind: string }[] }) {
  const today = localDate();
  const days = DAYS.map((_, i) => shiftDate(eat.week, i));
  const [day, setDay] = useState(days.includes(today) ? today : days[0]);
  const [planning, setPlanning] = useState(false);
  const [error, setError] = useState("");
  const shown = days.includes(day) ? day : days[0];
  const timed = shown === today ? retime(eat.meals.filter((m) => m.date === shown), settings) : null;
  const meals = timed ? timed.meals : eat.meals.filter((m) => m.date === shown);
  // Best time to train, slotted in among the meals (rest days show none).
  const gym = planGym(shown, meals, calendar, settings);
  const gymAfter = gym ? meals.find((m) => m.time > gym.start)?.id : undefined;
  const setGymDay = (v: "rest" | "lift") => {
    let o: Record<string, string> = {};
    try { o = JSON.parse(settings.gym_overrides || "{}"); } catch { /* fresh */ }
    o[shown] = v;
    send("POST", "/api/settings", { key: "gym_overrides", value: JSON.stringify(Object.fromEntries(Object.entries(o).filter(([d]) => d >= shiftDate(today, -7)))) }).catch((e) => setError(errorText(e)));
  };
  const sum = meals.filter((m) => m.kind !== "out").reduce((a, m) => ({ cal: a.cal + m.cal, protein: a.protein + m.protein }), { cal: 0, protein: 0 });
  const cooksToday = eat.cooks.filter((c) => c.date === shown).map((c) => eat.recipes.find((r) => r.id === c.recipe)).filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <button aria-label="Week before" onClick={() => setWeek(shiftDate(eat.week, -7))} className="p-2 text-muted-foreground"><ChevronLeft className="size-4" /></button>
        <div className="text-center">
          <div className="lux-eyebrow">Week of</div>
          <div className="lux-display text-[24px]">{prettyDate(eat.week)}</div>
        </div>
        <button aria-label="Week after" onClick={() => setWeek(shiftDate(eat.week, 7))} className="p-2 text-muted-foreground"><ChevronRight className="size-4" /></button>
      </div>
      {!readTaste(settings) && (planning || !eat.meals.length) && <TastePanel settings={settings} />}
      {planning || !eat.meals.length ? (
        <Planner eat={eat} settings={settings} onDone={() => setPlanning(false)} onCancel={eat.meals.length ? () => setPlanning(false) : undefined} />
      ) : (
        <>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d, i) => {
              const cook = eat.cooks.some((c) => c.date === d);
              return (
                <button key={d} onClick={() => setDay(d)}
                  className={`flex flex-col items-center gap-1 rounded-[2px] py-2 ${d === shown ? "bg-foreground text-background" : "text-muted-foreground"}`}>
                  <span className="text-[10px] uppercase tracking-[0.16em]">{DAYS[i]}</span>
                  <span className="lux-display text-[20px] leading-none">{Number(d.slice(8))}</span>
                  <span className={`size-1 rounded-full ${cook ? "bg-[#c9b48a]" : "bg-transparent"}`} />
                </button>
              );
            })}
          </div>
          <div className="flex items-end justify-between border-b lux-hair pb-4">
            <div>
              <div className="lux-eyebrow">{shown === today ? "Today" : prettyDate(shown, true)}</div>
              <div className="lux-display mt-1 text-[30px] leading-none">{sum.cal.toLocaleString()} <span className="text-[18px] text-muted-foreground">/ {Number(settings.cal || 3400).toLocaleString()} cal</span></div>
            </div>
            <div className="text-right text-ui-sm text-muted-foreground">{sum.protein} g protein planned</div>
          </div>
          {cooksToday.length > 0 && (
            <div className="lux-tile flex items-center gap-4 rounded-[4px] p-4">
              <ChefHat className="size-5 shrink-0 lux-gold" />
              <div className="min-w-0 flex-1">
                <div className="lux-eyebrow">Cook {shown === today ? "today" : "this day"}</div>
                <div className="truncate text-[15px]">{cooksToday.map((r) => r!.title).join(", ")}</div>
              </div>
              <button onClick={() => onCook(cooksToday[0]!.id)} className="h-9 rounded-[2px] bg-foreground px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-background">Cook mode</button>
            </div>
          )}
          {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
          {timed?.moved && <p className="mb-2 text-ui-xs lux-gold">Late start: the rest of today is re-timed to fit before bed.</p>}
          {!eat.stock?.length && meals.some((m) => m.kind === "quick" && m.quick) && (
            <button onClick={onKitchen} className="lux-tile mb-2 flex w-full items-center justify-between gap-3 rounded-[4px] px-4 py-3 text-left">
              <span className="text-ui-sm">Breakfasts and snacks are placeholders until you add what's at the house.</span>
              <span className="lux-eyebrow lux-gold shrink-0">Kitchen ›</span>
            </button>
          )}
          <div>
            {meals.map((m) => (
              <div key={m.id}>
                {gym && gymAfter === m.id && <GymRow slot={gym} onToggle={() => setGymDay("rest")} />}
                <MealRow meal={m} onCook={onCook} onError={setError} image={eat.recipes.find((r) => r.id === m.recipe)?.image} quick={eat.quick} />
              </div>
            ))}
            {gym && !gymAfter && <GymRow slot={gym} onToggle={() => setGymDay("rest")} />}
          </div>
          {!gym && (
            <button onClick={() => setGymDay("lift")} className="mt-1 self-start text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">+ Lift this day</button>
          )}
          
          <button onClick={() => setPlanning(true)} className="h-11 rounded-[2px] border lux-hair text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">Re-plan this week</button>
        </>
      )}
    </div>
  );
}
