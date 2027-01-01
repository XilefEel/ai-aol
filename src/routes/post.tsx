import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MATERIAL_LIST } from "../data/materials";
import { useStore } from "../store/store";
import type { Condition, MaterialId, Side } from "../types";

export const Route = createFileRoute("/post")({ component: Post });

const CONDITIONS: { id: Condition; label: string; hint: string }[] = [
  { id: "clean", label: "Clean", hint: "Single material, no contamination" },
  { id: "sorted", label: "Sorted", hint: "Separated by type" },
  {
    id: "mixed",
    label: "Mixed",
    hint: "Unsorted, may contain other materials",
  },
];

function Post() {
  const postListing = useStore((s) => s.postListing);
  const navigate = useNavigate();
  const [side, setSide] = useState<Side>("offering");
  const [material, setMaterial] = useState<MaterialId>("wood");
  const [tonnes, setTonnes] = useState("5");
  const [condition, setCondition] = useState<Condition>("sorted");

  const t = Number(tonnes);
  const valid = Number.isFinite(t) && t > 0 && t <= 1000;

  function submit(e: React.SubmitEvent) {
    e.preventDefault();
    if (!valid) return;
    const listing = postListing({
      side,
      material,
      tonnesPerMonth: t,
      condition,
    });
    navigate({ to: "/matches/$listingId", params: { listingId: listing.id } });
  }

  return (
    <section className="mx-auto max-w-xl">
      <h1 className="text-3xl font-bold">Post a listing</h1>
      <p className="mt-1 text-muted">
        Tell Ouro what you have or what you need. You will see ranked partners
        straight away.
      </p>

      <form
        onSubmit={submit}
        className="mt-6 space-y-6 rounded-lg border border-line bg-paper p-6"
      >
        <div>
          <span className="block text-sm font-semibold">I am</span>
          <div
            className="mt-2 grid grid-cols-2 gap-2"
            role="radiogroup"
            aria-label="Offering or needing"
          >
            {(["offering", "needing"] as const).map((s) => (
              <button
                type="button"
                key={s}
                role="radio"
                aria-checked={side === s}
                onClick={() => setSide(s)}
                className={`rounded-md border px-3 py-2 text-sm font-semibold ${side === s ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
              >
                {s === "offering" ? "Offering material" : "Needing material"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="material" className="block text-sm font-semibold">
            Material
          </label>
          <select
            id="material"
            value={material}
            onChange={(e) => setMaterial(e.target.value as MaterialId)}
            className="mt-2 w-full rounded-md border border-line bg-concrete px-3 py-2"
          >
            {MATERIAL_LIST.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tonnes" className="block text-sm font-semibold">
            Tonnes per month
          </label>
          <input
            id="tonnes"
            type="number"
            inputMode="decimal"
            min="0.1"
            max="1000"
            step="any"
            value={tonnes}
            onChange={(e) => setTonnes(e.target.value)}
            className="mt-2 w-full rounded-md border border-line bg-concrete px-3 py-2"
          />
          {!valid && (
            <p className="mt-1 text-sm text-alert">
              Enter an amount between 0.1 and 1000 tonnes.
            </p>
          )}
        </div>

        <div>
          <span className="block text-sm font-semibold">
            {side === "offering"
              ? "Condition of what you offer"
              : "Minimum condition you accept"}
          </span>
          <div
            className="mt-2 grid gap-2 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Condition"
          >
            {CONDITIONS.map((c) => (
              <button
                type="button"
                key={c.id}
                role="radio"
                aria-checked={condition === c.id}
                onClick={() => setCondition(c.id)}
                className={`rounded-md border p-3 text-left ${condition === c.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
              >
                <span className="block text-sm font-semibold">{c.label}</span>
                <span
                  className={`block text-xs ${condition === c.id ? "text-paper/80" : "text-muted"}`}
                >
                  {c.hint}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!valid}
          className="w-full rounded-md bg-loop px-4 py-3 font-semibold text-paper hover:bg-loop-dark disabled:opacity-50"
        >
          Post and see matches
        </button>
      </form>
    </section>
  );
}
