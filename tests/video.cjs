// Local Chrome smoke test. Decode the first frame of every linked MP4.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const videos = new Set(Object.values(require('./archive.json')).flatMap(x => x.media).filter(p => p.endsWith('.mp4')));
chromium.launch({channel:'chrome'}).then(async browser => {
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL('tests/archive.json').href);
    for (const file of videos) {
      const result = await page.evaluate(src => new Promise(resolve => {
        const video = document.createElement('video');
        const timer = setTimeout(() => resolve('timeout'), 8000);
        const finish = message => {
          clearTimeout(timer);
          video.removeAttribute('src');
          video.load();
          resolve(message);
        };
        video.onloadeddata = () => finish(video.videoWidth && video.duration > 0 ? 'ok' : 'no frame');
        video.onerror = () => finish(video.error?.message || 'error');
        video.src = src;
      }), pathToFileURL(file).href);
      console.log(file, result);
      if (result !== 'ok') process.exitCode = 1;
    }
  } finally { await browser.close(); }
});
