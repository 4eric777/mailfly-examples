import { test, expect } from '@playwright/test';

// A complete signup + email verification test using a disposable Mailfly inbox.
//
// Run with:  MAILFLY_KEY=mf_live_... npx playwright test

const API = 'https://api.mailfly.email';
const KEY = process.env.MAILFLY_KEY;
if (!KEY) throw new Error('Set MAILFLY_KEY in the environment');

const headers = { Authorization: `Bearer ${KEY}` };

test('user can sign up and verify with a real email code', async ({ page, request }) => {
  // 1. create a throwaway inbox
  const created = await request.post(`${API}/v1/inboxes`, { headers });
  expect(created.ok()).toBeTruthy();
  const inbox = await created.json(); // { id, address, token }

  // 2. run your signup flow with that address
  await page.goto('https://your-app.example/signup');
  await page.fill('#email', inbox.address);
  await page.fill('#password', 'Sup3r-Secret!');
  await page.click('button[type=submit]');

  // 3. wait for the verification code (long-poll, returns the instant it lands)
  const otpRes = await request.get(
    `${API}/v1/inboxes/${inbox.id}/otp?token=${inbox.token}&wait=30`,
    { headers },
  );
  expect(otpRes.ok()).toBeTruthy();
  const { code } = await otpRes.json();
  expect(code).toMatch(/^\d{4,8}$/);

  // 4. finish verification
  await page.fill('#otp', code);
  await page.click('#verify');
  await expect(page.locator('#welcome')).toBeVisible();

  // 5. (optional) burn the inbox early
  await request.delete(`${API}/v1/inboxes/${inbox.id}?token=${inbox.token}`, { headers });
});
