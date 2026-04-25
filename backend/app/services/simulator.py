"""Simulator service for generating realistic sensor readings."""
import random
import math
from datetime import datetime, timedelta
from typing import List, Dict
import os

from app.utils import get_sim_config


class SolarSimulator:
    """Generates realistic solar microgrid sensor readings."""
    
    def __init__(self):
        self.config = get_sim_config()
        self.peak_kw = self.config["peak_kw"]
        self.inverter_eff = self.config["inverter_eff"]
        self.battery_capacity_kwh = self.config["battery_capacity_kwh"]
        self.current_soc = 50.0  # Start at 50% SOC
        self.dropout_active = False
        self.dropout_until = None
        
    def _solar_power_profile(self, hour: float, day_of_year: int = None) -> float:
        """Generate solar power based on time of day (sine wave model)."""
        # Solar peaks around noon (12:00)
        # Use a bell curve approximation
        hour_normalized = hour / 24.0
        solar_angle = (hour_normalized - 0.5) * 2 * math.pi  # 0 at noon
        
        # Simple sinusoidal model
        if 6 <= hour <= 18:
            power = self.peak_kw * max(0, math.cos(solar_angle)) ** 1.5
        else:
            power = 0.0
        
        # Add noise
        power += random.gauss(0, 0.1 * self.peak_kw)
        power = max(0, power)
        
        return round(power, 3)
    
    def _inverter_power(self, solar_kw: float, load_demand_kw: float = None) -> float:
        """Calculate inverter output power."""
        if load_demand_kw is None:
            # Simulate variable load (0.5 to 3.0 kW typical)
            load_demand_kw = random.uniform(0.5, 3.0)
        
        # Inverter can supply load from solar or battery
        available_solar = solar_kw * self.inverter_eff
        
        if available_solar >= load_demand_kw:
            inverter_kw = load_demand_kw
        else:
            inverter_kw = available_solar
        
        return round(inverter_kw, 3)
    
    def _battery_dynamics(
        self,
        solar_kw: float,
        inverter_kw: float,
        prev_soc: float
    ) -> tuple:
        """
        Calculate battery SOC and current based on energy balance.
        
        Returns:
            (new_soc, battery_current_a, battery_voltage)
        """
        battery_voltage = 48.0  # Nominal voltage
        
        # Energy balance: excess solar charges battery, deficit discharges
        excess_solar = (solar_kw * self.inverter_eff) - inverter_kw
        
        # Battery efficiency
        charge_eff = 0.95
        discharge_eff = 0.95
        
        if excess_solar > 0:
            # Charging
            charge_power = min(excess_solar, 2.0)  # Max 2kW charging
            energy_change_kwh = (charge_power * charge_eff) / 60.0  # Per minute
            battery_current_a = charge_power * 1000 / battery_voltage
        else:
            # Discharging
            deficit = abs(excess_solar)
            discharge_power = min(deficit, 3.0)  # Max 3kW discharge
            energy_change_kwh = -(discharge_power / discharge_eff) / 60.0
            battery_current_a = -(discharge_power * 1000 / battery_voltage)
        
        # Update SOC
        new_soc = prev_soc + (energy_change_kwh / self.battery_capacity_kwh * 100)
        new_soc = max(10, min(100, new_soc))  # Clamp between 10-100%
        
        return round(new_soc, 2), round(battery_current_a, 2), round(battery_voltage, 1)
    
    def _grid_import(
        self,
        inverter_kw: float,
        load_demand_kw: float,
        battery_soc: float,
        solar_kw: float = 0.0,
        is_dropout_active: bool = False
    ) -> tuple:
        """
        Calculate grid import and net meter export.
        
        IMPORTANT: Grid is used ONLY if there is a shortage AND:
        1. Dropout is active (User triggered or Alert)
        2. OR Battery is dead (<20%) - Failover
        
        This ensures "No Grid" during normal operation (even at night), unless battery fails.
        """
        if load_demand_kw is None:
            load_demand_kw = random.uniform(0.5, 3.0)
        
        shortage = load_demand_kw - inverter_kw
        
        # PRIORITY 1: User-Triggered Dropout / Alerts
        # User requested: "grid import will show only and only when I trigger simulated dropout"
        if is_dropout_active and shortage > 0:
            grid_import_kw = shortage
            net_export = 0.0
        # PRIORITY 2: Battery Fails (Failover)
        elif shortage > 0 and battery_soc < 20:
            grid_import_kw = shortage
            net_export = 0.0
        # PRIORITY 3: Excess power
        elif inverter_kw > load_demand_kw:
            grid_import_kw = 0.0
            net_export = inverter_kw - load_demand_kw
        else:
            # Normal Operation (even if Shortage exists, assume Battery/Microgrid handles it 'silently' if SOC > 20)
            # This satisfies "Only Solar detected" (No Grid) request.
            grid_import_kw = 0.0
            net_export = 0.0
        
        return round(grid_import_kw, 3), round(net_export, 3)
    
    def generate_reading(self, timestamp: datetime = None, force_dropout: bool = False, has_active_alerts: bool = False) -> Dict:
        """
        Generate a single sensor reading.
        
        Args:
            timestamp: Timestamp for the reading (default: now)
            force_dropout: Force a temporary dropout (for testing)
            has_active_alerts: If True, keep solar at 0 and use grid (alert-triggered dropout)
        """
        if timestamp is None:
            timestamp = datetime.utcnow()
        
        # Check for dropout
        if force_dropout:
            self.dropout_active = True
            self.dropout_until = timestamp + timedelta(minutes=5)
            
        # Determine effective dropout state for Logic checks
        is_dropout_active = False
        
        # PRIORITY: If there are active alerts, solar must be 0 (system uses grid)
        # This ensures that when alerts are active, solar consumption stops and grid is used
        if has_active_alerts:
            solar_kw = 0.0  # Solar dropout due to active alert
            is_dropout_active = True
            # Keep dropout active while alerts are unresolved
            if not self.dropout_active:
                self.dropout_active = True
                # Don't set dropout_until - it will persist until alerts are resolved
        elif self.dropout_active and self.dropout_until and timestamp < self.dropout_until:
            solar_kw = 0.0  # Solar dropout (temporary, time-based)
            is_dropout_active = True
        elif self.dropout_active and self.dropout_until and timestamp >= self.dropout_until:
            # Time-based dropout expired
            if not has_active_alerts:
                self.dropout_active = False
                self.dropout_until = None
                solar_kw = self._solar_power_profile(timestamp.hour + timestamp.minute / 60.0)
            else:
                # Still have active alerts, keep solar at 0
                solar_kw = 0.0
                is_dropout_active = True
        else:
            # Normal operation - no dropout, no alerts
            if self.dropout_active and not has_active_alerts:
                # Clear dropout if no active alerts
                self.dropout_active = False
                self.dropout_until = None
            solar_kw = self._solar_power_profile(timestamp.hour + timestamp.minute / 60.0)
        
        # Solar voltage and current
        solar_voltage = round(320.0 + random.gauss(0, 10), 1)
        solar_current_a = round((solar_kw * 1000) / solar_voltage if solar_voltage > 0 else 0, 2)
        
        # Load demand (simulated)
        load_demand_kw = random.uniform(0.5, 3.0)
        
        # Inverter power
        inverter_kw = self._inverter_power(solar_kw, load_demand_kw)
        
        # Battery dynamics
        self.current_soc, battery_current_a, battery_voltage = self._battery_dynamics(
            solar_kw, inverter_kw, self.current_soc
        )
        
        # Grid import/export
        # Pass solar_kw to ensure grid is used during dropout
        grid_import_kw, net_meter_export_kw = self._grid_import(
            inverter_kw, load_demand_kw, self.current_soc, solar_kw, is_dropout_active
        )
        
        return {
            "timestamp": timestamp.isoformat() + "Z",
            "solar_power_kw": solar_kw,
            "solar_voltage": solar_voltage,
            "solar_current_a": solar_current_a,
            "inverter_power_kw": inverter_kw,
            "battery_soc_pct": self.current_soc,
            "battery_voltage": battery_voltage,
            "battery_current_a": battery_current_a,
            "grid_import_kw": grid_import_kw,
            "net_meter_export_kw": net_meter_export_kw
        }
    
    def generate_history(self, minutes: int = 60, start_time: datetime = None) -> List[Dict]:
        """Generate historical readings."""
        if start_time is None:
            start_time = datetime.utcnow() - timedelta(minutes=minutes)
        
        readings = []
        current_time = start_time
        
        for i in range(minutes):
            reading = self.generate_reading(current_time)
            readings.append(reading)
            current_time += timedelta(minutes=1)
        
        return readings


# Global simulator instance
_simulator_instance = None

def get_simulator() -> SolarSimulator:
    """Get singleton simulator instance."""
    global _simulator_instance
    if _simulator_instance is None:
        _simulator_instance = SolarSimulator()
    return _simulator_instance
