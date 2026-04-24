from pydantic import BaseModel, Field
from typing import Dict, List


class OptimizeRequest(BaseModel):
    portfolio: Dict[str, float] = Field(
        ..., description="Mapping of ticker symbol to dollar amount invested"
    )
    candidate_tickers: List[str] = Field(default_factory=list)
    cash_available: float = Field(default=0.0, ge=0.0)
    risk_profile: str = Field(default="balanced")
    rebalance_frequency: str = Field(default="monthly")
    forecast_horizon_days: int = Field(default=21, ge=5, le=252)
    transaction_cost_bps: float = Field(default=10.0, ge=0.0, le=500.0)
    market_benchmark: str = Field(default="SPY")
    training_start: str = Field(default="2013-11-27")
    training_end: str = Field(default="2018-11-27")
    backtest_start: str = Field(default="2018-11-27")
    backtest_end: str = Field(default="2023-11-27")
    risk_free_rate: float = Field(default=0.04, ge=0.0, le=1.0)
    max_volatility: float = Field(default=0.225, ge=0.01, le=1.0)
    min_weight: float = Field(default=0.0, ge=0.0, le=1.0)
    max_weight: float = Field(default=0.25, ge=0.0, le=1.0)


class MLModelResult(BaseModel):
    ticker: str
    best_model: str
    r_squared: float
    rmse: float
    expected_return: float
    confidence: float
    risk_score: float
    horizon_days: int


class StrategyMetrics(BaseModel):
    sharpe: float
    sortino: float
    info_ratio: float
    total_return: float
    annualized_return: float
    volatility: float
    max_drawdown: float


class CumulativeReturns(BaseModel):
    dates: List[str]
    ml_mv: List[float]
    mv: List[float]
    market: List[float]
    unoptimized: List[float]


class Recommendation(BaseModel):
    ticker: str
    action: str
    current_weight: float
    target_weight: float
    current_amount: float
    target_amount: float
    trade_amount: float
    expected_return: float
    confidence: float
    risk_score: float
    reason: str


class RecommendationSummary(BaseModel):
    buy: int
    increase: int
    hold: int
    reduce: int
    sell: int


class AdvisorProfile(BaseModel):
    total_current_value: float
    investable_value: float
    cash_available: float
    risk_profile: str
    forecast_horizon_days: int
    rebalance_frequency: str
    estimated_transaction_cost: float


class OptimizeResponse(BaseModel):
    weights: Dict[str, Dict[str, float]]
    cumulative_returns: CumulativeReturns
    metrics: Dict[str, StrategyMetrics]
    ml_models: List[MLModelResult]
    recommendations: List[Recommendation]
    recommendation_summary: RecommendationSummary
    advisor_profile: AdvisorProfile
