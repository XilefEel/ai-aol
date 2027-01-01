import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCo2, formatRp } from "../../lib/format";

export interface ChartRow {
  name: string;
  tonnes: number;
  rpSaved: number;
  co2Kg: number;
  color: string;
}

function ChartTip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartRow }[];
}) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-paper p-3 text-sm shadow-sm">
      <div className="font-semibold">{r.name}</div>
      <div>
        {r.tonnes.toLocaleString("id-ID", { maximumFractionDigits: 1 })} t
        diverted
      </div>
      <div>{formatRp(r.rpSaved)} saved</div>
      <div>{formatCo2(r.co2Kg)} avoided</div>
    </div>
  );
}

export function ImpactChart({ data }: { data: ChartRow[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />

          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          />

          <YAxis
            tickLine={false}
            axisLine={false}
            width={40}
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
          />

          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
            content={<ChartTip />}
          />

          <Bar dataKey="tonnes" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
