# Quick Start Guide

Get ShaktiSense running in 5 minutes!

## Prerequisites

- Python 3.10+ installed
- Node.js 18+ and npm installed
- (Optional) Docker Desktop

## Option 1: Local Setup (Fastest)

### 1. Install Dependencies

```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend  
cd ../frontend
npm install
```

### 2. Start Backend

```bash
# From backend directory
cd backend
mkdir -p data
python -c "from app.db import init_db; init_db()"
uvicorn app.main:app --reload
```

Backend runs at: http://localhost:8000

### 3. Start Frontend (New Terminal)

```bash
cd frontend
npm run dev
```

Frontend runs at: http://localhost:5173

### 4. Open Dashboard

Open http://localhost:5173 in your browser. The dashboard will auto-update every 2 seconds with simulated data.

## Option 2: Docker Compose

```bash
# Copy environment file
cp env.example .env

# Start everything
docker compose up
```

Then open http://localhost:5173

## Test It Works

1. **Check Backend**: http://localhost:8000/docs (API documentation)
2. **Check Frontend**: http://localhost:5173 (Dashboard)
3. **Trigger Alert**: Click "Simulate Dropout" button on dashboard
4. **View Alert**: Alert appears in alerts panel
5. **Check SMS Log**: Look for `sms_log.txt` file (if MOCK_MODE=true)

## Common Issues

- **Port 8000 in use**: Change port: `uvicorn app.main:app --reload --port 8001`
- **Port 5173 in use**: Vite will automatically use next available port
- **Module not found**: Make sure you're in the correct directory when running commands
- **Database errors**: Run `python -c "from app.db import init_db; init_db()"` from backend directory

## Next Steps

- See [README.md](README.md) for full documentation
- See [docs/demo_script.md](docs/demo_script.md) for demo walkthrough
- Train ML models: `cd ml && python train_forecast.py && python train_anomaly.py`

Enjoy! 🚀

