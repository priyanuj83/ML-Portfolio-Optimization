import yfinance as yf
import numpy as np
import pandas as pd
from scipy.optimize import minimize


def calculate_weights(stock_dict):
    """
    Calculates the weights for a given stock dictionary
    :param dict stock_dict: A dictionary in the form {'Ticker' : weight, 'Ticker' : weight, ...}
    :return: list of tickers, ndarray[Any, dtype] of weights
    """
    total_investment = sum(stock_dict.values())
    weights = np.array([amount / total_investment for amount in stock_dict.values()])
    tickers = list(stock_dict.keys())
    return tickers, weights


def download_stock_data(tickers, start_date, end_date):
    """
    Downloads data for a list of stock ticker strings
    :param list tickers: list of stock tickers to gather data for
    :param str start_date: start date for download in form 'YYYY-MM-DD'
    :param str end_date: end date for download in form 'YYYY-MM-DD'
    :return: pandas Dataframe with stock data
    """
    return yf.download(tickers, start_date, end_date, progress=False, auto_adjust=True)


def mean_variance_optimization(tickers, start_date, end_date, max_volatility, expected_returns=None, min_weight=0.01, max_weight=0.35, simulations=10000):
    """
    Performs enhanced mean-variance optimization with weight constraints
    :param list tickers: list of stock tickers to optimize weights for
    :param string start_date: start date for analysis in form 'YYYY-MM-DD'
    :param str end_date: end date for analysis in form 'YYYY-MM-DD'
    :param float max_volatility: maximum annualized volatility
    :param float expected_returns: Optional input for expected returns of a stock
    :param float min_weight: minimum weight for each stock ticker
    :param float max_weight: maximum weight for each stock ticker
    :param int simulations: number of Monte Carlo simulations
    :return: optimal weights for each ticker
    """
    data = download_stock_data(tickers, start_date, end_date)['Close']
    if isinstance(data, pd.Series):
        data = data.to_frame(name=tickers[0])
    data = data.reindex(columns=tickers)
    daily_returns = data.pct_change().dropna()

    if expected_returns is None:
        # Calculate expected returns from historical data
        expected_returns = daily_returns.mean() * 252
    expected_returns = np.asarray(expected_returns, dtype=float)

    covariance = daily_returns.cov().values
    n_assets = len(tickers)

    if n_assets * min_weight > 1 or n_assets * max_weight < 1:
        raise ValueError("Weight bounds are infeasible for the selected number of assets.")

    def annual_volatility(weights):
        return np.sqrt(np.dot(weights.T, np.dot(covariance, weights))) * np.sqrt(252)

    def negative_sharpe(weights):
        volatility = annual_volatility(weights)
        if volatility <= 0:
            return 1e6
        annual_return = np.sum(weights * expected_returns)
        return -(annual_return / volatility)

    constraints = [
        {"type": "eq", "fun": lambda w: np.sum(w) - 1},
        {"type": "ineq", "fun": lambda w: max_volatility - annual_volatility(w)},
    ]
    bounds = [(min_weight, max_weight) for _ in range(n_assets)]

    equal_weights = np.ones(n_assets) / n_assets
    if np.any(equal_weights < min_weight) or np.any(equal_weights > max_weight):
        equal_weights = np.clip(equal_weights, min_weight, max_weight)
        equal_weights = equal_weights / equal_weights.sum()

    result = minimize(
        negative_sharpe,
        equal_weights,
        method="SLSQP",
        bounds=bounds,
        constraints=constraints,
        options={"maxiter": 1000, "ftol": 1e-10},
    )

    if not result.success:
        raise ValueError(result.message)

    weights = np.clip(result.x, 0, 1)
    weights = weights / weights.sum()
    return weights
