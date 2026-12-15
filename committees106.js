/* 10.6.1 — committee workspace, session-only. */
const c106E=adm10E;
const c106Types=['Функциональный','Отраслевой','Смешанный'];
const c106Roles=['Руководитель','Заместитель','Участник','Эксперт'];
const c106URL=(id='',view='overview')=>adm10Link('committees',id?'&id='+encodeURIComponent(id)+'&view='+view:'&tab='+view);
const c106Ctx=c=>({direction:'Комитеты',committee:c.id});
const c106Can=(c,a='read')=>acl102Allowed('committees',a,c106Ctx(c));
const c106Admin=(a='edit')=>acl102ScopesFor(acl102User(),'committees',a).includes('all');
const c106Find=id=>com87Data.find(c=>c.id===id);
const c106Dir=()=>acl102ScopesFor(acl102User(),'directory','read').includes('all');
const c106Person=id=>dir86Data.find(p=>p.id===id&&p.type==='people');
const c106Name=id=>c106Dir()?c106Person(id)?.name||'Не сопоставлен':'Профиль недоступен';
const c106Rows=()=>com87Data.filter(c=>c106Can(c));
const c106Roster=c=>c.adminRoster??=[];
const c106Active=c=>c106Roster(c).filter(x=>!x.end&&m105Active(x.personId));
const c106Tasks=c=>acl102Tasks().filter(t=>acl102TaskContext(t).committee===c.id);
const c106Requests=c=>acl102Requests().filter(r=>adm10Dir(r)==='Комитеты'&&acl102RequestContext(r).committee===c.id);
const c106Events=c=>ev91Data.filter(x=>x.committee===c.id&&(x.state==='Опубликовано'||(typeof e110Can==='function'?e110Can(x):acl102Allowed('events','read',{direction:'Мероприятия',committee:c.id,owner:x.org}))));
const c106News=c=>news92.filter(x=>(x.links||[]).includes(c.id)&&(news92Public(x)||acl102Allowed('media','read',{direction:'Бизнес-медиа',owner:x.owner})));
const c106Projects=c=>typeof p111Rows==='function'?p111Rows().filter(p=>p111Committees(p).includes(c.id)).map(p=>({...p,name:p111Title(p),url:p111Card(p),desc:p.sourceUnverified?'Статус уточняется':p.desc})):c.projects||[];
const c106Log=(c,action,detail)=>{(c.adminHistory??=[]).unshift({at:new Date().toISOString(),actor:acl102Current,action,detail});acl102Log('Комитет: '+action,c.id)};
const c106MemberVerified=r=>!!r.requesterId&&r.membership==='Подтверждено'&&!!r.membershipPeriodId&&r.membershipPeriodId===m105Active(r.requesterId)?.id;
const c106RequestGate=(r,action='read')=>adm10Dir(r)!=='Комитеты'||c106Admin('edit')||acl102ScopesFor(acl102User(),'requests',action).includes('all')||c106MemberVerified(r);
function c106ValidateRequest(candidate,old){
 if(adm10Dir(candidate)!=='Комитеты')return '';
 const c=c106Find(acl102RequestContext(candidate).committee);
 if(!c||!c106Can(c))return 'Выберите доступный комитет.';
 const active=m105Active(candidate.requesterId),admin=c106Admin('edit');
 if(admin){candidate.membership=active?'Подтверждено':candidate.requesterId?'Не подтверждено':'Не проверено';candidate.membershipPeriodId=active?.id||'';}
 else if(!old||candidate.requesterId!==old.requesterId||!c106MemberVerified(old))return 'Сначала администрация должна проверить членство заявителя.';
 if(!c106MemberVerified(candidate)&&!['Новый','Закрыт без результата'].includes(candidate.status))return 'Работа с комитетом доступна только после проверки действующего членства.';
 return '';
}
const c106Options=(rows,value,blank)=>m105Options(rows,value,blank);
const c106Table=(h,r)=>m105Table(h,r);
const c106Field=(k,v)=>m105Field(k,v);
const c106Input=(...a)=>m105Input(...a);
const c106Select=(...a)=>m105Select(...a);
const c106End=()=>m105FormEnd();
const c106Error=(f,s)=>m105Err(f,s);
const c106Row=(title,meta,link,label='Открыть')=>'<div class="adm10-row"><div><strong>'+c106E(title)+'</strong><small>'+c106E(meta||'')+'</small></div>'+(link?adm10Btn(link,label):'')+'</div>';
const c106Empty=()=>adm10Note('Нет доступных записей.');
const c106Profile=id=>{const p=c106Dir()&&c106Person(id);return p?'<div class="adm10-person">'+ent101Media(p)+'<a href="'+c106E(adm10Link('directory','&id='+encodeURIComponent(id)))+'">'+c106E(p.name)+'</a></div>':c106E(c106Name(id));};
function c106Sync(c){c.people=c106Active(c).map(x=>x.personId);}
function c106MembershipEnded(id,date){
 for(const c of com87Data)for(const r of c106Roster(c).filter(x=>x.personId===id&&!x.end)){r.end=date>r.start?date:r.start;r.endReason='Прекращение членства в Опоре';c106Log(c,'Выход из состава',r.personId+' · '+r.endReason);c106Sync(c);}
}
function c106Setup(){
 const st=document.createElement('style');st.textContent='.c106-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px}.c106-toolbar .active{background:#e8f0fc;border-color:#abc1df}.c106-label{display:block;font-size:14px;font-weight:700;margin:16px 0 6px}.c106-meta{display:grid;gap:8px}.c106-meta p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.c106-period{padding:10px 0;border-bottom:1px solid #dfe6ef}.c106-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;overflow:auto;min-width:560px}.c106-day{padding:6px;border:1px solid #dfe6ef;border-radius:6px;min-height:84px;font-size:12px;overflow-wrap:anywhere}.c106-day small{display:block;margin-bottom:6px}.c106-day a{display:block;color:#17477d;margin-bottom:4px}.c106-form select{min-width:0}.c106-form .m105-wide{min-width:0}.c106-form [hidden]{display:none!important}';document.head.append(st);
 for(const c of com87Data){c.adminRoster??=[];c.adminHistory??=[];c.adminMaterials??=[];c.adminDocs??=[];}
 // A fictional request, deliberately not yet checked by administration.
 if(!dir86Queue.some(r=>r.kind==='committee')){const c=com87Data[0];if(c)dir86Queue.push({id:Math.max(0,...dir86Queue.map(r=>Number(r.id)||0))+1,kind:'committee',committee:c.id,source:'Вручную',title:'Учебный запрос: вступление в комитет',purpose:'join',membership:'Не проверено',requesterId:'person-demo',status:'Новый',owner:'Не назначен',outcome:'',createdAt:new Date().toISOString(),history:[]});}
}
function c106Create(el){
 if(!c106Admin('create')){el.innerHTML=adm10Note('Создание доступно администрации.');return;}
 el.innerHTML=adm10Panel('Новый комитет','<form class="m105-form c106-form">'+c106Input('name','Название','','text','required maxlength="100"')+c106Select('type','Тип',c106Types.map(x=>[x,x]),c106Types[0])+'<label class="m105-wide">Описание<textarea name="desc" required maxlength="2000"></textarea></label><label class="m105-wide">Цели и задачи<textarea name="mission" maxlength="2000"></textarea></label>'+c106End()+'</form>'+adm10Note('Новый комитет создается как внутренний учебный черновик. На публичном сайте не появляется.'));
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();if(!c106Admin('create'))return;const name=f.elements.name.value.trim(),type=f.elements.type.value,desc=f.elements.desc.value.trim(),mission=f.elements.mission.value.trim();if(!name||!desc||!c106Types.includes(type)||com87Data.some(x=>x.name.trim().toLowerCase()===name.toLowerCase()))return c106Error(f,'Проверьте название, описание и тип. Комитет с таким названием не должен существовать.');let n=1;while(c106Find('committee-draft-'+n))n++;const c={id:'committee-draft-'+n,name,type,desc,mission,cats:[],people:[],projects:[],activity:[],results:[],adminDraft:true,adminRoster:[],adminHistory:[],adminMaterials:[],adminDocs:[]};if(!c106Can(c,'create')||!c106Can(c))return c106Error(f,'Нет разрешения.');com87Data.push(c);c106Log(c,'Создан комитет',name);go(c106URL(c.id));};
}
function c106Overview(el,rows,onlyList=false){
 const e=c106E,stats=onlyList?'':'<div class="adm10-metrics">'+[[rows.length,'Комитеты'],[new Set(rows.flatMap(c=>c106Active(c).map(p=>p.personId))).size,'Участники'],[rows.reduce((n,c)=>n+c106Projects(c).filter(p=>p.status==='В работе'||p.status==='Активный').length,0),'Активные проекты'],[rows.reduce((n,c)=>n+c106Requests(c).filter(r=>!req104Closed(r)).length,0),'Открытые обращения']].map(([n,s])=>'<div class="adm10-stat"><strong>'+n+'</strong><span>'+e(s)+'</span></div>').join('')+'</div>';
 el.innerHTML=stats+adm10Panel('Комитеты','<div class="adm10-filters"><input id="c106-search" type="search" placeholder="Название, руководитель"><select id="c106-type"><option value="">Все типы</option>'+c106Options(c106Types.map(t=>[t,t]),'')+'</select></div><div id="c106-rows"></div>');
 const render=()=>{const q=el.querySelector('#c106-search').value.toLowerCase(),type=el.querySelector('#c106-type').value;el.querySelector('#c106-rows').innerHTML=c106Table(['Комитет','Тип','Руководитель','Участники','Открытые обращения',''],rows.filter(c=>(!type||c.type===type)&&[c.name,c106Leader(c),c.desc].join(' ').toLowerCase().includes(q)).map(c=>['<a href="'+e(c106URL(c.id))+'">'+e(c.name)+'</a>'+(c.adminDraft?' <small>Черновик</small>':''),e(c.type),e(c106Leader(c)),String(c106Active(c).length),String(c106Requests(c).filter(r=>!req104Closed(r)).length),adm10Btn(c106URL(c.id),'Карточка')]));};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function c106Leader(c){const r=c106Active(c).find(x=>x.role==='Руководитель');return r?c106Name(r.personId):c106Roster(c).some(x=>x.role==='Руководитель')?'Не назначен':c.leader||'Не указан';}
function c106CardOverview(el,c){
 const e=c106E;
 el.innerHTML=adm10Panel(c.name,'<div class="ent101-fields">'+c106Field('Тип',e(c.type))+c106Field('Руководитель',e(c106Leader(c)))+c106Field('Участники',String(c106Active(c).length))+c106Field('Статус',c.adminDraft?'Внутренний черновик':'Исходный комитет')+'</div><div class="c106-meta"><strong class="c106-label">Описание</strong><p>'+e(c.desc||'—')+'</p><strong class="c106-label">Цели и задачи</strong><p>'+e(c.mission||'—')+'</p></div>'+(c.adminDraft?'':adm10Btn(c.id+'.html','Публичная страница')));
 // Public source text stays intact. Internal settings are kept separately.
 if(c106Admin()&&c106Can(c,'edit')){
  el.innerHTML+=adm10Panel('Внутренние настройки','<form class="m105-form c106-form">'+c106Input('goal','Рабочая цель',c.adminGoal||'','text','maxlength="240"')+'<label class="m105-wide">Рабочие заметки<textarea name="notes" maxlength="2000">'+e(c.adminNotes||'')+'</textarea></label>'+c106End()+'</form>');
  const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();if(!c106Admin()||!c106Can(c,'edit'))return;c.adminGoal=f.elements.goal.value.trim();c.adminNotes=f.elements.notes.value.trim();c106Log(c,'Изменены настройки','Рабочая цель и заметки');c106CardOverview(el,c);};
 }
 if(c.adminGoal||c.adminNotes)el.insertAdjacentHTML('beforeend',adm10Panel('Рабочая информация','<div class="c106-meta"><p>'+e(c.adminGoal||'')+'</p><p>'+e(c.adminNotes||'')+'</p></div>'));
}
function c106RosterChange(c,id,role,date,action,reason=''){
 if(!c106Can(c,'edit')||!c106Dir()||!c106Person(id)||!m105ValidDate(date)||date>task103Date())return 'Нет разрешения или неверная дата.';
 const active=c106Roster(c).find(x=>x.personId===id&&!x.end);
 if(action==='exit'){if(!active||date<active.start||!reason.trim())return 'Укажите дату не раньше начала участия и причину.';active.end=date;active.endReason=reason.trim();c106Log(c,'Исключен из состава',id+' · '+reason);}
 else{const period=m105Active(id);if(!period||date<period.start||!c106Roles.includes(role))return 'Участником может быть только действующий член Опоры. Проверьте дату и роль.';if(role==='Руководитель'&&c106Active(c).some(x=>x.personId!==id&&x.role===role))return 'Сначала измените роль действующего руководителя.';if(active){if(date<active.start)return 'Дата не может быть раньше начала участия.';if(active.role===role)return 'Роль уже назначена.';active.end=date;active.endReason='Изменение роли';}else if(c106Roster(c).some(x=>x.personId===id&&x.end&&x.end>date))return 'Дата пересекается с предыдущим периодом участия.';c106Roster(c).push({personId:id,role,start:date,end:'',endReason:'',actor:acl102Current});c106Log(c,active?'Изменена роль':'Добавлен участник',id+' · '+role);}
 c106Sync(c);return '';
}
function c106RosterView(el,c){
 const e=c106E,rows=c106Roster(c);
 el.innerHTML=adm10Panel('Состав',c106Table(['Человек','Роль','Начало','Окончание','Статус / причина'],rows.slice().reverse().map(x=>[c106Profile(x.personId),e(x.role),e(m105Date(x.start)),e(m105Date(x.end)),e(x.end?x.endReason||'Завершено':m105Active(x.personId)?'Действует':'Членство прекращено')])));
 if(!c106Can(c,'edit')||!c106Dir())return;
 const people=dir86Data.filter(p=>p.type==='people'&&m105Active(p.id)).map(p=>[p.id,p.name]),existing=c106Active(c).map(p=>[p.personId,c106Name(p.personId)]);
 el.innerHTML+=adm10Panel('Добавить участника / изменить роль','<form class="m105-form c106-form" id="c106-add">'+c106Select('person','Член Опоры',people,'','Выберите')+c106Select('role','Роль',c106Roles.map(x=>[x,x]),'Участник')+c106Input('date','Дата начала / смены роли',task103Date(),'date','required')+c106End()+'</form>')+adm10Panel('Завершить участие','<form class="m105-form c106-form" id="c106-exit">'+c106Select('person','Участник',existing,'','Выберите')+c106Input('date','Дата выхода',task103Date(),'date','required')+'<label class="m105-wide">Причина<textarea name="reason" required maxlength="1000"></textarea></label>'+c106End()+'</form>');
 for(const [id,action] of [['c106-add','add'],['c106-exit','exit']]){const f=el.querySelector('#'+id);f.onsubmit=ev=>{ev.preventDefault();const err=c106RosterChange(c,f.elements.person.value,f.elements.role?.value||'',f.elements.date.value,action,f.elements.reason?.value||'');if(err)return c106Error(f,err);c106RosterView(el,c);};}
}
function c106RequestView(el,rows,c){
 const e=c106E;
 el.innerHTML=adm10Panel('Обращения', (c&&c106Admin()&&acl102Allowed('requests','create')?adm10Btn(req104URL()+'&new=1&kind=committee&committee='+encodeURIComponent(c.id),'Создать обращение'):'')+adm10Note('Обработка после проверки действующего членства администрацией.')+c106Table(['Обращение','Комитет','Заявитель','Членство','Статус','Ответственный',''],rows.map(r=>['<a href="'+e(req104URL(r.id))+'">'+e(r.title)+'</a>',e(c106Find(acl102RequestContext(r).committee)?.name||'—'),e(c106Name(r.requesterId)),e(c106MemberVerified(r)?'Подтверждено':r.membership==='Не подтверждено'?'Не подтверждено':'Требует проверки'),e(req104Status(r)),e(req104Owner(r)),adm10Btn(req104URL(r.id),'Карточка')])));
}
function c106PlanRows(c){return [...c106Tasks(c).map(t=>({title:t.title,date:t.due?.slice(0,10)||'',type:'Задача',status:t.status,url:task103URL(t.id)})),...c106Events(c).map(x=>({title:x.title,date:x.date||'',type:'Мероприятие',status:x.state||'',url:typeof e110Can==='function'&&e110Can(x)?e110Card(x):ev91URL(x)})),...c106Projects(c).map(x=>({title:x.name,date:x.due||'',type:'Проект',status:x.status||'Статус не задан',url:x.url||''}))];}
function c106Plan(el,committees){
 const rows=committees.flatMap(c=>c106PlanRows(c).map(x=>({...x,committee:c.name})));
 el.innerHTML=adm10Panel('План работы','<div class="adm10-filters"><select id="c106-plan-view"><option value="list">Список</option><option value="calendar">Календарь</option></select><input id="c106-month" type="month" value="'+task103Date().slice(0,7)+'"></div><div id="c106-plan"></div>');
 const render=()=>{const view=el.querySelector('#c106-plan-view').value,month=el.querySelector('#c106-month').value,host=el.querySelector('#c106-plan');if(view==='list'){host.innerHTML=c106Table(['Дата','Активность','Тип','Комитет','Статус'],rows.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).map(x=>[c106E(m105Date(x.date)),x.url?adm10Btn(x.url,x.title):c106E(x.title),c106E(x.type),c106E(x.committee),c106E(x.status)]));return;}if(!/^\d{4}-\d{2}$/.test(month)){host.innerHTML=adm10Note('Выберите месяц.');return;}const first=new Date(month+'-01T00:00:00Z'),offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();host.innerHTML='<div class="adm10-scroll"><div class="c106-calendar">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<strong>'+x+'</strong>').join('')+'<div></div>'.repeat(offset)+Array.from({length:days},(_,i)=>{const d=month+'-'+String(i+1).padStart(2,'0');return '<div class="c106-day"><small>'+String(i+1)+'</small>'+rows.filter(x=>x.date===d).map(x=>x.url?'<a href="'+c106E(x.url)+'">'+c106E(x.title)+'</a>':'<div>'+c106E(x.title)+'</div>').join('')+'</div>';}).join('')+'</div></div>'+adm10Panel('Без срока',rows.filter(x=>!x.date).map(x=>c106Row(x.title,x.type,x.url)).join('')||c106Empty());};el.querySelectorAll('input,select').forEach(x=>x.onchange=render);render();
}
function c106TasksView(el,c){const rows=c106Tasks(c);el.innerHTML=adm10Panel('Задачи',(acl102Allowed('tasks','create',c106Ctx(c))?adm10Btn(task103URL()+'&new=1&link='+encodeURIComponent('committee:'+c.id),'Создать задачу'):'')+(rows.map(t=>task103Row(t,false)).join('')||c106Empty()));}
function c106Materials(el,c){
 const e=c106E,rows=c.adminMaterials||[];
 el.innerHTML=adm10Panel('Материалы для сайта',c106Table(['Заголовок','Статус','Автор','Дата','Комментарий'],rows.map(x=>[e(x.title),e(x.state),e(m105User(x.actor)),e(m105Date(x.at)),e(x.text)])))+adm10Panel('Связанные публикации',c106News(c).map(x=>c106Row(x.title,x.state,news92Public(x)?news92Link(x):adm10Link('media'))).join('')||c106Empty());
 if(c106Can(c,'edit'))el.innerHTML+=adm10Panel('Подготовить материал','<form class="m105-form c106-form" id="c106-material">'+c106Input('title','Заголовок','','text','required maxlength="160"')+'<label class="m105-wide">Текст / описание<textarea name="text" required maxlength="4000"></textarea></label>'+c106End()+'</form>'+adm10Note('Материал передается администрации. Самостоятельная публикация недоступна.'));
 if(c106Admin()&&c106Can(c,'edit'))el.innerHTML+=adm10Panel('Прием материалов',rows.filter(x=>x.state==='На рассмотрении').map(x=>'<div class="adm10-row"><strong>'+e(x.title)+'</strong><button class="adm10-btn" data-c106-accept="'+x.id+'">Принять в работу</button></div>').join('')||c106Empty())+adm10Panel('Публикация',adm10Note('Размещение на сайте производится через существующий редактор публикаций.')+(acl102Allowed('media','publish')?adm10Btn(adm10Link('media'),'Бизнес-медиа'):''));
 const f=el.querySelector('#c106-material');if(f)f.onsubmit=ev=>{ev.preventDefault();if(!c106Can(c,'edit'))return;const title=f.elements.title.value.trim(),text=f.elements.text.value.trim();if(!title||!text)return c106Error(f,'Заполните заголовок и текст.');rows.push({id:rows.length+1,title,text,state:'На рассмотрении',actor:acl102Current,at:new Date().toISOString()});c106Log(c,'Передан материал',title);c106Materials(el,c);};
 el.querySelectorAll('[data-c106-accept]').forEach(b=>b.onclick=()=>{if(!c106Admin()||!c106Can(c,'edit'))return;const r=rows.find(x=>String(x.id)===b.dataset.c106Accept&&x.state==='На рассмотрении');if(r){r.state='Принят в работу';c106Log(c,'Материал принят',r.title);c106Materials(el,c);}});
}
function c106Docs(el,c){
 if(typeof site115LinkedPanel==='function'){site115LinkedPanel(el,'committee',c);return;}
 const e=c106E,rows=c.adminDocs||[];
 el.innerHTML=adm10Panel('Документы',c106Table(['Название','Тип','Добавил','Дата','Примечание'],rows.map(x=>[e(x.title),e(x.type),e(m105User(x.actor)),e(m105Date(x.at)),e(x.note)]))+adm10Note('В учебной версии — только описания документов; загрузки файлов и публикации нет.'));
 if(!c106Can(c,'edit'))return;
 el.innerHTML+=adm10Panel('Добавить запись','<form class="m105-form c106-form">'+c106Input('title','Название','','text','required maxlength="160"')+c106Select('type','Тип',[['Внутренний','Внутренний'],['Для публикации','Для публикации']],'Внутренний')+'<label class="m105-wide">Примечание<textarea name="note" maxlength="1000"></textarea></label>'+c106End()+'</form>');
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();if(!c106Can(c,'edit'))return;const title=f.elements.title.value.trim(),type=f.elements.type.value;if(!title||!['Внутренний','Для публикации'].includes(type))return c106Error(f,'Проверьте поля.');rows.push({title,type,note:f.elements.note.value.trim(),actor:acl102Current,at:new Date().toISOString()});c106Log(c,'Добавлена запись документа',title);c106Docs(el,c);};
}
function c106ProfileHTML(p){return c106Rows().flatMap(c=>c106Roster(c).filter(r=>r.personId===p.id).map(r=>c106Row(c.name,r.role+' · '+(r.end?'Завершено':'Действует')+' · '+m105Date(r.start),c106URL(c.id,'roster')))).join('')||c106Empty();}
function c106Init(el){
 const q=params(),id=q.get('id'),c=id?c106Rows().find(x=>x.id===id):null;
 if(id&&!c){el.innerHTML=adm10Note('Комитет недоступен.');return;}
 const tabs=c?[['overview','Обзор'],['roster','Состав'],['plan','План работы'],['requests','Обращения'],['tasks','Задачи'],['projects','Проекты'],['events','Мероприятия'],['media','Публикации'],['docs','Документы'],['history','История']]:[['overview','Обзор'],['list','Все комитеты'],['requests','Обращения'],['plan','Планы работы']];
 const selected=q.get(c?'view':'tab')||'overview',view=tabs.some(x=>x[0]===selected)?selected:'overview';
 el.innerHTML='<div class="c106-toolbar">'+(c?adm10Btn(c106URL('','list'),'К комитетам'):'')+tabs.map(([k,n])=>'<a class="adm10-btn'+(k===view?' active':'')+'" href="'+c106E(adm10Href(c106URL(id||'',k)))+'">'+c106E(n)+'</a>').join('')+(!c&&c106Admin('create')?adm10Btn(c106URL()+'&new=1','Создать комитет'):'')+'</div><div id="c106-body"></div>';
 const body=el.querySelector('#c106-body'),rows=c106Rows();
 if(!c&&q.get('new')==='1'){c106Create(body);return;}
 if(!c){if(view==='requests')c106RequestView(body,rows.flatMap(c106Requests));else if(view==='plan')c106Plan(body,rows);else c106Overview(body,rows,view==='list');return;}
 switch(view){
 case 'roster':c106RosterView(body,c);break;
 case 'plan':c106Plan(body,[c]);break;
 case 'requests':c106RequestView(body,c106Requests(c),c);break;
 case 'tasks':c106TasksView(body,c);break;
 case 'projects':body.innerHTML=adm10Panel('Проекты и инициативы',c106Projects(c).map(x=>c106Row(x.name,x.desc,x.url)).join('')||c106Empty());break;
 case 'events':body.innerHTML=adm10Panel('Мероприятия',c106Events(c).map(x=>c106Row(x.title,m105Date(x.date)+' · '+x.state,typeof e110Can==='function'&&e110Can(x)?e110Card(x):ev91URL(x))).join('')||c106Empty());break;
 case 'media':c106Materials(body,c);break;
 case 'docs':c106Docs(body,c);break;
 case 'history':body.innerHTML=adm10Panel('История изменений',c106Table(['Дата','Действие','Сотрудник','Подробности'],(c.adminHistory||[]).map(h=>[c106E(req104Date(h.at)),c106E(h.action),c106E(m105User(h.actor)),c106E(h.detail)])));break;
 default:c106CardOverview(body,c);
 }
}
