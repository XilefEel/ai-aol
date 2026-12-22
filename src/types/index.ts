export type MaterialId =
  | "wood"
  | "plastic"
  | "metal"
  | "textile"
  | "paper"
  | "oil";
export type Condition = "clean" | "sorted" | "mixed";
export type Side = "offering" | "needing";
export type ListingStatus = "open" | "closed" | "filled";
export type RequestStatus = "requested" | "accepted" | "declined";

export interface Factory {
  id: string;
  name: string;
  industry: string;
  city: string;
  lat: number;
  lng: number;
  blurb: string;
}

/** All per-tonne values are ILLUSTRATIVE assumptions, not measured data. */
export interface MaterialInfo {
  id: MaterialId;
  name: string;
  color: string;
  disposalCostPerTonne: number; // Rp, landfill fee + hauling
  virginPricePerTonne: number; // Rp, price of the virgin input it replaces
  secondaryPriceShare: number; // 0-1, share of virgin price the buyer pays
  virginCo2PerTonne: number; // kg CO2e to make the virgin input
  reprocessCo2PerTonne: number; // kg CO2e to reprocess the waste
  avoidedDisposalCo2PerTonne: number; // kg CO2e avoided by not landfilling/burning
}

export interface Listing {
  id: string;
  factoryId: string;
  side: Side;
  material: MaterialId;
  tonnesPerMonth: number;
  condition: Condition;
  status: ListingStatus;
  createdAt: string;
}

export interface DealRequest {
  id: string;
  offerListingId: string;
  needListingId: string;
  requestedBy: string; // factoryId
  status: RequestStatus;
  tonnes?: number; // tonnes per month committed when accepted
  createdAt: string;
  decidedAt?: string;
}

export interface DealEconomics {
  tonnes: number;
  distanceKm: number;
  sellerDisposalAvoided: number;
  sellerRevenue: number;
  sellerSavings: number;
  buyerGrossSaving: number;
  transportCost: number;
  buyerSavings: number;
  totalSavings: number;
  platformFee: number;
  co2Gross: number;
  co2Transport: number;
  co2Avoided: number;
}

export interface FactorScore {
  key: "quantity" | "distance" | "condition" | "savings";
  label: string;
  weight: number;
  ratio: number; // 0-1
  points: number; // ratio * weight
  note: string;
}

export interface Match {
  offer: Listing;
  need: Listing;
  partnerListing: Listing;
  partnerFactory: Factory;
  distanceKm: number;
  score: number;
  label: "Strong match" | "Good" | "Possible";
  factors: FactorScore[];
  economics: DealEconomics;
}

export interface ExcludedCandidate {
  listing: Listing;
  factory: Factory;
  reason: "distance" | "condition";
  distanceKm: number;
}

export interface MatchResult {
  matches: Match[];
  excluded: ExcludedCandidate[];
}
