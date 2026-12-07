// What's already in his fridge, freezer and pantry: shopping skips it and the planner cooks from it.
import type { Env } from "@blob/app";
import { aisleOf } from "./plan.ts";

type Row = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const json = (data: unknown, status = 200) => Response.json(data, { status });
export type Stock = { id: string; item: string; amount: string; place: string; added: string };
export const PLACES = ["fridge", "freezer", "pantry"];

/** Words that name the thing, singular, without amounts or prep words. */
const words = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z ]/g, " ")
  .split(/\s+/).filter((w) => w.length > 2 && !/^(lb|lbs|oz|cup|cups|tbsp|tsp|can|cans|bag|bags|box|jar|pack|fresh|boneless|skinless|large|small|medium|chopped|diced|minced|sliced|whole|half|frozen|cooked|raw|the|and|for|with|of)$/.test(w))
  .map((w) => w.replace(/(ies)$/, "y").replace(/(oes)$/, "o").replace(/s$/, ""));

/** True when a stock item covers a grocery line ("chicken thighs" covers "boneless skinless chicken thighs"). */
export function covers(stock: string, need: string) {
  const a = words(stock), b = words(need);
  if (!a.length || !b.length) return false;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.every((w) => long.includes(w));
}

export function placeFor(item: string) {
  const aisle = aisleOf(item);
  if (aisle === "Frozen") return "freezer";
  if (aisle === "Meat & seafood" || aisle === "Dairy & eggs" || aisle === "Produce") return "fridge";
  return "pantry";
}

/** "2 lb chicken thighs, rice, 12 eggs" -> items with an amount pulled off the front. */
export function parseList(text: string) {
  return text.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).slice(0, 40).map((x) => {
    const m = x.match(/^((?:\d+[\d./]*|half|a|an|one|two|three)\s*(?:lb|lbs|oz|g|kg|cups?|bags?|cans?|boxes|box|jars?|packs?|dozen|bunch(?:es)?|bottles?|cartons?)?\s+(?:of\s+)?)(.+)$/i);
    return m ? { amount: m[1].trim().replace(/\s+of$/i, ""), item: m[2].trim() } : { amount: "", item: x };
  }).map((x) => ({ ...x, item: x.item.slice(0, 80), amount: x.amount.slice(0, 30) }));
}

export async function readStock(env: Env): Promise<Stock[]> {
  const r = await env.BLOB.readTable("stock", { where: "archived=false", sort: "place,item", limit: 300 });
  return r.records.map((s) => ({ id: str(s.id), item: str(s.item), amount: str(s.amount), place: str(s.place), added: str(s.added) }));
}

export async function addStock(env: Env, items: { item: string; amount: string; place?: string }[], today: string) {
  const have = await readStock(env);
  const fresh = items.filter((x) => x.item && !have.some((h) => covers(h.item, x.item) && words(h.item).length === words(x.item).length));
  if (fresh.length) {
    await env.BLOB.createRecords("stock", fresh.map((x) => ({
      item: x.item, amount: x.amount, place: PLACES.includes(x.place ?? "") ? x.place : placeFor(x.item), added: today, archived: false,
    })));
  }
  return fresh.length;
}

export async function kitchenRoutes(env: Env, path: string, m: string, body: Row): Promise<Response | null> {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Detroit" });
  if (path === "/api/stock" && m === "GET") return json({ stock: await readStock(env) });
  if (path === "/api/stock" && m === "POST") {
    const items = parseList(str(body.text));
    if (!items.length) return json({ error: "Type what you have." }, 400);
    const place = str(body.place);
    const added = await addStock(env, items.map((x) => ({ ...x, place: place || undefined })), today);
    return json({ added }, 201);
  }
  const one = path.match(/^\/api\/stock\/([^/]+)$/);
  if (one && m === "PATCH") {
    const values: Row = {};
    if (typeof body.archived === "boolean") values.archived = body.archived;
    if (PLACES.includes(str(body.place))) values.place = body.place;
    if (typeof body.amount === "string") values.amount = body.amount.slice(0, 30);
    await env.BLOB.updateRecord("stock", one[1], values);
    return json({ ok: true });
  }
  return null;
}
