"use client";

import { useEffect, useRef, useState } from "react";
import { createChart, IChartApi, ISeriesApi, LineSeries } from "lightweight-charts";
import { CumulativeReturns } from "@/lib/types";
import { STRATEGY_COLORS, STRATEGY_LABELS } from "@/lib/colors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CumulativeChartProps {
  data: CumulativeReturns;
}

const SERIES_CONFIG = [
  { key: "ml_mv" as const, label: STRATEGY_LABELS.ml_mv, color: STRATEGY_COLORS.ml_mv },
  { key: "mv" as const, label: STRATEGY_LABELS.mv, color: STRATEGY_COLORS.mv },
  { key: "market" as const, label: STRATEGY_LABELS.market, color: STRATEGY_COLORS.market },
  { key: "unoptimized" as const, label: STRATEGY_LABELS.unoptimized, color: STRATEGY_COLORS.unoptimized },
];

export function CumulativeChart({ data }: CumulativeChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [visibility, setVisibility] = useState<Record<string, boolean>>({
    ml_mv: true,
    mv: true,
    market: true,
    unoptimized: true,
  });
  const seriesRefs = useRef<Record<string, ISeriesApi<"Line">>>({});

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: "transparent" },
        textColor: "#71717a",
        fontFamily: "var(--font-geist-mono), monospace",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.03)" },
        horzLines: { color: "rgba(255,255,255,0.03)" },
      },
      crosshair: {
        mode: 0,
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
      },
      width: containerRef.current.clientWidth,
      height: 400,
    });

    chartRef.current = chart;

    for (const config of SERIES_CONFIG) {
      const series = chart.addSeries(LineSeries, {
        color: config.color,
        lineWidth: 2,
        priceFormat: { type: "custom", formatter: (v: number) => v.toFixed(2) + "%" },
        crosshairMarkerRadius: 4,
      });

      const seriesData = data[config.key].map((value, i) => ({
        time: data.dates[i] as string,
        value,
      }));

      series.setData(seriesData);
      seriesRefs.current[config.key] = series;
    }

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [data]);

  function toggleSeries(key: string) {
    const newVisibility = { ...visibility, [key]: !visibility[key] };
    setVisibility(newVisibility);
    const series = seriesRefs.current[key];
    if (series) {
      series.applyOptions({ visible: newVisibility[key] });
    }
  }

  return (
    <Card className="col-span-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Cumulative Returns</CardTitle>
        <div className="flex gap-4 flex-wrap">
          {SERIES_CONFIG.map((config) => (
            <button
              key={config.key}
              onClick={() => toggleSeries(config.key)}
              className={`flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80 ${
                visibility[config.key] ? "opacity-100" : "opacity-30"
              }`}
            >
              <span
                className="w-3 h-0.5 inline-block rounded"
                style={{ backgroundColor: config.color }}
              />
              <span className="text-muted-foreground">{config.label}</span>
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div ref={containerRef} />
      </CardContent>
    </Card>
  );
}
