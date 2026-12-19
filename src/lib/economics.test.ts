import { test, expect } from "vitest";
import { MATERIALS, TRANSPORT, PLATFORM_FEE_RATE } from "../data/materials";
import { dealEconomics } from "./calculations";
import { WOOD } from "./testHelpers";

// Anchors assume the current materials.ts values:
// wood disposal 350,000/t, virgin 2,000,000/t, secondary 55%, fee 4%,
// transport Rp 3,000/t-km. If you change those, update these numbers.
const e = dealEconomics(WOOD, 6, 6, 40);

test("economics: seller gets disposal avoided and revenue in the worked example", () => {
  expect(e.sellerDisposalAvoided).toBeCloseTo(2_100_000, 0);
  expect(e.sellerRevenue).toBeCloseTo(6_600_000, 0);
});

test("economics: buyer gross saving, transport cost and net saving match the hand calculation", () => {
  expect(e.buyerGrossSaving).toBeCloseTo(5_400_000, 0);
  expect(e.transportCost).toBeCloseTo(720_000, 0);
  expect(e.buyerSavings).toBeCloseTo(4_680_000, 0);
});

test("economics: platform fee is a share of seller revenue and is deducted from the seller", () => {
  expect(e.platformFee).toBeCloseTo(e.sellerRevenue * PLATFORM_FEE_RATE, 0);
  expect(e.platformFee).toBeCloseTo(264_000, 0);
  expect(e.sellerSavings).toBeCloseTo(
    e.sellerDisposalAvoided + e.sellerRevenue - e.platformFee,
    0,
  );
});

test("economics: total savings equal seller savings plus buyer savings", () => {
  expect(e.totalSavings).toBeCloseTo(e.sellerSavings + e.buyerSavings, 0);
  expect(e.totalSavings).toBeCloseTo(13_116_000, 0);
});

test("economics: diverts only the smaller of offered and needed tonnes", () => {
  expect(dealEconomics(WOOD, 10, 4, 40).tonnes).toBe(4);
  expect(dealEconomics(WOOD, 3, 8, 40).tonnes).toBe(3);
});

test.each([0.5, 0.6, 0.7])(
  "economics: secondary price share %s only moves money between parties (for test.each)",
  (share) => {
    const x = dealEconomics({ ...WOOD, secondaryPriceShare: share }, 6, 6, 40);
    // disposal avoided + virgin purchase avoided - transport
    const expected =
      6 * WOOD.disposalCostPerTonne + 6 * WOOD.virginPricePerTonne - 720_000;
    expect(x.totalSavings + x.platformFee).toBeCloseTo(expected, 0);
  },
);

test("economics: CO2 avoided is gross emissions minus transport emissions", () => {
  expect(e.co2Gross).toBeCloseTo(3_840, 5); // 6 * (300 - 60 + 400)
  expect(e.co2Transport).toBeCloseTo(24, 5); // 6 * 40 * 0.1
  expect(e.co2Avoided).toBeCloseTo(3_816, 5);
});

test("economics: CO2 avoided is floored at zero on a very long trip", () => {
  const x = dealEconomics(WOOD, 6, 6, 10_000);
  expect(x.co2Gross - x.co2Transport).toBeLessThan(0);
  expect(x.co2Avoided).toBe(0);
});

test("economics: zero distance gives zero transport cost and emissions", () => {
  const x = dealEconomics(WOOD, 6, 6, 0);
  expect(x.transportCost).toBe(0);
  expect(x.co2Transport).toBe(0);
});

test("economics: savings turn negative at an extreme distance the cap prevents", () => {
  expect(dealEconomics(WOOD, 6, 6, 10_000).totalSavings).toBeLessThan(0);
});

test.each(Object.values(MATERIALS))(
  "economics: %s is profitable for both sides at the distance cap (for test.each, using $name)",
  (material) => {
    const x = dealEconomics(material, 1, 1, TRANSPORT.maxKm);
    expect(x.sellerSavings).toBeGreaterThan(0);
    expect(x.buyerSavings).toBeGreaterThan(0);
  },
);
