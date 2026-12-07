// Monthly progress check-in (photo and tape measurements) and where he trains (for Madrid and anywhere new).
import { useState, type ChangeEvent } from "react";
import { Camera } from "lucide-react";
import { send, errorText, localDate, prettyDate, type State } from "./lib.ts";
import type { Extras } from "./supps.tsx";

const field = "h-11 w-full rounded-[2px] border border-[#262524] bg-transparent px-3 text-[16px] tabular-nums outline-none focus:border-[#c9b48a]";
const PARTS = [["arm", "Arm (flexed)"], ["chest", "Chest"], ["waist", "Waist (at navel)"], ["thigh", "Thigh"]] as const;

/** Shrinks a phone photo to about 720 px so it stores small. */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 720 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.72));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => reject(new Error("Couldn't read that photo."));
    img.src = URL.createObjectURL(file);
  });
}

export function Progress({ data, extras }: { data: State; extras: Extras }) {
  const today = localDate();
  const latest = extras.progress[0];
  const [vals, setVals] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState("");
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const due = !latest || latest.date.slice(0, 7) !== today.slice(0, 7);
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (f) try { setPhoto(await shrink(f)); } catch (err) { setError(errorText(err)); }
  };
  const save = async () => {
    setBusy(true); setError(""); setMsg("");
    try {
      const w = data.weights[data.weights.length - 1];
      await send("POST", "/api/progress", { date: today, weight: w?.lb ?? 0, photo, ...Object.fromEntries(PARTS.map(([k]) => [k, Number(vals[k]) || 0])) });
      setVals({}); setPhoto(""); setMsg("Check-in saved. Next one the first Sunday of next month.");
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const prev = extras.progress[1];
  const diff = (k: (typeof PARTS)[number][0]) => (latest && prev && latest[k] && prev[k] ? Math.round((latest[k] - prev[k]) * 10) / 10 : null);
  return (
    <section className="flex flex-col gap-5">
      <div className="lux-eyebrow border-b border-[#262524] pb-2">Monthly check-in</div>
      <p className="text-ui-sm text-muted-foreground">{due ? "Due this month" : `Done ${prettyDate(latest.date)}`} · first Sunday, same light and spot</p>
      <div className="grid grid-cols-2 gap-3">
        {PARTS.map(([k, label]) => (
          <label key={k} className="flex flex-col gap-1.5"><span className="lux-eyebrow">{label}, in</span>
            <input className={field} inputMode="decimal" value={vals[k] ?? ""} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} /></label>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <label className="flex h-11 cursor-pointer items-center gap-2 rounded-[2px] border border-[#262524] px-4 text-[11px] uppercase tracking-[0.18em] hover:border-[#c9b48a]">
          <input type="file" accept="image/*" capture="user" className="sr-only" onChange={pick} /><Camera className="size-4" />{photo ? "Retake photo" : "Add photo"}
        </label>
        {photo && <img src={photo} alt="New progress photo" className="h-11 w-11 rounded-[2px] object-cover" />}
        <button disabled={busy || (!photo && !Object.values(vals).some(Boolean))} onClick={save}
          className="ml-auto h-11 rounded-[2px] bg-foreground px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-40">Save check-in</button>
      </div>
      {msg && <p role="status" className="text-ui-sm">{msg}</p>}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
      {extras.progress.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2 overflow-x-auto">
            {extras.progress.filter((p) => p.photo).map((p) => (
              <figure key={p.id} className="shrink-0">
                <img src={p.photo} alt={`Progress ${prettyDate(p.date)}`} className="h-40 w-28 rounded-[2px] object-cover" />
                <figcaption className="lux-eyebrow mt-1">{prettyDate(p.date)}</figcaption>
              </figure>
            ))}
          </div>
          {latest && (
            <div className="grid grid-cols-4 gap-2 text-center">
              {PARTS.map(([k, label]) => (
                <div key={k}>
                  <div className="lux-display text-[22px] tabular-nums">{latest[k] || "—"}</div>
                  <div className="lux-eyebrow">{label.split(" ")[0]}{diff(k) !== null ? ` ${diff(k)! > 0 ? "+" : ""}${diff(k)}` : ""}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function TrainingSetup({ data, onReview }: { data: State; onReview: () => void }) {
  const s = data.settings;
  const [v, setV] = useState({ location: s.location ?? "", gym: s.gym ?? "", kitchen: s.kitchen ?? "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const changed = (["location", "gym", "kitchen"] as const).filter((k) => v[k] !== (s[k] ?? ""));
  const save = async (rebuild: boolean) => {
    setBusy(true); setError(""); setMsg("");
    try {
      for (const k of changed) await send("POST", "/api/settings", { key: k, value: v[k], date: localDate() });
      if (rebuild) {
        setMsg("Coach is rebuilding your program for this setup…");
        await send("POST", "/api/review/program", { date: localDate(), focus: `He's training somewhere new: ${v.location || "new city"}. Gym: ${v.gym || "unknown"}. Kitchen: ${v.kitchen || "unknown"}. Rebuild the program around that equipment, swapping anything it can't do, and say how food should work there.` });
        onReview();
      } else setMsg("Saved. The coach and meal planner will plan around it.");
    } catch (e) { setError(errorText(e)); setMsg(""); } finally { setBusy(false); }
  };
  return (
    <section className="flex flex-col gap-4">
      <div className="lux-eyebrow border-b border-[#262524] pb-2">Where you train</div>
      <label className="flex flex-col gap-1.5"><span className="lux-eyebrow">City</span>
        <input className={field} placeholder="Ann Arbor" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} /></label>
      <label className="flex flex-col gap-1.5"><span className="lux-eyebrow">Gym and equipment</span>
        <textarea rows={2} className="w-full rounded-[2px] border border-[#262524] bg-transparent p-3 text-[15px] outline-none focus:border-[#c9b48a]" placeholder="e.g. Basic-Fit near campus: dumbbells to 40 kg, cables, Smith machine, leg press, no barbell bench"
          value={v.gym} onChange={(e) => setV({ ...v, gym: e.target.value })} /></label>
      <label className="flex flex-col gap-1.5"><span className="lux-eyebrow">Kitchen</span>
        <textarea rows={2} className="w-full rounded-[2px] border border-[#262524] bg-transparent p-3 text-[15px] outline-none focus:border-[#c9b48a]" placeholder="e.g. Shared apartment kitchen, two burners, microwave, no oven; Mercadona nearby"
          value={v.kitchen} onChange={(e) => setV({ ...v, kitchen: e.target.value })} /></label>
      <div className="flex flex-wrap gap-3">
        <button disabled={busy || !changed.length} onClick={() => save(false)} className="h-11 rounded-[2px] border border-[#262524] px-5 text-[11px] uppercase tracking-[0.2em] disabled:opacity-40">Save</button>
        <button disabled={busy} onClick={() => save(true)} className="h-11 rounded-[2px] bg-foreground px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background disabled:opacity-40">Rebuild program</button>
      </div>
      {msg && <p role="status" className="text-ui-sm">{msg}</p>}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </section>
  );
}
