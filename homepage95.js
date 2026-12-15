/* 9.5 — homepage composed from shared platform data. */
const home95Settings={
 order:['hero','scenarios','people','companies','events','news','metrics','join'],
 hidden:[],heroPhoto:'',heroPhotoMobile:'',heroDescription:'',titles:{scenarios:'Чем можем быть полезны?',people:'Люди сообщества',companies:'Компании сообщества',events:'Ближайшие мероприятия',news:'Жизнь сообщества',metrics:'Вместе можем больше.'},
 profileCount:3,rotationDays:7,newDays:30,pinnedPeople:[],pinnedCompanies:[],eventCount:4,pinnedEvents:[],newsCount:4,pinnedNews:'',metricIds:[],
 scenarios:[
 ['Найти клиентов и партнеров','Деловой консьерж','requests.html','connections'],
 ['Защитить свой бизнес','Защита прав и интересов','support.html','protection'],
 ['Получить опыт и знания','Наставничество','mentoring.html','mentoring'],
 ['Расширить деловое окружение','Люди и компании','people.html','community'],
 ['Влиять на развитие отрасли','Комитеты','committees.html','committees'],
 ['Рассказать о своем бизнесе','Бизнес-медиа','stories.html','promotion'],
 ['Посетить деловую встречу','Мероприятия','events.html','events'],
 ['Стать частью сообщества','Членство','membership.html','membership']]
};
const home95E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const home95CTA=()=>'<div class="action-row"><a class="btn" href="join.html?mode=intro">Хочу познакомиться <span aria-hidden="true">→</span></a><a class="btn ghost" href="join.html?mode=membership">Вступить в Опору <span aria-hidden="true">→</span></a></div>';
const home95Section=(key,url,label,body)=>'<section class="inner-section home95" id="home95-'+key+'"><div class="wrap"><div class="section-top"><h2>'+home95E(home95Settings.titles[key])+'</h2>'+(url?'<a class="textlink" href="'+url+'">'+home95E(label)+' →</a>':'')+'</div>'+body+'</div></section>';
function home95PickProfiles(rows,type,settings=home95Settings,now=Date.now()){
 const eligible=rows.filter(x=>x.type===type&&!/^(demo-|example$)/.test(x.status||'')&&!x.demo&&x.verified===true&&x.approved===true&&x.published===true&&x.communityVerified===true&&x.name&&x.desc&&x.cat);
 const pins=type==='people'?settings.pinnedPeople:settings.pinnedCompanies,limit=settings.profileCount,chosen=[];
 const slot=Math.floor(now/(Math.max(1,settings.rotationDays)*86400000));
 const age=x=>{const t=Date.parse(x.joinedAt||'');return Number.isFinite(t)&&now>=t&&now-t<=settings.newDays*86400000};
 const rank=x=>{let h=2166136261;for(const c of x.id+'-'+slot)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 for(const id of pins){const x=eligible.find(r=>r.id===id);if(x&&!chosen.includes(x)&&chosen.length<limit)chosen.push(x)}
 let rest=eligible.filter(x=>!chosen.includes(x)).sort((a,b)=>Number(age(b))-Number(age(a))||rank(a)-rank(b));
 while(rest.length&&chosen.length<limit){const i=rest.findIndex(x=>!chosen.some(y=>y.cat===x.cat));chosen.push(rest.splice(i<0?0:i,1)[0])}
 return chosen;
}
// Demonstration-only fallback: existing visible directory profiles, never pretend membership is verified.
const home95PreviewIds={people:['person-gavryukova','person-razuvanov','person-mareev'],companies:['company-smart','company-unicom','company-mb-keramika']};
function home95PreviewProfiles(rows,type,settings=home95Settings){
 return (home95PreviewIds[type]||[]).map(id=>rows.find(x=>x.id===id&&x.type===type)).filter(Boolean).slice(0,Math.min(3,settings.profileCount));
}
function home95PickEvents(rows,settings=home95Settings,today=ev91Local(new Date())){
 return rows.filter(x=>!x.demo&&!String(x.id).startsWith('demo-')&&!x.archive&&x.state==='Опубликовано'&&x.date>=today).sort((a,b)=>Number(settings.pinnedEvents.includes(b.id))-Number(settings.pinnedEvents.includes(a.id))||a.date.localeCompare(b.date)).slice(0,settings.eventCount);
}
let home95OriginalMain=null;
function home95Setup(){
 if(home95OriginalMain===null)home95OriginalMain=pages.index.main;
 const d=new DOMParser().parseFromString(home95OriginalMain,'text/html'),about=new DOMParser().parseFromString(pages.about.main,'text/html');
 const hero=d.querySelector('.home6-hero');if(!hero)throw new Error('Home hero missing');
 const actions=hero.querySelector('.action-row');actions.outerHTML=home95CTA();if(home95Settings.heroPhoto)hero.querySelector('img').setAttribute('src',home95Settings.heroPhoto);if(home95Settings.heroPhotoMobile){const img=hero.querySelector('img');const pic=d.createElement('picture'),src=d.createElement('source');src.media='(max-width:760px)';src.srcset=home95Settings.heroPhotoMobile;img.before(pic);pic.append(src,img);}if(home95Settings.heroDescription)hero.querySelector('.home6-copy p').textContent=home95Settings.heroDescription;
 const search='<form class="searchline home95-search" id="home95-search"><label class="sr-only" for="home95-query">Поиск по платформе</label><input id="home95-query" type="search" placeholder="Найти компанию, человека или возможность"><button class="btn" type="submit">Найти →</button></form>';
 const icons=new Map([...d.querySelectorAll('svg[data-icon]'),...about.querySelectorAll('svg[data-icon]')].map(x=>[x.dataset.icon,x.outerHTML]));
 const blocks={
 hero:'<div class="wrap home6">'+hero.outerHTML+search+'</div>',
 scenarios:home95Section('scenarios','','','<div class="quick-grid home95-quick">'+home95Settings.scenarios.map(x=>'<a class="quick-card" href="'+x[2]+'"><span class="quick-icon" aria-hidden="true">'+(icons.get(x[3])||'')+'</span><div><h3>'+home95E(x[0])+'</h3><p>'+home95E(x[1])+'</p></div><span class="quick-arrow" aria-hidden="true">→</span></a>').join('')+'</div>'),
 people:home95Section('people','people.html?view=people','Все люди','<div id="home95-people-list"></div>'),
 companies:home95Section('companies','people.html?view=companies','Все компании','<div id="home95-company-list"></div>'),
 events:home95Section('events','events.html','Вся афиша','<div id="home95-event-list"></div>'),
 news:home95Section('news','stories.html','Все публикации','<div id="home95-news-list"></div>'),
 metrics:home95Section('metrics','about.html','Результаты нашей работы','<div id="home95-metric-list"></div>'),
 join:'<div class="wrap narr-cta-wrap home95-join"><div class="narr-cta"><div><div class="narr-kicker">ОПОРА РОССИИ · СМОЛЕНСК</div><h2>У каждого бизнеса есть следующий шаг.</h2><p>Давайте сделаем его вместе. Новые знакомства, обмен опытом, поддержка и совместные проекты.</p></div>'+home95CTA()+'</div></div>'
 };
 pages.index.main=home95Settings.order.filter(k=>!home95Settings.hidden.includes(k)&&blocks[k]).map(k=>blocks[k]).join('');
 if(document.getElementById('home95-style'))return;
 const st=document.createElement('style');st.id='home95-style';st.textContent='.home95-search{margin:24px 0 0}.home95-quick{grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch}.home95-quick .quick-card{min-height:145px;padding:16px;flex-direction:column;align-items:flex-start;gap:8px;position:relative}.home95-quick .quick-card>div{flex:1;padding-right:14px}.home95-quick .quick-card h3{font-size:clamp(16px,1.5vw,20px)}.home95-quick .quick-arrow{align-self:flex-end}.home95-profile-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}.home95-profile{display:flex;flex-direction:column;gap:9px;min-width:0}.home95-profile h3{font-size:19px;line-height:1.2;overflow-wrap:anywhere}.home95-profile img,.home95-avatar{width:100%;aspect-ratio:3/4;object-fit:cover;background:#edf2f8;border-radius:16px}.home95-profile.company-profile img,.home95-profile.company-profile .home95-avatar{aspect-ratio:4/3;object-fit:contain;padding:12px}.home95-avatar[hidden]{display:none!important}.home95-avatar{display:grid;place-items:center;color:#17477d;font-size:28px;font-weight:700}.home95-profile p{color:var(--muted);font-size:13px}.home95-event{display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:18px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}.home95-date{background:#edf3fb;border-radius:16px;padding:12px 8px;text-align:center;color:#17477d;display:grid;gap:3px}.home95-date b{font-size:28px;line-height:1}.home95-date span{font-size:12px;text-transform:uppercase}.home95-event h3{font-size:clamp(19px,2vw,27px);line-height:1.2}.home95-event p{font-size:13px;color:var(--muted)}.home95-news-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.home95-news-feature{margin-bottom:20px}.home95-news-feature .news92-card{display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:22px}.home95-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}.home95-metrics strong{color:var(--blue);font-size:clamp(30px,5vw,64px);line-height:1}.home95-metrics p{margin:8px 0}.home95-join .action-row{flex-wrap:wrap}.home95-join .narr-cta h2{color:#fff}.home95-join .narr-cta .btn:not(.ghost){background:#fff;color:#17477d;border:1px solid #fff;box-shadow:none}.home95-join .narr-cta .btn:not(.ghost):hover{background:#e3edf8;color:#17477d;border-color:#e3edf8;box-shadow:none}.home95-join .narr-cta .btn.ghost{background:transparent;color:#fff;border:1px solid #a9c5e1;box-shadow:none}.home95-join .narr-cta .btn.ghost:hover{background:#25588e;color:#fff;border-color:#fff;box-shadow:none}.home95-join .narr-cta .btn:focus-visible{outline:2px solid #fff;outline-offset:4px}@media(max-width:900px){.home95-news-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.home95-profile-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}@media(min-width:721px){.home95-profile-grid.home95-three{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:720px){.home95-quick{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.home95-quick .quick-card{min-height:148px;padding:13px}.home95-profile-grid{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 12px)/2);grid-template-columns:none;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.home95-profile{scroll-snap-align:start}.home95-news-feature .news92-card{grid-template-columns:1fr}.home95-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.home95-event{grid-template-columns:60px minmax(0,1fr) auto;gap:12px}.home95-date b{font-size:24px}.home95-news-grid .news92-card{padding:10px}.home95-news-grid .news92-card h3{font-size:17px}.home95-search{margin-top:16px}}';document.head.append(st);
}
function home95Init(){
 const f=document.querySelector('#home95-search');if(f)f.onsubmit=e=>{e.preventDefault();go('search.html?q='+encodeURIComponent(document.querySelector('#home95-query').value.trim()))};
 const E=home95E;
 for(const [type,id,empty] of [['people','home95-people-list','Подборка участников появится после согласования и подтверждения профилей.'],['companies','home95-company-list','Подборка компаний появится после подтверждения их принадлежности к сообществу.']]){
  const el=document.querySelector('#'+id);if(!el)continue;const visible=dir86Data.filter(p=>typeof ent103Visible!=='function'||ent103Visible(p));const approved=home95PickProfiles(visible,type),preview=!approved.length,rows=preview?home95PreviewProfiles(visible,type):approved;
  el.innerHTML=rows.length?'<div class="home95-profile-grid'+(rows.length===3?' home95-three':'')+'"'+(preview?' data-preview-profiles="true"':'')+'>'+rows.map(x=>{const photo=x.photo||x.logo||'';return '<a class="home95-profile '+(type==='companies'?'company-profile':'')+'" href="'+E(x.id)+'.html">'+(type==='people'?profile953Media(x):(photo?'<img loading="lazy" alt="" src="'+E(photo)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="home95-avatar" hidden>'+E(x.name.slice(0,2))+'</div>':'<div class="home95-avatar">'+E(x.name.slice(0,2))+'</div>'))+'<h3>'+E(x.name)+'</h3><p>'+E(x.cat||x.roles?.join(' · ')||'')+'</p></a>'}).join('')+'</div>'+(preview?'<p class="note home95-preview-note">Профили из предоставленного списка участников. Официальное подтверждение статуса уточняется.</p>':''):'<div class="info-panel"><p>'+empty+'</p><a class="btn ghost" href="people.html?view='+type+'">Открыть справочник →</a></div>';
 }
 const events=document.querySelector('#home95-event-list');if(events){const rows=home95PickEvents(ev91Data);events.innerHTML=rows.length?rows.map(x=>{const dt=new Date(x.date+'T12:00:00');return '<a class="home95-event" href="'+E(ev91URL(x))+'"><div class="home95-date"><b>'+dt.getDate()+'</b><span>'+dt.toLocaleDateString('ru-RU',{month:'short'})+'</span></div><div><p>'+E(x.category)+'</p><h3>'+E(x.title)+'</h3><p>'+E([x.price,x.access].filter(Boolean).join(' · '))+'</p></div><span class="textlink">→</span></a>'}).join(''):'<div class="info-panel"><p>Ближайшие даты пока не опубликованы.</p><a class="btn ghost" href="events.html">Открыть афишу →</a></div>'}
 const media=document.querySelector('#home95-news-list');if(media){const rows=news92.filter(r=>news92Public(r)&&!r.demo&&(!r.date||new Date(r.date)<=new Date())).sort(news92Sort);const top=rows.find(r=>r.id===home95Settings.pinnedNews)||rows[0];media.innerHTML=top?'<div class="home95-news-feature">'+news92Card(top)+'</div><div class="home95-news-grid">'+rows.filter(r=>r.id!==top.id).slice(0,home95Settings.newsCount).map(news92Card).join('')+'</div>':'<p>Публикации пока не размещены.</p>'}
 const m=document.querySelector('#home95-metric-list');if(m){const rows=org94Metrics.filter(x=>x.verified&&x.published&&x.period&&x.source&&(!home95Settings.metricIds.length||home95Settings.metricIds.includes(x.id))).slice(0,4);document.querySelector('#home95-metrics').hidden=!rows.length;m.innerHTML='<div class="home95-metrics">'+rows.map(x=>'<article><strong>'+E(x.value)+' '+E(x.unit)+'</strong><p>'+E(x.title)+'</p><p class="note">'+E(x.period)+'</p></article>').join('')+'</div>'}
}
