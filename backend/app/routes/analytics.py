"""
ANALYTICS MODULE API - Simple Analytics Endpoints

This module provides API endpoints for:
1. Energy generation analytics (solar power over time)
2. Energy consumption analytics (total consumption over time)
3. Cost analytics (energy cost calculations)

All analytics use simple aggregation - no ML or complex calculations.
"""

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy import and_

from app.db import get_db
from app.models import SensorReading
from app.services.cost_calculator import aggregate_cost

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/cost")
async def get_cost_analytics(
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    range: Optional[str] = Query("24h"),
    db: Session = Depends(get_db)
):
    """
    Get cost analytics for a time period.
    
    Calculates:
    - Total cost (solar + grid)
    - Daily cost breakdown
    - Total savings vs grid-only usage
    
    Query params:
    - start: ISO format timestamp (optional)
    - end: ISO format timestamp (optional)
    - range: Time range string like "24h", "7d", "30d" (default: "24h")
    """
    try:
        if start and end:
            start_dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
            end_dt = datetime.fromisoformat(end.replace("Z", "+00:00"))
        else:
            # Use range parameter
            end_dt = datetime.now(timezone.utc)
            if range == "24h":
                start_dt = end_dt - timedelta(hours=24)
            elif range == "7d":
                start_dt = end_dt - timedelta(days=7)
            elif range == "30d":
                start_dt = end_dt - timedelta(days=30)
            else:
                start_dt = end_dt - timedelta(hours=24)
        
        result = aggregate_cost(db, start_dt, end_dt)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/production")
async def get_production_analytics(
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    group_by: str = Query("hour", regex="^(hour|day)$"),
    db: Session = Depends(get_db)
):
    """
    Get solar generation analytics.
    
    Returns average solar power (kW) grouped by hour or day.
    Used for line charts showing solar generation over time.
    
    Query params:
    - start: ISO format timestamp (optional, defaults to 24h ago)
    - end: ISO format timestamp (optional, defaults to now)
    - group_by: "hour" or "day" (default: "hour")
    """
    try:
        if not start or not end:
            end_dt = datetime.now(timezone.utc)
            start_dt = end_dt - timedelta(hours=24)
        else:
            # Handle ISO format timestamps
            start_str = start.replace("Z", "+00:00") if start.endswith("Z") else start
            end_str = end.replace("Z", "+00:00") if end.endswith("Z") else end
            start_dt = datetime.fromisoformat(start_str)
            end_dt = datetime.fromisoformat(end_str)
        
        # Fetch readings from database
        readings = db.query(SensorReading).filter(
            and_(SensorReading.timestamp >= start_dt, SensorReading.timestamp <= end_dt)
        ).order_by(SensorReading.timestamp).all()
        
        # Simple aggregation: group by hour or day and calculate average
        grouped = {}
        for reading in readings:
            if group_by == "hour":
                # Group by hour: round down to nearest hour
                key = reading.timestamp.replace(minute=0, second=0, microsecond=0).isoformat()
            else:  # day
                # Group by day: use date only
                key = reading.timestamp.date().isoformat()
            
            if key not in grouped:
                grouped[key] = {"solar": 0, "count": 0}
            
            grouped[key]["solar"] += reading.solar_power_kw
            grouped[key]["count"] += 1
        
        # Calculate averages
        result = [
            {
                "timestamp": k,
                "solar_power_kw": v["solar"] / v["count"] if v["count"] > 0 else 0,
            }
            for k, v in sorted(grouped.items())
        ]
        
        return {"data": result, "group_by": group_by}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/consumption")
async def get_consumption_analytics(
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    group_by: str = Query("hour", regex="^(hour|day)$"),
    db: Session = Depends(get_db)
):
    """
    Get energy consumption analytics.
    
    Consumption = Inverter Power + Grid Import
    Returns average consumption (kW) grouped by hour or day.
    Used for line charts showing consumption over time.
    
    Query params:
    - start: ISO format timestamp (optional, defaults to 24h ago)
    - end: ISO format timestamp (optional, defaults to now)
    - group_by: "hour" or "day" (default: "hour")
    """
    try:
        if not start or not end:
            end_dt = datetime.now(timezone.utc)
            start_dt = end_dt - timedelta(hours=24)
        else:
            # Handle ISO format timestamps
            start_str = start.replace("Z", "+00:00") if start.endswith("Z") else start
            end_str = end.replace("Z", "+00:00") if end.endswith("Z") else end
            start_dt = datetime.fromisoformat(start_str)
            end_dt = datetime.fromisoformat(end_str)
        
        # Fetch readings from database
        readings = db.query(SensorReading).filter(
            and_(SensorReading.timestamp >= start_dt, SensorReading.timestamp <= end_dt)
        ).order_by(SensorReading.timestamp).all()
        
        # Simple aggregation: group by hour or day and calculate average
        grouped = {}
        for reading in readings:
            if group_by == "hour":
                key = reading.timestamp.replace(minute=0, second=0, microsecond=0).isoformat()
            else:  # day
                key = reading.timestamp.date().isoformat()
            
            if key not in grouped:
                grouped[key] = {"consumption": 0, "count": 0}
            
            # Consumption = Inverter Power + Grid Import
            consumption = reading.inverter_power_kw + reading.grid_import_kw
            grouped[key]["consumption"] += consumption
            grouped[key]["count"] += 1
        
        # Calculate averages
        result = [
            {
                "timestamp": k,
                "consumption_kw": v["consumption"] / v["count"] if v["count"] > 0 else 0,
            }
            for k, v in sorted(grouped.items())
        ]
        
        return {"data": result, "group_by": group_by}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
