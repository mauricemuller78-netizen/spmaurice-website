(() => {
  const page = document.querySelector('.article-shell')
  const entries = [...page.querySelectorAll('[data-de][data-es]')].map(el => ({
    el, en: el.tagName === 'IMG' ? el.alt : el.textContent
  }))
  const cover = page.querySelector('.article-cover img')
  const coverText = {en:cover.alt, de:'Sergio Ramos hebt 2018 in Kyjiw den Pokal in die Höhe', es:'Sergio Ramos levanta la copa en Kiev en 2018'}
  const labels = {
    en:['Previous image','Next image','Show image','Kyiv, 26 May 2018','Team Analysis','Champions League Series'],
    de:['Vorheriges Bild','Nächstes Bild','Bild anzeigen','Kyjiw, 26. Mai 2018','Teamanalyse','Champions-League-Serie'],
    es:['Imagen anterior','Imagen siguiente','Mostrar imagen','Kiev, 26 de mayo de 2018','Análisis de equipo','Serie de la Champions']
  }
  function update(){
    const lang=document.documentElement.lang
    const [prev,next,show,date,category,series]=labels[lang]||labels.en
    for(const {el,en} of entries){
      const value=el.dataset[lang]||en
      if(el.tagName==='IMG')el.alt=value
      else el.textContent=value
    }
    cover.alt=coverText[lang]||coverText.en
    page.querySelector('.eyebrow').lastChild.nodeValue=' · '+category
    page.querySelector('.prose small').firstChild.nodeValue=date+' · '
    document.title=page.querySelector('h1').textContent+' — '+series+' | SPMaurice'
    document.querySelector('meta[name=description]').content=page.querySelector('.page-copy').textContent
    const headings=page.querySelectorAll('h2')
    page.querySelectorAll('[data-slideshow]').forEach((gallery,i)=>{
      gallery.setAttribute('aria-label',headings[i].textContent)
      gallery.querySelector('.prev').setAttribute('aria-label',prev)
      gallery.querySelector('.next').setAttribute('aria-label',next)
      gallery.querySelectorAll('.dot').forEach((el,j)=>el.setAttribute('aria-label',show+' '+(j+1)))
    })
  }
  update()
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
