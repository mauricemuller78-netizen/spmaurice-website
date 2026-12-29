import {readFileSync as read, writeFileSync as write,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url))
const source=process.argv[2]||'madrid'
if(source==='madrid'){await import('./classic.mjs');process.exit(0)}
const blocks=key=>read(resolve(here,source+key+'.txt'),'utf8').trim().split(/\n\s*\n/).map(x=>x.split('\n'))
const [intro,...sections]=blocks(''),figures=blocks('-figures')
const cfg=JSON.parse(read(resolve(here,source+'.json')))
const path=resolve(here,'..',cfg.path,'index.html')
const template=read(path,'utf8')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function tr(line,tag='span',attrs=''){
 const values=Array.isArray(line)?line:line.split('|')
 if(values.length!==3||values.some(v=>!v.trim()))throw Error('Missing translation: '+line)
 const [de,en,es]=values.map(esc)
 return '<'+tag+' '+attrs+' data-de="'+de+'" data-es="'+es+'">'+en+'</'+tag+'>'
}
if(sections.length!==figures.length||sections.length!==cfg.links.length)throw Error('Chapter count mismatch')
if(cfg.links.length%2 || new Set(cfg.links.map(l=>l[0])).size!==sections.length)throw Error('Expected season/final pairs with unique anchors')
if(!existsSync(resolve(dirname(path),cfg.cover)))throw Error('Cover missing')
const used=new Set(), hashes=new Map()
function gallery(lines){
 return '<figure class="tactics">'+lines.map(line=>{
 const [key,...text]=line.split('|')
 if(!/^[a-zA-Z0-9_-]+$/.test(key)||used.has(key)||text.length!==6||!existsSync(resolve(dirname(path),key+'.webp')))throw Error(line)
 const bytes=read(resolve(dirname(path),key+'.webp'))
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP: '+key)
 const hash=createHash('sha256').update(bytes).digest('hex')
 if(hashes.has(hash))console.warn('Repeated graphic:',key,'=',hashes.get(hash))
 else hashes.set(hash,key)
 used.add(key)
 const crop=cfg.pitch?.includes(key)?' pitch-view':''
 return '<div class="plate'+crop+'"><div class="frame"><img loading="lazy" decoding="async" src="./'+key+'.webp" alt="'+esc(text[1]+'. '+text[4])+'"></div><div class="legend">'+tr(text.slice(0,3),'strong')+tr(text.slice(3))+'</div></div>'
 }).join('\n')+'</figure>'
}
const link=(i)=>tr(cfg.links[i][1],'a','href="#'+cfg.links[i][0]+'"')
const toc=cfg.links.map((_,i)=>i%2?'':'<div>'+link(i)+link(i+1)+'</div>').join('')
const title=intro[0].slice(2),lead=intro[1]
const article=`<section class="article-hero">
<div class="eyebrow"><a class="series-link" href="/analysis/champions-league-series/">Champions League Series</a> · <span>Team Analysis</span></div>
${tr(title,'h1')}
${tr(lead,'p','class="page-copy"')}
<div class="article-meta"><span>SPMaurice</span><span>${esc(cfg.years)}</span></div></section>
<div class="article-cover"><img src="./${cfg.cover}" alt="${esc(cfg.alt[1])}" data-alt-de="${esc(cfg.alt[0])}" data-alt-es="${esc(cfg.alt[2])}"></div>
<small class="credit">${tr(cfg.place)} · ${cfg.credit}</small>
<nav id="contents" class="chapter-index" aria-labelledby="index-title">${tr('Inhalt|Contents|Índice','strong','id="index-title"')}<div>${toc}</div></nav>
<article class="prose">
${sections.map(([heading,...paras],i)=>`<section id="${cfg.links[i][0]}" class="chapter">
${tr(heading.slice(3),'h2')}
${paras.map(p=>p.startsWith('! ')?'<aside class="fact">'+tr('Spielkontext|Match context|Contexto del partido','strong')+tr(p.slice(2),'p')+'<a href="#sources">'+tr("Quellen|Sources|Fuentes")+' ↗</a></aside>':tr(p,'p')).join('\n')}
${gallery(figures[i])}
${tr('↑ Zum Inhalt|↑ Contents|↑ Índice','a','href="#contents" class="return"')}
</section>`).join('\n')}
${tr('Quellen zum Spielverlauf|Match sources|Fuentes de los partidos','h3','id="sources"')}
<div class="references">${cfg.sources.map(([url,label])=>tr(label,'a','href="'+esc(url)+'"')).join('')}</div>
${tr('← Zur Champions-League-Serie|← Back to the Champions League series|← Volver a la serie de la Champions','a','class="return" href="/analysis/champions-league-series/"')}
</article>`
let html=template.replace(/<main[^>]*>[\s\S]*?<\/main>/,'<main class="article-shell editorial">\n'+article+'\n</main>')
.replace(/<title>.*?<\/title>/,'<title>'+esc(title.split('|')[1])+' — SPMaurice</title>')
.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+esc(lead.split('|')[1]))
.replace(/(<meta property="og:title" content=")[^"]*/,'$1'+esc(title.split('|')[1])+' — SPMaurice')
if(!html.includes('/editorial.css'))html=html.replace('</head>','<link rel="stylesheet" href="/editorial.css">\n</head>').replace('</body>','<script src="/editorial.js"></script>\n</body>')
if(cfg.pitch?.some(key=>!used.has(key)))throw Error('Unknown pitch crop')
if(!html.includes('class="article-shell editorial"'))throw Error('No article template')
write(path,html)
console.log(used.size+' graphics · '+sections.length+' chapters')
