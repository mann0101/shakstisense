# 🧪 Testing Guide

How to test ShaktiSense components and run test suites.

## 📋 Test Structure

```
tests/
├── __init__.py
├── conftest.py              # Pytest configuration
├── test_cost_calculator.py  # Cost calculation tests
└── test_anomaly.py          # Anomaly detection tests
```

---

## 🚀 Running Tests

### All Tests

```bash
cd backend
pytest ../tests/ -v
```

### Specific Test File

```bash
pytest ../tests/test_cost_calculator.py -v
```

### Specific Test Function

```bash
pytest ../tests/test_cost_calculator.py::test_instantaneous_cost -v
```

### With Coverage

```bash
pip install pytest-cov
pytest ../tests/ -v --cov=app --cov-report=html
```

---

## ✅ Unit Tests

### Cost Calculator Tests

**File**: `tests/test_cost_calculator.py`

**Tests**:
- ✅ `test_instantaneous_cost()` - Instant cost calculation
- ✅ `test_lcoe()` - LCOE calculation
- ✅ `test_lcoe_no_energy()` - Edge case handling

**Example**:
```python
def test_instantaneous_cost():
    reading = {
        "timestamp": "2025-01-15T12:00:00Z",
        "solar_power_kw": 4.5,
        "grid_import_kw": 0.5,
        "battery_current_a": 5.0,
    }
    
    result = instantaneous_cost(reading, tariff=0.12)
    assert "grid_cost" in result
    assert result["total_cost"] > 0
```

**Run**:
```bash
pytest tests/test_cost_calculator.py -v
```

---

### Anomaly Detection Tests

**File**: `tests/test_anomaly.py`

**Tests**:
- ✅ `test_rule_based_anomaly_detection()` - Rule-based detection
- ✅ `test_anomaly_detector_without_model()` - ML fallback

**Example**:
```python
def test_rule_based_anomaly_detection():
    detector = AnomalyDetector()
    
    # Normal reading
    current = {"solar_power_kw": 4.5, ...}
    previous = {"solar_power_kw": 4.3, ...}
    
    is_anomaly, reason = detector.detect_anomaly_rules(current, previous)
    assert not is_anomaly  # Should be normal
```

**Run**:
```bash
pytest tests/test_anomaly.py -v
```

---

## 🧪 Integration Tests

### API Endpoint Tests

**Example Test**:
```python
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_current_reading():
    response = client.get("/api/sim/readings")
    assert response.status_code == 200
    assert "solar_power_kw" in response.json()
```

**Run**:
```bash
pytest tests/test_api.py -v
```

### Database Tests

**Example**:
```python
def test_ingest_reading(db_session):
    reading = {
        "timestamp": "2025-01-15T12:00:00Z",
        "solar_power_kw": 4.5,
        ...
    }
    
    response = client.post("/api/ingest", json=reading)
    assert response.status_code == 200
    assert response.json()["success"] == True
```

---

## 🔍 Manual Testing

### API Testing

**Using curl**:
```bash
# Health check
curl http://localhost:8000/health

# Get reading
curl http://localhost:8000/api/sim/readings

# Trigger alert
curl -X POST http://localhost:8000/api/alerts/mock-drop
```

**Using Swagger UI**:
1. Visit http://localhost:8000/docs
2. Click "Try it out" on any endpoint
3. Execute and view response

### Frontend Testing

1. **Visual Inspection**:
   - Check dashboard loads
   - Verify cards update
   - Test charts render

2. **Interactive Testing**:
   - Click "Simulate Dropout"
   - Verify alert appears
   - Test resolve button

3. **Browser Console**:
   - Open DevTools (F12)
   - Check for errors
   - Monitor network requests

---

## 📊 Performance Testing

### Load Testing

**Using Apache Bench**:
```bash
# Test backend
ab -n 1000 -c 10 http://localhost:8000/api/sim/readings
```

**Using Locust**:
```python
# Create locustfile.py
from locust import HttpUser, task

class ShaktiSenseUser(HttpUser):
    @task
    def get_reading(self):
        self.client.get("/api/sim/readings")
```

### Stress Testing

**Test concurrent requests**:
```python
import asyncio
import httpx

async def test_concurrent():
    async with httpx.AsyncClient() as client:
        tasks = [
            client.get("http://localhost:8000/api/sim/readings")
            for _ in range(100)
        ]
        responses = await asyncio.gather(*tasks)
```

---

## 🐛 Debugging Tests

### Verbose Output

```bash
pytest tests/ -v -s
```

### Debug Failed Tests

```bash
pytest tests/ --pdb
```

### Show Print Statements

```bash
pytest tests/ -s
```

---

## 📝 Writing New Tests

### Test Template

```python
import pytest
from app.services.your_service import YourFunction

def test_your_function():
    # Arrange
    input_data = {...}
    
    # Act
    result = YourFunction(input_data)
    
    # Assert
    assert result is not None
    assert result["expected_key"] == expected_value
```

### Test Database Operations

```python
@pytest.fixture
def db_session():
    from app.db import SessionLocal
    db = SessionLocal()
    yield db
    db.rollback()
    db.close()

def test_database_operation(db_session):
    # Test with database session
    ...
```

---

## ✅ Test Checklist

Before committing:

- [ ] All unit tests pass
- [ ] Integration tests pass
- [ ] No linting errors
- [ ] Code coverage acceptable
- [ ] Edge cases covered
- [ ] Error cases tested

---

## 🔧 Test Configuration

### pytest.ini

Create `pytest.ini` in project root:
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --tb=short
```

---

## 📚 Best Practices

1. **Isolation**: Each test should be independent
2. **Clear Names**: Test names describe what they test
3. **Arrange-Act-Assert**: Follow AAA pattern
4. **Fixtures**: Use fixtures for setup/teardown
5. **Edge Cases**: Test boundaries and errors
6. **Mocking**: Mock external dependencies

---

<div align="center">

**Back to [README](../README.md)** 📚

</div>

