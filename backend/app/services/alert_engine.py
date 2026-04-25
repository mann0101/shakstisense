"""
ALERT ENGINE - Intelligent Rule-Based Alert System with Reasoning

This module implements intelligent rule-based alerts for solar microgrid monitoring.
It not only detects issues but also provides probable reasons and recovery estimates.

WHY THIS MODULE EXISTS:
- Existing solar inverters only show numbers (e.g., "Solar: 0 kW")
- ShaktiSense adds INTELLIGENCE: explains WHY solar dropped and WHEN it might recover
- This transforms raw data into actionable insights

ALERT RULES:
1. Solar Dropout Alert:
   - Trigger: solar_generation < threshold AND grid_usage > 0
   - Intelligence: Determines probable cause (night, clouds, hardware issue)
   - Recovery: Estimates when solar might return

This is a SOFTWARE INTELLIGENCE LAYER that works on top of existing solar hardware.
We process numeric sensor data and add explanation/context that hardware doesn't provide.
"""

from typing import Dict, Optional, Tuple
from datetime import datetime, timezone, timedelta


def determine_alert_reason(
    solar_power_kw: float,
    timestamp: datetime = None,
    previous_solar_kw: float = None
) -> Dict[str, str]:
    """
    Determine the probable reason for solar dropout and estimate recovery time.
    
    This is the INTELLIGENCE layer - it explains WHY solar dropped, not just that it did.
    
    Args:
        solar_power_kw: Current solar power (kW)
        timestamp: Current timestamp (default: now)
        previous_solar_kw: Previous solar reading for trend analysis
    
    Returns:
        Dictionary with:
        {
            "reason": "night" | "cloud_cover" | "hardware_issue" | "unknown",
            "explanation": Human-readable explanation,
            "recovery_estimate": Estimated recovery time or "N/A"
        }
    """
    if timestamp is None:
        timestamp = datetime.now(timezone.utc)
    
    hour = timestamp.hour
    minute = timestamp.minute
    current_time = hour + minute / 60.0
    
    # Rule 1: Night time (6 PM to 6 AM)
    if hour >= 18 or hour < 6:
        # Calculate when sunrise will occur (approximately 6 AM)
        if hour >= 18:
            # Evening - recovery is next morning
            hours_until_sunrise = (24 - hour) + 6
        else:
            # Early morning - recovery is soon
            hours_until_sunrise = 6 - hour
        
        return {
            "reason": "night",
            "explanation": "No sunlight available - it's nighttime",
            "recovery_estimate": f"Expected recovery: ~{hours_until_sunrise:.1f} hours (at sunrise ~6 AM)"
        }
    
    # Rule 2: Sudden dip during daytime (possible cloud cover)
    if previous_solar_kw is not None and previous_solar_kw > 1.0:
        # Was generating power, now dropped suddenly
        drop_percentage = ((previous_solar_kw - solar_power_kw) / previous_solar_kw) * 100
        if drop_percentage > 50:  # More than 50% drop
            # Cloud cover typically clears in 1-3 hours
            return {
                "reason": "cloud_cover",
                "explanation": "Cloud cover detected - sudden drop in solar generation",
                "recovery_estimate": "Expected recovery: 1-3 hours (clouds typically clear)"
            }
    
    # Rule 3: Zero solar during daytime (9 AM to 5 PM) = possible hardware issue
    if 9 <= hour <= 17 and solar_power_kw == 0.0:
        return {
            "reason": "hardware_issue",
            "explanation": "Possible inverter or panel issue - zero generation during peak hours",
            "recovery_estimate": "Manual inspection required - check inverter status and panel connections"
        }
    
    # Rule 4: Low but non-zero during daytime = partial issue or heavy clouds
    if 9 <= hour <= 17 and 0 < solar_power_kw < 0.5:
        return {
            "reason": "cloud_cover",
            "explanation": "Heavy cloud cover or partial shading - minimal generation",
            "recovery_estimate": "Expected recovery: 1-4 hours (depending on weather)"
        }
    
    # Default: unknown reason
    return {
        "reason": "unknown",
        "explanation": "Solar generation dropped for unknown reason",
        "recovery_estimate": "Monitoring in progress"
    }


def check_solar_dropout_alert(
    solar_power_kw: float,
    grid_import_kw: float,
    solar_threshold_kw: float = 0.5,  # Alert if solar drops below 0.5 kW
    timestamp: datetime = None,
    previous_solar_kw: float = None
) -> Tuple[bool, str, Dict]:
    """
    Check if solar dropout alert should be triggered with intelligent reasoning.
    
    This function adds INTELLIGENCE to alerts:
    - Not just "solar dropped" but "WHY it dropped" (night/clouds/hardware)
    - Not just detection but "WHEN it might recover"
    
    Rule: If solar generation is very low AND system is using grid power,
    then solar has dropped and we're relying on grid.
    
    Args:
        solar_power_kw: Current solar power generation (kW)
        grid_import_kw: Current grid power import (kW)
        solar_threshold_kw: Minimum solar power before alert (default: 0.5 kW)
        timestamp: Current timestamp for time-based reasoning
        previous_solar_kw: Previous solar reading for trend analysis
    
    Returns:
        Tuple of (should_alert: bool, message: str, reason_info: dict)
        - should_alert: True if alert should be triggered
        - message: Enhanced alert message with reason and recovery estimate
        - reason_info: Detailed reason information
    """
    # Check if solar is below threshold
    solar_low = solar_power_kw < solar_threshold_kw
    
    # Check if grid is being used
    grid_being_used = grid_import_kw > 0.1  # More than 0.1 kW from grid
    
    # Alert condition: solar dropped AND using grid
    if solar_low and grid_being_used:
        # Get intelligent reason
        reason_info = determine_alert_reason(solar_power_kw, timestamp, previous_solar_kw)
        
        # Build enhanced message with reason and recovery
        base_message = "Solar generation dropped. System is now using GIDC power."
        enhanced_message = f"{base_message}\n\n🔍 Probable Reason: {reason_info['explanation']}\n⏰ {reason_info['recovery_estimate']}"
        
        return True, enhanced_message, reason_info
    
    return False, "", {}


def check_alerts(reading: Dict, previous_reading: Dict = None) -> Optional[Dict]:
    """
    Check all alert rules against a sensor reading with intelligent reasoning.
    
    This is the main alert checking function that adds INTELLIGENCE to alerts.
    Unlike basic hardware alerts that just show numbers, this explains WHY and WHEN.
    
    Args:
        reading: Dictionary with sensor reading data:
            {
                "solar_power_kw": float,
                "grid_import_kw": float,
                "timestamp": datetime or ISO string (optional),
                "battery_soc_pct": float (optional)
            }
        previous_reading: Previous reading for trend analysis (optional)
    
    Returns:
        Alert dictionary if alert should be triggered, None otherwise:
        {
            "alert_type": "solar_dropout",
            "message": "Enhanced alert message with reason and recovery",
            "severity": "warning" or "critical",
            "reason": "night" | "cloud_cover" | "hardware_issue" | "unknown",
            "recovery_estimate": "Estimated recovery time"
        }
    """
    solar_power = reading.get("solar_power_kw", 0.0)
    grid_import = reading.get("grid_import_kw", 0.0)
    
    # Extract timestamp
    timestamp = reading.get("timestamp")
    if timestamp and isinstance(timestamp, str):
        try:
            timestamp = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
        except:
            timestamp = None
    elif not timestamp:
        timestamp = datetime.now(timezone.utc)
    
    # Get previous solar for trend analysis
    previous_solar = None
    if previous_reading:
        previous_solar = previous_reading.get("solar_power_kw")
    
    # Check solar dropout alert with intelligence
    should_alert, message, reason_info = check_solar_dropout_alert(
        solar_power, 
        grid_import,
        timestamp=timestamp,
        previous_solar_kw=previous_solar
    )
    
    if should_alert:
        # Determine severity based on reason
        severity = "critical" if reason_info.get("reason") == "hardware_issue" else "warning"
        
        return {
            "alert_type": "solar_dropout",
            "message": message,
            "severity": severity,
            "reason": reason_info.get("reason", "unknown"),
            "recovery_estimate": reason_info.get("recovery_estimate", "N/A")
        }
    
    return None


