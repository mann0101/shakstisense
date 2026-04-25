# PowerShell script to setup phone alerts
# Usage: .\scripts\setup_phone_alerts.ps1

Write-Host "=== Phone Alert Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item env.example .env
    Write-Host ".env file created!" -ForegroundColor Green
} else {
    Write-Host ".env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "Please enter your phone number (with country code):" -ForegroundColor Yellow
Write-Host "Example: +919876543210 (India) or +1234567890 (US)" -ForegroundColor Gray
$phoneNumber = Read-Host "Phone Number"

if ($phoneNumber -notmatch '^\+\d{10,15}$') {
    Write-Host "Warning: Phone number format may be incorrect" -ForegroundColor Yellow
    Write-Host "Expected format: +1234567890 (with + and country code)" -ForegroundColor Gray
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne 'y') {
        Write-Host "Setup cancelled" -ForegroundColor Red
        exit
    }
}

Write-Host ""
Write-Host "Choose mode:" -ForegroundColor Yellow
Write-Host "1. Mock Mode (logs to file - for testing)" -ForegroundColor White
Write-Host "2. Twilio Mode (real SMS - requires Twilio account)" -ForegroundColor White
$mode = Read-Host "Enter choice (1 or 2)"

# Read current .env
$envContent = Get-Content .env -Raw

if ($mode -eq "1") {
    # Mock mode
    $envContent = $envContent -replace 'MOCK_MODE=.*', "MOCK_MODE=true"
    $envContent = $envContent -replace 'ALERT_PHONE=.*', "ALERT_PHONE=$phoneNumber"
    Write-Host ""
    Write-Host "Configured for Mock Mode" -ForegroundColor Green
    Write-Host "Alerts will be logged to sms_log.txt" -ForegroundColor Gray
} else {
    # Twilio mode
    Write-Host ""
    Write-Host "Enter Twilio credentials:" -ForegroundColor Yellow
    $twilioSid = Read-Host "Twilio Account SID"
    $twilioToken = Read-Host "Twilio Auth Token"
    $twilioFrom = Read-Host "Twilio Phone Number (FROM)"
    
    $envContent = $envContent -replace 'MOCK_MODE=.*', "MOCK_MODE=false"
    $envContent = $envContent -replace 'TWILIO_SID=.*', "TWILIO_SID=$twilioSid"
    $envContent = $envContent -replace 'TWILIO_TOKEN=.*', "TWILIO_TOKEN=$twilioToken"
    $envContent = $envContent -replace 'TWILIO_FROM=.*', "TWILIO_FROM=$twilioFrom"
    $envContent = $envContent -replace 'ALERT_PHONE=.*', "ALERT_PHONE=$phoneNumber"
    
    Write-Host ""
    Write-Host "Configured for Twilio Mode" -ForegroundColor Green
    Write-Host "Real SMS will be sent to your phone" -ForegroundColor Gray
}

# Write updated .env
Set-Content -Path .env -Value $envContent

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Restart the backend server" -ForegroundColor White
Write-Host "2. Test alerts by clicking 'Simulate Dropout' in dashboard" -ForegroundColor White
Write-Host "3. Check sms_log.txt (mock mode) or your phone (Twilio mode)" -ForegroundColor White
Write-Host ""

