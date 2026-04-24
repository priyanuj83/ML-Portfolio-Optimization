# AI Portfolio Rebalancing Advisor

This project is a full-stack portfolio decision-support application for a Master's capstone. It recommends which stocks to **buy**, **increase**, **hold**, **reduce**, or **sell** by combining machine-learning return forecasts, Black-Litterman expected-return adjustment, constrained mean-variance optimization, and historical backtesting.

The goal is not to claim perfect stock prediction. The system produces data-driven rebalancing recommendations from historical market data, forecast confidence, risk constraints, and the user's current holdings.

## What The App Does

Users enter:

- Current stock holdings and dollar amounts
- Candidate stocks to consider buying
- Cash available to invest
- Risk profile: conservative, balanced, or aggressive
- Forecast horizon, transaction cost assumption, benchmark, and date ranges

The app returns:

- Buy, increase, hold, reduce, and sell recommendations
- Target portfolio weights and target dollar amounts
- Trade amounts for each ticker
- Forecasted forward return, confidence, and risk score
- Backtested cumulative returns versus the original portfolio, market benchmark, and mean-variance-only portfolio
- Sharpe ratio, Sortino ratio, information ratio, annualized return, volatility, and max drawdown

## Architecture

```text
ML-Portfolio-Optimization/
├── main.py                          # Original standalone CLI workflow
├── mean_variance_optimization.py    # Constrained mean-variance optimizer
├── machine_learning_strategies.py   # Forward-return forecasting models
├── black_litterman_model.py         # Black-Litterman expected-return adjustment
├── portfolio_statistics.py          # Portfolio performance metrics
├── factor_analysis.py               # Fama-French factor analysis prototype
├── backend/
│   ├── main.py                      # FastAPI app
│   ├── pipeline.py                  # Advisor workflow orchestration
│   ├── schemas.py                   # API request and response models
│   └── requirements.txt             # Backend dependencies
└── frontend/
    ├── package.json                 # Next.js dependencies and scripts
    └── src/
        ├── app/
        │   ├── page.tsx             # Advisor setup page
        │   └── results/page.tsx     # Recommendation dashboard
        ├── components/              # UI, charts, recommendation tables
        └── lib/                     # API client, types, store, utilities
```

## Modeling Workflow

1. Download historical adjusted price data with `yfinance`.
2. Build return, momentum, volatility, moving-average gap, drawdown, and beta-style features.
3. Train tree-based forecasting models with walk-forward validation.
4. Predict forward returns over the selected forecast horizon.
5. Convert ML forecasts into Black-Litterman views with confidence scores.
6. Run constrained mean-variance optimization to produce target weights.
7. Compare target weights against current weights.
8. Generate buy, increase, hold, reduce, or sell recommendations.
9. Backtest the recommended allocation against baselines.

## Tech Stack

Backend:

- Python 3.9+
- FastAPI
- Pydantic
- pandas, NumPy, SciPy
- scikit-learn
- yfinance

Frontend:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- Recharts
- Lightweight Charts
- Zustand

## Prerequisites

- Python 3.9 or newer
- Node.js 18 or newer
- npm
- Internet access for `yfinance` market data

## Setup

Clone the repository:

```bash
git clone https://github.com/priyanuj83/ML-Portfolio-Optimization.git
cd ML-Portfolio-Optimization
```

Create and activate the Python environment:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

Create the frontend environment file:

```bash
printf 'NEXT_PUBLIC_API_URL=http://localhost:8000\n' > frontend/.env.local
```

## Running The App

Start the backend API:

```bash
cd backend
../venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
```

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:3000
```

Backend health check:

```bash
curl http://127.0.0.1:8000/api/health
```

Expected response:

```json
{"status":"ok"}
```

## Using The Advisor

1. Enter current holdings and dollar amounts.
2. Add candidate stocks the system should consider for possible buys.
3. Enter available cash.
4. Choose a risk profile.
5. Adjust forecast horizon, trading cost, benchmark, or date ranges if needed.
6. Click **Generate Recommendations**.
7. Review the recommendation table, target allocation chart, performance metrics, cumulative returns, and model insight table.

Recommendation labels:

- **BUY**: the stock is not currently owned and receives a meaningful target allocation.
- **INCREASE**: the current position is below the target allocation.
- **HOLD**: the current position is close to the target allocation.
- **REDUCE**: the current position is above the target allocation.
- **SELL**: the optimizer assigns little or no target allocation.

## API Endpoint

The main endpoint is:

```text
POST /api/optimize
```

Example request:

```json
{
  "portfolio": {
    "AAPL": 1500,
    "JNJ": 1200,
    "PG": 800,
    "JPM": 1300
  },
  "candidate_tickers": ["MSFT", "NVDA", "COST"],
  "cash_available": 2000,
  "risk_profile": "balanced",
  "rebalance_frequency": "monthly",
  "forecast_horizon_days": 31,
  "transaction_cost_bps": 15,
  "market_benchmark": "SPY",
  "training_start": "2013-11-27",
  "training_end": "2018-11-27",
  "backtest_start": "2018-11-27",
  "backtest_end": "2023-11-27",
  "risk_free_rate": 0.04,
  "max_volatility": 0.225,
  "min_weight": 0,
  "max_weight": 0.25
}
```

The response includes weights, cumulative returns, metrics, ML model results, recommendation summary, and per-ticker trade recommendations.

## Validation

Useful checks:

```bash
PYTHONPYCACHEPREFIX=/tmp/codex_pycache ./venv/bin/python -m py_compile \
  mean_variance_optimization.py \
  machine_learning_strategies.py \
  black_litterman_model.py \
  portfolio_statistics.py \
  backend/main.py \
  backend/pipeline.py \
  backend/schemas.py
```

```bash
cd frontend
npm run lint
npm run build
```

`npm run build` may need internet access the first time because Next.js fetches Google-hosted font assets through `next/font`.

## Notes And Limitations

- This is an educational capstone project, not financial advice.
- Recommendations depend on historical market data quality and `yfinance` availability.
- Forecast confidence should be interpreted as model evidence, not certainty.
- The app currently focuses on long-only equity allocation with per-asset constraints.
- Transaction cost is estimated from absolute recommended trade amounts.

## License

This project is open-sourced under the MIT License. See the `LICENSE` file for details.

Original author: Hunter Gould
