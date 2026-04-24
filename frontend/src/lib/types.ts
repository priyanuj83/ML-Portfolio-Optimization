export interface OptimizeRequest {
  portfolio: Record<string, number>;
  candidate_tickers: string[];
  cash_available: number;
  risk_profile: "conservative" | "balanced" | "aggressive";
  rebalance_frequency: "monthly" | "quarterly";
  forecast_horizon_days: number;
  transaction_cost_bps: number;
  market_benchmark: string;
  training_start: string;
  training_end: string;
  backtest_start: string;
  backtest_end: string;
  risk_free_rate: number;
  max_volatility: number;
  min_weight: number;
  max_weight: number;
}

export interface MLModelResult {
  ticker: string;
  best_model: string;
  r_squared: number;
  rmse: number;
  expected_return: number;
  confidence: number;
  risk_score: number;
  horizon_days: number;
}

export interface StrategyMetrics {
  sharpe: number;
  sortino: number;
  info_ratio: number;
  total_return: number;
  annualized_return: number;
  volatility: number;
  max_drawdown: number;
}

export interface CumulativeReturns {
  dates: string[];
  ml_mv: number[];
  mv: number[];
  market: number[];
  unoptimized: number[];
}

export interface OptimizeResponse {
  weights: Record<string, Record<string, number>>;
  cumulative_returns: CumulativeReturns;
  metrics: Record<string, StrategyMetrics>;
  ml_models: MLModelResult[];
  recommendations: Recommendation[];
  recommendation_summary: RecommendationSummary;
  advisor_profile: AdvisorProfile;
}

export interface Recommendation {
  ticker: string;
  action: "BUY" | "INCREASE" | "HOLD" | "REDUCE" | "SELL";
  current_weight: number;
  target_weight: number;
  current_amount: number;
  target_amount: number;
  trade_amount: number;
  expected_return: number;
  confidence: number;
  risk_score: number;
  reason: string;
}

export interface RecommendationSummary {
  buy: number;
  increase: number;
  hold: number;
  reduce: number;
  sell: number;
}

export interface AdvisorProfile {
  total_current_value: number;
  investable_value: number;
  cash_available: number;
  risk_profile: string;
  forecast_horizon_days: number;
  rebalance_frequency: string;
  estimated_transaction_cost: number;
}
