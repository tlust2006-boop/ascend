// ASCEND's own accounts, for people who open the shared link without Blob: email + password
// (PBKDF2, salted), and a signed, HttpOnly session cookie. Blob users are signed in already.
import type { Env } from "@blob/app";

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers });
const COOKIE = "ascend_session";
const DAYS = 60;
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function secret(env: Env) {
  const r = (await env.BLOB.readTable("settings", { where: "uid=app,key=auth_key", limit: 1 })).records[0];
  if (r) return str(r.value);
  const key = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  await env.BLOB.createRecords("settings", { uid: "app", key: "auth_key", value: key });
  return key;
}
async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
async function hashPassword(password: string, salt: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100_000 }, k, 256));
}
// The send-only Resend key lives with the app's own settings (never shown in the app or to visitors).
async function resendKey(root: Env) {
  const r = (await root.BLOB.readTable("settings", { where: "uid=app,key=resend_key", limit: 1 })).records[0];
  return r ? str(r.value) : String(root.SECRETS.RESEND_API_KEY);
}
const sha = async (t: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
const same = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

async function cookieFor(env: Env, uid: string) {
  const exp = Date.now() + DAYS * 86400000;
  const sig = await hmac(await secret(env), `${uid}.${exp}`);
  return `${COOKIE}=${uid}.${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`;
}

/** The ASCEND account signed in by cookie, if any: its uid ("a-<record id>") and name. */
export async function accountFrom(request: Request, root: Env): Promise<{ uid: string; name: string } | null> {
  const c = (request.headers.get("cookie") ?? "").split(/;\s*/).find((x) => x.startsWith(`${COOKIE}=`));
  if (!c) return null;
  const [uid, exp, sig] = c.slice(COOKIE.length + 1).split(".");
  if (!uid || !exp || !sig || Number(exp) < Date.now() || !/^a-r_[0-9a-f]+$/.test(uid)) return null;
  if (!same(sig, await hmac(await secret(root), `${uid}.${exp}`))) return null;
  const acct = (await root.BLOB.readTable("accounts", { where: `id=${uid.slice(2)}`, limit: 1 })).records[0];
  return acct && str(acct.hash) ? { uid, name: str(acct.name) } : null;
}

export async function authRoutes(request: Request, root: Env, path: string, m: string): Promise<Response | null> {
  if (!path.startsWith("/api/auth/")) return null;
  const body = (m === "POST" ? await request.json().catch(() => ({})) : {}) as Record<string, unknown>;
  const email = str(body.email).trim().toLowerCase().slice(0, 200), password = str(body.password), name = str(body.name).trim().slice(0, 60);
  if (path === "/api/auth/signup" && m === "POST") {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Enter a real email." }, 400);
    if (password.length < 8) return json({ error: "Use at least 8 characters for your password." }, 400);
    if (!name) return json({ error: "What's your name?" }, 400);
    const taken = (await root.BLOB.readTable("accounts", { where: `email=${email.replace(/,/g, "")}`, limit: 1 })).records[0];
    if (taken) return json({ error: "That email already has an account. Log in instead." }, 409);
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
    const { ids } = await root.BLOB.createRecords("accounts", { uid: "app", email, name, salt, hash: await hashPassword(password, salt) });
    const uid = `a-${ids[0]}`;
    await root.BLOB.createRecords("settings", { uid, key: "name", value: name });
    return json({ ok: true }, 201, { "set-cookie": await cookieFor(root, uid) });
  }
  if (path === "/api/auth/login" && m === "POST") {
    const acct = (await root.BLOB.readTable("accounts", { where: `email=${email.replace(/,/g, "")}`, limit: 1 })).records[0];
    if (!acct || !same(await hashPassword(password, str(acct.salt)), str(acct.hash))) return json({ error: "That email and password don't match." }, 401);
    return json({ ok: true }, 200, { "set-cookie": await cookieFor(root, `a-${str(acct.id)}`) });
  }
  // Forgot password: a one-hour link by email (Resend). Always answers the same, so it never
  // reveals whether an email has an account.
  if (path === "/api/auth/forgot" && m === "POST") {
    const acct = (await root.BLOB.readTable("accounts", { where: `email=${email.replace(/,/g, "")}`, limit: 1 })).records[0];
    if (acct && str(acct.hash)) {
      const token = hex(crypto.getRandomValues(new Uint8Array(24)).buffer);
      await root.BLOB.updateRecord("accounts", str(acct.id), { reset_hash: await sha(token), reset_exp: String(Date.now() + 3600_000) });
      const link = `${new URL(request.url).origin}/?reset=${token}&email=${encodeURIComponent(email)}`;
      const sentErr = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${await resendKey(root)}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "ASCEND <onboarding@resend.dev>", to: [email], subject: "Reset your ASCEND password",
          html: `<p>Hi ${str(acct.name) || "there"},</p><p>Tap to choose a new ASCEND password. The link works for one hour.</p><p><a href="${link}">Reset my password</a></p><p>If you didn't ask for this, ignore this email.</p>`,
        }),
      }).then(async (r) => r.ok ? "" : `${r.status} ${(await r.text()).slice(0, 300)}`).catch((e) => String(e));
      // Kept for the owner to see why an email didn't go out.
      await root.BLOB.upsertRecord("settings", "key", { uid: "app", key: "last_email_error", value: sentErr || "ok" }).catch(() => null);
    }
    return json({ ok: true });
  }
  if (path === "/api/auth/reset" && m === "POST") {
    const token = str(body.token);
    const acct = (await root.BLOB.readTable("accounts", { where: `email=${email.replace(/,/g, "")}`, limit: 1 })).records[0];
    if (!acct || !token || Number(acct.reset_exp) < Date.now() || !same(await sha(token), str(acct.reset_hash))) return json({ error: "That reset link has expired. Ask for a new one." }, 400);
    if (password.length < 8) return json({ error: "Use at least 8 characters for your password." }, 400);
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
    await root.BLOB.updateRecord("accounts", str(acct.id), { salt, hash: await hashPassword(password, salt), reset_hash: "", reset_exp: "" });
    return json({ ok: true }, 200, { "set-cookie": await cookieFor(root, `a-${str(acct.id)}`) });
  }
  if (path === "/api/auth/logout" && m === "POST") {
    return json({ ok: true }, 200, { "set-cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
  }
  return null;
}

/** Deleting an account: every record of theirs is detached from them (marked deleted, then purged),
 *  their sign-in is erased, and the cookie cleared. Blob users lose their data the same way. */
export async function deleteAccount(root: Env, uid: string, tables: string[]) {
  const gone = `deleted-${Date.now()}`;
  for (const t of tables) {
    if (t === "recipes") continue;
    for (let pass = 0; pass < 40; pass++) {
      const r = await root.BLOB.query(`SELECT id::text FROM ${t} WHERE uid = $1 LIMIT 500`, [uid]);
      if (!r.rows.length) break;
      await root.BLOB.updateRecords(t, r.rows.map(([id]) => ({ id: String(id), values: { uid: gone } })));
    }
  }
  const own = await root.BLOB.query(`SELECT id::text FROM recipes WHERE uid = $1 LIMIT 500`, [uid]);
  if (own.rows.length) await root.BLOB.updateRecords("recipes", own.rows.map(([id]) => ({ id: String(id), values: { uid: gone, archived: true } })));
  if (uid.startsWith("a-")) await root.BLOB.updateRecord("accounts", uid.slice(2), { email: "", name: "", hash: "", salt: "", reset_hash: "", reset_exp: "" });
  return json({ ok: true }, 200, { "set-cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
}
