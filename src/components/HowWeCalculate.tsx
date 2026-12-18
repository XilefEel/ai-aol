import {
  ASSUMPTION_NOTE,
  CO2_PER_CAR_YEAR_KG,
  MATERIAL_LIST,
  PLATFORM_FEE_RATE,
  TRANSPORT,
} from "../data/materials";
import { formatRp } from "../lib/format";

/** Rendered from data/materials.ts, so what is shown always matches what is calculated. */
export function HowWeCalculate() {
  const th =
    "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted";
  const td = "px-3 py-2 whitespace-nowrap";
  return (
    <section className="border-line bg-paper rounded-lg border p-6">
      <h2 className="text-2xl font-bold">How we calculate this</h2>
      <p className="bg-signal/40 mt-2 rounded-md px-3 py-2 text-sm font-medium">
        {ASSUMPTION_NOTE}
      </p>

      <div className="mt-5 grid gap-6 md:grid-cols-3">
        <div>
          <h3 className="font-semibold">Tonnes diverted</h3>
          <p className="text-muted mt-1 text-sm">
            The smaller of the quantity offered and the quantity needed, per
            month. A year is 12 months. Only accepted matches count.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Rp saved</h3>
          <p className="text-muted mt-1 text-sm">
            Seller: avoided disposal cost plus the price the buyer pays, minus
            Ouro's {Math.round(PLATFORM_FEE_RATE * 100)}% fee. Buyer: virgin
            price minus the price they pay, minus transport (
            {formatRp(TRANSPORT.costPerTonneKm)} per tonne-km, paid by the
            buyer). The price between them moves money from one side to the
            other and does not change the total.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">CO₂ avoided</h3>
          <p className="text-muted mt-1 text-sm">
            Virgin production emissions, minus reprocessing, plus the disposal
            emissions avoided, minus transport ({TRANSPORT.co2KgPerTonneKm} kg
            CO₂ per tonne-km). Never below zero. Baseline: the waste would
            otherwise have been disposed of.
          </p>
        </div>
      </div>

      <h3 className="mt-6 font-semibold">Assumptions by material</h3>

      <div className="border-line mt-2 overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-concrete">
            <tr>
              <th className={th}>Material</th>
              <th className={th}>Disposal Rp/t</th>
              <th className={th}>Virgin Rp/t</th>
              <th className={th}>Buyer pays</th>
              <th className={th}>Virgin kg CO₂/t</th>
              <th className={th}>Reprocess kg CO₂/t</th>
              <th className={th}>Avoided disposal kg CO₂/t</th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {MATERIAL_LIST.map((m) => (
              <tr key={m.id}>
                <td className={td}>
                  <span
                    className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: m.color }}
                  />
                  {m.name}
                </td>
                <td className={td}>
                  {m.disposalCostPerTonne.toLocaleString("id-ID")}
                </td>
                <td className={td}>
                  {m.virginPricePerTonne.toLocaleString("id-ID")}
                </td>
                <td className={td}>
                  {Math.round(m.secondaryPriceShare * 100)}% of virgin
                </td>
                <td className={td}>
                  {m.virginCo2PerTonne.toLocaleString("id-ID")}
                </td>
                <td className={td}>
                  {m.reprocessCo2PerTonne.toLocaleString("id-ID")}
                </td>
                <td className={td}>
                  {m.avoidedDisposalCo2PerTonne.toLocaleString("id-ID")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="text-muted mt-4 space-y-1 text-sm">
        <li>
          Distance is straight-line km times {TRANSPORT.roadFactor} to estimate
          road km. Matches beyond {TRANSPORT.maxKm} km are filtered out.
        </li>
        <li>
          The cars equivalent uses {CO2_PER_CAR_YEAR_KG.toLocaleString("id-ID")}{" "}
          kg CO₂ per car per year.
        </li>
        <li>
          Ouro earns a {Math.round(PLATFORM_FEE_RATE * 100)}% success fee on the
          value of each accepted deal, paid by the seller out of their revenue,
          and nothing before that. All savings shown are after the fee.
        </li>
      </ul>
    </section>
  );
}
