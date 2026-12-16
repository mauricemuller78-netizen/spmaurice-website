// Run node tools/services.mjs after editing services.json. Language order EN, DE, ES.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const catalog = JSON.parse(readFileSync('tools/services.json','utf8'));
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const t = ([en,de,es]) => `<span data-de="${escape(de)}" data-es="${escape(es)}">${escape(en)}</span>`;
const home = readFileSync('index.html', 'utf8').replaceAll('\r\n','\n');
const title = t(['Services','Leistungen','Servicios']);
const note = t(['Indicative starting prices and timelines. I confirm scope, fee and delivery date in a personal quote. An enquiry carries no commitment.','Vorläufige Einstiegspreise und Fristen. Umfang, Preis und Liefertermin bestätige ich im persönlichen Angebot. Deine Anfrage ist unverbindlich.','Precios iniciales y plazos orientativos. Confirmo alcance, precio y fecha en una propuesta personal. Consultar no implica compromiso.']);
const terms = item => {
  const price = item.eur ? t(['From €'+item.eur,'Ab '+item.eur+' €','Desde '+item.eur+' €']) : t(['On request','Auf Anfrage','A consultar']);
  const time = item.days ? t([' days',' Tage',' días']) : t(['By agreement','Nach Absprache','A convenir']);
  return price+' · '+item.days+time;
};
const path = item => '/services/'+item.id.replaceAll('_','-')+'/';
const rows = catalog.map((item,i)=>`<a class="offer-line" href="${path(item)}">
  <small>0${i+1}</small><strong>${t(item.title)}</strong><span>${item.available?terms(item):t(['Unavailable','Nicht verfügbar','No disponible'])}</span><b aria-hidden="true">↗</b>
</a>`).join('\n');
const list = `<div class="offer-list">${rows}</div><p class="terms">${note}</p>`;
const header = home.slice(0,home.indexOf('<main>')).replace('class="active" href="/"','href="/"').replace('href="/services/"','class="active" href="/services/"');
const footer = home.slice(home.indexOf('<footer'));
function page(route,heading,summary,body) {
  const dir = '.'+route;
  mkdirSync(dir,{recursive:true});
  const head = header.replace(/<title>.*?<\/title>/,'<title>'+escape(heading[0])+' — SPMaurice</title>')
    .replace(/<meta name="description".*?>/,'<meta name="description" content="'+escape(summary[0])+'">');
  writeFileSync(dir+'index.html', head+`<main class="shell service-page">
    <a class="eyebrow" href="/services/">SPMaurice / ${title}</a>
    <h1>${t(heading)}</h1>
    <p class="lead">${t(summary)}</p>
    ${body}
  </main>\n`+footer);
}
page('/services/',['Services','Leistungen','Servicios'],['I analyse players, teams and opponents for coaches, scouts and clubs. Choose a report to see what I need to get started.','Ich analysiere Spieler, Teams und Gegner für Trainer, Scouts und Vereine. Wähle einen Bericht und erfahre, was ich zum Start brauche.','Analizo jugadores, equipos y rivales para entrenadores, scouts y clubes. Elige un informe para ver qué necesito para empezar.'],list);
for (const item of catalog) {
  page(path(item), item.title, item.description,`<div class="brief">
    <h2>${t(['What to include','Angaben zur Anfrage','Qué incluir'])}</h2><p>${t(item.brief)}</p>
    <strong>${terms(item)}</strong><p class="terms">${note}</p>
    ${item.available ? `<a class="button primary" href="/contact/?service=${item.id}">${t(['Discuss this project','Projekt anfragen','Consultar proyecto'])} ↗</a>` : t(['Currently unavailable','Aktuell nicht verfügbar','No disponible'])}
    <a class="text-link" href="/services/">← ${title}</a>
  </div>`);
}
writeFileSync('index.html',home.replace(/<!--catalog-->[\s\S]*?<!--end-catalog-->/,'<!--catalog-->\n'+list+'\n<!--end-catalog-->'));

const contact = readFileSync('contact/index.html','utf8').replaceAll('\r\n','\n');
const options = catalog.filter(x => x.available).map(({id,title}) => ({id,title}));
writeFileSync('contact/index.html',contact.replace(/<form (?:data-services="[^"]*" )?class="contact-form"/,'<form data-services="'+escape(JSON.stringify(options))+'" class="contact-form"'));

await import('./metadata.mjs');
