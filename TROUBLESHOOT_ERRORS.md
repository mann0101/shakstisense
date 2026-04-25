# Troubleshooting Common Errors

## If You're Seeing an Error

### 1. **Check What Error You're Seeing**

The JSON output you showed is actually **correct** - it's the API root endpoint response:
```json
{"message": "ShaktiSense API - Solar Microgrid Demo", "version":"1.0.0", "docs":"/docs"}
```

### 2. **Common Issues & Solutions**

#### Backend Not Running
**Error**: Connection refused, Network error
**Solution**: 
```bash
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

#### Frontend Can't Connect to Backend
**Error**: CORS error, Failed to fetch
**Solution**: 
- Check backend is running on port 8000
- Verify CORS is configured in `backend/app/main.py`
- Check browser console (F12) for detailed error

#### Port Already in Use
**Error**: Address already in use
**Solution**:
```powershell
# Find process using port 8000
netstat -ano | findstr :8000
# Kill the process or use different port
```

#### Frontend Not Loading
**Error**: Blank page, loading forever
**Solution**:
```bash
cd frontend
npm install
npm run dev
```

### 3. **Check Server Status**

**Backend Health Check**:
```bash
curl http://localhost:8000/health
# Should return: {"status":"healthy"}
```

**Frontend**:
- Open http://localhost:5173 in browser
- Check browser console (F12) for errors

### 4. **Get Detailed Error Messages**

**Browser Console** (F12):
- Open Developer Tools
- Go to Console tab
- Look for red error messages

**Backend Logs**:
- Check terminal where backend is running
- Look for Python traceback errors

### 5. **Quick Fixes**

**Restart Everything**:
```bash
# Stop all processes
# Then restart backend and frontend
```

**Clean Start**:
```bash
# Backend
cd backend
python -c "from app.db import init_db; init_db()"
python -m uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm run dev
```

## Need More Help?

Please share:
1. **Exact error message** (copy/paste)
2. **Where you see it** (browser console, terminal, etc.)
3. **What you were doing** when error occurred
4. **Screenshot** if possible

