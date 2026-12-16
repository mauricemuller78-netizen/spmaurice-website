// From the repository root run node --test tests/archive.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const baseline = JSON.parse(readFileSync(new URL('./archive.json', import.meta.url)));
const files = new Set(readdirSync('.', { recursive: true, encoding: 'utf8' })
  .map(name => name.replaceAll('\\', '/')));
const read = path => readFileSync(path, 'utf8');
const css = read('styles.css');
const series = read('analysis/champions-league-series/index.html');

for (const [route, { theme, media }] of Object.entries(baseline)) {
  test(route, () => {
    const html = read(route.slice(1) + 'index.html');
    assert.match(html, /<h1\b/);
    assert.match(html, /src="\/script\.js"/);
    if (theme) {
      assert.ok(html.includes('class="' + theme + '"'), theme);
      assert.ok(css.includes('body.' + theme), theme);
      if (route.startsWith('/analysis/')) assert.ok(series.includes('href="' + route + '"'));
    }

    // Match the static site's quoted URL attributes, including encoded spaces.
    const sources = new Set();
    for (const [, attr, url] of html.matchAll(/\b(href|src|poster)=["']([^"']+)["']/gi)) {
      const target = new URL(url, 'https://archive.test' + route);
      if (target.origin !== 'https://archive.test') continue;
      const path = decodeURIComponent(target.pathname.slice(1));
      const file = target.pathname.endsWith('/') ? path + 'index.html' : path;
      assert.ok(files.has(file), 'Missing or case-mismatched file: ' + file);
      if (attr === 'src' && path !== 'script.js') sources.add(path);
    }
    for (const path of media) assert.ok(sources.has(path), 'Removed media: ' + path);
  });
}
