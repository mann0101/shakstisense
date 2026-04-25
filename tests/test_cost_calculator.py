"""Tests for cost calculation module."""
import pytest
from datetime import datetime, timedelta
from app.services.cost_calculator import instantaneous_cost, aggregate_cost, lcoe


def test_instantaneous_cost():
    """Test instantaneous cost calculation."""
    reading = {
        "timestamp": "2025-01-15T12:00:00Z",
        "solar_power_kw": 4.5,
        "grid_import_kw": 0.5,
        "battery_current_a": 5.0,
    }
    
    result = instantaneous_cost(reading, tariff=0.12)
    
    assert "grid_cost" in result
    assert "total_cost" in result
    assert result["grid_cost"] > 0
    assert result["total_cost"] >= result["grid_cost"]


def test_lcoe():
    """Test LCOE calculation."""
    result = lcoe(
        capex=500000,
        lifetime_years=25,
        r=0.05,
        annual_energy_kwh=8000,
        op_ex=10000
    )
    
    assert "lcoe" in result
    assert result["lcoe"] > 0
    assert result["npv_cost"] > 0
    assert result["npv_energy"] > 0


def test_lcoe_no_energy():
    """Test LCOE with no energy production."""
    result = lcoe(
        capex=500000,
        lifetime_years=25,
        annual_energy_kwh=0
    )
    
    assert result["lcoe"] == 0.0

