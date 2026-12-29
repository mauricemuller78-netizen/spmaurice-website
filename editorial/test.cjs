const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_PATH})
 try{
 for(const [width,height] of [[1440,940],[390,844],[320,670]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto((process.env.BASE||'http://127.0.0.1:4818')+'/analysis/real-madrid-2016-18/')
 for(const lang of ['de','es','en']){
 await p.click('[data-lang='+lang+']')
 const result=await p.evaluate(async lang=>{
 const check=(c,msg)=>{if(!c)throw Error(msg)}
 const figures=[...document.querySelectorAll('figure.tactics')]
 check(figures.length===6,'galleries')
 check(document.documentElement.lang===lang,'language')
 check([...document.querySelectorAll('.chapter-index a')].filter(a=>document.getElementById(a.hash.slice(1))).length===6,'anchors')
 for(const el of document.querySelectorAll('.editorial [data-de]'))if(lang!=='en')check(el.textContent===el.dataset[lang],el.textContent)
 let count=0
 for(const f of figures){
 const buttons=f.querySelectorAll('.controls button')
 const tabs=f.querySelectorAll('.picker button')
 const current=()=>f.querySelector('.plate:not([hidden])')
 const title=()=>current().querySelector('strong').textContent
 for(const [i,t] of tabs.entries()){
 t.click()
 const img=current().querySelector('img')
 img.loading='eager'
 await img.decode()
 check(img.naturalWidth>=1680&&img.alt.startsWith(title()),'image '+img.src)
 check(current()===f.querySelectorAll('.plate')[i],'order')
 check(document.documentElement.scrollWidth<=innerWidth,'overflow '+innerWidth+' '+document.documentElement.scrollWidth)
 if(!buttons[2].hidden){
 const ratio=img.width/img.parentElement.clientWidth
 check(ratio>1.7&&ratio<1.75,'crop')
 buttons[2].click()
 check(img.width===img.parentElement.clientWidth,'original')
 buttons[2].click()
 }
 count++
 }
 buttons[1].click()
 check(tabs[0].ariaPressed==='true','wrap')
 buttons[0].click()
 check(tabs[tabs.length-1].ariaPressed==='true','back')
 tabs[0].click()
 }
 return count
 },lang)
 assert.equal(result,26)
 for(const a of await p.locator('.chapter-index a').all()){
   await a.click()
   await p.waitForFunction(()=>{const r=document.getElementById(location.hash.slice(1))?.getBoundingClientRect();return r&&r.top>=74&&r.top<innerHeight})
 }
 if(width<500){
   const f=p.locator('.tactics').first()
   await f.locator('.frame').first().evaluate(frame=>{
     const touch=x=>new Touch({identifier:1,target:frame,clientX:x,clientY:100})
     frame.dispatchEvent(new TouchEvent('touchstart',{touches:[touch(260)]}))
     frame.dispatchEvent(new TouchEvent('touchend',{changedTouches:[touch(45)]}))
   })
   assert.equal(await f.locator('output').innerText(),'2 / 6')
   await f.locator('.controls button').first().click()
 }
 for(let j=0;j<6;j++){
 const f=p.locator('figure.tactics').nth(j)
 await f.locator('.controls button').last().click()
 const d=p.locator('dialog[open]')
 await d.locator('.controls button').nth(4).click()
 assert(await d.locator('.zoomed').evaluate(el=>el.scrollWidth>el.clientWidth))
 await p.keyboard.press('ArrowRight')
 assert.equal(await d.locator('output').innerText().then(x=>x[0]),'2')
 await p.keyboard.press('Escape')
 await p.waitForSelector('dialog[open]',{state:'detached'})
 await p.waitForSelector('.chapter > figure:nth-of-type(1)')
 }
 if(lang==='de'&&process.env.PREVIEW){
 await p.locator('.chapter-index').evaluate(e=>e.scrollIntoView())
 await p.screenshot({path:'/tmp/toc'+width+'.jpg'})
 await p.locator('figure').first().evaluate(f=>window.scrollBy(0,f.getBoundingClientRect().top-80))
 await p.screenshot({path:'/tmp/gallery'+width+'.jpg'})
 }
 console.log(width,lang,result,'OK')
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})()
