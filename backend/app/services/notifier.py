"""Notification service for SMS alerts using Twilio (mockable)."""
import os
import smtplib
from email.mime.text import MIMEText
from typing import Optional
from datetime import datetime

MOCK_MODE = os.getenv("MOCK_MODE", "true").lower() == "true"
USE_EMAIL_SMS = os.getenv("USE_EMAIL_SMS", "false").lower() == "true"

if not MOCK_MODE:
    try:
        from twilio.rest import Client as TwilioClient
        HAS_TWILIO = True
    except ImportError:
        HAS_TWILIO = False
        if not USE_EMAIL_SMS:
            MOCK_MODE = True
            print("Warning: Twilio not installed, using mock mode")
else:
    HAS_TWILIO = False


class Notifier:
    """SMS notification service with Twilio support and mock mode."""
    
    def __init__(self):
        self.mock_mode = MOCK_MODE
        self.use_email_sms = USE_EMAIL_SMS
        self.twilio_client = None
        self.twilio_from = os.getenv("TWILIO_FROM")
        self.alert_phone = os.getenv("ALERT_PHONE")
        self.log_file = os.getenv("SMS_LOG_FILE", "sms_log.txt")
        
        # Email-to-SMS configuration
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user = os.getenv("SMTP_USER")
        self.smtp_password = os.getenv("SMTP_PASSWORD")
        
        if not self.mock_mode and HAS_TWILIO:
            sid = os.getenv("TWILIO_SID")
            token = os.getenv("TWILIO_TOKEN")
            if sid and token and sid != "your_twilio_sid_here":
                try:
                    self.twilio_client = TwilioClient(sid, token)
                except Exception as e:
                    print(f"Warning: Failed to initialize Twilio: {e}")
                    if not self.use_email_sms:
                        self.mock_mode = True
            else:
                if not self.use_email_sms:
                    print("Warning: Twilio credentials not found, using mock mode")
                    self.mock_mode = True
    
    def send_sms(self, phone: str, message: str) -> dict:
        """
        Send SMS alert.
        
        Returns:
            {
                "success": bool,
                "message": str,
                "sid": Optional[str] (Twilio message SID)
            }
        """
        if self.mock_mode:
            return self._mock_send(phone, message)
        elif self.use_email_sms:
            return self._email_sms_send(phone, message)
        else:
            return self._real_send(phone, message)
    
    def _mock_send(self, phone: str, message: str) -> dict:
        """Mock SMS sending - logs to file."""
        timestamp = datetime.utcnow().isoformat()
        log_entry = f"[{timestamp}] SMS to {phone}: {message}\n"
        
        try:
            with open(self.log_file, "a", encoding="utf-8") as f:
                f.write(log_entry)
            print(f"Mock SMS sent: {log_entry.strip()}")
        except Exception as e:
            print(f"Error writing SMS log: {e}")
        
        return {
            "success": True,
            "message": "SMS sent (mock mode)",
            "sid": f"mock_{timestamp}"
        }
    
    def _email_sms_send(self, phone: str, message: str) -> dict:
        """Send SMS via email-to-SMS gateway (works for most carriers)."""
        if not self.smtp_user or not self.smtp_password:
            return {
                "success": False,
                "message": "SMTP credentials not configured",
                "sid": None
            }
        
        # Convert phone to email-to-SMS format
        # For Indian numbers: +91XXXXXXXXXX -> XXXXXXXXXX@carrier_gateway
        phone_clean = phone.replace("+", "").replace("-", "").replace(" ", "")
        
        # Indian carrier email-to-SMS gateways
        carrier_gateways = {
            "91": {  # India
                "default": f"{phone_clean[2:]}@sms.way2sms.com",  # Works for most
            }
        }
        
        # Determine carrier gateway
        if phone_clean.startswith("91") and len(phone_clean) == 12:
            # Indian number - use way2sms or similar
            to_email = f"{phone_clean[2:]}@sms.way2sms.com"
        else:
            # For other countries, try common gateways
            # US/Canada: number@vtext.com (Verizon), number@txt.att.net (AT&T), etc.
            to_email = f"{phone_clean}@vtext.com"  # Default to Verizon format
        
        try:
            msg = MIMEText(message)
            msg['From'] = self.smtp_user
            msg['To'] = to_email
            msg['Subject'] = ""  # Some gateways require empty subject
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.send_message(msg)
            
            # Also log it
            self._mock_send(phone, message)
            
            return {
                "success": True,
                "message": f"SMS sent via email gateway to {to_email}",
                "sid": f"email_{datetime.utcnow().isoformat()}"
            }
        except Exception as e:
            # Fallback to mock if email fails
            print(f"Email-to-SMS failed: {e}, falling back to mock")
            return self._mock_send(phone, message)
    
    def _real_send(self, phone: str, message: str) -> dict:
        """Send real SMS using Twilio."""
        if not self.twilio_client:
            return {
                "success": False,
                "message": "Twilio client not initialized",
                "sid": None
            }
        
        try:
            twilio_message = self.twilio_client.messages.create(
                body=message,
                from_=self.twilio_from,
                to=phone
            )
            return {
                "success": True,
                "message": "SMS sent successfully",
                "sid": twilio_message.sid
            }
        except Exception as e:
            return {
                "success": False,
                "message": str(e),
                "sid": None
            }


# Global notifier instance
_notifier_instance = None

def get_notifier() -> Notifier:
    """Get singleton notifier instance."""
    global _notifier_instance
    if _notifier_instance is None:
        _notifier_instance = Notifier()
    return _notifier_instance

