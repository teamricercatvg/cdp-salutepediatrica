"""Process one staging queue. Run a single instance with a current ClamAV database."""
import io
import json
import os
import subprocess
import sys
import tempfile
from uuid import UUID
from defusedxml.common import DefusedXmlException
import zipfile
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from datetime import datetime, timedelta, timezone
from defusedxml import ElementTree as XML

BASE = os.environ["SUPABASE_URL"]
KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
LIMIT = 20 * 1024 * 1024
PDF = "application/pdf"
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def api(path, method="GET", data=None, headers=None):
    auth = {"apikey": KEY, "Authorization": "Bearer " + KEY}
    req = Request(BASE + path, data=data, method=method, headers=auth | (headers or {}))
    with urlopen(req, timeout=90) as response:
        return response.read(LIMIT + 1)


def inspect(path, administrative):
    scan = subprocess.run(["clamscan", "--fail-if-cvd-older-than=7", "--no-summary", str(path)],
                          capture_output=True, timeout=180)
    if scan.returncode == 1:
        return None
    scan.check_returncode()
    data = path.read_bytes()
    if data.startswith(b"%PDF-"):
        check = subprocess.run(["qpdf", "--check", str(path)], capture_output=True, timeout=30)
        return PDF if check.returncode == 0 else None
    if administrative or not zipfile.is_zipfile(io.BytesIO(data)):
        return None
    try:
        with zipfile.ZipFile(path) as archive:
            entries = archive.infolist()
            if len(entries) > 5000 or sum(e.file_size for e in entries) > 64 * 1024 * 1024:
                return None
            if len(set(archive.namelist())) != len(entries) or archive.testzip():
                return None
            types = XML.fromstring(archive.read("[Content_Types].xml"))
            main = XML.fromstring(archive.read("word/document.xml"))
            rels = XML.fromstring(archive.read("_rels/.rels"))
            package_ns = "{http://schemas.openxmlformats.org/package/2006/"
            targets_main = any(
                rel.tag == package_ns + "relationships}Relationship"
                and rel.get("Type") == "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
                and rel.get("Target", "").lstrip("/") == "word/document.xml"
                and rel.get("TargetMode", "Internal") == "Internal" for rel in rels
            )
            if types.tag != package_ns + "content-types}Types" or not targets_main:
                return None
            valid = main.tag == "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}document"
            if any("macroEnabled" in item.get("ContentType", "") or "vba" in item.get("ContentType", "").lower() for item in types):
                return None
            if valid and any(item.get("PartName") == "/word/document.xml" and item.get("ContentType") ==
                             "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml" for item in types):
                return DOCX
    except (KeyError, ValueError, RuntimeError, zipfile.BadZipFile, DefusedXmlException, XML.ParseError):
        pass
    return None


def process(row):
    key = row["id"]
    source = "/storage/v1/object/cdp-quarantine/" + key
    expired = datetime.fromisoformat(row["created_at"]) < datetime.now(timezone.utc) - timedelta(hours=2)
    try:
        data = api(source)
    except HTTPError as error:
        # Storage can return HTTP 400 with an embedded 404 for a missing key.
        body = json.loads(error.read())
        if error.code != 404 and str(body.get("statusCode")) != "404":
            raise
        if not expired:
            return
        data = None
    mime = None
    if data and len(data) <= LIMIT:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "document"
            path.write_bytes(data)
            mime = inspect(path, row["application"] is not None)
        if mime:
            api("/storage/v1/object/cdp-documents/" + key, "POST", data,
                {"Content-Type": mime, "x-upsert": "true"})
    status = "available" if mime else "rejected"
    api("/rest/v1/documents?id=eq." + key + "&status=eq.pending", "PATCH",
        json.dumps({"status": status}).encode(), {"Content-Type": "application/json"})


def run():
    # Keyset pagination also visits uploads behind a page of incomplete reservations.
    failures = 0
    cursor = ""
    while True:
        rows = json.loads(api("/rest/v1/documents?select=id,application,created_at&status=eq.pending&order=id&limit=100" + cursor))
        if not rows:
            break
        for row in rows:
            try:
                process(row)
            except Exception as error:
                failures += 1
                print(f"{row['id']} pending: {type(error).__name__}", file=sys.stderr)
        cursor = "&id=gt." + rows[-1]["id"]
    # Idempotent garbage collection, including interrupted runs after promotion.
    offset = 0
    while True:
        objects = json.loads(api("/storage/v1/object/list/cdp-quarantine", "POST",
            json.dumps({"prefix": "", "limit": 100, "offset": offset, "sortBy": {"column": "name", "order": "asc"}}).encode(),
            {"Content-Type": "application/json"}))
        if not objects:
            break
        for obj in objects:
            key = str(UUID(obj["name"]))
            pending = json.loads(api("/rest/v1/documents?select=id&id=eq." + key + "&status=eq.pending"))
            if pending:
                offset += 1
            else:
                api("/storage/v1/object/cdp-quarantine/" + key, "DELETE")

    if failures:
        raise RuntimeError(f"{failures} documents pending retry")


if __name__ == "__main__":
    run()
