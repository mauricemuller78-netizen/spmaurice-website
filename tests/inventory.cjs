// Run from the website root: node tests/inventory.cjs [chrome|webkit|firefox] [output.json]
const fs=require('node:fs');
const assert=require('node:assert/strict');
const engine=process.argv[2]||'chrome';
const pw=require('playwright');
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const files=new Set(require('node:child_process').execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0'));
const origin='https://portfolio.test';
async function run(){
 const browser=await (engine==='chrome'?pw.chromium:pw[engine]).launch(engine==='chrome'?{channel:'chrome'}:{});
 const report={engine,pages:[],errors:[]};
 try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(45000);
  page.on('pageerror',err=>report.errors.push(err.message));
  await page.route('**/*',r=>{
    const url=new URL(r.request().url());
    const path=decodeURIComponent(url.pathname.slice(1))+(url.pathname.endsWith('/')?'index.html':'');
    if(url.origin!==origin||!files.has(path)||path.endsWith('.mp4'))return r.abort();
    return r.fulfill({path});
  });
  for(const path of routes){
    await page.setViewportSize({width:1440,height:950});
    await page.goto(origin+path,{waitUntil:'domcontentloaded'});
    const result=await page.evaluate(()=>{
      const stats={title:document.title,theme:document.body.className,lang:{},missingAlt:document.querySelectorAll('img:not([alt])').length};
      const items=translatableTextNodes.filter(({key})=>/[a-zA-Z]{2}/.test(key));
      for(const lang of ['de','es']){
        const unresolved=items.filter(({node,key})=>!node.parentElement.dataset[lang] && !translations[lang][key] && !uiCopy[node.parentElement.dataset.copy]?.[lang]);
        stats.lang[lang]={total:items.length,review:[...new Set(unresolved.map(x=>x.key))]};
      }
      stats.entries=items.map(({node,key})=>({id:node.parentElement.dataset.copy||null,en:key,
        ...Object.fromEntries(['de','es'].map(l=>[l,uiCopy[node.parentElement.dataset.copy]?.[l]||node.parentElement.dataset[l]||translations[l][key]||null]))}));
      stats.domReadyMs=Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
      stats.paragraphs=Array.from(document.querySelectorAll('.prose>p')).map(p=>[parseFloat(getComputedStyle(p).fontSize),p.clientWidth]).filter(pair=>pair[1]);
      stats.media=Array.from(document.querySelectorAll('.article-cover,.media-block,.analysis-slideshow,.player-data-slide.active,.prose img,.prose video')).map(el=>el.clientWidth).filter(Boolean);
      return stats;
    });
    report.pages.push({path,...result});
    if(result.missingAlt)report.errors.push([path,'alt',result.missingAlt]);
    for(const width of [1440,720,390,320]){
      await page.setViewportSize({width,height:860});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if(overflow>1)report.errors.push([path,width,overflow]);
    }
    const a11y=await page.locator('main').ariaSnapshot();
    if(!a11y.includes('[level=1]'))report.errors.push([path,'h1 missing from accessibility tree']);
    await page.locator('.nav-toggle').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'true');
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('.nav-toggle').evaluate(el=>el===document.activeElement));
    for(const lang of ['de','es','en']){
      await page.locator('[data-lang='+lang+']').press('Enter');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
  }
  console.log(engine,report.pages.length,'pages',JSON.stringify(report.errors).slice(0,1200));
  if(report.errors.length) process.exitCode=1;
  if(process.argv[4] && !report.errors.length) {
    const rows=report.pages.map(p=>[p.path,p.lang.de.total,...['de','es'].map(l=>p.lang[l].review.length)]);
    fs.writeFileSync(process.argv[4],[
      '# Translation inventory','',
      'Regenerate from the website root with Playwright and Chrome installed. Run `node tests/inventory.cjs chrome ../review.json tests/inventory.md`. The JSON contains English source text, available translations and unresolved strings by page.',
      '', 'Navigation and footer links share stable keys defined in `uiCopy`. The existing articles keep their original dictionary lookup. English remains visible where a translation is missing.',
      '', 'The first count includes repeated text nodes containing two consecutive Latin letters. Review counts are distinct strings per route without a dictionary or inline translation. They include proper names, contact details and intentionally unchanged terms. These figures do not measure translation quality.',
      '', '| Route | EN nodes | Review DE | Review ES |','| --- | ---: | ---: | ---: |',
      ...rows.map(r=>'| '+r.join(' | ')+' |'),''].join('\n'));
  }
 } finally {
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2));
  await browser.close();
 }
}
run();
