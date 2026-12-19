import { test, expect } from "vitest";
import { TRANSPORT } from "../data/materials";
import { findMatches, scoreLabel, WEIGHTS } from "./matching"; // adjust if named differently
import { A, B, factory, listing, factorOf, offer, need } from "./testHelpers";

test("scoring: weights sum to 100", () => {
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  expect(total).toBe(100);
});

test("scoring: worked example scores 88 and is labeled Strong match", () => {
  const m = findMatches(offer, [offer, need], [A, B]).matches[0];
  expect(m.score).toBe(88);
  expect(m.label).toBe("Strong match");
});

test("scoring: quantity fit is the smaller quantity over the larger", () => {
  const o = listing({
    id: "o2",
    factoryId: "A",
    side: "offering",
    tonnesPerMonth: 10,
  });
  const n = listing({
    id: "n2",
    factoryId: "B",
    side: "needing",
    tonnesPerMonth: 4,
  });
  const m = findMatches(o, [o, n], [A, B]).matches[0];
  const q = factorOf(m, "quantity");
  expect(q.ratio).toBeCloseTo(0.4, 5);
  expect(q.points).toBeCloseTo(14, 5);
});

test("scoring: distance ratio is 1 minus distance over the cap", () => {
  const m = findMatches(offer, [offer, need], [A, B]).matches[0];
  expect(factorOf(m, "distance").ratio).toBeCloseTo(
    1 - 40 / TRANSPORT.maxKm,
    5,
  );
});

test.each([
  ["clean", "clean", 1.0],
  ["clean", "sorted", 0.8],
  ["clean", "mixed", 0.6],
  ["sorted", "mixed", 0.8],
])(
  "scoring: condition bonus is %s offered vs %s needed gives %s",
  (offered, needed, ratio) => {
    const o = listing({
      id: "o2",
      factoryId: "A",
      side: "offering",
      condition: offered,
    });
    const n = listing({
      id: "n2",
      factoryId: "B",
      side: "needing",
      condition: needed,
    });
    const m = findMatches(o, [o, n], [A, B]).matches[0];
    expect(factorOf(m, "condition").ratio).toBeCloseTo(ratio, 5);
  },
);

test("scoring: best-savings candidate gets a savings ratio of 1 and others get less", () => {
  const near = factory("N", 10);
  const farther = factory("F", 80);
  const n1 = listing({ id: "n2", factoryId: "N", side: "needing" });
  const n2 = listing({ id: "n3", factoryId: "F", side: "needing" });
  const ms = findMatches(offer, [offer, n1, n2], [A, near, farther]).matches;
  const byPartner = (id: string) => ms.find((m) => m.partnerListing.id === id)!;
  expect(factorOf(byPartner("n2"), "savings").ratio).toBeCloseTo(1, 5);
  expect(factorOf(byPartner("n3"), "savings").ratio).toBeLessThan(1);
});

test("scoring: ranks matches from highest to lowest score", () => {
  const near = factory("N", 10);
  const farther = factory("F", 80);
  const n1 = listing({ id: "n2", factoryId: "N", side: "needing" });
  const n2 = listing({ id: "n3", factoryId: "F", side: "needing" });
  const ms = findMatches(offer, [offer, n2, n1], [A, near, farther]).matches;
  const scores = ms.map((m) => m.score);
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
  expect(ms[0].partnerListing.id).toBe("n2");
});

test("scoring: score is a whole number between 0 and 100", () => {
  const m = findMatches(offer, [offer, need], [A, B]).matches[0];
  expect(Number.isInteger(m.score)).toBe(true);
  expect(m.score).toBeGreaterThanOrEqual(0);
  expect(m.score).toBeLessThanOrEqual(100);
});

test.each([
  [100, "Strong match"],
  [85, "Strong match"],
  [84, "Good"],
  [60, "Good"],
  [59, "Possible"],
  [0, "Possible"],
])("scoring: score %s is labeled %s", (score, label) => {
  expect(scoreLabel(score)).toBe(label);
});
