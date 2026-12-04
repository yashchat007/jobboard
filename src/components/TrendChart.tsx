import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/motion/Reveal";
import type { TrendPoint } from "@/lib/job-stats";

interface TrendChartProps {
  data: TrendPoint[];
  onBarClick?: (date: string) => void;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-control px-3 py-2 font-mono text-xs shadow-md">
      <div className="text-muted">{label}</div>
      <div className="mt-1 tabular-nums text-foreground">
        {payload[0].value} listing{payload[0].value === 1 ? "" : "s"}
      </div>
    </div>
  );
}

export function TrendChart({ data, onBarClick }: TrendChartProps) {
  const datedPoints = data.filter((d) => d.date !== "unknown");
  const singleDay = datedPoints.length === 1;

  return (
    <Reveal delay={0.2}>
      <Card className="border-t-2 border-accent">
        <CardHeader>
          <CardTitle>Listings over time</CardTitle>
          <p className="text-xs text-muted">
            Grouped by <span className="font-mono">first_seen</span> (not employer
            posted date)
          </p>
          {singleDay ? (
            <p className="mt-2 text-xs text-muted" data-testid="chart-sparse-note">
              Only one day in this range — bars use a fixed width so a sparse feed
              still reads as a timeline.
            </p>
          ) : null}
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted">
              No dated listings in the current filter range.
            </p>
          ) : (
            <div className="h-64 w-full" data-testid="trend-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  barCategoryGap="28%"
                >
                  <CartesianGrid
                    stroke="var(--track)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--muted)", fontSize: 10, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--muted)", fontSize: 10, fontFamily: "IBM Plex Mono" }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "var(--accent-tint-strong)" }}
                  />
                  <Bar
                    dataKey="count"
                    fill="var(--accent)"
                    maxBarSize={56}
                    radius={[6, 6, 0, 0]}
                    onClick={(entry) => {
                      const point = entry as unknown as TrendPoint;
                      if (point?.date && point.date !== "unknown") {
                        onBarClick?.(point.date);
                      }
                    }}
                    style={{ cursor: onBarClick ? "pointer" : "default" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </Reveal>
  );
}