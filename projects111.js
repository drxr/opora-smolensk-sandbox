/* 10.11.1 — unified project and initiative registry; session only. */
const p111E=adm10E,p111Projects=[],p111Ideas=[];
const p111States=['Подготовка','В работе','Приостановлен','Завершен','Отменен'];
const p111IdeaStates=['Поступила','Рассмотрение','Обсуждение и доработка','Принята','Отложена','Отклонена'];
const p111URL=(tab='overview',extra='')=>adm10Link('projects','&tab='+tab+extra);
const p111Card=(p,view='overview')=>p111URL('list','&id='+encodeURIComponent(p.id)+'&view='+view);
const p111IdeaURL=i=>p111URL('ideas','&idea='+encodeURIComponent(i.id));
const p111Find=id=>p111Projects.find(p=>p.id===id);
const p111Admin=(a='edit')=>acl102ScopesFor(acl102User(),'projects',a).includes('all');
const p111Ctx=p=>({direction:'Проекты',assigneeId:p.ownerId,owner:p.ownerId});
const p111Committees=p=>[p.committee,...(p.coCommittees||[])].filter(Boolean);
const p111Can=(p,a='read')=>!!p&&(acl102Allowed('projects',a,p111Ctx(p))||(a==='read'&&acl102ScopesFor(acl102User(),'projects','read').includes('direction')&&p111Committees(p).some(id=>acl102User().committees.includes(id))));
const p111Rows=()=>p111Projects.filter(p=>p111Can(p));
const p111TaskGate=(t,a='read')=>!t.projectId||!!p111Find(t.projectId)&&p111Can(p111Find(t.projectId),a==='read'?'read':'edit')&&(a==='read'||p111Open(p111Find(t.projectId)));
const p111Tasks=p=>acl102Tasks().filter(t=>t.projectId===p.id);
const p111Events=p=>e110Rows().filter(e=>e.projectId===p.id);
const p111Requests=p=>acl102Requests().filter(r=>r.projectId===p.id||(p.requestIds||[]).includes(r.id));
const p111IdeasFor=p=>p111Ideas.filter(i=>i.projectId===p.id&&p111IdeaCan(i));
const p111Name=id=>m105Directory()?dir86Data.find(x=>x.id===id)?.name||'Не сопоставлен':'Недоступен';
const p111Program=p=>n108Programs.find(x=>x.id===p.programId);
const p111Title=p=>p111Program(p)?.name||p.name;
const p111Open=p=>!['Завершен','Отменен'].includes(p.status);
const p111Log=(x,action,detail='')=>{(x.history??=[]).push({at:new Date().toISOString(),actor:acl102Current,action,detail});acl102Log('Проекты: '+action,x.id);};
const p111ID=(rows,prefix)=>{let i=1;while(rows.some(x=>x.id===prefix+i))i++;return prefix+i;};
const p111Opts=a=>a.map(x=>[x,x]),p111Table=(...a)=>m105Table(...a),p111Field=(...a)=>m105Field(...a),p111Input=(...a)=>m105Input(...a),p111Select=(...a)=>m105Select(...a),p111End=()=>m105FormEnd(),p111Err=(f,s)=>m105Err(f,s);
const p111Area=(k,n,v='')=>'<label class="m105-wide">'+p111E(n)+'<textarea name="'+k+'" maxlength="4000">'+p111E(v)+'</textarea></label>';
const p111Empty=()=>adm10Note('Нет доступных записей.');
const p111Row=(title,meta,link)=>'<div class="adm10-row"><div><strong>'+p111E(title)+'</strong><small>'+p111E(meta||'')+'</small></div>'+(link?adm10Btn(link,'Карточка'):'')+'</div>';
const p111History=x=>adm10Panel('История',p111Table(['Дата','Действие','Сотрудник','Подробности'],(x.history||[]).slice().reverse().map(h=>[req104Date(h.at),h.action,m105User(h.actor),h.detail].map(p111E))));
const p111Base=(id,name,desc,extra={})=>({id,name,desc,goal:'',status:'Подготовка',ownerId:'',committee:'',coCommittees:[],programId:'',start:'',due:'',team:[],stages:[],metrics:[],gallery:[],materials:[],history:[],requestIds:[],result:'',...extra});
const p111Progress=p=>{const tasks=p111Tasks(p),n=p.stages.length+tasks.length,done=p.stages.filter(s=>s.done).length+tasks.filter(t=>t.status==='Выполнена').length;return n?Math.round(done/n*100):null;};
const p111Late=p=>p111Open(p)&&(!!p.due&&p.due<task103Date()||p.stages.some(s=>!s.done&&s.due&&s.due<task103Date())||p111Tasks(p).some(task103Overdue));
function p111Setup(){
 const s=document.createElement('style');s.textContent='.p111-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.p111-toolbar .active{background:#e8f0fc;border-color:#abc1df}.p111-board{display:grid;grid-template-columns:repeat(5,minmax(180px,1fr));gap:10px;overflow:auto;padding-bottom:8px}.p111-lane{border:1px solid #dfe6ef;background:#f5f8fc;border-radius:8px;padding:10px;min-width:0}.p111-lane h3{font-size:14px;letter-spacing:0;margin:0 0 10px}.p111-tile{background:white;border:1px solid #dfe6ef;border-radius:8px;padding:10px;margin-bottom:8px}.p111-tile a{font-size:14px;font-weight:650;color:#17477d;overflow-wrap:anywhere}.p111-tile small{display:block;color:#62738a;margin-top:6px}.p111-checks{display:grid;gap:5px;max-height:180px;overflow:auto;border:1px solid #dfe6ef;border-radius:8px;padding:8px}.p111-checks label{display:flex!important;align-items:center;gap:8px}.p111-checks input{width:auto!important;flex:none}.p111-bar{background:#edf2f8;height:8px;border-radius:4px;overflow:hidden}.p111-bar i{display:block;height:100%;background:#17477d}.p111-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;min-width:620px}.p111-day{border:1px solid #dfe6ef;border-radius:6px;min-height:84px;padding:6px;font-size:12px;overflow-wrap:anywhere}.p111-day a{display:block;color:#17477d;margin:4px 0}.p111-note{font-size:13px;color:#62738a}.p111-heading{font-size:14px;font-weight:700;margin:12px 0 6px}';document.head.append(s);
 for(const c of com87Data)for(const x of c.projects||[]){const program=n108Programs.find(n=>n.name===x.name);if(p111Projects.some(p=>program?p.programId===program.id:p.name===x.name))continue;p111Projects.push(p111Base('project-'+(program?.id||p111Projects.length+1),x.name,x.desc,{committee:c.id,programId:program?.id||'',sourceURL:x.url,status:'Подготовка',sourceUnverified:true}));}
}
function p111IdeaCan(i,a='read'){
 const r=i.requestId?dir86Queue.find(r=>r.id===i.requestId):null;
 if(i.requestId&&(!r||!req104Can(r,a==='read'?'read':'edit')))return false;
 return p111Admin(a)||a==='read'&&(i.author===acl102Current||i.committee&&acl102User().committees.includes(i.committee))||a==='create'&&acl102Allowed('projects','read');
}
const p111EligibleRequest=r=>req104Can(r)&&!req104Sensitive(r)&&adm10Dir(r)==='Комитеты'&&r.purpose==='initiative';
function p111ValidateRequest(next,old){if(old&&p111Ideas.some(i=>i.requestId===old.id)){if(next.status!==old.status||next.requesterId!==old.requesterId||adm10Dir(next)!==adm10Dir(old)||acl102RequestContext(next).committee!==acl102RequestContext(old).committee)return 'Инициатива уже зарегистрирована. Решение фиксируется в разделе проектов.';}return '';}
function p111IdeaFromRequest(r){
 if(!p111EligibleRequest(r)||req104Closed(r)||!req104Can(r,'edit')||!p111Admin()||!c106MemberVerified(r))return 'Требуется проверенное членство и право администрации.';
 const old=p111Ideas.find(i=>i.requestId===r.id);if(old)return old;
 const i={id:p111ID(p111Ideas,'idea-'),name:r.title,desc:r.description||'',committee:acl102RequestContext(r).committee,author:acl102Current,personId:r.requesterId||'',requestId:r.id,status:'Поступила',decision:'',history:[]};p111Ideas.push(i);p111Log(i,'Создана из обращения','№'+r.id);req104Log(r,'Зарегистрирована инициатива '+i.id);return i;
}
function p111Decide(i,status,note){
 if(!p111IdeaCan(i,'edit')||!p111IdeaStates.includes(status)||i.projectId||!note.trim())return 'Укажите решение; инициатива с проектом не изменяется.';
 const r=i.requestId?dir86Queue.find(r=>r.id===i.requestId):null;
 if(i.status==='Отклонена'&&r&&req104Closed(r))return 'Исходное обращение уже закрыто.';
 if(r&&req104Closed(r))return 'Исходное обращение закрыто.';
 i.status=status;i.decision=note.trim();p111Log(i,'Решение',status+' · '+note);
 if(r&&status==='Отклонена'){r.status='Закрыт без результата';r.outcome='Инициатива отклонена: '+i.decision;r.closedAt=new Date().toISOString();req104Log(r,'Инициатива отклонена');}
 return '';
}
function p111Convert(i){
 if(!p111Admin('create')||!p111IdeaCan(i,'edit')||i.status!=='Принята'||i.projectId)return 'Создание проекта доступно только из принятой инициативы.';
 const r=i.requestId?dir86Queue.find(r=>r.id===i.requestId):null;
 if(r&&(!p111EligibleRequest(r)||req104Closed(r)||r.projectId||!req104Can(r,'edit')||!c106MemberVerified(r)))return 'Исходное обращение больше недоступно или членство не подтверждено.';
 if(p111Projects.some(p=>p111Title(p).trim().toLowerCase()===i.name.trim().toLowerCase()))return 'Проект с таким названием уже существует. Проверьте существующий реестр.';
 const p=p111Base(p111ID(p111Projects,'project-'),i.name,i.desc,{committee:i.committee,goal:i.decision,requestIds:r?[r.id]:[]});
 p111Projects.push(p);i.projectId=p.id;p111Log(i,'Создан проект',p.id);p111Log(p,'Создан из инициативы',i.id);
 if(r){r.projectId=p.id;r.status='Завершено';r.outcome='Инициатива принята, создан проект.';r.closedAt=new Date().toISOString();req104Log(r,'Создан проект '+p.id);}
 return p;
}
function p111AppendRequest(el,r){
 const i=p111Ideas.find(x=>x.requestId===r.id),p=p111Find(r.projectId);
 if(!p111EligibleRequest(r)&&!i&&!p)return;
 el.insertAdjacentHTML('beforeend',adm10Panel('Проекты и инициативы',(p&&p111Can(p)?adm10Btn(p111Card(p),'Проект'):'')+(i&&p111IdeaCan(i)?adm10Btn(p111IdeaURL(i),'Инициатива'):'')+(!i&&!p&&p111Admin()&&req104Can(r,'edit')&&!req104Closed(r)&&c106MemberVerified(r)?'<button class="adm10-btn" id="p111-from-request">Зарегистрировать инициативу</button><p class="p111-note" role="alert"></p>':'')));
 const b=el.querySelector('#p111-from-request');if(b)b.onclick=()=>{const v=p111IdeaFromRequest(r);if(typeof v==='string'){b.nextElementSibling.textContent=v;return;}go(p111IdeaURL(v));};
}
function p111New(el,idea=false){
 if(idea?!acl102Allowed('projects','read'):!p111Admin('create')){el.innerHTML=adm10Note('Нет разрешения.');return;}
 const cs=com87Data.filter(c=>p111Admin()||acl102User().committees.includes(c.id)),E=p111E;
 el.innerHTML=adm10Panel(idea?'Новая инициатива':'Новый проект','<form class="m105-form">'+p111Input('name','Название','','text','required maxlength="160"')+p111Select('committee','Ответственный комитет',cs.map(c=>[c.id,c.name]),'','Без комитета')+p111Area('desc','Описание')+p111Area('goal',idea?'Ожидаемый результат':'Цель')+p111End()+'</form>');
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();const name=f.elements.name.value.trim(),committee=f.elements.committee.value,desc=f.elements.desc.value.trim(),goal=f.elements.goal.value.trim();if(!name||!desc||!goal||committee&&!cs.some(c=>c.id===committee))return p111Err(f,'Заполните название, описание и цель.');if(idea){if(!acl102Allowed('projects','read'))return;const i={id:p111ID(p111Ideas,'idea-'),name,desc:desc+'\nОжидаемый результат: '+goal,committee,author:acl102Current,status:'Поступила',history:[]};p111Ideas.push(i);p111Log(i,'Предложена инициатива');go(p111IdeaURL(i));}else{if(!p111Admin('create'))return;if(p111Projects.some(p=>p111Title(p).toLowerCase()===name.toLowerCase()))return p111Err(f,'Такой проект уже существует.');const p=p111Base(p111ID(p111Projects,'project-'),name,desc,{goal,committee});p111Projects.push(p);p111Log(p,'Создан проект');go(p111Card(p));}};
}
function p111IdeaView(el,i){
 const E=p111E;
 el.innerHTML=adm10Panel(i.name,'<div class="ent101-fields">'+p111Field('Статус',E(i.status))+p111Field('Комитет',E(com87Data.find(c=>c.id===i.committee)?.name||'—'))+p111Field('Инициатор',i.personId?m105LinkProfile(i.personId):E(m105User(i.author)))+'</div><p class="r104-text">'+E(i.desc)+'</p><strong class="p111-heading">Решение</strong><p class="r104-text">'+E(i.decision||'Не принято')+'</p>'+(i.requestId?adm10Btn(req104URL(i.requestId),'Исходное обращение'):'')+(i.projectId&&p111Can(p111Find(i.projectId))?adm10Btn(p111Card(p111Find(i.projectId)),'Проект'):''))+p111History(i);
 if(!p111IdeaCan(i,'edit')||i.projectId||i.requestId&&req104Closed(dir86Queue.find(r=>r.id===i.requestId)))return;
 el.insertAdjacentHTML('beforeend',adm10Panel('Рассмотрение','<form class="m105-form">'+p111Select('status','Статус',p111Opts(p111IdeaStates),i.status)+p111Area('note','Комментарий / решение',i.decision||'')+p111End()+'</form>')+(i.status==='Принята'&&p111Admin('create')?adm10Panel('Реализация','<button class="adm10-btn" id="p111-convert">Создать проект</button><p role="alert" class="p111-note"></p>'):''));
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();const err=p111Decide(i,f.elements.status.value,f.elements.note.value);if(err)return p111Err(f,err);p111IdeaView(el,i);};const b=el.querySelector('#p111-convert');if(b)b.onclick=()=>{const r=p111Convert(i);if(typeof r==='string'){b.nextElementSibling.textContent=r;return;}go(p111Card(r));};
}
function p111IdeasView(el){
 const E=p111E,rows=p111Ideas.filter(i=>p111IdeaCan(i)),incoming=acl102Requests().filter(r=>p111EligibleRequest(r)&&!p111Ideas.some(i=>i.requestId===r.id));
 el.innerHTML=adm10Panel('Инициативы',adm10Btn(p111URL('ideas','&new=1'),'Предложить инициативу')+p111Table(['Инициатива','Комитет','Статус','Проект',''],rows.map(i=>[E(i.name),E(com87Data.find(c=>c.id===i.committee)?.name||'—'),E(i.status),E(i.projectId?'Создан':'—'),adm10Btn(p111IdeaURL(i),'Карточка')])) )+adm10Panel('Входящие предложения из обращений',incoming.map(r=>p111Row(r.title,c106MemberVerified(r)?'Членство подтверждено':'Требуется проверка',req104URL(r.id))).join('')||p111Empty());
}
function p111Save(p,v){
 if(!p111Can(p,'edit')||!p111Open(p))return 'Проект закрыт или недоступен.';
 if(!p111States.includes(v.status)||!v.goal.trim()||v.start&&!m105ValidDate(v.start)||v.due&&!m105ValidDate(v.due)||v.start&&v.due&&v.due<v.start)return 'Укажите цель, корректные сроки и статус.';
 if(!p111Program(p)&&(!v.name.trim()||p111Projects.some(x=>x!==p&&p111Title(x).toLowerCase()===v.name.trim().toLowerCase())))return 'Укажите уникальное название.';
 if(['Завершен','Отменен'].includes(v.status)&&!v.result.trim())return 'Для закрытия зафиксируйте результат или причину.';
 if(v.status==='Завершен'&&(p.stages.some(s=>!s.done)||adm10Tasks.some(t=>t.projectId===p.id&&!['Выполнена','Отменена'].includes(t.status))))return 'Сначала завершите этапы и задачи.';
 if(p111Admin()){if(v.committee&&!com87Data.some(c=>c.id===v.committee)||v.coCommittees.some(id=>!com87Data.some(c=>c.id===id))||v.coCommittees.includes(v.committee)||v.ownerId&&!acl102Users.some(u=>u.active&&u.id===v.ownerId))return 'Проверьте комитеты и руководителя.';p.committee=v.committee;p.coCommittees=[...new Set(v.coCommittees)];p.ownerId=v.ownerId;}
 if(!p111Program(p))p.name=v.name.trim();
 Object.assign(p,{goal:v.goal.trim(),desc:v.desc.trim(),start:v.start,due:v.due,status:v.status,result:v.result.trim(),sourceUnverified:false});if(!p111Open(p))p.closedAt=new Date().toISOString();p111Log(p,'Изменены настройки',p.status);return '';
}
function p111Overview(el,p){
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p),admin=p111Admin(),program=p111Program(p),pr=p111Progress(p);
 el.innerHTML=adm10Panel(p111Title(p),'<div class="ent101-fields">'+p111Field('Статус',E(p.sourceUnverified?'Статус уточняется':p.status))+p111Field('Руководитель',E(m105User(p.ownerId)))+p111Field('Ответственный комитет',E(com87Data.find(c=>c.id===p.committee)?.name||'—'))+p111Field('Соисполнители',E(p.coCommittees.map(id=>com87Data.find(c=>c.id===id)?.name).filter(Boolean).join(', ')||'—'))+p111Field('Срок',E(m105Date(p.start)+' — '+m105Date(p.due)))+p111Field('Прогресс',E(pr===null?'Нет плана':pr+'%'))+'</div><strong class="p111-heading">Цель</strong><p class="r104-text">'+E(p.goal||'Не указана')+'</p><strong class="p111-heading">Описание</strong><p class="r104-text">'+E(p.desc||program?.desc||'')+'</p><strong class="p111-heading">Результат</strong><p class="r104-text">'+E(p.result||'Не зафиксирован')+'</p>'+(program&&acl102Allowed('mentoring','read')?adm10Btn(n108ProgramLink(program.id),'Связанная программа'):'')+(p.sourceURL?adm10Btn(p.sourceURL,'Исходная публичная страница'):'')+adm10Note('Прогресс — равные доли этапов и доступных задач, не оценка достижения цели.'));
 if(!edit)return;
 const cs=com87Data.map(c=>[c.id,c.name]),users=acl102Users.filter(u=>u.active).map(u=>[u.id,u.name]);
 el.insertAdjacentHTML('beforeend',adm10Panel('Настройки','<form class="m105-form">'+(!program?p111Input('name','Название',p.name,'text','required maxlength="160"'):'')+p111Select('status','Статус',p111Opts(p111States),p.status)+p111Input('start','Начало',p.start,'date')+p111Input('due','Срок',p.due,'date')+(admin?p111Select('committee','Ответственный комитет',cs,p.committee,'Без комитета')+p111Select('owner','Руководитель',users,p.ownerId,'Не назначен')+'<div class="m105-wide"><strong class="p111-heading">Комитеты-соисполнители</strong><div class="p111-checks">'+cs.map(([id,n])=>'<label><input type="checkbox" name="co" value="'+E(id)+'" '+(p.coCommittees.includes(id)?'checked':'')+'>'+E(n)+'</label>').join('')+'</div></div>':'')+p111Area('goal','Цель',p.goal)+p111Area('desc','Описание проекта',p.desc)+p111Area('result','Результат / причина закрытия',p.result)+p111End()+'</form>'));
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();const fd=new FormData(f),g=k=>String(fd.get(k)||'').trim(),err=p111Save(p,{name:program?p.name:g('name'),status:g('status'),start:g('start'),due:g('due'),goal:g('goal'),desc:g('desc'),result:g('result'),committee:admin?g('committee'):p.committee,ownerId:admin?g('owner'):p.ownerId,coCommittees:admin?fd.getAll('co'):p.coCommittees});if(err)return p111Err(f,err);p111Overview(el,p);};
}
function p111Team(el,p){
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p)&&m105Directory();
 el.innerHTML=adm10Panel('Команда',p111Table(['Профиль','Роль','Начало','Окончание'],p.team.map(t=>[m105LinkProfile(t.personId),E(t.role),E(m105Date(t.start)),E(m105Date(t.end))])));
 if(!edit)return;
 el.insertAdjacentHTML('beforeend',adm10Panel('Добавить / изменить роль','<form class="m105-form" id="p111-team">'+p111Select('person','Человек / компания',dir86Data.map(x=>[x.id,x.name]),'','Выберите')+p111Select('role','Роль',p111Opts(['Участник','Соисполнитель','Партнер','Эксперт']),'Участник')+p111End()+'</form>')+adm10Panel('Завершить участие','<form class="m105-form" id="p111-team-end">'+p111Select('person','Участник',p.team.filter(t=>!t.end).map(t=>[t.personId,p111Name(t.personId)]),'','Выберите')+p111Area('note','Причина')+p111End()+'</form>'));
 const f=el.querySelector('#p111-team');f.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const id=f.elements.person.value,role=f.elements.role.value;if(!dir86Data.some(x=>x.id===id)||!['Участник','Соисполнитель','Партнер','Эксперт'].includes(role))return p111Err(f,'Выберите профиль и роль.');const old=p.team.find(t=>t.personId===id&&!t.end);if(old?.role===role)return p111Err(f,'Роль уже назначена.');if(old)old.end=task103Date();p.team.push({personId:id,role,start:task103Date(),end:''});p111Log(p,'Изменена команда',id+' · '+role);p111Team(el,p);};
 const b=el.querySelector('#p111-team-end');b.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const t=p.team.find(t=>!t.end&&t.personId===b.elements.person.value),note=b.elements.note.value.trim();if(!t||!note)return p111Err(b,'Выберите участника и укажите причину.');t.end=task103Date();p111Log(p,'Завершено участие',t.personId+' · '+note);p111Team(el,p);};
}
function p111Plan(el,p){
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p);
 el.innerHTML=adm10Panel('Контрольные точки',p111Table(['Этап','Срок','Статус','Результат'],p.stages.map(s=>[E(s.name),E(m105Date(s.due)),E(s.done?'Выполнен':s.due&&s.due<task103Date()?'Просрочен':'Открыт'),E(s.result||'—')])));
 if(!edit)return;
 el.insertAdjacentHTML('beforeend',adm10Panel('Добавить этап','<form class="m105-form" id="p111-stage">'+p111Input('name','Название','','text','required maxlength="160"')+p111Input('due','Срок','','date')+p111End()+'</form>')+adm10Panel('Изменить этап','<form class="m105-form" id="p111-stage-done">'+p111Select('stage','Этап',p.stages.map(s=>[s.id,s.name]),'','Выберите')+p111Select('done','Статус',[['no','Открыт'],['yes','Выполнен']],'yes')+p111Area('result','Результат / комментарий')+p111End()+'</form>'));
 const f=el.querySelector('#p111-stage');f.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const name=f.elements.name.value.trim(),due=f.elements.due.value;if(!name||due&&!m105ValidDate(due))return p111Err(f,'Проверьте название и срок.');p.stages.push({id:p111ID(p.stages,'stage-'),name,due,done:false,result:''});p111Log(p,'Добавлен этап',name);p111Plan(el,p);};
 const b=el.querySelector('#p111-stage-done');b.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const s=p.stages.find(x=>x.id===b.elements.stage.value),done=b.elements.done.value==='yes',result=b.elements.result.value.trim();if(!s||done&&!result)return p111Err(b,'Выберите этап и укажите результат.');Object.assign(s,{done,result});p111Log(p,'Изменен этап',s.name);p111Plan(el,p);};
}
const p111MetricSources=[['manual','Вручную'],['tasks','Выполненные задачи'],['events','Проведенные мероприятия'],['visits','Посещения мероприятий'],['people','Уникальные посетители'],['team','Действующие участники команды'],['contacts','Знакомства консьержа'],['contracts','Контракты консьержа']];
function p111MetricFact(p,m){
 if(m.source==='manual')return m.fact;
 const e=p111Events(p),r=p111Requests(p).filter(x=>c109Is(x)),c=r.flatMap(x=>x.candidates||[]);
 return ({tasks:()=>p111Tasks(p).filter(t=>t.status==='Выполнена').length,events:()=>e.filter(x=>x.heldAt).length,visits:()=>e.flatMap(e110Present).length,people:()=>new Set(e.flatMap(e110Present).map(x=>x.personId).filter(Boolean)).size,team:()=>p.team.filter(x=>!x.end).length,contacts:()=>c.filter(x=>x.contactAt).length,contracts:()=>c.filter(x=>x.contractAt).length}[m.source]||(()=>null))();
}
function p111Metrics(el,p){
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p);
 el.innerHTML=adm10Panel('Показатели',p111Table(['Показатель','Источник','План','Факт','Выполнение'],p.metrics.map(m=>{const f=p111MetricFact(p,m),n=m.plan>0&&f!==null?Math.round(f/m.plan*100):null;return[E(m.name+' · '+m.unit),E(p111MetricSources.find(x=>x[0]===m.source)?.[1]),E(m.plan),E(f===null?'—':f),n===null?'—':'<div>'+n+'%</div><div class="p111-bar"><i style="width:'+Math.min(100,Math.max(0,n))+'%"></i></div>'];}))+adm10Note('Автоматические показатели рассчитываются по доступным связанным записям. Пропущенные или недоступные записи не включаются.'));
 if(!edit)return;el.insertAdjacentHTML('beforeend',adm10Panel('Добавить / обновить показатель','<form class="m105-form">'+p111Select('id','Показатель',p.metrics.map(m=>[m.id,m.name]),'','Новый')+p111Input('name','Название','','text','required maxlength="160"')+p111Input('unit','Единица','шт.')+p111Select('source','Источник',p111MetricSources,'manual')+p111Input('plan','План','','number','required min="0" step="any"')+p111Input('fact','Факт (вручную)','','number','min="0" step="any"')+p111End()+'</form>'));
 const f=el.querySelector('form');f.elements.id.onchange=()=>{const m=p.metrics.find(m=>m.id===f.elements.id.value);if(m)for(const k of ['name','unit','source','plan','fact'])f.elements[k].value=m[k]??'';};f.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const g=k=>f.elements[k].value.trim(),name=g('name'),source=g('source'),plan=Number(g('plan')),fact=g('fact')===''?null:Number(g('fact'));if(!name||!g('plan')||!Number.isFinite(plan)||plan<0||fact!==null&&(!Number.isFinite(fact)||fact<0)||!p111MetricSources.some(x=>x[0]===source))return p111Err(f,'Проверьте название, план и факт.');const m=p.metrics.find(m=>m.id===g('id'))||{id:p111ID(p.metrics,'metric-')};if(!p.metrics.includes(m))p.metrics.push(m);Object.assign(m,{name,unit:g('unit'),source,plan,fact:source==='manual'?fact:null});p111Log(p,'Изменен показатель',name);p111Metrics(el,p);};
}
function p111Links(el,p,type){
 const edit=p111Can(p,'edit')&&p111Open(p),admin=p111Admin(),E=p111E;
 if(type==='tasks'){el.innerHTML=adm10Panel('Задачи',(edit?adm10Btn(task103URL()+'&new=1&link='+encodeURIComponent('project:'+p.id),'Создать задачу'):'')+(p111Tasks(p).map(t=>task103Row(t,false)).join('')||p111Empty()));return;}
 const isEvent=type==='events',rows=isEvent?p111Events(p):p111Requests(p);
 el.innerHTML=adm10Panel(isEvent?'Мероприятия':'Обращения',rows.map(r=>p111Row(r.title,isEvent?m105Date(r.date)+' · '+r.state:req104Status(r),isEvent?e110Card(r):req104URL(r.id))).join('')||p111Empty())+(!isEvent?adm10Panel('Инициативы',p111IdeasFor(p).map(i=>p111Row(i.name,i.status,p111IdeaURL(i))).join('')||p111Empty()):'');
 if(!edit||!admin)return;
 const pool=isEvent?e110Rows().filter(e=>!e.projectId&&e110Can(e,'edit')):acl102Requests().filter(r=>!r.projectId&&!req104Sensitive(r)&&req104Can(r,'edit')&&!p111Ideas.some(i=>i.requestId===r.id&&i.projectId));
 el.insertAdjacentHTML('beforeend',adm10Panel('Связать существующую запись','<form class="m105-form">'+p111Select('id',isEvent?'Мероприятие':'Обращение',pool.map(r=>[String(r.id),r.title]),'','Выберите')+p111End()+'</form>'));
 const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();if(!p111Admin()||!p111Can(p,'edit')||!p111Open(p))return;const r=pool.find(r=>String(r.id)===f.elements.id.value);if(!r||r.projectId||!(isEvent?e110Can(r,'edit'):req104Can(r,'edit')&&!req104Sensitive(r)))return p111Err(f,'Запись недоступна или уже связана.');r.projectId=p.id;if(!isEvent)p.requestIds.push(r.id);p111Log(p,'Добавлена связь',String(r.id));if(isEvent)e110Log(r,'Связано с проектом',p.id);else req104Log(r,'Связано с проектом '+p.id);p111Links(el,p,type);};
}
function p111Documents(el,p,type){
 if(type==='docs'&&typeof site115LinkedPanel==='function'){site115LinkedPanel(el,'project',p);return;}
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p),news=type==='media',rows=p.materials.filter(x=>x.type===type);
 el.innerHTML=adm10Panel(news?'Публикации':'Документы',p111Table(['Название','Примечание'],rows.map(x=>[E(x.title),E(x.note)]))+(news?news92.filter(x=>(x.links||[]).includes(p.id)&&(news92Public(x)||acl102Allowed('media','read',{direction:'Бизнес-медиа',owner:x.owner}))).map(x=>p111Row(x.title,x.state,news92Public(x)?news92Link(x):adm10Link('media'))).join(''):'')+adm10Note(news?'Материалы передаются редактору; публикация только администрацией.':'Учебные описания документов; постоянное хранение файлов — на серверном этапе.'));
 if(!edit)return;el.insertAdjacentHTML('beforeend',adm10Panel('Добавить запись','<form class="m105-form">'+p111Input('title','Название','','text','required maxlength="160"')+p111Area('note','Описание / текст')+p111End()+'</form>'));const f=el.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();if(!p111Can(p,'edit')||!p111Open(p))return;const title=f.elements.title.value.trim();if(!title)return p111Err(f,'Укажите название.');p.materials.push({type,title,note:f.elements.note.value.trim()});p111Log(p,'Добавлен материал',title);p111Documents(el,p,type);};
}
async function p111Upload(p,files){
 if(!p111Can(p,'edit')||!p111Open(p))return 'Нет разрешения.';const actor=acl102Current,can=()=>actor===acl102Current&&p111Can(p,'edit')&&p111Open(p);let n=0,errors=[];
 for(const f of files){try{const {asset:a}=await photo160Register(f,can);if(!can())return 'Права изменились.';if(p.gallery.some(x=>x.assetId===a.id))continue;p.gallery.push({assetId:a.id,caption:'',links:[],newsId:'',public:false});n++;}catch(err){errors.push(err.message);}}
 if(n)p111Log(p,'Добавлены фото',String(n));return 'Добавлено: '+n+'. '+[...new Set(errors)].join(' ');
}
function p111Gallery(el,p,notice=''){
 const E=p111E,edit=p111Can(p,'edit')&&p111Open(p),available=e110Media.filter(a=>site114Image(a)&&(!a.imported||a.reusable)&&(p111Admin()||a.actor===acl102Current||site114Public(a)||p111Events(p).some(e=>e110Gallery(e).some(g=>g.assetId===a.id))));
 el.innerHTML=adm10Panel('Фотогалерея',adm10Note('Общая медиатека с мероприятиями, без дублирования файлов. Галерея проекта пока внутренняя.')+'<div class="e110-grid">'+p.gallery.map(g=>'<div class="e110-photo">'+e110PhotoHTML(g)+'<p>'+E(e110Asset(g.assetId)?.name||'Фото')+'</p>'+(edit?'<button type="button" class="adm10-btn" data-p111-crop="'+E(g.assetId)+'">Кадрировать</button><button class="adm10-btn" data-p111-remove="'+E(g.assetId)+'">Убрать</button>':'')+'</div>').join('')+'</div>'+(edit?'<form class="m105-form" id="p111-upload"><label class="m105-wide">Добавить фотографии<input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,image/gif" required></label><button class="adm10-btn" type="submit">Загрузить</button><p role="status">'+E(notice)+'</p></form><form class="m105-form" id="p111-reuse">'+p111Select('asset','Из медиатеки',available.filter(a=>!p.gallery.some(g=>g.assetId===a.id)).map(a=>[a.id,a.name]),'','Выберите')+p111End()+'</form>':''));
 const f=el.querySelector('#p111-upload');if(f)f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('button');b.disabled=true;try{const msg=await p111Upload(p,photo160Files(f.elements.files));if(f.isConnected)p111Gallery(el,p,msg);}catch{if(f.isConnected){f.querySelector('[role=status]').textContent='Ошибка чтения файла.';b.disabled=false;}}};const r=el.querySelector('#p111-reuse');if(r)r.onsubmit=ev=>{ev.preventDefault();const a=available.find(x=>x.id===r.elements.asset.value);if(!p111Can(p,'edit')||!p111Open(p)||!a||p.gallery.some(g=>g.assetId===a.id))return p111Err(r,'Выберите доступное фото.');p.gallery.push({assetId:a.id,caption:'',links:[],newsId:'',public:false});p111Log(p,'Добавлено фото',a.id);p111Gallery(el,p);};el.querySelectorAll('[data-p111-crop]').forEach(b=>b.onclick=async()=>{const g=p.gallery.find(x=>x.assetId===b.dataset.p111Crop),can=()=>el.isConnected&&p111Can(p,'edit')&&p111Open(p)&&p.gallery.includes(g);if(!g||!can())return;try{const a=await photo160MakeVariant(e110Asset(g.assetId),can,{format:'4:3'});if(!a||!can()||a.id===g.assetId)return;if(p.gallery.some(x=>x!==g&&x.assetId===a.id))throw Error('Этот кадр уже в галерее.');g.assetId=a.id;p111Log(p,'Кадр фото изменен',a.id);p111Gallery(el,p,'Кадр сохранен. Оригинал в медиатеке.');}catch(err){if(el.isConnected)p111Gallery(el,p,err.message);}});el.querySelectorAll('[data-p111-remove]').forEach(b=>b.onclick=()=>{if(!p111Can(p,'edit')||!p111Open(p))return;p.gallery=p.gallery.filter(g=>g.assetId!==b.dataset.p111Remove);p111Log(p,'Убрано фото');p111Gallery(el,p);});
}
function p111List(el,tab='list'){
 const rows=p111Rows().filter(p=>tab!=='results'||!p111Open(p)),E=p111E;el.innerHTML=adm10Panel(tab==='results'?'Результаты':'Проекты','<div class="adm10-filters"><input id="p111-search" type="search" placeholder="Название, цель"><select id="p111-state"><option value="">Все статусы</option>'+m105Options(p111Opts(p111States),'')+'</select><select id="p111-view"><option value="list">Список</option><option value="board">Канбан</option></select></div><div id="p111-list"></div>');
 const render=()=>{const q=el.querySelector('#p111-search').value.toLowerCase(),s=el.querySelector('#p111-state').value,view=el.querySelector('#p111-view').value,shown=rows.filter(p=>(!s||p.status===s)&&[p111Title(p),p.goal].join(' ').toLowerCase().includes(q)),h=el.querySelector('#p111-list');h.innerHTML=view==='board'?'<div class="p111-board">'+p111States.map(s=>'<div class="p111-lane"><h3>'+E(s)+'</h3>'+shown.filter(p=>p.status===s).map(p=>'<div class="p111-tile"><a href="'+E(p111Card(p))+'">'+E(p111Title(p))+'</a><small>'+E(p.sourceUnverified?'Статус уточняется':m105Date(p.due))+'</small></div>').join('')+'</div>').join('')+'</div>':p111Table(['Проект','Статус','Руководитель','Срок','Прогресс',tab==='results'?'Результат':'',''],shown.map(p=>[E(p111Title(p)),E(p.sourceUnverified?'Статус уточняется':p.status),E(m105User(p.ownerId)),E(m105Date(p.due)+(p111Late(p)?' · Просрочено':'')),E(p111Progress(p)===null?'—':p111Progress(p)+'%'),E(tab==='results'?p.result:''),adm10Btn(p111Card(p),'Карточка')]));};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function p111Calendar(el){
 el.innerHTML=adm10Panel('Календарь','<label>Месяц<input type="month" value="'+task103Date().slice(0,7)+'"></label><div id="p111-cal"></div>');
 const render=()=>{const month=el.querySelector('input').value;if(!/^\d{4}-\d{2}$/.test(month))return;const start=new Date(month+'-01T00:00:00Z'),offset=(start.getUTCDay()+6)%7,days=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate(),rows=p111Rows().flatMap(p=>[{date:p.start,title:p111Title(p)+' · начало',url:p111Card(p)},{date:p.due,title:p111Title(p)+' · срок',url:p111Card(p)},...p.stages.map(s=>({date:s.due,title:s.name,url:p111Card(p,'plan')})),...p111Tasks(p).map(t=>({date:t.due?.slice(0,10),title:t.title,url:task103URL(t.id)})),...p111Events(p).map(e=>({date:e.date,title:e.title,url:e110Card(e)}))]);el.querySelector('#p111-cal').innerHTML='<div class="adm10-scroll"><div class="p111-calendar">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<strong>'+x+'</strong>').join('')+'<div></div>'.repeat(offset)+Array.from({length:days},(_,i)=>'<div class="p111-day">'+(i+1)+rows.filter(r=>r.date===month+'-'+String(i+1).padStart(2,'0')).map(r=>'<a href="'+p111E(r.url)+'">'+p111E(r.title)+'</a>').join('')+'</div>').join('')+'</div></div>';};el.querySelector('input').onchange=render;render();
}
function p111ProfileHTML(p){return p111Rows().filter(x=>x.team.some(t=>t.personId===p.id)).map(x=>p111Row(p111Title(x),x.team.filter(t=>t.personId===p.id).map(t=>t.role+(t.end?' (завершено)':'')).join(' · '),p111Card(x))).join('')||p111Empty();}
function p111Init(el){
 const q=params(),p=q.get('id')?p111Rows().find(x=>x.id===q.get('id')):null,i=q.get('idea')?p111Ideas.find(x=>x.id===q.get('idea')&&p111IdeaCan(x)):null;if(q.get('id')&&!p||q.get('idea')&&!i){el.innerHTML=adm10Note('Запись недоступна.');return;}
 const tabs=p?[['overview','Обзор'],['team','Команда'],['plan','План реализации'],['tasks','Задачи'],['events','Мероприятия'],['requests','Обращения'],['metrics','Показатели'],['docs','Документы'],['gallery','Фотогалерея'],['media','Публикации'],['history','История']]:[['overview','Обзор'],['list','Проекты'],['ideas','Инициативы'],['calendar','Календарь'],['results','Результаты']],v=q.get(p?'view':'tab')||'overview',tab=tabs.some(x=>x[0]===v)?v:'overview';
 el.innerHTML='<div class="p111-toolbar">'+(p?adm10Btn(p111URL('list'),'К проектам'):'')+tabs.map(([k,n])=>'<a class="adm10-btn'+(k===tab?' active':'')+'" href="'+p111E(adm10Href(p?p111Card(p,k):p111URL(k)))+'">'+n+'</a>').join('')+(!p&&p111Admin('create')?adm10Btn(p111URL('list','&new=1'),'Создать проект'):'')+'</div><div id="p111-body"></div>';
 const body=el.querySelector('#p111-body');if(i){p111IdeaView(body,i);return;}if(!p){if(q.get('new')==='1'){p111New(body,tab==='ideas');return;}if(tab==='ideas'){p111IdeasView(body);return;}if(tab==='calendar'){p111Calendar(body);return;}if(tab==='overview'){const rows=p111Rows(),ideas=p111Ideas.filter(i=>p111IdeaCan(i));body.innerHTML='<div class="adm10-metrics">'+[[rows.filter(p=>p.status==='В работе').length,'Активные проекты'],[ideas.filter(i=>i.status==='Поступила').length,'Новые инициативы'],[rows.filter(p111Late).length,'Требуют внимания'],[rows.filter(p=>p.status==='Завершен').length,'Завершены']].map(([n,s])=>'<div class="adm10-stat"><strong>'+n+'</strong><span>'+s+'</span></div>').join('')+'</div>'+adm10Panel('Проекты',rows.map(p=>p111Row(p111Title(p),p.sourceUnverified?'Статус уточняется':p.status,p111Card(p))).join('')||p111Empty());return;}p111List(body,tab);return;}
 if(tab==='team')p111Team(body,p);else if(tab==='plan')p111Plan(body,p);else if(['tasks','events','requests'].includes(tab))p111Links(body,p,tab);else if(tab==='metrics')p111Metrics(body,p);else if(tab==='docs'||tab==='media')p111Documents(body,p,tab);else if(tab==='gallery')p111Gallery(body,p);else if(tab==='history')body.innerHTML=p111History(p);else p111Overview(body,p);
}
