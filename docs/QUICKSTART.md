# 🚀 Quick Start Guide

Get ShaktiSense running in 5 minutes!

## ⚡ Prerequisites Checklist

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ and npm installed
- [ ] Git installed (optional)
- [ ] Code editor (VS Code recommended)

## 🎯 Option 1: Docker Compose (Fastest) 🐳

Perfect for quick demos and testing.

### Steps

1. **Navigate to project directory**
   ```bash
   cd solar
   ```

2. **Copy environment file**
   ```bash
   cp env.example .env
   ```
   *(Optional: Edit `.env` for custom settings)*

3. **Start everything**
   ```bash
   docker compose up
   ```

4. **Access the application**
   - Frontend Dashboard: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### 🛑 Stopping Docker

Press `Ctrl+C` or run:
```bash
docker compose down
```

---

## 💻 Option 2: Local Development

Best for development and customization.

### Step 1: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create data directory
mkdir -p data

# Initialize database
python -c "from app.db import init_db; init_db()"

# Start backend server
uvicorn app.main:app --reload
```

✅ Backend will run at: http://localhost:8000

### Step 2: Frontend Setup (New Terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install Node.js dependencies
npm install

# Start development server
npm run dev
```

✅ Frontend will run at: http://localhost:5173

### Step 3: Train ML Models (Optional)

Open a third terminal:

```bash
cd ml

# Train forecasting model
python train_forecast.py

# Train anomaly detection model
python train_anomaly.py
```

---

## ✅ Verify Installation

### Check Backend

```bash
# Health check
curl http://localhost:8000/health

# Should return: {"status":"healthy"}
```

### Check Frontend

Open http://localhost:5173 in your browser. You should see:
- ✅ Live updating dashboard
- ✅ Real-time sensor readings
- ✅ Interactive charts
- ✅ Cost analytics

### Check API Docs

Visit http://localhost:8000/docs for interactive API documentation.

---

## 🎮 First Steps

### 1. Explore the Dashboard

- View live sensor readings (updates every 2 seconds)
- Check production/consumption charts
- Review cost analytics
- See 24-hour forecast

### 2. Test Alert System

1. Click **"Simulate Dropout"** button
2. Watch alert appear in alerts panel
3. Check `sms_log.txt` for SMS notification (if MOCK_MODE=true)

### 3. Test API Endpoints

Visit http://localhost:8000/docs and try:
- `GET /api/sim/readings` - Get current reading
- `POST /api/alerts/mock-drop` - Trigger alert
- `GET /api/analytics/cost?range=24h` - Get cost data

---

## 🔧 Common Setup Issues

### Port Already in Use

**Backend (port 8000):**
```bash
uvicorn app.main:app --reload --port 8001
```

**Frontend (port 5173):**
Vite will automatically use the next available port.

### Python Dependencies Not Installing

**Windows:**
- Ensure you have Visual C++ Build Tools installed (for scikit-learn)
- Or use pre-built wheels: `pip install --only-binary :all: scikit-learn`

**Linux/Mac:**
```bash
pip install -r requirements.txt
```

### Database Errors

```bash
cd backend
python -c "from app.db import init_db; init_db()"
```

### Frontend Build Errors

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📋 Quick Command Reference

```bash
# Start backend
cd backend && uvicorn app.main:app --reload

# Start frontend
cd frontend && npm run dev

# Run tests
cd backend && pytest ../tests/ -v

# Train models
cd ml && python train_forecast.py && python train_anomaly.py

# Initialize database
cd backend && python -c "from app.db import init_db; init_db()"
```

---

## 🎓 Next Steps

- 📖 Read the [Architecture Guide](ARCHITECTURE.md)
- 🔌 Explore [API Documentation](API.md)
- ⚙️ Check [Configuration Guide](CONFIGURATION.md)
- 🎬 Follow [Demo Script](demo_script.md)

---

## 💡 Tips

- **Hot Reload**: Both servers support hot reload - changes auto-refresh
- **API Docs**: Use `/docs` endpoint for interactive API testing
- **Mock Mode**: SMS alerts log to file when `MOCK_MODE=true`
- **Database**: SQLite file created in `backend/data/` directory

---

<div align="center">

**Ready to go? Check out the [Demo Script](demo_script.md) next!** 🎬

</div>

