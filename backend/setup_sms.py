"""
ShaktiSense - SMS Alert Setup Script
-----------------------------------
This script configures SMS alert delivery for solar dropout events.

Supported Modes:
1. Mock Mode (logs SMS to file) – recommended for testing
2. Twilio (real SMS)
3. Email-to-SMS (backup option)
"""

import os
import sys

ENV_FILE_PATH = os.path.join(os.path.dirname(__file__), "..", ".env")


def setup_sms():
    print("=" * 60)
    print("📱 ShaktiSense SMS Alert Setup")
    print("=" * 60)
    print()

    # ------------------------------
    # Phone number input
    # ------------------------------
    phone = input(
        "Enter your phone number (with country code, e.g., +916355219628): "
    ).strip()

    if not phone.startswith("+"):
        phone = "+" + phone
        print("⚠️  Auto-added country code prefix '+'")

    print(f"✅ Alert phone number set to: {phone}")
    print()

    # ------------------------------
    # Mode selection
    # ------------------------------
    print("Choose SMS delivery mode:")
    print("1. Mock Mode (logs SMS to file – BEST for testing)")
    print("2. Twilio (real SMS – requires Twilio account)")
    print("3. Email-to-SMS (uses Gmail – carrier dependent)")
    print()

    choice = input("Enter choice (1-3) [default: 1]: ").strip() or "1"

    config = {
        "ALERT_PHONE": phone,
        "SMS_LOG_FILE": "sms_log.txt",
    }

    # ------------------------------
    # Mode configurations
    # ------------------------------
    if choice == "1":
        config["SMS_MODE"] = "mock"
        print("\n✅ Mock mode enabled")
        print("📄 SMS messages will be logged to sms_log.txt")

    elif choice == "2":
        config["SMS_MODE"] = "twilio"
        print("\n📝 Twilio Configuration")

        sid = input("Enter Twilio Account SID: ").strip()
        token = input("Enter Twilio Auth Token: ").strip()
        twilio_from = input(
            "Enter Twilio phone number (e.g., +1234567890): "
        ).strip()

        config.update({
            "TWILIO_SID": sid,
            "TWILIO_TOKEN": token,
            "TWILIO_FROM": twilio_from,
        })

        print("✅ Twilio SMS configured")

    elif choice == "3":
        config["SMS_MODE"] = "email"
        print("\n📧 Email-to-SMS Configuration")

        email = input("Enter your Gmail address: ").strip()
        password = input(
            "Enter Gmail App Password (NOT your normal password): "
        ).strip()

        config.update({
            "SMTP_SERVER": "smtp.gmail.com",
            "SMTP_PORT": "587",
            "SMTP_USER": email,
            "SMTP_PASSWORD": password,
        })

        print("✅ Email-to-SMS configured")
        print("⚠️  Note: Delivery depends on mobile carrier")

    else:
        print("❌ Invalid choice. Setup cancelled.")
        sys.exit(1)

    # ------------------------------
    # Write .env file
    # ------------------------------
    if os.path.exists(ENV_FILE_PATH):
        print(f"\n⚠️  Existing .env file found at {ENV_FILE_PATH}")
        overwrite = input("Overwrite existing values? (y/n): ").lower()
        if overwrite != "y":
            print("❌ Setup cancelled.")
            return

    existing = {}
    if os.path.exists(ENV_FILE_PATH):
        with open(ENV_FILE_PATH, "r") as f:
            for line in f:
                if "=" in line:
                    k, v = line.strip().split("=", 1)
                    existing[k] = v

    existing.update(config)

    with open(ENV_FILE_PATH, "w") as f:
        for key, value in existing.items():
            f.write(f"{key}={value}\n")

    # ------------------------------
    # Completion message
    # ------------------------------
    print("\n" + "=" * 60)
    print("✅ SMS Alert Configuration Complete")
    print("=" * 60)
    print("Next Steps:")
    print("1️⃣ Restart backend server")
    print("2️⃣ Trigger 'Simulate Solar Dropout'")
    print("3️⃣ Check your phone or sms_log.txt")
    print("=" * 60)


if __name__ == "__main__":
    try:
        setup_sms()
    except KeyboardInterrupt:
        print("\n❌ Setup cancelled by user")
        sys.exit(0)
