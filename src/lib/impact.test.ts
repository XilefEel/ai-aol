import { test, expect } from "vitest";
import { MONTHS_PER_YEAR, CO2_PER_CAR_YEAR_KG } from "../data/materials";
import { impactSummary } from "./calculations";
import { A, B, factory, listing, request, offer, need } from "./testHelpers";

const factories = [A, B];
const listings = [offer, need];
const accepted = request({
  offerListingId: "o1",
  needListingId: "n1",
  tonnes: 6,
});

test("impact: totals are all zero with no requests", () => {
  const s = impactSummary([], listings, factories);
  expect(s.monthly).toEqual({
    tonnes: 0,
    rpSaved: 0,
    co2Kg: 0,
    platformFee: 0,
  });
  expect(s.byMaterial).toEqual([]);
});

test("impact: ignores pending and declined requests", () => {
  const pending = request({
    offerListingId: "o1",
    needListingId: "n1",
    tonnes: 6,
    status: "pending",
  });
  const declined = request({
    offerListingId: "o1",
    needListingId: "n1",
    tonnes: 6,
    status: "declined",
  });
  const s = impactSummary([pending, declined], listings, factories);
  expect(s.deals).toHaveLength(0);
  expect(s.monthly.tonnes).toBe(0);
});

test("impact: counts an accepted request with the right monthly tonnes, Rp, CO2 and fee", () => {
  const s = impactSummary([accepted], listings, factories);
  expect(s.deals).toHaveLength(1);
  expect(s.monthly.tonnes).toBeCloseTo(6, 5);
  expect(s.monthly.rpSaved).toBeCloseTo(13_116_000, 0);
  expect(s.monthly.co2Kg).toBeCloseTo(3_816, 3);
  expect(s.monthly.platformFee).toBeCloseTo(264_000, 0);
});

test("impact: uses committed tonnes when set, otherwise the smaller listing quantity", () => {
  const partial = request({
    offerListingId: "o1",
    needListingId: "n1",
    tonnes: 2,
  });
  expect(
    impactSummary([partial], listings, factories).monthly.tonnes,
  ).toBeCloseTo(2, 5);

  const bigOffer = listing({
    id: "o5",
    factoryId: "A",
    side: "offering",
    tonnesPerMonth: 6,
  });
  const smallNeed = listing({
    id: "n5",
    factoryId: "B",
    side: "needing",
    tonnesPerMonth: 4,
  });
  const noTonnes = request({ offerListingId: "o5", needListingId: "n5" });
  const s = impactSummary([noTonnes], [bigOffer, smallNeed], factories);
  expect(s.monthly.tonnes).toBeCloseTo(4, 5);
});

test("impact: annual figures are monthly figures times 12", () => {
  const s = impactSummary([accepted], listings, factories);
  expect(s.annual.tonnes).toBeCloseTo(s.monthly.tonnes * MONTHS_PER_YEAR, 5);
  expect(s.annual.rpSaved).toBeCloseTo(s.monthly.rpSaved * MONTHS_PER_YEAR, 0);
  expect(s.annual.co2Kg).toBeCloseTo(s.monthly.co2Kg * MONTHS_PER_YEAR, 3);
});

test("impact: by-material totals add up to the annual totals and omit unused materials", () => {
  const C = factory("C", 0);
  const D = factory("D", 20);
  const plasticOffer = listing({
    id: "o6",
    factoryId: "C",
    side: "offering",
    material: "plastic",
    tonnesPerMonth: 2,
  });
  const plasticNeed = listing({
    id: "n6",
    factoryId: "D",
    side: "needing",
    material: "plastic",
    tonnesPerMonth: 2,
  });
  const plasticDeal = request({
    offerListingId: "o6",
    needListingId: "n6",
    tonnes: 2,
  });

  const s = impactSummary(
    [accepted, plasticDeal],
    [offer, need, plasticOffer, plasticNeed],
    [A, B, C, D],
  );
  expect(s.byMaterial.map((m) => m.material).sort()).toEqual([
    "plastic",
    "wood",
  ]);
  const tonnes = s.byMaterial.reduce((a, m) => a + m.tonnes, 0);
  const rp = s.byMaterial.reduce((a, m) => a + m.rpSaved, 0);
  expect(tonnes).toBeCloseTo(s.annual.tonnes, 5);
  expect(rp).toBeCloseTo(s.annual.rpSaved, 0);
});

test("impact: cars equivalent is annual CO2 divided by kg per car", () => {
  const s = impactSummary([accepted], listings, factories);
  expect(s.carsEquivalent).toBeCloseTo(s.annual.co2Kg / CO2_PER_CAR_YEAR_KG, 8);
});

test("impact: skips deals with a missing listing or factory without crashing", () => {
  const orphan = request({
    offerListingId: "missing",
    needListingId: "n1",
    tonnes: 6,
  });
  expect(impactSummary([orphan], listings, factories).deals).toHaveLength(0);

  const noFactory = impactSummary([accepted], listings, [A]);
  expect(noFactory.deals).toHaveLength(0);
});
