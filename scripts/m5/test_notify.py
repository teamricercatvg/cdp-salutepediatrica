import unittest
from unittest.mock import patch
import json
import notify

class NotificationTest(unittest.TestCase):
    def test_workspace_relay(self):
        mail = notify.message(dict(lang="it", event=1, application="test",
                                   email="test@example.invalid", state="submitted"))
        with patch("notify.smtplib.SMTP") as smtp:
            notify.deliver(mail)
            smtp.assert_called_once_with("smtp-relay.gmail.com", 587,
                                         local_hostname="salutepediatricaglobale.it",
                                         source_address=("0.0.0.0", 0), timeout=20)
            connection = smtp.return_value.__enter__.return_value
            connection.starttls.assert_called_once()
            connection.send_message.assert_called_once_with(mail)
            self.assertIn("info@salutepediatricaglobale.it", mail["From"])

    def test_delivery(self):
        for lang in notify.MESSAGES:
            for state in ("submitted", "review"):
                job = dict(lang=lang, event=123, application="receipt", email="test@example.invalid", state=state)
                self.assertIn(notify.MESSAGES[lang][state != "submitted"], notify.message(job)["Subject"])
                with patch("notify.sql", side_effect=[json.dumps(job), "", "", ""]) as sql, patch("notify.deliver"):
                    notify.run()
                    self.assertIn("set sent=now()", sql.call_args_list[1].args[0])
                with patch("notify.sql", side_effect=[json.dumps(job), "", ""]) as sql, patch("notify.deliver", side_effect=OSError):
                    self.assertRaises(SystemExit, notify.run)
                    self.assertEqual(sql.call_args_list[1].args[0], notify.CLAIM)

    def test_google_welcome(self):
        for lang, (subject, body) in notify.WELCOME.items():
            job = dict(lang=lang, event=42, email="test@example.invalid", state="welcome")
            with patch("notify.sql", side_effect=["", json.dumps(job), "", "", ""]) as sql, patch("notify.deliver") as send:
                notify.run()
                send.assert_called_once()
                mail = send.call_args.args[0]
                self.assertIn(subject, mail["Subject"])
                self.assertIn(body, mail.get_content())
                self.assertIn(notify.SITE + "?lang=" + lang, mail.get_content())
                self.assertIn("google_welcome set sent=now()", sql.call_args_list[2].args[0])
