import { useState } from "react";
import {
  PageSection, DetailCard, DetailList, DetailRow, Button, Input, Textarea, IconButton, EmptyState,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@blob/ui";
import { Sparkles, Plus, X, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { send, errorText, totals, prettyDate, shiftDate, localDate, nowTime, clock, type State, type Food } from "./lib.ts";

const KEYS = [
  { key: "cal", label: "Calories", unit: "" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbs", label: "Carbs", unit: "g" },
  { key: "fat", label: "Fat", unit: "g" },
] as const;

export function MacroBars({ meals, settings }: { meals: Food[]; settings: Record<string, string> }) {
  const sum = totals(meals);
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-3 phone:grid-cols-1">
      {KEYS.map(({ key, label, unit }) => {
        const goal = Number(settings[key]) || 0;
        const have = sum[key];
        const pct = goal ? Math.min(100, (have / goal) * 100) : 0;
        const over = key === "fat" && have > goal * 1.19;
        return (
          <div key={key} className="flex flex-col gap-1">
            <div className="flex justify-between text-ui-sm">
              <span className="lux-eyebrow">{label}</span>
              <span className="tabular-nums text-muted-foreground">
                {have.toLocaleString()}{unit} of {goal.toLocaleString()}{unit}
                {goal > have ? `, ${(goal - have).toLocaleString()}${unit} left` : ""}
              </span>
            </div>
            <div className="h-[3px] bg-muted">
              <div className="h-[3px] transition-all" style={{ width: `${pct}%`, background: over ? "var(--destructive)" : "var(--chart-1)" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

const macroLine = (f: Food) => `${f.cal} cal, ${f.protein}P ${f.carbs}C ${f.fat}F`;

function Draft({ items, setItems, onAdd, busy }: {
  items: Food[];
  setItems: (items: Food[]) => void;
  onAdd: () => void;
  busy: boolean;
}) {
  const edit = (i: number, key: keyof Food, value: string) =>
    setItems(items.map((it, j) => (j === i ? { ...it, [key]: key === "name" ? value : Number(value) || 0 } : it)));
  return (
    <DetailCard title="Check the estimate" bodyClassName="flex flex-col gap-2 p-3"
      action={<Button size="sm" disabled={busy || !items.length} onClick={onAdd}><Plus />Add {items.length === 1 ? "it" : `all ${items.length}`}</Button>}>
      {items.map((it, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2 text-ui-sm">
          <Input className="min-w-40 flex-1" aria-label="Food" value={it.name} onChange={(e) => edit(i, "name", e.target.value)} />
          {KEYS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-1 text-ui-xs text-muted-foreground">
              {key === "cal" ? "cal" : label[0]}
              <Input className="w-16" inputMode="numeric" aria-label={label} value={String(it[key])} onChange={(e) => edit(i, key, e.target.value)} />
            </label>
          ))}
          <IconButton label="Drop this item" onClick={() => setItems(items.filter((_, j) => j !== i))}><X /></IconButton>
        </div>
      ))}
    </DetailCard>
  );
}

export function FoodTab({ data, date, setDate }: { data: State; date: string; setDate: (d: string) => void }) {
  const [text, setText] = useState("");
  const [items, setItems] = useState<Food[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(""); setNotice("");
    try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const estimate = () => run(async () => {
    const { items } = await send<{ items: Food[] }>("POST", "/api/estimate", { text, clock: new Date().toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }) });
    if (!items.length) throw new Error("Couldn't read any food in that. Try naming the dish.");
    setItems(items);
  });
  const add = (list: Food[]) => run(async () => {
    await send("POST", "/api/meals", { date, items: list, time: date === localDate() ? nowTime() : "" });
    setNotice(`Added ${list.map((f) => f.name).join(", ")}.`);
    setItems([]); setText("");
  });
  const save = (f: Food) => run(async () => {
    await send("POST", "/api/foods", f);
    setNotice(`Saved ${f.name} to your foods.`);
  });
  const remove = (id: string) => run(async () => { await send("DELETE", `/api/meals/${id}`); });
  const isToday = date === localDate();

  return (
    <div className="flex flex-col gap-6">
      <PageSection
        title={isToday ? "Today" : prettyDate(date, true)}
        action={
          <div className="flex items-center gap-1">
            <IconButton label="Day before" onClick={() => setDate(shiftDate(date, -1))}><ChevronLeft /></IconButton>
            {!isToday && <Button size="sm" variant="ghost" onClick={() => setDate(localDate())}>Today</Button>}
            <IconButton label="Day after" disabled={isToday} onClick={() => setDate(shiftDate(date, 1))}><ChevronRight /></IconButton>
          </div>
        }
      >
        <MacroBars meals={data.meals} settings={data.settings} />
      </PageSection>

      <PageSection title="Log food">
        <div className="flex flex-col gap-2">
          <Textarea placeholder="What did you eat? For example: Chipotle bowl with double chicken and a chocolate milk"
            value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && text.trim()) { e.preventDefault(); estimate(); } }} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={busy || !text.trim()} onClick={estimate}><Sparkles />{busy && !items.length ? "Estimating…" : "Estimate macros"}</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="secondary"><Bookmark />Saved foods</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-h-80 overflow-y-auto">
                {data.foods.map((f) => (
                  <DropdownMenuItem key={f.id} onSelect={() => add([f])}>
                    <span className="flex flex-col">
                      <span>{f.name}</span>
                      <span className="text-ui-xs text-muted-foreground">{macroLine(f)}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" variant="ghost" onClick={() => setItems([...items, { name: "", cal: 0, protein: 0, carbs: 0, fat: 0 }])}><Plus />Enter by hand</Button>
          </div>
          {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-ui-sm">{notice}</p>}
        </div>
      </PageSection>

      {items.length > 0 && <Draft items={items} setItems={setItems} onAdd={() => add(items)} busy={busy} />}

      <DetailCard title="Eaten" count={data.meals.length}>
        {data.meals.length ? (
          <DetailList>
            {data.meals.map((m) => (
              <DetailRow key={m.id} title={m.name} subtitle={`${m.time ? `${clock(m.time)} · ` : ""}${macroLine(m)}`}
                trailing={
                  <span className="flex gap-1">
                    {!data.foods.some((f) => f.name === m.name) && <IconButton label="Save to my foods" onClick={() => save(m)}><Bookmark /></IconButton>}
                    <IconButton label="Remove" onClick={() => remove(m.id!)}><X /></IconButton>
                  </span>
                } />
            ))}
          </DetailList>
        ) : <EmptyState title="Nothing logged yet" description="Eat within 30 minutes of waking, then every 3 hours." />}
      </DetailCard>
    </div>
  );
}
