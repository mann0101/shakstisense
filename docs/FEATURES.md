# ✨ Features Deep Dive

Detailed explanation of all ShaktiSense features and how they work.

## 📊 1. Live Monitoring Dashboard

### Overview

Real-time visualization of solar microgrid performance with automatic updates every 2 seconds.

### Components

#### Live Metric Cards

Display current system state:

- **☀️ Solar Power**: Current solar panel output in kW
- **⚡ Inverter Power**: AC power output from inverter
- **🔋 Battery SOC**: Battery state of charge percentage
- **🔌 Grid Import**: Power drawn from grid (if any)
- **💰 Current Cost**: Estimated hourly cost in ₹

**Implementation:**
- Updates via polling every 2 seconds
- Color-coded cards for visual feedback
- Smooth animations on value changes

#### Production & Consumption Chart

Time-series visualization showing:

- **Solar Generation**: Green line showing solar power output
- **Inverter Output**: Blue line for inverter power
- **Grid Import**: Red line when drawing from grid
- **Battery SOC**: Orange dashed line (scaled for visibility)

**Features:**
- Last 60 data points displayed
- Real-time scrolling as new data arrives
- Interactive tooltips on hover
- Responsive design for mobile

---

## 💰 2. Cost Analytics Engine

### Cost Calculation Methods

#### Instantaneous Cost

Calculates cost for a single time step:

```python
Cost = (Grid Import × Tariff) + 
       (Solar Power × Operational Cost) + 
       (Battery Current × Cycle Cost)
```

**Components:**
- **Grid Cost**: Power imported from grid × tariff rate
- **Solar Op Cost**: Operational cost of solar generation
- **Battery Cycle Cost**: Cost of battery charging/discharging

#### Daily Aggregation

Sums costs over time periods:

- **Total Cost**: Sum of all instantaneous costs
- **Daily Totals**: Cost per day breakdown
- **Grid Energy**: Total kWh imported from grid
- **Solar Energy**: Total kWh generated
- **Savings**: Estimated savings vs. grid-only scenario

**Visualization:**
- Bar chart showing daily costs
- Color-coded savings metrics
- Time range selector (24h, 7d, 30d)

#### LCOE (Levelized Cost of Energy)

Amortized cost over system lifetime:

```
LCOE = (CAPEX + NPV of OPEX) / NPV of Annual Energy Production
```

**Parameters:**
- **CAPEX**: Initial capital expenditure
- **Lifetime**: System lifetime in years
- **Discount Rate**: Annual discount rate (typically 5%)
- **Annual Energy**: Expected annual energy production
- **Annual OPEX**: Operational expenses per year

**Use Cases:**
- Compare different system configurations
- Evaluate ROI
- Financial planning

---

## 🔮 3. ML-Powered Forecasting

### Forecasting Pipeline

#### Feature Engineering

**Time-based Features:**
- Hour of day (with cyclic encoding: sin/cos)
- Day of week
- Day of year (seasonal patterns)
- Historical averages

**Context Features:**
- Recent solar power values
- Rolling averages

#### Model Architecture

**Primary: LSTM Neural Network**
- Recurrent neural network for time series
- Learns temporal dependencies
- Captures complex patterns in solar generation

**Fallback: GradientBoosting**
- Scikit-learn implementation
- Works when TensorFlow unavailable
- Similar performance

**Simple Model:**
- Sinusoidal solar profile
- Time-of-day based
- Always available as backup

#### Physical Constraints

**Realistic Solar Behavior:**
- **Nighttime Zero Power**: Predictions are constrained to 0.000 kW between 6 PM and 6 AM
- **Non-negative Power**: All predictions are guaranteed to be ≥ 0 kW
- **Physical Accuracy**: Ensures predictions reflect real solar panel operation

#### Prediction Output

24-hour forecast with:
- Hourly solar power predictions (kW)
- Confidence scores
- Timestamp for each prediction

**Visualization:**
- Line chart showing forecasted power
- Overlay with historical data for comparison
- Color gradients for confidence levels

---

## 🚨 4. Anomaly Detection System

### Detection Methods

#### Rule-Based Detection

Fast, interpretable anomaly detection:

**Rule 1: Solar Dropout**
```
IF solar_power drops > 90% AND grid_import increases
THEN anomaly detected
```

**Rule 2: Battery Critical**
```
IF battery_soc drops > 5% per minute AND soc < 20%
THEN anomaly detected
```

**Rule 3: Inverter Mismatch**
```
IF solar_power > 2kW AND inverter_power < 50% of solar
THEN anomaly detected
```

**Rule 4: Unnecessary Grid Import**
```
IF solar_available AND battery_ok AND grid_importing
THEN anomaly detected
```

#### ML-Based Detection

**Algorithm: IsolationForest**

- Detects anomalies by isolating outliers
- Trained on normal operating data
- Outputs anomaly score (-1 = anomaly, 1 = normal)

**Features:**
- Solar power, grid import, battery SOC
- Battery current, inverter power, voltage

**Training:**
- Uses 1000+ normal readings
- Contamination rate: 10% (expected anomaly rate)
- Automatic retraining available

### Alert Lifecycle

```
1. Detection → Anomaly identified
2. Alert Creation → Database record created
3. SMS Notification → Twilio sends alert (or logs)
4. Dashboard Display → Frontend shows alert
5. Resolution → User marks as resolved
```

---

## 📱 5. SMS Alert System

### Notification Service

#### Mock Mode (Default)

- Logs SMS to `sms_log.txt` file
- Perfect for development and demos
- No external dependencies

#### Twilio Mode (Production)

- Real SMS delivery via Twilio API
- Requires Twilio account and credentials
- Configurable phone numbers

### Alert Messages

Format: `🚨 ShaktiSense Alert: [alert message]`

Examples:
- `🚨 ShaktiSense Alert: Solar generation dropped significantly while grid import increased`
- `🚨 ShaktiSense Alert: Battery SOC dropped rapidly and is critically low`
- `🚨 ShaktiSense Alert: Simulated solar generation dropout detected`

### Configuration

```bash
MOCK_MODE=true              # Use mock mode
TWILIO_SID=your_sid         # Twilio account SID
TWILIO_TOKEN=your_token     # Twilio auth token
TWILIO_FROM=+1234567890     # Twilio phone number
ALERT_PHONE=+1234567890     # Recipient phone number
```

---

## 🎮 6. Data Simulator

### Simulation Model

#### Solar Power Profile

**Sinusoidal Model:**
- Peaks at noon (12:00)
- Follows sun path during day
- Zero at night (6 PM - 6 AM)
- Includes realistic noise

**Formula:**
```
power = peak_kw × max(0, cos((hour - 12) × π / 6))^1.5 + noise
```

#### Battery Dynamics

**Energy Balance:**
- Excess solar → charges battery
- Deficit → discharges battery
- Battery efficiency: 95% (charge/discharge)
- SOC limits: 10% - 100%

**State Calculation:**
```
SOC_change = (charge_power × efficiency - discharge_power / efficiency) / capacity
```

#### Grid Import Logic

**Decision Tree:**
```
IF load > (solar × efficiency + battery_can_supply)
  THEN grid_import = shortage
ELSE IF solar × efficiency > load
  THEN net_export = excess
ELSE
  grid_import = 0, net_export = 0
```

#### Dropout Simulation

- Forced zero solar generation for 5 minutes
- Triggers anomaly detection
- Demonstrates alert system

---

## 📈 7. Data Visualization

### Chart Components

#### Production Chart (Recharts)

**Features:**
- Multi-line time series
- Interactive tooltips
- Legend with toggle
- Responsive layout
- Smooth animations

**Data Updates:**
- Automatically scrolls with new data
- Maintains last 60 points
- Optimized rendering

#### Cost Chart (Bar Chart)

**Features:**
- Daily cost breakdown
- Color-coded bars
- Y-axis scaling
- Tooltip with details

#### Forecast Chart (Line Chart)

**Features:**
- Future predictions (24 hours)
- Hour markers
- Confidence indicators
- Historical overlay option

---

## 🔧 8. Configuration System

### Environment Variables

**Database:**
```bash
DATABASE_URL=sqlite:///./backend/data.db
```

**Simulator:**
```bash
SIM_PEAK_KW=5.0              # Maximum solar power
INVERTER_EFF=0.95            # Inverter efficiency
BATTERY_CAPACITY_KWH=10.0    # Battery capacity
```

**Tariffs:**
```bash
DEFAULT_TARIFF=0.12          # Flat rate (₹/kWh)
# OR
TARIFF_JSON={"type":"tou","rate":0.12,"peak_rate":0.18,"off_peak_rate":0.08}
```

**Notifications:**
```bash
MOCK_MODE=true
TWILIO_SID=...
TWILIO_TOKEN=...
ALERT_PHONE=...
```

**ML Models:**
```bash
FORECAST_MODEL_PATH=ml/demo_forecast_model.pkl
ANOMALY_MODEL_PATH=ml/demo_anomaly_model.pkl
```

---

## 🎯 Use Cases

### 1. Demo & Presentation

- Show live solar monitoring
- Demonstrate cost savings
- Trigger alerts for audience
- Visualize forecasts

### 2. Development & Testing

- Test alert systems without real hardware
- Develop ML models with simulated data
- UI/UX testing with realistic data
- Performance testing

### 3. Training & Education

- Learn IoT system architecture
- Understand solar microgrid operations
- ML model training examples
- Cost calculation methods

### 4. Prototyping

- Rapid prototype for real systems
- Validate concepts before hardware
- Test algorithms and logic
- User acceptance testing

---

<div align="center">

**Next: [ML Models Guide](ML_MODELS.md)** 🤖

</div>

