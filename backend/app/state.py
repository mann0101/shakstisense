# app/state.py
"""
Global system energy state
Used to synchronize alerts, dashboard, and simulator behavior
"""

energy_state = {
    "solar_dropout_active": False,
    "solar_power_kw": 2.4,
    "grid_power_kw": 0.6,
    "battery_soc": 78,

    # Safety flags
    "sms_sent": False,

    # Normal operating values
    "normal_solar_kw": 2.4,
    "normal_grid_kw": 0.6,
}
