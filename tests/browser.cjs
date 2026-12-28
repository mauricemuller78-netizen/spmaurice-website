// Optional: run node tests/browser.cjs from the repository root with
// Playwright and Google Chrome installed. No live requests or server needed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const catalog = require('../tools/services.json');
const services = catalog.map(item => '/services/' + item.id.replaceAll('_','-') + '/');
const routes = [...Object.keys(require('./archive.json')), '/services/', ...services];
const files = new Set(execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0'));
const origin = 'https://archive.test';

async function run(browser) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const path = decodeURIComponent(url.pathname.slice(1));
    const file = url.pathname.endsWith('/') ? path + 'index.html' : path;
    // Video range requests are outside this layout test.
    if (file.endsWith('.mp4')) return route.abort();
    if (url.origin !== origin || !files.has(file)) {
      errors.push(url.href);
      return route.abort();
    }
    return route.fulfill({ path: file });
  });

  for (const route of routes) {
    await page.goto(origin + route);
    assert.equal(await page.locator('.footer-nav a[href="/services/"]').count(),1,route);
    for (const width of [1440, 1280, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 840 });
      for (const lang of ['en', 'de', 'es']) {
        const button = page.locator('[data-lang=' + lang + ']');
        await button.evaluate(el => el.click());
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        if (services.includes(route)) {
          const index = ['en','de','es'].indexOf(lang);
          assert.equal(await page.locator('h1').innerText(), catalog[services.indexOf(route)].title[index]);
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 1, [route, width, lang, overflow].join(' '));
      }
    }
    await page.evaluate(() => Promise.all(Array.from(document.images, image => {
      image.loading = 'eager';
      return image.decode();
    })));
  }

  await page.goto(origin + '/');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('[data-pause]').press('Enter');
  assert.equal(await page.locator('[data-pause]').getAttribute('aria-pressed'),'true');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(origin + '/analysis/');
  await page.fill('#archive-search','Liverpool');
  assert.equal(await page.locator('.analysis-archive-grid .analysis-card:visible').count(), 1);
  const visible = page.locator('.analysis-archive-grid .analysis-card:visible');
  await page.selectOption('[name=season]','2023/24');
  assert.equal(await visible.count(),0);
  assert.equal(await page.locator('#archive-empty').isVisible(),true);
  await page.locator('.archive-filter [type=reset]').click();
  assert.equal(await visible.count(),9);
  await page.selectOption('[name=team]','Real Madrid');
  assert.equal(await visible.count(),2);
  await page.selectOption('[name=season]','2021/22');
  assert.equal(await visible.count(),1);
  await page.locator('[data-lang=de]').click();
  assert.equal(await visible.first().getAttribute('href'),'/analysis/real-madrid-2022/');
  await page.locator('.archive-filter [type=reset]').click();
  await page.selectOption('[name=competition]','Liga MX');
  await page.selectOption('[name=type]','scouting');
  assert.equal(await visible.first().getAttribute('href'),'/scouting/gilberto-mora/');
  await page.locator('.archive-filter [type=reset]').click();
  await page.selectOption('[name=season]','2025/26');
  assert.equal(await visible.first().getAttribute('href'),'/analysis/psg-2024-26/');
  await page.locator('.nav-toggle').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'), 'false');
  for (const [i, item] of catalog.entries()) {
    await page.goto(origin + services[i]);
    if (item.available) {
      await page.locator('.brief .primary').click();
      assert.equal(await page.locator('[name=service]').inputValue(),item.id);
      assert.ok(await page.locator('label[data-for]:visible').count()>=2);
      assert.equal(await page.locator('[name=subject]').inputValue(), item.title[0]);
    } else assert.equal(await page.locator('.brief .primary').count(), 0);
  }
  await page.goto(origin+'/contact/?service=scouting');
  await page.fill('[name=name]','Demo');
  await page.fill('[name=email]','demo@example.test');
  await page.fill('[name=player]','Hidden field');
  await page.selectOption('[name=service]','match');
  assert.equal(await page.locator('[name=player]').isDisabled(),true);
  await page.fill('[name=fixture]','Example A & B');
  await page.fill('[name=message]','<demo> + check');
  await page.locator('.contact-form button').click();
  const mailto = new URL(await page.locator('#mail-preview a').getAttribute('href'));
  assert.equal(mailto.protocol,'mailto:');
  assert.equal(mailto.searchParams.get('subject'),'Match Analysis');
  assert.match(mailto.searchParams.get('body'),/Example A & B/);
  assert.doesNotMatch(mailto.searchParams.get('body'),/Hidden field/);
  assert.equal(await page.locator('#mail-preview').isVisible(),true);
  await page.fill('[name=message]','Changed');
  assert.equal(await page.locator('#mail-preview').isVisible(),false);
  await page.goto(origin+'/contact/?service=unknown');
  assert.equal(await page.locator('[name=service]').inputValue(),'');
  assert.equal(await page.locator('label[data-for]:visible').count(),0);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Storage blocked', 'SecurityError'); }
  }));
  for (const [path, button, active] of [
    ['/', '[data-featured-dot]', '[data-featured-slide].is-active'],
    ['/scouting/gilberto-mora/', '.player-data-tabs button', '.player-data-slide.active']
  ]) {
    await page.goto(origin + path);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await page.locator('[data-lang=de]').press('Enter');
    assert.equal(await page.locator('html').getAttribute('lang'), 'de');
    const before = await page.locator(active).innerText();
    await page.locator(button).nth(1).click();
    assert.notEqual(await page.locator(active).innerText(), before);
  }
  assert.deepEqual(errors, []);
  console.log('Passed layout, language, image and blocked storage checks on Chrome.');
}

chromium.launch({ channel: 'chrome' }).then(async browser => {
  try { await run(browser); } finally { await browser.close(); }
});
