"""Demo script to plot cost calculations from sample data."""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

import pandas as pd
import matplotlib.pyplot as plt
from datetime import datetime, timedelta
from app.services.cost_calculator import instantaneous_cost, aggregate_cost

# Load sample data
sample_file = os.path.join(os.path.dirname(__file__), '..', 'demo_data', 'sample_day.csv')
df = pd.read_csv(sample_file)

# Calculate instantaneous costs
costs = []
for _, row in df.iterrows():
    reading = {
        "timestamp": row['timestamp'],
        "solar_power_kw": row['solar_power_kw'],
        "grid_import_kw": row['grid_import_kw'],
        "battery_current_a": row['battery_current_a'],
    }
    cost = instantaneous_cost(reading, tariff=0.12)
    costs.append(cost["total_cost"])

df['cost_per_min'] = costs
df['cumulative_cost'] = df['cost_per_min'].cumsum()
df['timestamp_dt'] = pd.to_datetime(df['timestamp'])

# Create plots
fig, axes = plt.subplots(2, 2, figsize=(15, 10))

# Plot 1: Solar Power
axes[0, 0].plot(df['timestamp_dt'], df['solar_power_kw'], label='Solar Power', color='#f59e0b')
axes[0, 0].set_title('Solar Power Generation (kW)')
axes[0, 0].set_xlabel('Time')
axes[0, 0].set_ylabel('Power (kW)')
axes[0, 0].grid(True, alpha=0.3)
axes[0, 0].legend()

# Plot 2: Cost per Minute
axes[0, 1].plot(df['timestamp_dt'], df['cost_per_min'], label='Cost per Minute', color='#ef4444')
axes[0, 1].set_title('Instantaneous Cost (₹/min)')
axes[0, 1].set_xlabel('Time')
axes[0, 1].set_ylabel('Cost (₹)')
axes[0, 1].grid(True, alpha=0.3)
axes[0, 1].legend()

# Plot 3: Cumulative Cost
axes[1, 0].plot(df['timestamp_dt'], df['cumulative_cost'], label='Cumulative Cost', color='#3b82f6')
axes[1, 0].set_title('Cumulative Daily Cost (₹)')
axes[1, 0].set_xlabel('Time')
axes[1, 0].set_ylabel('Total Cost (₹)')
axes[1, 0].grid(True, alpha=0.3)
axes[1, 0].legend()

# Plot 4: Power vs Cost
ax2 = axes[1, 1]
ax2_twin = ax2.twinx()

line1 = ax2.plot(df['timestamp_dt'], df['solar_power_kw'], label='Solar Power', color='#f59e0b')
line2 = ax2_twin.plot(df['timestamp_dt'], df['cost_per_min'], label='Cost', color='#ef4444')

ax2.set_xlabel('Time')
ax2.set_ylabel('Solar Power (kW)', color='#f59e0b')
ax2_twin.set_ylabel('Cost (₹/min)', color='#ef4444')
ax2.set_title('Solar Power vs Cost')
ax2.grid(True, alpha=0.3)

# Combine legends
lines = line1 + line2
labels = [l.get_label() for l in lines]
ax2.legend(lines, labels, loc='upper left')

plt.tight_layout()
plt.savefig(os.path.join(os.path.dirname(__file__), 'cost_analysis.png'), dpi=150, bbox_inches='tight')
print(f"Plot saved to {os.path.join(os.path.dirname(__file__), 'cost_analysis.png')}")

# Print summary
total_cost = df['cumulative_cost'].iloc[-1]
total_solar = df['solar_power_kw'].sum() / 4  # kWh (15-min intervals)
total_grid = df['grid_import_kw'].sum() / 4

print("\n=== Daily Summary ===")
print(f"Total Cost: ₹{total_cost:.2f}")
print(f"Total Solar Generation: {total_solar:.2f} kWh")
print(f"Total Grid Import: {total_grid:.2f} kWh")
print(f"Average Solar Power: {df['solar_power_kw'].mean():.2f} kW")
print(f"Peak Solar Power: {df['solar_power_kw'].max():.2f} kW")

