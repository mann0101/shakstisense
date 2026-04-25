"""
DATA INGESTION MODULE - Receives Sensor Data from Solar Hardware

WHY THIS MODULE EXISTS:
- Solar inverters/hardware generate sensor readings (solar power, grid usage, etc.)
- This module receives that data and stores it in the database
- It's the "input" layer - raw data comes in here before intelligence is added

PROBLEM IT SOLVES:
- Existing hardware outputs data but doesn't store it intelligently
- This module provides a standardized API for receiving sensor data
- Data is stored in a structured format for later analysis

This is part of the SOFTWARE INTELLIGENCE LAYER - it doesn't replace hardware,
it receives data FROM hardware and prepares it for intelligent processing.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.db import get_db
from app.models import SensorReading, SensorReadingSchema

router = APIRouter(prefix="/api/ingest", tags=["ingest"])


@router.post("")
async def ingest_reading(reading: SensorReadingSchema, db: Session = Depends(get_db)):
    """
    Ingest a single sensor reading from solar hardware.
    
    This endpoint receives raw sensor data (solar power, grid usage, battery status, etc.)
    from existing solar hardware and stores it in the database for later analysis.
    
    The intelligence layer (analytics, alerts, predictions) then processes this stored data.
    """
    try:
        db_reading = SensorReading(
            timestamp=reading.timestamp,
            solar_power_kw=reading.solar_power_kw,
            solar_voltage=reading.solar_voltage,
            solar_current_a=reading.solar_current_a,
            inverter_power_kw=reading.inverter_power_kw,
            battery_soc_pct=reading.battery_soc_pct,
            battery_voltage=reading.battery_voltage,
            battery_current_a=reading.battery_current_a,
            grid_import_kw=reading.grid_import_kw,
            net_meter_export_kw=reading.net_meter_export_kw
        )
        db.add(db_reading)
        db.commit()
        db.refresh(db_reading)
        
        return {
            "success": True,
            "id": db_reading.id,
            "timestamp": db_reading.timestamp.isoformat()
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

