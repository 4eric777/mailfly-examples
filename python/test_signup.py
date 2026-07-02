"""
Signup + email verification test using a disposable Mailfly inbox.

Run with:  MAILFLY_KEY=mf_live_... pytest test_signup.py
"""
import os
import re
import requests

API = "https://api.mailfly.email"
KEY = os.environ["MAILFLY_KEY"]  # raises if unset
HEADERS = {"Authorization": f"Bearer {KEY}"}


def create_inbox() -> dict:
    r = requests.post(f"{API}/v1/inboxes", headers=HEADERS, timeout=10)
    r.raise_for_status()
    return r.json()  # { "id", "address", "token" }


def wait_for_code(inbox: dict, wait: int = 30) -> str:
    r = requests.get(
        f"{API}/v1/inboxes/{inbox['id']}/otp",
        params={"token": inbox["token"], "wait": wait},
        headers=HEADERS,
        timeout=wait + 5,
    )
    r.raise_for_status()
    return r.json()["code"]


def burn(inbox: dict) -> None:
    requests.delete(
        f"{API}/v1/inboxes/{inbox['id']}",
        params={"token": inbox["token"]},
        headers=HEADERS,
        timeout=10,
    )


def test_signup_and_verify():
    inbox = create_inbox()
    try:
        # ... drive your signup flow here with inbox["address"] ...
        # e.g. requests.post("https://your-app.example/signup",
        #                    json={"email": inbox["address"], "password": "x"})

        code = wait_for_code(inbox)
        assert re.fullmatch(r"\d{4,8}", code), f"unexpected code: {code}"

        # ... submit the code to finish verification ...
    finally:
        burn(inbox)
