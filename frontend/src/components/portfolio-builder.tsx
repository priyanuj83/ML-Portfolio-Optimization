"use client";

import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Label } from "recharts";
import { PIE_COLORS, TOOLTIP_STYLE } from "@/lib/colors";

interface PortfolioEntry {
  ticker: string;
  amount: number;
}

interface PortfolioBuilderProps {
  entries: PortfolioEntry[];
  onChange: (entries: PortfolioEntry[]) => void;
}

export function PortfolioBuilder({ entries, onChange }: PortfolioBuilderProps) {
  const [tickerInput, setTickerInput] = useState("");
  const [amountInput, setAmountInput] = useState("");

  const total = entries.reduce((sum, e) => sum + e.amount, 0);
  const pieData = entries
    .filter((e) => e.amount > 0)
    .map((e) => ({
      name: e.ticker,
      value: e.amount,
    }));

  function addStock() {
    const ticker = tickerInput.trim().toUpperCase();
    if (!ticker || entries.some((e) => e.ticker === ticker)) return;
    const amt = parseFloat(amountInput) || 0;
    if (amt <= 0) return;
    onChange([...entries, { ticker, amount: amt }]);
    setTickerInput("");
    setAmountInput("");
  }

  function removeStock(index: number) {
    onChange(entries.filter((_, i) => i !== index));
  }

  function updateEntry(index: number, field: "ticker" | "amount", value: string) {
    const updated = [...entries];
    if (field === "ticker") {
      updated[index] = { ...updated[index], ticker: value.toUpperCase() };
    } else {
      updated[index] = { ...updated[index], amount: parseFloat(value) || 0 };
    }
    onChange(updated);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio Holdings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-3">
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Ticker</TableHead>
                    <TableHead>Amount ($)</TableHead>
                    <TableHead className="text-right w-16">Weight</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry, i) => (
                    <TableRow key={i} className="group">
                      <TableCell className="py-1.5 pr-0">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                      </TableCell>
                      <TableCell className="py-1.5">
                        <Input
                          value={entry.ticker}
                          onChange={(e) => updateEntry(i, "ticker", e.target.value)}
                          className="h-8 w-20 font-mono text-sm border-transparent bg-transparent focus:bg-muted/50 focus:border-border"
                        />
                      </TableCell>
                      <TableCell className="py-1.5">
                        <Input
                          type="number"
                          value={entry.amount || ""}
                          onChange={(e) => updateEntry(i, "amount", e.target.value)}
                          className="h-8 w-28 font-mono text-sm tabular-nums border-transparent bg-transparent focus:bg-muted/50 focus:border-border"
                          min={0}
                        />
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-sm tabular-nums text-muted-foreground">
                        {total > 0 ? ((entry.amount / total) * 100).toFixed(1) : "0.0"}%
                      </TableCell>
                      <TableCell className="py-1.5 pl-0">
                        <button
                          onClick={() => removeStock(i)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center gap-2">
              <Input
                value={tickerInput}
                onChange={(e) => setTickerInput(e.target.value)}
                placeholder="Ticker"
                className="w-20 h-8 font-mono text-sm"
                onKeyDown={(e) => e.key === "Enter" && addStock()}
              />
              <Input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Amount"
                className="w-28 h-8 font-mono text-sm"
                min={0}
                onKeyDown={(e) => e.key === "Enter" && addStock()}
              />
              <Button variant="secondary" size="sm" className="h-8 gap-1" onClick={addStock}>
                <Plus className="w-3.5 h-3.5" />
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            {pieData.length > 0 ? (
              <div className="w-full">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                      <Label
                        position="center"
                        content={() => (
                          <text
                            x="50%"
                            y="50%"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            <tspan
                              x="50%"
                              dy="-0.5em"
                              className="fill-muted-foreground"
                              fontSize="11"
                            >
                              Total
                            </tspan>
                            <tspan
                              x="50%"
                              dy="1.4em"
                              className="fill-foreground"
                              fontSize="16"
                              fontWeight="600"
                            >
                              ${total.toLocaleString()}
                            </tspan>
                          </text>
                        )}
                      />
                    </Pie>
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value, name) => [
                        `$${Number(value).toLocaleString()} (${((Number(value) / total) * 100).toFixed(1)}%)`,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <p className="text-center text-xs text-muted-foreground mt-1">
                  {entries.length} stock{entries.length !== 1 && "s"}
                </p>
              </div>
            ) : (
              <div className="text-muted-foreground text-sm">
                Add stocks to see allocation
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
