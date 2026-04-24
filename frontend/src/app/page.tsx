"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PortfolioBuilder } from "@/components/portfolio-builder";
import { DateRangePicker } from "@/components/date-range-picker";
import { RiskSettings } from "@/components/risk-settings";
import { LoadingStepper } from "@/components/loading-stepper";
import { CandidateUniverse } from "@/components/candidate-universe";
import { useResultsStore } from "@/lib/store";
import { runOptimization } from "@/lib/api";

const DEFAULT_PORTFOLIO = [
  { ticker: "AAPL", amount: 1500 },
  { ticker: "JNJ", amount: 1200 },
  { ticker: "PG", amount: 800 },
  { ticker: "JPM", amount: 1300 },
  { ticker: "XOM", amount: 700 },
  { ticker: "MMM", amount: 600 },
  { ticker: "SO", amount: 500 },
  { ticker: "VZ", amount: 600 },
  { ticker: "NKE", amount: 1000 },
  { ticker: "DD", amount: 800 },
];

export default function HomePage() {
  const router = useRouter();
  const { setResults, setLoading, setLoadingStep, isLoading } =
    useResultsStore();

  const [entries, setEntries] = useState(DEFAULT_PORTFOLIO);
  const [candidateTickers, setCandidateTickers] = useState(["MSFT", "NVDA", "COST", "UNH"]);
  const [cashAvailable, setCashAvailable] = useState(2000);
  const [riskProfile, setRiskProfile] = useState<"conservative" | "balanced" | "aggressive">("balanced");
  const [rebalanceFrequency, setRebalanceFrequency] = useState<"monthly" | "quarterly">("monthly");
  const [forecastHorizonDays, setForecastHorizonDays] = useState(21);
  const [transactionCostBps, setTransactionCostBps] = useState(10);
  const [trainingStart, setTrainingStart] = useState("2013-11-27");
  const [trainingEnd, setTrainingEnd] = useState("2018-11-27");
  const [backtestStart, setBacktestStart] = useState("2018-11-27");
  const [backtestEnd, setBacktestEnd] = useState("2023-11-27");
  const [benchmark, setBenchmark] = useState("SPY");
  const [riskFreeRate, setRiskFreeRate] = useState(0.04);
  const [maxVolatility, setMaxVolatility] = useState(0.225);
  const [minWeight, setMinWeight] = useState(0);
  const [maxWeight, setMaxWeight] = useState(0.25);

  function handleRiskProfileChange(profile: "conservative" | "balanced" | "aggressive") {
    setRiskProfile(profile);
    if (profile === "conservative") {
      setMaxVolatility(0.16);
      setMaxWeight(0.18);
    } else if (profile === "aggressive") {
      setMaxVolatility(0.35);
      setMaxWeight(0.4);
    } else {
      setMaxVolatility(0.225);
      setMaxWeight(0.25);
    }
  }

  async function handleOptimize() {
    const validEntries = entries.filter((e) => e.ticker && e.amount > 0);
    if (validEntries.length < 2) {
      toast.error("Portfolio must contain at least 2 stocks with positive amounts.");
      return;
    }
    if (minWeight >= maxWeight) {
      toast.error("Min weight must be less than max weight.");
      return;
    }
    if (trainingEnd >= backtestEnd) {
      toast.error("Training end date must be before backtest end date.");
      return;
    }

    const portfolio: Record<string, number> = {};
    for (const e of validEntries) {
      portfolio[e.ticker] = e.amount;
    }

    setLoading(true);
    setLoadingStep(0);

    try {
      const result = await runOptimization({
        portfolio,
        candidate_tickers: candidateTickers,
        cash_available: cashAvailable,
        risk_profile: riskProfile,
        rebalance_frequency: rebalanceFrequency,
        forecast_horizon_days: forecastHorizonDays,
        transaction_cost_bps: transactionCostBps,
        market_benchmark: benchmark,
        training_start: trainingStart,
        training_end: trainingEnd,
        backtest_start: backtestStart,
        backtest_end: backtestEnd,
        risk_free_rate: riskFreeRate,
        max_volatility: maxVolatility,
        min_weight: minWeight,
        max_weight: maxWeight,
      });
      setResults(result);
      router.push("/results");
    } catch (err) {
      setLoading(false);
      toast.error(err instanceof Error ? err.message : "Optimization failed");
    }
  }

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            AI Portfolio Rebalancing Advisor
          </h1>
          <p className="text-muted-foreground">
            Get buy, sell, hold, and rebalance recommendations from ML forecasts,
            Black-Litterman optimization, and risk-aware backtesting.
          </p>
        </div>

        <PortfolioBuilder entries={entries} onChange={setEntries} />

        <CandidateUniverse tickers={candidateTickers} onChange={setCandidateTickers} />

        <RiskSettings
          cashAvailable={cashAvailable}
          riskProfile={riskProfile}
          rebalanceFrequency={rebalanceFrequency}
          forecastHorizonDays={forecastHorizonDays}
          transactionCostBps={transactionCostBps}
          riskFreeRate={riskFreeRate}
          maxVolatility={maxVolatility}
          minWeight={minWeight}
          maxWeight={maxWeight}
          onCashAvailableChange={setCashAvailable}
          onRiskProfileChange={handleRiskProfileChange}
          onRebalanceFrequencyChange={setRebalanceFrequency}
          onForecastHorizonDaysChange={setForecastHorizonDays}
          onTransactionCostBpsChange={setTransactionCostBps}
          onRiskFreeRateChange={setRiskFreeRate}
          onMaxVolatilityChange={setMaxVolatility}
          onMinWeightChange={setMinWeight}
          onMaxWeightChange={setMaxWeight}
        />

        <DateRangePicker
          trainingStart={trainingStart}
          trainingEnd={trainingEnd}
          backtestStart={backtestStart}
          backtestEnd={backtestEnd}
          benchmark={benchmark}
          onTrainingStartChange={setTrainingStart}
          onTrainingEndChange={setTrainingEnd}
          onBacktestStartChange={setBacktestStart}
          onBacktestEndChange={setBacktestEnd}
          onBenchmarkChange={setBenchmark}
        />

        <Button
          size="lg"
          className="w-full text-lg h-14 font-semibold"
          onClick={handleOptimize}
          disabled={isLoading}
        >
          {isLoading ? "Building Recommendations..." : "Generate Recommendations"}
        </Button>
      </div>

      <LoadingStepper />
    </main>
  );
}
