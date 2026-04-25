"""Training script for solar power forecasting model."""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, SensorReading
from app.services.forecast import train_forecast_model

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./backend/data.db")

if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

if __name__ == "__main__":
    print("Training solar power forecasting model...")
    
    # Ensure database is initialized
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Check if we have enough data
        count = db.query(SensorReading).count()
        print(f"Found {count} readings in database")
        
        if count < 100:
            print("Warning: Not enough data. Generating synthetic data for training...")
            from app.services.simulator import SolarSimulator
            
            simulator = SolarSimulator()
            start_time = datetime.utcnow() - timedelta(days=30)
            
            for i in range(100):
                timestamp = start_time + timedelta(hours=i * 6)
                reading_dict = simulator.generate_reading(timestamp)
                
                db_reading = SensorReading(
                    timestamp=datetime.fromisoformat(reading_dict["timestamp"].replace("Z", "+00:00")),
                    solar_power_kw=reading_dict["solar_power_kw"],
                    solar_voltage=reading_dict["solar_voltage"],
                    solar_current_a=reading_dict["solar_current_a"],
                    inverter_power_kw=reading_dict["inverter_power_kw"],
                    battery_soc_pct=reading_dict["battery_soc_pct"],
                    battery_voltage=reading_dict["battery_voltage"],
                    battery_current_a=reading_dict["battery_current_a"],
                    grid_import_kw=reading_dict["grid_import_kw"],
                    net_meter_export_kw=reading_dict["net_meter_export_kw"]
                )
                db.add(db_reading)
            
            db.commit()
            print("Generated synthetic training data")
        
        # Train model
        model_path = os.path.join(os.path.dirname(__file__), "demo_forecast_model.h5")
        scaler_path = os.path.join(os.path.dirname(__file__), "demo_forecast_scaler.pkl")
        model = train_forecast_model(db, output_path=model_path, scaler_path=scaler_path, days=30)
        
        if model:
            print(f"✓ Model trained and saved to {model_path}")
        else:
            print("✗ Model training failed")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

