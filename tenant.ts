// One person's view of the app's tables. Every table carries a `user` field; this wraps env.BLOB so
// the rest of the code reads and writes only the signed-in person's records without knowing it.
// Recipes are the exception: the chef library (user "shared") is everyone's, plus their own.
import type { Env } from "@blob/app";

type B = Env["BLOB"];
type Row = Record<string, unknown>;
type ReadOpts = { where?: string; sort?: string; cols?: string; limit?: number; offset?: number; q?: string };

export const SHARED = "shared";
export const TABLE_NAMES = ["program", "lifts", "sessions", "sets", "meals", "foods", "sleep", "weights", "settings", "recipes", "weeks",
  "plan_meals", "grocery", "chat", "insights", "supplements", "supp_log", "progress", "calendar", "stock", "push"];

const safe = (uid: string) => { if (!/^[A-Za-z0-9_-]{1,80}$/.test(uid)) throw new Error("Bad user."); return uid; };

/** Scopes raw SQL: each FROM/JOIN of an app table reads only this person's rows (and shared recipes). */
export function scopeSql(sql: string, values: unknown[], uid: string) {
  const n = values.length + 1;
  const KW = /^(where|left|right|inner|outer|full|cross|join|on|order|group|limit|having|union|using|natural|lateral)$/i;
  const out = sql.replace(new RegExp(`\\b(FROM|JOIN)\\s+(${TABLE_NAMES.join("|")})\\b(\\s+(?:AS\\s+)?([a-z_][a-z0-9_]*))?`, "gi"),
    (_all, kw: string, table: string, aliasPart: string | undefined, alias: string | undefined) => {
      const cond = table.toLowerCase() === "recipes" ? `"uid" IN ($${n}, '${SHARED}')` : `"uid" = $${n}`;
      const keepAlias = alias && !KW.test(alias) ? alias : "";
      const rest = aliasPart && !keepAlias ? aliasPart : "";
      return `${kw} (SELECT * FROM ${table} WHERE ${cond}) ${keepAlias || table}${rest}`;
    });
  return { sql: out, values: [...values, uid] };
}

export function scoped(base: B, user: string): B {
  const uid = safe(user);
  const where = (table: string, w?: string) => {
    if (table === "accounts") throw new Error("Not available.");
    const mine = table === "recipes" ? `any(uid=${uid},uid=${SHARED})` : `uid=${uid}`;
    return w ? `${mine},${w}` : mine;
  };
  const own = async (table: string, ids: string[]) => {
    if (!ids.length) return;
    const s = scopeSql(`SELECT count(*)::int FROM ${table} WHERE id IN (SELECT jsonb_array_elements_text($1::jsonb))`, [JSON.stringify(ids)], uid);
    const r = await base.query(s.sql, s.values as (string | number | boolean | null)[]);
    if (Number(r.rows[0]?.[0]) !== new Set(ids).size) throw new Error("Not yours.");
  };
  const tag = (table: string, r: Row) => ({ ...r, uid: table === "recipes" && r.uid === SHARED ? SHARED : uid });
  const proxy: Partial<B> = {
    readTable: ((table: string, o: ReadOpts = {}) => base.readTable(table, { ...o, where: where(table, o.where) })) as B["readTable"],
    readTables: ((reads: (ReadOpts & { table: string })[]) => base.readTables(reads.map((r) => ({ ...r, where: where(r.table, r.where) })))) as B["readTables"],
    createRecords: ((table: string, recs: Row | Row[]) => base.createRecords(table, Array.isArray(recs) ? recs.map((r) => tag(table, r)) : tag(table, recs))) as B["createRecords"],
    query: ((sql: string, values: (string | number | boolean | null)[] = []) => {
      const s = scopeSql(sql, values, uid);
      return base.query(s.sql, s.values as (string | number | boolean | null)[]);
    }) as B["query"],
    // Changes only touch this person's own records (or the shared recipe library).
    updateRecord: (async (table: string, id: string, values: Row, opts?: { ifVersion?: number }) => {
      await own(table, [id]);
      return base.updateRecord(table, id, values, opts);
    }) as B["updateRecord"],
    updateRecords: (async (table: string, recs: { id: string; values: Row; ifVersion?: number }[]) => {
      await own(table, recs.map((r) => r.id));
      return base.updateRecords(table, recs);
    }) as B["updateRecords"],
    // Upsert by a field means "by that field among this person's records".
    upsertRecord: (async (table: string, key: string, values: Row) => {
      const v = String(values[key] ?? "");
      const hit = (await base.readTable(table, { where: `${where(table)},${key}=${v.replace(/,/g, "\\,")}`, limit: 1 })).records[0];
      if (hit) return base.updateRecord(table, String(hit.id), values);
      return base.createRecords(table, tag(table, values));
    }) as unknown as B["upsertRecord"],
  };
  return new Proxy(base, { get: (t, p) => (p in proxy ? (proxy as Record<string | symbol, unknown>)[p] : (t as unknown as Record<string | symbol, unknown>)[p]) }) as B;
}

/** The same env, seen as one person. */
export const asUser = (env: Env, uid: string): Env => ({ ...env, BLOB: scoped(env.BLOB, uid) }) as Env;
