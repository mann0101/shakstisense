"""Utility functions."""
import os
import json
from typing import Dict, Any


def get_tariff_config() -> Dict[str, Any]:
    """Get tariff configuration from environment or defaults."""
    tariff_json = os.getenv("TARIFF_JSON")
    if tariff_json:
        try:
            return json.loads(tariff_json)
        except json.JSONDecodeError:
            pass
    
    # Default flat tariff
    default_tariff = float(os.getenv("DEFAULT_TARIFF", "0.12"))  # ₹/kWh
    return {
        "type": "flat",
        "rate": default_tariff
    }


def get_sim_config() -> Dict[str, Any]:
    """Get simulator configuration from environment."""
    return {
        "peak_kw": float(os.getenv("SIM_PEAK_KW", "5.0")),
        "inverter_eff": float(os.getenv("INVERTER_EFF", "0.95")),
        "battery_capacity_kwh": float(os.getenv("BATTERY_CAPACITY_KWH", "10.0")),
    }

