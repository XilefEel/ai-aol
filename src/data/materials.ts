import type { MaterialInfo, MaterialId } from "../types";

/**
 * SINGLE SOURCE OF TRUTH for every assumption in the app.
 * The calculations read from here and the "How we calculate this" panel renders from here.
 * All figures are ILLUSTRATIVE assumptions, not measured data.
 */
export const MATERIALS: Record<MaterialId, MaterialInfo> = {
  wood: {
    id: "wood",
    name: "Wood offcuts",
    color: "#B7791F",
    disposalCostPerTonne: 350_000,
    virginPricePerTonne: 2_000_000,
    secondaryPriceShare: 0.55,
    virginCo2PerTonne: 300,
    reprocessCo2PerTonne: 60,
    avoidedDisposalCo2PerTonne: 400,
  },
  plastic: {
    id: "plastic",
    name: "Plastic scrap",
    color: "#2B6CB0",
    disposalCostPerTonne: 600_000,
    virginPricePerTonne: 14_000_000,
    secondaryPriceShare: 0.5,
    virginCo2PerTonne: 2_000,
    reprocessCo2PerTonne: 400,
    avoidedDisposalCo2PerTonne: 150,
  },
  metal: {
    id: "metal",
    name: "Metal scrap",
    color: "#4A5568",
    disposalCostPerTonne: 250_000,
    virginPricePerTonne: 8_000_000,
    secondaryPriceShare: 0.65,
    virginCo2PerTonne: 1_800,
    reprocessCo2PerTonne: 500,
    avoidedDisposalCo2PerTonne: 20,
  },
  textile: {
    id: "textile",
    name: "Textile offcuts",
    color: "#B83280",
    disposalCostPerTonne: 500_000,
    virginPricePerTonne: 20_000_000,
    secondaryPriceShare: 0.4,
    virginCo2PerTonne: 5_000,
    reprocessCo2PerTonne: 1_000,
    avoidedDisposalCo2PerTonne: 300,
  },
  paper: {
    id: "paper",
    name: "Paper and cardboard",
    color: "#2F855A",
    disposalCostPerTonne: 300_000,
    virginPricePerTonne: 7_000_000,
    secondaryPriceShare: 0.6,
    virginCo2PerTonne: 1_100,
    reprocessCo2PerTonne: 600,
    avoidedDisposalCo2PerTonne: 600,
  },
  oil: {
    id: "oil",
    name: "Used cooking oil",
    color: "#C05621",
    disposalCostPerTonne: 800_000,
    virginPricePerTonne: 14_000_000,
    secondaryPriceShare: 0.35,
    virginCo2PerTonne: 2_500,
    reprocessCo2PerTonne: 500,
    avoidedDisposalCo2PerTonne: 700,
  },
};

export const MATERIAL_LIST = Object.values(MATERIALS);

export const TRANSPORT = {
  costPerTonneKm: 3_000, // Rp
  co2KgPerTonneKm: 0.1, // heavy truck, illustrative
  roadFactor: 1.25, // straight-line km -> road km
  maxKm: 100, // hard distance filter
};

export const PLATFORM_FEE_RATE = 0.04; // 4% success fee on deal value
export const MONTHS_PER_YEAR = 12;
export const CO2_PER_CAR_YEAR_KG = 2_400; // illustrative, for the "cars off the road" line

export const ASSUMPTION_NOTE =
  "Illustrative assumptions, not measured data. Savings are after Ouro's fee (paid by the seller) and ignore reprocessing cost; the baseline is that the waste would otherwise be disposed of.";
