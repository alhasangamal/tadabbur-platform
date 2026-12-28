"""Run from tadabbur-data:  python -m unittest discover tests"""
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "Scripts"))

import main  # noqa: E402
from fastapi import HTTPException  # noqa: E402

MESSAGE = {"email": "visitor@example.com", "message": "سلام"}


def request_from(ip):
    return MagicMock(headers={"x-forwarded-for": f"{ip}, 10.0.0.1"})


class Contact(unittest.TestCase):
    def setUp(self):
        main._contact_log.clear()
        self.addCleanup(main._contact_log.clear)

    def send(self, ip="1.1.1.1", **fields):
        return main.submit_contact_message(main.ContactMessage(**{**MESSAGE, **fields}), request_from(ip))

    def test_repeated_messages_are_limited_per_visitor(self):
        with patch.object(main, "send_contact_email") as send:
            for _ in range(main.CONTACT_MAX_PER_IP):
                self.send()
            with self.assertRaises(HTTPException) as caught:
                self.send()
            self.assertEqual(caught.exception.status_code, 429)
            self.assertTrue(self.send(ip="2.2.2.2")["success"])
            self.assertEqual(send.call_count, main.CONTACT_MAX_PER_IP + 1)

    def test_total_is_limited_and_window_expires(self):
        with patch.object(main.time, "monotonic", return_value=1000.0) as clock:
            for i in range(main.CONTACT_MAX_TOTAL):
                self.assertTrue(main.allow_contact(str(i)))
            self.assertFalse(main.allow_contact("new"))
            clock.return_value += main.CONTACT_WINDOW_SECONDS + 1
            self.assertTrue(main.allow_contact("new"))

    def test_mail_is_sent_from_our_address_and_replies_go_to_the_visitor(self):
        env = {"SMTP_HOST": "h", "SMTP_USERNAME": "u", "SMTP_PASSWORD": "p",
               "SMTP_FROM_EMAIL": "site@example.com", "CONTACT_EMAIL_TO": "owner@example.com"}
        with patch.dict(main.os.environ, env), patch.object(main.smtplib, "SMTP") as smtp:
            self.send(name="A, B\r\nBcc: x@example.com")
        mail = smtp.return_value.__enter__.return_value.send_message.call_args.args[0]
        self.assertEqual(mail["From"].addresses[0].addr_spec, "site@example.com")
        self.assertEqual(mail["Reply-To"], "visitor@example.com")
        self.assertIsNone(mail["Bcc"])


class SurahTheme(unittest.TestCase):
    def test_theme_stored_as_other_names_is_put_back(self):
        self.assertEqual(main.split_theme("المحور", "المحور"), ("المحور", ""))
        self.assertEqual(main.split_theme("هود 11 english المحور", "' المحور"), ("المحور", ""))

    def test_real_other_names_are_kept(self):
        self.assertEqual(main.split_theme("المحور", "براءة"), ("المحور", "براءة"))
        self.assertEqual(main.split_theme(None, None), ("", ""))


if __name__ == "__main__":
    unittest.main()
