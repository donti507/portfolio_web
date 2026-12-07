import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const base = new URL(process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:4173/portfolio_web/');
const out = process.env.PORTFOLIO_CAPTURES ? resolve(process.env.PORTFOLIO_CAPTURES) : null;
if (out) await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  chromiumSandbox: process.env.CHROMIUM_SANDBOX !== 'disabled',
  args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024, touch: true },
  { name: 'mobile', width: 390, height: 844, touch: true, mobile: true },
  { name: 'android-360', width: 360, height: 800, touch: true, mobile: true },
  { name: 'android-412', width: 412, height: 915, touch: true, mobile: true },
];
const websiteRoutes = ['/', '/research', '/projects', '/cv', '/about', '/photography', '/contact'];
const researchRoutes = [
  'neuroos', 'connectometwin', 'chessfly', 'fly-connectome', 'budgetaware-hpo', 'physics-residual-aqa',
  'cyber-defense-generalization', 'trust-but-verify', 'adni-brain-age', 'zen-os', 'climateguard',
  'banglatruth', 'multilingual-sentiment', 'credit-risk',
];
const results = [];
const images = new Set();
const timing = {};
const routeLinks = new Set();

async function check(name, run) {
  try {
    await run();
    results.push({ name, status: 'passed' });
    console.log('PASS', name);
  } catch (error) {
    results.push({ name, status: 'failed', error: error.message });
    console.error('FAIL', name, error.message);
  }
}

function inspect(page) {
  const issues = new Set();
  page.on('pageerror', error => issues.add(error.message));
  page.on('console', message => {
    if (message.type() === 'error') issues.add(message.text());
  });
  page.on('response', response => {
    if (new URL(response.url()).origin === base.origin && response.status() >= 400) {
      issues.add(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText;
    if (new URL(request.url()).origin === base.origin && reason !== 'net::ERR_ABORTED') {
      issues.add(`${reason} ${request.url()}`);
    }
  });
  return issues;
}

function routeUrl(path) {
  return new URL('#' + path, base).href;
}

async function go(page, path) {
  await page.goto(routeUrl(path), { waitUntil: 'domcontentloaded' });
  await page.locator('main h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(new URL(page.url()).hash, '#' + path);
}

async function capture(page, name, locator = null) {
  if (!out) return;
  const path = resolve(out, name + '.png');
  const options = { path, animations: 'disabled', timeout: 15000 };
  if (locator) await locator.screenshot(options);
  else await page.screenshot(options);
  images.add(path);
}

async function assertNoOverflow(page) {
  const size = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    candidates: [...document.querySelectorAll('main *')].filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.width && rect.right > innerWidth + 2 && !el.closest('table');
    }).slice(0, 4).map(el => el.tagName + '.' + el.getAttribute('class')),
  }));
  assert.ok(size.page <= size.viewport + 1, JSON.stringify(size));
}

async function auditAssets(page) {
  const assets = await page.locator('main img').evaluateAll(async elements => {
    await Promise.allSettled(elements.map(async image => {
      image.loading = 'eager';
      await image.decode();
    }));
    return elements.filter(image => image.currentSrc && !image.naturalWidth).map(image => image.currentSrc);
  });
  assert.deepEqual(assets, []);
}

async function auditLinks(page) {
  const hrefs = await page.locator('main a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href));
  for (const href of hrefs) {
    const url = new URL(href);
    assert.ok(['http:', 'https:', 'mailto:'].includes(url.protocol), 'Unexpected link ' + href);
    if (url.origin === base.origin && url.hash.startsWith('#/')) routeLinks.add(url.hash.slice(1).split('?')[0]);
    else if (url.origin === base.origin && !url.hash && url.pathname !== base.pathname) {
      const res = await page.request.get(href);
      assert.ok(res.ok(), `${res.status()} ${href}`);
      assert.ok(!(res.headers()['content-type'] ?? '').includes('text/html') || url.pathname.endsWith('.html'), 'Asset link returned an HTML fallback: ' + href);
    }
  }
}

async function createPage(profile, options = {}) {
  const context = await browser.newContext({
    viewport: { width: profile.width, height: profile.height },
    deviceScaleFactor: 1,
    isMobile: Boolean(profile.mobile),
    hasTouch: Boolean(profile.touch),
    colorScheme: 'light',
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7500);
  return { context, page, issues: inspect(page) };
}

async function smoke(profile) {
  const { page, context, issues } = await createPage(profile);
  try {
    const name = profile.name;
    for (const path of [...websiteRoutes, ...researchRoutes.map(slug => '/projects/' + slug), '/missing-route']) {
      await check(`${name} renders ${path}`, async () => {
        await go(page, path);
        if (path === '/missing-route') assert.match(await page.locator('main h1').innerText(), /not found|404/i);
        else assert.doesNotMatch(await page.locator('main h1').innerText(), /not found|404/i);
        const study = page.locator('.study:not([aria-label="Loading exhibit"])').first();
        if (path.startsWith('/projects/')) await study.waitFor();
        await assertNoOverflow(page);
        const filename = name + '-' + (path.slice(1).replaceAll('/', '-') || 'home');
        await capture(page, filename);
        await auditAssets(page);
        if (path === '/') {
          await capture(page, name + '-landscape', page.getByRole('region', { name: 'A moment in the mountains' }));
        }
        if (path.startsWith('/projects/')) await capture(page, filename + '-study', study);
        await auditLinks(page);
      });
    }
    await check(`${name} browser and local network errors`, async () => assert.deepEqual([...issues], []));
  } finally {
    await context.close();
  }
}

async function primaryInteractions() {
  const { page, context, issues } = await createPage(viewports[0]);
  try {
    await check('home renders overview automatically while deferring full-detail geometry', async () => {
      await go(page, '/');
      await page.locator('.fly-anatomy-canvas--ready').waitFor();
      const sizes = await page.evaluate(() => ({
        navigation: performance.getEntriesByType('navigation').map(entry => ({
          domContentLoadedMs: Math.round(entry.domContentLoadedEventEnd),
          loadMs: Math.round(entry.loadEventEnd),
        }))[0],
        resources: performance.getEntriesByType('resource').map(entry => ({
          path: new URL(entry.name).pathname,
          transferSize: entry.transferSize,
        })),
      }));
      assert.equal(sizes.resources.filter(entry => /\.ctsk$/.test(entry.path)).length, 1);
      timing.initialHome = sizes;
    });
    await check('keyboard skip link and research CTA move focus', async () => {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to content');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'main-content');
      await page.getByRole('button', { name: 'Explore research' }).click();
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'featured-research');
    });
    await check('original character interaction, pause and reduced-motion behavior', async () => {
      const greet = page.getByRole('button', { name: 'Greet the naturalist' });
      await greet.click();
      await page.getByText('The naturalist looks up from their notebook.').waitFor();
      const pause = page.getByRole('button', { name: 'Pause scene' });
      await pause.click();
      const section = page.getByRole('region', { name: 'A moment in the mountains' });
      assert.equal(await section.getAttribute('data-playing'), 'false');
      await capture(page, 'landscape-desktop', section);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(await section.locator('.field-notes-breath').evaluate(el => getComputedStyle(el).animationName), 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    });
    await check('academic mode persists and suppresses exhibits', async () => {
      const mode = page.getByRole('button', { name: 'Academic mode' });
      await mode.click();
      assert.equal(await mode.getAttribute('aria-pressed'), 'true');
      await page.reload();
      await page.locator('main h1').waitFor();
      assert.equal(await mode.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('main canvas').count(), 0);
      assert.equal(await page.getByRole('region', { name: 'A moment in the mountains' }).count(), 0);
      await capture(page, 'academic-mode-desktop');
      await mode.click();
      assert.equal(await mode.getAttribute('aria-pressed'), 'false');
    });
    await check('theme switching persists', async () => {
      const theme = page.getByRole('button', { name: /switch to .* theme/i });
      const oldTheme = await page.locator('html').getAttribute('data-theme');
      await theme.click();
      const selected = await page.locator('html').getAttribute('data-theme');
      assert.notEqual(selected, oldTheme);
      await page.reload();
      await theme.waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'), selected);
      await theme.click();
    });
    await check('project filter and hash reload', async () => {
      await go(page, '/projects');
      const type = page.getByLabel('Type', { exact: true });
      await type.selectOption('software');
      await page.waitForURL(/tier=software/);
      await page.reload();
      await type.waitFor();
      assert.equal(await type.inputValue(), 'software');
      await type.selectOption('');
      await page.waitForURL(routeUrl('/projects'));
    });
    await check('photography lightbox, keyboard traversal and closing', async () => {
      await go(page, '/photography');
      await page.locator('[data-photo]').first().click();
      const photo = page.getByRole('dialog');
      await photo.waitFor();
      const original = await photo.getByRole('heading').innerText();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(title => document.querySelector('dialog[open] h2')?.textContent !== title, original);
      await page.keyboard.press('Escape');
      await photo.waitFor({ state: 'hidden' });
      await page.waitForURL(url => !new URLSearchParams(url.hash.split('?')[1]).has('p'));
    });
    await check('music panel opens and playback or outbound fallback works', async () => {
      const music = page.getByRole('button', { name: 'Music player' });
      await music.click();
      const control = page.getByRole('region', { name: 'Playback controls' });
      await control.waitFor();
      const play = control.getByRole('button', { name: 'Play music' });
      if (await play.count()) {
        await play.click();
        await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0);
        await control.getByRole('button', { name: 'Pause music' }).click();
        assert.equal(await page.locator('audio').evaluate(audio => audio.paused), true);
      } else {
        const links = await control.getByRole('link').evaluateAll(items => items.map(item => item.href));
        assert.ok(links.some(link => link.startsWith('https://www.youtube.com/watch?v=')));
      }
      await music.focus();
      await page.keyboard.press('Escape');
      await control.waitFor({ state: 'hidden' });
    });
    await check('contact email fallback is available', async () => {
      await go(page, '/contact');
      const mail = await page.locator('main a[href^="mailto:"]').first().getAttribute('href');
      assert.match(mail, /^mailto:[^@]+@[^@]+\.[^@]+$/);
    });
    await check('desktop interactions have no runtime errors', async () => assert.deepEqual([...issues], []));
  } finally {
    await context.close();
  }
}

async function mobileInteractions() {
  const { page, context, issues } = await createPage(viewports[2], { reducedMotion: 'reduce' });
  try {
    await check('mobile drawer navigation and touch character interaction', async () => {
      await go(page, '/');
      const greet = page.getByRole('button', { name: 'Greet the naturalist' });
      await greet.tap();
      await page.getByText('The naturalist looks up from their notebook.').waitFor();
      await capture(page, 'landscape-mobile', page.getByRole('region', { name: 'A moment in the mountains' }));
      await page.getByRole('button', { name: 'Open menu' }).tap();
      const menu = page.getByRole('dialog', { name: 'Navigation menu' });
      await menu.getByRole('link', { name: 'Contact' }).tap();
      await menu.waitFor({ state: 'hidden' });
      await page.getByRole('heading', { name: 'Get in touch' }).waitFor();
      assert.deepEqual([...issues], []);
    });
  } finally {
    await context.close();
  }
}

async function openAnatomy(page) {
  await go(page, '/');
  const canvas = page.locator('.fly-anatomy-canvas--ready');
  await canvas.waitFor({ timeout: 25000 });
  return canvas;
}

async function anatomyInteractions() {
  const { page, context, issues } = await createPage(viewports[0]);
  try {
    await check('progressive fly anatomy, keyboard camera, orbit and isolation', async () => {
      const canvas = await openAnatomy(page);
      await page.getByRole('button', { name: 'Pause orbit' }).click();
      const captureCanvas = () => canvas.screenshot({ animations: 'disabled' });
      await capture(page, 'fly-anatomy-desktop', canvas);
      const staticView = await captureCanvas();
      await canvas.focus();
      await page.keyboard.press('ArrowRight');
      assert.notDeepEqual(await captureCanvas(), staticView, 'keyboard rotation changes the rendered view');
      await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
      assert.notDeepEqual(await captureCanvas(), staticView);
      await page.getByRole('button', { name: 'Reset camera' }).click();
      const bounds = await canvas.boundingBox();
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width / 2 + 95, bounds.y + bounds.height / 2, { steps: 6 });
      await page.mouse.up();
      assert.notDeepEqual(await captureCanvas(), staticView, 'pointer drag changes the rendered view');
      await page.getByRole('button', { name: 'Play orbit' }).click();
      await page.getByRole('button', { name: 'Pause orbit' }).click();
      await page.getByRole('button', { name: 'Play orbit' }).waitFor();
      await page.getByRole('group', { name: 'Scientific chapters' }).getByRole('button', { name: 'Heading cells' }).click();
      await page.getByText('EPG cells carry a representation of heading.').waitFor();
      await page.getByRole('group', { name: 'Cell family' }).getByRole('button', { name: 'EPG', exact: true }).click();
      const neurons = page.getByRole('combobox', { name: 'Neuron', exact: true });
      const firstNeuron = await neurons.locator('option:not([value="-1"])').first().getAttribute('value');
      assert.ok(firstNeuron);
      await neurons.selectOption(firstNeuron);
      const isolate = page.getByRole('button', { name: 'Isolate selected cell' });
      await isolate.click();
      await page.getByRole('button', { name: 'Show neighboring cells' }).waitFor();
      await capture(page, 'fly-anatomy-isolated', canvas);
      await page.getByRole('button', { name: 'Show neighboring cells' }).click();
      const variant = page.getByRole('combobox', { name: 'Wiring reconstruction', exact: true });
      await variant.waitFor();
      const before = await variant.inputValue();
      const other = await variant.locator('option').evaluateAll((elements, prior) => elements.find(el => el.value !== prior)?.value, before);
      assert.ok(other);
      await variant.selectOption(other);
      assert.notEqual(await variant.inputValue(), before);
      await page.getByRole('combobox', { name: 'Detail', exact: true }).selectOption('full');
      await page.getByText('433 neurons · 511,698 vertices', { exact: false }).waitFor({ timeout: 25000 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.getByRole('button', { name: 'Play orbit' }).waitFor({ state: 'hidden' });
      assert.deepEqual([...issues], []);
    });
  } finally {
    await context.close();
  }

  const mobile = await createPage(viewports[2], { reducedMotion: 'reduce' });
  try {
    await check('touch anatomy pinch zoom', async () => {
      const page = mobile.page;
      const canvas = await openAnatomy(page);
      await canvas.scrollIntoViewIfNeeded();
      const before = await canvas.screenshot();
      const session = await mobile.context.newCDPSession(page);
      const rect = await canvas.boundingBox();
      const x = Math.round(rect.x + rect.width * 0.5);
      const y = Math.round(rect.y + rect.height * 0.5);
      const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
      await send('touchStart', [{ x: x - 24, y, id: 1 }, { x: x + 24, y, id: 2 }]);
      await send('touchMove', [{ x: x - 48, y, id: 1 }, { x: x + 48, y, id: 2 }]);
      await send('touchEnd', []);
      assert.notDeepEqual(await canvas.screenshot(), before, 'pinch changes the rendered view');
      await page.getByRole('button', { name: 'Reset camera' }).tap();
      await capture(page, 'fly-anatomy-mobile', canvas);
      assert.deepEqual([...mobile.issues], []);
    });
  } finally {
    await mobile.context.close();
  }

  const fallback = await createPage(viewports[0], { reducedMotion: 'reduce' });
  try {
    await check('2D anatomy fallback when WebGL context is unavailable', async () => {
      await fallback.page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function getContext(type, ...rest) {
          return String(type).includes('webgl') ? null : original.call(this, type, ...rest);
        };
      });
      const canvas = await openAnatomy(fallback.page);
      await fallback.page.getByText('2D preview', { exact: false }).first().waitFor();
      const before = await canvas.screenshot();
      await fallback.page.getByRole('button', { name: 'Rotate left' }).click();
      assert.notDeepEqual(await canvas.screenshot(), before);
      await capture(fallback.page, 'fly-anatomy-fallback', canvas);
      assert.deepEqual([...fallback.issues], []);
    });
  } finally {
    await fallback.context.close();
  }
}

async function researchInteractions() {
  const { page, context, issues } = await createPage(viewports[0], { reducedMotion: 'reduce' });
  try {
    await check('ChessFly chapters, parameter adjustment and reset', async () => {
      await go(page, '/projects/chessfly');
      const heading = page.getByLabel('Cue heading', { exact: false });
      await heading.waitFor();
      const before = await heading.inputValue();
      await heading.focus();
      await heading.press('ArrowRight');
      assert.notEqual(await heading.inputValue(), before);
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await page.waitForFunction(() => {
        const input = [...document.querySelectorAll('input[type="range"]')].find(element =>
          element.labels[0]?.textContent.startsWith('Time step'));
        return Number(input?.value) > 0;
      });
      await page.getByRole('button', { name: 'Pause', exact: true }).click();
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      assert.equal(await heading.inputValue(), before);
      await page.getByRole('button', { name: 'Wiring', exact: true }).click();
      await capture(page, 'chessfly-wiring', page.getByRole('region', { name: 'ChessFly compass laboratory' }));
    });
    await check('NeuroOS module navigation', async () => {
      await go(page, '/projects/neuroos');
      const modules = page.getByRole('group', { name: /scientific modules/i });
      const second = modules.getByRole('button').nth(1);
      await second.click();
      assert.equal(await second.getAttribute('aria-pressed'), 'true');
    });
    await check('ConnectomeTwin reconstruction comparison', async () => {
      await go(page, '/projects/connectometwin');
      const source = page.getByRole('combobox', { name: 'Source → target reconstruction', exact: true });
      await source.waitFor();
      const original = await source.inputValue();
      const options = await source.locator('option').evaluateAll(elements => elements.map(el => el.value));
      await source.selectOption(options.find(value => value !== original));
      assert.notEqual(await source.inputValue(), original);
    });
    await check('AQA pose model and phase controls', async () => {
      await go(page, '/projects/physics-residual-aqa');
      for (const name of ['Dive phase', 'Pose model']) {
        const selector = page.getByRole('combobox', { name, exact: true });
        await selector.waitFor();
        const original = await selector.inputValue();
        const options = await selector.locator('option').evaluateAll(elements => elements.map(el => el.value));
        await selector.selectOption(options.find(value => value !== original));
        assert.notEqual(await selector.inputValue(), original);
      }
    });
    await check('HPO budget and run-method comparison', async () => {
      await go(page, '/projects/budgetaware-hpo');
      const budget = page.getByRole('slider', { name: /GPU budget/ });
      const before = await budget.inputValue();
      await budget.press('Home');
      assert.notEqual(await budget.inputValue(), before);
      const alternate = page.getByRole('group', { name: 'Benchmark method' }).getByRole('button', { pressed: false }).first();
      await alternate.click();
      assert.equal(await page.getByRole('group', { name: 'Benchmark method' }).getByRole('button', { pressed: true }).count(), 1);
      await capture(page, 'hpo-benchmark', page.getByRole('region', { name: 'Accuracy under a GPU budget' }));
    });
    await check('defensive evidence matrix profile, subset and metric', async () => {
      await go(page, '/projects/cyber-defense-generalization');
      const split = page.getByRole('combobox', { name: 'Network split', exact: true });
      await split.selectOption('unseen');
      await page.getByRole('combobox', { name: 'Metric', exact: true }).selectOption('Containment');
      const matrix = page.getByRole('region', { name: /single-seed containment matrix/i });
      await matrix.waitFor();
      const before = await matrix.getByRole('row').count();
      const profile = page.getByRole('combobox', { name: 'Profile', exact: true });
      await profile.selectOption({ index: 1 });
      assert.ok(await matrix.getByRole('row').count() <= before);
      await capture(page, 'defensive-aggregate-matrix', page.getByRole('region', { name: 'Defender generalization matrix' }));
    });
    await check('research interactions have no runtime errors', async () => assert.deepEqual([...issues], []));
  } finally {
    await context.close();
  }
}

try {
  if (!process.argv.includes('--interactions')) {
    for (const profile of viewports) await smoke(profile);
    await check('all linked hash routes resolve to a tested destination', async () => {
      const tested = new Set([...websiteRoutes, ...researchRoutes.map(slug => '/projects/' + slug)]);
      assert.deepEqual([...routeLinks].filter(route => !tested.has(route)), []);
    });
  }
  if (!process.argv.includes('--routes')) {
    await primaryInteractions();
    await mobileInteractions();
    await anatomyInteractions();
    await researchInteractions();
  }
} finally {
  await browser.close();
  if (out) await writeFile(resolve(out, 'browser-results.json'), JSON.stringify({
    browserVersion: browser.version(), base: base.href, results, timing, screenshots: [...images],
  }, null, 2) + '\n');
}
const failures = results.filter(result => result.status === 'failed').length;
console.log(`${results.length - failures} passed, ${failures} failed.`);
if (failures) process.exitCode = 1;
