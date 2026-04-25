"""Anomaly detection service using IsolationForest and rule-based methods."""
import os
import pickle
from typing import List, Dict, Optional
import numpy as np
from sklearn.ensemble import IsolationForest
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.models import SensorReading


class AnomalyDetector:
    """Anomaly detection using IsolationForest and rule-based methods."""
    
    def __init__(self, model_path: str = None):
        self.model_path = model_path or os.getenv("ANOMALY_MODEL_PATH", "ml/demo_anomaly_model.pkl")
        self.model = None
        self.load_model()
        
    def load_model(self):
        """Load trained anomaly detection model."""
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, "rb") as f:
                    self.model = pickle.load(f)
            except Exception as e:
                print(f"Warning: Could not load anomaly model: {e}")
                self.model = None
    
    def extract_features(self, readings: List[Dict]) -> np.ndarray:
        """Extract features from readings for ML model."""
        if not readings:
            return np.array([]).reshape(0, 6)
        
        features = []
        for r in readings:
            feat = [
                r.get("solar_power_kw", 0),
                r.get("grid_import_kw", 0),
                r.get("battery_soc_pct", 50),
                r.get("battery_current_a", 0),
                r.get("inverter_power_kw", 0),
                r.get("solar_voltage", 320),
            ]
            features.append(feat)
        
        return np.array(features)
    
    def detect_anomaly_ml(self, readings: List[Dict]):
        """
        Detect anomaly using IsolationForest.
        
        Returns:
            (is_anomaly, anomaly_score)
        """
        if self.model is None or len(readings) < 1:
            return False, 0.0
        
        features = self.extract_features(readings)
        if features.shape[0] == 0:
            return False, 0.0
        
        # Use the most recent reading
        prediction = self.model.predict(features[-1:])
        score = self.model.score_samples(features[-1:])[0]
        
        is_anomaly = prediction[0] == -1
        return is_anomaly, float(score)
    
    def detect_anomaly_rules(self, current: Dict, previous: Optional[Dict] = None):
        """
        Rule-based anomaly detection.
        
        Returns:
            (is_anomaly, reason)
        """
        if previous is None:
            return False, ""
        
        # Rule 1: Solar drop while grid import rises (possible dropout)
        solar_drop = previous.get("solar_power_kw", 0) > 1.0 and current.get("solar_power_kw", 0) < 0.1
        grid_rise = current.get("grid_import_kw", 0) > previous.get("grid_import_kw", 0) + 0.5
        
        if solar_drop and grid_rise:
            return True, "Solar generation dropped significantly while grid import increased"
        
        # Rule 2: Battery SOC drops rapidly
        soc_drop = previous.get("battery_soc_pct", 50) - current.get("battery_soc_pct", 50) > 5
        if soc_drop and current.get("battery_soc_pct", 0) < 20:
            return True, "Battery SOC dropped rapidly and is critically low"
        
        # Rule 3: Inverter power mismatch (solar high but inverter low)
        solar_high = current.get("solar_power_kw", 0) > 2.0
        inverter_low = current.get("inverter_power_kw", 0) < current.get("solar_power_kw", 0) * 0.5
        if solar_high and inverter_low:
            return True, "Inverter output significantly lower than solar generation"
        
        # Rule 4: Grid import when solar is available
        solar_available = current.get("solar_power_kw", 0) > 1.0
        grid_importing = current.get("grid_import_kw", 0) > 0.5
        battery_ok = current.get("battery_soc_pct", 0) > 30
        if solar_available and grid_importing and battery_ok:
            return True, "Grid import detected while solar and battery are available"
        
        return False, ""
    
    def detect(self, current: Dict, previous: Optional[Dict] = None, window: List[Dict] = None):
        """
        Combined anomaly detection (ML + rules).
        
        Returns:
            (is_anomaly, message, confidence)
        """
        # Check rule-based first
        rule_anomaly, rule_reason = self.detect_anomaly_rules(current, previous)
        if rule_anomaly:
            return True, rule_reason, 0.8
        
        # Check ML-based
        if window is None:
            window = [current]
        if previous:
            window = [previous, current]
        
        ml_anomaly, ml_score = self.detect_anomaly_ml(window)
        if ml_anomaly:
            return True, f"ML anomaly detected (score: {ml_score:.2f})", 0.7
        
        return False, "", 0.0


def train_anomaly_model(db: Session, output_path: str = "ml/demo_anomaly_model.pkl"):
    """Train IsolationForest model on historical normal readings."""
    # Get normal readings (excluding known anomalies)
    cutoff = datetime.utcnow() - timedelta(days=30)
    readings = db.query(SensorReading).filter(
        SensorReading.timestamp >= cutoff
    ).order_by(SensorReading.timestamp).limit(1000).all()
    
    if len(readings) < 100:
        print("Warning: Not enough data to train anomaly model")
        return None
    
    # Extract features
    features = []
    for r in readings:
        feat = [
            r.solar_power_kw,
            r.grid_import_kw,
            r.battery_soc_pct,
            r.battery_current_a,
            r.inverter_power_kw,
            r.solar_voltage,
        ]
        features.append(feat)
    
    X = np.array(features)
    
    # Train IsolationForest
    model = IsolationForest(contamination=0.1, random_state=42)
    model.fit(X)
    
    # Save model
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "wb") as f:
        pickle.dump(model, f)
    
    print(f"Anomaly model trained and saved to {output_path}")
    return model

