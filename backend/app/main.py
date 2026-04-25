"""Main FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.db import init_db
from app.routes import sim, ingest, analytics, alerts, prediction, forecast

# Initialize database
init_db()

# Create FastAPI app
app = FastAPI(
    title="ShaktiSense API",
    description="Solar Microgrid Monitoring System - Cost Analysis, Analytics, Alerts, and ML Predictions",
    version="2.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers - Core modules only
app.include_router(sim.router)        # Simulator for generating dummy data
app.include_router(ingest.router)    # Data ingestion
app.include_router(analytics.router) # Analytics module
app.include_router(alerts.router)     # Alert engine
app.include_router(prediction.router) # ML Prediction module
app.include_router(forecast.router)   # Forecast module (for retraining)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "ShaktiSense API - Solar Microgrid Monitoring System",
        "version": "2.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

