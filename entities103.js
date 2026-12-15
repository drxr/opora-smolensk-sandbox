/* 10.1.3 — session-only entity management. No personal data, no backend. */
const ent103Log=[];
const ent103Norm=v=>String(v||'').toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
const ent103Dup=(name,type,exclude='',records=dir86Data)=>records.filter(p=>p.type===type&&p.id!==exclude&&ent103Norm(p.name)===ent103Norm(name));
const ent103Visible=p=>p&&(!p.sandboxVisibility||p.sandboxVisibility==='visible');
const ent103Split=v=>[...new Set(String(v||'').split(/[,\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,30);
const ent103Url=v=>{if(!v)return '';try{const u=new URL(v);return u.protocol==='https:'?u.href:null}catch{return null}};
const ent103Hist=(id,action,detail)=>ent103Log.unshift({id,action,detail,at:new Date().toISOString()});
const ent103Link=id=>'admin.html?section=directory&id='+encodeURIComponent(id);
const ent103EditLink=id=>ent103Link(id)+'&edit=1';
const ent103PreviewUrl=id=>'index.html#/'+id+'.html';
let ent103Seq=0;
function ent103SetLinks(p,ids,records=dir86Data){
 const valid=new Set(records.filter(x=>x.id!==p.id&&x.type!==p.type&&ids.includes(x.id)).map(x=>x.id));
 p.related=[...valid];
 for(const x of records.filter(x=>x.id!==p.id)){
  const old=x.related||[];const next=old.filter(id=>id!==p.id);if(valid.has(x.id))next.push(p.id);
  if(next.length!==old.length||next.some((id,i)=>id!==old[i]))x.related=[...new Set(next)];
 }
}
function ent103Merge(target,source,records=dir86Data){
 if(!target||!source||target===source||target.type!==source.type||!target.sessionNew||!source.sessionNew||target.sandboxVisibility==='visible'||source.sandboxVisibility==='visible')return false;
 const ids=[...new Set([...ent101Related(target,records),...ent101Related(source,records)].map(x=>x.id))];
 target.tags=[...new Set([...(target.tags||[]),...(source.tags||[])])];
 for(const k of ['desc','cat','sub','aliases','website','photo','logo'])if(!target[k]&&source[k])target[k]=source[k];
 for(const x of records)if(x.related)x.related=[...new Set(x.related.map(id=>id===source.id?target.id:id).filter(id=>id!==x.id))];
 ent103SetLinks(target,ids,records);records.splice(records.indexOf(source),1);return true;
}
function ent103Setup(){
 const st=document.createElement('style');st.textContent='.ent103-actions{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.ent103-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.ent103-form label{display:grid;gap:6px;min-width:0;font-size:13px;font-weight:650}.ent103-form input,.ent103-form select,.ent103-form textarea{width:100%;min-width:0;box-sizing:border-box}.ent103-form textarea{font:inherit;font-size:13px;min-height:100px;border:1px solid #dfe6ef;border-radius:8px;padding:10px;resize:vertical}.ent103-wide{grid-column:1/-1}.ent103-check{display:flex!important;align-items:center;gap:8px!important;font-weight:500!important}.ent103-check input{width:auto;min-width:0;flex:none}.ent103-links{max-height:230px;overflow:auto;padding:12px;border:1px solid #dfe6ef;border-radius:8px;display:grid;gap:8px}.ent103-preview{width:128px;height:128px;object-fit:contain;background:#f2f6fb;border-radius:12px}.ent103-alert{color:#8f301f;font-size:13px}.ent103-history{font-size:13px}.ent103-company-public{width:100%;height:100px;aspect-ratio:auto;border:0}.dir-profile-top>.ent103-company-public{height:130px}@media(max-width:680px){.ent103-form{grid-template-columns:1fr}}';document.head.append(st);
}
function ent103RecordPage(p){
 const e=adm10E,sec=(title,body)=>'<section class="inner-section dir86"><div class="wrap"><div class="section-top"><h2>'+e(title)+'</h2></div>'+body+'</div></section>';
 const media=p.type==='people'?profile953Media(p):ent101CompanyMedia(p);
 const links=ent101Related(p).filter(ent103Visible).map(x=>x.type==='people'?profile953Card(x):ent103CompanyCard(x)).join('');
 return '<div class="wrap pagehead functional"><div class="crumb"><a href="index.html">Главная</a> / <a href="people.html?view='+p.type+'">Люди и компании</a></div><h1>'+e(p.name)+'</h1><p class="intro">'+(p.type==='people'?'Профиль предпринимателя':'Профиль компании')+'</p></div>'+sec('Профиль','<div class="dir-profile-top">'+media+'<div><p class="dir-status">'+e(p.catalogSeed?ent101Status(p):'Учебный профиль · не подтверждено')+'</p><p>'+e(p.desc)+'</p><p>'+e([p.cat,p.sub].filter(Boolean).join(' · '))+'</p><div class="dir-tags">'+p.tags.map(x=>'<span>'+e(x)+'</span>').join('')+'</div>'+(p.catalogSeed&&ent103Url(p.website)?'<p><a class="textlink" target="_blank" rel="noopener noreferrer" href="'+e(ent103Url(p.website))+'">Сайт компании ↗</a></p>':'')+(p.catalogSeed&&p.sourceNote?'<p class="note">'+e(p.sourceNote)+'</p>':'')+'</div></div>')+(links?sec(p.catalogSeed?(p.type==='people'?'Связанные компании':'Люди компании'):'Связанные профили','<div class="company-grid dir-grid">'+links+'</div>'):'')+(p.catalogSeed?sec('Деловое знакомство','<div class="info-panel"><p>Укажите цель знакомства. Контакт согласовывается с обеими сторонами.</p><a class="btn" href="requests.html?scenario=intro&amp;target='+e(p.id)+'">Запросить знакомство →</a></div>')+'<section class="inner-section news92" id="news92-related" hidden><div class="wrap"><div class="section-top"><h2>Связанные публикации</h2></div><div id="news92-related-list"></div></div></section>':'');
}
function ent103CompanyCard(p){
 const e=adm10E;return '<article class="company dir-card" data-dir-id="'+e(p.id)+'">'+ent101CompanyMedia(p).replace('ent101-company-media"','ent101-company-media ent103-company-public"')+'<div><h3>'+e(p.name)+'</h3><p class="dir-status">'+e(ent101Status(p))+'</p></div><a class="textlink" href="'+e(p.id)+'.html">О компании →</a></article>';
}
function ent103RefreshSearch(){
 const ids=new Set(dir86Data.map(p=>p.id+'.html'));
 for(let i=searchIndex.length-1;i>=0;i--)if(ids.has(searchIndex[i].url)||searchIndex[i].ent103)searchIndex.splice(i,1);
 for(const p of dir86Data.filter(ent103Visible))searchIndex.push({url:p.id+'.html',title:p.name,desc:p.desc||'',keywords:[p.cat,p.sub,p.aliases,...(p.tags||[])].filter(Boolean).join(' '),content:[p.desc,p.name].filter(Boolean).join(' '),ent103:true});
}
function ent103BeforePage(key){
 const main=document.querySelector('main'),p=profile953Find(key);
 if(!ent103Log.length&&!p?.catalogSeed)return;
 if(p&&!ent103Visible(p)){main.innerHTML='<div class="wrap pagehead"><h1>Профиль недоступен</h1><a href="people.html">К справочнику →</a></div>';return;}
 if(p?.sessionNew||p?.catalogSeed){main.innerHTML=ent103RecordPage(p);document.title=p.name+' — ОПОРА РОССИИ';return;}
 if(key==='people'){
  const grid=main.querySelector('#dir-grid');if(grid)grid.innerHTML=dir86Data.map(x=>x.type==='people'?profile953Card(x):ent103CompanyCard(x)).join('');
  const tag=main.querySelector('#dir-tag');if(tag)tag.replaceChildren(new Option('Все компетенции',''),...[...new Set(dir86Data.filter(ent103Visible).flatMap(x=>x.tags||[]))].sort().map(x=>new Option(x,x)));
 }
 if(key==='team'){const grid=main.querySelector('.leadership-grid');if(grid)grid.innerHTML=dir86Data.filter(x=>x.leadership&&ent103Visible(x)).map(profile953Card).join('')}
 if(key!=='people'&&key!=='team'){
  for(const node of main.querySelectorAll('article[data-dir-id]')){const x=profile953Find(node.dataset.dirId);if(!x||!ent103Visible(x)){node.remove();continue}node.outerHTML=x.type==='people'?profile953Card(x):ent103CompanyCard(x)}
  for(const node of main.querySelectorAll('article[data-mentor]')){const x=profile953Find(node.dataset.mentor);if(!x||!ent103Visible(x)){node.hidden=true;continue}if(node.firstElementChild)node.firstElementChild.outerHTML=profile953Media(x);const name=node.querySelector('h3');if(name)name.textContent=x.name;}
 }
 if(p&&p.sessionEdited){
  const h=main.querySelector('h1');if(h)h.textContent=p.name;document.title=p.name+' — ОПОРА РОССИИ';
  const top=main.querySelector('.dir-profile-top');if(top){top.innerHTML=(p.type==='people'?profile953Media(p):ent101CompanyMedia(p).replace('ent101-company-media"','ent101-company-media ent103-company-public"'))+'<div><p class="dir-status">'+adm10E(ent101Status(p))+' · учебное изменение</p><p>'+adm10E(p.desc)+'</p><p>'+adm10E([p.cat,p.sub].filter(Boolean).join(' · '))+'</p><div class="dir-tags">'+p.tags.map(t=>'<span>'+adm10E(t)+'</span>').join('')+'</div></div>'}
  const linkSection=[...main.querySelectorAll('section')].find(x=>['Связанные компании','Люди компании','Связанные профили'].includes(x.querySelector('h2')?.textContent));
  const links=ent101Related(p).filter(ent103Visible);
  const html='<div class="company-grid dir-grid">'+links.map(x=>x.type==='people'?profile953Card(x):ent103CompanyCard(x)).join('')+'</div>';
  if(linkSection){const grid=linkSection.querySelector('.company-grid');if(grid)grid.outerHTML=html;linkSection.hidden=!links.length;}else if(links.length){const sec=document.createElement('section');sec.className='inner-section dir86';sec.innerHTML='<div class="wrap"><h2>Связанные профили</h2>'+html+'</div>';main.append(sec);}
 }
}
function ent103Register(p){
 const base=pages[p.type==='people'?'person-demo-basic':'company-demo'];
 pages[p.id]={...base,title:p.name+' — ОПОРА РОССИИ',main:ent103RecordPage(p)};
}
function ent103Editor(el,p=null){
 const e=adm10E,isNew=!p,kind=p?.type||'people',values=p||{name:'',desc:'',cat:'',sub:'',tags:[],aliases:'',website:'',sandboxVisibility:'draft'};
 const input=(key,label,value,opts='')=>'<label>'+label+'<input name="'+key+'" value="'+e(value||'')+'" '+opts+'></label>';
 const form='<form id="ent103-edit" class="ent103-form"><label>Тип профиля<select name="type" '+(p?'disabled':'')+'><option value="people" '+(kind==='people'?'selected':'')+'>Человек</option><option value="companies" '+(kind==='companies'?'selected':'')+'>Компания</option></select></label>'+input('name','ФИО / название',values.name,'required maxlength="120"')+'<label>Отрасль<select name="cat"><option value="">Не указана</option>'+adm10Opt(Object.keys(dir86Cats),values.cat)+'</select></label><label>Подкатегория<select name="sub"></select></label><label class="ent103-wide">Описание<textarea name="desc" maxlength="1600">'+e(values.desc)+'</textarea></label>'+input('tags','Компетенции (через запятую)',(values.tags||[]).join(', '),'maxlength="500"')+input('aliases','Дополнительные поисковые названия',values.aliases,'maxlength="200"')+input('website','Сайт (HTTPS)',values.website,'type="url"')+'<label>Публичность в песочнице<select name="visibility">'+adm10Opt(['draft','visible','hidden'],values.sandboxVisibility||'visible').replace('>draft<','>Черновик<').replace('>visible<','>Видим в учебной витрине<').replace('>hidden<','>Скрыт<')+'</select></label><label class="ent103-wide">Фото / логотип — HTTPS-адрес публичного изображения<input name="media" type="url" placeholder="https://..."></label><label class="ent103-check ent103-wide"><input type="checkbox" name="clearMedia">Убрать текущее изображение</label><div class="ent103-wide" id="ent103-preview"></div><label class="ent103-wide">Связанные профили<div class="ent103-links" id="ent103-links"></div></label><div class="ent103-wide" id="ent103-duplicates" role="status"></div><label class="ent103-check ent103-wide"><input type="checkbox" name="allowDuplicate">Продолжить, если одноименный профиль уже существует (только новый учебный профиль)</label><div class="ent103-wide ent103-alert" id="ent103-error" role="alert"></div><div class="ent103-actions ent103-wide"><button class="adm10-btn" type="submit">Сохранить в сеансе</button>'+adm10Btn(p?ent103Link(p.id):adm10Link('directory'),'Отмена')+'</div></form>';
 el.innerHTML=adm10Panel(isNew?'Новый учебный профиль':'Редактирование профиля',adm10Note('Только учебные сведения. Не вводите телефоны, email, документы или другие реальные персональные данные. Публикация означает исключительно видимость в локальном прототипе, не фактическое согласие.')+form);
 const f=el.querySelector('#ent103-edit'),field=n=>f.elements.namedItem(n),type=()=>p?.type||field('type').value;
 const showSub=()=>{const sub=field('sub'),old=sub.value||values.sub;sub.replaceChildren(new Option('Не указана',''),...(dir86Cats[field('cat').value]||[]).map(x=>new Option(x,x)));if([...sub.options].some(x=>x.value===old))sub.value=old};
 const showLinks=()=>{const ids=p?ent101Related(p).map(x=>x.id):[];el.querySelector('#ent103-links').innerHTML=dir86Data.filter(x=>x.id!==p?.id&&x.type!==type()).map(x=>'<label class="ent103-check"><input type="checkbox" name="related" value="'+e(x.id)+'" '+(ids.includes(x.id)?'checked':'')+'>'+e(x.name)+'</label>').join('')||'Нет профилей для связи.'};
 const showDup=()=>{const rows=ent103Dup(field('name').value,type(),p?.id);el.querySelector('#ent103-duplicates').innerHTML=rows.length?'<p class="ent103-alert">Найдены совпадения: '+rows.map(x=>'<a href="'+e(ent103Link(x.id))+'">'+e(x.name)+'</a>').join(', ')+'</p>':'';};
 const showMedia=()=>{const src=field('clearMedia').checked?'':ent103Url(field('media').value)||(p?.type==='people'?p?.photo:p?.logo)||'';el.querySelector('#ent103-preview').innerHTML=src?'<img class="ent103-preview" src="'+e(src)+'" alt="Предварительный просмотр" onerror="this.hidden=true">':'';};
 field('cat').onchange=showSub;field('type').onchange=()=>{showLinks();showDup()};field('name').oninput=showDup;field('media').oninput=showMedia;field('clearMedia').onchange=showMedia;showSub();showLinks();showDup();showMedia();if(typeof photo160ProfileBind==='function')photo160ProfileBind(f,p,showMedia);
 f.onsubmit=async event=>{event.preventDefault();if(!acl102IsSuper()||f.dataset.photo160Busy==='1')return;const fd=new FormData(f),name=String(fd.get('name')||'').trim(),web=ent103Url(String(fd.get('website')||'').trim()),media=ent103Url(String(fd.get('media')||'').trim()),error=el.querySelector('#ent103-error');if(!name||web===null||media===null){error.textContent='Укажите название и корректные HTTPS-адреса.';return;}if(ent103Dup(name,type(),p?.id).length&&(!isNew||!fd.has('allowDuplicate'))){error.textContent='Есть одноименный профиль. Проверьте совпадение или подтвердите создание учебного дубликата.';return;}
 let prepared=null;const submit=f.querySelector('button[type=submit]');if(submit.disabled)return;submit.disabled=true;try{if(typeof photo160ProfileCommit==='function'&&!fd.has('clearMedia'))prepared=await photo160ProfileCommit(f,type()==='companies'?'logo':'image');}catch(err){error.textContent=err.message;submit.disabled=false;return;}if(!f.isConnected||!acl102IsSuper()){submit.disabled=false;return;}
 const x=p||{id:'session-'+(type()==='people'?'person':'company')+'-'+(++ent103Seq),type:type(),status:'demo-profile',sessionNew:true,verified:false,approved:false,communityVerified:false,related:[]};const keys=['name','desc','cat','sub','aliases','website','tags','sandboxVisibility','photo','logo','related'];const before=JSON.stringify(keys.map(k=>x[k]));
 Object.assign(x,{name,desc:String(fd.get('desc')||'').trim(),cat:String(fd.get('cat')||''),sub:String(fd.get('sub')||''),aliases:String(fd.get('aliases')||'').trim(),website:web,tags:ent103Split(fd.get('tags')),sandboxVisibility:String(fd.get('visibility')||'draft'),sessionEdited:true});
 const mediaKey=x.type==='people'?'photo':'logo';if(fd.has('clearMedia')){x[mediaKey]='';x.mediaAssetId='';}else if(prepared){x[mediaKey]=prepared.url;x.mediaAssetId=prepared.id;}else if(media){x[mediaKey]=media;x.mediaAssetId='';}
 if(isNew)dir86Data.push(x);const oldRelated=ent101Related(x).map(y=>y.id);ent103SetLinks(x,fd.getAll('related'));for(const id of new Set([...oldRelated,...x.related])){const y=profile953Find(id);if(y){y.sessionEdited=true;ent103Hist(y.id,'Связи','Обновлена связь с '+x.id)}}
 if(x.sessionNew)ent103Register(x);if(before!==JSON.stringify(keys.map(k=>x[k]))||isNew){const prev=JSON.parse(before),labels={name:'Название',desc:'Описание',cat:'Отрасль',sub:'Подкатегория',aliases:'Поисковые названия',website:'Сайт',tags:'Компетенции',sandboxVisibility:'Видимость',photo:'Фото',logo:'Логотип',related:'Связи'};const changes=keys.filter((k,i)=>JSON.stringify(prev[i]??null)!==JSON.stringify(x[k]??null)).map(k=>labels[k]);ent103Hist(x.id,isNew?'Создание':'Редактирование',changes.length?'Изменено: '+changes.join(', '):'Создан учебный профиль');}ent103RefreshSearch();go(ent103Link(x.id));
 };
}
function ent103History(el,p){
 const rows=ent103Log.filter(x=>x.id===p.id);el.innerHTML=adm10Panel('История изменений',rows.length?rows.map(x=>'<div class="adm10-row ent103-history"><div><strong>'+adm10E(x.action)+'</strong><small>'+adm10E(x.detail)+'</small></div><small>'+adm10E(new Date(x.at).toLocaleString('ru-RU'))+'</small></div>').join(''):adm10Note('Изменений в этом сеансе пока нет.'));
}
function ent103Tools(el,p){
 const wrap=document.createElement('div');wrap.className='ent103-actions';wrap.innerHTML=adm10Btn(ent103EditLink(p.id),'Редактировать')+'<button type="button" class="adm10-btn" id="ent103-history-btn">История изменений</button>'+(p.sessionNew?'<button type="button" class="adm10-btn" id="ent103-merge-btn">Объединить учебные дубликаты</button>':'');
 el.prepend(wrap);const area=document.createElement('div');el.append(area);
 wrap.querySelector('#ent103-history-btn').onclick=()=>ent103History(area,p);
 const merge=wrap.querySelector('#ent103-merge-btn');if(merge)merge.onclick=()=>{const candidates=ent103Dup(p.name,p.type,p.id).filter(x=>x.sessionNew&&x.sandboxVisibility!=='visible');area.innerHTML=adm10Panel('Объединение учебных дубликатов',p.sandboxVisibility==='visible'?adm10Note('Сначала скройте оба учебных профиля.'):!candidates.length?adm10Note('Нет одноименных новых скрытых или черновых профилей. Объединение исходных записей пока недоступно.'):'<p>Текущий профиль сохраняется. Из второго переносятся связи, компетенции и незаполненные поля; исходная учебная запись удаляется.</p><form class="adm10-form" id="ent103-merge"><select name="source">'+candidates.map(x=>'<option value="'+adm10E(x.id)+'">'+adm10E(x.name+' · '+x.id)+'</option>').join('')+'</select><label class="ent103-check"><input required type="checkbox">Подтверждаю объединение</label><button class="adm10-btn" type="submit">Объединить</button></form>');const f=area.querySelector('form');if(f)f.onsubmit=ev=>{ev.preventDefault();const source=profile953Find(new FormData(f).get('source'));if(ent103Merge(p,source)){delete pages[source.id];ent103Register(p);ent103Hist(p.id,'Объединение','Объединен учебный профиль '+source.id);ent103RefreshSearch();ent101Render(el,p);ent103Tools(el,p);}}};
}
