/* 10.2.1 — demonstration of access rules, not authentication or security. */
const acl102Actions=[['read','Просмотр'],['create','Создание'],['edit','Изменение'],['delete','Удаление'],['publish','Публикация'],['export','Экспорт'],['sensitive','Закрытые данные']];
const acl102Scopes=[['none','Нет доступа'],['all','Вся организация'],['direction','Свое направление'],['assigned','Назначенные записи']];
const acl102Sections=adm10Nav.map(x=>[x[0],x[1]]);
const acl102Directions=['Членство','Комитеты','Защита бизнеса','Наставничество','Деловой консьерж','Мероприятия','Администрация','Бизнес-медиа','Проекты'];
const acl102Grant=(scope='all',actions=['read'])=>Object.fromEntries(actions.map(a=>[a,scope]));
const acl102Role=(id,name,grants)=>({id,name,grants,builtin:true});
const acl102All=Object.fromEntries(acl102Sections.map(([k])=>[k,acl102Grant('all',acl102Actions.map(x=>x[0]))]));
const acl102Read=Object.fromEntries(acl102Sections.filter(([k])=>k!=='settings').map(([k])=>[k,acl102Grant()]));
const acl102Work=(section,scope='direction')=>({desk:acl102Grant(),tasks:acl102Grant(scope,['read','create','edit']),requests:acl102Grant(scope,['read','create','edit']),directory:acl102Grant(),[section]:acl102Grant(scope,['read','create','edit']),analytics:acl102Grant(scope)});
const acl102Roles=[
 acl102Role('super','Суперадминистратор',acl102All),
 acl102Role('head','Руководитель организации',acl102Read),
 acl102Role('directorate','Исполнительная дирекция',{...acl102Read,tasks:acl102Grant('all',['read','create','edit']),requests:acl102Grant('all',['read','create','edit']),directory:acl102Grant('all',['read','create','edit']),membership:acl102Grant('all',['read','create','edit']),committees:acl102Grant('all',['read','create','edit','publish']),mentoring:acl102Grant('all',['read','create','edit','publish']),concierge:acl102Grant('all',['read','create','edit']),events:acl102Grant('all',['read','create','edit','publish','export']),projects:acl102Grant('all',['read','create','edit','publish']),media:acl102Grant('all',['read','create','edit','publish'])}),
 acl102Role('committee','Председатель комитета',{...acl102Work('committees'),events:acl102Grant('direction',['read','create','edit','export']),projects:acl102Grant('direction',['read'])}),
 acl102Role('legal','Специалист по защите бизнеса',{...acl102Work('legal'),requests:acl102Grant('direction',['read','create','edit','sensitive'])}),
 acl102Role('concierge','Деловой консьерж',acl102Work('concierge')),
 acl102Role('mentor','Координатор наставничества',acl102Work('mentoring')),
 acl102Role('organizer','Организатор мероприятий',{...acl102Work('events'),events:acl102Grant('assigned',['read','create','edit','export'])}),
 acl102Role('project-lead','Руководитель проекта',{...acl102Work('projects'),projects:acl102Grant('assigned',['read','edit'])}),
 acl102Role('editor','Редактор',{desk:acl102Grant(),directory:acl102Grant(),tasks:acl102Grant('direction',['read','create','edit']),requests:acl102Grant('direction',['read','edit']),media:acl102Grant('all',['read','create','edit']),site:acl102Grant('all',['read','edit','publish'])}),
 acl102Role('analyst','Аналитик',{desk:acl102Grant(),analytics:acl102Grant('all',['read','export'])})
];
const acl102Users=[
 {id:'super-demo',name:'Учебный администратор',roles:['super'],active:true,personId:'',directions:[],committees:[],owner:''},
 {id:'director-demo',name:'Учебная дирекция',roles:['directorate'],active:true,personId:'',directions:['Администрация','Членство'],committees:[],owner:'Дирекция'},
 {id:'committee-demo',name:'Учебный председатель',roles:['committee'],active:true,personId:'',directions:['Комитеты'],committees:['committee-mentoring'],owner:'Сотрудник 3'},
 {id:'legal-demo',name:'Учебный специалист защиты',roles:['legal'],active:true,personId:'',directions:['Защита бизнеса'],committees:[],owner:'Сотрудник 2'},
 {id:'concierge-demo',name:'Учебный консьерж',roles:['concierge'],active:true,personId:'',directions:['Деловой консьерж'],committees:[],owner:'Консьерж 1'},
 {id:'mentor-demo',name:'Учебный координатор наставничества',roles:['mentor'],active:true,personId:'',directions:['Наставничество'],committees:[],owner:'Координатор наставничества'},
 {id:'organizer-demo',name:'Учебный организатор',roles:['organizer'],active:true,personId:'',directions:['Мероприятия'],committees:[],owner:'Организатор'},
 {id:'project-demo',name:'Учебный руководитель проекта',roles:['project-lead'],active:true,personId:'',directions:['Проекты'],committees:[],owner:'Руководитель проекта'},
 {id:'editor-demo',name:'Учебный редактор',roles:['editor'],active:true,personId:'',directions:['Бизнес-медиа'],committees:[],owner:''},
 {id:'analyst-demo',name:'Учебный аналитик',roles:['analyst'],active:true,personId:'',directions:[],committees:[],owner:''}
];
let acl102Current='super-demo',acl102Seq=0;
const acl102Audit=[];
const acl102User=()=>acl102Users.find(u=>u.id===acl102Current);
const acl102Log=(action,detail)=>acl102Audit.unshift({at:new Date().toISOString(),actor:acl102Current,action,detail});
function acl102ScopesFor(user,section,action,roles=acl102Roles){
 if(!user?.active)return [];
 return [...new Set(user.roles.map(id=>roles.find(r=>r.id===id)?.grants?.[section]?.[action]).filter(s=>s&&s!=='none'))];
}
function acl102Can(user,section,action='read',record=null,roles=acl102Roles){
 const scopes=acl102ScopesFor(user,section,action,roles);
 if(action==='sensitive'&&!acl102Can(user,section,'read',record,roles))return false;
 if(!record)return scopes.length>0;
 return scopes.some(scope=>scope==='all'||scope==='direction'&&!!record.direction&&user.directions.includes(record.direction)&&(record.direction!=='Комитеты'||!!record.committee&&user.committees.includes(record.committee))||scope==='assigned'&&((record.assigneeId&&record.assigneeId===user.id)||record.collaboratorIds?.includes(user.id)||(!record.assigneeId&&user.owner&&record.owner===user.owner)));
}
const acl102Allowed=(s,a='read',r=null)=>acl102Can(acl102User(),s,a,r);
function acl102RequestContext(r){return {direction:adm10Dir(r),committee:r.committeeId||r.committee||((adm10Dir(r)==='Комитеты'&&String(r.target||'').startsWith('committee-'))?r.target:''),owner:r.owner,assigneeId:r.assigneeId,collaboratorIds:r.collaboratorIds||[]}}
function acl102TaskContext(t){const r=dir86Queue.find(x=>x.id===t.request);return {...(r?acl102RequestContext(r):{}),direction:t.direction||(r?adm10Dir(r):''),committee:t.committee||(r?acl102RequestContext(r).committee:''),owner:t.owner,assigneeId:t.assigneeId}}
const acl102Requests=()=>dir86Queue.filter(r=>typeof req104Can==='function'?req104Can(r):acl102Allowed('requests','read',acl102RequestContext(r)));
const acl102Tasks=()=>adm10Tasks.filter(t=>{const r=dir86Queue.find(x=>x.id===t.request);return acl102Allowed('tasks','read',acl102TaskContext(t))&&(typeof e110TaskGate!=='function'||e110TaskGate(t))&&(typeof p111TaskGate!=='function'||p111TaskGate(t))&&(typeof l107TaskGate!=='function'||l107TaskGate(t))&&(!r||typeof req104Sensitive!=='function'||(!req104Sensitive(r)&&adm10Dir(r)!=='Комитеты'&&adm10Dir(r)!=='Деловой консьерж')||req104Can(r));});
const acl102IsSuper=()=>acl102User()?.active&&acl102User().roles.includes('super');
function acl102Setup(){
 const st=document.createElement('style');st.textContent='.acl102-switch{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}.acl102-switch select{max-width:245px}.acl102-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.acl102-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.acl102-form label{display:grid;gap:6px;font-size:13px;font-weight:650}.acl102-wide{grid-column:1/-1}.acl102-form input,.acl102-form select{width:100%;min-width:0;box-sizing:border-box}.acl102-checks{display:flex;flex-wrap:wrap;gap:8px 16px}.acl102-checks label{display:flex;align-items:center;gap:6px;font-weight:500}.acl102-checks input{width:auto;min-width:0;flex:none}.acl102-matrix select{width:100%;min-width:104px;padding:7px 4px;font-size:11px}.acl102-matrix th{white-space:nowrap}.acl102-error{color:#9e342b;font-size:13px}.acl102-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.acl102-grid a{padding:14px;border:1px solid #dfe6ef;border-radius:10px;background:#fff}.acl102-grid strong{display:block;color:#17477d}.acl102-grid small{display:block;margin-top:5px}@media(max-width:680px){.acl102-form,.acl102-grid{grid-template-columns:1fr}}';document.head.append(st);
}
function acl102Switch(root){
 const host=root.querySelector('.adm10-top');if(!host)return;
 const e=adm10E,w=document.createElement('div');w.className='acl102-switch';w.innerHTML='<label for="acl102-user-switch">Режим просмотра (учебный)</label><select id="acl102-user-switch">'+acl102Users.filter(x=>x.active).map(x=>'<option value="'+e(x.id)+'" '+(x.id===acl102Current?'selected':'')+'>'+e(x.name)+'</option>').join('')+'</select>';host.append(w);
 w.querySelector('select').onchange=ev=>{const target=acl102Users.find(u=>u.id===ev.target.value&&u.active);if(!target)return;acl102Log('Переключение режима',target.name);acl102Current=target.id;adm10Init()};
}
function acl102Settings(el){
 const e=adm10E,q=params(),tab=q.get('tab')||'users',uid=q.get('user'),rid=q.get('role');
 const link=(t,extra='')=>'admin.html?section=settings&tab='+t+extra;
 const tabs='<div class="acl102-tabs">'+(typeof cfg151Tabs!=='undefined'?cfg151Tabs:[['users','Пользователи'],['roles','Роли и права'],['audit','Журнал'],['test','Проверка разрешений']]).map(([id,t])=>adm10Btn(link(id),t)).join('')+'</div>';
 const choices=(rows,selected)=>rows.map(([id,n])=>'<option value="'+e(id)+'" '+(id===selected?'selected':'')+'>'+e(n)+'</option>').join('');
 const checks=(name,rows,selected=[])=>'<div class="acl102-checks">'+rows.map(([id,n])=>'<label><input type="checkbox" name="'+name+'" value="'+e(id)+'" '+(selected.includes(id)?'checked':'')+'>'+e(n)+'</label>').join('')+'</div>';
 const field=(n,label,v='')=>'<label>'+label+'<input name="'+n+'" required maxlength="100" value="'+e(v)+'"></label>';
 const note=adm10Note('Учебная модель. Все учетные записи вымышлены, паролей нет. Изменения не сохраняются после перезагрузки. Переключатель режима не является входом в систему.');
 el.innerHTML=tabs+note+'<div id="acl102-body"></div>';const body=el.querySelector('#acl102-body');
 if(!acl102IsSuper()){body.innerHTML=adm10Panel('Настройки недоступны',adm10Note('Для редактирования учебных ролей переключитесь на учебного администратора.'));return;}
 if(['structure','catalogs','processes','notifications','integrations','audit'].includes(tab)&&typeof cfg151Render==='function'){cfg151Render(body,tab);return;}
 if(tab==='users'){
  if(uid||q.get('new')==='1'){
   const u=acl102Users.find(x=>x.id===uid);if(uid&&!u){body.innerHTML=adm10Note('Учетная запись не найдена.');return;}
   if(u?.id==='super-demo'){body.innerHTML=adm10Panel(u.name,adm10Note('Защищенная учебная учетная запись, необходимая для возврата в режим администратора. Ее роли и активность не изменяются.'));return;}
   body.innerHTML=adm10Panel(u?'Редактирование учетной записи':'Новая учебная учетная запись','<form id="acl102-account" class="acl102-form">'+field('name','Учебное имя',u?.name)+'<label>Существующий учебный профиль человека<select name="person"><option value="">Не связан</option>'+choices(dir86Data.filter(p=>p.type==='people'&&p.status?.startsWith('demo-')).map(p=>[p.id,p.name]),u?.personId)+'</select></label><div class="acl102-wide"><strong>Роли</strong>'+checks('roles',acl102Roles.map(r=>[r.id,r.name]),u?.roles||[])+'</div><div class="acl102-wide"><strong>Направления</strong>'+checks('directions',acl102Directions.map(x=>[x,x]),u?.directions||[])+'</div><div class="acl102-wide"><strong>Комитеты</strong>'+checks('committees',com87Data.map(c=>[c.id,c.name]),u?.committees||[])+'</div><label>Исполнитель в текущих учебных данных<select name="owner"><option value="">Не назначен</option>'+choices([...new Set([...adm10Tasks.map(t=>t.owner),...dir86Queue.map(r=>r.owner)].filter(x=>x&&x!=='Не назначен'))].map(x=>[x,x]),u?.owner)+'</select></label><div>'+checks('active',[['yes','Активна']],!u||u.active?['yes']:[])+'</div><div class="acl102-wide acl102-error" role="alert"></div><div class="acl102-wide"><button class="adm10-btn" type="submit">Сохранить</button> '+adm10Btn(link('users'),'Отмена')+'</div></form>');
   body.querySelector('form').onsubmit=ev=>{ev.preventDefault();if(!acl102IsSuper())return;const f=new FormData(ev.target),name=String(f.get('name')||'').trim(),roles=f.getAll('roles'),personId=String(f.get('person')||'');if(!name||!roles.length||personId&&acl102Users.some(x=>x!==u&&x.personId===personId)){body.querySelector('.acl102-error').textContent='Укажите имя и хотя бы одну роль. Учебный профиль не должен быть связан с другой учетной записью.';return;}const x=u||{id:'account-demo-'+(++acl102Seq)};Object.assign(x,{name,roles,personId,directions:f.getAll('directions'),committees:f.getAll('committees'),owner:String(f.get('owner')||''),active:f.has('active')});if(!u)acl102Users.push(x);acl102Log(u?'Изменена учетная запись':'Создана учетная запись',x.id);go(link('users'));};return;
  }
  body.innerHTML=adm10Panel('Учетные записи',adm10Btn(link('users','&new=1'),'Добавить учебную учетную запись')+acl102Users.map(u=>'<div class="adm10-row"><div><strong>'+e(u.name)+'</strong><small>'+e(u.roles.map(id=>acl102Roles.find(r=>r.id===id)?.name||id).join(' · '))+'</small><small>'+e((u.active?'Активна':'Отключена')+(u.personId?' · '+(profile953Find(u.personId)?.name||u.personId):' · Без привязки к человеку'))+'</small></div>'+adm10Btn(link('users','&user='+encodeURIComponent(u.id)),'Карточка')+'</div>').join(''));return;
 }
 if(tab==='roles'){
  if(rid||q.get('new')==='1'){
   const role=acl102Roles.find(r=>r.id===rid);if(rid&&!role){body.innerHTML=adm10Note('Роль не найдена.');return;}
   const locked=role?.id==='super';const options=(scope)=>choices(acl102Scopes,scope||'none');
   body.innerHTML=adm10Panel(role?'Матрица разрешений':'Новая роль','<form id="acl102-role"><div class="acl102-form">'+field('name','Название роли',role?.name)+'</div><div class="adm10-scroll"><table class="adm10-table acl102-matrix"><thead><tr><th>Раздел</th>'+acl102Actions.map(([a,t])=>'<th>'+e(t)+'</th>').join('')+'</tr></thead><tbody>'+acl102Sections.map(([s,t])=>'<tr><th>'+e(t)+'</th>'+acl102Actions.map(([a,n])=>'<td><select aria-label="'+e(t+' — '+n)+'" name="'+s+'_'+a+'" '+(locked?'disabled':'')+'>'+options(role?.grants?.[s]?.[a])+'</select></td>').join('')+'</tr>').join('')+'</tbody></table></div>'+adm10Note('Разрешения нескольких ролей складываются по каждому действию и области. Отдельное разрешение «Закрытые данные» не заменяет право просмотра.')+'<div class="acl102-error" role="alert"></div>'+(locked?adm10Note('Роль суперадминистратора защищена от изменений.'):'<button type="submit" class="adm10-btn">Сохранить роль</button>')+' '+adm10Btn(link('roles'),'К ролям')+'</form>');
   body.querySelector('form').onsubmit=ev=>{ev.preventDefault();if(locked||!acl102IsSuper())return;const f=new FormData(ev.target),name=String(f.get('name')||'').trim();if(!name||acl102Roles.some(x=>x!==role&&x.name.toLowerCase()===name.toLowerCase())){body.querySelector('.acl102-error').textContent='Название должно быть уникальным.';return;}const grants={};for(const [s] of acl102Sections){grants[s]={};for(const [a] of acl102Actions){const v=f.get(s+'_'+a);if(acl102Scopes.some(x=>x[0]===v)&&v!=='none')grants[s][a]=v;}}const r=role||{id:'role-demo-'+(++acl102Seq),builtin:false};Object.assign(r,{name,grants});if(!role)acl102Roles.push(r);acl102Log(role?'Изменена роль':'Создана роль',r.id);go(link('roles'));};return;
  }
  body.innerHTML=adm10Panel('Роли и разрешения',adm10Btn(link('roles','&new=1'),'Создать роль')+acl102Roles.map(r=>'<div class="adm10-row"><div><strong>'+e(r.name)+'</strong><small>'+e((r.builtin?'Базовая':'Пользовательская')+' · '+acl102Users.filter(u=>u.roles.includes(r.id)).length+' учетных записей')+'</small></div>'+adm10Btn(link('roles','&role='+encodeURIComponent(r.id)),'Матрица')+'</div>').join(''));return;
 }
 if(tab==='audit'){body.innerHTML=adm10Panel('Журнал учебных действий',acl102Audit.length?acl102Audit.map(r=>'<div class="adm10-row"><div><strong>'+e(r.action)+'</strong><small>'+e(r.actor+' · '+r.detail)+'</small></div><small>'+e(new Date(r.at).toLocaleString('ru-RU'))+'</small></div>').join(''):adm10Note('Действий пока нет.'));return;}
 if(tab==='test'){
  body.innerHTML=adm10Panel('Проверка разрешения','<div class="acl102-form" id="acl102-test"><label>Учетная запись<select name="user">'+choices(acl102Users.map(x=>[x.id,x.name]))+'</select></label><label>Раздел<select name="section">'+choices(acl102Sections)+'</select></label><label>Действие<select name="action">'+choices(acl102Actions)+'</select></label><label>Направление тестовой записи<select name="direction"><option value="">Не указано</option>'+choices(acl102Directions.map(x=>[x,x]))+'</select></label><label>Комитет тестовой записи<select name="committee"><option value="">Не указан</option>'+choices(com87Data.map(c=>[c.id,c.name]))+'</select></label><label>Назначено пользователю<select name="assigned"><option value="">Нет</option><option value="yes">Да</option></select></label><div class="acl102-wide" id="acl102-result" role="status"></div></div>');const f=body.querySelector('#acl102-test'),get=n=>f.querySelector('[name="'+n+'"]').value,run=()=>{const u=acl102Users.find(x=>x.id===get('user')),s=get('section'),a=get('action'),r={direction:get('direction'),committee:get('committee'),assigneeId:get('assigned')==='yes'?u.id:''};const allowed=acl102Can(u,s,a,r);f.querySelector('#acl102-result').textContent=(allowed?'Разрешено':'Запрещено')+' · Области действия: '+(acl102ScopesFor(u,s,a).map(v=>acl102Scopes.find(x=>x[0]===v)?.[1]).join(', ')||'нет')};f.querySelectorAll('select').forEach(x=>x.onchange=run);run();return;
 }
 body.innerHTML=adm10Note('Раздел не найден.');
}
