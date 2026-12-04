import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildTrendsChartData,
  trendsRowLabel,
  type TrendsChartModel,
  type TrendsChartRow,
} from "@/lib/chart-data";
import type { Job } from "@/types/job";

interface TrendsChartProps {
  jobs: Job[];
  onCompanySelect: (company: string) => void;
}

function chartTitle(model: TrendsChartModel): string {
  return model.mode === "by-company"
    ? "Open roles by company"
    : "New listings by first seen";
}

function tooltipLabel(model: TrendsChartModel): string {
  return model.mode === "by-company" ? "Company" : "Day";
}

export function TrendsChart({ jobs, onCompanySelect }: TrendsChartProps) {
  const model = buildTrendsChartData(jobs);

  if (model.rows.length === 0) {
    return (
      <section
        className="frosted-glass p-4"
        aria-label="Trends"
        data-testid="trends-chart"
      >
        <p className="text-sm text-muted">No trend data yet.</p>
      </section>
    );
  }

  return (
    <section
      className="frosted-glass p-4"
      aria-label="Trends"
      data-testid="trends-chart"
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-display text-sm font-semibold text-foreground">
          {chartTitle(model)}
        </h2>
        {model.mode === "by-company" ? (
          <p className="text-[11px] text-muted">Click a bar to filter</p>
        ) : (
          <p className="font-mono text-[11px] tabular-nums text-muted">
            {model.distinctDays} days
          </p>
        )}
      </div>
      <div className="h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={model.rows}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey={model.mode === "by-company" ? "company" : "day"}
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              interval={0}
              angle={model.mode === "by-company" ? -24 : 0}
              textAnchor={model.mode === "by-company" ? "end" : "middle"}
              height={model.mode === "by-company" ? 52 : 28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              width={28}
            />
            <Tooltip
              cursor={{ fill: "var(--accent-tint)" }}
              contentStyle={{
                background: "var(--base)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                fontSize: "12px",
              }}
              labelStyle={{ color: "var(--foreground)" }}
              formatter={(value) => [
                typeof value === "number" ? value : String(value ?? ""),
                "Open roles",
              ]}
              labelFormatter={(_, payload) => {
                const row = payload?.[0]?.payload as TrendsChartRow | undefined;
                if (!row) return "";
                return `${tooltipLabel(model)}: ${trendsRowLabel(row, model.mode)}`;
              }}
            />
            <Bar
              dataKey="count"
              fill="var(--accent)"
              radius={[6, 6, 0, 0]}
              className={
                model.mode === "by-company" ? "cursor-pointer" : undefined
              }
              onClick={
                model.mode === "by-company"
                  ? (bar) => {
                      const row = bar?.payload as { company?: string } | undefined;
                      if (row?.company) onCompanySelect(row.company);
                    }
                  : undefined
              }
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}