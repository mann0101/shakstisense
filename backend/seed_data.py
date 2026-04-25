"""Script to seed database with historical dummy data for charts."""
import sys
import os
from datetime import datetime, timedelta, timezone

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db import SessionLocal, init_db
from app.models import SensorReading
from app.services.simulator import SolarSimulator

def seed_database(days=7, interval_minutes=15):
    """Seed database with historical sensor readings.
    
    Args:
        days: Number of days of historical data to generate
        interval_minutes: Interval between readings in minutes
    """
    # Initialize database
    init_db()
    
    db = SessionLocal()
    simulator = SolarSimulator()
    
    try:
        # Check existing data count
        existing_count = db.query(SensorReading).count()
        print(f"Existing readings in database: {existing_count}")
        
        if existing_count > 100:
            print("Database already has sufficient data. Skipping seed.")
            return
        
        # Calculate number of readings needed
        total_minutes = days * 24 * 60
        num_readings = total_minutes // interval_minutes
        
        print(f"Generating {num_readings} readings for the last {days} days...")
        print(f"Interval: {interval_minutes} minutes")
        
        # Start from (days) ago
        start_time = datetime.now(timezone.utc) - timedelta(days=days)
        current_time = start_time
        
        # Generate readings
        readings_added = 0
        for i in range(num_readings):
            # Generate reading for this timestamp
            reading_dict = simulator.generate_reading(current_time)
            
            # Check if reading already exists for this timestamp
            existing = db.query(SensorReading).filter(
                SensorReading.timestamp == current_time
            ).first()
            
            if not existing:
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
                readings_added += 1
            
            # Move to next interval
            current_time += timedelta(minutes=interval_minutes)
            
            # Commit in batches for better performance
            if readings_added % 100 == 0:
                db.commit()
                print(f"  Added {readings_added} readings...")
        
        # Final commit
        db.commit()
        
        final_count = db.query(SensorReading).count()
        print(f"\nSuccessfully seeded database!")
        print(f"  Total readings in database: {final_count}")
        print(f"  New readings added: {readings_added}")
        print(f"  Time range: {start_time.isoformat()} to {current_time.isoformat()}")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    # Generate 7 days of data with 15-minute intervals
    seed_database(days=7, interval_minutes=15)

