"use client";

import { useState } from "react";
import { CircleDot, ShieldCheck, TrendingUp } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface RiskSettingsProps {
  cashAvailable: number;
  riskProfile: "conservative" | "balanced" | "aggressive";
  rebalanceFrequency: "monthly" | "quarterly";
  forecastHorizonDays: number;
  transactionCostBps: number;
  riskFreeRate: number;
  maxVolatility: number;
  minWeight: number;
  maxWeight: number;
  onCashAvailableChange: (v: number) => void;
  onRiskProfileChange: (v: "conservative" | "balanced" | "aggressive") => void;
  onRebalanceFrequencyChange: (v: "monthly" | "quarterly") => void;
  onForecastHorizonDaysChange: (v: number) => void;
  onTransactionCostBpsChange: (v: number) => void;
  onRiskFreeRateChange: (v: number) => void;
  onMaxVolatilityChange: (v: number) => void;
  onMinWeightChange: (v: number) => void;
  onMaxWeightChange: (v: number) => void;
}

function extractValue(v: number | readonly number[]): number {
  return Array.isArray(v) ? v[0] : (v as number);
}

export function RiskSettings({
  cashAvailable,
  riskProfile,
  rebalanceFrequency,
  forecastHorizonDays,
  transactionCostBps,
  riskFreeRate,
  maxVolatility,
  minWeight,
  maxWeight,
  onCashAvailableChange,
  onRiskProfileChange,
  onRebalanceFrequencyChange,
  onForecastHorizonDaysChange,
  onTransactionCostBpsChange,
  onRiskFreeRateChange,
  onMaxVolatilityChange,
  onMinWeightChange,
  onMaxWeightChange,
}: RiskSettingsProps) {
  const [open, setOpen] = useState(false);
  const riskProfiles = [
    { key: "conservative" as const, label: "Conservative", icon: ShieldCheck },
    { key: "balanced" as const, label: "Balanced", icon: CircleDot },
    { key: "aggressive" as const, label: "Aggressive", icon: TrendingUp },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Advisor Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-5">
          <div className="space-y-2">
            <Label>Risk Profile</Label>
            <div className="grid grid-cols-3 gap-2">
              {riskProfiles.map((profile) => {
                const Icon = profile.icon;
                const active = riskProfile === profile.key;
                return (
                  <Button
                    key={profile.key}
                    type="button"
                    variant={active ? "default" : "outline"}
                    className="h-11 gap-2"
                    onClick={() => onRiskProfileChange(profile.key)}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{profile.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cash to Invest</Label>
            <Input
              type="number"
              min={0}
              value={cashAvailable || ""}
              onChange={(event) => onCashAvailableChange(Number(event.target.value) || 0)}
              className="h-11 font-mono tabular-nums"
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Rebalance</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["monthly", "quarterly"] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={rebalanceFrequency === value ? "default" : "outline"}
                  className="h-10 capitalize"
                  onClick={() => onRebalanceFrequencyChange(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Forecast Horizon</Label>
            <div className="flex items-center gap-3 h-10">
              <Slider
                value={[forecastHorizonDays]}
                onValueChange={(v) => onForecastHorizonDaysChange(extractValue(v))}
                min={10}
                max={90}
                step={1}
                className="flex-1"
              />
              <span className="text-sm font-mono w-16 text-right">{forecastHorizonDays}d</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Trading Cost</Label>
            <div className="flex items-center gap-3 h-10">
              <Slider
                value={[transactionCostBps]}
                onValueChange={(v) => onTransactionCostBpsChange(extractValue(v))}
                min={0}
                max={100}
                step={1}
                className="flex-1"
              />
              <span className="text-sm font-mono w-16 text-right">{transactionCostBps.toFixed(0)} bps</span>
            </div>
          </div>
        </div>
      </CardContent>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CardHeader className="cursor-pointer" onClick={() => setOpen(!open)}>
          <CollapsibleTrigger>
            <div className="flex items-center justify-between w-full">
              <CardTitle>Advanced Settings</CardTitle>
              <span className="text-muted-foreground text-sm">
                {open ? "▲ Collapse" : "▼ Expand"}
              </span>
            </div>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>Risk-Free Rate</Label>
                <div className="flex items-center gap-3">
                  <Slider
                    value={[riskFreeRate * 100]}
                    onValueChange={(v) => onRiskFreeRateChange(extractValue(v) / 100)}
                    min={0}
                    max={15}
                    step={0.1}
                    className="flex-1"
                  />
                  <span className="text-sm font-mono w-14 text-right">
                    {(riskFreeRate * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Max Portfolio Volatility</Label>
                <div className="flex items-center gap-3">
                  <Slider
                    value={[maxVolatility * 100]}
                    onValueChange={(v) => onMaxVolatilityChange(extractValue(v) / 100)}
                    min={5}
                    max={50}
                    step={0.5}
                    className="flex-1"
                  />
                  <span className="text-sm font-mono w-14 text-right">
                    {(maxVolatility * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Min Weight per Asset</Label>
                <div className="flex items-center gap-3">
                  <Slider
                    value={[minWeight * 100]}
                    onValueChange={(v) => onMinWeightChange(extractValue(v) / 100)}
                    min={0}
                    max={20}
                    step={0.5}
                    className="flex-1"
                  />
                  <span className="text-sm font-mono w-14 text-right">
                    {(minWeight * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Max Weight per Asset</Label>
                <div className="flex items-center gap-3">
                  <Slider
                    value={[maxWeight * 100]}
                    onValueChange={(v) => onMaxWeightChange(extractValue(v) / 100)}
                    min={10}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                  <span className="text-sm font-mono w-14 text-right">
                    {(maxWeight * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
