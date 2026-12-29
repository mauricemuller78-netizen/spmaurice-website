// Populate the existing article without replacing its elements or gallery controls.
import {readFileSync as read, writeFileSync as write} from 'node:fs'
const file=new URL('../analysis/real-madrid-2016-18/index.html',import.meta.url)
const lines=read(new URL('madrid.txt',import.meta.url),'utf8').trim().split('\n').map(l=>l.replace(/^[#!]+ /,'').split('|'))
const plates=read(new URL('madrid-figures.txt',import.meta.url),'utf8').trim().split('\n').filter(Boolean).map(l=>l.split('|'))
const settings=JSON.parse(read(new URL('madrid.json',import.meta.url)))
const line=n=>lines[n-1]
function split(n,words){
 const parts=line(n).map((s,i)=>{
   const at=s.indexOf(words[i])
   if(at<=0)throw Error('Missing paragraph boundary '+n)
   return [s.slice(0,at).trim(),s.slice(at)]
 })
 return [0,1].map(j=>parts.map(p=>p[j]))
}
const copy=[5,6,7,8,11,12,13,14,...split(17,['Ronaldo und','Ronaldo partnered','El Madrid recurrió']),18,21,22,23,24,25,...split(29,['In der K.-o.-Phase','Madrid faced','El Madrid se enfrentó']),28,32,33,...split(34,['Beim Stand','With the score','Con el 1-1']),35,36].map(p=>typeof p==='number'?line(p):p)
const headers=[
 ['2015/16 · Wer sichert für Ronaldo ab?','2015/16 · Who covers for Ronaldo?','2015/16 · ¿Quién le cubre las espaldas a Ronaldo?'],
 line(10),['2016/17 · Isco verändert die Passwinkel','2016/17 · Isco changes the angles','2016/17 · Isco cambia los ángulos de pase'],
 line(20),['2017/18 · Ein anderer Weg zurück ins Finale','2017/18 · A different route back','2017/18 · Otro camino de vuelta a la final'],line(31)
]
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const attrs=([de,,es])=>' data-de="'+escape(de)+'" data-es="'+escape(es)+'"'
let html=read(file,'utf8')
function fill(tag,values){
 let i=0
 html=html.replace(new RegExp('<'+tag+'(?: data-de="[^"]*" data-es="[^"]*")?>([^<\\n]+)</'+tag+'>','g'),(match,content)=>{
 if(content==='Football Tactical Analysis &amp; Scouting')return match
 const item=values[i++]
 if(item?.length!==3)throw Error(tag+' '+i)
 return '<'+tag+attrs(item)+'>'+escape(item[1])+'</'+tag+'>'
 })
 if(i!==values.length)throw Error(tag+' count')
}
fill('h1',[[line(1)[0],'Real Madrid 2015–18: Three in a Row',line(1)[2]]])
fill('h2',headers)
fill('p',copy)
fill('h3',[['Spielberichte und weitere Quellen','Match reports and further reading','Crónicas y otras fuentes']])
let n=0
html=html.replace(/<img class="slide[^>]+>/g,tag=>{
 const [key,...text]=plates[n++]
 if(!tag.includes('/'+key+'.webp'))throw Error(key)
 const alts=text.slice(0,3).map((v,i)=>v+'. '+text[i+3])
 return tag.replace(/ alt="[^"]*"(?: data-de="[^"]*" data-es="[^"]*")?/,' alt="'+escape(alts[1])+'"'+attrs(alts))
})
if(n!==26)throw Error('Images')
html=html.replace(/<p class="page-copy"[^>]*>.*?<\/p>/,'<p class="page-copy"'+attrs(line(2))+'>'+escape(line(2)[1])+'</p>')
.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+escape(line(2)[1]))
.replace(/<a class="text-link" href="https:\/\/www.uefa.com.*$/m,settings.sources.map(([url,label])=>{
 const names=Array.isArray(label)?label:label.split('|')
 return '<a class="text-link" href="'+escape(url)+'"'+attrs(names)+'>'+escape(names[1])+'</a>'
}).join(' · '))
.replace(/(<a class="text-link" href="\/analysis\/champions-league-series\/")[^>]*>/,'$1'+attrs(['← Zur Champions-League-Serie','','← Volver a la serie de la Champions'])+'>')
if(!html.includes('./language.js'))html=html.replace('</body>','<script src="./language.js"></script>\n</body>').replace('</head>','<link rel="stylesheet" href="./pictures.css">\n</head>')
write(file,html)
