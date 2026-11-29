"""Reserve a first manager/admin and send the standard first-access invitation."""
import argparse
import json
from pathlib import Path
import ssl
import sys
import subprocess
import urllib.request

parser = argparse.ArgumentParser()
parser.add_argument("email")
parser.add_argument("name")
parser.add_argument("role", choices=["manager", "admin"])
parser.add_argument("--language", choices=["it", "en", "es"], default="it")
parser.add_argument("--retry-unsent", action="store_true",
                    help="Retry an existing reservation only if Auth has no matching user")
args = parser.parse_args()
root = Path(__file__).resolve().parents[2]
env = dict(line.split("=", 1) for line in (root / ".env.local").read_text().splitlines()
           if line and not line.startswith("#") and "=" in line)
host = env["SUPABASE_URL"].strip('"')
if host != "https://supabase.salutepediatricaglobale.it":
    raise SystemExit("Verificare il backend CDP di produzione.")
email = args.email.strip().lower()
def literal(value):
    return "'" + value.replace("'", "''") + "'"
# A duplicate fails before any mail is sent. Use the manager panel for resends.
query = ("insert into cdp_private.staff_directory(email,display_name,roles,language,last_attempt) "
         f"values({literal(email)},{literal(args.name)},array[{literal(args.role)}]::public.cdp_role[],"
         f"{literal(args.language)},now())")
if args.retry_unsent:
    query = ("update cdp_private.staff_directory set last_attempt=now() where person is null "
             f"and email={literal(email)} and display_name={literal(args.name)} "
             f"and roles=array[{literal(args.role)}]::public.cdp_role[] and language={literal(args.language)} "
             "and last_attempt<now()-interval '1 minute' "
             f"and not exists(select from auth.users where lower(email)={literal(email)}) returning email")
    result = subprocess.check_output(["python3","scripts/supabase-cli.py","query",query], cwd=root)
    if not json.loads(result)["rows"]:
        raise SystemExit("Nessuna prenotazione idonea al nuovo tentativo.")
else:
    subprocess.run(["python3", "scripts/supabase-cli.py", "query", query], cwd=root, check=True,
                   stdout=subprocess.DEVNULL)
key = env["SUPABASE_SERVICE_ROLE_KEY"].strip('"')
request = urllib.request.Request(host + "/auth/v1/invite",
    data=json.dumps({"email": email, "data": {"language": args.language}}).encode(),
    headers={"apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json"})
context = ssl.create_default_context(cafile="/etc/ssl/cert.pem" if sys.platform == "darwin" else None)
with urllib.request.urlopen(request, timeout=30, context=context) as response:
    user = json.load(response)
    if user.get("email") != email or not user.get("invited_at"):
        raise SystemExit("Verificare lo stato Auth prima di riprovare.")
    print("Invito accettato da Auth", email, user["invited_at"])
