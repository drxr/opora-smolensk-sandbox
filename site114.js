/* 10.13.2 — shared in-memory media registry (e110Media). */
const site114E=home95E,site114Image=a=>!!a&&a.kind!=='video';
const site114Admin=()=>site113Can('edit')&&site113Can('publish')&&acl102IsSuper();
const site114Nav=()=>'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">'+adm10Btn('admin.html?section=site','Главная страница')+' '+adm10Btn('admin.html?section=site&tab=library','Медиатека')+' '+adm10Btn('admin.html?section=site&tab=documents','Документы')+' '+adm10Btn('admin.html?section=site&tab=content','Содержание')+' '+adm10Btn('admin.html?section=site&tab=seo','SEO')+'</div>';
const site114Key=p=>p.type==='people'?'photo':'logo';
function site114AssetFor(url,kind,name){
 if(!url)return null;
 let a=e110Media.find(x=>x.url===url&&(kind==='video'?x.kind==='video':site114Image(x)));
 if(!a){a={id:'legacy-'+(e110Media.length+1),url,kind,name,size:0,actor:'legacy',imported:true,reusable:false,rights:'',history:[]};e110Media.push(a);}
 return a;
}
function site114Sync(){
 for(const p of dir86Data){const k=site114Key(p);p.mediaAssetId=site114AssetFor(p[k],k==='logo'?'logo':'image',p.name)?.id||'';}
 for(const r of news92){r.site114LegacyCover=!r.coverId&&r.cover?site114AssetFor(r.cover,'image','Обложка: '+r.title)?.id||'':'';const v=news92URL(r.video);r.site114VideoId=v?site114AssetFor(v,'video','Видео: '+r.title)?.id||'':'';}
}
function site114Refs(a){
 const id=a.id,out=[];
 for(const p of dir86Data)if(p.mediaAssetId===id)out.push({type:'profile',obj:p,label:p.name,url:adm10Link('directory','&id='+encodeURIComponent(p.id)),public:ent103Visible(p)});
 for(const e of e110All())if(e.coverId===id||e110Gallery(e).some(g=>g.assetId===id))out.push({type:'event',obj:e,label:e.title,url:adm10Link('events'),public:!e.demo&&!String(e.id).startsWith('demo-')&&e.state==='Опубликовано'&&e110Gallery(e).some(g=>g.assetId===id&&g.public)});
 for(const p of p111Projects)if((p.gallery||[]).some(g=>g.assetId===id))out.push({type:'project',obj:p,label:p.title,url:adm10Link('projects'),public:false});
 for(const r of news92)if(r.coverId===id||r.site114LegacyCover===id||r.site114VideoId===id||(r.photoIds||[]).includes(id)||Object.values(r.channels||{}).some(c=>c.asset===id))out.push({type:'news',obj:r,label:r.title,url:b112Card(r),public:!r.demo&&news92Public(r)&&(r.coverId===id||r.site114LegacyCover===id||r.site114VideoId===id||(r.photoIds||[]).includes(id))});
 if([site113Published.heroPhoto,site113Published.heroPhotoMobile].some(x=>x===id||x===a.url))out.push({type:'home',label:'Главная страница',url:adm10Link('site'),public:true});
 else if([site113Draft.heroPhoto,site113Draft.heroPhotoMobile].some(x=>x===id||x===a.url))out.push({type:'home',label:'Черновик главной',url:adm10Link('site'),public:false});
 return out;
}
function site114Public(a){return site114Image(a)&&(a.reusable===true||(!a.imported&&site114Refs(a).some(r=>r.public&&['event','news'].includes(r.type))));}
function site114HomePhotos(){site114Sync();return e110Media.filter(site114Public);}
const site114Readable=a=>site114Admin()||a.actor===acl102Current||site114Public(a);
function site114RefReadable(r){
 if(site114Admin())return true;
 if(r.type==='profile')return r.public&&acl102ScopesFor(acl102User(),'directory','read').includes('all');
 if(r.type==='event')return e110Can(r.obj);
 if(r.type==='project')return p111Can(r.obj);
 if(r.type==='news')return b112Can(r.obj);
 return r.type==='home';
}
async function site114File(f){
 if(!f||!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)||!f.size||f.size>12*1024*1024)throw Error('JPEG, PNG, WebP или GIF до 12 МБ.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join(''),url=URL.createObjectURL(f);
 try{await new Promise((ok,no)=>{const img=new Image();img.onload=ok;img.onerror=()=>no(Error('Не удалось прочитать изображение.'));img.src=url;});}catch(err){URL.revokeObjectURL(url);throw err;}
 return {hash,url,size:f.size,name:f.name};
}
function site114Log(a,detail){(a.history??=[]).unshift({at:new Date().toISOString(),actor:acl102User()?.name||'Учебный пользователь',detail});acl102Log('Медиатека '+a.id,detail);}
function site114Attach(p,a){p[site114Key(p)]=a.url;p.mediaAssetId=a.id;p.sessionEdited=true;ent103Hist(p.id,'Медиатека','Обновлен общий файл '+a.id);}
function site114Replace(a,data){
 const old=a.url,refs=site114Refs(a);
 if(site114Image(a)){
  for(const p of dir86Data.filter(p=>p.mediaAssetId===a.id))site114Attach(p,{id:a.id,url:data.url});
  for(const r of refs.filter(r=>r.type==='news').map(r=>r.obj))if(r.site114LegacyCover===a.id){r.coverId=a.id;r.edited=true;r.site114LegacyCover='';}
 }else for(const r of refs.filter(r=>r.type==='news').map(r=>r.obj))if(r.site114VideoId===a.id){r.video=data.url;r.edited=true;}
 for(const settings of [site113Draft,site113Published,...site113History.map(h=>h.settings)]){if(settings.heroPhoto===old)settings.heroPhoto=a.id;if(settings.heroPhotoMobile===old)settings.heroPhotoMobile=a.id;}
 Object.assign(a,data);site114Log(a,'Заменен источник, ID и связи сохранены');
 if(old.startsWith('blob:')&&old!==data.url)URL.revokeObjectURL(old);
}
function site114Init(el){
 if(!site113Can()){el.innerHTML=adm10Panel('Медиатека',adm10Note('Нет доступа.'));return;}
 const E=site114E;let query='',kind='all',selected='',notice='';
 if(!document.getElementById('site114-css')){const st=document.createElement('style');st.id='site114-css';st.textContent='.s114-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:16px}.s114-tools input,.s114-tools select,.s114-form input,.s114-form select,.s114-form textarea{font:inherit;border:1px solid #dfe6ef;border-radius:8px;padding:8px;background:#fff;color:#192b42;min-width:0;box-sizing:border-box}.s114-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}.s114-item{border:1px solid #dfe6ef;border-radius:10px;padding:10px;display:grid;gap:8px;min-width:0}.s114-thumb{width:100%;aspect-ratio:4/3;object-fit:contain;background:#f2f6fb;border-radius:8px;display:grid;place-items:center;overflow:hidden}.s114-item strong{font-size:14px;overflow-wrap:anywhere}.s114-detail{display:grid;grid-template-columns:minmax(160px,260px) minmax(0,1fr);gap:20px}.s114-form{display:grid;gap:10px;margin-top:12px}.s114-form label{display:grid;gap:5px;font-size:14px;font-weight:650}.s114-form .s114-check{display:flex;align-items:center;gap:8px}.s114-form button{justify-self:start}.s114-muted{color:#63748b;font-size:13px}.s114-links{display:grid;gap:8px}.s114-links a{color:#17477d;overflow-wrap:anywhere}@media(max-width:720px){.s114-detail{grid-template-columns:1fr}.s114-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}';document.head.append(st);}
 const button=(n,attr)=>'<button type="button" class="adm10-btn" '+attr+'>'+E(n)+'</button>';
 const thumb=a=>site114Image(a)?'<img class="s114-thumb" src="'+E(a.url)+'" alt="" loading="lazy" onerror="this.hidden=true">':'<div class="s114-thumb">Видео</div>';
 const type=a=>a.kind==='video'?'Видео':a.kind==='logo'?'Логотип':'Изображение';
 const uploadForm='<form class="s114-form" id="s114-upload"><label>Добавить изображения (до 12 МБ каждое)<input name="files" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple required></label><button class="adm10-btn">Загрузить</button></form><form class="s114-form" id="s114-video"><label>Добавить ссылку на видео (HTTPS)<input name="url" type="url" required></label><label>Название<input name="name" required maxlength="160"></label><button class="adm10-btn">Добавить видео</button></form>';
 function detail(a){
 const refs=site114Refs(a).filter(site114RefReadable);
 const links=refs.map(r=>'<div><a href="'+E(r.url)+'">'+E(r.label)+'</a> <span class="s114-muted">'+E({profile:'Профиль',event:'Мероприятие',project:'Проект',news:'Публикация',home:'Сайт'}[r.type])+'</span></div>').join('');
 const form=site114Admin()?'<form class="s114-form" id="s114-meta"><label>Название<input name="name" required maxlength="160" value="'+E(a.name)+'"></label><label>Право использования / источник<textarea name="rights" maxlength="500">'+E(a.rights||'')+'</textarea></label>'+(site114Image(a)?'<label>Тип<select name="kind"><option value="image" '+(a.kind!=='logo'?'selected':'')+'>Изображение</option><option value="logo" '+(a.kind==='logo'?'selected':'')+'>Логотип</option></select></label><label class="s114-check"><input type="checkbox" name="reuse" '+(a.reusable?'checked':'')+'>Разрешить публичное повторное использование</label>':'')+'<button class="adm10-btn">Сохранить</button></form><form class="s114-form" id="s114-replace"><strong>Заменить общий файл / источник</strong>'+(site114Image(a)?'<label>Новый файл<input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif" required></label>':'<label>Ссылка HTTPS на видео<input type="url" name="video" required value="'+E(a.url)+'"></label>')+'<label class="s114-check"><input type="checkbox" name="confirm" required>Подтверждаю замену во всех связанных объектах и право использования</label><button class="adm10-btn">Заменить</button></form>':'';
 const attach=site114Admin()&&site114Image(a)&&site114Public(a)?'<form class="s114-form" id="s114-attach"><strong>Использовать в профиле</strong><label>Человек или компания<select name="profile" required><option value="">Выберите профиль</option>'+dir86Data.map(p=>'<option value="'+E(p.id)+'">'+E(p.name)+'</option>').join('')+'</select></label><label class="s114-check"><input type="checkbox" name="confirm" required>Заменить фото / логотип выбранного профиля</label><button class="adm10-btn">Привязать</button></form>':'';
 return adm10Panel('Карточка файла',button('К медиатеке','data-back')+'<div class="s114-detail"><div>'+thumb(a)+'<p class="s114-muted">ID: '+E(a.id)+'</p><p>'+E(type(a))+'</p>'+(a.crop?'<p class="s114-muted">Кадр '+E(a.crop.format)+' · '+E(a.width)+' × '+E(a.height)+' px · оригинал '+E(a.sourceId)+'</p>':'<p class="s114-muted">Оригинал</p>')+(site114Image(a)&&site114Admin()?'<div class="ph160-panel">'+button('Создать / изменить кадр','data-photo160-crop')+(a.sourceId?button('К оригиналу','data-photo160-original'):'')+'</div><p class="s114-muted">Версии сохраняются отдельно и не меняют другие связи.</p>':'')+(a.size?'<p>'+E((a.size/1048576).toFixed(2))+' МБ</p>':'<p class="s114-muted">Существующий источник</p>')+'</div><div><h3>'+E(a.name)+'</h3><p class="s114-muted">'+E(a.rights||'Право использования отдельно не зафиксировано')+'</p>'+form+attach+'</div></div>')+adm10Panel('Где используется ('+refs.length+')','<div class="s114-links">'+(links||adm10Note('Нет доступных связей.'))+'</div>')+adm10Panel('История изменений',(a.history||[]).map(h=>'<p class="s114-muted">'+E(new Date(h.at).toLocaleString('ru-RU')+' · '+h.actor+' · '+h.detail)+'</p>').join('')||adm10Note('Нет изменений в текущем сеансе.'));
 }
 function render(){
 site114Sync();const a=e110Asset(selected);
 el.innerHTML=site114Nav()+'<p class="s114-muted" role="status">'+E(notice||'Общие файлы и ссылки. Изменения действуют до перезагрузки.')+'</p>';
 if(a&&site114Readable(a)){el.insertAdjacentHTML('beforeend',detail(a));bindDetail(a);return;}
 const rows=e110Media.filter(site114Readable).filter(a=>(kind==='all'||kind==='video'&&a.kind==='video'||kind==='image'&&site114Image(a)&&a.kind!=='logo'||kind==='logo'&&a.kind==='logo')&&(!query||[a.name,a.id,a.rights].join(' ').toLowerCase().includes(query.toLowerCase())));
 const opts=[['all','Все файлы'],['image','Изображения'],['logo','Логотипы'],['video','Видео']];
 const toolbar='<div class="s114-tools"><input id="s114-query" placeholder="Поиск по названию или ID" value="'+E(query)+'"><select id="s114-kind">'+opts.map(([id,n])=>'<option value="'+id+'" '+(kind===id?'selected':'')+'>'+n+'</option>').join('')+'</select>'+button('Найти','data-search')+'</div>';
 el.insertAdjacentHTML('beforeend',adm10Panel('Медиатека · '+rows.length,toolbar+'<div class="s114-grid">'+rows.map(a=>'<article class="s114-item">'+thumb(a)+'<strong>'+E(a.name)+'</strong><span class="s114-muted">'+(a.crop?E('Кадр '+a.crop.format)+' · ':'')+E(type(a))+(a.reusable?' · Повторное использование разрешено':'')+'</span>'+button('Карточка','data-id="'+E(a.id)+'"')+'</article>').join('')+'</div>'+(!rows.length?adm10Note('Файлы не найдены.'):'')+(site114Admin()?uploadForm:'')));
 const search=()=>{query=el.querySelector('#s114-query').value;kind=el.querySelector('#s114-kind').value;render();};el.querySelector('[data-search]').onclick=search;el.querySelector('#s114-kind').onchange=search;el.querySelector('#s114-query').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();search();}};
 el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.id;notice='';render();});
 const f=el.querySelector('#s114-upload');if(f)f.onsubmit=async ev=>{ev.preventDefault();const actor=acl102Current,can=()=>actor===acl102Current&&site114Admin()&&f.isConnected;f.querySelector('button').disabled=true;let n=0,dup=0,errors=[];for(const file of photo160Files(f.elements.files)){try{const r=await photo160Register(file,can);r.created?n++:dup++;}catch(err){errors.push(err.message);}}notice='Добавлено: '+n+'. Дубликаты: '+dup+'. '+[...new Set(errors)].join(' ');if(f.isConnected)render();};
 const v=el.querySelector('#s114-video');if(v)v.onsubmit=ev=>{ev.preventDefault();if(!site114Admin())return;const url=news92URL(v.elements.url.value),name=v.elements.name.value.trim();if(!url||!name){notice='Укажите HTTPS-ссылку и название.';render();return;}if(e110Media.some(a=>a.kind==='video'&&a.url===url)){notice='Такая ссылка уже есть.';render();return;}const a={id:'video-'+(e110Media.length+1),kind:'video',url,name,size:0,actor:acl102Current,history:[]};e110Media.push(a);site114Log(a,'Добавлена ссылка');selected=a.id;notice='Видео добавлено.';render();};
 }
 function bindDetail(a){
 const crop=el.querySelector('[data-photo160-crop]');if(crop)crop.onclick=async()=>{const can=()=>el.isConnected&&site114Admin()&&selected===a.id;try{const v=await photo160MakeVariant(a,can);if(v&&can()){selected=v.id;notice='Версия фото сохранена. Оригинал не изменен.';render();}}catch(err){if(el.isConnected){notice=err.message;render();}}};const orig=el.querySelector('[data-photo160-original]');if(orig)orig.onclick=()=>{if(site114Admin()&&e110Asset(a.sourceId)){selected=a.sourceId;render();}};
 el.querySelector('[data-back]').onclick=()=>{selected='';notice='';render();};
 const f=el.querySelector('#s114-meta');if(f)f.onsubmit=ev=>{ev.preventDefault();if(!site114Admin())return;const name=f.elements.name.value.trim(),rights=f.elements.rights.value.trim();if(!name){notice='Введите название.';render();return;}if(f.elements.reuse?.checked&&!rights){notice='Для повторного использования укажите право использования или источник.';render();return;}Object.assign(a,{name,rights});if(site114Image(a)){a.kind=f.elements.kind.value;a.reusable=f.elements.reuse.checked;}site114Log(a,'Изменены метаданные');notice='Сохранено.';render();};
 const g=el.querySelector('#s114-replace');if(g)g.onsubmit=async ev=>{ev.preventDefault();if(!site114Admin()||!g.elements.confirm.checked)return;const actor=acl102Current;g.querySelector('button').disabled=true;let data;try{if(site114Image(a)){if(a.sourceId||e110Media.some(x=>x.sourceId===a.id))throw Error('У файла есть кадры. Загрузите новый оригинал отдельно, чтобы сохранить предыдущие версии.');data=await site114File(g.elements.file.files[0]);if(e110Media.some(x=>x.id!==a.id&&x.hash&&x.hash===data.hash))throw Error('Этот файл уже зарегистрирован. Выберите его для новой связи.');if(e110Media.reduce((n,x)=>n+(x.size||0),0)-(a.size||0)+data.size>100*1024*1024)throw Error('Достигнут общий лимит 100 МБ.');delete data.name;}else{const url=news92URL(g.elements.video.value);if(!url)throw Error('Некорректная HTTPS-ссылка.');if(e110Media.some(x=>x.id!==a.id&&x.kind==='video'&&x.url===url))throw Error('Такая ссылка уже существует.');data={url};}if(actor!==acl102Current||!site114Admin())throw Error('Права изменились.');site114Sync();site114Replace(a,data);notice='Источник заменен, связи сохранены.';}catch(err){if(data?.url?.startsWith('blob:')&&data.url!==a.url)URL.revokeObjectURL(data.url);notice=err.message;}if(g.isConnected)render();};
 const h=el.querySelector('#s114-attach');if(h)h.onsubmit=ev=>{ev.preventDefault();if(!site114Admin()||!site114Public(a)||!h.elements.confirm.checked)return;const p=dir86Data.find(x=>x.id===h.elements.profile.value);if(!p)return;site114Attach(p,a);site114Log(a,'Привязан профиль '+p.name);notice='Фото / логотип профиля обновлен.';render();};
 }
 render();
}
