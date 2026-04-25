# 🔌 API Documentation

Complete reference for all ShaktiSense API endpoints.

**Base URL**: `http://localhost:8000`

**Interactive Docs**: http://localhost:8000/docs (Swagger UI)

---

## 📋 Table of Contents

1. [Simulator Endpoints](#-simulator-endpoints)
2. [Data Ingestion](#-data-ingestion)
3. [Analytics](#-analytics)
4. [Forecasting](#-forecasting)
5. [Alerts](#-alerts)
6. [Common Responses](#-common-responses)

---

## 🎮 Simulator Endpoints

### Get Current Reading

Get the latest simulated sensor reading.

**Endpoint**: `GET /api/sim/readings`

**Response**:
```json
{
  "timestamp": "2025-01-15T12:00:00Z",
  "solar_power_kw": 4.52,
  "solar_voltage": 330.5,
  "solar_current_a": 13.68,
  "inverter_power_kw": 4.25,
  "battery_soc_pct": 75.3,
  "battery_voltage": 49.5,
  "battery_current_a": 2.1,
  "grid_import_kw": 0.0,
  "net_meter_export_kw": 0.3
}
```

**Example**:
```bash
curl http://localhost:8000/api/sim/readings
```

---

### Get Historical Readings

Get simulated historical sensor readings.

**Endpoint**: `GET /api/sim/history?minutes={minutes}`

**Query Parameters**:
- `minutes` (int, optional): Number of minutes of history. Default: 60, Max: 1440

**Response**:
```json
{
  "readings": [
    {
      "timestamp": "2025-01-15T11:00:00Z",
      "solar_power_kw": 4.23,
      ...
    },
    ...
  ],
  "count": 60
}
```

**Example**:
```bash
curl "http://localhost:8000/api/sim/history?minutes=120"
```

---

## 📥 Data Ingestion

### Ingest Sensor Reading

Store a real sensor reading in the database.

**Endpoint**: `POST /api/ingest`

**Request Body**:
```json
{
  "timestamp": "2025-01-15T12:00:00Z",
  "solar_power_kw": 4.5,
  "solar_voltage": 330.0,
  "solar_current_a": 13.64,
  "inverter_power_kw": 4.2,
  "battery_soc_pct": 75.0,
  "battery_voltage": 49.5,
  "battery_current_a": 2.5,
  "grid_import_kw": 0.0,
  "net_meter_export_kw": 0.3
}
```

**Response**:
```json
{
  "success": true,
  "id": 123,
  "timestamp": "2025-01-15T12:00:00Z"
}
```

**Example**:
```bash
curl -X POST http://localhost:8000/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "timestamp": "2025-01-15T12:00:00Z",
    "solar_power_kw": 4.5,
    "solar_voltage": 330.0,
    "solar_current_a": 13.64,
    "inverter_power_kw": 4.2,
    "battery_soc_pct": 75.0,
    "battery_voltage": 49.5,
    "battery_current_a": 2.5,
    "grid_import_kw": 0.0,
    "net_meter_export_kw": 0.3
  }'
```

---

## 💰 Analytics

### Get Cost Analytics

Calculate aggregated cost over a time period.

**Endpoint**: `GET /api/analytics/cost`

**Query Parameters**:
- `start` (string, optional): ISO format start timestamp
- `end` (string, optional): ISO format end timestamp
- `range` (string, optional): Time range shortcut: `24h`, `7d`, `30d`. Default: `24h`

**Response**:
```json
{
  "start": "2025-01-14T12:00:00Z",
  "end": "2025-01-15T12:00:00Z",
  "total_cost": 45.67,
  "daily_totals": [
    {
      "date": "2025-01-14",
      "cost": 22.34,
      "grid_energy_kwh": 5.2,
      "solar_energy_kwh": 45.8
    },
    {
      "date": "2025-01-15",
      "cost": 23.33,
      "grid_energy_kwh": 4.8,
      "solar_energy_kwh": 48.2
    }
  ],
  "grid_energy_kwh": 10.0,
  "solar_energy_kwh": 94.0,
  "savings": 28.5
}
```

**Examples**:
```bash
# Using range shortcut
curl "http://localhost:8000/api/analytics/cost?range=24h"

# Using custom date range
curl "http://localhost:8000/api/analytics/cost?start=2025-01-14T00:00:00Z&end=2025-01-15T00:00:00Z"
```

---

### Calculate LCOE

Calculate Levelized Cost of Energy.

**Endpoint**: `GET /api/analytics/lcoe`

**Query Parameters**:
- `capex` (float, optional): Capital expenditure in ₹. Default: 500000
- `lifetime_years` (float, optional): System lifetime. Default: 25
- `discount_rate` (float, optional): Annual discount rate. Default: 0.05
- `annual_energy_kwh` (float, optional): Annual energy production. Default: 0
- `annual_opex` (float, optional): Annual operational expenses. Default: 10000

**Response**:
```json
{
  "lcoe": 8.45,
  "capex": 500000,
  "npv_energy": 141234.5,
  "npv_cost": 1193456.78,
  "lifetime_years": 25,
  "annual_energy_kwh": 8000
}
```

**Example**:
```bash
curl "http://localhost:8000/api/analytics/lcoe?capex=500000&lifetime_years=25&annual_energy_kwh=8000"
```

---

## 🔮 Forecasting

### Get 24-Hour Forecast

Get solar power forecast for next 24 hours.

**Endpoint**: `GET /api/forecast/24h`

**Response**:
```json
{
  "forecast": [
    {
      "timestamp": "2025-01-15T13:00:00Z",
      "solar_power_kw": 4.2,
      "confidence": 0.75
    },
    {
      "timestamp": "2025-01-15T14:00:00Z",
      "solar_power_kw": 3.8,
      "confidence": 0.75
    },
    ...
  ],
  "hours": 24,
  "generated_at": "2025-01-15T12:00:00Z"
}
```

**Example**:
```bash
curl http://localhost:8000/api/forecast/24h
```

---

## 🚨 Alerts

### Get Alerts

Retrieve alerts (active or all).

**Endpoint**: `GET /api/alerts`

**Query Parameters**:
- `resolved` (boolean, optional): Filter by resolved status
- `limit` (int, optional): Maximum number of alerts. Default: 50

**Response**:
```json
[
  {
    "id": 1,
    "timestamp": "2025-01-15T12:00:00Z",
    "alert_type": "anomaly",
    "message": "Solar generation dropped significantly while grid import increased",
    "resolved": false,
    "metadata": {
      "confidence": 0.8,
      "sms_sent": true
    }
  },
  ...
]
```

**Examples**:
```bash
# Get all alerts
curl http://localhost:8000/api/alerts

# Get only active alerts
curl "http://localhost:8000/api/alerts?resolved=false"

# Get only resolved alerts
curl "http://localhost:8000/api/alerts?resolved=true"
```

---

### Trigger Mock Dropout

Simulate a solar generation dropout for demo purposes.

**Endpoint**: `POST /api/alerts/mock-drop`

**Response**:
```json
{
  "success": true,
  "alert": {
    "id": 5,
    "timestamp": "2025-01-15T12:05:00Z",
    "alert_type": "dropout",
    "message": "Simulated solar generation dropout detected",
    "resolved": false,
    "metadata": {
      "simulated": true,
      "sms_sent": true,
      "sms_sid": "mock_2025-01-15T12:05:00"
    }
  },
  "sms": {
    "success": true,
    "message": "SMS sent (mock mode)",
    "sid": "mock_2025-01-15T12:05:00"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:8000/api/alerts/mock-drop
```

---

### Resolve Alert

Mark an alert as resolved.

**Endpoint**: `POST /api/alerts/{alert_id}/resolve`

**Path Parameters**:
- `alert_id` (int): Alert ID to resolve

**Response**:
```json
{
  "success": true,
  "alert": {
    "id": 5,
    "timestamp": "2025-01-15T12:05:00Z",
    "alert_type": "dropout",
    "message": "Simulated solar generation dropout detected",
    "resolved": true,
    "metadata": {...}
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:8000/api/alerts/5/resolve
```

---

## 📝 Common Responses

### Success Response

Standard success format:
```json
{
  "success": true,
  "data": {...}
}
```

### Error Response

Standard error format:
```json
{
  "detail": "Error message describing what went wrong"
}
```

**HTTP Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid input
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## 🔐 Authentication

Currently, the API has no authentication. For production use:

1. Add API key authentication
2. Implement JWT tokens
3. Use OAuth2
4. Add rate limiting

---

## 📊 Rate Limiting

No rate limiting currently implemented. Recommended for production:

- 100 requests/minute per IP
- 1000 requests/hour per IP

---

## 🌐 CORS

CORS is configured for:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternate port)

To add additional origins, update `backend/app/main.py`.

---

## 📚 Interactive Documentation

Visit **http://localhost:8000/docs** for:
- Interactive API explorer
- Try-it-out functionality
- Request/response examples
- Schema definitions

---

<div align="center">

**Next: [Configuration Guide](CONFIGURATION.md)** ⚙️

</div>

