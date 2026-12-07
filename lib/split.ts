// The maths behind Split It. This file has no UI and no web code,
// just plain functions, so it can be used by the API route and tested on its own.
//
// Money is worked out in cents (whole numbers) so we never get
// floating-point weirdness like R33.333333.

export type Person = { id: string; name: string };

export type Item = {
  id: string;
  name: string;
  price: number; // in rand, e.g. 89.5
  sharedBy: string[]; // ids of the people who had this item
};

export type SplitRequest = {
  people: Person[];
  items: Item[];
  tipPercent: number; // e.g. 10 for 10%
};

export type PersonShare = {
  id: string;
  name: string;
  items: { name: string; share: number }[];
  subtotal: number;
  tip: number;
  total: number;
};

export type SplitResult = {
  shares: PersonShare[];
  subtotal: number;
  tip: number;
  total: number;
};

const toCents = (rand: number) => Math.round(rand * 100);
const toRand = (cents: number) => cents / 100;

// Splits a whole number of cents into `parts` pieces that add up exactly.
// e.g. 100 cents between 3 people -> [34, 33, 33]
function splitEvenly(cents: number, parts: number): number[] {
  const base = Math.floor(cents / parts);
  const leftover = cents - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < leftover ? 1 : 0));
}

// Splits `cents` in proportion to `weights`, still adding up exactly.
function splitByWeight(cents: number, weights: number[]): number[] {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  if (totalWeight === 0) return weights.map(() => 0);

  const exact = weights.map((w) => (cents * w) / totalWeight);
  const result = exact.map(Math.floor);
  let leftover = cents - result.reduce((a, b) => a + b, 0);

  // Give the spare cents to whoever lost the most in rounding down
  const order = exact
    .map((value, i) => ({ i, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder);
  for (const { i } of order) {
    if (leftover === 0) break;
    result[i] += 1;
    leftover -= 1;
  }
  return result;
}

// Returns an error message, or null if the request is fine.
export function validateSplit(req: SplitRequest): string | null {
  if (!req || !Array.isArray(req.people) || !Array.isArray(req.items)) {
    return "Send people and items.";
  }
  if (req.people.length === 0) return "Add at least one person.";
  if (req.items.length === 0) return "Add at least one item.";

  const ids = new Set(req.people.map((p) => p.id));
  for (const item of req.items) {
    if (!item.name?.trim()) return "Every item needs a name.";
    if (typeof item.price !== "number" || !(item.price > 0)) {
      return `"${item.name}" needs a price above R0.`;
    }
    if (!item.sharedBy?.length) return `Pick who had "${item.name}".`;
    if (item.sharedBy.some((id) => !ids.has(id))) {
      return `"${item.name}" lists someone who isn't in the group.`;
    }
  }

  const tip = req.tipPercent;
  if (typeof tip !== "number" || tip < 0 || tip > 100) {
    return "Tip must be between 0% and 100%.";
  }
  return null;
}

export function calculateSplit(req: SplitRequest): SplitResult {
  // Start everyone on zero
  const subtotals = new Map<string, number>();
  const breakdown = new Map<string, { name: string; share: number }[]>();
  for (const person of req.people) {
    subtotals.set(person.id, 0);
    breakdown.set(person.id, []);
  }

  // Share each item between the people who had it
  for (const item of req.items) {
    const pieces = splitEvenly(toCents(item.price), item.sharedBy.length);
    item.sharedBy.forEach((personId, i) => {
      subtotals.set(personId, (subtotals.get(personId) ?? 0) + pieces[i]);
      const label = item.sharedBy.length > 1 ? `${item.name} (shared ${item.sharedBy.length} ways)` : item.name;
      breakdown.get(personId)?.push({ name: label, share: toRand(pieces[i]) });
    });
  }

  // The tip is shared in proportion to what each person spent
  const subtotalCents = req.people.map((p) => subtotals.get(p.id) ?? 0);
  const billCents = subtotalCents.reduce((a, b) => a + b, 0);
  const tipCents = Math.round((billCents * req.tipPercent) / 100);
  const tipShares = splitByWeight(tipCents, subtotalCents);

  const shares = req.people.map((person, i) => ({
    id: person.id,
    name: person.name,
    items: breakdown.get(person.id) ?? [],
    subtotal: toRand(subtotalCents[i]),
    tip: toRand(tipShares[i]),
    total: toRand(subtotalCents[i] + tipShares[i]),
  }));

  return {
    shares,
    subtotal: toRand(billCents),
    tip: toRand(tipCents),
    total: toRand(billCents + tipCents),
  };
}
