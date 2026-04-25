"""Simulator endpoints."""
from fastapi import APIRouter, Query, Depends
from typing import List, Optional
from datetime import datetime, timedelta
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.services.simulator import get_simulator
from app.db import get_db
from app.models import Alert

router = APIRouter(prefix="/api/sim", tags=["simulator"])


class SimControl(BaseModel):
    action: str  # "start_dropout", "stop_dropout", "set_peak_kw"
    value: Optional[float] = None


@router.get("/readings")
async def get_current_reading(db: Session = Depends(get_db)):
    """
    Get current simulated sensor reading.
    
    Checks for active alerts - if alerts are active, solar power is 0 and grid is used.
    """
    simulator = get_simulator()
    # Check for active unresolved alerts
    has_active = db.query(Alert).filter(Alert.resolved == False).count() > 0
    reading = simulator.generate_reading(has_active_alerts=has_active)
    return reading


@router.get("/history")
async def get_history(
    minutes: int = Query(60, ge=1, le=44640),  # 31 days max
    start: Optional[str] = Query(None),
    end: Optional[str] = Query(None),
    agg: Optional[str] = Query(None, regex="^(hour|day)$")
):
    """Get simulated historical readings with optional aggregation."""
    simulator = get_simulator()
    
    if start and end:
        start_time = datetime.fromisoformat(start.replace("Z", "+00:00"))
        end_time = datetime.fromisoformat(end.replace("Z", "+00:00"))
        minutes = int((end_time - start_time).total_seconds() / 60)
    else:
        start_time = datetime.utcnow() - timedelta(minutes=minutes)
    
    readings = simulator.generate_history(minutes=minutes, start_time=start_time)
    
    # Apply aggregation if requested
    if agg:
        grouped = {}
        for reading in readings:
            ts = datetime.fromisoformat(reading["timestamp"].replace("Z", "+00:00"))
            if agg == "hour":
                key = ts.replace(minute=0, second=0, microsecond=0).isoformat()
            else:  # day
                key = ts.date().isoformat()
            
            if key not in grouped:
                grouped[key] = {"readings": [], "count": 0}
            grouped[key]["readings"].append(reading)
            grouped[key]["count"] += 1
        
        # Average readings per group
        aggregated = []
        for key, group in sorted(grouped.items()):
            avg_reading = {
                "timestamp": key,
                "solar_power_kw": sum(r["solar_power_kw"] for r in group["readings"]) / group["count"],
                "inverter_power_kw": sum(r["inverter_power_kw"] for r in group["readings"]) / group["count"],
                "grid_import_kw": sum(r["grid_import_kw"] for r in group["readings"]) / group["count"],
                "battery_soc_pct": sum(r["battery_soc_pct"] for r in group["readings"]) / group["count"],
            }
            aggregated.append(avg_reading)
        
        return {"readings": aggregated, "count": len(aggregated), "aggregation": agg}
    
    return {"readings": readings, "count": len(readings)}


@router.get("/params")
async def get_sim_params():
    """Get current simulator parameters."""
    simulator = get_simulator()
    return {
        "peak_kw": simulator.peak_kw,
        "inverter_eff": simulator.inverter_eff,
        "battery_capacity_kwh": simulator.battery_capacity_kwh,
    }


@router.post("/control")
async def control_simulator(control: SimControl):
    """Control simulator (start/stop dropout, adjust parameters)."""
    simulator = get_simulator()
    
    if control.action == "start_dropout":
        simulator.dropout_active = True
        simulator.dropout_until = datetime.utcnow() + timedelta(minutes=5)
        return {"success": True, "message": "Dropout started"}
    elif control.action == "stop_dropout":
        simulator.dropout_active = False
        simulator.dropout_until = None
        return {"success": True, "message": "Dropout stopped"}
    elif control.action == "set_peak_kw" and control.value:
        simulator.peak_kw = control.value
        return {"success": True, "message": f"Peak power set to {control.value} kW"}
    else:
        return {"success": False, "message": "Invalid action"}

