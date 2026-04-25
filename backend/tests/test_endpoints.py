"""Tests for API endpoints."""
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db import init_db, get_db
from app.models import SensorReading, Alert
from datetime import datetime

client = TestClient(app)


@pytest.fixture
def db_session():
    """Create a test database session."""
    init_db()
    db = next(get_db())
    yield db
    db.close()


def test_root_endpoint():
    """Test root endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()


def test_health_endpoint():
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_get_current_reading():
    """Test getting current simulated reading."""
    response = client.get("/api/sim/readings")
    assert response.status_code == 200
    assert "solar_power_kw" in response.json()
    assert "timestamp" in response.json()


def test_get_history():
    """Test getting historical readings."""
    response = client.get("/api/sim/history?minutes=60")
    assert response.status_code == 200
    assert "readings" in response.json()
    assert isinstance(response.json()["readings"], list)


def test_ingest_reading():
    """Test ingesting a sensor reading."""
    reading = {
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
    response = client.post("/api/ingest", json=reading)
    assert response.status_code == 200
    assert response.json()["success"] is True


def test_get_cost_analytics():
    """Test cost analytics endpoint."""
    response = client.get("/api/analytics/cost?range=24h")
    assert response.status_code == 200
    assert "total_cost" in response.json()
    assert "daily_totals" in response.json()


def test_get_alerts():
    """Test getting alerts."""
    response = client.get("/api/alerts")
    assert response.status_code == 200
    assert "alerts" in response.json() or isinstance(response.json(), list)


def test_trigger_mock_dropout():
    """Test triggering mock dropout."""
    response = client.post("/api/alerts/mock-drop")
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "alert" in response.json()


def test_get_forecast():
    """Test getting forecast."""
    response = client.get("/api/forecast/24h")
    assert response.status_code == 200
    assert "forecast" in response.json()


def test_get_devices():
    """Test getting devices."""
    response = client.get("/api/devices")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

