"""Transactional notifications for the CDP admissions inbox. Runs only on Netcup."""
from email.message import EmailMessage
import json
import smtplib
import ssl
import subprocess

DB = "supabase-db-nbjf4rky9szio1wij3hlyphb"
SENDER = "info@salutepediatricaglobale.it"
SITE = "https://www.salutepediatricaglobale.it/area"
MESSAGES = {
    "it": ("Candidatura ricevuta", "Aggiornamento sulla candidatura",
           "Puoi consultare la domanda e gli aggiornamenti nella tua area personale."),
    "en": ("Application received", "Application update",
           "Sign in to your account to view your application and updates."),
    "es": ("Solicitud recibida", "Actualización de tu solicitud",
           "Consulta tu solicitud y las novedades en tu área personal."),
}

WELCOME = {
    "it": ("Benvenuto in Salute Pediatrica Globale",
           "Il tuo account è attivo. Non devi confermare nulla. Usa Google per accedere alla tua area personale. Quando le candidature saranno aperte, potrai compilare la domanda e salvarla in bozza. La registrazione non equivale all’invio di una domanda."),
    "en": ("Welcome to Salute Pediatrica Globale",
           "Your account is active. No confirmation is needed. Use Google to sign in. When applications open, you can start an application and save a draft. Creating an account does not submit an application."),
    "es": ("Te damos la bienvenida a Salute Pediatrica Globale",
           "Tu cuenta está activa. No necesitas confirmar nada. Usa Google para acceder a tu área personal. Cuando se abran las solicitudes, podrás completar el formulario y guardar un borrador. El registro no equivale al envío de una solicitud."),
}

WELCOME_CLAIM = """
with job as (
 select event from cdp_private.google_welcome
 where sent is null and due<=now() order by due,event limit 1 for update skip locked
), claimed as (
 update cdp_private.google_welcome o set attempts=attempts+1,
 due=now()+make_interval(mins=>least(720,5*(1<<least(8,attempts))))
 from job where job.event=o.event returning o.event,o.person
)
select json_build_object('event',c.event,'state','welcome','email',a.email,'lang',a.language)
from claimed c join cdp_private.candidates a on a.person=c.person
join auth.users u on u.id=c.person and lower(u.email)=a.email and u.email_confirmed_at is not null;
"""

CLAIM = """
with job as (
 select event from cdp_private.admission_outbox
 where sent is null and due<=now() order by due,event limit 1 for update skip locked
), claimed as (
 update cdp_private.admission_outbox o set attempts=attempts+1,
 due=now()+make_interval(mins=>least(720,5*(1<<least(8,attempts))))
 from job where job.event=o.event returning o.event
)
select json_build_object('event',h.id,'state',h.state,'application',a.id,'email',a.email,'lang',p.language)
from claimed c join public.admission_history h on h.id=c.event join public.applications a on a.id=h.application
join public.profiles p on p.id=a.person;
"""

def sql(statement):
    return subprocess.run(["docker", "exec", "-i", DB, "psql", "-XAtq", "-v", "ON_ERROR_STOP=1",
                           "-U", "postgres", "-d", "postgres"], input=statement,
                          capture_output=True, check=True, text=True, timeout=30).stdout.strip()

def message(job):
    language = job["lang"]
    received, update, instructions = MESSAGES[language]
    mail = EmailMessage()
    if job["state"] == "welcome":
        subject, instructions = WELCOME[language]
        kind, footer = "welcome", ""
    else:
        subject = received if job["state"] == "submitted" else update
        kind, footer = "admission", f'\nID {job["application"]}\n'
    mail["Subject"] = "CDP · " + subject
    mail["Message-ID"] = f'<{kind}-{job["event"]}@salutepediatricaglobale.it>'
    mail["From"] = "Salute Pediatrica Globale <" + SENDER + ">"
    mail["To"] = job["email"]
    mail.set_content(f'{instructions}\n{SITE}?lang={language}\n{footer}')
    return mail

def deliver(mail):
    # Workspace authorizes the Netcup IPv4 only. Retain the DNS name for TLS verification.
    with smtplib.SMTP("smtp-relay.gmail.com", 587, local_hostname="salutepediatricaglobale.it",
                      source_address=("0.0.0.0", 0), timeout=20) as client:
        client.starttls(context=ssl.create_default_context())
        client.send_message(mail)

def run():
    failed = 0
    for _ in range(50):
        raw = sql(CLAIM) or sql(WELCOME_CLAIM)
        if not raw:
            break
        job = json.loads(raw)
        try:
            deliver(message(job))
        except (OSError, ValueError, smtplib.SMTPException):
            failed += 1
            continue
        table = "google_welcome" if job["state"] == "welcome" else "admission_outbox"
        sql(f"update cdp_private.{table} set sent=now() where event={int(job['event'])};")
    if failed:
        raise SystemExit(f"{failed} notifications pending retry")

if __name__ == "__main__":
    run()
