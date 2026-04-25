"""Device management endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

from app.db import get_db
from app.services.simulator import get_simulator
from app.models import Alert

router = APIRouter(prefix="/api/devices", tags=["devices"])

# Mock device storage (in production, use database)
_devices = [
    {
        "id": 1,
        "name": "Solar Panel Array 1",
        "type": "solar_panel",
        "status": "active",
        "location": "Roof Top",
        "last_seen": datetime.utcnow().isoformat(),
    },
    {
        "id": 2,
        "name": "Main Inverter",
        "type": "inverter",
        "status": "active",
        "location": "Control Room",
        "last_seen": datetime.utcnow().isoformat(),
    },
    {
        "id": 3,
        "name": "Battery Bank 1",
        "type": "battery",
        "status": "active",
        "location": "Storage",
        "last_seen": datetime.utcnow().isoformat(),
    },
]


class DeviceCreate(BaseModel):
    name: str
    type: str
    status: str = "active"
    location: Optional[str] = None


class DeviceUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    location: Optional[str] = None


@router.get("")
async def get_devices(db: Session = Depends(get_db)) -> List[dict]:
    """Get all devices."""
    # Update last_seen for active devices
    for device in _devices:
        if device["status"] == "active":
            device["last_seen"] = datetime.utcnow().isoformat()
    return _devices


@router.post("")
async def create_device(device: DeviceCreate, db: Session = Depends(get_db)):
    """Create a new device."""
    new_device = {
        "id": max([d["id"] for d in _devices], default=0) + 1,
        "name": device.name,
        "type": device.type,
        "status": device.status,
        "location": device.location,
        "last_seen": datetime.utcnow().isoformat(),
    }
    _devices.append(new_device)
    return new_device


@router.put("/{device_id}")
async def update_device(device_id: int, device: DeviceUpdate, db: Session = Depends(get_db)):
    """Update a device."""
    device_idx = next((i for i, d in enumerate(_devices) if d["id"] == device_id), None)
    if device_idx is None:
        raise HTTPException(status_code=404, detail="Device not found")
    
    update_data = device.dict(exclude_unset=True)
    _devices[device_idx].update(update_data)
    _devices[device_idx]["last_seen"] = datetime.utcnow().isoformat()
    
    return _devices[device_idx]


@router.post("/{device_id}/simulate")
async def simulate_device_reading(device_id: int, db: Session = Depends(get_db)):
    """Simulate a reading from a device."""
    device = next((d for d in _devices if d["id"] == device_id), None)
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    
    simulator = get_simulator()
    # Check for active unresolved alerts
    has_active = db.query(Alert).filter(Alert.resolved == False).count() > 0
    reading = simulator.generate_reading(has_active_alerts=has_active)
    
    # Store reading in database
    from app.models import SensorReading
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
        net_meter_export_kw=reading["net_meter_export_kw"]
    )
    db.add(db_reading)
    db.commit()
    
    # Update device last_seen
    device["last_seen"] = datetime.utcnow().isoformat()
    
    return {
        "success": True,
        "device": device,
        "reading": reading
    }

