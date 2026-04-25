from twilio.rest import Client
import os

# Load from environment variables
ACCOUNT_SID = os.getenv("TWILIO_SID")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")

TWILIO_NUMBER = "+12058523221"
USER_NUMBER = "+919173503460"

client = Client(ACCOUNT_SID, AUTH_TOKEN)

def send_sms(message: str):
    client.messages.create(
        body=message,
        from_=TWILIO_NUMBER,
        to=USER_NUMBER
    )