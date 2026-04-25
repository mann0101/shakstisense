"""Tests for anomaly detection."""
import pytest
from app.services.anomaly import AnomalyDetector


def test_rule_based_anomaly_detection():
    """Test rule-based anomaly detection."""
    detector = AnomalyDetector()
    
    # Normal reading
    current = {
        "solar_power_kw": 4.5,
        "grid_import_kw": 0.0,
        "battery_soc_pct": 75.0,
        "inverter_power_kw": 4.2,
    }
    
    previous = {
        "solar_power_kw": 4.3,
        "grid_import_kw": 0.0,
        "battery_soc_pct": 74.0,
        "inverter_power_kw": 4.0,
    }
    
    is_anomaly, reason = detector.detect_anomaly_rules(current, previous)
    assert not is_anomaly  # Should be normal
    
    # Dropout scenario
    current_dropout = {
        "solar_power_kw": 0.1,
        "grid_import_kw": 2.5,
        "battery_soc_pct": 70.0,
        "inverter_power_kw": 0.5,
    }
    
    previous_normal = {
        "solar_power_kw": 4.5,
        "grid_import_kw": 0.0,
        "battery_soc_pct": 75.0,
        "inverter_power_kw": 4.2,
    }
    
    is_anomaly, reason = detector.detect_anomaly_rules(current_dropout, previous_normal)
    assert is_anomaly  # Should detect anomaly
    assert len(reason) > 0


def test_anomaly_detector_without_model():
    """Test anomaly detector works without ML model."""
    detector = AnomalyDetector()
    
    # Should still work with rule-based detection
    current = {
        "solar_power_kw": 0.0,
        "grid_import_kw": 3.0,
        "battery_soc_pct": 15.0,
        "battery_current_a": -5.0,
        "inverter_power_kw": 0.5,
        "solar_voltage": 320.0,
    }
    
    previous = {
        "solar_power_kw": 4.5,
        "grid_import_kw": 0.0,
        "battery_soc_pct": 20.0,
    }
    
    is_anomaly, message, confidence = detector.detect(current, previous)
    # May or may not detect, but should not crash
    assert isinstance(is_anomaly, bool)

