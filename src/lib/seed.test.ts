import { test, expect } from "vitest";
import { MATERIALS, TRANSPORT } from "../data/materials";
import { FACTORIES } from "../data/factories"; // adjust file names if different
import { SEED_LISTINGS } from "../data/listings";
import { SEED_REQUESTS } from "../data/deals";
import { findMatches, noMatchHint } from "./matching";
import { impactSummary } from "./calculations";
import { remainingTonnes } from "./capacity";

const listingById = (id: string) => SEED_LISTINGS.find((l) => l.id === id)!;

const matchesFor = (id: string) =>
  findMatches(listingById(id), SEED_LISTINGS, FACTORIES, SEED_REQUESTS);

test("integrity: factories have 12 unique ids and finite coordinates when loaded", () => {
  expect(FACTORIES).toHaveLength(12);
  expect(new Set(FACTORIES.map((f) => f.id)).size).toBe(12);
  for (const f of FACTORIES) {
    expect(Number.isFinite(f.lat)).toBe(true);
    expect(Number.isFinite(f.lng)).toBe(true);
  }
});

test("integrity: story pair f01 and f02 come first when factories are listed", () => {
  expect(FACTORIES[0].id).toBe("f01");
  expect(FACTORIES[1].id).toBe("f02");
});

test("integrity: listings stay between 15 and 20 with unique ids when loaded", () => {
  expect(SEED_LISTINGS.length).toBeGreaterThanOrEqual(15);
  expect(SEED_LISTINGS.length).toBeLessThanOrEqual(20);
  expect(new Set(SEED_LISTINGS.map((l) => l.id)).size).toBe(
    SEED_LISTINGS.length,
  );
});

test("integrity: every listing references an existing factory and a known material when checked", () => {
  const factoryIds = new Set(FACTORIES.map((f) => f.id));
  for (const l of SEED_LISTINGS) {
    expect(factoryIds.has(l.factoryId)).toBe(true);
    expect(MATERIALS[l.material]).toBeDefined();
    expect(l.tonnesPerMonth).toBeGreaterThan(0);
  }
});

test("integrity: all six materials appear in the listings when loaded", () => {
  const used = new Set(SEED_LISTINGS.map((l) => l.material));
  expect(used.size).toBe(Object.keys(MATERIALS).length);
});

test("integrity: every material has an offering and a needing listing when checked", () => {
  for (const id of Object.keys(MATERIALS)) {
    const ls = SEED_LISTINGS.filter((l) => l.material === id);
    expect(ls.some((l) => l.side === "offering")).toBe(true);
    expect(ls.some((l) => l.side === "needing")).toBe(true);
  }
});

test("deals: each request links an offering to a needing listing of the same material when checked", () => {
  for (const r of SEED_REQUESTS) {
    const o = listingById(r.offerListingId);
    const n = listingById(r.needListingId);
    expect(o).toBeDefined();
    expect(n).toBeDefined();
    expect(o.side).toBe("offering");
    expect(n.side).toBe("needing");
    expect(o.material).toBe(n.material);
  }
});

test("deals: committed tonnes stay within both listings' quantity when checked", () => {
  for (const r of SEED_REQUESTS) {
    const t = r.tonnes ?? 0;
    expect(t).toBeLessThanOrEqual(listingById(r.offerListingId).tonnesPerMonth);
    expect(t).toBeLessThanOrEqual(listingById(r.needListingId).tonnesPerMonth);
  }
});

test("deals: fully used offering listings are filled when seeded", () => {
  for (const id of ["l08", "l10", "l12"]) {
    expect(listingById(id).status).toBe("filled");
  }
});

test("deals: partly used needing listings keep leftover capacity (l09 2 t, l11 1 t, l13 3 t) when seeded", () => {
  expect(remainingTonnes(listingById("l09"), SEED_REQUESTS)).toBe(2);
  expect(remainingTonnes(listingById("l11"), SEED_REQUESTS)).toBe(1);
  expect(remainingTonnes(listingById("l13"), SEED_REQUESTS)).toBe(3);
});

test("deals: wood story listings l01 and l02 stay free when the live demo starts", () => {
  const involved = SEED_REQUESTS.flatMap((r) => [
    r.offerListingId,
    r.needListingId,
  ]);
  expect(involved).not.toContain("l01");
  expect(involved).not.toContain("l02");
});

test("scenario: l01 returns l02 as a Strong top match when searching Kayu Mandiri's wood", () => {
  const top = matchesFor("l01").matches[0];
  expect(top.partnerListing.id).toBe("l02");
  expect(top.label).toBe("Strong match");
});

test("scenario: l02 returns l01 as its top match when searching from the buyer's side", () => {
  expect(matchesFor("l02").matches[0].partnerListing.id).toBe("l01");
});

test("scenario: l01 ranks l02, l03, l04 best first with at least two Strong when matched", () => {
  const { matches } = matchesFor("l01");
  expect(matches.map((m) => m.partnerListing.id)).toEqual([
    "l02",
    "l03",
    "l04",
  ]);
  expect(
    matches.filter((m) => m.label === "Strong match").length,
  ).toBeGreaterThanOrEqual(2);
});

test("scenario: l01 excludes l05 for condition when matched", () => {
  const { excluded } = matchesFor("l01");
  expect(excluded).toHaveLength(1);
  expect(excluded[0].listing.id).toBe("l05");
  expect(excluded[0].reason).toBe("condition");
});

test("scenario: l06 returns one Possible match (l07) scoring below 60 when matched", () => {
  const { matches } = matchesFor("l06");
  expect(matches).toHaveLength(1);
  expect(matches[0].partnerListing.id).toBe("l07");
  expect(matches[0].label).toBe("Possible");
  expect(matches[0].score).toBeLessThan(60);
});

test("scenario: l14 returns no matches and a distance hint when its partner is beyond the cap", () => {
  const r = matchesFor("l14");
  expect(r.matches).toHaveLength(0);
  expect(r.excluded).toHaveLength(1);
  expect(r.excluded[0].reason).toBe("distance");
  expect(r.excluded[0].distanceKm).toBeGreaterThan(TRANSPORT.maxKm);
  expect(noMatchHint(r)).toContain(`beyond ${TRANSPORT.maxKm} km`);
});

test("scenario: l05 returns no matches and a condition hint when matched", () => {
  const r = matchesFor("l05");
  expect(r.matches).toHaveLength(0);
  expect(noMatchHint(r)).toContain("better condition");
});

const summary = impactSummary(SEED_REQUESTS, SEED_LISTINGS, FACTORIES);

test("impact: all three pre-accepted deals are counted when the seed is summarized", () => {
  expect(summary.deals).toHaveLength(3);
});

test("impact: monthly tonnes, Rp and CO2 are all positive when the seed is summarized", () => {
  expect(summary.monthly.tonnes).toBeGreaterThan(0);
  expect(summary.monthly.rpSaved).toBeGreaterThan(0);
  expect(summary.monthly.co2Kg).toBeGreaterThan(0);
});

test("impact: the by-material chart covers metal, textile and paper when the seed is summarized", () => {
  expect(summary.byMaterial.map((m) => m.material).sort()).toEqual([
    "metal",
    "paper",
    "textile",
  ]);
});

// Anchors for the current seed + materials.ts values. Update if either changes.
test("impact: monthly totals match the hand calculation when the seed is summarized", () => {
  expect(summary.monthly.tonnes).toBeCloseTo(18, 5); // 8 + 3 + 7
  expect(summary.monthly.rpSaved).toBeCloseTo(172_125_073, -3); // within Rp 500
  expect(summary.monthly.co2Kg).toBeCloseTo(31_070.84, 1);
  expect(summary.monthly.platformFee).toBeCloseTo(3_800_000, 0);
});

test("impact: annual figures match the hand calculation when the seed is summarized", () => {
  expect(summary.annual.tonnes).toBeCloseTo(216, 5);
  expect(summary.annual.co2Kg).toBeCloseTo(372_850.03, 1);
  expect(summary.carsEquivalent).toBeCloseTo(155.35, 1);
});
