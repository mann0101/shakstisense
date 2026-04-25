# 📱 Setting Up Phone Alerts

Guide to configure SMS alerts to your phone number.

## 🎯 Two Options

### Option 1: Mock Mode (Testing - No Real SMS)
- Alerts are logged to `sms_log.txt` file
- No external service needed
- Perfect for testing and demos
- Free

### Option 2: Twilio (Real SMS)
- Sends actual SMS to your phone
- Requires Twilio account (free trial available)
- Production-ready
- Small cost per SMS

---

## ⚙️ Quick Setup

### Step 1: Create .env File

Copy the example file:
```bash
cp env.example .env
```

### Step 2: Edit .env File

Open `.env` and set your phone number:

```bash
# For Mock Mode (Testing)
MOCK_MODE=true
ALERT_PHONE=+1234567890  # Your phone number with country code
SMS_LOG_FILE=sms_log.txt

# For Real SMS (Twilio)
MOCK_MODE=false
TWILIO_SID=your_twilio_sid
TWILIO_TOKEN=your_twilio_token
TWILIO_FROM=+1234567890  # Your Twilio phone number
ALERT_PHONE=+1234567890  # Your phone number
```

### Step 3: Restart Backend

After changing `.env`, restart the backend server.

---

## 📝 Phone Number Format

**Important**: Use international format with country code

✅ **Correct**:
- `+1234567890` (US)
- `+919876543210` (India)
- `+447911123456` (UK)

❌ **Wrong**:
- `1234567890` (missing +)
- `(123) 456-7890` (no formatting)
- `123-456-7890` (no country code)

---

## 🧪 Testing Alerts

### Test Mock Mode

1. Set `MOCK_MODE=true` in `.env`
2. Set `ALERT_PHONE=+YOUR_NUMBER`
3. Restart backend
4. Trigger alert: Click "Simulate Dropout" in dashboard
5. Check `sms_log.txt` file for logged message

### Test Real SMS (Twilio)

1. Get Twilio credentials (see below)
2. Set `MOCK_MODE=false` in `.env`
3. Add Twilio credentials
4. Restart backend
5. Trigger alert
6. Check your phone!

---

## 🔑 Getting Twilio Credentials

### Step 1: Sign Up
1. Go to https://www.twilio.com/try-twilio
2. Create free account (trial includes $15 credit)

### Step 2: Get Credentials
1. Go to Twilio Console Dashboard
2. Find:
   - **Account SID**: Copy this to `TWILIO_SID`
   - **Auth Token**: Copy this to `TWILIO_TOKEN`

### Step 3: Get Phone Number
1. Go to "Phone Numbers" → "Manage" → "Buy a number"
2. Choose a number (or use trial number)
3. Copy number to `TWILIO_FROM` (format: +1234567890)

### Step 4: Verify Your Phone (Trial)
- For trial accounts, verify your phone number first
- Go to "Phone Numbers" → "Verified Caller IDs"
- Add your phone number

---

## ✅ Verify Setup

### Check Configuration

```bash
# Check if .env exists
cat .env | grep PHONE

# Should show:
# ALERT_PHONE=+YOUR_NUMBER
```

### Test Alert

1. **Via Dashboard**: Click "Simulate Dropout" button
2. **Via API**:
   ```bash
   curl -X POST http://localhost:8000/api/alerts/mock-drop
   ```

### Check Results

**Mock Mode**:
```bash
cat backend/sms_log.txt
# Should show logged SMS
```

**Twilio Mode**:
- Check your phone for SMS
- Check Twilio console for message logs

---

## 🔧 Troubleshooting

### Mock Mode Not Working
- Check `sms_log.txt` file exists and is writable
- Verify `ALERT_PHONE` is set in `.env`
- Restart backend after changes

### Twilio Not Sending
- Verify credentials are correct
- Check phone number format (+country code)
- For trial: Verify your phone number first
- Check Twilio console for error messages
- Ensure `MOCK_MODE=false`

### Phone Number Format Error
- Must start with `+`
- Include country code
- No spaces or dashes
- Example: `+1234567890`

---

## 💡 Tips

1. **Start with Mock Mode**: Test first, then switch to Twilio
2. **Check Logs**: `sms_log.txt` shows all mock SMS
3. **Twilio Trial**: Free $15 credit, enough for testing
4. **Restart Required**: Always restart backend after `.env` changes

---

## 📞 Example Configuration

```bash
# .env file
MOCK_MODE=true
ALERT_PHONE=+919876543210
SMS_LOG_FILE=sms_log.txt
```

After setup, alerts will be sent to your phone when:
- Solar dropout detected
- Anomaly detected
- Battery critically low
- You click "Simulate Dropout"

