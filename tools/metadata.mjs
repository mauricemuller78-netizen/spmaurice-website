// Single public URL per article. The language switch changes the DOM in place.
// No hreflang targets until there are independently navigable translations.
import { readFileSync,writeFileSync,readdirSync } from 'node:fs';
const site = 'https://spmaurice-website.vercel.app';
const paths=['index.html', ...['about','analysis','contact','scouting','services'].flatMap(dir=>
  readdirSync(dir,{recursive:true}).map(name=>dir+'/'+name.replaceAll('\\','/')).filter(p=>p.endsWith('/index.html')))].sort();
const urls=[];
for(const path of paths){
  const before=readFileSync(path,'utf8').replaceAll('\r\n','\n');
  const html=before.replace(/<!--share-->[\s\S]*?<!--end-share-->/g,'');
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if(!title||!description)throw Error('Missing metadata '+path);
  const url=site+'/'+path.replace(/index\.html$/,'');
  urls.push(url);
  const escape=value=>value.replace(/&(?!(?:amp|lt|gt|quot|#\d+);)/g,'&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const sharing=`<!--share-->
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="SPMaurice">
<meta property="og:type" content="${/^(analysis|scouting)\/[^/]+\//.test(path)?'article':'website'}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta name="twitter:card" content="summary">
<!--end-share-->`;
  const result=html.replace('</head>',sharing+'</head>');
  if(result!==before)writeFileSync(path,result);
}
writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
