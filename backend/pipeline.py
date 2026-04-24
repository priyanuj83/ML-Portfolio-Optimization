import sys
import os
import numpy as np
import pandas as pd

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import mean_variance_optimization as mv
import machine_learning_strategies as mls
import black_litterman_model as bl
import portfolio_statistics as ps

from schemas import (
    OptimizeRequest,
    OptimizeResponse,
    MLModelResult,
    StrategyMetrics,
    CumulativeReturns,
    Recommendation,
    RecommendationSummary,
    AdvisorProfile,
)


RISK_PROFILE_SETTINGS = {
    "conservative": {"max_volatility": 0.16, "max_weight": 0.18},
    "balanced": {"max_volatility": 0.225, "max_weight": 0.25},
    "aggressive": {"max_volatility": 0.35, "max_weight": 0.4},
}


def _safe_mv_optimize(tickers, start, end, max_vol, expected_returns=None, min_w=0.01, max_w=0.35):
    """Run MV optimization with a clear error when no feasible portfolio exists."""
    try:
        return mv.mean_variance_optimization(
            tickers, start, end, max_vol,
            expected_returns=expected_returns,
            min_weight=min_w,
            max_weight=max_w,
        )
    except (ValueError, KeyError) as exc:
        raise ValueError(
            f"No feasible portfolio found with max volatility {max_vol*100:.1f}% "
            f"and weight bounds [{min_w*100:.1f}%, {max_w*100:.1f}%]. "
            f"Try increasing the max volatility or narrowing the weight range."
        ) from exc


def _normalize_ticker(ticker: str) -> str:
    return ticker.strip().upper()


def _build_universe(config: OptimizeRequest):
    current = {
        _normalize_ticker(ticker): float(amount)
        for ticker, amount in config.portfolio.items()
        if ticker and amount > 0
    }
    candidates = [
        _normalize_ticker(ticker)
        for ticker in config.candidate_tickers
        if ticker and _normalize_ticker(ticker) not in current
    ]
    universe = list(dict.fromkeys([*current.keys(), *candidates]))
    return current, universe


def _risk_adjusted_score(expected_return, confidence, risk_score):
    return expected_return * confidence - 0.01 * risk_score


def _build_recommendations(
    tickers,
    current_amounts,
    target_weights,
    ml_results_by_ticker,
    investable_value,
    transaction_cost_bps,
):
    current_total = sum(current_amounts.values())
    recommendations = []
    estimated_cost = 0.0

    for ticker, target_weight in zip(tickers, target_weights):
        current_amount = float(current_amounts.get(ticker, 0.0))
        current_weight = current_amount / current_total if current_total > 0 else 0.0
        target_amount = float(target_weight * investable_value)
        trade_amount = target_amount - current_amount
        abs_trade = abs(trade_amount)
        estimated_cost += abs_trade * (transaction_cost_bps / 10000)

        ml_result = ml_results_by_ticker[ticker]
        score = _risk_adjusted_score(
            ml_result["expected_return"],
            ml_result["confidence"],
            ml_result["risk_score"],
        )
        weight_gap = target_weight - current_weight

        if target_weight < 0.005 and current_weight > 0.005:
            action = "SELL"
        elif current_weight == 0 and target_weight >= 0.02:
            action = "BUY"
        elif weight_gap >= 0.025:
            action = "INCREASE"
        elif weight_gap <= -0.025:
            action = "REDUCE"
        else:
            action = "HOLD"

        if action == "BUY":
            reason = (
                f"The model forecasts a positive forward return and the optimizer assigns "
                f"{target_weight*100:.1f}% target weight under the selected risk profile."
            )
        elif action == "INCREASE":
            reason = (
                f"The target allocation is above the current weight because the forecast "
                f"and risk-adjusted score are favorable."
            )
        elif action == "SELL":
            reason = (
                f"The optimizer assigns almost no target weight after considering forecast, "
                f"risk, and diversification constraints."
            )
        elif action == "REDUCE":
            reason = (
                f"The current position is above the recommended target weight, so the "
                f"advisor trims exposure while keeping the position in the portfolio."
            )
        else:
            reason = (
                f"The current allocation is close to the target weight, so no material "
                f"trade is recommended."
            )

        if score < 0 and action in {"BUY", "INCREASE"}:
            reason = "The optimizer keeps this position for diversification, but forecast confidence is limited."

        recommendations.append(
            Recommendation(
                ticker=ticker,
                action=action,
                current_weight=round(float(current_weight), 4),
                target_weight=round(float(target_weight), 4),
                current_amount=round(current_amount, 2),
                target_amount=round(target_amount, 2),
                trade_amount=round(trade_amount, 2),
                expected_return=round(float(ml_result["expected_return"]), 4),
                confidence=round(float(ml_result["confidence"]), 4),
                risk_score=round(float(ml_result["risk_score"]), 4),
                reason=reason,
            )
        )

    action_order = {"BUY": 0, "INCREASE": 1, "HOLD": 2, "REDUCE": 3, "SELL": 4}
    recommendations.sort(key=lambda r: (action_order.get(r.action, 99), -abs(r.trade_amount)))
    return recommendations, estimated_cost


def _build_summary(recommendations):
    counts = {key: 0 for key in ["BUY", "INCREASE", "HOLD", "REDUCE", "SELL"]}
    for recommendation in recommendations:
        counts[recommendation.action] = counts.get(recommendation.action, 0) + 1
    return RecommendationSummary(
        buy=counts["BUY"],
        increase=counts["INCREASE"],
        hold=counts["HOLD"],
        reduce=counts["REDUCE"],
        sell=counts["SELL"],
    )


def run_optimization(config: OptimizeRequest) -> OptimizeResponse:
    current_amounts, tickers = _build_universe(config)
    current_value = sum(current_amounts.values())
    investable_value = current_value + float(config.cash_available)

    risk_profile = config.risk_profile.lower()
    max_volatility = config.max_volatility
    max_weight = max(config.max_weight, (1 / len(tickers)) + 0.001)
    min_weight = config.min_weight

    weights = np.array([
        current_amounts.get(ticker, 0.0) / current_value if current_value > 0 else 0.0
        for ticker in tickers
    ])

    optimized_weights_mv = _safe_mv_optimize(
        tickers,
        config.training_start,
        config.training_end,
        max_volatility,
        min_w=min_weight,
        max_w=max_weight,
    )

    investor_views = {}
    view_confidences = {}
    ml_model_results = []
    ml_results_by_ticker = {}

    for ticker in tickers:
        pred, conf, model_name, results = mls.generate_investor_views(
            ticker,
            config.training_start,
            config.training_end,
            horizon_days=config.forecast_horizon_days,
            benchmark_ticker=config.market_benchmark,
        )
        annualized_pred = pred * (252 / config.forecast_horizon_days)
        investor_views[ticker] = pred
        view_confidences[ticker] = conf
        model_rmse = float(results[model_name]["rmse"])
        risk_score = abs(model_rmse) / max(abs(pred), 0.01)
        ml_results_by_ticker[ticker] = {
            "expected_return": pred,
            "annualized_expected_return": annualized_pred,
            "confidence": conf,
            "risk_score": risk_score,
        }
        ml_model_results.append(
            MLModelResult(
                ticker=ticker,
                best_model=model_name,
                r_squared=round(conf, 4),
                rmse=round(model_rmse, 4),
                expected_return=round(float(pred), 4),
                confidence=round(float(conf), 4),
                risk_score=round(float(risk_score), 4),
                horizon_days=config.forecast_horizon_days,
            )
        )

    market_caps = bl.get_market_caps(tickers)
    market_representation = [config.market_benchmark]
    index_data = mv.download_stock_data(
        market_representation, config.training_start, config.training_end
    )
    index_close = index_data["Close"].squeeze()
    index_return = index_close.pct_change().dropna().mean() * 252

    market_returns = bl.get_market_returns(market_caps, index_return)
    investor_views_annualized = {
        ticker: ml_results_by_ticker[ticker]["annualized_expected_return"]
        for ticker in tickers
    }

    historical_data = mv.download_stock_data(
        tickers, config.training_start, config.training_end
    )
    predicted_returns = bl.black_litterman_adjustment(
        market_returns, investor_views_annualized, view_confidences, historical_data
    )
    predicted_returns_dict = dict(zip(tickers, predicted_returns))
    adjusted_returns_vector = np.array(
        [predicted_returns_dict[t] for t in tickers]
    )

    optimized_weights_ml_mv = _safe_mv_optimize(
        tickers,
        config.training_start,
        config.training_end,
        max_volatility,
        expected_returns=adjusted_returns_vector,
        min_w=min_weight,
        max_w=max_weight,
    )

    # --- Backtesting ---
    historical_data_backtest = mv.download_stock_data(
        tickers, config.backtest_start, config.backtest_end
    )
    daily_returns_backtest = historical_data_backtest["Close"].pct_change()
    if isinstance(daily_returns_backtest, pd.Series):
        daily_returns_backtest = daily_returns_backtest.to_frame(name=tickers[0])
    daily_returns_backtest = daily_returns_backtest.reindex(columns=tickers).dropna(how="all")

    portfolio_returns_ml_mv = daily_returns_backtest.dot(optimized_weights_ml_mv)
    cumulative_ml_mv = (1 + portfolio_returns_ml_mv).cumprod()

    portfolio_returns_mv = daily_returns_backtest.dot(optimized_weights_mv)
    cumulative_mv = (1 + portfolio_returns_mv).cumprod()

    market_data = mv.download_stock_data(
        market_representation, config.backtest_start, config.backtest_end
    )["Close"].squeeze()
    mkt_returns = market_data.pct_change()
    cumulative_market = (1 + mkt_returns).cumprod()

    portfolio_returns_unopt = daily_returns_backtest.dot(weights)
    cumulative_unopt = (1 + portfolio_returns_unopt).cumprod()

    # Percentage gain
    cum_ml_mv_pct = (cumulative_ml_mv - 1) * 100
    cum_mv_pct = (cumulative_mv - 1) * 100
    cum_market_pct = (cumulative_market - 1) * 100
    cum_unopt_pct = (cumulative_unopt - 1) * 100

    dates = [d.strftime("%Y-%m-%d") for d in cum_ml_mv_pct.dropna().index]
    cum_ml_mv_clean = cum_ml_mv_pct.dropna()
    cum_mv_clean = cum_mv_pct.dropna()
    cum_market_clean = cum_market_pct.dropna()
    cum_unopt_clean = cum_unopt_pct.dropna()

    cumulative_returns = CumulativeReturns(
        dates=dates,
        ml_mv=[round(float(v), 4) for v in cum_ml_mv_clean.values],
        mv=[round(float(v), 4) for v in cum_mv_clean.reindex(cum_ml_mv_clean.index, method="ffill").fillna(0).values],
        market=[round(float(v), 4) for v in cum_market_clean.reindex(cum_ml_mv_clean.index, method="ffill").fillna(0).values],
        unoptimized=[round(float(v), 4) for v in cum_unopt_clean.reindex(cum_ml_mv_clean.index, method="ffill").fillna(0).values],
    )

    # --- Metrics ---
    rfr = config.risk_free_rate

    def build_metrics(port_ret, label_return_series):
        port_ret = port_ret.dropna()
        sharpe = ps.sharpe_ratio(port_ret, rfr)
        sortino = ps.sortino_ratio(port_ret, rfr)
        ir = ps.information_ratio(port_ret, mkt_returns)
        total = float(label_return_series.iloc[-1])
        return StrategyMetrics(
            sharpe=round(float(sharpe), 2),
            sortino=round(float(sortino), 2),
            info_ratio=round(float(ir), 2),
            total_return=round(total, 2),
            annualized_return=round(ps.annualized_return(port_ret) * 100, 2),
            volatility=round(ps.annualized_volatility(port_ret) * 100, 2),
            max_drawdown=round(ps.max_drawdown(port_ret) * 100, 2),
        )

    metrics = {
        "ml_mv": build_metrics(portfolio_returns_ml_mv, cum_ml_mv_pct),
        "mv": build_metrics(portfolio_returns_mv, cum_mv_pct),
        "market": build_metrics(mkt_returns, cum_market_pct),
        "unoptimized": build_metrics(portfolio_returns_unopt, cum_unopt_pct),
    }

    # --- Weights ---
    weight_data = {
        "original": {t: round(float(w), 4) for t, w in zip(tickers, weights)},
        "mv_optimized": {t: round(float(w), 4) for t, w in zip(tickers, optimized_weights_mv)},
        "ml_mv_optimized": {t: round(float(w), 4) for t, w in zip(tickers, optimized_weights_ml_mv)},
    }

    recommendations, estimated_transaction_cost = _build_recommendations(
        tickers,
        current_amounts,
        optimized_weights_ml_mv,
        ml_results_by_ticker,
        investable_value,
        config.transaction_cost_bps,
    )

    return OptimizeResponse(
        weights=weight_data,
        cumulative_returns=cumulative_returns,
        metrics=metrics,
        ml_models=ml_model_results,
        recommendations=recommendations,
        recommendation_summary=_build_summary(recommendations),
        advisor_profile=AdvisorProfile(
            total_current_value=round(current_value, 2),
            investable_value=round(investable_value, 2),
            cash_available=round(float(config.cash_available), 2),
            risk_profile=risk_profile,
            forecast_horizon_days=config.forecast_horizon_days,
            rebalance_frequency=config.rebalance_frequency,
            estimated_transaction_cost=round(float(estimated_transaction_cost), 2),
        ),
    )
