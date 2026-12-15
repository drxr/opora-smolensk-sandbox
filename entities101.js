/* 10.1.1 — canonical person/company records and related-object view. */
const ent101E=adm10E;
const ent101URL=id=>adm10Link('directory','&amp;id='+encodeURIComponent(id));
const ent101Related=(p,records=dir86Data)=>records.filter(x=>x.id!==p.id&&((p.related||[]).includes(x.id)||(x.related||[]).includes(p.id)));
const ent101Status=p=>p.status?.startsWith('demo-')?'Учебный пример':p.catalogSeed?(p.type==='people'?'Участник по предоставленному списку':'Компания из списка участников'):p.communityVerified===true?'Принадлежность подтверждена':'Принадлежность не подтверждена';
function ent101CompanyMedia(p){
 const e=ent101E;
 return '<div class="ent101-company-media" data-company-media="'+e(p.id)+'"><span>'+e(p.monogram||p.name.slice(0,2))+'</span>'+(p.logo?'<img loading="lazy" decoding="async" alt="Логотип '+e(p.name)+'" src="'+e(p.logo)+'" onerror="this.hidden=true">':'')+'</div>';
}
function ent101Setup(){
 // Migrate existing logo assets from the existing approved profile markup once.
 for(const p of dir86Data.filter(x=>x.type==='companies')){
  const page=pages[p.id];if(!page)continue;
  const d=new DOMParser().parseFromString(page.main,'text/html');
  const logo=d.querySelector('.dir-profile-top .company-logo');
  if(logo){if(!p.logo)p.logo=logo.querySelector('img')?.getAttribute('src')||'';if(!p.monogram)p.monogram=(logo.querySelector('span')?.textContent||logo.textContent||p.name.slice(0,2)).trim();}
 }
 const st=document.createElement('style');st.textContent='.ent101-company-media{position:relative;display:grid;place-items:center;overflow:hidden;background:#fff;color:#17477d;border:1px solid #dfe6ef;border-radius:12px;width:100%;aspect-ratio:4/3;font-weight:750}.ent101-company-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:12px;background:#fff}.ent101-company-media img[hidden]{display:none!important}.adm10-person .ent101-company-media{width:44px;height:44px;flex-shrink:0;aspect-ratio:1}.adm10-person .ent101-company-media img{padding:4px}.ent101-head{--entity-media-size:160px;display:grid;grid-template-columns:var(--entity-media-size) minmax(0,1fr);gap:20px;align-items:start}.adm10 .ent101-head>.person-media,.adm10 .ent101-head>.ent101-company-media{width:var(--entity-media-size);height:var(--entity-media-size);aspect-ratio:1;box-sizing:border-box;min-width:0;padding:6px;border-radius:12px}.adm10 .ent101-head>.person-media>img{width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;object-position:center;box-sizing:border-box}.ent101-head h2{margin-bottom:8px}.ent101-head p{margin:8px 0}.ent101-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0 18px}.ent101-tabs button.active{background:#e8f0fc;color:#17477d;border-color:#abc1df}.ent101-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 20px}.ent101-field{border-bottom:1px solid #dfe6ef;padding:12px 0;overflow-wrap:anywhere}.ent101-field small{display:block;margin-bottom:4px}.ent101-chip{display:inline-block;border:1px solid #dfe6ef;border-radius:99px;padding:4px 10px;margin:3px 4px 3px 0;font-size:12px}.ent101-related{display:flex;align-items:center;gap:12px}.ent101-related .person-media,.ent101-related .ent101-company-media{width:48px;height:48px;padding:2px;flex-shrink:0}.ent101-related .person-media-fallback svg{width:24px;height:24px}.ent101-related .ent101-company-media img{padding:4px}@media(max-width:600px){.ent101-head{--entity-media-size:96px;gap:12px}.ent101-fields{grid-template-columns:1fr}}';document.head.append(st);
}
function ent101Media(p){return p.type==='people'?profile953Media(p):ent101CompanyMedia(p)}
function ent101Render(el,p){
 const e=ent101E,rel=ent101Related(p);
 const requests=acl102Requests().filter(x=>x.requesterId===p.id||x.companyId===p.id||x.targetId===p.id||(x.candidates||[]).some(c=>c.profileId===p.id));
 const articles=news92.filter(x=>acl102Allowed('media','read',{direction:'Бизнес-медиа',owner:x.owner})&&(x.links||[]).includes(p.id));
 const events=typeof e110Rows==='function'?e110Rows().filter(x=>x.profile===p.id||e110Regs(x).some(r=>r.personId===p.id)||e110Gallery(x).some(g=>g.links.includes(p.id))):ev91Data.filter(x=>acl102Allowed('events','read',{direction:'Мероприятия',committee:x.committee,owner:x.org})&&x.profile===p.id);
 const tasks=acl102Tasks().filter(t=>t.entityId===p.id||requests.some(r=>r.id===t.request));
 const field=(k,v)=>'<div class="ent101-field"><small>'+e(k)+'</small><div>'+e(v||'Не указано')+'</div></div>';
 const record=(name,meta,url)=>'<div class="adm10-row"><div><strong>'+e(name)+'</strong><small>'+e(meta)+'</small></div>'+adm10Btn(url,'Открыть')+'</div>';
 const empty=()=>adm10Note('Связанных записей в текущей базе нет. Это не означает отсутствия взаимодействий в действительности.');
 const body={
 projects:()=>p111ProfileHTML(p),
 concierge:()=>c109ProfileHTML(p),
 mentoring:()=>n108ProfileHTML(p),
 membership:()=>m105ProfileHTML(p),
 committees:()=>c106ProfileHTML(p),
 overview:()=>'<div class="ent101-fields">'+field('ID',p.id)+field('Тип',p.type==='people'?'Человек':'Компания')+field('Отрасль',p.cat)+field('Подкатегория',p.sub)+field('Роли',(p.roles||[]).join(' · '))+field('Статус',ent101Status(p))+field('Согласие на публикацию',p.approved===true?'Зафиксировано':'Не подтверждено')+field('Сайт',p.website)+field('Видимость в песочнице',({draft:'Черновик',visible:'Видим',hidden:'Скрыт'}[p.sandboxVisibility]||'Исходная витрина'))+'</div><h3 style="margin-top:20px">Компетенции</h3>'+((p.tags||[]).length?p.tags.map(t=>'<span class="ent101-chip">'+e(t)+'</span>').join(''):adm10Note('Не указаны'))+['bio','history','products','offer','need'].filter(k=>p[k]).map(k=>'<div class="ent101-field"><small>'+({bio:'Биография',history:'История',products:'Продукты и услуги',offer:'Чем полезен',need:'Кого ищет'}[k])+'</small><p>'+e(p[k])+'</p></div>').join(''),
 relations:()=>rel.length?rel.map(x=>'<div class="adm10-row"><div class="ent101-related">'+ent101Media(x)+'<div><strong>'+e(x.name)+'</strong><small>'+e(x.type==='people'?'Человек':'Компания')+'</small></div></div>'+adm10Btn(ent101URL(x.id).replace('&amp;','&'),'Карточка')+'</div>').join(''):empty(),
 requests:()=>(acl102Allowed('requests','create')?adm10Btn(req104URL()+'&new=1&'+(p.type==='people'?'person':'company')+'='+encodeURIComponent(p.id),'Создать обращение'):'')+(requests.length?requests.map(x=>record(x.title,adm10Dir(x)+' · '+req104Status(x),req104URL(x.id))).join(''):empty()),
 events:()=>typeof e110ProfileHTML==='function'?e110ProfileHTML(p):events.length?events.map(x=>record(x.title,(x.demo?'Учебный пример · ':'')+x.date,ev91URL(x))).join(''):empty(),
 media:()=>articles.length?articles.map(x=>record(x.title,x.state,news92Link(x))).join(''):empty(),
 tasks:()=>(acl102Allowed('tasks','create')?adm10Btn(task103URL()+'&new=1&link='+encodeURIComponent('entity:'+p.id),'Создать задачу'):'')+(tasks.length?tasks.map(x=>record(x.title,x.status,task103URL(x.id))).join(''):empty())
 };
 const tabs=[['overview','Профиль'],['relations','Связи · '+rel.length],['requests','Обращения · '+requests.length],['events','Мероприятия · '+events.length],['media','Публикации · '+articles.length],['tasks','Задачи · '+tasks.length]];if(typeof m105ProfileHTML==='function'&&acl102Allowed('membership'))tabs.push(['membership','Членство']);if(p.type==='people'&&typeof c106ProfileHTML==='function'&&acl102Allowed('committees'))tabs.push(['committees','Комитеты']);if(p.type==='people'&&typeof n108ProfileHTML==='function'&&acl102Allowed('mentoring'))tabs.push(['mentoring','Наставничество']);if(typeof c109ProfileHTML==='function'&&acl102Allowed('concierge'))tabs.push(['concierge','Деловые связи']);if(typeof p111ProfileHTML==='function'&&acl102Allowed('projects'))tabs.push(['projects','Проекты']);
 el.innerHTML=adm10Btn(adm10Link('directory'),'К справочнику')+'<section class="adm10-panel" style="margin-top:16px"><div class="ent101-head">'+ent101Media(p)+'<div><small>'+e(p.type==='people'?'Человек':'Компания')+' · '+e(p.id)+'</small><h2>'+e(p.name)+'</h2><p>'+e(p.desc)+'</p><p class="adm10-muted">'+e(ent101Status(p))+'</p>'+adm10Btn(p.id+'.html','Публичный профиль')+'</div></div><div class="ent101-tabs">'+tabs.map(([id,n])=>'<button class="adm10-btn" data-ent-tab="'+id+'" type="button">'+e(n)+'</button>').join('')+'</div><div id="ent101-body"></div></section>'+adm10Note('Единый источник данных — справочник. Учебные изменения доступны через кнопку «Редактировать» и действуют до перезагрузки.');
 const show=id=>{if(!body[id])id='overview';el.querySelector('#ent101-body').innerHTML=body[id]();el.querySelectorAll('[data-ent-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.entTab===id);x.setAttribute('aria-pressed',String(x.dataset.entTab===id))})};
 el.querySelectorAll('[data-ent-tab]').forEach(x=>x.onclick=()=>show(x.dataset.entTab));show('overview');
}
