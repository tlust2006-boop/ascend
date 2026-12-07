import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLive } from "@blob/ui";
import { ArrowUp, Mic, Square, Loader2 } from "lucide-react";
import { send, errorText, localDate } from "./lib.ts";

type Msg = { id: string; role: string; content: string; actions?: { label: string; status: string }[] };

function Actions({ msg }: { msg: Msg }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(-1);
  if (!msg.actions?.length) return null;
  const act = async (index: number, dismiss = false) => {
    setBusy(index); setError("");
    try { await send("POST", "/api/coach/apply", { id: msg.id, index, dismiss, date: localDate() }); } catch (e) { setError(errorText(e)); } finally { setBusy(-1); }
  };
  return (
    <div className="mt-4 flex flex-col gap-2">
      {msg.actions.map((a, i) => (
        <div key={i} className="flex items-center gap-3 rounded-[2px] border border-[#262524] px-4 py-3">
          <span className="flex-1 text-[14px] text-foreground">{a.label}</span>
          {a.status === "pending" ? (
            <>
              <button disabled={busy === i} onClick={() => act(i, true)} className="lux-eyebrow px-2 hover:text-foreground">Dismiss</button>
              <button disabled={busy === i} onClick={() => act(i)} className="h-8 rounded-[2px] bg-[#c9b48a] px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-black disabled:opacity-50">{busy === i ? "Applying…" : "Apply"}</button>
            </>
          ) : <span className="lux-eyebrow lux-gold">{a.status === "applied" ? "Applied" : "Dismissed"}</span>}
        </div>
      ))}
      {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
    </div>
  );
}

const STARTERS = [
  "I'm behind on calories today. How do I catch up?",
  "What should I eat before I lift this afternoon?",
  "My shoulder press is stuck. What do I change?",
  "Finals start Dec 14. How should I train that week?",
  "I want to hit 170 by the end of May. Update my goal.",
];

// Light markdown: bold, bullet and numbered lists, paragraphs.
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-medium text-foreground">{part.slice(2, -2)}</strong> : part);
}
function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.length > 1 && lines.every((l) => l.trim().startsWith("|"))) {
          const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
          const [head, , ...body] = lines;
          return (
            <div key={i} className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead><tr>{cells(head).map((c, j) => <th key={j} className="lux-eyebrow border-b border-[#262524] py-2 pr-3 text-left font-medium">{inline(c)}</th>)}</tr></thead>
                <tbody>{body.map((r, j) => <tr key={j}>{cells(r).map((c, k) => <td key={k} className="border-b border-[#262524] py-2 pr-3 align-top">{inline(c)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        if (lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l))) {
          return (
            <ul key={i} className="flex flex-col gap-1.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2"><span className="lux-gold shrink-0">{/^\s*\d+\./.test(l) ? l.match(/\d+/)![0] + "." : "·"}</span><span>{inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</span></li>
              ))}
            </ul>
          );
        }
        if (/^#{1,3}\s/.test(b)) return <div key={i} className="lux-eyebrow lux-gold">{b.replace(/^#+\s*/, "")}</div>;
        return <p key={i} className="whitespace-pre-wrap">{inline(b)}</p>;
      })}
    </div>
  );
}

export function Coach() {
  const data = useLive<{ messages: Msg[] }>("/api/coach");
  const [text, setText] = useState("");
  const voice = useVoice((said) => setText(said));
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const messages = data?.messages ?? [];
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length, pending]);

  const ask = async (message: string) => {
    if (!message.trim() || pending) return;
    setPending(message); setText(""); setError("");
    try {
      const now = new Date();
      await send("POST", "/api/coach", {
        message, date: localDate(now),
        time: now.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
      });
    } catch (e) { setError(errorText(e)); setText(message); } finally { setPending(null); }
  };
  const clear = async () => {
    if (!confirm("Start a new conversation? The coach won't see these messages anymore.")) return;
    await send("POST", "/api/coach/clear").catch(() => {});
  };
  const shown = pending && !messages.some((m) => m.role === "user" && m.content === pending) ? [...messages, { id: "pending", role: "user", content: pending }] : messages;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end justify-between">
        <div>
          <div className="lux-eyebrow">Coach</div>
          <h1 className="lux-display mt-2 text-[44px] leading-[1.05]">Ask anything.</h1>

        </div>
        {messages.length > 0 && <button onClick={clear} className="lux-eyebrow pb-1 hover:text-foreground">New chat</button>}
      </div>

      {!shown.length && (
        <div className="flex flex-col border-t border-[#262524]">
          {STARTERS.map((s) => (
            <button key={s} onClick={() => ask(s)} className="border-b border-[#262524] py-4 text-left text-[15px] text-muted-foreground hover:text-foreground">{s}</button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-6 pb-36">
        {shown.map((m) => m.role === "user" ? (
          <div key={m.id} className="ml-auto max-w-[85%] rounded-[2px] bg-[#1b1b1b] px-4 py-3 text-[15px] leading-relaxed">{m.content}</div>
        ) : (
          <div key={m.id} className="max-w-[92%] text-[15px] leading-relaxed text-[#d9d5ce]"><Rich text={m.content} /><Actions msg={m} /></div>
        ))}
        {pending && <div className="lux-eyebrow animate-pulse">Coach is thinking…</div>}
        {error && <p role="alert" className="text-ui-sm text-destructive">{error}</p>}
        <div ref={end} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 flex justify-center bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a] to-transparent px-5 pb-5 pt-8 phone:bottom-[62px]">
        <div className="flex w-full max-w-3xl flex-col gap-2">
        {(voice.listening || voice.working || voice.error) && (
          <div className={`text-center text-ui-xs ${voice.error ? "text-destructive" : "lux-gold"}`}>
            {voice.error || (voice.listening ? "Listening… tap ■ when you're done" : "Transcribing… (the first time loads the voice model)")}
          </div>
        )}
        <div className="flex w-full max-w-3xl items-end gap-2 rounded-[4px] border border-[#262524] bg-[#121212] p-2 focus-within:border-[#c9b48a]">
          <textarea rows={1} value={text} placeholder={voice.listening ? "Listening…" : "Message your coach"}
            onChange={(e) => { setText(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(160, e.target.scrollHeight)}px`; }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }}
            className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-[16px] outline-none placeholder:text-muted-foreground" />
          {voice.supported && (
            <button aria-label={voice.listening ? "Stop and transcribe" : "Speak to your coach"} disabled={voice.working} onClick={() => voice.listening ? voice.stop() : voice.start(text)}
              className={`flex size-10 shrink-0 items-center justify-center rounded-[2px] border ${voice.listening ? "animate-pulse border-[#c9b48a] bg-[#c9b48a] text-black" : "border-[#262524] text-muted-foreground"} disabled:opacity-60`}>
              {voice.working ? <Loader2 className="size-4 animate-spin" /> : voice.listening ? <Square className="size-3.5 fill-current" /> : <Mic className="size-4" />}
            </button>
          )}
          <button aria-label="Send" disabled={!text.trim() || !!pending || voice.listening || voice.working} onClick={() => ask(text)}
            className="flex size-10 shrink-0 items-center justify-center rounded-[2px] bg-foreground text-background disabled:opacity-30"><ArrowUp className="size-4" /></button>
        </div>
        </div>
      </div>
    </div>
  );
}

// Talk instead of type. iPhone's built-in speech recognition doesn't run inside home-screen apps,
// so this records the mic and transcribes on the device with a small Whisper model served by the
// app itself (downloaded once, ~40 MB, then cached). Nothing he says leaves the phone.
const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2/dist/transformers.min.js";
type Transcriber = (audio: Float32Array) => Promise<{ text: string }>;
let model: Promise<Transcriber> | null = null;
function loadModel() {
  model ??= (async () => {
    const t = await import(/* @vite-ignore */ TRANSFORMERS);
    t.env.allowRemoteModels = false;
    t.env.allowLocalModels = true;
    t.env.localModelPath = `${location.origin}/models/`;
    return (await t.pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en", { dtype: "q8", device: "wasm" })) as Transcriber;
  })();
  model.catch(() => { model = null; });
  return model;
}
async function toMono16k(blob: Blob) {
  const ctx = new AudioContext();
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  ctx.close().catch(() => {});
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}
function useVoice(onText: (t: string) => void) {
  const rec = useRef<{ r: MediaRecorder; stream: MediaStream; before: string } | null>(null);
  const [state, setState] = useState<"idle" | "listening" | "working">("idle");
  const [error, setError] = useState("");
  const supported = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  const start = async (before: string) => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setState("working");
        try {
          const [audio, asr] = await Promise.all([toMono16k(new Blob(chunks, { type: r.mimeType })), loadModel()]);
          const said = (await asr(audio)).text.replace(/\[.*?\]|\(.*?\)/g, "").trim();
          if (said) onText(`${before.trim() ? `${before.trim()} ` : ""}${said}`);
          else setError("Didn't catch that. Try again a little closer to the mic.");
        } catch (e) { setError(`Couldn't transcribe: ${e instanceof Error ? e.message : e}`); }
        setState("idle");
      };
      rec.current = { r, stream, before };
      r.start();
      setState("listening");
      loadModel(); // warm up while he talks
    } catch { setError("Allow the microphone for ASCEND to talk to your coach."); setState("idle"); }
  };
  const stop = () => { if (rec.current?.r.state === "recording") rec.current.r.stop(); rec.current = null; };
  useEffect(() => () => { rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  return { supported, listening: state === "listening", working: state === "working", error, start, stop };
}
