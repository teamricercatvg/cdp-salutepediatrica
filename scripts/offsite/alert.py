"""Send a minimal failure notice using a dedicated TLS SMTP relay."""
import json
import smtplib
import ssl
import sys
from email.message import EmailMessage
from pathlib import Path

settings = json.loads(Path("/etc/cdp-offsite/smtp.json").read_text())
message = EmailMessage()
message["From"] = settings["from"]
message["To"] = "teamricercatvg@gmail.com"
if sys.argv[1] == "collaudo":
    message["Subject"] = "CDP – prova avvisi backup M1"
    message.set_content("Prova del canale di avviso. Il recupero del backup esterno è riuscito.")
else:
    message["Subject"] = "CDP – verifica backup richiesta"
    message.set_content(f"Unità systemd in errore: {sys.argv[1]}. Consultare il journal sul server CDP.")
with smtplib.SMTP(settings["host"], settings.get("port", 587), timeout=30) as client:
    client.starttls(context=ssl.create_default_context())
    client.login(settings["user"], settings["password"])
    client.send_message(message)
