
import sys
import os
from datetime import datetime, timezone
import numpy as np

# Add backend directory to path
sys.path.append(os.path.join(os.getcwd(), 'app'))

try:
    from app.services.forecast import SolarForecaster
except ImportError:
    # Try adding current directory if running from backend
    sys.path.append(os.getcwd())
    from app.services.forecast import SolarForecaster

def test_fallback_logic():
    print("Testing SolarForecaster fallback logic...")
    forecaster = SolarForecaster()
    
    # Test extract_features with no history
    now = datetime.now(timezone.utc)
    features = forecaster.extract_features(now, historical=None)
    
    print(f"Features shape: {features.shape}")
    
    # Check if features vary across the sequence (specifically the hour feature, index 0)
    # features shape is (1, sequence_length, num_features)
    # We want to check features[0, :, 0]
    
    hour_features = features[0, :, 0]
    print("Hour features sequence (first 5):", hour_features[:5])
    print("Hour features sequence (last 5):", hour_features[-5:])
    
    # Check if they are all the same
    if np.all(hour_features == hour_features[0]):
        print("FAIL: Hour features are identical across sequence! Fallback logic is still broken.")
    else:
        print("SUCCESS: Hour features vary across sequence. Fallback logic is generating a time series.")
        
    # Check if they are sequential (approximate check)
    # They should be increasing (modulo 24 normalization)
    # But since they are normalized / 24.0, let's just see if they change.
    
    diffs = np.diff(hour_features)
    # Note: there might be a jump from 23/24 to 0/24 (midnight), so diffs not strictly positive/constant
    non_zero_diffs = np.count_nonzero(diffs)
    print(f"Number of changes in sequence: {non_zero_diffs}/{len(diffs)}")
    
    if non_zero_diffs > 0:
        print("SUCCESS: Features are changing.")
    else:
        print("FAIL: Features are constant.")

if __name__ == "__main__":
    test_fallback_logic()
