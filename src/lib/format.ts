export function formatRp(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  const f = (v: number) =>
    v.toLocaleString("id-ID", { maximumFractionDigits: 1 });

  if (abs >= 1_000_000_000) return `${sign}Rp ${f(abs / 1_000_000_000)} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${f(abs / 1_000_000)} jt`;

  return `${sign}Rp ${Math.round(abs).toLocaleString("id-ID")}`;
}

export const formatTonnes = (t: number) =>
  `${t.toLocaleString("id-ID", { maximumFractionDigits: 1 })} t`;

export const formatCo2 = (kg: number) =>
  Math.abs(kg) >= 1000
    ? `${(kg / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} t CO₂`
    : `${Math.round(kg)} kg CO₂`;

export const formatKm = (km: number) => `${Math.round(km)} km`;
