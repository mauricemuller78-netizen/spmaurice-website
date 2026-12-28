// From the repository root: node tools/media-inventory.mjs > ../media-inventory.json
// Static references and exact duplicate blobs only. No rights inferred from file presence.
import {execFileSync} from 'node:child_process';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
const revision=git('rev-parse','HEAD').trim();
const tree=git('ls-tree','-rlz',revision).split('\0').filter(Boolean).map(line=>{
  const [meta,path]=line.split('\t');
  const [,type,blob,bytes]=meta.split(/\s+/);
  return {path,type,blob,bytes:Number(bytes)};
});
const media=tree.filter(item=>/\.(avif|gif|jpe?g|jxl|mov|mp4|png|svg|webp|zip)$/i.test(item.path));
const index=new Map(media.map(item=>[item.path,item]));
for(const item of media) {
  item.duplicates=media.filter(x=>x.blob===item.blob&&x!==item).map(x=>x.path);
  item.routes=[];
  item.rights='unverified';
  item.format=item.path.split('.').at(-1).toLowerCase();
  item.test=/^(mp4|mov)$/.test(item.format)?'tests/video.cjs (linked MP4 only)':'tests/browser.cjs (linked images only)';
  if(item.format==='zip') item.test='not a media preview';
  if(item.format==='jxl') item.warning='check browser support and fallback';
  if(item.format==='mp4'||item.format==='mov')item.posters=[];
}
for (const {path} of tree.filter(item=>item.path.endsWith('.html'))){
  const html=git('show',revision+':'+path);
  const route='/'+path.replace(/index\.html$/,'');
  for(const [,url] of html.matchAll(/\b(?:src|poster)=["']\/([^"']+)["']/gi)) {
    const item=index.get(decodeURIComponent(url));
    if(item&&!item.routes.includes(route))item.routes.push(route);
  }
  for(const [video] of html.matchAll(/<video\b[\s\S]*?<\/video>/gi)) {
    const poster=video.match(/\bposter=["']([^"']+)["']/i)?.[1]??null;
    for(const [,url] of video.matchAll(/\bsrc=["']\/([^"']+)["']/gi)){
      index.get(decodeURIComponent(url))?.posters?.push({route,poster});
    }
  }
}
const summary = {
  files:media.length,bytes:media.reduce((v,m)=>v+m.bytes,0),
  unlinked:media.filter(m=>!m.routes.length).length,
  duplicateCopies:media.length-new Set(media.map(m=>m.blob)).size,
  missingPosters:media.flatMap(m=>m.posters??[]).filter(p=>!p.poster).length
};
console.log(JSON.stringify({revision,summary,media},null,2));
