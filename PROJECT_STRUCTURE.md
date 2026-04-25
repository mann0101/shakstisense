# Solar Microgrid Intelligence System - Project Structure

## Overview
This is a **SOFTWARE INTELLIGENCE SYSTEM** for monitoring solar microgrid energy systems. It focuses on 3 core modules:
1. **Energy Cost Engine** - Calculates and compares solar vs grid costs
2. **Analytics Module** - Displays generation, consumption, and battery data
3. **Alert Engine** - Simple rule-based alerts for system monitoring

## Architecture

### Backend (Python/FastAPI)

#### Core Modules

**1. Energy Cost Engine** (`backend/app/services/cost_calculator.py`)
- **Purpose**: Calculate energy costs (solar vs grid/GIDC)
- **Formula**:
  - `solar_cost = solar_energy_kWh × solar_unit_cost` (usually ₹0.00)
  - `grid_cost = grid_energy_kWh × grid_unit_cost` (default: ₹0.12/kWh)
  - `total_cost = solar_cost + grid_cost`
  - `savings = grid_only_cost − total_cost`
- **Key Functions**:
  - `calculate_hourly_cost()` - Calculate cost for a single hour
  - `aggregate_cost()` - Calculate total cost over a time period

**2. Analytics Module** (`backend/app/routes/analytics.py`)
- **Purpose**: Provide analytics data for charts
- **Endpoints**:
  - `/api/analytics/production` - Solar generation data
  - `/api/analytics/consumption` - Energy consumption data
  - `/api/analytics/cost` - Cost analytics
- **Data Processing**: Simple aggregation (hourly/daily averages)

**3. Alert Engine** (`backend/app/services/alert_engine.py`)
- **Purpose**: Simple rule-based alert detection
- **Alert Rule**:
  - If `solar_generation < 0.5 kW` AND `grid_usage > 0`
  - Then: Trigger alert "Solar generation dropped. System is now using GIDC power."
- **Key Functions**:
  - `check_solar_dropout_alert()` - Check if alert should trigger
  - `check_alerts()` - Check all alert rules

#### API Routes

- `/api/sim/readings` - Get current simulated sensor reading
- `/api/sim/history` - Get historical simulated data
- `/api/analytics/*` - Analytics endpoints (see Analytics Module)
- `/api/alerts` - Alert management endpoints
- `/api/ingest` - Data ingestion endpoint

### Frontend (React)

#### Main Pages (4 Core Screens)

**1. Overview Dashboard** (`frontend/src/pages/Dashboard.jsx`)
- Key metrics display
- Quick navigation
- Simple status indicators
- Mini charts for last 24 hours

**2. Analytics** (`frontend/src/pages/Analytics.jsx`)
- **Line Chart**: Solar Generation vs Consumption (kW over time)
- **Bar Chart**: Daily Energy Breakdown (Solar vs Grid)
- **Gauge**: Battery State of Charge (%)

**3. Cost Analysis** (`frontend/src/pages/Costs.jsx`)
- Current cost (₹/hour)
- Daily cost breakdown
- Savings vs grid-only usage
- Cost formula explanation

**4. Alerts** (`frontend/src/pages/Alerts.jsx`)
- Alert list with filtering
- Alert rule explanation
- Resolve alerts
- Test alert system

## Data Flow

1. **Sensor Data** → Simulator generates readings (or real sensors)
2. **Data Ingestion** → Readings stored in database
3. **Processing**:
   - Cost Engine calculates costs
   - Analytics aggregates data
   - Alert Engine checks rules
4. **Display** → Frontend displays charts and metrics

## Key Simplifications

### Removed Features
- ❌ ML/forecasting models
- ❌ LCOE calculations (complex financial metrics)
- ❌ Advanced anomaly detection
- ❌ Inverter-level electrical complexity
- ❌ Over-engineered dashboards
- ❌ Excessive real-time metrics

### Simplified Assumptions
- Solar power, grid power, and battery SOC are numeric inputs
- No focus on inverter wiring or AC/DC theory
- Simple rule-based alerts (no ML)
- Clear, readable charts with soft colors

## Hardware Assumption

**We assume** that sensor values (solar power, grid power, battery SOC) are already available as numeric inputs. The system does NOT focus on:
- How inverters work
- AC/DC conversion details
- Electrical wiring
- Phase/neutral/harmonics

This is a **SOFTWARE INTELLIGENCE SYSTEM**, not an electrical engineering project.

## Documentation

All code includes clear comments explaining:
- What each function does
- How formulas work
- Why decisions were made
- How to explain in viva/presentation

## Presentation Tips

### For Viva/Defense

1. **Start with Overview**: "This is a software intelligence system that monitors solar microgrids"
2. **Explain 3 Modules**:
   - Cost Engine: "Compares solar energy costs vs grid costs"
   - Analytics: "Shows generation, consumption, and battery levels"
   - Alerts: "Simple rule-based system that alerts when solar drops"
3. **Show Charts**: "These charts visualize the data clearly"
4. **Demonstrate Alert**: "Click 'Test Alert' to see the alert system work"
5. **Explain Formula**: "Cost = Solar Cost + Grid Cost, where solar is free"

### Key Points to Emphasize
- ✅ Simple and easy to understand
- ✅ Clear visualizations
- ✅ Rule-based logic (no black-box ML)
- ✅ Academic-friendly code structure
- ✅ Well-documented

## File Structure

```
backend/
├── app/
│   ├── services/
│   │   ├── cost_calculator.py    # Energy Cost Engine
│   │   └── alert_engine.py       # Alert Engine
│   ├── routes/
│   │   ├── analytics.py          # Analytics API
│   │   ├── alerts.py              # Alerts API
│   │   ├── sim.py                 # Simulator
│   │   └── ingest.py              # Data ingestion
│   └── main.py                    # FastAPI app

frontend/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx          # Overview
│   │   ├── Analytics.jsx          # Analytics module
│   │   ├── Costs.jsx              # Cost Analysis
│   │   └── Alerts.jsx             # Alert Engine
│   └── components/
│       └── Layout.jsx              # Navigation (4 main pages)
```

## Running the Project

1. **Backend**: `cd backend && uvicorn app.main:app --reload`
2. **Frontend**: `cd frontend && npm run dev`
3. **Seed Data**: `cd backend && python seed_data.py`

## Next Steps for Presentation

1. ✅ Code is simplified and documented
2. ✅ Charts are clean and readable
3. ✅ Formulas are clearly explained
4. ✅ Alert system is easy to demonstrate
5. ✅ Project structure is academic-friendly





