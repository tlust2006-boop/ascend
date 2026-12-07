// Phone notifications (Web Push) for everyone who turns them on: the app's own VAPID keys, each
// message encrypted for the device (RFC 8291, aes128gcm) and signed (RFC 8292), sent straight to
// Apple's, Google's or Mozilla's push service. No third party, no cost.
import type { Env } from "@blob/app";

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const enc = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const cat = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out; };
// Web Crypto wants plain ArrayBuffer-backed views.
const buf = (u: Uint8Array) => u as unknown as ArrayBuffer;
async function hmac(key: Uint8Array, data: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", buf(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, buf(data)));
}

type Vapid = { publicKey: string; privateJwk: JsonWebKey };
let cached: Vapid | null = null;
/** The app's VAPID key pair, made once and kept with the app's own settings. */
export async function vapid(root: Env): Promise<Vapid> {
  if (cached) return cached;
  const row = (await root.BLOB.readTable("settings", { where: "uid=app,key=vapid", limit: 1 })).records[0];
  if (row) return (cached = JSON.parse(str(row.value)) as Vapid);
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const v: Vapid = { publicKey: b64u(await crypto.subtle.exportKey("raw", pair.publicKey) as ArrayBuffer), privateJwk: await crypto.subtle.exportKey("jwk", pair.privateKey) as JsonWebKey };
  await root.BLOB.createRecords("settings", { uid: "app", key: "vapid", value: JSON.stringify(v) });
  return (cached = v);
}

async function jwt(v: Vapid, aud: string) {
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://github.com/tlust2006-boop/ascend" })));
  const key = await crypto.subtle.importKey("jwk", v.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(`${head}.${body}`));
  return `${head}.${body}.${b64u(sig)}`;
}

async function encrypt(p256dh: string, auth: string, payload: string) {
  const ua = unb64u(p256dh), secret = unb64u(auth);
  const local = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const as = new Uint8Array(await crypto.subtle.exportKey("raw", local.publicKey) as ArrayBuffer);
  const uaKey = await crypto.subtle.importKey("raw", buf(ua), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, local.privateKey, 256));
  const prkKey = await hmac(secret, shared);
  const ikm = (await hmac(prkKey, cat(enc.encode("WebPush: info\0"), ua, as, new Uint8Array([1])))).slice(0, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey("raw", buf(cek), "AES-GCM", false, ["encrypt"]);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: buf(nonce) }, key, buf(cat(enc.encode(payload), new Uint8Array([2])))));
  const header = new Uint8Array(21); header.set(salt, 0); new DataView(header.buffer).setUint32(16, 4096); header[20] = as.length;
  return cat(header, as, sealed);
}

/** Sends one notification to every device this person turned them on for; drops dead ones. */
export async function notify(env: Env, root: Env, msg: { title: string; body: string; url?: string; tag?: string }) {
  const subs = (await env.BLOB.readTable("push", { where: "active=true", limit: 20 })).records;
  if (!subs.length) return 0;
  const v = await vapid(root);
  let sent = 0;
  for (const s of subs) {
    const endpoint = str(s.endpoint);
    try {
      const body = await encrypt(str(s.p256dh), str(s.auth), JSON.stringify({ ...msg, url: msg.url ?? "/" }));
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "43200", urgency: "normal", authorization: `vapid t=${await jwt(v, new URL(endpoint).origin)}, k=${v.publicKey}` },
        body: buf(body),
      });
      if (r.status === 404 || r.status === 410) await env.BLOB.updateRecord("push", str(s.id), { active: false });
      else if (r.ok) sent++;
    } catch { /* try the next device */ }
  }
  return sent;
}

export async function pushRoutes(env: Env, root: Env, path: string, m: string, body: Record<string, unknown>): Promise<Response | null> {
  if (path === "/api/push/key" && m === "GET") return Response.json({ key: (await vapid(root)).publicKey });
  if (path === "/api/push/subscribe" && m === "POST") {
    const endpoint = str(body.endpoint), keys = (body.keys ?? {}) as Record<string, unknown>;
    if (!/^https:\/\//.test(endpoint) || !keys.p256dh || !keys.auth) return Response.json({ error: "Bad subscription." }, { status: 400 });
    await env.BLOB.upsertRecord("push", "endpoint", { endpoint, p256dh: str(keys.p256dh), auth: str(keys.auth), active: true, device: str(body.device).slice(0, 80) });
    await notify(env, root, { title: "ASCEND", body: "Notifications are on. Your plan and check-ins will show up here.", tag: "hello" });
    return Response.json({ ok: true });
  }
  if (path === "/api/push/test" && m === "POST") return Response.json({ sent: await notify(env, root, { title: "ASCEND", body: "Test notification: you're all set.", tag: "test" }) });
  if (path === "/api/push/status" && m === "GET") {
    const n = (await env.BLOB.readTable("push", { where: "active=true", limit: 20 })).records.length;
    return Response.json({ devices: n });
  }
  return null;
}
