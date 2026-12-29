const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const path='analysis/real-madrid-2016-18/'
const original=execFileSync('git',['show','b99fc6b:'+path+'index.html'],{encoding:'utf8'})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_PATH})
 try{
 for(const [width,height] of [[1440,940],[390,844],[320,670]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.BASE||'http://127.0.0.1:4818')+'/'+path)
 for(const lang of ['de','es','en']){
 await p.click('[data-lang='+lang+']')
 const result=await p.evaluate(async({lang,original})=>{
 const check=(c,msg)=>{if(!c)throw Error(msg)}
 const old=new DOMParser().parseFromString(original,'text/html')
 const structure=doc=>[...doc.querySelectorAll('main *')].filter(x=>!x.matches('a.text-link')).map(x=>[x.tagName,x.className,x.getAttribute('src')])
 check(JSON.stringify(structure(old))===JSON.stringify(structure(document)),'original layout')
 if(lang==='en')for(const [i,h] of [...document.querySelectorAll('h1,h2,h3')].entries())check(h.textContent===old.querySelectorAll('h1,h2,h3')[i].textContent,h.textContent)
 check(!document.querySelector('.editorial,.viewer,.chapter-index,link[href="/editorial.css"]'),'redesign')
 check(document.documentElement.lang===lang,'language')
 for(const el of document.querySelectorAll('main [data-de]'))if(lang!=='en')check((el.alt||el.textContent)===el.dataset[lang],el.outerHTML.slice(0,100))
 const figures=[...document.querySelectorAll('[data-slideshow]')]
 check(figures.length===6,'galleries')
 let n=0
 for(const f of figures){
 const dots=f.querySelectorAll('.dot')
 const images=f.querySelectorAll('.slide')
 for(const [i,t] of dots.entries()){
 t.click()
 const img=f.querySelector('.slide.active')
 img.loading='eager'
 await img.decode()
 check(img===images[i]&&img.naturalWidth>=1680&&img.alt.length>14,'slide '+img.src)
 check(document.documentElement.scrollWidth<=innerWidth,'overflow '+innerWidth)
 if(img.src.endsWith('8-1.webp'))check(Math.abs(img.width/img.height-1680/704)<.03,'still')
 else check(img.width/img.height>1.3,'pitch')
 n++
 }
 f.querySelector('.next').click()
 check(images[0].classList.contains('active'),'next')
 f.querySelector('.prev').click()
 check(images[images.length-1].classList.contains('active'),'prev')
 dots[0].click()
 }
 return n
 },{lang,original})
 assert.equal(result,26)
 console.log(width,lang,result,'OK')
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})()
