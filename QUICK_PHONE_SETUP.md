# 📱 Quick Phone Alert Setup

Your phone number is now configured: **+916355219628**

## ✅ Current Configuration

- **Phone Number**: +916355219628
- **Mode**: Mock Mode (alerts logged to file)
- **Log File**: `backend/sms_log.txt`

## 🧪 Test It Now

1. **Restart Backend** (if it's running):
   - Stop current backend (Ctrl+C)
   - Start again: `cd backend && python -m uvicorn app.main:app --reload`

2. **Trigger Alert**:
   - Open dashboard: http://localhost:5173
   - Click **"Simulate Dropout"** button
   - Or use API: `curl -X POST http://localhost:8000/api/alerts/mock-drop`

3. **Check Alert**:
   ```bash
   cat backend/sms_log.txt
   ```
   You should see the alert logged!

## 📲 For Real SMS (Optional)

To receive **actual SMS** on your phone:

### Step 1: Get Twilio Account
1. Sign up: https://www.twilio.com/try-twilio
2. Free trial includes $15 credit
3. Get Account SID and Auth Token from dashboard

### Step 2: Get Twilio Phone Number
1. In Twilio Console → Phone Numbers
2. Buy a number (or use trial number)
3. Copy the number (format: +1234567890)

### Step 3: Update .env File

Edit `.env` and change:
```bash
MOCK_MODE=false
TWILIO_SID=your_account_sid_here
TWILIO_TOKEN=your_auth_token_here
TWILIO_FROM=+your_twilio_phone_number
ALERT_PHONE=+916355219628
```

### Step 4: Restart Backend

After updating `.env`, restart the backend server.

### Step 5: Test

Trigger an alert and check your phone!

## 📝 Phone Number Format

**Important**: Always use international format
- ✅ Correct: `+916355219628`
- ❌ Wrong: `916355219628` (missing +)
- ❌ Wrong: `+91 6355219628` (no spaces)

## 🔍 Check Current Settings

```bash
# View .env file
cat .env | grep PHONE
cat .env | grep MOCK
```

## 🐛 Troubleshooting

**Alerts not logging?**
- Check `backend/sms_log.txt` file exists
- Verify `ALERT_PHONE` is set in `.env`
- Restart backend after changes

**Twilio not sending?**
- Verify credentials are correct
- Check phone number format (+country code)
- For trial: Verify your phone number in Twilio console
- Check Twilio console for error messages

## 📞 Your Current Setup

```
Phone: +916355219628
Mode: Mock (testing)
File: backend/sms_log.txt
```

Alerts will be logged when:
- Solar dropout detected
- Anomaly detected  
- Battery critically low
- You trigger mock dropout

---

**Ready to test?** Restart backend and click "Simulate Dropout" in the dashboard! 🚀

