"""
ALERT ENGINE API - Intelligent Alerts with Reasoning

WHY THIS MODULE EXISTS:
- Existing solar inverters show alerts like "Solar: 0 kW" but don't explain WHY
- This module adds INTELLIGENCE to alerts:
  * Explains probable reason (night time, cloud cover, hardware issue)
  * Estimates recovery time ("Expected recovery: ~8 hours at sunrise")
  * Provides context that hardware doesn't give

PROBLEM IT SOLVES:
- Users see "solar dropped" but don't know if it's:
  * Normal (night time) - no action needed
  * Temporary (clouds) - will recover soon
  * Serious (hardware) - needs inspection
- This module analyzes the situation and explains what's happening

This is the INTELLIGENCE LAYER - it transforms basic alerts into actionable information.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import Optional

from app.db import get_db
from app.models import Alert, AlertSchema, SensorReading
from app.services.alert_engine import check_alerts
from app.services.simulator import get_simulator

from sms_service import send_sms
from app.state import energy_state


router = APIRouter(prefix="/api/alerts", tags=["alerts"])


# -------------------------------------------------------------------
# Utility functions
# -------------------------------------------------------------------

def has_active_alerts(db: Session) -> bool:
    """Check if unresolved alerts exist."""
    return db.query(Alert).filter(Alert.resolved == False).count() > 0


def trigger_solar_dropout():
    """
    Apply solar dropout to system state
    and send SMS alert only once.
    """
    if energy_state.get("solar_dropout_active"):
        return  # Already active, do nothing

    energy_state["solar_dropout_active"] = True
    energy_state["solar_power_kw"] = 0
    energy_state["grid_power_kw"] = 1.6
    energy_state["sms_sent"] = True

    send_sms(
        "⚠️ ALERT: Solar generation dropped. System switched to GIDC grid power."
    )


def resolve_solar_dropout():
    """Restore system to normal solar operation."""
    energy_state["solar_dropout_active"] = False
    energy_state["solar_power_kw"] = energy_state.get("normal_solar_kw", 2.4)
    energy_state["grid_power_kw"] = energy_state.get("normal_grid_kw", 0.6)
    energy_state["sms_sent"] = False


# -------------------------------------------------------------------
# API Endpoints
# -------------------------------------------------------------------

@router.get("")
async def get_alerts(
    resolved: Optional[bool] = None,
    alert_type: Optional[str] = None,
    limit: int = Query(50, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> dict:
    """Fetch alerts with filtering and pagination."""
    query = db.query(Alert)

    if resolved is not None:
        query = query.filter(Alert.resolved == resolved)

    if alert_type:
        query = query.filter(Alert.alert_type == alert_type)

    total = query.count()
    alerts = (
        query.order_by(Alert.timestamp.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "alerts": [AlertSchema.from_orm(a) for a in alerts],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


@router.post("/mock-drop")
async def trigger_mock_dropout(db: Session = Depends(get_db)):
    """
    Simulate solar dropout for demo/testing.
    """
    simulator = get_simulator()

    reading = simulator.generate_reading(
        force_dropout=True,
        has_active_alerts=has_active_alerts(db),
    )

    db_reading = SensorReading(
        timestamp=datetime.fromisoformat(reading["timestamp"].replace("Z", "+00:00")),
        solar_power_kw=reading["solar_power_kw"],
        solar_voltage=reading["solar_voltage"],
        solar_current_a=reading["solar_current_a"],
        inverter_power_kw=reading["inverter_power_kw"],
        battery_soc_pct=reading["battery_soc_pct"],
        battery_voltage=reading["battery_voltage"],
        battery_current_a=reading["battery_current_a"],
        grid_import_kw=reading["grid_import_kw"],
        net_meter_export_kw=reading["net_meter_export_kw"],
    )
    db.add(db_reading)
    db.commit()

    # Get previous reading for trend analysis (for intelligent reasoning)
    previous_reading = None
    try:
        prev_db_reading = db.query(SensorReading).order_by(SensorReading.timestamp.desc()).offset(1).first()
        if prev_db_reading:
            previous_reading = {
                "solar_power_kw": prev_db_reading.solar_power_kw,
                "timestamp": prev_db_reading.timestamp.isoformat()
            }
    except:
        pass  # If no previous reading, continue without it
    
    # Check alerts with intelligent reasoning (includes timestamp and previous reading)
    alert_result = check_alerts(reading, previous_reading=previous_reading)

    if alert_result:
        # Store reason and recovery estimate in metadata
        alert_metadata = {
            "simulated": True, 
            "severity": alert_result["severity"],
            "reason": alert_result.get("reason", "unknown"),
            "recovery_estimate": alert_result.get("recovery_estimate", "N/A")
        }
        
        alert = Alert(
            timestamp=datetime.now(timezone.utc),
            alert_type=alert_result["alert_type"],
            message=alert_result["message"],
            resolved=False,
            alert_metadata=alert_metadata,
        )
        db.add(alert)
        db.commit()
        db.refresh(alert)

        # 🔥 Apply system-level dropout + SMS
        trigger_solar_dropout()

        return {
            "success": True,
            "alert": AlertSchema.from_orm(alert),
            "message": "Solar dropout simulated. Alert created and SMS sent.",
        }

    return {
        "success": False,
        "message": "Dropout simulated but no alert condition met.",
    }


@router.post("/{alert_id}/resolve")
async def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """
    Resolve an alert.
    If no active alerts remain, restore system to solar power.
    """
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.resolved = True
    db.commit()
    db.refresh(alert)

    if not has_active_alerts(db):
        simulator = get_simulator()
        simulator.dropout_active = False
        simulator.dropout_until = None

        resolve_solar_dropout()

        return {
            "success": True,
            "alert": AlertSchema.from_orm(alert),
            "message": "Alert resolved. System restored to solar power.",
        }

    return {
        "success": True,
        "alert": AlertSchema.from_orm(alert),
        "message": "Alert resolved. Other alerts still active.",
    }
