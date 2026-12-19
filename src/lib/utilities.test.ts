import { test, expect } from "vitest";
import type { MatchResult } from "../types";
import { TRANSPORT } from "../data/materials";
import { findMatches, noMatchHint } from "./matching"; // adjust if named differently
import { remainingTonnes, commitTonnes } from "./capacity";
import { distanceKm } from "./distance";
import { A, B, listing, request, offer, need } from "./testHelpers";

const result = (reasons: ("distance" | "condition")[]) =>
  ({
    matches: [],
    excluded: reasons.map((reason) => ({ reason })),
  }) as unknown as MatchResult;

test("hint: returns an empty string when matches exist", () => {
  const withMatch = findMatches(offer, [offer, need], [A, B]);
  expect(noMatchHint(withMatch)).toBe("");
});

test("hint: says nobody has posted the opposite side when there are no candidates", () => {
  expect(noMatchHint(result([]))).toContain("No factory has posted");
});

test("hint: mentions the distance limit when only distance removed candidates", () => {
  const hint = noMatchHint(result(["distance"]));
  expect(hint).toContain(`beyond ${TRANSPORT.maxKm} km`);
  expect(hint).toContain("closer to you");
});

test("hint: suggests better sorting when only condition removed candidates", () => {
  const hint = noMatchHint(result(["condition"]));
  expect(hint).toContain("better condition");
  expect(hint).toContain("sorting");
});

test("hint: combines both reasons with the generic tip", () => {
  const hint = noMatchHint(result(["distance", "condition"]));
  expect(hint).toContain("beyond");
  expect(hint).toContain("better condition");
  expect(hint).toContain("Try better sorting");
});

const l = listing({ id: "x1", factoryId: "A", tonnesPerMonth: 10 });

test("capacity: remaining tonnes equals the full quantity with no requests", () => {
  expect(remainingTonnes(l, [])).toBe(10);
});

test("capacity: remaining tonnes subtracts accepted deals only", () => {
  const acc = request({
    offerListingId: "x1",
    needListingId: "y1",
    tonnes: 4,
  });
  const pen = request({
    offerListingId: "x1",
    needListingId: "y2",
    tonnes: 3,
    status: "pending",
  });
  expect(remainingTonnes(l, [acc, pen])).toBe(6);
});

test("capacity: remaining tonnes never goes below zero", () => {
  const over = request({
    offerListingId: "x1",
    needListingId: "y1",
    tonnes: 15,
  });
  expect(remainingTonnes(l, [over])).toBe(0);
});

test("capacity: commit tonnes is the smaller of what each side has left", () => {
  const o = listing({ id: "x2", factoryId: "A", tonnesPerMonth: 10 });
  const n = listing({
    id: "y3",
    factoryId: "B",
    side: "needing",
    tonnesPerMonth: 4,
  });
  expect(commitTonnes(o, n, [])).toBe(4);
});

test("distance: same point is zero km", () => {
  expect(distanceKm({ lat: -6.2, lng: 106.8 }, { lat: -6.2, lng: 106.8 })).toBe(
    0,
  );
});

test("distance: is symmetric", () => {
  const p = { lat: -6.2, lng: 106.8 };
  const q = { lat: -6.9, lng: 107.6 };
  expect(distanceKm(p, q)).toBeCloseTo(distanceKm(q, p), 8);
});

test("distance: applies the road factor to straight-line distance", () => {
  expect(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(
    138.99,
    1,
  );
});
