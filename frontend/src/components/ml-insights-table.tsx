"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MLModelResult } from "@/lib/types";

interface MLInsightsTableProps {
  models: MLModelResult[];
}

function R2Indicator({ value }: { value: number }) {
  let dotColor: string;
  let label: string;
  if (value >= 0.95) {
    dotColor = "bg-emerald-400";
    label = "High";
  } else if (value >= 0.50) {
    dotColor = "bg-amber-400";
    label = "Good";
  } else {
    dotColor = "bg-rose-400";
    label = "Low";
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${dotColor}`} />
      <span className="font-mono tabular-nums text-sm">{value.toFixed(4)}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export function MLInsightsTable({ models }: MLInsightsTableProps) {
  const uniqueModels = [...new Set(models.map((m) => m.best_model))];
  const allSameModel = uniqueModels.length === 1;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Forecast Model Insights</CardTitle>
            <CardDescription className="mt-1">
              Forward-return forecasts used for advisor recommendations
            </CardDescription>
          </div>
          {allSameModel && (
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-md">
              All tickers: <span className="text-foreground font-medium">{uniqueModels[0]}</span>
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Ticker</TableHead>
              {!allSameModel && <TableHead>Best Model</TableHead>}
              <TableHead>Confidence</TableHead>
              <TableHead className="text-right">Forecast</TableHead>
              <TableHead className="text-right">Risk Score</TableHead>
              <TableHead className="text-right">RMSE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {models.map((m) => (
              <TableRow key={m.ticker} className="hover:bg-muted/30 transition-colors">
                <TableCell className="font-mono font-medium tabular-nums">
                  {m.ticker}
                </TableCell>
                {!allSameModel && (
                  <TableCell className="text-sm text-muted-foreground">
                    {m.best_model}
                  </TableCell>
                )}
                <TableCell>
                  <R2Indicator value={m.confidence} />
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm">
                  {(m.expected_return * 100).toFixed(2)}%
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm text-muted-foreground">
                  {m.risk_score.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm text-muted-foreground">
                  {m.rmse.toFixed(4)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
