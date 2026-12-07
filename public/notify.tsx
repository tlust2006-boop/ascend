// Turning on phone notifications: the morning plan, a 3 PM nudge when behind, Sunday planning.
// iPhone allows them only in the home-screen app (iOS 16.4+), after a tap.
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { send, errorText } from "./lib.ts";

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const key = (b64: string) => Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4)), (c) => c.charCodeAt(0));

export function useNotifications() {
  const [state, setState] = useState<"unsupported" | "needs-app" | "off" | "on" | "blocked">("off");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!supported()) { setState(/iPhone|iPad/.test(navigator.userAgent) && !standalone() ? "needs-app" : "unsupported"); return; }
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (Notification.permission === "denied") { setState("blocked"); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((sub) => setState(sub && Notification.permission === "granted" ? "on" : "off")).catch(() => {});
  }, []);
  const turnOn = async () => {
    setBusy(true); setError("");
    try {
      if (await Notification.requestPermission() !== "granted") { setState("blocked"); return; }
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const { key: k } = await send<{ key: string }>("GET", "/api/push/key");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(k) });
      await send("POST", "/api/push/subscribe", { ...sub.toJSON(), device: /iPhone/.test(navigator.userAgent) ? "iPhone" : /Mac/.test(navigator.userAgent) ? "Mac" : "Browser" });
      setState("on");
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return { state, busy, error, turnOn };
}

/** A small card for Today until they've turned notifications on (or dismissed it). */
export function NotifyCard() {
  const n = useNotifications();
  const [hidden, setHidden] = useState(localStorage.getItem("ascend-notify-card") === "hide");
  if (hidden || n.state === "on" || n.state === "unsupported" || n.state === "blocked") return null;
  return (
    <div className="lux-tile flex items-center gap-4 rounded-[4px] p-4">
      <Bell className="size-5 shrink-0 lux-gold" strokeWidth={1.5} />
      <div className="min-w-0 flex-1">
        <div className="text-[15px]">Get your plan as notifications</div>
        <div className="text-ui-xs text-muted-foreground">{n.state === "needs-app" ? "Add ASCEND to your home screen first, then turn them on there." : n.error || "Morning plan, a 3 PM nudge if you're behind, Sunday planning."}</div>
      </div>
      {n.state === "off" && <button disabled={n.busy} onClick={n.turnOn} className="h-9 shrink-0 rounded-[2px] bg-foreground px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-background disabled:opacity-50">{n.busy ? "…" : "Turn on"}</button>}
      <button aria-label="Not now" onClick={() => { localStorage.setItem("ascend-notify-card", "hide"); setHidden(true); }} className="shrink-0 p-1 text-muted-foreground">×</button>
    </div>
  );
}

/** The setting row in Body. */
export function NotifySetting() {
  const n = useNotifications();
  const label = { on: "On", off: "Off", blocked: "Blocked: allow ASCEND in your device's notification settings", "needs-app": "Add to home screen first", unsupported: "Not available in this browser" }[n.state];
  return (
    <div className="flex items-center justify-between gap-4 border-b lux-hair py-4">
      <div><div className="text-[15px]">Notifications</div><div className="text-ui-xs text-muted-foreground">{n.error || label}</div></div>
      {n.state === "off" && <button disabled={n.busy} onClick={n.turnOn} className="h-9 rounded-[2px] border lux-hair px-4 text-[11px] uppercase tracking-[0.16em]">{n.busy ? "…" : "Turn on"}</button>}
      {n.state === "on" && <button onClick={() => send("POST", "/api/push/test").catch(() => {})} className="h-9 rounded-[2px] border lux-hair px-4 text-[11px] uppercase tracking-[0.16em]">Test</button>}
    </div>
  );
}

/** Account: log out (ASCEND accounts) and delete everything (anyone but the app's owner). */
export function AccountSection() {
  const [me, setMe] = useState<{ owner: boolean; account: boolean } | null>(null);
  const [confirm, setConfirm] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then(setMe).catch(() => {}); }, []);
  if (!me || me.owner) return null;
  const out = async () => { await send("POST", "/api/auth/logout").catch(() => {}); location.href = "/"; };
  const del = async () => {
    setError("");
    try { await send("POST", "/api/account/delete", { confirm }); location.href = "/"; } catch (e) { setError(errorText(e)); }
  };
  return (
    <section className="flex flex-col gap-3">
      <div className="lux-eyebrow border-b lux-hair pb-2">Account</div>
      {me.account && <button onClick={out} className="h-11 w-fit rounded-[2px] border lux-hair px-5 text-[11px] uppercase tracking-[0.2em]">Log out</button>}
      {!open ? (
        <button onClick={() => setOpen(true)} className="w-fit text-ui-sm text-destructive">Delete my account</button>
      ) : (
        <div className="flex flex-col gap-2 rounded-[4px] border border-destructive/40 p-4">
          <p className="text-ui-sm">This erases your profile, logs, plans and program, and can't be undone. Type DELETE to confirm.</p>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-10 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[15px] outline-none" />
          <div className="flex gap-2">
            <button disabled={confirm !== "DELETE"} onClick={del} className="h-10 rounded-[2px] bg-destructive px-4 text-[11px] uppercase tracking-[0.16em] text-white disabled:opacity-40">Delete forever</button>
            <button onClick={() => { setOpen(false); setConfirm(""); }} className="h-10 rounded-[2px] border lux-hair px-4 text-[11px] uppercase tracking-[0.16em]">Cancel</button>
          </div>
          {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
        </div>
      )}
    </section>
  );
}
