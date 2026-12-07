// What someone sees opening the shared link: first, put ASCEND on their phone's home screen
// (it then opens like an app and updates itself); then create an account or log in.
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Share, SquarePlus, Smartphone } from "lucide-react";
import { send, errorText } from "./lib.ts";

const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isPhone = () => /iPhone|iPad|iPod|Android/.test(navigator.userAgent);

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function Welcome({ onIn, forceInstall }: { onIn: () => void; forceInstall?: boolean }) {
  // On a phone in the browser, show the install step first; once it's an app, go straight to sign-in.
  const [step, setStep] = useState<"install" | "auth">(forceInstall || (isPhone() && !standalone()) ? "install" : "auth");
  return step === "install" ? <Install onSkip={() => setStep("auth")} /> : <Auth onIn={onIn} dry={forceInstall} />;
}

function Install({ onSkip }: { onSkip: () => void }) {
  const [prompt, setPrompt] = useState<Prompt | null>((window as unknown as { __installPrompt?: Prompt }).__installPrompt ?? null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setPrompt(e as Prompt); };
    addEventListener("beforeinstallprompt", h);
    return () => removeEventListener("beforeinstallprompt", h);
  }, []);
  const ios = isIOS();
  return (
    <Shell>
      <div className="lux-wordmark">ASCEND</div>
      <h1 className="lux-display text-[44px] leading-[1.04]">First, make it an app.</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">Add ASCEND to your home screen. It opens full screen like any app, works with your phone's alarms and timers, and updates itself.</p>
      {ios ? (
        <div className="flex flex-col gap-3">
          <StepRow n={1} icon={<Share className="size-5" />}>Tap <b>Share</b> at the bottom of Safari{/CriOS|FxiOS/.test(navigator.userAgent) ? " (open this link in Safari first)" : ""}.</StepRow>
          <StepRow n={2} icon={<SquarePlus className="size-5" />}>Scroll down and tap <b>Add to Home Screen</b>.</StepRow>
          <StepRow n={3} icon={<Smartphone className="size-5" />}>Tap <b>Add</b>, then open <b>ASCEND</b> from your home screen.</StepRow>
        </div>
      ) : prompt ? (
        <button onClick={async () => { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }}
          className="flex items-center justify-center gap-2 rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background">
          <SquarePlus className="size-4" />Install ASCEND
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          <StepRow n={1} icon={<Share className="size-5" />}>Open your browser's menu (⋮).</StepRow>
          <StepRow n={2} icon={<SquarePlus className="size-5" />}>Tap <b>Add to Home screen</b> or <b>Install app</b>.</StepRow>
        </div>
      )}
      <button onClick={onSkip} className="mt-2 flex items-center justify-center gap-2 py-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        Continue in the browser <ArrowRight className="size-3.5" />
      </button>
    </Shell>
  );
}

function StepRow({ n, icon, children }: { n: number; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="lux-tile flex items-center gap-4 rounded-[4px] p-4">
      <span className="lux-display w-6 text-[26px] leading-none lux-gold">{n}</span>
      <span className="lux-gold">{icon}</span>
      <span className="text-[15px] leading-snug">{children}</span>
    </div>
  );
}

function Auth({ onIn, dry }: { onIn: () => void; dry?: boolean }) {
  const [mode, setMode] = useState<"signup" | "login" | "forgot">("signup");
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const go = async () => {
    setBusy(true); setError("");
    // The owner's preview walks the screens without making an account.
    try {
      if (mode === "forgot") { if (!dry) await send("POST", "/api/auth/forgot", { email: f.email }); setSent(true); return; }
      if (!dry) await send("POST", `/api/auth/${mode}`, f); onIn();
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const input = "h-12 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] outline-none focus:border-[#c9b48a]";
  return (
    <Shell>
      <div className="lux-wordmark">ASCEND</div>
      <h1 className="lux-display text-[44px] leading-[1.04]">{mode === "signup" ? "Your training, food and sleep, coached." : mode === "login" ? "Welcome back." : sent ? "Check your email." : "Reset your password."}</h1>
      {mode === "forgot" && sent && <p className="text-[15px] text-muted-foreground">If {f.email} has an account, a reset link is on its way. It works for one hour.</p>}
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); go(); }}>
        {mode === "signup" && <input className={input} placeholder="First name" autoComplete="given-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}
        <input className={input} placeholder="Email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        {mode !== "forgot" && <input className={input} placeholder="Password (8+ characters)" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />}
        {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
        <button disabled={busy} className="mt-1 flex items-center justify-center gap-2 rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background disabled:opacity-60">
          {busy ? "One moment…" : mode === "signup" ? "Create account" : mode === "login" ? "Log in" : "Email me a reset link"}
        </button>
      </form>
      <button onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); setSent(false); }} className="text-ui-sm text-muted-foreground">
        {mode === "signup" ? "Have an account? Log in" : "New here? Create an account"}
      </button>
      {mode === "login" && <button onClick={() => { setMode("forgot"); setError(""); }} className="-mt-3 text-ui-sm text-muted-foreground">Forgot password?</button>}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-6 px-6 pb-16" style={{ paddingTop: "calc(env(safe-area-inset-top) + 28px)" }}>
      {children}
    </div>
  );
}

/** Opened from the reset email: choose a new password, then straight in. */
export function ResetPassword({ token, email, onIn }: { token: string; email: string; onIn: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const go = async () => {
    setBusy(true); setError("");
    try { await send("POST", "/api/auth/reset", { token, email, password }); history.replaceState(null, "", "/"); onIn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <Shell>
      <div className="lux-wordmark">ASCEND</div>
      <h1 className="lux-display text-[44px] leading-[1.04]">Choose a new password.</h1>
      <p className="text-[15px] text-muted-foreground">{email}</p>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); go(); }}>
        <input className="h-12 rounded-[2px] border border-[#262524] bg-transparent px-3 text-[17px] outline-none focus:border-[#c9b48a]" type="password" autoComplete="new-password" placeholder="New password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
        <button disabled={busy} className="flex items-center justify-center rounded-[2px] bg-foreground py-4 text-[12px] font-medium uppercase tracking-[0.22em] text-background disabled:opacity-60">{busy ? "One moment…" : "Save and sign in"}</button>
      </form>
    </Shell>
  );
}
