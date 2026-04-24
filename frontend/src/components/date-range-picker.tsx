"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DateRangePickerProps {
  trainingStart: string;
  trainingEnd: string;
  backtestStart: string;
  backtestEnd: string;
  benchmark: string;
  onTrainingStartChange: (v: string) => void;
  onTrainingEndChange: (v: string) => void;
  onBacktestStartChange: (v: string) => void;
  onBacktestEndChange: (v: string) => void;
  onBenchmarkChange: (v: string) => void;
}

export function DateRangePicker({
  trainingStart,
  trainingEnd,
  backtestStart,
  backtestEnd,
  benchmark,
  onTrainingStartChange,
  onTrainingEndChange,
  onBacktestStartChange,
  onBacktestEndChange,
  onBenchmarkChange,
}: DateRangePickerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Date Ranges & Benchmark</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label className="text-sm font-medium text-muted-foreground">
              Training Period
            </Label>
            <div className="flex items-center gap-2">
              <div className="space-y-1 flex-1">
                <Label className="text-xs">Start</Label>
                <Input
                  type="date"
                  value={trainingStart}
                  onChange={(e) => onTrainingStartChange(e.target.value)}
                />
              </div>
              <span className="text-muted-foreground mt-5">→</span>
              <div className="space-y-1 flex-1">
                <Label className="text-xs">End</Label>
                <Input
                  type="date"
                  value={trainingEnd}
                  onChange={(e) => {
                    onTrainingEndChange(e.target.value);
                    onBacktestStartChange(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium text-muted-foreground">
              Backtesting Period
            </Label>
            <div className="flex items-center gap-2">
              <div className="space-y-1 flex-1">
                <Label className="text-xs">Start</Label>
                <Input
                  type="date"
                  value={backtestStart}
                  onChange={(e) => onBacktestStartChange(e.target.value)}
                />
              </div>
              <span className="text-muted-foreground mt-5">→</span>
              <div className="space-y-1 flex-1">
                <Label className="text-xs">End</Label>
                <Input
                  type="date"
                  value={backtestEnd}
                  onChange={(e) => onBacktestEndChange(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Timeline visualization */}
        <div className="pt-2">
          <div className="flex h-3 rounded-full overflow-hidden">
            <div className="bg-blue-500/70 flex-1" title="Training" />
            <div className="bg-orange-500/70 flex-1" title="Backtesting" />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{trainingStart}</span>
            <span className="text-center">{trainingEnd}</span>
            <span>{backtestEnd}</span>
          </div>
          <div className="flex justify-around text-xs mt-0.5">
            <span className="text-blue-400">Training</span>
            <span className="text-orange-400">Backtesting</span>
          </div>
        </div>

        <div className="pt-2">
          <Label className="text-sm">Market Benchmark</Label>
          <Input
            value={benchmark}
            onChange={(e) => onBenchmarkChange(e.target.value.toUpperCase())}
            placeholder="SPY"
            className="w-32 mt-1 font-mono"
          />
        </div>
      </CardContent>
    </Card>
  );
}
