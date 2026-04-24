"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useResultsStore } from "@/lib/store";
import { CumulativeChart } from "@/components/cumulative-chart";
import { MetricsTable } from "@/components/metrics-table";
import { WeightsChart } from "@/components/weights-chart";
import { MLInsightsTable } from "@/components/ml-insights-table";
import { RecommendationSummary } from "@/components/recommendation-summary";
import { RecommendationsTable } from "@/components/recommendations-table";

export default function ResultsPage() {
  const router = useRouter();
  const results = useResultsStore((s) => s.results);

  useEffect(() => {
    if (!results) {
      router.replace("/");
    }
  }, [results, router]);

  if (!results) return null;

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Advisor Recommendations
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {results.advisor_profile.risk_profile} profile across {Object.keys(results.weights.original).length} assets
              {" "}with {results.advisor_profile.forecast_horizon_days}-day forecasts
            </p>
          </div>
          <Link href="/">
            <Button variant="outline">Back to Configuration</Button>
          </Link>
        </div>

        <RecommendationSummary
          summary={results.recommendation_summary}
          profile={results.advisor_profile}
        />

        <RecommendationsTable recommendations={results.recommendations} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WeightsChart weights={results.weights} />
          <MetricsTable metrics={results.metrics} />
        </div>

        <CumulativeChart data={results.cumulative_returns} />

        <MLInsightsTable models={results.ml_models} />
      </div>
    </main>
  );
}
