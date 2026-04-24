"use client";

import { useEffect } from "react";
import { useResultsStore } from "@/lib/store";

const STEPS = [
  "Downloading market data",
  "Training return forecasts",
  "Optimizing target weights",
  "Generating recommendations",
];

const STEP_DURATIONS = [3000, 8000, 5000, 4000];

export function LoadingStepper() {
  const { isLoading, loadingStep, setLoadingStep } = useResultsStore();

  useEffect(() => {
    if (!isLoading) return;

    if (loadingStep >= STEPS.length) return;

    const timer = setTimeout(() => {
      if (loadingStep < STEPS.length - 1) {
        setLoadingStep(loadingStep + 1);
      }
    }, STEP_DURATIONS[loadingStep]);

    return () => clearTimeout(timer);
  }, [isLoading, loadingStep, setLoadingStep]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-card border border-border rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <h2 className="text-lg font-semibold mb-6 text-center">
          Building Advisor Recommendations
        </h2>
        <div className="space-y-4">
          {STEPS.map((step, i) => {
            const isActive = i === loadingStep;
            const isDone = i < loadingStep;
            return (
              <div key={i} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  {isDone ? (
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-xs text-white">
                      ✓
                    </div>
                  ) : isActive ? (
                    <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-muted" />
                  )}
                </div>
                <span
                  className={
                    isDone
                      ? "text-green-400"
                      : isActive
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                  }
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-6">
          This may take a minute...
        </p>
      </div>
    </div>
  );
}
