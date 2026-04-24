export const STRATEGY_COLORS = {
  ml_mv: "#818cf8",
  mv: "#f59e0b",
  market: "#34d399",
  unoptimized: "#fb7185",
} as const;

export const STRATEGY_LABELS = {
  ml_mv: "Advisor",
  mv: "MV Only",
  market: "Market (SPY)",
  unoptimized: "Original",
} as const;

export const PIE_COLORS = [
  "#818cf8", "#f59e0b", "#34d399", "#fb7185", "#c084fc",
  "#fbbf24", "#22d3ee", "#f472b6", "#2dd4bf", "#a78bfa",
  "#38bdf8", "#a3e635",
];

export const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "#e4e4e7",
} as const;
