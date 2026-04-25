# ⚙️ Configuration Guide

Complete guide to configuring ShaktiSense for your environment.

## 📋 Configuration Files

### Environment Variables

All configuration is done via environment variables. Create a `.env` file in the project root:

```bash
cp env.example .env
# Edit .env with your settings
```

---

## 🗄️ Database Configuration

### SQLite (Default)

Perfect for development and demos:

```bash
DATABASE_URL=sqlite:///./backend/data.db
```

**Notes:**
- Database file created automatically in `backend/data/`
- No additional setup required
- File-based, easy to backup

### PostgreSQL (Production)

For production deployments:

```bash
DATABASE_URL=postgresql://username:password@localhost:5432/shaktisense
```

**Setup Steps:**
1. Install PostgreSQL
2. Create database: `CREATE DATABASE shaktisense;`
3. Update `DATABASE_URL` in `.env`
4. Tables created automatically on first run

**Migration (if needed):**
- Alembic can be added for schema migrations
- Current version: SQLAlchemy auto-create

---

## 🎮 Simulator Configuration

Control the solar microgrid simulator behavior:

### Peak Solar Power

```bash
SIM_PEAK_KW=5.0
```

- Maximum solar generation capacity (kW)
- Default: 5.0 kW
- Typical range: 1.0 - 50.0 kW

### Inverter Efficiency

```bash
INVERTER_EFF=0.95
```

- DC to AC conversion efficiency
- Default: 0.95 (95%)
- Typical range: 0.90 - 0.98

### Battery Capacity

```bash
BATTERY_CAPACITY_KWH=10.0
```

- Total battery capacity in kilowatt-hours
- Default: 10.0 kWh
- Typical range: 5.0 - 50.0 kWh

**Example Configuration:**
```bash
# Small residential system
SIM_PEAK_KW=3.0
INVERTER_EFF=0.95
BATTERY_CAPACITY_KWH=5.0

# Commercial system
SIM_PEAK_KW=50.0
INVERTER_EFF=0.97
BATTERY_CAPACITY_KWH=100.0
```

---

## 💰 Tariff Configuration

### Flat Rate Tariff

Simple single-rate pricing:

```bash
DEFAULT_TARIFF=0.12
```

- Rate in ₹/kWh (or your currency)
- Default: 0.12
- Applied to all hours

### Time-of-Use (TOU) Tariff

Variable rates based on time of day:

```bash
TARIFF_JSON='{"type":"tou","rate":0.12,"peak_rate":0.18,"off_peak_rate":0.08}'
```

**Structure:**
```json
{
  "type": "tou",
  "rate": 0.12,              // Base rate (₹/kWh)
  "peak_rate": 0.18,         // Peak hours rate
  "off_peak_rate": 0.08,     // Off-peak hours rate
  "peak_hours": [6, 7, 8, 9, 18, 19, 20, 21]  // Optional: specify peak hours
}
```

**Default Peak Hours:**
- Morning: 6:00 - 10:00
- Evening: 18:00 - 22:00

**All Other Hours:** Off-peak rate

---

## 📱 SMS Notification Configuration

### Mock Mode (Development)

Log SMS to file instead of sending:

```bash
MOCK_MODE=true
SMS_LOG_FILE=sms_log.txt
```

**Features:**
- No external dependencies
- Perfect for testing
- All SMS logged to file

### Twilio Mode (Production)

Send real SMS via Twilio:

```bash
MOCK_MODE=false
TWILIO_SID=your_account_sid
TWILIO_TOKEN=your_auth_token
TWILIO_FROM=+1234567890
ALERT_PHONE=+1234567890
```

**Getting Twilio Credentials:**
1. Sign up at https://www.twilio.com
2. Get Account SID and Auth Token from dashboard
3. Get phone number from Twilio console
4. Update `.env` with credentials

**Security Note:**
- Never commit `.env` file to git
- Use environment variables in production
- Consider secret management services

---

## 🤖 ML Model Configuration

### Model Paths

```bash
FORECAST_MODEL_PATH=ml/demo_forecast_model.pkl
ANOMALY_MODEL_PATH=ml/demo_anomaly_model.pkl
```

**Default Locations:**
- Models in `ml/` directory
- Auto-load on first use
- Fallback algorithms if models missing

### Training Configuration

Edit training scripts in `ml/` directory:

**Forecast Model** (`train_forecast.py`):
```python
# Training parameters
n_estimators=100      # Number of trees
learning_rate=0.1     # Learning rate
days=30               # Training data days
```

**Anomaly Model** (`train_anomaly.py`):
```python
contamination=0.1     # Expected anomaly rate (10%)
random_state=42       # Reproducibility
```

---

## 🌐 Frontend Configuration

### API URL

Configure backend API endpoint:

```bash
VITE_API_URL=http://localhost:8000
```

**Development:**
- Default: `http://localhost:8000`
- Vite proxy configured in `vite.config.js`

**Production:**
- Set to production backend URL
- Update CORS settings in backend

### Build Configuration

Edit `frontend/vite.config.js`:

```javascript
export default defineConfig({
  server: {
    port: 5173,           // Dev server port
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
```

---

## 🔒 Security Configuration

### CORS Settings

Edit `backend/app/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://yourdomain.com"  # Add production domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Environment Variables Security

**Never expose:**
- `TWILIO_TOKEN`
- `TWILIO_SID`
- Database passwords
- API keys

**Best Practices:**
- Use `.env` file (in `.gitignore`)
- Use secret management in production
- Rotate credentials regularly
- Use different credentials per environment

---

## 📊 Performance Configuration

### Database Connection Pooling

For PostgreSQL, configure pool size:

```python
# In backend/app/db.py
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20
)
```

### Backend Server Workers

For production, use multiple workers:

```bash
uvicorn app.main:app --workers 4 --host 0.0.0.0 --port 8000
```

---

## 🔧 Development vs Production

### Development Settings

```bash
# .env.development
DATABASE_URL=sqlite:///./backend/data.db
MOCK_MODE=true
DEBUG=true
LOG_LEVEL=DEBUG
```

### Production Settings

```bash
# .env.production
DATABASE_URL=postgresql://user:pass@db:5432/shaktisense
MOCK_MODE=false
DEBUG=false
LOG_LEVEL=INFO
```

---

## 📝 Configuration Template

Complete `.env` example:

```bash
# ============================================
# Database Configuration
# ============================================
DATABASE_URL=sqlite:///./backend/data.db

# ============================================
# Simulator Configuration
# ============================================
SIM_PEAK_KW=5.0
INVERTER_EFF=0.95
BATTERY_CAPACITY_KWH=10.0

# ============================================
# Tariff Configuration
# ============================================
DEFAULT_TARIFF=0.12
# OR use time-of-use:
# TARIFF_JSON={"type":"tou","rate":0.12,"peak_rate":0.18,"off_peak_rate":0.08}

# ============================================
# SMS Notification (Twilio)
# ============================================
MOCK_MODE=true
TWILIO_SID=your_twilio_sid_here
TWILIO_TOKEN=your_twilio_token_here
TWILIO_FROM=+1234567890
ALERT_PHONE=+1234567890
SMS_LOG_FILE=sms_log.txt

# ============================================
# ML Model Paths
# ============================================
FORECAST_MODEL_PATH=ml/demo_forecast_model.pkl
ANOMALY_MODEL_PATH=ml/demo_anomaly_model.pkl

# ============================================
# Frontend Configuration
# ============================================
VITE_API_URL=http://localhost:8000
```

---

## ✅ Configuration Checklist

Before running:

- [ ] Database URL configured
- [ ] Simulator parameters set
- [ ] Tariff rate configured
- [ ] SMS settings (mock or Twilio)
- [ ] ML model paths correct
- [ ] CORS origins updated (if needed)
- [ ] `.env` file created and configured
- [ ] Environment variables loaded

---

## 🐛 Troubleshooting Configuration

### Variables Not Loading

1. Check `.env` file exists in root directory
2. Verify variable names match exactly
3. Restart server after changes
4. Check for typos in variable names

### Database Connection Issues

```bash
# Test SQLite
python -c "import sqlite3; sqlite3.connect('backend/data.db')"

# Test PostgreSQL
psql -h localhost -U username -d shaktisense
```

### SMS Not Working

1. Verify `MOCK_MODE` setting
2. Check Twilio credentials (if using real SMS)
3. Check `sms_log.txt` file permissions
4. Verify phone number format: `+1234567890`

---

<div align="center">

**Next: [Testing Guide](TESTING.md)** 🧪

</div>

