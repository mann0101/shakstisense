# 🏗️ Architecture Guide

Complete system architecture and design patterns used in ShaktiSense.

## 📐 System Overview

ShaktiSense follows a **microservices-inspired architecture** with clear separation between frontend, backend, and ML components.

```
┌──────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
│                    (Browser / Mobile App)                    │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            │ HTTP/WebSocket
                            │
┌───────────────────────────▼──────────────────────────────────┐
│                      Frontend Layer                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Dashboard  │  │  Components │  │   API       │         │
│  │   Page      │  │             │  │   Client    │         │
│  └─────────────┘  └─────────────┘  └──────┬──────┘         │
└────────────────────────────────────────────┼────────────────┘
                                             │ REST API
┌────────────────────────────────────────────▼────────────────┐
│                       Backend Layer                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              FastAPI Application                      │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐│  │
│  │  │   Routes     │  │   Services   │  │  Database  ││  │
│  │  │              │  │              │  │   Layer    ││  │
│  │  │ • Sim        │  │ • Cost Calc  │  │            ││  │
│  │  │ • Ingest     │  │ • Simulator  │  │ • SQLite   ││  │
│  │  │ • Analytics  │  │ • Anomaly    │  │ • Models   ││  │
│  │  │ • Alerts     │  │ • Forecast   │  │            ││  │
│  │  │ • Forecast   │  │ • Notifier   │  │            ││  │
│  │  └──────────────┘  └──────────────┘  └────────────┘│  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────┬────────────────┘
                                             │
┌────────────────────────────────────────────▼────────────────┐
│                        ML Layer                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Forecast    │  │   Anomaly    │  │  Training    │     │
│  │   Model      │  │   Detector   │  │   Scripts    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Frontend Architecture

### Technology Stack

- **React 18.2**: UI library
- **Vite 5.0**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Recharts**: Charting library
- **Axios**: HTTP client

### Component Structure

```
src/
├── App.jsx                    # Root component
├── pages/
│   └── Dashboard.jsx         # Main dashboard page
├── components/
│   ├── LiveCard.jsx          # Metric display cards
│   ├── ProductionChart.jsx   # Time-series charts
│   ├── CostCard.jsx          # Cost analytics
│   ├── ForecastChart.jsx     # Forecast visualization
│   └── AlertsList.jsx        # Alert management
└── api.js                    # API client abstraction
```

### Data Flow

```
Dashboard (State Management)
    ↓
useEffect (Polling)
    ↓
api.js (Axios HTTP Client)
    ↓
Backend REST API
    ↓
Update State
    ↓
Re-render Components
```

### Polling Strategy

- **Readings**: Every 2 seconds (`fetchCurrentReading`)
- **Cost Analytics**: Every 60 seconds (`fetchCostAnalytics`)
- **Alerts**: Every 10 seconds (`fetchAlerts`)
- **Forecast**: On mount and when data changes

---

## ⚙️ Backend Architecture

### Technology Stack

- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database operations
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI server

### Layered Architecture

```
┌─────────────────────────────────────────┐
│          Route Layer (API)              │
│  - HTTP request handling                │
│  - Request validation                   │
│  - Response serialization               │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│        Service Layer (Business)         │
│  - Business logic                       │
│  - Data processing                      │
│  - ML model integration                 │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Data Layer (Persistence)        │
│  - Database models                      │
│  - Query operations                     │
│  - Transactions                         │
└─────────────────────────────────────────┘
```

### Route Modules

| Module | Purpose | Endpoints |
|--------|---------|-----------|
| `sim.py` | Simulator | `/api/sim/readings`, `/api/sim/history` |
| `ingest.py` | Data ingestion | `POST /api/ingest` |
| `analytics.py` | Cost calculations | `/api/analytics/cost`, `/api/analytics/lcoe` |
| `forecast.py` | ML forecasting | `GET /api/forecast/24h` |
| `alerts.py` | Alert management | `/api/alerts/*` |

### Service Modules

| Service | Responsibility |
|---------|---------------|
| `cost_calculator.py` | Instant, aggregate, and LCOE calculations |
| `simulator.py` | Realistic solar microgrid simulation |
| `anomaly.py` | Rule-based + ML anomaly detection |
| `forecast.py` | Solar power forecasting |
| `notifier.py` | SMS notifications (Twilio/mock) |

### Database Schema

```sql
-- Sensor Readings Table
CREATE TABLE sensor_readings (
    id INTEGER PRIMARY KEY,
    timestamp DATETIME,
    solar_power_kw FLOAT,
    solar_voltage FLOAT,
    solar_current_a FLOAT,
    inverter_power_kw FLOAT,
    battery_soc_pct FLOAT,
    battery_voltage FLOAT,
    battery_current_a FLOAT,
    grid_import_kw FLOAT,
    net_meter_export_kw FLOAT
);

-- Alerts Table
CREATE TABLE alerts (
    id INTEGER PRIMARY KEY,
    timestamp DATETIME,
    alert_type VARCHAR,
    message VARCHAR,
    resolved BOOLEAN,
    metadata JSON
);
```

---

## 🤖 ML Architecture

### Forecasting Pipeline

```
Historical Data
    ↓
Feature Extraction
  - Hour of day (cyclic)
  - Day of week
  - Day of year (seasonal)
  - Historical sequences (24h windows)
    ↓
Model Training (LSTM Neural Network)
    ↓
Model Persistence (.h5 + scaler .pkl)
    ↓
Real-time Prediction
```

### Anomaly Detection Pipeline

```
Current Reading + Previous Reading
    ↓
Feature Extraction
  - Solar power, grid import, battery SOC, etc.
    ↓
┌───────────────┬───────────────┐
│ Rule-based    │ ML Detection  │
│ Detector      │ (IsolationForest)
│               │               │
│ Fast check    │ Pattern-based │
└───────┬───────┴───────┬───────┘
        │               │
        └───────┬───────┘
                ↓
        Anomaly Decision
                ↓
        Alert Creation
```

---

## 🔄 Data Flow Examples

### Reading a Sensor Value

```
1. Frontend: Dashboard polls /api/sim/readings
2. Backend: Route handler receives request
3. Service: Simulator generates reading
4. Response: JSON with sensor data
5. Frontend: Updates LiveCard components
```

### Cost Calculation Flow

```
1. Frontend: Requests /api/analytics/cost?range=24h
2. Backend: Route validates query params
3. Service: Queries database for readings in range
4. Service: Calculates costs using cost_calculator
5. Response: Aggregated cost data with daily breakdown
6. Frontend: Updates CostCard and charts
```

### Alert Triggering Flow

```
1. User: Clicks "Simulate Dropout"
2. Frontend: POST /api/alerts/mock-drop
3. Backend: Generates dropout reading
4. Service: Anomaly detector checks reading
5. Service: Creates alert record
6. Service: Notifier sends SMS (or logs)
7. Response: Alert details
8. Frontend: Shows alert in AlertsList
```

---

## 🔐 Security Considerations

### Current Implementation

- **CORS**: Configured for localhost development
- **Input Validation**: Pydantic models validate all inputs
- **SQL Injection**: Protected by SQLAlchemy ORM
- **Secrets**: Environment variables for sensitive data

### Production Recommendations

- Add authentication (JWT tokens)
- Rate limiting on API endpoints
- HTTPS/TLS encryption
- Database connection pooling
- Input sanitization
- API key authentication for external access

---

## 📊 Performance Considerations

### Frontend

- **Code Splitting**: Vite handles automatic code splitting
- **Polling Intervals**: Optimized to balance freshness vs. load
- **Chart Rendering**: Recharts optimizes large datasets
- **Memoization**: React hooks prevent unnecessary re-renders

### Backend

- **Database Indexing**: Timestamp fields indexed for fast queries
- **Caching**: Can add Redis for frequently accessed data
- **Async Operations**: FastAPI async/await for concurrent requests
- **Database Pooling**: SQLAlchemy connection pooling

### ML Models

- **Lazy Loading**: Models loaded only when needed
- **Fallback Mechanisms**: Rule-based fallbacks if ML fails
- **Batch Predictions**: Can batch process for efficiency

---

## 🔧 Extension Points

### Adding New Sensor Types

1. Update `SensorReading` model in `models.py`
2. Extend `simulator.py` to generate new data
3. Update frontend components to display new metrics

### Adding New ML Models

1. Create training script in `ml/` directory
2. Implement service in `services/` directory
3. Add route endpoint in `routes/` directory
4. Integrate in frontend dashboard

### Adding New Analytics

1. Implement calculation in `cost_calculator.py`
2. Add route in `analytics.py`
3. Create visualization component in frontend

---

## 📈 Scalability

### Horizontal Scaling

- **Stateless Backend**: Can run multiple instances
- **Load Balancer**: Route requests across instances
- **Database**: Migrate to PostgreSQL for production
- **Caching**: Add Redis for shared state

### Vertical Scaling

- **Database Optimization**: Add indexes, query optimization
- **ML Model Caching**: Cache predictions
- **Asset Optimization**: Compress API responses

---

<div align="center">

**Next: [API Documentation](API.md)** 📚

</div>

