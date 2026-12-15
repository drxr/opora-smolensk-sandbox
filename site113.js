/* 10.13.1 — homepage management, session-only. */
const site113Copy=x=>JSON.parse(JSON.stringify(x));
const site113Default=site113Copy(home95Settings);
let site113Published=site113Copy(site113Default),site113Draft=site113Copy(site113Default),site113History=[];
const site113Labels={hero:'Первый экран',scenarios:'Чем можем быть полезны?',people:'Люди',companies:'Компании',events:'Ближайшие мероприятия',news:'Бизнес-медиа',metrics:'Результаты деятельности',join:'Вступление в Опору'};
const site113E=home95E;
const site113Can=(action='read')=>typeof acl102Allowed==='function'&&acl102Allowed('site',action)&&acl102ScopesFor(acl102User(),'site',action).includes('all');
const site113Equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function site113Move(s,key,target){const from=s.order.indexOf(key);if(from<0||target<0||target>=s.order.length)return false;s.order.splice(from,1);s.order.splice(target,0,key);return true;}
function site113PhotoRows(){return typeof site114HomePhotos==='function'?site114HomePhotos():[];}
function site113Apply(path){
 const preview=new URLSearchParams(path.split('?')[1]||'').get('home-preview')==='1'&&site113Can('edit');
 const s=site113Copy(preview?site113Draft:site113Published);
 const photos=site113PhotoRows();s.heroPhoto=photos.find(a=>a.id===s.heroPhoto||a.url===s.heroPhoto)?.url||'';s.heroPhotoMobile=photos.find(a=>a.id===s.heroPhotoMobile||a.url===s.heroPhotoMobile)?.url||'';
 Object.assign(home95Settings,s);home95Setup();
 if(preview)pages.index.main='<div class="wrap"><div class="info-panel" role="status"><strong>Предпросмотр черновика главной страницы</strong><p>Изменения еще не опубликованы.</p><a class="btn ghost" href="admin.html?section=site">Вернуться к редактированию →</a></div></div>'+pages.index.main;
}
function site113Init(el){
 if(!site113Can()){el.innerHTML=adm10Panel('Управление сайтом',adm10Note('Требуется доступ ко всей организации.'));return;}
 const E=site113E,canEdit=site113Can('edit'),canPublish=site113Can('publish'),dis=canEdit?'':' disabled';
 let expanded='hero',notice='';
 if(!document.getElementById('site113-css')){
 const st=document.createElement('style');st.id='site113-css';st.textContent='#adm10-content .s113-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #dfe6ef;flex-wrap:wrap}.s113-row strong{font-size:14px;flex:1;min-width:120px}.s113-controls{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.s113-grip{cursor:grab;color:#63748b}.s113-row.s113-over{outline:2px solid #17477d;outline-offset:-2px}.s113-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:12px 0 16px}.s113-form label{display:grid;gap:5px;font-size:14px;font-weight:650}.s113-form input,.s113-form textarea,.s113-form select{font:inherit;font-weight:400;border:1px solid #dfe6ef;border-radius:8px;padding:8px 10px;width:100%;min-width:0;background:#fff;color:#192b42;box-sizing:border-box}.s113-form select[multiple]{min-height:100px}.s113-wide{grid-column:1/-1}.s113-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.s113-muted{color:#63748b;font-size:13px}.s113-actions button:disabled,.s113-controls button:disabled{opacity:.45;cursor:not-allowed}.s113-history{padding:10px 0;border-bottom:1px solid #dfe6ef}@media(max-width:720px){.s113-form{grid-template-columns:1fr}.s113-row{gap:7px}}';document.head.append(st);}
 const editAllowed=()=>site113Can('edit');
 const button=(label,attr,disabled=false)=>'<button type="button" class="adm10-btn" '+attr+(disabled?' disabled':'')+'>'+E(label)+'</button>';
 const field=(label,key,value,type='text',extra='')=>'<label>'+E(label)+'<input data-field="'+key+'" type="'+type+'" value="'+E(value)+'" '+extra+dis+'></label>';
 const select=(label,key,rows,selected,multi=false)=>'<label class="s113-wide">'+E(label)+'<select data-field="'+key+'" '+(multi?'multiple size="5"':'')+dis+'>'+(!multi?'<option value="">По умолчанию / без закрепления</option>':'')+rows.map(([id,n])=>'<option value="'+E(id)+'" '+((multi?selected.includes(id):selected===id)?'selected':'')+'>'+E(n)+'</option>').join('')+'</select></label>';
 const profiles=type=>dir86Data.filter(x=>x.type===type&&!x.demo&&!/^(demo-|example$)/.test(x.status||'')&&x.verified===true&&x.approved===true&&x.published===true&&x.communityVerified===true&&x.name&&x.desc&&x.cat&&(typeof ent103Visible!=='function'||ent103Visible(x))).map(x=>[x.id,x.name]);
 const events=()=>home95PickEvents(ev91Data,{...site113Default,eventCount:1000}).map(x=>[x.id,x.title]);
 const news=()=>news92.filter(x=>news92Public(x)&&!x.demo&&(!x.date||new Date(x.date)<=new Date())).map(x=>[x.id,x.title]);
 const metrics=()=>org94Metrics.filter(x=>x.verified&&x.published&&x.period&&x.source).map(x=>[x.id,x.title+' · '+x.period]);
 function fields(k){
 const d=site113Draft;let html='';
 if(k==='hero'){html='<label class="s113-wide">Описание первого экрана<textarea data-field="heroDescription" maxlength="400" rows="3"'+dis+' placeholder="Утвержденное описание по умолчанию">'+E(d.heroDescription)+'</textarea></label>'+select('Фото из медиатеки — ПК','heroPhoto',site113PhotoRows().map(x=>[x.id,x.name]),d.heroPhoto)+select('Фото из медиатеки — мобильная версия (необязательно)','heroPhotoMobile',site113PhotoRows().map(x=>[x.id,x.name]),d.heroPhotoMobile||'')+adm10Note('Исходное фото сохраняется, пока не выбрано согласованное фото. Слоган и кнопки не меняются.');}
 if(d.titles[k]!==undefined)html+=field('Заголовок','title:'+k,d.titles[k],'text','maxlength="100"');
 if(k==='scenarios')html+=d.scenarios.map((x,j)=>field('Сценарий '+(j+1),'scenario:'+j+':0',x[0],'text','maxlength="90"')+field('Подпись','scenario:'+j+':1',x[1],'text','maxlength="90"')).join('');
 if(k==='people'||k==='companies')html+=field('Количество карточек (общее)','profileCount',d.profileCount,'number','min="1" max="10"')+field('Ротация, дней','rotationDays',d.rotationDays,'number','min="1" max="90"')+field('Приоритет новых, дней','newDays',d.newDays,'number','min="0" max="365"')+select('Закрепленные профили (Ctrl / Cmd для нескольких)',''+(k==='people'?'pinnedPeople':'pinnedCompanies'),profiles(k),k==='people'?d.pinnedPeople:d.pinnedCompanies,true)+adm10Note('В подборку попадают только согласованные и опубликованные профили.');
 if(k==='events')html+=field('Количество мероприятий','eventCount',d.eventCount,'number','min="1" max="8"')+select('Закрепленные мероприятия','pinnedEvents',events(),d.pinnedEvents,true);
 if(k==='news')html+=field('Количество дополнительных публикаций','newsCount',d.newsCount,'number','min="0" max="8"')+select('Главная публикация','pinnedNews',news(),d.pinnedNews);
 if(k==='metrics')html+=select('Показатели (пусто — автоматический отбор)','metricIds',metrics(),d.metricIds,true)+adm10Note('Показываются до 4 подтвержденных показателей с периодом и источником. Если данных нет, блок скрыт.');
 if(k==='join')html+=adm10Note('Утвержденные текст и кнопки сохраняются. Можно менять положение и видимость блока.');
 return '<div class="s113-form">'+html+'</div>';
 }
 function render(){
 const d=site113Draft,changed=!site113Equal(d,site113Published);
 const actions='<div class="s113-actions">'+button('Предпросмотр','data-action="preview"',!canEdit)+button('Опубликовать','data-action="publish"',!canPublish||!changed)+button('Отменить изменения','data-action="discard"',!canEdit||!changed)+button('Вернуть исходные настройки','data-action="reset"',!canEdit)+'</div>';
 el.innerHTML=site114Nav()+adm10Panel('Главная страница','<p class="s113-muted" role="status">'+E(notice|| (changed?'Есть неопубликованные изменения.':'Черновик совпадает с опубликованной версией.'))+'</p>'+adm10Note('Изменения действуют только в текущем сеансе. Перетаскивайте блоки или используйте стрелки. Дизайн не изменяется.')+actions+d.order.map((k,j)=>'<div class="s113-row" data-block="'+k+'"><span class="s113-grip" '+(canEdit?'draggable="true"':'')+' data-grip="'+k+'" title="Перетащить">☰</span><strong>'+E(site113Labels[k])+'</strong><span class="s113-muted">'+(d.hidden.includes(k)?'Скрыт':'Виден')+'</span><div class="s113-controls">'+button('↑','data-move="-1" aria-label="Выше"',!canEdit||j===0)+button('↓','data-move="1" aria-label="Ниже"',!canEdit||j===d.order.length-1)+button(d.hidden.includes(k)?'Показать':'Скрыть','data-action="toggle"',!canEdit)+button(expanded===k?'Свернуть':'Настроить','data-action="expand"')+'</div></div>'+(expanded===k?fields(k):'')).join('')+actions)+adm10Panel('История публикаций',site113History.length?site113History.map((x,j)=>'<div class="s113-history"><strong>'+E(new Date(x.at).toLocaleString('ru-RU'))+'</strong><p class="s113-muted">'+E(x.actor)+'</p>'+button('Восстановить в черновик','data-restore="'+j+'"',!canEdit)+'</div>').join(''):adm10Note('Публикаций в текущем сеансе пока нет.'))+adm10Panel('Другие настройки сайта',adm10Note('Содержание разделов и SEO доступны в соседних вкладках.')+adm10Btn('documents.html','Документы')+' '+adm10Btn('index.html','Главная'));
 }
 function saveField(t){
 if(!editAllowed())return;const key=t.dataset.field;if(!key)return;
 let v=t.multiple?[...t.selectedOptions].map(x=>x.value):t.value;
 if(t.type==='number'){if(v===''||!t.checkValidity())return;v=Number(v);}
 if(key.startsWith('title:')){if(!v.trim())return;site113Draft.titles[key.split(':')[1]]=v;}
 else if(key.startsWith('scenario:')){if(!v.trim())return;const [,j,c]=key.split(':');site113Draft.scenarios[+j][+c]=v;}
 else site113Draft[key]=v;
 // Do not rerender on typing. Keep the two action bars in sync.
 el.querySelectorAll('[data-action="publish"]').forEach(b=>b.disabled=!site113Can('publish')||site113Equal(site113Draft,site113Published));
 el.querySelectorAll('[data-action="discard"]').forEach(b=>b.disabled=!editAllowed()||site113Equal(site113Draft,site113Published));
 const status=el.querySelector('[role=status]');if(status)status.textContent=site113Equal(site113Draft,site113Published)?'Черновик совпадает с опубликованной версией.':'Есть неопубликованные изменения.';
 }
 el.oninput=e=>{if(e.target.matches('[data-field]')&&e.target.tagName!=='SELECT')saveField(e.target);};
 el.onchange=e=>{if(e.target.matches('[data-field]'))saveField(e.target);};
 el.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const act=b.dataset.action,k=b.closest('[data-block]')?.dataset.block;
 if(act==='expand'){expanded=expanded===k?'':k;render();return;}
 if(b.dataset.restore!==undefined&&editAllowed()){const item=site113History[Number(b.dataset.restore)];if(item){site113Draft=site113Copy(item.settings);notice='Версия восстановлена в черновик.';render();}return;}
 if(act==='publish'){if(!site113Can('publish')||site113Equal(site113Draft,site113Published))return;site113History.unshift({at:new Date().toISOString(),actor:acl102User()?.name||'Учебный пользователь',settings:site113Copy(site113Published)});site113Published=site113Copy(site113Draft);acl102Log('Управление сайтом','Опубликованы настройки главной');notice='Настройки опубликованы в текущем сеансе.';render();return;}
 if(!editAllowed())return;
 if(act==='preview'){go('index.html?home-preview=1');return;}
 if(act==='discard'){site113Draft=site113Copy(site113Published);notice='Черновик отменен.';}
 if(act==='reset'){site113Draft=site113Copy(site113Default);notice='Исходные настройки восстановлены в черновике.';}
 if(act==='toggle'&&k){if(site113Draft.hidden.includes(k))site113Draft.hidden=site113Draft.hidden.filter(x=>x!==k);else site113Draft.hidden.push(k);}
 if(b.dataset.move&&k)site113Move(site113Draft,k,site113Draft.order.indexOf(k)+Number(b.dataset.move));
 render();
 };
 let dragged='';
 el.ondragstart=e=>{const k=e.target.closest('[data-grip]')?.dataset.grip;if(!k||!editAllowed())return;dragged=k;e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='move';};
 el.ondragover=e=>{const row=e.target.closest('[data-block]');if(!dragged||!row||!editAllowed())return;e.preventDefault();el.querySelectorAll('.s113-over').forEach(x=>x.classList.remove('s113-over'));row.classList.add('s113-over');};
 el.ondrop=e=>{const row=e.target.closest('[data-block]');if(!dragged||!row||!editAllowed())return;e.preventDefault();site113Move(site113Draft,dragged,site113Draft.order.indexOf(row.dataset.block));dragged='';render();};
 el.ondragend=()=>{dragged='';el.querySelectorAll('.s113-over').forEach(x=>x.classList.remove('s113-over'));};
 render();
}
