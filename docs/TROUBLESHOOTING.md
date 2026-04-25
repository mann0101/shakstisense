# 🐛 Troubleshooting Guide

Common issues and solutions for ShaktiSense.

## 🚨 Quick Troubleshooting

| Issue | Quick Fix |
|-------|-----------|
| Backend won't start | Check port 8000 is available |
| Frontend won't connect | Ensure backend is running first |
| Database errors | Run database initialization |
| Dependencies missing | Run `pip install -r requirements.txt` |
| Port conflicts | Change ports in config |

---

## 🔧 Backend Issues

### Port Already in Use

**Error:**
```
ERROR:    [Errno 48] Address already in use
```

**Solution:**
```bash
# Find process using port 8000
# Windows:
netstat -ano | findstr :8000

# Linux/Mac:
lsof -i :8000

# Kill process or use different port:
uvicorn app.main:app --reload --port 8001
```

### Module Not Found Errors

**Error:**
```
ModuleNotFoundError: No module named 'app'
```

**Solution:**
1. Ensure you're in the `backend` directory:
   ```bash
   cd backend
   uvicorn app.main:app --reload
   ```

2. Or install as package:
   ```bash
   pip install -e .
   ```

### Database Lock Errors (SQLite)

**Error:**
```
database is locked
```

**Solutions:**
1. Close other connections to database
2. Check for stuck processes
3. Delete database file and reinitialize:
   ```bash
   rm backend/data.db
   python -c "from app.db import init_db; init_db()"
   ```

### Import Errors

**Error:**
```
ImportError: cannot import name 'X' from 'app.Y'
```

**Solution:**
1. Check all `__init__.py` files exist in modules
2. Verify Python path includes backend directory
3. Restart Python interpreter

---

## 🎨 Frontend Issues

### Cannot Connect to Backend

**Error:**
```
Network Error: Failed to fetch
```

**Solutions:**
1. Verify backend is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check API URL in `frontend/src/api.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost:8000';
   ```

3. Check CORS settings in backend

### Port Already in Use

**Error:**
```
Port 5173 is in use
```

**Solution:**
Vite will automatically use next available port, or specify:
```bash
npm run dev -- --port 5174
```

### Build Errors

**Error:**
```
Module not found: Can't resolve 'X'
```

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Charts Not Rendering

**Solutions:**
1. Check browser console for errors
2. Verify Recharts is installed:
   ```bash
   npm list recharts
   ```
3. Check data format matches expected schema

---

## 💾 Database Issues

### Database Not Initialized

**Error:**
```
table 'sensor_readings' does not exist
```

**Solution:**
```bash
cd backend
python -c "from app.db import init_db; init_db()"
```

### Migration Errors

**Solution:**
Delete database and reinitialize:
```bash
rm backend/data.db
python -c "from app.db import init_db; init_db()"
```

### PostgreSQL Connection Issues

**Error:**
```
could not connect to server
```

**Solutions:**
1. Verify PostgreSQL is running
2. Check connection string format:
   ```
   postgresql://user:password@host:port/database
   ```
3. Test connection:
   ```bash
   psql -h localhost -U username -d shaktisense
   ```

---

## 🤖 ML Model Issues

### Model Not Found

**Error:**
```
FileNotFoundError: ml/demo_forecast_model.pkl
```

**Solutions:**
1. Train the models:
   ```bash
   cd ml
   python train_forecast.py
   python train_anomaly.py
   ```

2. System will use fallback algorithms if models missing
3. Check model path in environment variables

### Model Loading Errors

**Error:**
```
pickle.UnpicklingError
```

**Solutions:**
1. Delete corrupted model file
2. Retrain model
3. Check Python version compatibility

### Prediction Errors

**Error:**
```
ValueError: Number of features does not match
```

**Solution:**
Retrain model with current feature set:
```bash
cd ml
python train_forecast.py
```

---

## 📱 SMS Notification Issues

### SMS Not Sending (Mock Mode)

**Check:**
1. Verify `MOCK_MODE=true` in `.env`
2. Check `sms_log.txt` file exists and is writable
3. Check file permissions

**Solution:**
```bash
touch sms_log.txt
chmod 666 sms_log.txt
```

### Twilio SMS Not Sending

**Check:**
1. Verify credentials in `.env`:
   ```bash
   TWILIO_SID=...
   TWILIO_TOKEN=...
   TWILIO_FROM=...
   ALERT_PHONE=...
   ```

2. Check `MOCK_MODE=false`
3. Test Twilio credentials:
   ```python
   from twilio.rest import Client
   client = Client(SID, TOKEN)
   # Test connection
   ```

4. Verify phone number format: `+1234567890`

---

## 🔄 Simulator Issues

### No Data Generated

**Check:**
1. Verify simulator is being called
2. Check simulator configuration:
   ```bash
   SIM_PEAK_KW=5.0
   ```

3. Check backend logs for errors

### Unrealistic Values

**Adjust:**
- `SIM_PEAK_KW`: Maximum solar power
- `INVERTER_EFF`: Efficiency (0.90-0.98)
- `BATTERY_CAPACITY_KWH`: Battery size

---

## 📊 Performance Issues

### Slow API Responses

**Solutions:**
1. Add database indexes:
   ```python
   # Already indexed: timestamp fields
   ```

2. Limit query results:
   ```python
   .limit(100)
   ```

3. Use connection pooling for PostgreSQL

### High Memory Usage

**Solutions:**
1. Limit historical data queries
2. Implement pagination
3. Clear old data periodically

---

## 🐳 Docker Issues

### Containers Won't Start

**Check:**
1. Docker is running
2. Ports not in use:
   ```bash
   docker ps
   ```

3. Check docker-compose logs:
   ```bash
   docker compose logs
   ```

### Database Not Persisting

**Solution:**
Ensure volumes are configured:
```yaml
volumes:
  - ./backend/data:/app/data
```

---

## 🔍 Debugging Tips

### Enable Debug Logging

**Backend:**
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

**Frontend:**
Check browser console (F12)

### Check API Endpoints

```bash
# Health check
curl http://localhost:8000/health

# Test endpoint
curl http://localhost:8000/api/sim/readings
```

### Database Inspection

**SQLite:**
```bash
sqlite3 backend/data.db
.tables
SELECT * FROM sensor_readings LIMIT 10;
```

---

## 📞 Getting Help

### Check Logs

**Backend logs:**
- Check terminal output
- Check `backend/logs/` if configured

**Frontend logs:**
- Browser console (F12)
- Network tab for API calls

### Common Solutions

1. **Restart everything:**
   ```bash
   # Stop all processes
   # Start backend
   # Start frontend
   ```

2. **Clean install:**
   ```bash
   # Backend
   pip install -r requirements.txt --force-reinstall
   
   # Frontend
   rm -rf node_modules
   npm install
   ```

3. **Reset database:**
   ```bash
   rm backend/data.db
   python -c "from app.db import init_db; init_db()"
   ```

---

## ✅ Pre-Flight Checklist

Before reporting issues, verify:

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] All dependencies installed
- [ ] Database initialized
- [ ] Environment variables set
- [ ] Ports available
- [ ] No conflicting processes
- [ ] Logs checked for errors

---

## 🆘 Still Having Issues?

1. Check [GitHub Issues](https://github.com/your-repo/issues)
2. Review error messages carefully
3. Check logs for detailed errors
4. Verify configuration matches examples
5. Try clean install

---

<div align="center">

**Check other docs: [Configuration](CONFIGURATION.md) • [API](API.md)** 📚

</div>

