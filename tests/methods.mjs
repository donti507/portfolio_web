import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:4173/portfolio_web/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  chromiumSandbox: process.env.CHROMIUM_SANDBOX !== 'disabled',
});

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  for (const [slug, heading] of [
    ['trust-but-verify', 'Trace a verification flag'],
    ['adni-brain-age', 'Place records on the cohort timeline'],
    ['multilingual-sentiment', 'Follow the text through the classifiers'],
    ['credit-risk', 'Compare observed defaults by score band'],
  ]) {
    await page.goto(base + '#/projects/' + slug);
    const study = page.getByRole('region', { name: heading, exact: true });
    const first = study.getByRole('button', { pressed: true });
    await first.waitFor();
    const original = await first.innerText();
    await study.getByRole('button', { pressed: false }).first().click();
    assert.notEqual(await first.innerText(), original);
    assert.equal(await first.count(), 1);
    console.log('PASS', slug);
  }

  for (const [slug, heading, control, value, result] of [
    ['zen-os', 'Inspect a planner action', 'Example session', 'Expired', 'Illustrative outcome: sign-in required. No update.'],
    ['climateguard', 'Locate the September flood records', 'Region', 'Wrocław', 'Moderate'],
    ['banglatruth', 'Test a two-model verdict', /second vote/, 'TRUE', 'Both votes agree.'],
  ]) {
    await page.goto(base + '#/projects/' + slug);
    const study = page.getByRole('region', { name: heading, exact: true });
    await study.getByRole('combobox', { name: control }).selectOption(value);
    await study.getByText(result, { exact: false }).first().waitFor();
    console.log('PASS', slug);
  }

  assert.deepEqual(errors, []);
  console.log('Seven methods exhibit interactions passed.');
} finally {
  await browser.close();
}
