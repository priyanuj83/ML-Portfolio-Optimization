"use client";

import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface CandidateUniverseProps {
  tickers: string[];
  onChange: (tickers: string[]) => void;
}

const PRESET_TICKERS = ["MSFT", "NVDA", "COST", "UNH", "HD", "V", "GOOGL", "META"];

export function CandidateUniverse({ tickers, onChange }: CandidateUniverseProps) {
  const [input, setInput] = useState("");

  function addTicker(rawTicker: string) {
    const ticker = rawTicker.trim().toUpperCase();
    if (!ticker || tickers.includes(ticker)) return;
    onChange([...tickers, ticker]);
    setInput("");
  }

  function removeTicker(ticker: string) {
    onChange(tickers.filter((item) => item !== ticker));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stocks to Consider</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && addTicker(input)}
              placeholder="Add a stock ticker"
              className="pl-9 font-mono"
            />
          </div>
          <Button type="button" variant="secondary" className="gap-2" onClick={() => addTicker(input)}>
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_TICKERS.map((ticker) => (
            <Button
              key={ticker}
              type="button"
              variant={tickers.includes(ticker) ? "default" : "outline"}
              size="sm"
              className="h-8 font-mono"
              onClick={() => addTicker(ticker)}
              disabled={tickers.includes(ticker)}
            >
              {ticker}
            </Button>
          ))}
        </div>

        {tickers.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {tickers.map((ticker) => (
              <span
                key={ticker}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-mono"
              >
                {ticker}
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => removeTicker(ticker)}
                  aria-label={`Remove ${ticker}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
