import type {
  Condition,
  DealRequest,
  ExcludedCandidate,
  Factory,
  FactorScore,
  Listing,
  Match,
  MatchResult,
} from "../types";
import { MATERIALS, TRANSPORT } from "../data/materials";
import { dealEconomics } from "./calculations";
import { remainingTonnes } from "./capacity";
import { distanceKm } from "./distance";

export const WEIGHTS = {
  quantity: 35,
  distance: 30,
  condition: 20,
  savings: 15,
} as const;
const RANK: Record<Condition, number> = { clean: 3, sorted: 2, mixed: 1 };
const CONDITION_BONUS = [1.0, 0.8, 0.6]; // 0, 1, 2 steps better than needed

/** The offered condition must be equal to or better than the needed one. */
export const conditionOk = (offered: Condition, needed: Condition) =>
  RANK[offered] >= RANK[needed];

export const scoreLabel = (s: number): Match["label"] =>
  s >= 85 ? "Strong match" : s >= 60 ? "Good" : "Possible";

/** Find ranked partners for one listing (works from either side). */
export function findMatches(
  source: Listing,
  listings: Listing[],
  factories: Factory[],
  requests: DealRequest[] = [],
): MatchResult {
  const qty = (l: Listing) => remainingTonnes(l, requests); // tonnes still available after accepted deals
  const F = new Map(factories.map((f) => [f.id, f]));
  const sf = F.get(source.factoryId);
  if (!sf) return { matches: [], excluded: [] };

  // Step 1: hard filters
  const passed: {
    offer: Listing;
    need: Listing;
    partner: Listing;
    pf: Factory;
    km: number;
  }[] = [];
  const excluded: ExcludedCandidate[] = [];

  for (const c of listings) {
    if (
      c.id === source.id ||
      c.status !== "open" ||
      c.side === source.side ||
      qty(c) <= 0
    )
      continue;
    if (c.material !== source.material || c.factoryId === source.factoryId)
      continue;
    const pf = F.get(c.factoryId);
    if (!pf) continue;
    const km = distanceKm(sf, pf);
    const offer = source.side === "offering" ? source : c;
    const need = source.side === "offering" ? c : source;
    if (km > TRANSPORT.maxKm)
      excluded.push({
        listing: c,
        factory: pf,
        reason: "distance",
        distanceKm: km,
      });
    else if (!conditionOk(offer.condition, need.condition))
      excluded.push({
        listing: c,
        factory: pf,
        reason: "condition",
        distanceKm: km,
      });
    else passed.push({ offer, need, partner: c, pf, km });
  }

  // Step 2: score survivors
  const withEco = passed.map((p) => ({
    ...p,
    eco: dealEconomics(
      MATERIALS[source.material],
      qty(p.offer),
      qty(p.need),
      p.km,
    ),
  }));
  const best = Math.max(1, ...withEco.map((p) => p.eco.totalSavings));

  const matches: Match[] = withEco.map((p) => {
    const q =
      Math.min(qty(p.offer), qty(p.need)) / Math.max(qty(p.offer), qty(p.need));
    const d = Math.max(0, 1 - p.km / TRANSPORT.maxKm);
    const steps = RANK[p.offer.condition] - RANK[p.need.condition];
    const c = CONDITION_BONUS[Math.min(steps, 2)];
    const s = Math.max(0, p.eco.totalSavings) / best;

    const mk = (
      key: FactorScore["key"],
      label: string,
      ratio: number,
      note: string,
    ): FactorScore => ({
      key,
      label,
      weight: WEIGHTS[key],
      ratio,
      points: ratio * WEIGHTS[key],
      note,
    });
    const factors = [
      mk(
        "quantity",
        "Quantity fit",
        q,
        `${qty(p.offer)} t offered vs ${qty(p.need)} t needed`,
      ),
      mk(
        "distance",
        "Distance",
        d,
        `${Math.round(p.km)} km of ${TRANSPORT.maxKm} km allowed`,
      ),
      mk(
        "condition",
        "Condition",
        c,
        steps === 0
          ? "Exact condition match"
          : `Offered is ${steps} step${steps > 1 ? "s" : ""} better than needed`,
      ),
      mk(
        "savings",
        "Estimated savings",
        s,
        "Compared with the best option for this listing",
      ),
    ];
    const score = Math.round(factors.reduce((a, f) => a + f.points, 0));
    return {
      offer: p.offer,
      need: p.need,
      partnerListing: p.partner,
      partnerFactory: p.pf,
      distanceKm: p.km,
      score,
      label: scoreLabel(score),
      factors,
      economics: p.eco,
    };
  });

  // Step 3: rank
  matches.sort((a, b) => b.score - a.score);
  return { matches, excluded };
}

/** Plain-language empty state for "no matches". */
export function noMatchHint(r: MatchResult): string {
  if (r.matches.length) return "";
  if (!r.excluded.length)
    return "No factory has posted the opposite side of this material yet. Check back soon, or post a related listing.";
  const far = r.excluded.filter((e) => e.reason === "distance").length;
  const cond = r.excluded.filter((e) => e.reason === "condition").length;
  const parts: string[] = [];
  if (far)
    parts.push(
      `${far} partner${far > 1 ? "s are" : " is"} beyond ${TRANSPORT.maxKm} km`,
    );
  if (cond)
    parts.push(
      `${cond} need${cond > 1 ? "" : "s"} a better condition than listed`,
    );
  const tip =
    cond && !far
      ? "Try sorting the material to a better condition."
      : far && !cond
        ? "Try a partner closer to you, or post a related listing."
        : "Try better sorting, or post a related listing.";
  return `${parts.join(" and ")}. ${tip}`;
}
