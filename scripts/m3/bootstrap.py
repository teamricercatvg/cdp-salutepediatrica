"""Reserve a first manager/admin and send the standard first-access invitation."""
import argparse
import json
from pathlib import Path
import subprocess
import urllib.request

parser = argparse.ArgumentParser()
parser.add_argument("email")
parser.add_argument("name")
parser.add_argument("role", choices=["manager", "admin"])
parser.add_argument("--language", choices=["it", "en", "es"], default="it")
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
subprocess.run(["python3", "scripts/supabase-cli.py", "query", query], cwd=root, check=True,
               stdout=subprocess.DEVNULL)
key = env["SUPABASE_SERVICE_ROLE_KEY"].strip('"')
request = urllib.request.Request(host + "/auth/v1/invite",
    data=json.dumps({"email": email, "data": {"language": args.language}}).encode(),
    headers={"apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json"})
with urllib.request.urlopen(request, timeout=30) as response:
    user = json.load(response)
    if user.get("email") != email or not user.get("invited_at"):
        raise SystemExit("Verificare lo stato Auth prima di riprovare.")
    print("Invito accettato da Auth", email, user["invited_at"])
