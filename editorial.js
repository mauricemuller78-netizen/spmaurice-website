(() => {
  const root = document.querySelector('.editorial')
  if (!root) return
  const texts = [...root.querySelectorAll('[data-de][data-es]')].map(el => [el,el.textContent])
  const ui = {
    en:['Previous','Next','Full screen','Close','Original','Pitch','Zoom in','Zoom out','Image','Menu'],
    de:['Zurück','Weiter','Vollbild','Schließen','Original','Spielfeld','Vergrößern','Verkleinern','Bild','Menü'],
    es:['Anterior','Siguiente','Pantalla completa','Cerrar','Original','Campo','Ampliar','Reducir','Imagen','Menú']
  }
  let labels
  const galleries=[]
  function language(){
    const lang=document.documentElement.lang
    labels=ui[lang]||ui.en
    document.querySelector('.lang-switcher')?.setAttribute('aria-label',({de:'Sprache',es:'Idioma'})[lang]||'Language')
    texts.forEach(([el,en])=>{el.textContent=el.dataset[lang]||en})
    const cover=root.querySelector('.article-cover img')
    cover.dataset.altEn??=cover.alt
    cover.alt=cover.getAttribute('data-alt-'+lang)||cover.dataset.altEn
    document.title=root.querySelector('h1').textContent+' — SPMaurice'
    document.querySelector('meta[name=description]').content=root.querySelector('.page-copy').textContent
    document.querySelector('.nav-toggle')?.setAttribute('aria-label',labels[9])
    document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)))
    galleries.forEach(render=>render())
  }
  for(const figure of root.querySelectorAll('.tactics')){
    const plates=[...figure.querySelectorAll('.plate')]
    const title=figure.closest('section').querySelector('h2')
    const toolbar=document.createElement('div')
    toolbar.className='controls'
    const counter=document.createElement('output')
    const picker=document.createElement('div')
    picker.className='picker'
    const modal=document.createElement('dialog')
    modal.className='viewer'
    figure.after(modal)
    let i=0,original=false,zoom=1
    function button(symbol,action,group=toolbar){
      const b=document.createElement('button')
      b.type='button'
      b.textContent=symbol
      b.addEventListener('click',action)
      group.append(b)
      return b
    }
    const prev=button('←',()=>go(i-1))
    toolbar.append(counter)
    const next=button('→',()=>go(i+1))
    const crop=button('',()=>{original=!original;go(i)})
    const minus=button('−',()=>scale(-1))
    const plus=button('+',()=>scale(1))
    const expand=button('',()=>{
      if(modal.open)return modal.close()
      modal.append(figure)
      modal.showModal()
      render()
      expand.focus({preventScroll:true})
    })
    modal.addEventListener('close',()=>{
      modal.before(figure)
      zoom=1
      render()
      expand.focus({preventScroll:true})
    })
    function scale(delta){
      zoom=Math.min(4,Math.max(1,zoom+delta))
      render()
      const frame=plates[i].firstElementChild
      frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
      frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
    }
    function go(n){
      i=(n+plates.length)%plates.length
      zoom=1
      render()
    }
    const tabs=plates.map((plate,j)=>{
      const image=plate.querySelector('img')
      const b=button('',()=>go(j),picker)
      const thumb=image.cloneNode()
      plate.firstElementChild.addEventListener('click',()=>{if(!modal.open)expand.click()})
      thumb.alt=''
      b.append(thumb)
      const number=document.createElement('span')
      number.textContent=String(j+1).padStart(2,'0')
      b.append(number)
      const frame=plate.firstElementChild
      let start
      frame.addEventListener('touchstart',e=>{
        start=e.touches.length===1&&zoom===1?e.touches[0]:null
      },{passive:true})
      frame.addEventListener('touchend',e=>{
        if(!start)return
        const touch=e.changedTouches[0],dx=touch.clientX-start.clientX
        if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(touch.clientY-start.clientY)*1.5)go(i+(dx<0?1:-1))
        start=null
      })
      return b
    })
    figure.prepend(toolbar)
    figure.append(picker)
    figure.addEventListener('keydown',e=>{
      if(zoom>1&&e.target.classList.contains('frame'))return
      if(['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault()
        go(i+(e.key==='ArrowRight'?1:-1))
        if(picker.contains(e.target))tabs[i].focus({preventScroll:true})
      }
    })
    function render(){
      const pitch=plates[i].classList.contains('pitch-view')
      figure.classList.toggle('original',original)
      counter.textContent=(i+1)+' / '+plates.length
      counter.setAttribute('aria-label',labels[8]+' '+counter.textContent+' · '+plates[i].querySelector('strong').textContent)
      modal.setAttribute('aria-label',title.textContent)
      for(const [b,index] of [[prev,0],[next,1],[expand,modal.open?3:2],[crop,original?5:4],[plus,6],[minus,7]]){
        b.setAttribute('aria-label',labels[index])
        b.title=labels[index]
      }
      crop.hidden=!pitch
      crop.textContent=labels[original?5:4]
      expand.textContent=labels[modal.open?3:2]
      plus.hidden=minus.hidden=!modal.open
      plus.disabled=zoom===4
      minus.disabled=zoom===1
      plates.forEach((plate,j)=>{
        plate.hidden=j!==i
        const img=plate.querySelector('img')
        const caption=plate.querySelector('.legend')
        img.alt=[...caption.children].map(c=>c.textContent).join('. ')
        tabs[j].setAttribute('aria-label',labels[8]+' '+(j+1)+' · '+caption.firstElementChild.textContent)
        tabs[j].setAttribute('aria-pressed',String(i===j))
        if(j!==i)return
        const frame=plate.firstElementChild
        frame.tabIndex=zoom>1?0:-1
        frame.classList.toggle('zoomed',zoom>1)
        frame.style.setProperty('--zoom',zoom)
        if(zoom===1)frame.scrollTo(0,0)
      })
    }
    galleries.push(render)
  }
  language()
  new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
