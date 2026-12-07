import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:3013/portfolio_web/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  chromiumSandbox: process.env.CHROMIUM_SANDBOX !== 'disabled',
});

try {
  const page = await browser.newPage();
  let requests = 0;
  let externalStatus = 503;
  let postedForm = '';

  await page.route('https://api.emailjs.com/**', async route => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers });
      return;
    }
    requests++;
    postedForm = route.request().postData() ?? '';
    await route.fulfill({ status: externalStatus, body: externalStatus === 200 ? 'OK' : 'Unavailable', headers });
  });

  await page.goto(base + '#/contact');
  await page.getByRole('heading', { name: 'Send a message' }).waitFor();
  await page.getByRole('button', { name: 'Send message' }).click();
  assert.equal(await page.locator('form').evaluate(form => form.checkValidity()), false);
  assert.equal(requests, 0);

  await page.getByLabel('Name', { exact: true }).fill('Browser Test');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('smoke@example.org');
  await page.getByLabel('Topic', { exact: true }).selectOption('Research collaboration');
  await page.getByLabel('Message', { exact: true }).fill('Mock submission for a local browser test.');
  await page.locator('input[name="website"]').evaluate(input => { input.value = 'honeypot'; });
  await page.getByRole('button', { name: 'Send message' }).click();
  assert.equal(requests, 0);
  await page.locator('input[name="website"]').evaluate(input => { input.value = ''; });

  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByText('Message could not be sent.', { exact: false }).waitFor();
  assert.equal(requests, 1);
  assert.match(postedForm, /Research collaboration/);

  externalStatus = 200;
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByText('Message sent.', { exact: true }).waitFor();
  assert.equal(requests, 2);
  assert.equal(await page.getByLabel('Message', { exact: true }).inputValue(), '');
  console.log('Contact browser test passed: required fields, honeypot, intercepted 503 and 200, and form reset.');
} finally {
  await browser.close();
}
