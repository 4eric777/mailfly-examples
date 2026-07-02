# Mailfly examples — disposable email in your tests

[![License: MIT](https://img.shields.io/badge/License-MIT-FF7A45.svg)](#license)
[![Mailfly](https://img.shields.io/badge/Mailfly-API-FF7A45)](https://mailfly.email)
[![Playwright](https://img.shields.io/badge/Playwright-ready-2EAD33)](./playwright)
[![pytest](https://img.shields.io/badge/pytest-ready-0A9EDC)](./python)
[![Cypress](https://img.shields.io/badge/Cypress-ready-17202C)](./cypress)

Ready-to-run examples for using [Mailfly](https://mailfly.email) — a disposable
email API — inside automated test suites. Create a throwaway inbox, run your
signup/OTP/verification flow, and assert on the real delivered email.

Useful for QA engineers, university testing teams, and researchers who need to
verify email-driven flows without polluting real inboxes.

---

### Contents

- [Why disposable email for testing](#why-disposable-email-for-testing)
- [Quick start](#quick-start)
- [Examples](#examples)
- [API endpoints used here](#api-endpoints-used-here)
- [Free for universities & research](#free-for-universities--research)
- [License](#license)

---

## Why disposable email for testing

- **Per-test isolation** — every test gets its own fresh inbox, so parallel CI jobs never collide.
- **Real assertions** — verify the actual delivered message, not a mock.
- **No cleanup** — inboxes self-destruct on expiry.
- **Fast** — an OTP long-poll endpoint returns the instant the code lands, no fixed sleeps.

## Quick start

Get an API key from [mailfly.email](https://mailfly.email/for-qa) and export it:

```bash
export MAILFLY_KEY="mf_live_..."
```

The core loop is always the same:

1. `POST /v1/inboxes` → get `{ id, address, token }`
2. use `address` in the flow you are testing
3. `GET /v1/inboxes/:id/otp?token=...&wait=30` → get the verification code

## Examples

| Folder | Stack | What it shows |
|---|---|---|
| [`playwright/`](./playwright) | Playwright (TS) | Full signup + OTP verification e2e test |
| [`python/`](./python) | pytest + requests | Same flow in Python |
| [`cypress/`](./cypress) | Cypress (JS) | Signup flow with email assertion |

## API endpoints used here

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/v1/inboxes` | Create a disposable inbox |
| GET | `/v1/inboxes/:id/otp?token=&wait=` | Long-poll for the OTP code |
| GET | `/v1/inboxes/:id/messages?token=` | List received messages |
| GET | `/v1/inboxes/:id/stream?token=` | Live SSE stream of incoming mail |
| DELETE | `/v1/inboxes/:id?token=` | Burn the inbox early |

Full reference: https://mailfly.email/docs

## Free for universities & research

University QA teams, research groups, and educators can get free API access for
testing. Reach out via Telegram [@ShowDownShow](https://t.me/ShowDownShow) with
your institution and use case.

## License

MIT — copy, adapt, ship.

---

<sub>Built by [Mailfly](https://mailfly.email) · [API docs](https://mailfly.email/docs) · [For QA & CI](https://mailfly.email/for-qa) · Found this useful? A ⭐ on the repo helps others find it.</sub>
