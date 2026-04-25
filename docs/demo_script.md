# 🎬 ShaktiSense Multi-Page Demo Script

Complete step-by-step demo walkthrough for the multi-page ShaktiSense application.

## Pre-Demo Setup

1. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   pip install -r requirements.txt
   
   # Frontend
   cd ../frontend
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp env.example .env
   # Edit .env and set your phone number: ALERT_PHONE=+YOUR_NUMBER
   ```

3. **Initialize Database**
   ```bash
   cd backend
   python -c "from app.db import init_db; init_db()"
   ```

4. **Train ML Models (Optional)**
   ```bash
   cd ml
   python train_forecast.py
   python train_anomaly.py
   ```

## Demo Flow

### Step 1: Start Services

**Terminal 1 - Backend:**
```bash
cd backend
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

### Step 2: Dashboard Overview (2 minutes)

**Navigate to:** http://localhost:5173/dashboard

**Show:**
1. **Welcome Toast** - Dismiss or let it auto-dismiss
2. **Metric Cards** - 5 cards showing:
   - Solar Power (with sparkline)
   - Grid Import (with sparkline)
   - Battery SOC
   - Current Cost
   - Active Alerts count
3. **Mini Charts** - Last 24h production and grid import
4. **Quick Actions** - Buttons to navigate to other pages

**Highlight:**
- Real-time updates (cards refresh every 2 seconds)
- Sparkline charts in metric cards
- Click "Active Alerts" card to navigate to alerts page

---

### Step 3: Live Monitor (3 minutes)

**Navigate to:** Click "Live Monitor" in sidebar or `/live`

**Show:**
1. **Connection Status** - Green indicator showing "Connected"
2. **Live KPIs** - 4 metric cards updating in real-time
3. **Live Chart** - Streaming line chart with:
   - Solar power (yellow)
   - Inverter power (green)
   - Grid import (red)
   - Battery SOC (blue, dashed)
4. **Detailed Metrics** - Solar panel and battery details
5. **Simulate Dropout Button** - Red button in top right

**Demo Action:**
- Click **"Simulate Dropout"** button
- Watch chart show solar drop to zero
- Explain this triggers the alert system

**Highlight:**
- WebSocket streaming (1-2 second updates)
- Real-time visualization
- Panic button for demo

---

### Step 4: Alerts Page (2 minutes)

**Navigate to:** Click "Alerts" in sidebar or `/alerts`

**Show:**
1. **Alert from Step 3** - Should appear in the table
2. **Filters** - Demonstrate:
   - Status filter (All/Active/Resolved)
   - Type filter (All/Anomaly/Dropout)
3. **Alert Details** - Show timestamp, type, message
4. **Actions** - Click "Resolve" button on an alert
5. **Alert Summary** - Total, Active, Resolved counts

**Demo Action:**
- Filter by "Active Only"
- Click "Resolve" on an alert
- Show alert moves to resolved state
- Check `backend/sms_log.txt` for SMS notification

**Highlight:**
- Real-time alert updates
- Filtering and pagination
- Optimistic UI updates

---

### Step 5: Analytics Page (2 minutes)

**Navigate to:** Click "Analytics" in sidebar or `/analytics`

**Show:**
1. **Date Range Picker** - Select "Last 7 Days"
2. **Production vs Consumption Chart** - Stacked area chart
3. **Summary Stats** - 4 metric cards:
   - Total Solar Production
   - Total Consumption
   - Grid Import
   - Self-Sufficiency %
4. **Export CSV Button** - Download data

**Demo Action:**
- Change date range to "Last 30 Days"
- Show chart updates
- Click "Export CSV" to download data

**Highlight:**
- Historical data analysis
- Flexible date ranges
- Data export functionality

---

### Step 6: Costs Page (3 minutes)

**Navigate to:** Click "Costs" in sidebar or `/costs`

**Show:**
1. **Cost Summary Cards** - Total cost, savings, energy metrics
2. **Daily Cost Chart** - Bar chart showing daily breakdown
3. **Cost Formula** - Breakdown of instantaneous cost calculation
4. **LCOE Calculator** - Interactive panel:
   - Adjust CAPEX, lifetime, discount rate
   - Show real-time LCOE calculation
   - Explain what LCOE means
5. **Cumulative Savings** - Visual savings metric

**Demo Action:**
- Adjust LCOE inputs (e.g., change CAPEX to 600000)
- Show LCOE value updates
- Explain the financial implications

**Highlight:**
- Detailed cost breakdown
- Interactive LCOE calculator
- Financial insights

---

### Step 7: Forecast Page (2 minutes)

**Navigate to:** Click "Forecast" in sidebar or `/forecast`

**Show:**
1. **Forecast Chart** - 24-hour prediction with confidence bands
2. **Forecast Period Selector** - Switch between 12/24/48/72 hours
3. **Forecast Metrics** - Average, peak, confidence
4. **Model Information** - ML model details
5. **Expected Performance** - MAE, RMSE, R² scores
6. **Detailed Forecast Table** - Hour-by-hour predictions

**Demo Action:**
- Change forecast period to 48 hours
- Show chart updates
- Explain confidence intervals

**Highlight:**
- ML-powered predictions
- Confidence visualization
- Model transparency

---

### Step 8: Devices Page (2 minutes)

**Navigate to:** Click "Devices" in sidebar or `/devices`

**Show:**
1. **Devices Table** - List of sensors/devices
2. **Device Status** - Active/Inactive indicators
3. **Last Seen** - Timestamp of last reading
4. **Actions** - Edit and Simulate buttons

**Demo Action:**
- Click "Add Device" button
- Fill form: Name="Test Sensor", Type="Sensor", Location="Test"
- Click "Create"
- Click "Simulate" on a device
- Show reading generated

**Highlight:**
- Device management
- Simulate readings from specific devices
- Status tracking

---

### Step 9: Reports Page (1 minute)

**Navigate to:** Click "Reports" in sidebar or `/reports`

**Show:**
1. **Report Configuration** - Date range and type selection
2. **Export Buttons** - CSV and PDF export
3. **Report Preview** - Summary statistics

**Demo Action:**
- Select date range
- Click "Export CSV"
- Show file download

**Highlight:**
- Data export functionality
- Report generation
- Scheduled reports (coming soon)

---

### Step 10: Settings Page (1 minute)

**Navigate to:** Click "Settings" in sidebar or `/settings`

**Show:**
1. **Tariff Configuration** - Default tariff rate
2. **SMS Alert Settings** - Phone number, mock mode toggle
3. **Twilio Configuration** - For real SMS (if needed)
4. **User Profile** - Current user info

**Demo Action:**
- Show phone number configured
- Toggle mock mode
- Explain Twilio setup for real SMS

**Highlight:**
- Centralized configuration
- Easy phone number management
- Mock mode for testing

---

## Complete Demo Flow Summary

1. **Dashboard** (2 min) - Overview and navigation
2. **Live Monitor** (3 min) - Real-time streaming, trigger dropout
3. **Alerts** (2 min) - View and resolve alerts
4. **Analytics** (2 min) - Historical analysis
5. **Costs** (3 min) - Cost breakdown and LCOE
6. **Forecast** (2 min) - ML predictions
7. **Devices** (2 min) - Device management
8. **Reports** (1 min) - Export functionality
9. **Settings** (1 min) - Configuration

**Total Time:** ~18 minutes

---

## Key Demo Points

### Technical Highlights
- **Multi-page Architecture**: Professional routing structure
- **Real-time Updates**: WebSocket + polling fallback
- **State Management**: React Query for caching
- **Responsive Design**: Works on all screen sizes
- **Accessibility**: ARIA labels, keyboard navigation

### Feature Highlights
- **Live Monitoring**: 1-2 second updates
- **Cost Analytics**: Instant, daily, and LCOE
- **ML Forecasting**: 12/24/48/72 hour predictions
- **Alert System**: Rule-based + ML detection
- **Device Management**: Add, edit, simulate devices
- **Data Export**: CSV/PDF reports

### Business Value
- **Cost Savings**: Track and optimize energy costs
- **Predictive Maintenance**: Forecast and anomaly detection
- **Operational Efficiency**: Real-time monitoring
- **Scalability**: Multi-device support

---

## Troubleshooting During Demo

**If frontend doesn't load:**
- Check backend is running on port 8000
- Check browser console for errors
- Verify CORS settings

**If WebSocket doesn't connect:**
- System falls back to polling automatically
- Check backend logs for WebSocket errors

**If alerts don't appear:**
- Check database is initialized
- Verify backend is running
- Check `sms_log.txt` for notifications

---

## Post-Demo

**Questions to Address:**
1. How does the ML forecasting work?
2. Can this integrate with real sensors?
3. What's the cost of running this system?
4. How scalable is the architecture?
5. Can we customize the dashboard?

**Next Steps:**
- Review API documentation at `/docs`
- Check out the code structure
- Explore ML training scripts
- Test with your own data

---

<div align="center">

**Ready to demo! Follow the steps above for a complete walkthrough.** 🚀

</div>
