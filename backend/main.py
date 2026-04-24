from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas import OptimizeRequest, OptimizeResponse
from pipeline import run_optimization

app = FastAPI(title="Portfolio Optimizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/optimize", response_model=OptimizeResponse)
async def optimize(request: OptimizeRequest):
    if len(request.portfolio) < 2:
        raise HTTPException(status_code=400, detail="Portfolio must contain at least 2 stocks")
    if request.training_end > request.backtest_end:
        raise HTTPException(status_code=400, detail="Training end date must be before backtest end date")
    if request.min_weight >= request.max_weight:
        raise HTTPException(status_code=400, detail="min_weight must be less than max_weight")
    if request.risk_profile.lower() not in {"conservative", "balanced", "aggressive"}:
        raise HTTPException(status_code=400, detail="risk_profile must be conservative, balanced, or aggressive")
    try:
        result = run_optimization(request)
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health():
    return {"status": "ok"}
