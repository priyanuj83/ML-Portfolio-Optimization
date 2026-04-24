"use client";

import { ArrowDownRight, ArrowUpRight, CircleMinus, Equal, Wallet } from "lucide-react";
import { AdvisorProfile, RecommendationSummary as Summary } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";

interface RecommendationSummaryProps {
  summary: Summary;
  profile: AdvisorProfile;
}

const ACTION_CARDS = [
  { key: "buy", label: "Buy", icon: ArrowUpRight, className: "text-emerald-400 bg-emerald-500/10" },
  { key: "increase", label: "Increase", icon: ArrowUpRight, className: "text-sky-400 bg-sky-500/10" },
  { key: "hold", label: "Hold", icon: Equal, className: "text-zinc-300 bg-zinc-500/10" },
  { key: "reduce", label: "Reduce", icon: CircleMinus, className: "text-amber-400 bg-amber-500/10" },
  { key: "sell", label: "Sell", icon: ArrowDownRight, className: "text-rose-400 bg-rose-500/10" },
] as const;

export function RecommendationSummary({ summary, profile }: RecommendationSummaryProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
      {ACTION_CARDS.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.key}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-md ${item.className}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-semibold tabular-nums">{summary[item.key]}</div>
            </CardContent>
          </Card>
        );
      })}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Investable</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-300">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-xl font-semibold tabular-nums">
            ${profile.investable_value.toLocaleString()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
