
# 🌞 ShaktiSense — Multi-Page IoT Solar Microgrid Webapp

<div align="center">

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Python](https://img.shields.io/badge/python-3.10+-green.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-teal.svg)
![React](https://img.shields.io/badge/React-18.2-blue.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

**A professional multi-page IoT-integrated solar microgrid monitoring and analytics platform**

[🚀 Quick Start](#-quick-start) • [📚 Documentation](#-documentation) • [🎯 Features](#-key-features) • [🏗️ Architecture](#️-architecture) • [📖 API Docs](http://localhost:8000/docs)

</div>

---

## 📖 Overview

**ShaktiSense is a SOFTWARE INTELLIGENCE LAYER that works on top of existing solar systems.**

⚠️ **IMPORTANT POSITIONING:**
- ShaktiSense does **NOT replace** hardware inverters or solar panels
- ShaktiSense is a **software intelligence system** that processes data from existing solar hardware
- It adds **explanation, prediction, and actionable insights** that basic hardware monitoring doesn't provide
- Think of it as the "brain" that makes sense of the numbers your solar inverter already collects

**What ShaktiSense Does:**
- Takes raw sensor data from your existing solar system
- Adds **intelligent reasoning** (explains WHY solar dropped, not just that it did)
- Provides **human-readable predictions** (not just numbers, but plain English explanations)
- Suggests **optimal usage times** for heavy appliances to maximize savings
- Transforms monitoring into actionable insights

ShaktiSense is a **professional multi-page web application** for monitoring and managing solar microgrids with real-time IoT sensor integration. It features a complete dashboard system with 10 distinct pages, live monitoring, cost analytics, ML-powered forecasting, anomaly detection, and SMS alerting capabilities.

### ✨ What's New in v2.0

- 🎨 **Multi-Page Architecture**: 10 professional pages with React Router
- ⚡ **Real-Time Streaming**: WebSocket support for live data
- 📊 **Advanced Analytics**: Historical analysis with aggregation
- 💰 **Cost Analysis**: Detailed breakdown and LCOE calculator
- 🔮 **ML Forecasting**: 12/24/48/72 hour predictions with confidence bands
- 🚨 **Alert Management**: Filtering, pagination, and actions
- 🔌 **Device Management**: Add, edit, and simulate devices
- 📄 **Reports**: CSV/PDF export functionality
- ⚙️ **Settings**: Centralized configuration
- 🔐 **Authentication**: Mock JWT for demo

---

## 🔄 Existing Solar Systems vs ShaktiSense

### What Existing Solar Systems Provide:
- **Data Display**: Shows numbers (e.g., "Solar: 2.4 kW", "Grid: 0.6 kW")
- **Basic Monitoring**: Real-time readings and historical charts
- **Simple Alerts**: "Solar generation dropped" (no explanation)

### What ShaktiSense Adds (The Intelligence Layer):

| Feature | Existing Systems | ShaktiSense |
|---------|-----------------|------------|
| **Alerts** | "Solar dropped to 0 kW" | "Solar dropped to 0 kW. **Reason:** No sunlight available - it's nighttime. **Recovery:** Expected at sunrise ~6 AM" |
| **Predictions** | "Tomorrow: 5.2 kW, 4.8 kW, 3.1 kW..." | "Tomorrow's solar generation is expected to be 15% lower due to cloudy conditions. Peak generation around 12 PM." |
| **Cost Analysis** | Shows daily costs | Shows costs **+ suggests optimal time to use heavy appliances** (e.g., "Use washing machine between 11 AM - 2 PM") |
| **Monitoring** | What happened | What happened, **why it happened**, and **what to do about it** |

**Key Differentiator:** ShaktiSense transforms raw data into **actionable insights** that help users make better decisions about energy usage.

---

## 🎯 Key Features

### 📊 Dashboard
- **5 Metric Cards**: Solar, Grid, Battery, Cost, Alerts with sparklines
- **Mini Charts**: Last 24h production and grid import
- **Quick Actions**: Navigation to key pages
- **Real-time Updates**: Auto-refresh every 2 seconds

### ⚡ Live Monitor
- **WebSocket Streaming**: 1-2 second real-time updates
- **Live Charts**: Multi-line power flow visualization
- **Detailed Metrics**: Solar panel and battery details
- **Panic Button**: Simulate dropout for demo

### 📈 Analytics
- **Date Range Picker**: Flexible time selection
- **Stacked Charts**: Production vs consumption
- **Aggregation**: Hourly/daily/monthly views
- **CSV Export**: Download historical data

### 💰 Costs (With Smart Recommendations)
- **Cost Breakdown**: Instantaneous formula explanation
- **Daily Totals**: Bar chart visualization
- **LCOE Calculator**: Interactive financial analysis
- **Savings Tracking**: Cumulative savings vs grid-only
- **Optimal Appliance Timing**: Suggests best time windows for heavy appliances to maximize solar usage and minimize grid costs

### 🔮 Forecast (Human-Readable)
- **ML Predictions**: 12/24/48/72 hour forecasts
- **Human-Readable Summary**: Converts technical predictions into plain English (e.g., "Tomorrow's generation is expected to be 15% lower due to cloudy conditions")
- **Confidence Bands**: Visual uncertainty indicators
- **Model Metrics**: MAE, RMSE, R² scores
- **Detailed Table**: Hour-by-hour predictions

### 🚨 Alerts (Intelligent Reasoning)
- **Intelligent Alerts**: Not just "solar dropped" but explains WHY (night/clouds/hardware) and WHEN it might recover
- **Filtering**: By status and type
- **Pagination**: Handle large alert lists
- **Actions**: Acknowledge and resolve
- **SMS Integration**: Mock or real Twilio

### 🔌 Devices
- **Device Management**: Add, edit, delete devices
- **Status Tracking**: Active/inactive/maintenance
- **Simulate Readings**: Generate data from devices
- **Last Seen**: Timestamp tracking

### 📄 Reports
- **Date Range Selection**: Custom time periods
- **Export Formats**: CSV and PDF
- **Report Preview**: Summary statistics
- **Scheduled Reports**: Coming soon

### ⚙️ Settings
- **Tariff Configuration**: Flat or time-of-use
- **SMS Settings**: Phone number and Twilio config
- **User Profile**: Account management
- **Environment Toggle**: Mock mode for testing

---

## 🏗️ Architecture

### Frontend Structure

```
frontend/src/
├── App.jsx                 # Main app with routing
├── components/
│   ├── Layout.jsx         # Global layout (sidebar + navbar)
│   ├── Card.jsx           # Reusable card
│   ├── MetricCard.jsx     # Metric with sparkline
│   ├── DataTable.jsx      # Sortable, paginated table
│   ├── TimeRangePicker.jsx
│   ├── ForecastStrip.jsx
│   └── ...
├── pages/
│   ├── Dashboard.jsx      # Overview page
│   ├── Live.jsx           # Real-time monitor
│   ├── Analytics.jsx      # Historical analytics
│   ├── Costs.jsx          # Cost analysis
│   ├── Forecast.jsx        # ML forecasts
│   ├── Alerts.jsx          # Alert management
│   ├── Devices.jsx        # Device management
│   ├── Reports.jsx         # Report export
│   ├── Settings.jsx        # Configuration
│   └── Auth.jsx           # Login page
├── hooks/
│   ├── useLiveReadings.js
│   ├── useWebSocket.js
│   ├── useHistory.js
│   ├── useForecast.js
│   ├── useAlerts.js
│   └── useCostAnalytics.js
└── contexts/
    └── AuthContext.jsx    # Authentication state
```

### Backend Structure

```
backend/app/
├── main.py                # FastAPI app
├── routes/
│   ├── sim.py            # Simulator endpoints
│   ├── ingest.py         # Data ingestion
│   ├── analytics.py      # Analytics & cost
│   ├── forecast.py       # ML forecasting
│   ├── alerts.py         # Alert management
│   ├── devices.py        # Device management
│   └── websocket.py      # WebSocket streaming
├── services/
│   ├── cost_calculator.py
│   ├── simulator.py
│   ├── anomaly.py
│   ├── forecast.py
│   └── notifier.py
└── middleware/
    └── auth.py           # Authentication
```

---

## 🚀 Quick Start

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and npm
- (Optional) Docker Desktop

### Installation

#### Option 1: Docker Compose 🐳

```bash
# Clone and setup
git clone <repo-url>
cd solar
cp env.example .env

# Start everything
docker compose up
```

#### Option 2: Local Development 💻

**Backend:**
```bash
cd backend
pip install -r requirements.txt
mkdir -p data
python -c "from app.db import init_db; init_db()"
uvicorn app.main:app --reload
```

**Frontend** (new terminal):
```bash
cd frontend
npm install
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [📖 README](README.md) | This file - main overview |
| [🚀 Quick Start](docs/QUICKSTART.md) | Get running in 5 minutes |
| [🏗️ Architecture](docs/ARCHITECTURE.md) | System design and structure |
| [🔌 API Documentation](docs/API.md) | Complete API reference |
| [⚙️ Configuration](docs/CONFIGURATION.md) | Environment variables |
| [🎬 Demo Script](docs/demo_script.md) | Step-by-step demo walkthrough |
| [✨ Features](docs/FEATURES.md) | Detailed feature explanations |
| [🤖 ML Models](docs/ML_MODELS.md) | Machine learning components |
| [🧪 Testing](docs/TESTING.md) | Testing guide |
| [🐛 Troubleshooting](docs/TROUBLESHOOTING.md) | Common issues |
| [📝 Changelog](CHANGELOG.md) | Version history |

---

## 🎮 Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard` | Dashboard | Overview with metrics and charts |
| `/live` | Live Monitor | Real-time streaming with WebSocket |
| `/analytics` | Analytics | Historical data with filters |
| `/costs` | Costs | Cost breakdown and LCOE |
| `/forecast` | Forecast | ML-powered predictions |
| `/alerts` | Alerts | Alert management |
| `/devices` | Devices | Device and sensor management |
| `/reports` | Reports | Export and scheduled reports |
| `/settings` | Settings | Application configuration |
| `/auth` | Auth | Login page (mock) |

---

## 🔌 API Endpoints

### Simulator
- `GET /api/sim/readings` - Current reading
- `GET /api/sim/history?minutes=60&agg=hour` - Historical with aggregation
- `GET /api/sim/params` - Simulator parameters
- `POST /api/sim/control` - Control simulator

### Analytics
- `GET /api/analytics/cost?range=24h` - Cost analytics
- `GET /api/analytics/production?start=&end=&group_by=hour` - Production
- `GET /api/analytics/consumption?start=&end=&group_by=hour` - Consumption
- `GET /api/analytics/lcoe` - LCOE calculation

### Devices
- `GET /api/devices` - List devices
- `POST /api/devices` - Create device
- `PUT /api/devices/:id` - Update device
- `POST /api/devices/:id/simulate` - Simulate reading

### Alerts
- `GET /api/alerts?resolved=false&limit=50&offset=0` - List with pagination
- `POST /api/alerts/mock-drop` - Trigger dropout
- `POST /api/alerts/:id/ack` - Acknowledge alert
- `POST /api/alerts/:id/resolve` - Resolve alert

### WebSocket
- `WS /ws/live` - Live data streaming

📖 **[Complete API Documentation →](docs/API.md)**

---

## 🧪 Testing

### Frontend Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
cd backend
pytest ../tests/ -v
```

---

## ⚙️ Configuration

Key environment variables (see `env.example`):

```bash
DATABASE_URL=sqlite:///./backend/data.db
DEFAULT_TARIFF=0.12
MOCK_MODE=true
ALERT_PHONE=+916355219628
SIM_PEAK_KW=5.0
INVERTER_EFF=0.95
```

📖 **[Complete Configuration Guide →](docs/CONFIGURATION.md)**

---

## 🎬 Demo Walkthrough

See [docs/demo_script.md](docs/demo_script.md) for complete step-by-step demo.

**Quick Demo:**
1. Start backend and frontend
2. Open http://localhost:5173
3. Navigate through pages using sidebar
4. Click "Simulate Dropout" on Live page
5. View alert in Alerts page
6. Check `backend/sms_log.txt` for SMS log

---

## 📊 Technology Stack

### Frontend
- **React 18.2** - UI library
- **React Router 6** - Routing
- **Vite 5** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Charts
- **React Query** - Data fetching & caching
- **Axios** - HTTP client

### Backend
- **FastAPI** - Web framework
- **SQLAlchemy** - ORM
- **WebSockets** - Real-time streaming
- **Pydantic** - Data validation

### ML
- **TensorFlow/Keras (LSTM)** - Forecasting
- **scikit-learn** - Anomaly detection
- **NumPy** - Numerical computing

---

## 🔄 Migration from v1.0

If upgrading from single-page version:

1. **Install new dependencies:**
   ```bash
   cd frontend && npm install
   ```

2. **Update API calls:**
   - Alerts endpoint now returns `{alerts: [], total: N}` instead of array
   - Use new endpoints for devices and analytics

3. **Navigation:**
   - Use React Router navigation instead of direct component rendering
   - Update any hardcoded paths

See [CHANGELOG.md](CHANGELOG.md) for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- FastAPI for the amazing web framework
- React & Vite for the frontend stack
- Recharts for beautiful data visualization
- React Query for state management
- TensorFlow/Keras & scikit-learn for ML capabilities

---

<div align="center">

**Built with ❤️ for Solar Energy Management**

[⬆ Back to Top](#-shaktisense--multi-page-iot-solar-microgrid-webapp)

</div>


