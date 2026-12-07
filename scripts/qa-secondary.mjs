import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const base = new URL(process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:4173/portfolio_web/').href;
const output = process.env.PORTFOLIO_CAPTURES
  ? join(process.env.PORTFOLIO_CAPTURES, 'secondary')
  : '/tmp/portfolio-secondary';
const browserPath = process.env.CHROMIUM_PATH ?? '/usr/bin/chromium';
const paths = {
  research: 'Research questions', projects: 'Project index', cv: 'Md Ali Ashraf Yad',
  about: 'About me', photography: 'Through the lens', contact: 'Get in touch', missing: 'Page not found',
};
const sizes = { desktop: [1440, 900], tablet: [768, 1024], mobile: [390, 844] };
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: browserPath,
  chromiumSandbox: process.env.CHROMIUM_SANDBOX !== 'disabled',
});

try {
  for (const [device,[width,height]] of Object.entries(sizes)) {
    const page=await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
    const errors=[];
    page.setDefaultTimeout(7500);
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{if(response.url().startsWith(base) && response.status()>=400) errors.push(`${response.status()} ${response.url()}`)});
    for (const [path,heading] of Object.entries(paths)) {
      await page.goto(base+'#/'+path);
      await page.getByRole('heading',{level:1,name:heading,exact:true}).waitFor();
      const bounds=await page.evaluate(()=>({window:innerWidth, content:document.documentElement.scrollWidth}));
      assert.ok(bounds.content <= bounds.window+1,`${device} ${path} overflow ${bounds.content - bounds.window}`);
      await page.screenshot({ path: join(output, `${path}-${device}.png`), animations: 'disabled' });
    }
    await page.goto(base+'#/research?section=publications');
    await page.waitForFunction(()=>document.activeElement?.id==='publications');
    await page.getByText('Cite (BibTeX)', {exact:true}).first().click();
    await page.getByRole('button',{name:'Copy',exact:true}).waitFor();
    await page.goto(base+'#/projects');
    await page.getByLabel('Type',{exact:true}).selectOption('research');
    await page.waitForURL(/tier=research/);
    await page.getByLabel('Topic',{exact:true}).selectOption('Finance');
    await page.waitForURL(/tag=Finance/);
    const count=await page.getByRole('status').filter({hasText:/projects?/}).textContent();
    assert.match(count,/^\d+ projects?$/);
    if(await page.getByRole('button',{name:'Clear filters'}).count())
      await page.getByRole('button',{name:'Clear filters'}).click();

    await page.goto(base+'#/cv');
    await page.getByRole('navigation',{name:'CV contents'}).getByRole('button',{name:'Skills'}).click();
    await page.waitForFunction(()=>document.activeElement?.id==='cv-skills');
    await page.goto(base+'#/about');
    await page.getByRole('button',{name:'Cloud & systems'}).click();
    assert.equal(await page.getByRole('button',{name:'Cloud & systems'}).getAttribute('aria-pressed'),'true');
    await page.goto(base+'#/photography');
    const trigger=page.getByRole('button',{name:/View featured photo:/}).first();
    await trigger.click();
    await page.getByRole('dialog').getByRole('heading').waitFor();
    const before=await page.getByRole('dialog').getByRole('heading').textContent();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(title=>document.querySelector('#lightbox-title')?.textContent!==title,before);
    const after=await page.getByRole('dialog').getByRole('heading').textContent();
    assert.notEqual(after,before);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    await page.waitForFunction(()=>!location.hash.includes('&p='));
    await page.goto(base+'#/contact');
    const email=page.getByRole('link',{name:'ali.ashraf.yad01@gmail.com'});
    assert.equal(await email.getAttribute('href'),'mailto:ali.ashraf.yad01@gmail.com');
    await page.getByRole('button',{name:'Music player'}).click();
    const player=page.getByRole('region',{name:'Playback controls'});
    const play = player.getByRole('button', { name: 'Play music' });
    if (await play.count()) {
      await play.click();
      await player.getByRole('button', { name: 'Pause music' }).waitFor();
      await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0);
      await player.getByRole('button', { name: 'Pause music' }).click();
      await play.waitFor();
    } else {
      await player.getByRole('link', { name: /hit the road/i }).waitFor();
    }
    const musicBounds=await player.boundingBox();
    assert.ok(musicBounds.x >= 0 && musicBounds.x+musicBounds.width <= width+1,`music offscreen ${device} ${JSON.stringify(musicBounds)}`);
    await player.focus();
    await page.keyboard.press('Escape');
    await player.waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log(`${device}: 7 routes, filters, publication deep link, CV jump, photos, contact, music, overflow and local responses passed`);
    await page.close();
  }
} finally { await browser.close(); }
