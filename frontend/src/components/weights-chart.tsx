"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { STRATEGY_COLORS, TOOLTIP_STYLE } from "@/lib/colors";

interface WeightsChartProps {
  weights: Record<string, Record<string, number>>;
}

export function WeightsChart({ weights }: WeightsChartProps) {
  const tickers = Object.keys(weights.original || {});
  const chartData = tickers.map((ticker) => ({
    ticker,
    Original: (weights.original?.[ticker] ?? 0) * 100,
    "MV Only": (weights.mv_optimized?.[ticker] ?? 0) * 100,
    Advisor: (weights.ml_mv_optimized?.[ticker] ?? 0) * 100,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weight Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} barGap={2} barCategoryGap="20%">
            <XAxis
              dataKey="ticker"
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "var(--font-geist-mono), monospace" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "var(--font-geist-mono), monospace" }}
              axisLine={false}
              tickLine={false}
              width={45}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              formatter={(value) => [`${Number(value).toFixed(2)}%`]}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
            />
            <Bar dataKey="Original" fill={STRATEGY_COLORS.unoptimized} radius={[3, 3, 0, 0]} />
            <Bar dataKey="MV Only" fill={STRATEGY_COLORS.mv} radius={[3, 3, 0, 0]} />
            <Bar dataKey="Advisor" fill={STRATEGY_COLORS.ml_mv} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
