"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StrategyMetrics } from "@/lib/types";
import { STRATEGY_COLORS } from "@/lib/colors";

interface MetricsTableProps {
  metrics: Record<string, StrategyMetrics>;
}

const STRATEGIES = [
  { key: "ml_mv", label: "Advisor", color: STRATEGY_COLORS.ml_mv, highlight: true },
  { key: "mv", label: "MV Only", color: STRATEGY_COLORS.mv, highlight: false },
  { key: "market", label: "SPY", color: STRATEGY_COLORS.market, highlight: false },
  { key: "unoptimized", label: "Original", color: STRATEGY_COLORS.unoptimized, highlight: false },
];

const METRIC_ROWS: { key: keyof StrategyMetrics; label: string; suffix: string }[] = [
  { key: "total_return", label: "Total Return", suffix: "%" },
  { key: "annualized_return", label: "Annualized Return", suffix: "%" },
  { key: "volatility", label: "Volatility", suffix: "%" },
  { key: "max_drawdown", label: "Max Drawdown", suffix: "%" },
  { key: "sharpe", label: "Sharpe Ratio", suffix: "" },
  { key: "sortino", label: "Sortino Ratio", suffix: "" },
  { key: "info_ratio", label: "Information Ratio", suffix: "" },
];

function MetricBadge({ value, suffix, isMax, isMin }: {
  value: number;
  suffix: string;
  isMax: boolean;
  isMin: boolean;
}) {
  if (isMax) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono tabular-nums bg-emerald-500/10 text-emerald-400">
        {value.toFixed(2)}{suffix}
      </span>
    );
  }
  if (isMin) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono tabular-nums bg-rose-500/10 text-rose-400">
        {value.toFixed(2)}{suffix}
      </span>
    );
  }
  return (
    <span className="font-mono tabular-nums text-sm">
      {value.toFixed(2)}{suffix}
    </span>
  );
}

export function MetricsTable({ metrics }: MetricsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-40">Metric</TableHead>
              {STRATEGIES.map((s) => (
                <TableHead
                  key={s.key}
                  className={`text-center ${s.highlight ? "bg-indigo-500/5" : ""}`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className={s.highlight ? "font-semibold text-foreground" : ""}>
                      {s.label}
                    </span>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {METRIC_ROWS.map((row) => {
              const values = STRATEGIES.map((s) => metrics[s.key]?.[row.key] ?? 0);
              const lowerIsBetter = row.key === "volatility";
              const max = Math.max(...values);
              const min = Math.min(...values);

              return (
                <TableRow key={row.key} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium text-muted-foreground">
                    {row.label}
                  </TableCell>
                  {STRATEGIES.map((s, i) => {
                    const val = values[i];
                    const isMax = lowerIsBetter ? val === min : val === max;
                    const isMin = lowerIsBetter ? val === max && max !== min : val === min && max !== min;
                    return (
                      <TableCell
                        key={s.key}
                        className={`text-center ${s.highlight ? "bg-indigo-500/5" : ""}`}
                      >
                        <MetricBadge
                          value={val}
                          suffix={row.suffix}
                          isMax={isMax}
                          isMin={isMin}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
