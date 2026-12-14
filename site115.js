/* 10.13.3 — canonical document registry, session-only. */
const s115E=home95E,s115Copy=x=>JSON.parse(JSON.stringify(x));
const s115States=['Черновик','Внутренний','Опубликован','Архив'];
let s115Seq=0;
const s115URL=(id='')=>adm10Link('site','&tab=documents'+(id?'&id='+encodeURIComponent(id):''));
const s115Admin=()=>acl102IsSuper()&&site113Can('edit');
const s115Publish=()=>site113Can('edit')&&site113Can('publish');
const s115Date=v=>!v||/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const s115Today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'});
const s115Fields=['title','cat','desc','url','fileName','size','hash','updated','validFrom','validUntil','ownerId','relations','state','published','anchor'];
const s115Snapshot=d=>s115Copy(Object.fromEntries(s115Fields.map(k=>[k,d[k]??''])));
const s115Record=(title='',desc='',relations=[],ownerId=acl102Current)=>({id:'doc-session-'+(++s115Seq),title,desc,cat:'Регламенты',url:'',fileName:'',size:0,hash:'',published:'',updated:'',validFrom:'',validUntil:'',relations,ownerId,state:'Черновик',versions:[],history:[],live:null});
const s115Key=(type,id)=>type+':'+id;
function s115Targets(){
 return [{key:'membership',name:'Членство',type:'membership'},...com87Data.map(o=>({key:s115Key('committee',o.id),name:'Комитет: '+o.name,type:'committee',obj:o})),...p111Projects.map(o=>({key:s115Key('project',o.id),name:'Проект: '+o.name,type:'project',obj:o})),...e110All().map(o=>({key:s115Key('event',o.id),name:'Мероприятие: '+o.title,type:'event',obj:o}))];
}
function s115TargetCan(t,action='read'){
 if(!t)return false;if(t.type==='membership')return acl102Allowed('membership',action);
 if(t.type==='committee')return c106Can(t.obj,action);
 if(t.type==='project')return p111Can(t.obj,action)&&(action!=='edit'||p111Open(t.obj));
 if(t.type==='event')return e110Can(t.obj,action);return false;
}
function s115Full(d){if(s115Admin()||d.ownerId===acl102Current)return true;const ts=s115Targets();return d.relations.length>0&&d.relations.every(id=>s115TargetCan(ts.find(t=>t.key===id)));}
const s115Edit=d=>s115Admin()||d.state!=='Архив'&&d.ownerId===acl102Current&&site113Can('edit');
const s115View=d=>s115Full(d)?d:(d.state==='Опубликован'?d.live:null);
const s115Read=d=>!!s115View(d);
const site115PublicDocs=()=>org94Docs.filter(d=>d.state==='Опубликован'&&d.live).map(d=>({...d.live,id:d.id}));
function site115Setup(){for(const d of org94Docs){Object.assign(d,{state:'Опубликован',ownerId:'',validFrom:'',validUntil:'',fileName:'',size:0,hash:'',versions:[],history:[]});d.live=s115Snapshot(d);}}
function s115Log(d,detail){d.history.unshift({at:new Date().toISOString(),actor:acl102User()?.name||'Учебный пользователь',detail});acl102Log('Документ '+d.id,detail);}
function s115Version(d){d.versions.unshift({at:new Date().toISOString(),actor:acl102User()?.name||'Учебный пользователь',data:s115Snapshot(d)});}
const s115Status=d=>d.validUntil&&d.validUntil<s115Today()?'Срок истек':d.validFrom&&d.validFrom>s115Today()?'Еще не действует':d.validUntil?'Действует до '+d.validUntil:'Срок не задан';
function site115PublicInit(key){
 if(key==='membership'){const el=document.querySelector('#site115-membership-docs');if(el)el.innerHTML=site115PublicDocs().filter(d=>d.relations.includes('membership')).map(org94DocCard).join('')||'<p>Документы пока не опубликованы.</p>';}
 if(key==='documents'){const cat=document.querySelector('#org94-doc-cat');if(cat){const prev=cat.value;cat.replaceChildren(new Option('Все категории',''),...org94Categories.map(x=>new Option(x,x)));cat.value=prev;cat.dispatchEvent(new Event('change'));}}
}
function s115Migrate(type,obj){
 const rows=type==='committee'?(obj.adminDocs||[]):type==='project'?(obj.materials||[]).filter(x=>x.type==='docs'):(obj.materials||[]).filter(x=>x.type==='Документ');
 for(const r of rows){if(r.docId)continue;const d=s115Record(r.title,r.note||'',[s115Key(type,obj.id)],r.actor||obj.ownerId||'');d.state='Внутренний';org94Docs.push(d);r.docId=d.id;}
}
const s115FileLink=v=>v.url?'<a class="adm10-btn" href="'+s115E(v.url)+'" download="'+s115E(v.fileName||'')+'" target="_blank" rel="noopener">Файл ↗</a>':'';
function s115Rows(rows,card=false){const E=s115E;return rows.length?rows.map(d=>{const v=s115View(d);if(!v)return '';return '<div class="adm10-row"><div><strong>'+E(v.title)+'</strong><small>'+E(v.cat+' · '+d.state+' · '+s115Status(v))+'</small></div><div style="display:flex;gap:6px;flex-wrap:wrap">'+s115FileLink(v)+(card?adm10Btn(s115URL(d.id),'Карточка'):'')+'</div></div>';}).join(''):adm10Note('Нет доступных документов.');}
async function s115File(f){
 if(!f||!/\.(pdf|docx|xlsx|pptx|txt|csv)$/i.test(f.name)||!f.size||f.size>12*1024*1024)throw Error('Допустимы PDF, DOCX, XLSX, PPTX, TXT, CSV до 12 МБ.');
 const bytes=await f.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
 const all=org94Docs.flatMap(d=>[d,d.live,...d.versions.map(v=>v.data)].filter(Boolean)),old=all.find(x=>x.hash===hash&&x.url?.startsWith('blob:'));
 if(old)return {url:old.url,fileName:f.name,size:f.size,hash,shared:true};
 const unique=new Map(all.filter(x=>x.url?.startsWith('blob:')).map(x=>[x.url,x.size||0]));
 if([...unique.values()].reduce((n,x)=>n+x,0)+f.size>100*1024*1024)throw Error('Лимит файлов 100 МБ в сеансе.');
 return {url:URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'})),fileName:f.name,size:f.size,hash,shared:false};
}
function s115DiscardFile(f){if(f?.url&&!f.shared)URL.revokeObjectURL(f.url);}
function site115LinkedPanel(el,type,obj){
 s115Migrate(type,obj);const E=s115E,key=s115Key(type,obj.id),target=s115Targets().find(t=>t.key===key),canEdit=s115TargetCan(target,'edit');
 const rows=org94Docs.filter(d=>d.state!=='Архив'&&s115Read(d)&&s115View(d).relations.includes(key));
 const avail=org94Docs.filter(d=>d.state!=='Архив'&&!d.relations.includes(key)&&(s115Admin()||d.ownerId===acl102Current||d.state==='Опубликован'&&d.live));
 el.innerHTML=adm10Panel('Документы',s115Rows(rows,site113Can())+adm10Note('Единый реестр. Создайте документ или свяжите существующий.'))+(canEdit?adm10Panel('Добавить документ','<form class="m105-form" id="s115-linked-new"><label>Название<input name="title" required maxlength="160"></label><label>Категория<select name="cat">'+adm10Opt(org94Categories,'Регламенты')+'</select></label><label class="m105-wide">Описание<textarea name="desc" maxlength="1600"></textarea></label><label class="m105-wide">Файл до 12 МБ<input type="file" name="file" accept=".pdf,.docx,.xlsx,.pptx,.txt,.csv"></label><button class="adm10-btn">Создать внутренний документ</button><p class="m105-wide" role="status"></p></form>')+(avail.length?adm10Panel('Связать существующий документ','<form class="m105-form" id="s115-linked-reuse"><label>Документ<select name="id" required><option value="">Выберите</option>'+avail.map(d=>'<option value="'+E(d.id)+'">'+E(s115View(d)?.title||d.title)+'</option>').join('')+'</select></label><button class="adm10-btn">Связать</button></form>'):''):'');
 const rerender=()=>type==='event'?site115EventPanel(el,obj):site115LinkedPanel(el,type,obj);
 const f=el.querySelector('#s115-linked-new');if(f)f.onsubmit=async ev=>{ev.preventDefault();if(!s115TargetCan(target,'edit'))return;const actor=acl102Current,title=f.elements.title.value.trim(),btn=f.querySelector('button');if(!title||!org94Categories.includes(f.elements.cat.value))return;btn.disabled=true;let file;try{const d=s115Record(title,f.elements.desc.value.trim(),[key],actor);d.cat=f.elements.cat.value;d.state='Внутренний';if(f.elements.file.files.length)file=await s115File(f.elements.file.files[0]);if(actor!==acl102Current||!s115TargetCan(target,'edit'))throw Error('Права изменились.');if(file){Object.assign(d,file);delete d.shared;}org94Docs.push(d);s115Log(d,'Создан в связанном разделе');if(f.isConnected)rerender();}catch(err){s115DiscardFile(file);if(f.isConnected){f.querySelector('[role=status]').textContent=err.message;btn.disabled=false;}}};
 const g=el.querySelector('#s115-linked-reuse');if(g)g.onsubmit=ev=>{ev.preventDefault();if(!s115TargetCan(target,'edit'))return;const d=org94Docs.find(x=>x.id===g.elements.id.value);if(!d||d.state==='Архив'||d.relations.includes(key)||!(s115Admin()||d.ownerId===acl102Current||d.state==='Опубликован'&&d.live))return;s115Version(d);d.relations.push(key);if(d.live&&d.state==='Опубликован'&&!d.live.relations.includes(key))d.live.relations.push(key);s115Log(d,'Добавлена связь: '+target.name);rerender();};
}
function site115EventPanel(el,e){
 site115LinkedPanel(el,'event',e);const E=s115E,rows=(e.materials||[]).filter(x=>x.type!=='Документ');
 el.insertAdjacentHTML('beforeend',adm10Panel('Другие материалы',rows.map(x=>'<div class="adm10-row"><div><strong>'+E(x.title)+'</strong><small>'+E(x.type+' · '+(x.note||''))+'</small></div></div>').join('')||adm10Note('Нет материалов.'))+(e110Can(e,'edit')?adm10Panel('Добавить видео или публикацию','<form class="m105-form" id="s115-other"><label>Название<input name="title" required maxlength="160"></label><label>Тип<select name="type"><option>Видео</option><option>Публикация</option></select></label><label class="m105-wide">Примечание<textarea name="note" maxlength="1000"></textarea></label><button class="adm10-btn">Добавить</button></form>'):''));
 const f=el.querySelector('#s115-other');if(f)f.onsubmit=ev=>{ev.preventDefault();if(!e110Can(e,'edit'))return;const title=f.elements.title.value.trim(),type=f.elements.type.value;if(!title||!['Видео','Публикация'].includes(type))return;(e.materials??=[]).push({title,type,note:f.elements.note.value.trim()});e110Log(e,'Добавлен материал',title);site115EventPanel(el,e);};
}
function site115Init(el){
 if(!site113Can()){el.innerHTML=adm10Panel('Документы',adm10Note('Нет доступа.'));return;}
 for(const c of com87Data)s115Migrate('committee',c);for(const p of p111Projects)s115Migrate('project',p);for(const e of e110All())s115Migrate('event',e);
 const E=s115E,id=params().get('id');let d=id?org94Docs.find(x=>x.id===id&&s115Read(x)):null,notice=id&&!d?'Документ недоступен.':'',query='',cat='',state='';
 if(!document.getElementById('site115-css')){const st=document.createElement('style');st.id='site115-css';st.textContent='.s115-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0 16px}.s115-toolbar input,.s115-toolbar select,.s115-form input,.s115-form select,.s115-form textarea{border:1px solid #dfe6ef;border-radius:8px;padding:8px;min-width:0;background:white;color:#192b42;font:inherit;box-sizing:border-box}.s115-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.s115-form label{display:grid;gap:5px;font-weight:650;font-size:14px;min-width:0}.s115-form input,.s115-form select,.s115-form textarea{width:100%;font-weight:400}.s115-wide{grid-column:1/-1}.s115-check{display:flex!important;align-items:center;gap:8px}.s115-check input{width:auto}.s115-note{font-size:13px;color:#63748b;overflow-wrap:anywhere}@media(max-width:720px){.s115-form{grid-template-columns:1fr}}';document.head.append(st);}
 const button=(n,attr='')=>'<button type="button" class="adm10-btn" '+attr+'>'+E(n)+'</button>';
 function render(){
 el.innerHTML=site114Nav()+'<div role="status" class="s115-note">'+E(notice||'Учебный реестр. Не загружайте реальные конфиденциальные документы. Изменения до перезагрузки.')+'</div>';if(d){detail();return;}
 const rows=org94Docs.filter(s115Read).filter(x=>{const v=s115View(x);return (!cat||v.cat===cat)&&(!state||x.state===state)&&(!query||[v.title,v.desc,x.id].join(' ').toLowerCase().includes(query.toLowerCase()));});
 el.insertAdjacentHTML('beforeend',adm10Panel('Документы · '+rows.length,'<div class="s115-toolbar"><input id="s115-search" placeholder="Поиск" value="'+E(query)+'"><select id="s115-cat"><option value="">Все категории</option>'+adm10Opt(org94Categories,cat)+'</select><select id="s115-state"><option value="">Все статусы</option>'+adm10Opt(s115States,state)+'</select>'+button('Найти','id="s115-find"')+(site113Can('edit')?button('Создать документ','id="s115-new"'):'')+'</div>'+s115Rows(rows,true))+(s115Admin()?adm10Panel('Категории','<form class="s115-form" id="s115-category"><label>Новая категория<input name="name" required maxlength="80"></label><div class="s115-toolbar"><button class="adm10-btn">Добавить</button></div></form>'):''));
 const find=()=>{query=el.querySelector('#s115-search').value;cat=el.querySelector('#s115-cat').value;state=el.querySelector('#s115-state').value;render();};el.querySelector('#s115-find').onclick=find;el.querySelector('#s115-cat').onchange=find;el.querySelector('#s115-state').onchange=find;
 const n=el.querySelector('#s115-new');if(n)n.onclick=()=>{if(!site113Can('edit'))return;d=s115Record();render();};
 const f=el.querySelector('#s115-category');if(f)f.onsubmit=ev=>{ev.preventDefault();if(!s115Admin())return;const v=f.elements.name.value.trim();if(v&&!org94Categories.some(x=>x.toLowerCase()===v.toLowerCase())){org94Categories.push(v);notice='Категория добавлена.';}else notice='Укажите уникальную категорию.';render();};
 }
 function detail(){
 const edit=s115Edit(d),exists=org94Docs.includes(d),v=edit?d:s115View(d),dis=edit?'':' disabled',targets=s115Targets().filter(t=>s115Admin()||s115TargetCan(t)),options=targets.map(t=>'<option value="'+E(t.key)+'" '+(v.relations.includes(t.key)?'selected':'')+'>'+E(t.name)+'</option>').join('');
 const field=(n,k,type='text',extra='')=>'<label>'+E(n)+'<input type="'+type+'" name="'+k+'" value="'+E(v[k]||'')+'" '+extra+dis+'></label>';
 const form='<form class="s115-form" id="s115-edit">'+field('Название','title','text','required maxlength="160"')+'<label>Категория<select name="cat"'+dis+'>'+adm10Opt(org94Categories,v.cat)+'</select></label><label class="s115-wide">Описание<textarea name="desc" maxlength="1600"'+dis+'>'+E(v.desc)+'</textarea></label>'+field('Дата актуализации','updated','date')+field('Действует с','validFrom','date')+field('Действует до','validUntil','date')+'<label>Ответственный<select name="ownerId"'+(edit&&s115Admin()?'':' disabled')+'><option value="">Не назначен</option>'+acl102Users.filter(u=>u.active).map(u=>'<option value="'+E(u.id)+'" '+(v.ownerId===u.id?'selected':'')+'>'+E(u.name)+'</option>').join('')+'</select></label><label class="s115-wide">Связанные объекты<select name="relations" multiple size="7"'+dis+'>'+options+'</select></label><label class="s115-wide">Файл до 12 МБ<input type="file" name="file" accept=".pdf,.docx,.xlsx,.pptx,.txt,.csv"'+dis+'></label>'+field('Или новая ссылка HTTPS','external','url','placeholder="https://..."')+'<label class="s115-wide s115-check"><input type="checkbox" name="clear"'+dis+'>Убрать текущий файл</label>'+(edit?'<div class="s115-toolbar s115-wide"><button class="adm10-btn" type="submit">Сохранить</button></div>':'')+'</form>';
 const pub=exists&&edit&&s115Publish()&&d.state!=='Архив';
 el.insertAdjacentHTML('beforeend',adm10Panel('Карточка документа',button('К реестру','id="s115-back"')+'<p class="s115-note">'+E(d.state+' · '+s115Status(v))+(d.live?' · Есть опубликованная версия':'')+'</p>'+s115FileLink(v)+form+(exists&&edit?'<div class="s115-toolbar">'+(pub?button('Опубликовать','id="s115-publish"'):'')+(d.state!=='Архив'&&(d.state!=='Опубликован'||pub)?button('Сделать внутренним','id="s115-internal"'):'')+(s115Admin()?button(d.state==='Архив'?'Вернуть в черновик':'В архив','id="s115-archive"'):'')+'</div>':'')+adm10Note('Правки опубликованного документа не меняют публичную версию до повторной публикации.'))+(edit?adm10Panel('Версии',d.versions.length?d.versions.map((x,j)=>'<div class="adm10-row"><div><strong>'+E(x.data.title)+'</strong><small>'+E(new Date(x.at).toLocaleString('ru-RU')+' · '+x.actor)+'</small></div>'+s115FileLink(x.data)+button('Восстановить','data-version="'+j+'"')+'</div>').join(''):adm10Note('Предыдущих версий пока нет.'))+adm10Panel('История',d.history.map(x=>'<p class="s115-note">'+E(new Date(x.at).toLocaleString('ru-RU')+' · '+x.actor+' · '+x.detail)+'</p>').join('')||adm10Note('Нет изменений.')):''));
 el.querySelector('#s115-back').onclick=()=>{if(params().get('id'))go(s115URL());else{d=null;notice='';render();}};
 const f=el.querySelector('#s115-edit');f.onsubmit=async ev=>{ev.preventDefault();if(!s115Edit(d))return;const actor=acl102Current,record=d,btn=f.querySelector('button'),fd=new FormData(f);btn.disabled=true;let file;try{
 const val=k=>String(fd.get(k)||'').trim(),title=val('title'),cat=val('cat'),updated=val('updated'),validFrom=val('validFrom'),validUntil=val('validUntil'),external=val('external'),rels=fd.getAll('relations');
 if(!title||!org94Categories.includes(cat)||![updated,validFrom,validUntil].every(s115Date)||validFrom&&validUntil&&validFrom>validUntil||external&&!news92URL(external))throw Error('Проверьте название, категорию, даты и HTTPS-ссылку.');
 if(f.elements.file.files.length)file=await s115File(f.elements.file.files[0]);if(actor!==acl102Current||record!==d||!s115Edit(d))throw Error('Права изменились.');
 if(exists)s115Version(d);const allowed=s115Targets().filter(t=>s115Admin()||s115TargetCan(t,'edit')).map(t=>t.key);const relations=[...new Set([...d.relations.filter(k=>!allowed.includes(k)),...rels.filter(k=>allowed.includes(k))])];Object.assign(d,{title,cat,desc:val('desc'),updated,validFrom,validUntil,relations});if(s115Admin())d.ownerId=val('ownerId');if(file){Object.assign(d,file);delete d.shared;}else if(external)Object.assign(d,{url:news92URL(external),fileName:'',size:0,hash:''});else if(fd.has('clear'))Object.assign(d,{url:'',fileName:'',size:0,hash:''});
 if(!exists)org94Docs.push(d);s115Log(d,exists?'Сохранена редакция':'Создан документ');notice='Документ сохранен.';if(f.isConnected)render();
 }catch(err){s115DiscardFile(file);notice=err.message;if(f.isConnected){el.querySelector('[role=status]').textContent=notice;btn.disabled=false;}}};
 const pb=el.querySelector('#s115-publish');if(pb)pb.onclick=()=>{if(!s115Edit(d)||!s115Publish()||d.state==='Архив')return;if(!d.title||!d.url&&!d.anchor||!d.updated){notice='Для публикации нужен файл, HTTPS-ссылка или официальные сведения, а также дата актуализации.';render();return;}if(!confirm('Подтверждаете актуальность, право публикации и отсутствие закрытых данных?'))return;s115Version(d);d.state='Опубликован';d.published=s115Today();d.live=s115Snapshot(d);s115Log(d,'Опубликована редакция');notice='Опубликовано в текущем сеансе.';render();};
 const internal=el.querySelector('#s115-internal');if(internal)internal.onclick=()=>{if(!s115Edit(d)||d.state==='Опубликован'&&!s115Publish())return;s115Version(d);d.state='Внутренний';d.live=null;s115Log(d,'Переведен во внутренние');notice='Скрыт с публичного сайта.';render();};
 const arch=el.querySelector('#s115-archive');if(arch)arch.onclick=()=>{if(!s115Admin())return;s115Version(d);d.state=d.state==='Архив'?'Черновик':'Архив';d.live=null;s115Log(d,d.state==='Архив'?'Архивирован':'Восстановлен в черновик');render();};
 el.querySelectorAll('[data-version]').forEach(b=>b.onclick=()=>{if(!s115Edit(d))return;const x=d.versions[Number(b.dataset.version)];if(!x)return;s115Version(d);const keep={state:d.state,live:d.live,published:d.published,ownerId:d.ownerId,relations:d.relations};Object.assign(d,s115Copy(x.data),keep);s115Log(d,'Восстановлена редакция');notice='Редакция восстановлена без изменения опубликованной версии и прав доступа.';render();});
 }
 render();
}
