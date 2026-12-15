/* 10.5.1 — membership workspace. Session-only, no official membership or payment confirmation. */
const m105E=adm10E;
const m105Periods=[];
const m105Stages=['Получена заявка','Первичный контакт','Знакомство с организацией','Подготовка документов','Принятие решения','Вступление в Опору','Отложено','Отказ кандидата','Отказ в членстве'];
const m105Terminal=m105Stages.filter((_,i)=>[5,7,8].includes(i));
const m105URL=(tab='overview',extra='')=>adm10Link('membership','&tab='+tab+extra);
const m105Person=id=>dir86Data.find(p=>p.id===id&&p.type==='people');
const m105Company=id=>dir86Data.find(p=>p.id===id&&p.type==='companies');
const m105Directory=()=>acl102ScopesFor(acl102User(),'directory','read').includes('all');
const m105Name=id=>m105Directory()?(m105Person(id)||m105Company(id))?.name||'Не сопоставлен':'Профиль недоступен';
const m105User=id=>acl102Users.find(u=>u.id===id)?.name||'Не назначен';
const m105Context=p=>({direction:'Членство',assigneeId:p.assigneeId,owner:p.owner,collaboratorIds:p.collaboratorIds||[]});
const m105Can=(p,a='read')=>acl102Allowed('membership',a,m105Context(p));
const m105CanCandidate=(r,a='read')=>adm10Dir(r)==='Членство'&&m105Can(r,a)&&req104Can(r,a==='create'?'create':a);
const m105Active=id=>m105Periods.find(p=>p.personId===id&&!p.end);
const m105Current=p=>!p.end;
const m105Payment=(p,today=task103Date())=>typeof fin143LegacyStatus==='function'?fin143LegacyStatus(p,today):!p.due?'Срок не задан':p.due<today?'Просрочен':'Не просрочен';
const m105Date=d=>d?String(d).slice(0,10).split('-').reverse().join('.'):'—';
const m105ValidDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const m105Log=(p,action,detail='',date=task103Date())=>{(p.history??=[]).push({at:new Date().toISOString(),date,actor:acl102Current,responsible:p.assigneeId,action,detail});acl102Log('Членство: '+action,p.id)};
const m105Id=()=> 'mem-'+(Math.max(0,...m105Periods.map(p=>Number(p.id.split('-').pop())||0))+1);
const m105Stage=r=>{
 if(m105Terminal.includes(r.memberStage))return r.memberStage;
 if(req104Closed(r))return 'Закрыто в реестре';
 if(r.memberStage&&m105Stages.includes(r.memberStage))return r.memberStage;
 return req104Status(r)==='Новое'?m105Stages[0]:req104Status(r)==='Ожидание'?'Отложено':m105Stages[1];
};
const m105CandidateRows=()=>dir86Queue.filter(r=>m105CanCandidate(r));
const m105Members=()=>m105Periods.filter(p=>m105Can(p));
const m105Latest=(rows=m105Members())=>[...new Map(rows.slice().sort((a,b)=>Number(m105Current(a))-Number(m105Current(b))||a.start.localeCompare(b.start)||a.id.localeCompare(b.id,'en',{numeric:true})).map(p=>[p.personId,p])).values()];
const m105Committees=p=>com87Data.filter(x=>acl102Allowed('committees','read',{direction:'Комитеты',committee:x.id})&&(x.people||[]).some(v=>typeof v==='string'?v===p.personId:v?.id===p.personId||v?.personId===p.personId||v?.profileId===p.personId));
const m105Activity=p=>[...(p.history||[]).map(h=>h.at),...acl102Requests().filter(r=>r.requesterId===p.personId||r.id===p.requestId).flatMap(r=>[r.createdAt,r.closedAt,...(r.history||[]).map(h=>h.at)]),...acl102Tasks().filter(t=>t.entityId===p.personId).flatMap(t=>[t.createdAt,...(t.history||[]).map(h=>h.at)])].filter(Boolean).sort().pop()||'';
function m105ProfileHTML(p){
 const periods=m105Members().filter(x=>p.type==='people'?x.personId===p.id:x.companyId===p.id),candidates=m105CandidateRows().filter(r=>p.type==='people'?r.requesterId===p.id:r.companyId===p.id);
 return (periods.map(x=>'<div class="adm10-row"><div><strong>'+m105E(m105Name(x.personId))+'</strong><small>'+m105E(m105Current(x)?'Действующий':'Бывший')+' · '+m105E(m105Date(x.start))+'</small></div>'+adm10Btn(m105URL('members','&id='+x.id),'Членство')+'</div>').join('')+candidates.map(r=>'<div class="adm10-row"><div><strong>'+m105E(r.title)+'</strong><small>'+m105E(m105Stage(r))+'</small></div>'+adm10Btn(m105URL('candidates','&candidate='+r.id),'Кандидат')+'</div>').join(''))||adm10Note('Нет доступных записей членства.');
}
const m105LinkProfile=id=>{const p=m105Directory()&&(m105Person(id)||m105Company(id));return p?'<div class="adm10-person">'+ent101Media(p)+'<a href="'+m105E(adm10Link('directory','&id='+encodeURIComponent(id)))+'">'+m105E(p.name)+'</a></div>':m105E(m105Name(id))};
const m105Options=(rows,value,blank)=> (blank!==undefined?'<option value="">'+m105E(blank)+'</option>':'')+rows.map(([id,n])=>'<option value="'+m105E(id)+'"'+(id===value?' selected':'')+'>'+m105E(n)+'</option>').join('');
const m105Users=()=>acl102Users.filter(u=>u.active&&acl102Can(u,'membership','read',{direction:'Членство',assigneeId:u.id})).map(u=>[u.id,u.name]);
const m105Table=(headers,rows)=>'<div class="adm10-scroll"><table class="adm10-table m105-table"><thead><tr>'+headers.map(t=>'<th>'+m105E(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(c=>'<tr>'+c.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(rows.length?'':adm10Note('Нет записей по заданным условиям.'));
const m105Badge=(s,cls='')=>'<span class="adm10-status '+cls+'">'+m105E(s)+'</span>';
const m105Field=(k,v)=>'<div class="ent101-field"><small>'+m105E(k)+'</small><div>'+v+'</div></div>';
const m105Input=(name,label,value='',type='text',extra='')=>'<label>'+m105E(label)+'<input name="'+name+'" type="'+type+'" value="'+m105E(value)+'" '+extra+'></label>';
const m105Select=(name,label,rows,value,blank)=>'<label>'+m105E(label)+'<select name="'+name+'">'+m105Options(rows,value,blank)+'</select></label>';
const m105Err=(form,msg)=>{form.querySelector('.m105-error').textContent=msg;};
const m105FormEnd=()=>'<div class="m105-wide m105-error" role="alert"></div><div class="m105-wide"><button class="adm10-btn" type="submit">Сохранить</button></div>';
const m105HistoryRows=rows=>m105Table(['Дата','Действие','Ответственный','Кто внес','Комментарий'],rows.map(h=>[m105E(m105Date(h.date)),m105E(h.action),m105E(m105User(h.responsible)),m105E(m105User(h.actor)),m105E(h.detail||'—')]));
function m105Setup(){
 const st=document.createElement('style');st.textContent='.m105-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 16px}.m105-toolbar .active{background:#e8f0fc;border-color:#abc1df}.m105-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.m105-form label{display:grid;gap:6px;min-width:0;font-size:13px;font-weight:650}.m105-form input,.m105-form select,.m105-form textarea{width:100%;min-width:0;box-sizing:border-box;font:inherit;font-size:13px}.m105-form textarea{border:1px solid #dfe6ef;border-radius:8px;min-height:80px;padding:10px;resize:vertical}.m105-wide{grid-column:1/-1}.m105-error,.m105-late{color:#b42318!important}.m105-ok{color:#17643b;background:#e8f5ed}.m105-table{min-width:780px}.m105-table td{overflow-wrap:anywhere;max-width:260px}.m105-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(210px,1fr);gap:10px;overflow:auto;padding-bottom:8px}.m105-col{background:#f1f4f8;border-radius:10px;padding:12px;min-width:0}.m105-col>strong{display:block;font-size:13px;margin:0 0 12px}.m105-item{background:white;border:1px solid #dfe6ef;border-radius:9px;padding:12px;margin:0 0 8px;overflow-wrap:anywhere;font-size:13px}.m105-item a{color:#17477d;font-weight:650}.m105-item small{display:block;margin-top:6px}.m105-chart{display:grid;gap:10px}.m105-chart-row{display:grid;grid-template-columns:80px minmax(0,1fr) 40px;gap:8px;align-items:center;font-size:12px}.m105-chart-track{display:grid;gap:3px}.m105-chart-bar{height:8px;border-radius:3px;min-width:0;background:#17477d}.m105-chart-out{background:#97a9bd}.m105-sub{display:block;font-size:14px;font-weight:700;margin:14px 0 6px}.m105-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.m105-facts{margin-bottom:16px}.m105-form [hidden]{display:none!important}@media(max-width:680px){.m105-form{grid-template-columns:1fr}}';document.head.append(st);
 // Only already explicitly fictional member profiles are seeded.
 const seeds=dir86Data.filter(p=>p.type==='people'&&p.status==='demo-member');
 for(const [i,p] of seeds.entries()){
  const start=task103Date(-120+i*30),paid=task103Date(-100+i*30),due=task103Date(i===0?90:-5),company=ent101Related(p).find(x=>x.type==='companies')?.id||'';
  const period={id:m105Id(),personId:p.id,companyId:company,start,end:'',reason:'',basis:'Учебный пример',assigneeId:'director-demo',paid,due,history:[]};
  period.history.push({at:start+'T09:00:00Z',date:start,actor:'director-demo',responsible:'director-demo',action:'Вступление',detail:'Учебный пример'});
  period.history.push({at:paid+'T09:00:00Z',date:paid,actor:'director-demo',responsible:'director-demo',action:'Отмечена оплата',detail:'Учебный пример'});
  m105Periods.push(period);
 }
 if(!dir86Queue.some(r=>r.kind==='membership')){
  dir86Queue.push({id:Math.max(0,...dir86Queue.map(r=>Number(r.id)||0))+1,kind:'membership',title:'Учебная заявка: вступление в Опору',purpose:'join',source:'Вручную',status:'Новый',createdAt:new Date().toISOString(),owner:'Не назначен',outcome:'',description:'Учебная заявка для проверки воронки. Сопоставьте с учебным профилем.',history:[]});
 }
}
function m105Overview(el){
 const periods=m105Members(),active=periods.filter(m105Current),candidates=m105CandidateRows().filter(r=>!m105Terminal.includes(m105Stage(r))&&!req104Closed(r));
 const fromDefault=task103Date().slice(0,4)+'-01-01',toDefault=task103Date();
 el.innerHTML=adm10Panel('Сводка членства','<div class="adm10-filters">'+m105Input('from','С',''+fromDefault,'date')+m105Input('to','По',toDefault,'date')+'</div><div id="m105-overview"></div>')+adm10Panel('Кандидаты, требующие внимания',candidates.filter(r=>!r.assigneeId||req104Late(r)).map(r=>'<div class="adm10-row"><div><strong>'+m105E(r.title)+'</strong><small>'+m105E(!r.assigneeId?'Не назначен ответственный':'Просрочено')+'</small></div>'+adm10Btn(m105URL('candidates','&candidate='+r.id),'Карточка')+'</div>').join('')||adm10Note('Нет кандидатов по этим условиям.'));
 const render=()=>{
  const from=el.querySelector('[name=from]').value,to=el.querySelector('[name=to]').value,box=el.querySelector('#m105-overview');
  if(!m105ValidDate(from)||!m105ValidDate(to)||from>to){box.innerHTML=adm10Note('Укажите корректный период.');return;}
  const incoming=periods.filter(p=>p.start>=from&&p.start<=to),out=periods.filter(p=>p.end&&p.end>=from&&p.end<=to),late=active.filter(p=>m105Payment(p)==='Просрочен');
  const metrics=[[active.length,'Действующие члены','members'],[candidates.length,'Кандидаты','candidates'],[incoming.length,'Вступили за период','history'],[out.length,'Выбыли за период','history'],[late.length,'Просроченные платежи','members&payment=late']];
  const ms={};for(const p of incoming){const k=p.start.slice(0,7);(ms[k]??=[0,0])[0]++;}for(const p of out){const k=p.end.slice(0,7);(ms[k]??=[0,0])[1]++;}
  const max=Math.max(1,...Object.values(ms).flat());
  box.innerHTML='<div class="adm10-metrics">'+metrics.map(([n,s,tab])=>'<a class="adm10-stat" href="'+m105E(m105URL(tab))+'"><strong>'+n+'</strong><span>'+m105E(s)+'</span></a>').join('')+'</div><strong class="m105-sub">Динамика членства</strong><small>Вступления / выбытия</small><div class="m105-chart">'+Object.entries(ms).sort().map(([month,[a,b]])=>'<div class="m105-chart-row"><span>'+m105E(month)+'</span><div class="m105-chart-track"><div class="m105-chart-bar" style="width:'+100*a/max+'%"></div><div class="m105-chart-bar m105-chart-out" style="width:'+100*b/max+'%"></div></div><span>'+a+' / '+b+'</span></div>').join('')+'</div>'+(Object.keys(ms).length?'':adm10Note('Нет вступлений и выбытий за период.'));
 };
 el.querySelectorAll('input').forEach(x=>x.onchange=render);render();
}
function m105List(el,q){
 el.innerHTML=adm10Panel('Реестр членов Опоры','<div class="adm10-filters"><input id="m105-search" type="search" placeholder="ФИО, компания"><select id="m105-status"><option value="active">Действующие</option><option value="former">Бывшие</option><option value="all">Все</option></select><select id="m105-payment"><option value="">Все платежи</option><option value="Просрочен">Просрочен</option><option value="Не просрочен">Не просрочен</option><option value="Срок не задан">Срок не задан</option></select><select id="m105-sort"><option value="name">По имени</option><option value="date">По дате вступления</option><option value="pay">По дате оплаты</option></select></div><div id="m105-rows"></div>');
 if(q.get('payment')==='late')el.querySelector('#m105-payment').value='Просрочен';
 const render=()=>{
  const query=el.querySelector('#m105-search').value.toLowerCase(),status=el.querySelector('#m105-status').value,pay=el.querySelector('#m105-payment').value,sort=el.querySelector('#m105-sort').value;
  const rows=m105Latest().filter(p=>(status==='all'||(status==='active')===m105Current(p))&&(!pay||m105Current(p)&&m105Payment(p)===pay)&&[m105Name(p.personId),m105Name(p.companyId)].join(' ').toLowerCase().includes(query)).sort((a,b)=>sort==='date'?b.start.localeCompare(a.start):sort==='pay'?(b.paid||'').localeCompare(a.paid||''):m105Name(a.personId).localeCompare(m105Name(b.personId),'ru'));
  el.querySelector('#m105-rows').innerHTML=m105Table(['Член Опоры','Компания','Дата вступления','Статус','Дата оплаты','Платеж','Комитеты','Ответственный','Активность',''],rows.map(p=>[m105LinkProfile(p.personId),p.companyId?m105LinkProfile(p.companyId):'—',m105E(m105Date(p.start)),m105Badge(p.end?'Бывший':'Действующий'),m105E(m105Date(p.paid)),p.end?'—':m105Badge(m105Payment(p),m105Payment(p)==='Просрочен'?'m105-late':m105Payment(p)==='Не просрочен'?'m105-ok':''),m105E(m105Committees(p).map(x=>x.name).join(' · ')||'—'),m105E(m105User(p.assigneeId)),m105E(m105Date(m105Activity(p))),adm10Btn(m105URL('members','&id='+encodeURIComponent(p.id)),'Карточка')]));
 };
 el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function m105Candidates(el,q){
 const rows=m105CandidateRows(),canCreate=acl102Allowed('membership','create',{direction:'Членство',assigneeId:acl102Current})&&acl102Allowed('requests','create',{direction:'Членство',assigneeId:acl102Current});
 el.innerHTML=adm10Panel('Кандидаты','<div class="m105-toolbar">'+(canCreate?adm10Btn(req104URL()+'&new=1&kind=membership','Добавить кандидата'):'')+adm10Btn(req104URL()+'&direction='+encodeURIComponent('Членство'),'Общий реестр обращений')+'</div><div class="adm10-filters"><input id="m105-c-search" type="search" placeholder="Тема, ФИО, компания"><select id="m105-stage"><option value="">Все этапы</option>'+m105Options([...m105Stages,'Закрыто в реестре'].map(s=>[s,s]),'')+'</select><select id="m105-view"><option value="list">Список</option><option value="board">Канбан</option></select></div><div id="m105-c-rows"></div>');
 const render=()=>{
  const query=el.querySelector('#m105-c-search').value.toLowerCase(),stage=el.querySelector('#m105-stage').value,view=el.querySelector('#m105-view').value,shown=rows.filter(r=>(!stage||m105Stage(r)===stage)&&[r.title,m105Name(r.requesterId),m105Name(r.companyId)].join(' ').toLowerCase().includes(query));
  const link=r=>m105URL('candidates','&candidate='+r.id),card=r=>'<div class="m105-item"><a href="'+m105E(link(r))+'">'+m105E(r.title)+'</a><small>'+m105E(m105Name(r.requesterId))+'</small><small>'+m105E(req104Owner(r))+'</small></div>';
  el.querySelector('#m105-c-rows').innerHTML=view==='board'?'<div class="m105-board">'+[...m105Stages,'Закрыто в реестре'].filter(s=>!stage||s===stage).map(s=>'<div class="m105-col"><strong>'+m105E(s)+' · '+shown.filter(r=>m105Stage(r)===s).length+'</strong>'+shown.filter(r=>m105Stage(r)===s).map(card).join('')+'</div>').join('')+'</div>':m105Table(['Обращение','Кандидат','Компания','Этап','Ответственный','Срок',''],shown.map(r=>['<a href="'+m105E(link(r))+'">#'+m105E(r.id)+' · '+m105E(r.title)+'</a>',m105E(m105Name(r.requesterId)),r.companyId?m105E(m105Name(r.companyId)):'—',m105Badge(m105Stage(r)),m105E(req104Owner(r)),m105E(r.due?r.due.replace('T',' '):'—'),adm10Btn(link(r),'Карточка')]));
 };
 el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function m105Candidate(el,r){
 const e=m105E,stage=m105Stage(r),closed=m105Terminal.includes(stage)||req104Closed(r),canEdit=m105CanCandidate(r,'edit')&&!closed,canDirectory=m105Directory();
 const fields='<div class="ent101-fields m105-facts">'+m105Field('Этап',m105Badge(stage))+m105Field('Ответственный',e(req104Owner(r)))+m105Field('Кандидат',m105LinkProfile(r.requesterId))+m105Field('Компания',r.companyId?m105LinkProfile(r.companyId):'—')+m105Field('Источник',e(r.source||'Не указан'))+m105Field('Срок обработки',e(r.due?r.due.replace('T',' '):'—'))+'</div>';
 const actions='<div class="m105-actions">'+adm10Btn(req104URL(r.id),'Общее обращение')+(acl102Allowed('tasks','create')?adm10Btn(task103URL()+'&new=1&link='+encodeURIComponent('request:'+r.id),'Создать задачу'):'')+'</div>';
 const period=m105Members().find(p=>p.requestId===r.id);
 el.innerHTML=adm10Panel('Кандидат · '+r.title,fields+actions+(period?adm10Btn(m105URL('members','&id='+period.id),'Карточка членства'):'')+(r.outcome?'<p>'+e(r.outcome)+'</p>':''));
 const history=(r.history||[]).slice().reverse();const historyHTML=adm10Panel('История обращения',history.map(h=>'<div class="adm10-row"><div><strong>'+e(h.detail)+'</strong><small>'+e(m105User(h.actor))+'</small></div><small>'+e(req104Date(h.at))+'</small></div>').join('')||adm10Note('История пока отсутствует.'));
 if(canEdit){
  const persons=dir86Data.filter(p=>p.type==='people').map(p=>[p.id,p.name]),companies=dir86Data.filter(p=>p.type==='companies').map(p=>[p.id,p.name]);
  el.innerHTML+=adm10Panel('Обработка кандидата','<form class="m105-form" id="m105-c-edit">'+(canDirectory?m105Select('person','Кандидат из справочника',persons,r.requesterId,'Не сопоставлен')+m105Select('company','Компания из справочника',companies,r.companyId,'Не указана'):'')+m105Select('owner','Ответственный',m105Users(),r.assigneeId,'Не назначен')+m105Select('stage','Этап',m105Stages.map(x=>[x,x]),stage)+'<label class="m105-wide">Комментарий / причина отказа<textarea name="note" maxlength="1000"></textarea></label><div class="m105-wide m105-form" id="m105-join" hidden>'+m105Input('start','Дата вступления',task103Date(),'date')+m105Input('basis','Основание вступления','','text','maxlength="200"')+m105Input('paid','Дата последней оплаты','','date')+m105Input('due','Следующая дата оплаты','','date')+'</div>'+m105FormEnd()+'</form>');
  el.insertAdjacentHTML('beforeend',historyHTML);
  const form=el.querySelector('#m105-c-edit'),sync=()=>{const joining=form.elements.stage.value===m105Stages[5];const host=form.querySelector('#m105-join');host.hidden=!joining;host.querySelectorAll('input').forEach(x=>x.disabled=!joining);};form.elements.stage.onchange=sync;sync();
  form.onsubmit=ev=>{
   ev.preventDefault();if(!m105CanCandidate(r,'edit')||m105Terminal.includes(m105Stage(r))||req104Closed(r))return;
   const d=new FormData(form),get=k=>String(d.get(k)||'').trim(),next=get('stage'),person=canDirectory?get('person'):r.requesterId||'',company=canDirectory?get('company'):r.companyId||'',owner=get('owner'),note=get('note'),joining=next===m105Stages[5],reject=[m105Stages[7],m105Stages[8]].includes(next),error=msg=>m105Err(form,msg);
   if(!m105Stages.includes(next)||person&&!m105Person(person)||company&&!m105Company(company)||owner&&!m105Users().some(x=>x[0]===owner))return error('Проверьте выбранные значения.');
   if(reject&&!note)return error('Укажите причину отказа.');
   const user=acl102Users.find(u=>u.id===owner),nextR={...r,requesterId:person,companyId:company,assigneeId:owner,owner:user?(user.owner||user.name):'Не назначен'};
   if(!m105CanCandidate(nextR,'edit')||!m105CanCandidate(nextR))return error('Нет прав на выбранное назначение.');
   let period=null;
   if(joining){
    const start=get('start'),basis=get('basis'),paid=get('paid'),due=get('due'),last=m105Periods.filter(p=>p.personId===person&&p.end).map(p=>p.end).sort().pop();
    if(!canDirectory||!person||!m105Person(person)||!owner||!basis||!m105ValidDate(start)||start>task103Date()||last&&start<last||paid&&(!m105ValidDate(paid)||paid>task103Date())||!m105ValidDate(due)||paid&&due<paid)return error('Укажите кандидата, ответственного, основание, корректную дату вступления и срок следующей оплаты.');
    if(m105Active(person))return error('У этого человека уже есть действующее членство.');
    period={id:m105Id(),personId:person,companyId:company,start,basis,paid,due,end:'',reason:'',assigneeId:owner,requestId:r.id,history:[]};
    if(!m105Can(period,'create')||!m105Can(period))return error('Нет прав на создание членства.');
   }
   Object.assign(r,nextR,{memberStage:next,status:joining?'Завершено':reject?'Закрыт без результата':next==='Отложено'?'Ожидание':next===m105Stages[0]?'Новый':'В работе',outcome:joining?'Учебное вступление оформлено':reject?note:r.outcome||'',closedAt:joining||reject?new Date().toISOString():''});
   req104Log(r,'Членство: '+next+(note?' · '+note:''));
   if(period){m105Periods.push(period);m105Log(period,m105Periods.some(p=>p!==period&&p.personId===person)?'Повторное вступление':'Вступление',period.basis,period.start);if(period.paid)m105Log(period,'Отмечена оплата','Следующая дата: '+m105Date(period.due),period.paid);go(m105URL('members','&id='+period.id));}else m105Candidate(el,r);
  };
 }else el.insertAdjacentHTML('beforeend',historyHTML);
}
function m105Detail(el,p){
 const e=m105E,active=m105Current(p),canEdit=active&&m105Can(p,'edit'),related=acl102Requests().filter(r=>r.requesterId===p.personId||r.id===p.requestId),tasks=acl102Tasks().filter(t=>t.entityId===p.personId||related.some(r=>r.id===t.request));
 const fields='<div class="ent101-fields m105-facts">'+m105Field('Человек',m105LinkProfile(p.personId))+m105Field('Компания',p.companyId?m105LinkProfile(p.companyId):'—')+m105Field('Статус',m105Badge(active?'Действующий':'Бывший'))+m105Field('Дата вступления',e(m105Date(p.start)))+m105Field('Основание',e(p.basis||'—'))+m105Field('Ответственный',e(m105User(p.assigneeId)))+m105Field('Дата последней оплаты',e(m105Date(p.paid)))+m105Field('Платеж',active?m105Badge(m105Payment(p),m105Payment(p)==='Просрочен'?'m105-late':''):'—')+(active?'':m105Field('Дата выхода',e(m105Date(p.end)))+m105Field('Причина выхода',e(p.reason)))+'</div>';
 el.innerHTML=adm10Panel('Карточка членства · '+m105Name(p.personId),fields+'<div class="m105-actions">'+(m105Directory()?adm10Btn(adm10Link('directory','&id='+encodeURIComponent(p.personId)),'Единая карточка человека'):'')+(acl102Allowed('analytics','read')&&m105Directory()&&typeof eng142URL==='function'?adm10Btn(eng142URL(p.personId),'Активность участника'):'')+(acl102Allowed('tasks','create')&&m105Directory()?adm10Btn(task103URL()+'&new=1&link='+encodeURIComponent('entity:'+p.personId),'Создать задачу'):'')+(!active&&m105Directory()&&acl102Allowed('membership','create')&&acl102Allowed('requests','create')?adm10Btn(req104URL()+'&new=1&kind=membership&person='+encodeURIComponent(p.personId)+(p.companyId?'&company='+encodeURIComponent(p.companyId):''),'Повторное вступление'):'')+'</div>');
 if(canEdit){
  if(!p.finLegacyCaptured)el.innerHTML+=adm10Panel('Даты оплаты (прежний учет)','<form class="m105-form" id="m105-pay">'+m105Input('paid','Дата последней оплаты',p.paid,'date')+m105Input('due','Следующая дата оплаты',p.due,'date','required')+m105FormEnd()+'</form>'+adm10Note('Сведения прежнего учета без сумм. После первого начисления даты синхронизируются с денежным реестром.'));
  el.innerHTML+=adm10Panel('Ответственный','<form class="m105-form" id="m105-owner">'+m105Select('owner','Ответственный сотрудник',m105Users(),p.assigneeId,'Не назначен')+m105FormEnd()+'</form>');
  el.innerHTML+=adm10Panel('Прекращение членства','<form class="m105-form" id="m105-exit">'+m105Input('end','Дата прекращения',task103Date(),'date','required')+'<label class="m105-wide">Причина выхода<textarea name="reason" required maxlength="1000"></textarea></label><label class="m105-wide">Подтвердите прекращение членства<select name="confirm" required><option value="">Выберите</option><option value="yes">Прекратить членство</option></select></label>'+m105FormEnd()+'</form>'+adm10Note('Профиль, обращения, задачи и история человека сохраняются.'));

 }
 if(typeof fin143MemberHTML==='function')el.innerHTML+=fin143MemberHTML(p);
 el.innerHTML+=adm10Panel('Периоды членства',m105Table(['Вступление','Прекращение','Причина','Ответственный'],m105Members().filter(x=>x.personId===p.personId).sort((a,b)=>b.start.localeCompare(a.start)).map(x=>[e(m105Date(x.start)),e(m105Date(x.end)),e(x.reason||'—'),e(m105User(x.assigneeId))])));
 el.innerHTML+=adm10Panel('Связанные обращения',related.map(r=>'<div class="adm10-row"><strong>'+e(r.title)+'</strong>'+adm10Btn(req104URL(r.id),'Открыть')+'</div>').join('')||adm10Note('Нет связанных записей.'))+adm10Panel('Связанные задачи',tasks.map(t=>'<div class="adm10-row"><strong>'+e(t.title)+'</strong>'+adm10Btn(task103URL(t.id),'Открыть')+'</div>').join('')||adm10Note('Нет связанных записей.'))+adm10Panel('Комитеты, мероприятия и документы',(m105Committees(p).map(x=>'<div class="adm10-row"><strong>'+e(x.name)+'</strong>'+adm10Btn(typeof c106URL==='function'?c106URL(x.id,'roster'):x.id+'.html','Комитет')+'</div>').join('')||adm10Note('Нет подтвержденных связей с комитетами в учебной базе.'))+adm10Note('Подтвержденные посещения и персональные документы пока не мигрированы.')+(m105Directory()?adm10Btn(adm10Link('directory','&id='+encodeURIComponent(p.personId)),'Карточка человека'):''))+adm10Panel('История членства',m105HistoryRows(m105Members().filter(x=>x.personId===p.personId).flatMap(x=>x.history||[]).sort((a,b)=>b.at.localeCompare(a.at))));
 // InnerHTML additions recreate the DOM; bind all forms after final rendering.
 if(canEdit)m105BindMemberForms(el,p);
 if(typeof fin143Bind==='function')fin143Bind(el,p);
}
function m105BindMemberForms(el,p){
 const pay=el.querySelector('#m105-pay'),owner=el.querySelector('#m105-owner'),exit=el.querySelector('#m105-exit');
 if(pay)pay.onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,paid=f.elements.paid.value,due=f.elements.due.value;if(!m105Can(p,'edit')||!m105Current(p)||p.finLegacyCaptured)return;if(paid&&(!m105ValidDate(paid)||paid>task103Date())||!m105ValidDate(due)||paid&&due<paid)return m105Err(f,'Проверьте даты. Срок оплаты не может быть раньше последней оплаты.');const old=m105Date(p.paid)+' / '+m105Date(p.due);p.paid=paid;p.due=due;m105Log(p,'Изменены сведения об оплате',old+' → '+m105Date(paid)+' / '+m105Date(due),paid||task103Date());m105Detail(el,p);};
 if(owner)owner.onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,id=f.elements.owner.value;if(!m105Can(p,'edit')||!m105Current(p))return;if(!id||!m105Users().some(x=>x[0]===id)||!m105Can({...p,assigneeId:id},'edit')||!m105Can({...p,assigneeId:id}))return m105Err(f,'Выберите доступного ответственного.');const old=m105User(p.assigneeId);p.assigneeId=id;m105Log(p,'Изменен ответственный',old+' → '+m105User(id));m105Detail(el,p);};
 if(exit)exit.onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,end=f.elements.end.value,reason=f.elements.reason.value.trim();if(!m105Can(p,'edit')||!m105Current(p))return;if(!m105ValidDate(end)||end<p.start||end>task103Date()||!reason||f.elements.confirm.value!=='yes')return m105Err(f,'Укажите корректную дату, причину и подтвердите выход.');p.end=end;p.reason=reason;if(typeof c106MembershipEnded==='function')c106MembershipEnded(p.personId,end);m105Log(p,'Прекращение членства',reason,end);m105Detail(el,p);};
}
function m105History(el){
 const all=m105Members().flatMap(p=>(p.history||[]).map(h=>({...h,personId:p.personId,period:p.id}))).sort((a,b)=>b.at.localeCompare(a.at));
 el.innerHTML=adm10Panel('История членства','<div class="adm10-filters"><input id="m105-h-search" type="search" placeholder="ФИО, действие"><select id="m105-h-action"><option value="">Все действия</option>'+m105Options([...new Set(all.map(h=>h.action))].map(s=>[s,s]),'')+'</select></div><div id="m105-h-rows"></div>');
 const render=()=>{const s=el.querySelector('#m105-h-search').value.toLowerCase(),a=el.querySelector('#m105-h-action').value;el.querySelector('#m105-h-rows').innerHTML=m105Table(['Дата','Человек','Действие','Ответственный','Кто внес','Комментарий',''],all.filter(h=>(!a||a===h.action)&&[m105Name(h.personId),h.action,h.detail].join(' ').toLowerCase().includes(s)).map(h=>[m105E(m105Date(h.date)),m105E(m105Name(h.personId)),m105E(h.action),m105E(m105User(h.responsible)),m105E(m105User(h.actor)),m105E(h.detail||'—'),adm10Btn(m105URL('members','&id='+h.period),'Карточка')]));};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function m105Init(el){
 const q=params(),tabs=[['overview','Обзор'],['members','Члены Опоры'],['candidates','Кандидаты'],['history','История членства']],tab=tabs.some(x=>x[0]===q.get('tab'))?q.get('tab'):'overview';
 el.innerHTML='<div class="m105-toolbar">'+tabs.map(([id,n])=>'<a class="adm10-btn'+(id===tab?' active':'')+'" href="'+m105E(m105URL(id))+'">'+m105E(n)+'</a>').join('')+'</div><div id="m105-body"></div>';
 const body=el.querySelector('#m105-body');
 if(tab==='members'&&q.get('id')){const p=m105Members().find(x=>x.id===q.get('id'));if(p)m105Detail(body,p);else body.innerHTML=adm10Note('Запись недоступна.');}
 else if(tab==='candidates'&&q.get('candidate')){const r=m105CandidateRows().find(x=>String(x.id)===q.get('candidate'));if(r)m105Candidate(body,r);else body.innerHTML=adm10Note('Кандидат недоступен.');}
 else if(tab==='overview')m105Overview(body);else if(tab==='members')m105List(body,q);else if(tab==='candidates')m105Candidates(body,q);else m105History(body);
}
