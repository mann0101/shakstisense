"""Forecast endpoints."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from app.db import get_db
from app.services.forecast import SolarForecaster
from app.models import SensorReading
from app.services.forecast import train_forecast_model

router = APIRouter(prefix="/api/forecast", tags=["forecast"])

_forecaster = None

def get_forecaster() -> SolarForecaster:
    """Get forecaster instance."""
    global _forecaster
    if _forecaster is None:
        _forecaster = SolarForecaster()
    return _forecaster


@router.get("/24h")
async def get_24h_forecast(db: Session = Depends(get_db)):
    """Get 24-hour solar power forecast."""
    forecaster = get_forecaster()
    
    # Get recent historical data for context
    cutoff = datetime.now(timezone.utc) - timedelta(hours=3)
    recent_readings = db.query(SensorReading).filter(
        SensorReading.timestamp >= cutoff
    ).order_by(SensorReading.timestamp).all()
    
    historical = [
        {
            "timestamp": r.timestamp.isoformat(),
            "solar_power_kw": r.solar_power_kw,
            "solar_voltage": r.solar_voltage,
        }
        for r in recent_readings[-10:]
    ]
    
    forecast = forecaster.forecast(hours=24, historical=historical)
    
    return {
        "forecast": forecast,
        "hours": 24,
        "generated_at": datetime.now(timezone.utc).isoformat() + "Z"
    }


@router.post("/retrain")
async def retrain_forecast_model(db: Session = Depends(get_db)):
    """Retrain the forecast model on current data."""
    try:
        model = train_forecast_model(db, output_path="ml/demo_forecast_model.h5", days=30)
        
        # Reload forecaster
        global _forecaster
        _forecaster = None
        forecaster = get_forecaster()
        
        return {
            "success": True,
            "message": "Model retrained successfully",
            "model_path": "ml/demo_forecast_model.pkl"
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"Training failed: {str(e)}"
        }
