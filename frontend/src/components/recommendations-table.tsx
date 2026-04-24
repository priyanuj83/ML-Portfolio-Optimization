"use client";

import { ArrowDownRight, ArrowUpRight, CircleMinus, Equal } from "lucide-react";
import { Recommendation } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RecommendationsTableProps {
  recommendations: Recommendation[];
}

const ACTION_STYLES = {
  BUY: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  INCREASE: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  HOLD: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
  REDUCE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  SELL: "bg-rose-500/10 text-rose-400 border-rose-500/20",
} as const;

const ACTION_ICONS = {
  BUY: ArrowUpRight,
  INCREASE: ArrowUpRight,
  HOLD: Equal,
  REDUCE: CircleMinus,
  SELL: ArrowDownRight,
} as const;

function ActionBadge({ action }: { action: Recommendation["action"] }) {
  const Icon = ACTION_ICONS[action];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium ${ACTION_STYLES[action]}`}>
      <Icon className="h-3.5 w-3.5" />
      {action}
    </span>
  );
}

function formatCurrency(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function RecommendationsTable({ recommendations }: RecommendationsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Buy, Sell, Hold Recommendations</CardTitle>
        <CardDescription>
          Target trades compare your current portfolio against the ML Black-Litterman allocation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Ticker</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Current</TableHead>
                <TableHead className="text-right">Target</TableHead>
                <TableHead className="text-right">Trade</TableHead>
                <TableHead className="text-right">Forecast</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead className="min-w-[260px]">Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recommendations.map((item) => (
                <TableRow key={item.ticker} className="hover:bg-muted/30 transition-colors align-top">
                  <TableCell className="font-mono font-semibold">{item.ticker}</TableCell>
                  <TableCell>
                    <ActionBadge action={item.action} />
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    ${(item.current_amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <div className="text-xs text-muted-foreground">{(item.current_weight * 100).toFixed(1)}%</div>
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    ${(item.target_amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <div className="text-xs text-muted-foreground">{(item.target_weight * 100).toFixed(1)}%</div>
                  </TableCell>
                  <TableCell className={`text-right font-mono tabular-nums ${item.trade_amount >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {formatCurrency(item.trade_amount)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {(item.expected_return * 100).toFixed(2)}%
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {(item.confidence * 100).toFixed(0)}%
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground leading-relaxed">
                    {item.reason}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
