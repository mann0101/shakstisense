"""Database models for sensor readings and alerts."""
from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, Float, String, DateTime, Boolean, JSON
from sqlalchemy.ext.declarative import declarative_base
from pydantic import BaseModel

Base = declarative_base()


class SensorReading(Base):
    """Database model for sensor readings."""
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    solar_power_kw = Column(Float)
    solar_voltage = Column(Float)
    solar_current_a = Column(Float)
    inverter_power_kw = Column(Float)
    battery_soc_pct = Column(Float)
    battery_voltage = Column(Float)
    battery_current_a = Column(Float)
    grid_import_kw = Column(Float)
    net_meter_export_kw = Column(Float)


class Alert(Base):
    """Database model for alerts."""
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    alert_type = Column(String, index=True)  # 'anomaly', 'rule_based', 'dropout'
    message = Column(String)
    resolved = Column(Boolean, default=False)
    alert_metadata = Column('metadata', JSON, nullable=True)  # Use alert_metadata as Python attr, 'metadata' as DB column


# Pydantic models for API
class SensorReadingSchema(BaseModel):
    timestamp: datetime
    solar_power_kw: float
    solar_voltage: float
    solar_current_a: float
    inverter_power_kw: float
    battery_soc_pct: float
    battery_voltage: float
    battery_current_a: float
    grid_import_kw: float
    net_meter_export_kw: float

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class AlertSchema(BaseModel):
    id: int
    timestamp: datetime
    alert_type: str
    message: str
    resolved: bool
    metadata: Optional[dict] = None  # Keep as 'metadata' in API response
    
    @classmethod
    def from_orm(cls, obj):
        """Helper to create from ORM model."""
        return cls(
            id=obj.id,
            timestamp=obj.timestamp,
            alert_type=obj.alert_type,
            message=obj.message,
            resolved=obj.resolved,
            metadata=obj.alert_metadata  # Map from alert_metadata to metadata
        )

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

    @classmethod
    def from_orm(cls, obj):
        """Helper to create from ORM model."""
        return cls(
            id=obj.id,
            timestamp=obj.timestamp,
            alert_type=obj.alert_type,
            message=obj.message,
            resolved=obj.resolved,
            metadata=obj.alert_metadata
        )

