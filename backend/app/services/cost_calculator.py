"""
ENERGY COST ENGINE - Simple Cost Calculation Module

This module calculates energy costs for solar microgrid systems.
It compares solar energy costs vs grid (GIDC) energy costs.

FORMULA:
- solar_cost = solar_energy_used_kWh × solar_unit_cost
- grid_cost = grid_energy_used_kWh × grid_unit_cost  
- total_cost = solar_cost + grid_cost
- savings = grid_only_cost − total_cost

This is a SOFTWARE INTELLIGENCE SYSTEM that processes numeric sensor data.
We assume solar power, grid power, and battery values are already available.
"""

from datetime import datetime, timedelta
from typing import Dict, List
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.models import SensorReading
from app.utils import get_tariff_config


def calculate_hourly_cost(
    solar_energy_kwh: float,
    grid_energy_kwh: float,
    solar_unit_cost: float = 0.0,  # Solar is free (no fuel cost)
    grid_unit_cost: float = 0.12    # Grid/GIDC cost per kWh (₹)
) -> Dict[str, float]:
    """
    Calculate cost for a single hour.
    
    Args:
        solar_energy_kwh: Solar energy used in this hour (kWh)
        grid_energy_kwh: Grid energy used in this hour (kWh)
        solar_unit_cost: Cost per kWh for solar (default: 0, solar is free)
        grid_unit_cost: Cost per kWh for grid/GIDC (default: ₹0.12)
    
    Returns:
        Dictionary with cost breakdown:
        {
            "solar_cost": cost from solar energy,
            "grid_cost": cost from grid energy,
            "total_cost": total cost for this hour,
            "grid_only_cost": what it would cost if using only grid
        }
    """
    # Calculate costs
    solar_cost = solar_energy_kwh * solar_unit_cost
    grid_cost = grid_energy_kwh * grid_unit_cost
    total_cost = solar_cost + grid_cost
    
    # Calculate what it would cost if using only grid
    total_energy = solar_energy_kwh + grid_energy_kwh
    grid_only_cost = total_energy * grid_unit_cost
    
    return {
        "solar_cost": round(solar_cost, 4),
        "grid_cost": round(grid_cost, 4),
        "total_cost": round(total_cost, 4),
        "grid_only_cost": round(grid_only_cost, 4)
    }


def aggregate_cost(
    db: Session,
    start: datetime,
    end: datetime
) -> Dict:
    """
    Calculate total cost over a time period from database readings.
    
    This function:
    1. Fetches all sensor readings in the time range
    2. Calculates energy used (kWh) from power readings (kW)
    3. Applies cost formulas
    4. Returns daily breakdown and total savings
    
    Args:
        db: Database session
        start: Start timestamp
        end: End timestamp
    
    Returns:
        {
            "start": start timestamp,
            "end": end timestamp,
            "total_cost": total cost in ₹,
            "daily_totals": list of daily cost summaries,
            "grid_energy_kwh": total grid energy imported,
            "solar_energy_kwh": total solar energy generated,
            "savings": savings vs using only grid
        }
    """
    # Get tariff from configuration
    tariff_config = get_tariff_config()
    grid_unit_cost = tariff_config["rate"] if tariff_config["type"] == "flat" else tariff_config.get("rate", 0.12)
    
    # Fetch all readings in time range
    readings = db.query(SensorReading).filter(
        and_(SensorReading.timestamp >= start, SensorReading.timestamp <= end)
    ).order_by(SensorReading.timestamp).all()
    
    if not readings:
        return {
            "start": start.isoformat(),
            "end": end.isoformat(),
            "total_cost": 0.0,
            "daily_totals": [],
            "grid_energy_kwh": 0.0,
            "solar_energy_kwh": 0.0,
            "savings": 0.0
        }
    
    # Initialize totals
    total_solar_energy_kwh = 0.0
    total_grid_energy_kwh = 0.0
    total_cost = 0.0
    
    # Group by day for daily breakdown
    daily_totals = {}
    
    # Process each reading
    # Assuming readings are at 1-minute intervals, convert kW to kWh
    for reading in readings:
        # Convert power (kW) to energy (kWh) for 1-minute interval
        # 1 minute = 1/60 hours, so energy = power × (1/60)
        solar_energy_this_minute = reading.solar_power_kw / 60.0
        grid_energy_this_minute = reading.grid_import_kw / 60.0
        
        # Calculate cost for this minute
        cost_data = calculate_hourly_cost(
            solar_energy_kwh=solar_energy_this_minute,
            grid_energy_kwh=grid_energy_this_minute,
            grid_unit_cost=grid_unit_cost
        )
        
        # Accumulate totals
        total_solar_energy_kwh += solar_energy_this_minute
        total_grid_energy_kwh += grid_energy_this_minute
        total_cost += cost_data["total_cost"]
        
        # Group by day
        day_key = reading.timestamp.date().isoformat()
        if day_key not in daily_totals:
            daily_totals[day_key] = {
                "date": day_key,
                "cost": 0.0,
                "grid_energy_kwh": 0.0,
                "solar_energy_kwh": 0.0
            }
        daily_totals[day_key]["cost"] += cost_data["total_cost"]
        daily_totals[day_key]["grid_energy_kwh"] += grid_energy_this_minute
        daily_totals[day_key]["solar_energy_kwh"] += solar_energy_this_minute
    
    # Calculate total savings
    # Savings = (what grid-only would cost) - (actual total cost)
    total_energy_kwh = total_solar_energy_kwh + total_grid_energy_kwh
    grid_only_cost = total_energy_kwh * grid_unit_cost
    savings = grid_only_cost - total_cost
    
    return {
        "start": start.isoformat(),
        "end": end.isoformat(),
        "total_cost": round(total_cost, 2),
        "daily_totals": list(daily_totals.values()),
        "grid_energy_kwh": round(total_grid_energy_kwh, 2),
        "solar_energy_kwh": round(total_solar_energy_kwh, 2),
        "savings": round(savings, 2)
    }
