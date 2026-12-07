import { useEffect, useState } from "react";
import { mount, useLive, LoadingMark } from "@blob/ui";
import { Sun, Dumbbell, UtensilsCrossed, Moon, Activity, MessageCircle } from "lucide-react";
import { localDate, weekOf, shiftDate, type State, type Eat } from "./lib.ts";
import { Today } from "./today.tsx";
import { Lift } from "./lift.tsx";
import { FoodTab } from "./food.tsx";
import { SleepTab, BodyTab } from "./body.tsx";
import { WeekPlan } from "./week.tsx";
import { Groceries, Recipes } from "./shop.tsx";
import { Kitchen } from "./kitchen.tsx";
import { CookMode } from "./cook.tsx";
import { TimerDock } from "./timers.tsx";
import { Coach } from "./coach.tsx";
import type { Brain } from "./goals.tsx";
import { Supplements, type Extras } from "./supps.tsx";
import { DueSheet, dueItems } from "./due.tsx";
import { Onboarding } from "./onboard.tsx";
import { Tour } from "./tour.tsx";
import { Welcome, ResetPassword } from "./welcome.tsx";

const TABS = [
  { key: "today", label: "Today", icon: Sun },
  { key: "train", label: "Train", icon: Dumbbell },
  { key: "eat", label: "Eat", icon: UtensilsCrossed },
  { key: "sleep", label: "Sleep", icon: Moon },
  { key: "body", label: "Body", icon: Activity },
  { key: "coach", label: "Coach", icon: MessageCircle },
];
const EAT_TABS = [["plan", "Week"], ["shop", "Groceries"], ["kitchen", "Kitchen"], ["recipes", "Recipes"], ["supps", "Supplements"], ["log", "Log"]];

type Me = { done: boolean; needsTour: boolean; name: string; signin?: boolean };

/** Signed in: new people set up first, then get a short tour; everyone else lands in the app. */
function Root() {
  const [me, setMe] = useState<Me | null>(null);
  const [touring, setTouring] = useState(false);
  const load = () => fetch("/api/me").then((r) => r.json()).then((m: Me) => { setMe(m); if (m.needsTour) setTouring(true); }).catch(() => setMe({ done: true, needsTour: false, name: "" }));
  useEffect(() => { load(); if (new URLSearchParams(location.search).get("preview") === "tour") setTouring(true); }, []);
  const q = new URLSearchParams(location.search);
  if (q.get("reset") && q.get("email")) return <ResetPassword token={q.get("reset")!} email={q.get("email")!} onIn={() => { setMe(null); load(); }} />;
  if (!me) return <div className="flex min-h-screen items-center justify-center"><LoadingMark label="Loading" /></div>;
  // Opened from the shared link and not signed in: install it, then sign up or log in.
  const pv = new URLSearchParams(location.search).get("preview");
  if (me.signin || pv === "welcome") return <Welcome forceInstall={pv === "welcome"} onIn={() => { if (pv) history.replaceState(null, "", "/?preview=setup"); setMe(null); load(); }} />;
  // ?preview=setup lets the owner walk the new-person flow as a dry run.
  const preview = new URLSearchParams(location.search).get("preview");
  if (!me.done || preview === "setup") return <Onboarding name={me.name} preview={preview === "setup"} onDone={() => { if (preview) history.replaceState(null, "", "/"); setMe({ ...me, done: true }); setTouring(true); }} />;
  return <App touring={touring} endTour={() => setTouring(false)} />;
}

function App({ touring, endTour }: { touring: boolean; endTour: () => void }) {
  const today = localDate();
  const [tab, setTab] = useState(() => location.hash.slice(1) || "today");
  const [eatTab, setEatTab] = useState("plan");
  const [date, setDate] = useState(today);
  // Sunday is planning and shopping day, so it opens on the week ahead.
  const [week, setWeek] = useState(new Date().getDay() === 0 ? shiftDate(today, 1) : weekOf(today));
  const [cooking, setCooking] = useState<string | null>(null);
  const data = useLive<State>(`/api/state?date=${today}`);
  const logData = useLive<State>(`/api/state?date=${date}`);
  const eat = useLive<Eat>(`/api/eat?week=${week}`);
  const brain = useLive<Brain>(`/api/brain?date=${today}`);
  const live = useLive<Extras>(`/api/extras?date=${today}`);
  // An error answer has no supplements list; treat it as not loaded so screens skip those parts.
  const extras = live && Array.isArray(live.supplements) ? live : undefined;
  const go = (t: string, sub?: string) => {
    setTab(t);
    if (sub) setEatTab(sub);
    history.replaceState(null, "", `#${t}`);
    scrollTo({ top: 0 });
  };

  if (!data || !eat || !logData) {
    return <div className="flex min-h-screen items-center justify-center"><LoadingMark label="Loading" /></div>;
  }
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 pb-40" style={{ paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
      <header className="flex items-center justify-between pb-6">
        <div className="lux-wordmark">ASCEND</div>
        <nav className="flex gap-6 phone:hidden">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => go(t.key)}
              className={`text-[11px] uppercase tracking-[0.22em] transition-colors ${tab === t.key ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {tab === "today" && <Today data={data} eat={eat} go={go} onCook={setCooking} brain={brain} extras={extras} />}
      {tab === "train" && <Lift data={data} onCoach={() => go("coach")} lifts={extras?.lifts} />}
      {tab === "eat" && (
        <div className="flex flex-col gap-8">
          <div className="-mx-5 flex gap-5 overflow-x-auto border-b lux-hair px-5 [scrollbar-width:none]">
            {EAT_TABS.map(([k, l]) => (
              <button key={k} onClick={() => setEatTab(k)}
                className={`-mb-px shrink-0 whitespace-nowrap border-b pb-3 text-[11px] uppercase tracking-[0.2em] ${eatTab === k ? "border-foreground text-foreground" : "border-transparent text-muted-foreground"}`}>{l}</button>
            ))}
          </div>
          {eatTab === "plan" && <WeekPlan eat={eat} onKitchen={() => setEatTab("kitchen")} setWeek={setWeek} onCook={setCooking} settings={data.settings} calendar={extras?.calendar ?? []} />}
          {eatTab === "shop" && <Groceries eat={eat} />}
          {eatTab === "kitchen" && <Kitchen eat={eat} onPlan={() => setEatTab("plan")} />}
          {eatTab === "recipes" && <Recipes eat={eat} onCook={setCooking} settings={data.settings} />}
          {eatTab === "supps" && extras && <Supplements extras={extras} />}
          {eatTab === "log" && <FoodTab data={logData} date={date} setDate={setDate} />}
        </div>
      )}
      {tab === "sleep" && <SleepTab data={data} extras={extras} />}
      {tab === "body" && <BodyTab data={data} brain={brain} extras={extras} onCoach={() => go("coach")} />}
      {tab === "coach" && <Coach />}

      <nav className="fixed inset-x-0 bottom-0 z-20 hidden border-t lux-hair bg-background/95 backdrop-blur phone:flex" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => go(t.key)} className={`flex flex-1 flex-col items-center gap-1 py-2.5 ${tab === t.key ? "text-foreground" : "text-muted-foreground"}`}>
            <t.icon className="size-5" strokeWidth={1.5} />
            <span className="text-[9.5px] uppercase tracking-[0.16em]">{t.label}</span>
          </button>
        ))}
      </nav>
      <div className="phone:mb-16"><TimerDock /></div>
      {!touring && <DueSheet items={dueItems(data, extras, eat)} go={go} />}
      {cooking && <CookMode id={cooking} onClose={() => setCooking(null)} />}
      {touring && <Tour go={go} onDone={endTour} />}
    </div>
  );
}

// ASCEND: training, eating program, supplements, sleep, bodyweight, and a coach that adapts.
mount(<Root />);
