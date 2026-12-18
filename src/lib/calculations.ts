import type {
  DealEconomics,
  DealRequest,
  Factory,
  Listing,
  MaterialId,
  MaterialInfo,
} from "../types";
import {
  CO2_PER_CAR_YEAR_KG,
  MATERIALS,
  MONTHS_PER_YEAR,
  PLATFORM_FEE_RATE,
  TRANSPORT,
} from "../data/materials";
import { distanceKm } from "./distance";

/** Economics of one matched deal, per month. Only the smaller quantity is diverted. */
export function dealEconomics(
  material: MaterialInfo,
  offerT: number,
  needT: number,
  km: number,
): DealEconomics {
  const tonnes = Math.min(offerT, needT);
  const secondaryPrice =
    material.virginPricePerTonne * material.secondaryPriceShare;

  const sellerDisposalAvoided = tonnes * material.disposalCostPerTonne;
  const sellerRevenue = tonnes * secondaryPrice;
  const buyerGrossSaving =
    tonnes * (material.virginPricePerTonne - secondaryPrice);
  const transportCost = tonnes * km * TRANSPORT.costPerTonneKm; // paid by the buyer

  const platformFee = tonnes * secondaryPrice * PLATFORM_FEE_RATE; // paid by the seller, out of their revenue

  const co2Gross =
    tonnes *
    (material.virginCo2PerTonne -
      material.reprocessCo2PerTonne +
      material.avoidedDisposalCo2PerTonne);
  const co2Transport = tonnes * km * TRANSPORT.co2KgPerTonneKm;

  return {
    tonnes,
    distanceKm: km,
    sellerDisposalAvoided,
    sellerRevenue,
    sellerSavings: sellerDisposalAvoided + sellerRevenue - platformFee,
    buyerGrossSaving,
    transportCost,
    buyerSavings: buyerGrossSaving - transportCost,
    totalSavings:
      sellerDisposalAvoided +
      sellerRevenue -
      platformFee +
      buyerGrossSaving -
      transportCost,
    platformFee,
    co2Gross,
    co2Transport,
    co2Avoided: Math.max(0, co2Gross - co2Transport),
  };
}

export interface Totals {
  tonnes: number;
  rpSaved: number;
  co2Kg: number;
  platformFee: number;
}
export interface MaterialImpact extends Totals {
  material: MaterialId;
  name: string;
  color: string;
}

export interface ImpactSummary {
  deals: {
    request: DealRequest;
    material: MaterialId;
    economics: DealEconomics;
  }[];
  monthly: Totals;
  annual: Totals;
  byMaterial: MaterialImpact[]; // annual
  carsEquivalent: number; // annual CO2 / avg car-year
}

/** Impact counts ACCEPTED requests only. */
export function impactSummary(
  requests: DealRequest[],
  listings: Listing[],
  factories: Factory[],
): ImpactSummary {
  const L = new Map(listings.map((l) => [l.id, l]));
  const F = new Map(factories.map((f) => [f.id, f]));
  const deals: ImpactSummary["deals"] = [];

  for (const r of requests) {
    if (r.status !== "accepted") continue;

    const offer = L.get(r.offerListingId),
      need = L.get(r.needListingId);
    if (!offer || !need) continue;

    const fo = F.get(offer.factoryId),
      fn = F.get(need.factoryId);
    if (!fo || !fn) continue;

    const km = distanceKm(fo, fn);
    const t = r.tonnes ?? Math.min(offer.tonnesPerMonth, need.tonnesPerMonth); // committed tonnes
    deals.push({
      request: r,
      material: offer.material,
      economics: dealEconomics(MATERIALS[offer.material], t, t, km),
    });
  }

  const sum = (xs: Totals[]): Totals =>
    xs.reduce(
      (a, t) => ({
        tonnes: a.tonnes + t.tonnes,
        rpSaved: a.rpSaved + t.rpSaved,
        co2Kg: a.co2Kg + t.co2Kg,
        platformFee: a.platformFee + t.platformFee,
      }),
      { tonnes: 0, rpSaved: 0, co2Kg: 0, platformFee: 0 },
    );

  const toT = (e: DealEconomics): Totals => ({
    tonnes: e.tonnes,
    rpSaved: e.totalSavings,
    co2Kg: e.co2Avoided,
    platformFee: e.platformFee,
  });

  const scale = (t: Totals, k: number): Totals => ({
    tonnes: t.tonnes * k,
    rpSaved: t.rpSaved * k,
    co2Kg: t.co2Kg * k,
    platformFee: t.platformFee * k,
  });

  const monthly = sum(deals.map((d) => toT(d.economics)));
  const annual = scale(monthly, MONTHS_PER_YEAR);

  const byMaterial = Object.values(MATERIALS)
    .map((m) => {
      const t = scale(
        sum(
          deals.filter((d) => d.material === m.id).map((d) => toT(d.economics)),
        ),
        MONTHS_PER_YEAR,
      );
      return { material: m.id, name: m.name, color: m.color, ...t };
    })
    .filter((m) => m.tonnes > 0);

  return {
    deals,
    monthly,
    annual,
    byMaterial,
    carsEquivalent: annual.co2Kg / CO2_PER_CAR_YEAR_KG,
  };
}
