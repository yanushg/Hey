import os
import smtplib
from email.message import EmailMessage

MAIL_MODE = os.getenv("MAIL_MODE", "console")  # "console" or "smtp"

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER)


def send_email(to_email: str, subject: str, body: str) -> None:
    if MAIL_MODE == "console":
        print("\n=== EMAIL (console mode) ===")
        print("TO:", to_email)
        print("SUBJECT:", subject)
        print(body)
        print("=== END EMAIL ===\n")
        return

    msg = EmailMessage()
    msg["From"] = SMTP_FROM
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
        s.starttls()
        if SMTP_USER:
            s.login(SMTP_USER, SMTP_PASS)
        s.send_message(msg)
