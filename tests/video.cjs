// Local Chrome. Reach the end of each linked video, muted and accelerated.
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
        const timer = setTimeout(() => finish('timeout'), 90000);
        function finish(message) {
          clearTimeout(timer);
          video.onerror = video.onended = null;
          video.removeAttribute('src');
          video.load();
          video.remove();
          resolve(message);
        }
        video.muted=true;
        video.onended=()=>finish(video.videoWidth && video.duration>0 && video.currentTime>=video.duration-0.1?'ok':'incomplete');
        video.onerror=()=>finish(video.error?.message || 'error');
        document.body.append(video);
        video.src=src;
        video.playbackRate=8;
        video.play().catch(e=>finish(e.message));
      }), pathToFileURL(file).href);
      console.log(file, result);
      if (result !== 'ok') process.exitCode = 1;
    }
  } finally { await browser.close(); }
});
