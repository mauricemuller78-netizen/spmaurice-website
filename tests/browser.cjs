// Optional: run node tests/browser.cjs from the repository root with
// Playwright and Google Chrome installed. No live requests or server needed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const routes = Object.keys(require('./archive.json'));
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
    for (const width of [1440, 1280, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 840 });
      for (const lang of ['en', 'de', 'es']) {
        const button = page.locator('[data-lang=' + lang + ']');
        await button.evaluate(el => el.click());
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 1, [route, width, lang, overflow].join(' '));
      }
    }
    await page.evaluate(() => Promise.all(Array.from(document.images, image => {
      image.loading = 'eager';
      return image.decode();
    })));
  }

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
