import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='https://spmaurice-website.vercel.app/';
const pages=execFileSync('git',['ls-files','-z','*.html'],{encoding:'utf8'}).split('\0').filter(Boolean);
const read=file=>readFileSync(file,'utf8');
test('one public canonical and summary per route',()=>{
  const locations=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.equal(locations.length,pages.length);
  assert.ok(read('robots.txt').includes('Sitemap: '+base+'sitemap.xml'));
  const titles=new Set();
  for(const path of pages){
    const html=read(path);
    const url=base+path.replace(/index\.html$/,'');
    assert.ok(locations.includes(url),path);
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
    assert.ok(html.includes('property="og:url" content="'+url+'"'));
    assert.match(html,/property="og:title" content="[^"]+"/);
    assert.match(html,/property="og:description" content="[^"]+"/);
    assert.doesNotMatch(html,/hreflang=/,'Do not advertise alternate URLs until they exist');
    const title=html.match(/<title>(.+?)<\/title>/)[1];
    assert.ok(!titles.has(title),title);
    titles.add(title);
  }
});
