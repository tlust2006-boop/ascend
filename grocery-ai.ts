// Turns the raw ingredient sum into the list he actually shops from: no garnishes, nothing fiddly to
// prep, one of each kind of thing, and nothing his kitchen already covers (even by a swap).
import type { Env } from "@blob/app";
import { about } from "./ai.ts";
import { AISLE_ORDER } from "./plan.ts";

export type Tidy = { total: number; buy: { aisle: string; item: string; amount: string; note: string; price: number }[]; have: { item: string; using: string }[] };

export async function tidyGrocery(env: Env, s: Record<string, string>, raw: { item: string; amount: string; aisle: string }[], stock: string[], dishes: string[]): Promise<Tidy> {
  const system = `${about(s)}

Shopping at: ${s.store || "a regular grocery store"}. Weekly budget: $${s.grocery_budget || "120-160"}. Stay inside it: price every line at that store (its own brand first, e.g. 365 at Whole Foods, Kirkland at Costco), choose the cheaper equivalent when it doesn't hurt the meal (chicken thighs or breast family packs, frozen veg and fruit, dry rice over pouches, store-brand spices), and if the total would still run over, drop the least important extras and say so in a NOTE line.

You turn a raw grocery list (every recipe ingredient summed) into the short list a busy 20-year-old student actually buys for one week of bulking. Rules:
1. DROP garnishes and nice-to-haves that only make a dish marginally better: fresh herbs (parsley, cilantro, basil, mint, dill, scallions as garnish), specialty variants (shallots, black garlic, smoked salts, fancy finishing oils), lemon zest, sesame seeds for topping, microgreens. Keep anything that is a real component or the main flavor of a dish (a sauce, salsa, chili crisp, cheese, a spice blend that IS the flavor).
2. NO HARD PREP: he can't peel garlic or ginger and won't mince or zest. Garlic in any form -> "jarred minced garlic" (or garlic powder if it's only a little). Fresh ginger -> "ginger paste (tube)". Whole onions he has already are fine; prefer frozen diced onion or pre-chopped veg when he has none. Lemons/limes for juice -> bottled juice unless only one is needed.
3. CONSOLIDATE: one product per kind. Several yogurts -> one tub of plain 2% Greek yogurt (best for his program: high protein) with the total amount. Several cheeses that play the same role -> one. Several rices -> one. Several oils -> olive oil only. Sum amounts and round UP to what a store sells (a 32 oz tub, a 1 lb bag, a dozen eggs, a bottle).
4. HIS KITCHEN covers anything it has, including by a reasonable swap (basmati covers jasmine rice; any pasta shape covers another; any potato covers another potato; ground beef covers ground turkey only if the dish works either way). Put those under HAVE, not BUY. Only BUY the extra amount if the kitchen clearly has too little.
5. Pantry basics he can be assumed to have: salt, black pepper, olive oil or cooking spray, water. Skip them. Other spices and sauces: buy, but one jar each, consolidated.
7. His kitchen holds ONLY the items listed; never assume he has anything else (no partial amounts he did not list).
8. Notes at most 6 words, and only when useful (what it replaces or covers). No note on obvious lines.
6. AMOUNTS ARE PLAIN QUANTITIES, never packs or containers: a weight ("3 lb", "8 oz"), a count ("12", "6 bagels"), or a volume ("half gallon", "32 oz"), rounded up to what the store sells. Item names are the plain food ("Boneless skinless chicken breast"), never "family pack", "value pack", "tub", "bag" or "bunch" in the name or amount. Keep it short: usually 10-20 lines.

Answer ONLY lines, nothing else:
BUY | <aisle, one of: ${AISLE_ORDER.join(", ")}> | <item> | <quantity, e.g. 3 lb or 12> | <short note, optional: what it replaces, e.g. "covers jasmine + basmati"> | <estimated price in dollars, number only>
TOTAL | <estimated total in dollars, number only>
HAVE | <item the recipes call for> | <what in his kitchen covers it>`;
  const prompt = `This week's dishes: ${dishes.join("; ") || "none"}
His kitchen: ${stock.join("; ") || "empty"}

Raw list:
${raw.map((r) => `- ${r.item} | ${r.amount} | ${r.aisle}`).join("\n")}`;
  let last = "";
  for (const model of ["claude-sonnet-5-5", "claude-haiku-5-5"]) {
    try {
      const { text } = await env.AI.complete({ model, system, messages: [{ role: "user", content: prompt }], maxOutputTokens: 4000 });
      const out: Tidy = { total: 0, buy: [], have: [] };
      for (const line of (text ?? "").split("\n")) {
        const p = line.split("|").map((x) => x.trim());
        if (p[0] === "BUY" && p[2]) out.buy.push({ aisle: AISLE_ORDER.includes(p[1]) ? p[1] : "Other", item: p[2].slice(0, 80), amount: (p[3] ?? "").slice(0, 30), note: (p[4] ?? "").slice(0, 80), price: Number(String(p[5] ?? "").replace(/[^0-9.]/g, "")) || 0 });
        if (p[0] === "TOTAL") out.total = Number(String(p[1] ?? "").replace(/[^0-9.]/g, "")) || 0;
        if (p[0] === "HAVE" && p[1]) out.have.push({ item: p[1].slice(0, 80), using: (p[2] ?? "").slice(0, 80) });
      }
      if (!out.total) out.total = Math.round(out.buy.reduce((a, b) => a + b.price, 0));
      if (out.buy.length || out.have.length) return out;
      last = `${model}: empty`;
    } catch (e) { last = e instanceof Error ? e.message : String(e); }
  }
  throw new Error(`Couldn't simplify the list (${last}).`);
}
