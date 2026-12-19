import { test, expect } from "vitest";
import type { Factory, Listing } from "../types";
import { TRANSPORT } from "../data/materials";
import { findMatches, conditionOk } from "./matching"; // adjust if named differently
import { A, B, factory, listing, request, offer, need } from "./testHelpers";

const run = (src: Listing, others: Listing[], fs: Factory[]) =>
  findMatches(src, [src, ...others], fs);

test("filters: skips candidates on the same side as the source listing", () => {
  const other = listing({ id: "o2", factoryId: "B", side: "offering" });
  const r = run(offer, [other], [A, B]);
  expect(r.matches).toHaveLength(0);
  expect(r.excluded).toHaveLength(0);
});

test("filters: skips candidates from the same factory", () => {
  const own = listing({ id: "n2", factoryId: "A", side: "needing" });
  const r = run(offer, [own], [A]);
  expect(r.matches).toHaveLength(0);
});

test("filters: skips candidates with a different material", () => {
  const other = listing({
    id: "n2",
    factoryId: "B",
    side: "needing",
    material: "plastic",
  });
  expect(run(offer, [other], [A, B]).matches).toHaveLength(0);
});

test("filters: skips a closed listing", () => {
  const closed = listing({
    id: "n2",
    factoryId: "B",
    side: "needing",
    status: "closed",
  });
  expect(run(offer, [closed], [A, B]).matches).toHaveLength(0);
});

test("filters: skips a listing with no tonnes remaining after accepted deals", () => {
  const used = request({
    offerListingId: "o9",
    needListingId: "n1",
    tonnes: 6,
  });
  const r = findMatches(offer, [offer, need], [A, B], [used]);
  expect(r.matches).toHaveLength(0);
});

test("filters: includes a partner just inside the distance cap", () => {
  const near = factory("N", TRANSPORT.maxKm - 0.1);
  const r = run(
    offer,
    [listing({ id: "n2", factoryId: "N", side: "needing" })],
    [A, near],
  );
  expect(r.matches).toHaveLength(1);
});

test("filters: excludes a partner just beyond the distance cap with reason 'distance'", () => {
  const far = factory("F", TRANSPORT.maxKm + 0.1);
  const r = run(
    offer,
    [listing({ id: "n2", factoryId: "F", side: "needing" })],
    [A, far],
  );
  expect(r.matches).toHaveLength(0);
  expect(r.excluded[0].reason).toBe("distance");
});

test("filters: accepts offered clean for needed mixed", () => {
  expect(conditionOk("clean", "mixed")).toBe(true);
});

test("filters: rejects offered mixed for needed clean, with reason 'condition'", () => {
  expect(conditionOk("mixed", "clean")).toBe(false);
  const o = listing({
    id: "o2",
    factoryId: "A",
    side: "offering",
    condition: "mixed",
  });
  const n = listing({
    id: "n2",
    factoryId: "B",
    side: "needing",
    condition: "clean",
  });
  const r = run(o, [n], [A, B]);
  expect(r.matches).toHaveLength(0);
  expect(r.excluded[0].reason).toBe("condition");
});

test("filters: works from either side", () => {
  const fromSeller = findMatches(offer, [offer, need], [A, B]);
  const fromBuyer = findMatches(need, [offer, need], [A, B]);
  expect(fromSeller.matches[0].partnerListing.id).toBe("n1");
  expect(fromBuyer.matches[0].partnerListing.id).toBe("o1");
});

test("filters: reports distance as the reason when a candidate fails both distance and condition", () => {
  const far = factory("F", 150);
  const o = listing({
    id: "o2",
    factoryId: "A",
    side: "offering",
    condition: "mixed",
  });
  const n = listing({
    id: "n2",
    factoryId: "F",
    side: "needing",
    condition: "clean",
  });
  expect(run(o, [n], [A, far]).excluded[0].reason).toBe("distance");
});

test("filters: returns an empty result when the source factory is unknown", () => {
  const ghost = listing({ id: "o3", factoryId: "ghost" });
  const r = findMatches(ghost, [ghost, need], [B]);
  expect(r).toEqual({ matches: [], excluded: [] });
});
