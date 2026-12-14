/* 10.3.1 — task workspace, shared task registry, session-only. */
const task103E=adm10E;
const task103Priorities=['Обычный','Высокий','Срочный'];
const task103Now=()=>new Date(Date.now()+10800000).toISOString().slice(0,16);
const task103Date=(delta=0)=>new Date(Date.now()+10800000+delta*86400000).toISOString().slice(0,10);
const task103Due=t=>t.due||'';
const task103Open=t=>t.status!=='Выполнена';
const task103Overdue=(t,now=task103Now())=>task103Open(t)&&!!t.due&&t.due<now;
const task103Today=(t,today=task103Date())=>task103Open(t)&&t.due?.slice(0,10)===today;
const task103URL=(id='')=>adm10Link('tasks',id?'&id='+encodeURIComponent(id):'');
const task103Owner=t=>acl102Users.find(u=>u.id===t.assigneeId)?.name||t.owner||'Не назначен';
const task103Author=t=>acl102Users.find(u=>u.id===t.authorId)?.name||'Не указан';
const task103Own=(t,u=acl102User())=>!!u&&(t.assigneeId?t.assigneeId===u.id:!!u.owner&&t.owner===u.owner);
const task103Can=(t,action='read')=>acl102Allowed('tasks',action,acl102TaskContext(t))&&(typeof e110TaskGate!=='function'||e110TaskGate(t))&&(typeof p111TaskGate!=='function'||p111TaskGate(t,action))&&(typeof l107TaskGate!=='function'||l107TaskGate(t,action))&&(!t.request||!dir86Queue.some(r=>r.id===t.request&&adm10Dir(r)==='Деловой консьерж'&&!req104Can(r)));
const task103Audit=(t,action,detail)=>{(t.history??=[]).unshift({at:new Date().toISOString(),actor:acl102Current,action,detail});acl102Log(action,'Задача №'+t.id)};
const task103Sort=(a,b)=>Number(task103Open(b))-Number(task103Open(a))||Number(task103Overdue(b))-Number(task103Overdue(a))||(a.due||'9999').localeCompare(b.due||'9999')||task103Priorities.indexOf(b.priority)-task103Priorities.indexOf(a.priority)||b.id-a.id;
function task103Setup(){
 const seeds=[{direction:'Деловой консьерж',due:task103Date(-1)+'T17:00',assigneeId:'director-demo'},{direction:'Деловой консьерж',due:task103Date()+'T16:00',assigneeId:'concierge-demo'},{direction:'Мероприятия',due:task103Date(2)+'T12:00',assigneeId:''}];
 adm10Tasks.forEach((t,i)=>{Object.assign(t,{authorId:'super-demo',createdAt:new Date().toISOString(),description:'Учебная задача для проверки рабочего процесса.',result:'',comments:[],history:[],...(seeds[i]||{})});});
 const st=document.createElement('style');st.textContent='.t103-dialog{border:1px solid #dfe6ef;border-radius:16px;padding:0;width:min(760px,calc(100% - 24px));max-height:88vh;overflow:auto;background:white;color:#192b42;box-shadow:0 20px 70px #172b4540}.t103-dialog::backdrop{background:#15263e66}.t103-dialog-top{display:flex;align-items:center;justify-content:space-between;padding:15px 20px;border-bottom:1px solid #dfe6ef}.t103-dialog-body{padding:18px}.t103-dialog-body .adm10-panel{border:0;padding:0;margin:0}.t103-row-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.t103-card-top{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.t103-card-top>a{flex:1;min-width:0}.t103-edit{font-size:12px!important;padding:5px 8px!important}.t103-item[draggable=true]{cursor:grab;user-select:none;transition:opacity .15s,box-shadow .15s}.t103-item[draggable=true]:active{cursor:grabbing}.t103-drag-handle{color:#8a9ab0;letter-spacing:-2px;font-size:17px;line-height:1}.t103-dragging{opacity:.42}.adm10-column[data-t103-column]{min-height:180px;border:2px solid transparent;transition:background .12s,border-color .12s}.adm10-column.t103-drop-active{background:#e8f0fc;border-color:#6394ce}.t103-drop-before{box-shadow:0 -4px 0 #17477d!important}.t103-drop-after{box-shadow:0 4px 0 #17477d!important}.t103-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px}.t103-toolbar .active{background:#e8f0fc;border-color:#aabed8}.t103-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #dfe6ef;flex-wrap:wrap}.t103-row:last-child{border-bottom:0}.t103-row a,.t103-item a{color:#17477d;font-weight:650;font-size:14px;overflow-wrap:anywhere}.t103-meta{display:flex;gap:8px;flex-wrap:wrap;margin-top:5px;font-size:12px;color:#62738a}.t103-late{color:#b42318!important}.t103-urgent{color:#a24516}.t103-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.t103-form label{display:grid;gap:6px;min-width:0;font-size:13px;font-weight:650}.t103-form input,.t103-form select,.t103-form textarea{width:100%;min-width:0;box-sizing:border-box}.t103-form textarea{border:1px solid #dfe6ef;border-radius:8px;padding:10px;font:inherit;font-size:13px;resize:vertical;min-height:84px}.t103-wide{grid-column:1/-1}.t103-error{color:#b42318;font-size:13px}.t103-calendar-scroll{overflow:auto}.t103-calendar{display:grid;grid-template-columns:repeat(7,minmax(95px,1fr));gap:5px;min-width:700px}.t103-day{border:1px solid #dfe6ef;min-height:95px;border-radius:8px;padding:7px;min-width:0}.t103-day.today{border:2px solid #17477d}.t103-day.out{background:#f4f6fa;color:#a6afbd}.t103-weekday{font-size:12px;text-align:center;padding:5px;color:#62738a}.t103-cal-item{display:block;background:#edf2f8;padding:5px;margin:4px 0;border-radius:5px;font-size:11px;overflow-wrap:anywhere;color:#17477d}.t103-item{padding:10px!important}.t103-item select{margin-top:8px}.t103-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px}.t103-field{padding:10px 0;border-bottom:1px solid #dfe6ef;overflow-wrap:anywhere}.t103-field small{display:block}.t103-comment{white-space:pre-wrap;overflow-wrap:anywhere}.t103-heading{font-size:20px!important;margin:0 0 12px!important}.t103-filters select{max-width:230px}.t103-form button{justify-self:start}@media(max-width:680px){.t103-form,.t103-detail-grid{grid-template-columns:1fr}.t103-filters select{max-width:100%}}';document.head.append(st);
}
function task103Status(t,value){
 if(!task103Can(t,'edit')||!adm10States.includes(value)||value===t.status)return false;
 if(value==='Выполнена'&&!String(t.result||'').trim())return false;
 const old=t.status;t.status=value;t.completedAt=value==='Выполнена'?new Date().toISOString():'';
 task103Audit(t,'Изменен статус задачи',old+' → '+value);return true;
}
function task103Links(){
 const rows=[];
 for(const r of acl102Requests())rows.push({key:'request:'+r.id,name:'Обращение №'+r.id+' — '+r.title,direction:adm10Dir(r),committee:acl102RequestContext(r).committee,request:r.id,url:adm10Link('requests','&id='+r.id)});
 if(acl102ScopesFor(acl102User(),'directory','read').includes('all'))for(const p of dir86Data)rows.push({key:'entity:'+p.id,name:(p.type==='people'?'Человек: ':'Компания: ')+p.name,entityId:p.id,url:'admin.html?section=directory&id='+encodeURIComponent(p.id)});
 for(const x of (typeof e110Rows==='function'?e110Rows():ev91Data))if(typeof e110Can==='function'?e110Can(x):acl102Allowed('events','read',{direction:'Мероприятия',owner:x.org}))rows.push({key:'event:'+x.id,name:'Мероприятие: '+x.title,direction:x.org==='Комитет'?'Комитеты':'Мероприятия',committee:x.committee||'',eventId:x.id,url:typeof e110Card==='function'?e110Card(x):ev91URL(x)});
 for(const c of com87Data)if(acl102Allowed('committees','read',{direction:'Комитеты',committee:c.id}))rows.push({key:'committee:'+c.id,name:'Комитет: '+c.name,direction:'Комитеты',committee:c.id,url:typeof c106URL==='function'?c106URL(c.id,'tasks'):c.id+'.html'});
 if(typeof p111Rows==='function')for(const p of p111Rows())rows.push({key:'project:'+p.id,name:'Проект: '+p111Title(p),direction:'Проекты',projectId:p.id,url:p111Card(p)});
 for(const x of news92)if(acl102Allowed('media','read',{direction:'Бизнес-медиа',owner:x.owner}))rows.push({key:'news:'+x.id,name:'Публикация: '+x.title,direction:'Бизнес-медиа',newsId:x.id,url:typeof b112Card==='function'?b112Card(x):news92Public(x)?news92Link(x):adm10Link('media')});
 for(const x of org94Docs)if(acl102Allowed('site','read',{direction:'Администрация'}))rows.push({key:'document:'+x.id,name:'Документ: '+x.title,direction:'Администрация',documentId:x.id,url:'documents.html'});
 return rows;
}
function task103Linked(t,rows=task103Links()){
 return rows.find(x=>x.key===(t.request?'request:'+t.request:t.entityId?'entity:'+t.entityId:t.eventId?'event:'+t.eventId:t.newsId?'news:'+t.newsId:t.documentId?'document:'+t.documentId:t.projectId?'project:'+t.projectId:t.committee?'committee:'+t.committee:''));
}
function task103Meta(t){
 const e=task103E;
 return '<div class="t103-meta"><span>'+e(task103Owner(t))+'</span><span class="'+(t.priority==='Срочный'?'t103-urgent':'')+'">'+e(t.priority)+'</span><span class="'+(task103Overdue(t)?'t103-late':'')+'">'+e(t.due?(task103Overdue(t)?'Просрочено · ':'')+t.due.replace('T',' '):'Без срока')+'</span></div>';
}
function task103Row(t,edit=true){
 const e=task103E;
 return '<div class="t103-row"><div><a href="'+e(task103URL(t.id))+'">'+e(t.title)+'</a>'+task103Meta(t)+'</div><div class="t103-row-actions">'+ (edit&&task103Can(t,'edit')?'<a class="adm10-btn t103-edit" data-t103-edit="'+t.id+'" href="'+e(task103URL(t.id)+'&edit=1')+'">Редактировать</a><select data-t103-status="'+t.id+'" aria-label="Статус задачи">'+adm10Opt(adm10States,t.status)+'</select>':'<span class="adm10-status">'+e(t.status)+'</span>')+'</div></div>';
}
function task103BindStatuses(el,refresh,quick=false){
 el.querySelectorAll('[data-t103-status]').forEach(x=>x.onchange=()=>{const t=acl102Tasks().find(t=>String(t.id)===x.dataset.t103Status);if(t&&task103Can(t,'edit')&&x.value==='Выполнена'&&!String(t.result||'').trim()){x.value=t.status;if(quick)task103CompleteDialog(el,t,()=>{},refresh);else go(task103URL(t.id)+'&edit=1&complete=1');return;}if(t)task103Status(t,x.value);refresh()});
}
function task103Desk(el){
 const e=task103E,u=acl102User(),all=acl102Tasks(),mine=all.filter(t=>task103Own(t,u)),org=acl102ScopesFor(u,'tasks','read').includes('all'),rows=org?all:mine;
 const req=acl102Requests(),open=req.filter(r=>!['Завершен','Завершено','Завершена','Закрыт без результата','Закрыто без результата'].includes(r.status));
 const newReq=open.filter(r=>['Новый','Новое','Новая'].includes(r.status)),members=open.filter(r=>adm10Dir(r)==='Членство');
 const stat=(n,label,url)=>'<a class="adm10-stat" href="'+e(url)+'"><strong>'+e(n)+'</strong><span>'+e(label)+'</span></a>';
 const events=ev91Data.filter(x=>x.state==='Опубликовано'&&x.date>=task103Date()&&(typeof e110Can==='function'?e110Can(x):acl102Allowed('events','read',{direction:'Мероприятия',owner:x.org}))).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
 el.innerHTML=adm10Note((org?'Сводка по организации в пределах разрешений. ':'Персональная сводка. ')+u.name+' · Все показатели учебные.')+'<div class="adm10-metrics">'+stat(newReq.length,'Новые обращения',adm10Link('requests'))+stat(rows.filter(t=>task103Today(t)).length,'Задачи на сегодня',task103URL()+'&filter=today'+(org?'':'&mine=1'))+stat(rows.filter(t=>task103Overdue(t)).length,'Просроченные задачи',task103URL()+'&filter=late'+(org?'':'&mine=1'))+stat(members.length,'Открытые обращения по членству',adm10Link('requests'))+'</div>'+adm10Panel('Требуют внимания',rows.filter(t=>task103Open(t)).sort(task103Sort).slice(0,6).map(t=>task103Row(t)).join('')||adm10Note('Нет открытых задач в этой выборке.'))+adm10Panel('Мои задачи',mine.filter(task103Open).sort(task103Sort).slice(0,6).map(t=>task103Row(t)).join('')||adm10Note('Нет назначенных вам открытых задач.'))+adm10Panel('Новые обращения',newReq.slice(0,6).map(r=>'<div class="adm10-row"><div><strong>'+e(r.title)+'</strong><small>'+e(adm10Dir(r))+'</small></div>'+adm10Btn(adm10Link('requests','&id='+r.id),'Открыть')+'</div>').join('')||adm10Note('Нет новых обращений в пределах ваших разрешений.'))+adm10Panel('Ближайшие мероприятия',events.map(x=>'<div class="adm10-row"><div><strong>'+e(x.title)+'</strong><small>'+e(x.date+(x.demo?' · Учебный пример':''))+'</small></div>'+adm10Btn(ev91URL(x),'Открыть')+'</div>').join('')||adm10Note('Нет доступных предстоящих мероприятий.'));
 task103BindStatuses(el,()=>task103Desk(el));
}
function task103Calendar(rows,month){
 const e=task103E,[year,m]=month.split('-').map(Number),first=new Date(Date.UTC(year,m-1,1)),shift=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,m,0)).getUTCDate(),total=Math.ceil((shift+days)/7)*7;
 return '<div class="t103-calendar-scroll"><div class="t103-calendar">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<div class="t103-weekday">'+x+'</div>').join('')+Array.from({length:total},(_,i)=>{const d=new Date(Date.UTC(year,m-1,1+i-shift)),date=d.toISOString().slice(0,10),inside=d.getUTCMonth()===m-1;return '<div class="t103-day '+(!inside?'out ':'')+(date===task103Date()?'today':'')+'"><small>'+d.getUTCDate()+'</small>'+rows.filter(t=>t.due?.slice(0,10)===date).sort(task103Sort).map(t=>'<a class="t103-cal-item '+(task103Overdue(t)?'t103-late':'')+'" href="'+e(task103URL(t.id))+'">'+e(t.due.slice(11,16)+' '+t.title)+'</a>').join('')+'</div>'}).join('')+'</div></div>'+adm10Note('Без срока: '+rows.filter(t=>!t.due).length+'. Время — Смоленск (UTC+3).');
}

/* 10.3.2 — quick editing and native kanban drag/drop. */
let task103BoardOrder=[];
function task103Ordered(rows){
 const known=new Set(task103BoardOrder);
 for(const t of [...adm10Tasks].sort(task103Sort))if(!known.has(t.id)){task103BoardOrder.push(t.id);known.add(t.id)}
 const rank=new Map(task103BoardOrder.map((id,i)=>[id,i]));
 return [...rows].sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity));
}
function task103Reorder(t,status,anchorId=null,after=false){
 if(!task103Can(t,'edit')||t.status!==status||anchorId===t.id)return false;
 task103Ordered(adm10Tasks);
 const old=task103BoardOrder.join(','),order=task103BoardOrder.filter(id=>id!==t.id);
 const anchor=adm10Tasks.find(x=>x.id===anchorId&&x.status===status);
 let at=anchor?order.indexOf(anchor.id)+(after?1:0):-1;
 if(at<0){const last=order.findLastIndex(id=>adm10Tasks.some(x=>x.id===id&&x.status===status));at=last<0?order.length:last+1}
 order.splice(at,0,t.id);task103BoardOrder=order;
 return old!==order.join(',');
}
function task103Dialog(el,label,build){
 const dialog=document.createElement('dialog');dialog.className='t103-dialog';dialog.setAttribute('aria-label',label);
 dialog.innerHTML='<div class="t103-dialog-top"><strong>'+task103E(label)+'</strong><button type="button" class="adm10-btn" aria-label="Закрыть" data-close>×</button></div><div class="t103-dialog-body"></div>';
 el.append(dialog);const close=()=>{if(dialog.open)dialog.close();else dialog.remove()};
 dialog.querySelector('[data-close]').onclick=close;dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 build(dialog.querySelector('.t103-dialog-body'),close);dialog.showModal();
}
function task103QuickEdit(el,t,refresh){
 if(!task103Can(t,'edit'))return;
 task103Dialog(el,'Редактирование задачи №'+t.id,(host,close)=>task103Editor(host,t,{onSave:()=>{close();refresh()},onCancel:close}));
}
function task103CompleteDialog(el,t,done,refresh){
 if(!task103Can(t,'edit'))return;
 task103Dialog(el,'Завершение задачи №'+t.id,(host,close)=>{
  host.innerHTML='<p>'+task103E(t.title)+'</p><form class="t103-form" id="t103-completion"><label class="t103-wide">Результат выполнения<textarea name="result" required maxlength="2000" autofocus>'+task103E(t.result||'')+'</textarea></label><div class="t103-wide t103-error" role="alert"></div><div class="t103-toolbar t103-wide"><button class="adm10-btn" type="submit">Завершить задачу</button><button class="adm10-btn" type="button" data-cancel>Отмена</button></div></form>';
  host.querySelector('[data-cancel]').onclick=()=>{close();refresh()};
  host.querySelector('form').onsubmit=ev=>{
   ev.preventDefault();const result=String(new FormData(ev.target).get('result')||'').trim();
   if(!result||!task103Can(t,'edit')||!task103Open(t)){host.querySelector('[role="alert"]').textContent='Укажите результат. Задача должна быть доступна для изменения.';return;}
   const prior=t.result;t.result=result;
   if(!task103Status(t,'Выполнена')){t.result=prior;host.querySelector('[role="alert"]').textContent='Не удалось изменить статус.';return;}
   task103Audit(t,'Зафиксирован результат','Результат выполнения задачи');close();done();refresh();
  };
 });
}
function task103Move(el,t,status,anchorId,after,refresh){
 if(!task103Can(t,'edit')||!adm10States.includes(status))return false;
 const same=t.status===status;
 const place=()=>{if(task103Reorder(t,status,anchorId,after)&&same)task103Audit(t,'Изменен порядок в канбане',status)};
 if(same){place();refresh();return true}
 if(status==='Выполнена'&&!String(t.result||'').trim()){task103CompleteDialog(el,t,place,refresh);return true}
 if(!task103Status(t,status))return false;
 place();refresh();return true;
}
function task103BindBoard(el,refresh){
 let dragging=null;
 const cols=[...el.querySelectorAll('[data-t103-column]')];
 const clear=()=>{el.querySelectorAll('.t103-drop-active,.t103-drop-before,.t103-drop-after,.t103-dragging').forEach(x=>x.classList.remove('t103-drop-active','t103-drop-before','t103-drop-after','t103-dragging'))};
 const target=(ev,col)=>{const card=ev.target.closest('[data-t103-card]');if(!card||!col.contains(card)||Number(card.dataset.t103Card)===dragging)return {id:null,after:false,card:null};const r=card.getBoundingClientRect();return {id:Number(card.dataset.t103Card),after:ev.clientY>r.top+r.height/2,card}};
 el.querySelectorAll('[data-t103-card][draggable="true"]').forEach(card=>{
  card.addEventListener('dragstart',ev=>{const t=acl102Tasks().find(x=>x.id===Number(card.dataset.t103Card));if(!t||!task103Can(t,'edit')||!ev.dataTransfer){ev.preventDefault();return}dragging=t.id;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',String(t.id));card.classList.add('t103-dragging')});
  card.addEventListener('dragend',()=>{dragging=null;clear()});
 });
 cols.forEach(col=>{
  col.addEventListener('dragover',ev=>{if(dragging===null)return;ev.preventDefault();if(ev.dataTransfer)ev.dataTransfer.dropEffect='move';el.querySelectorAll('.t103-drop-active,.t103-drop-before,.t103-drop-after').forEach(x=>x.classList.remove('t103-drop-active','t103-drop-before','t103-drop-after'));col.classList.add('t103-drop-active');const p=target(ev,col);if(p.card)p.card.classList.add(p.after?'t103-drop-after':'t103-drop-before')});
  col.addEventListener('dragleave',ev=>{if(ev.relatedTarget&&col.contains(ev.relatedTarget))return;col.classList.remove('t103-drop-active');col.querySelectorAll('.t103-drop-before,.t103-drop-after').forEach(x=>x.classList.remove('t103-drop-before','t103-drop-after'))});
  col.addEventListener('drop',ev=>{if(dragging===null)return;ev.preventDefault();const t=acl102Tasks().find(x=>x.id===dragging),p=target(ev,col);const self=ev.target.closest('[data-t103-card]');const sameCard=self&&Number(self.dataset.t103Card)===dragging;dragging=null;clear();if(t&&!sameCard)task103Move(el,t,col.dataset.t103Column,p.id,p.after,refresh)});
 });
}

function task103List(el){
 const q=params(),e=task103E;
 let view=['list','kanban','calendar'].includes(q.get('view'))?q.get('view'):'list',period=['all','today','late','open','done'].includes(q.get('filter'))?q.get('filter'):'all',mine=q.get('mine')==='1',query='',priority='',month=task103Date().slice(0,7);
 function render(){
  const rows=acl102Tasks().filter(t=>(!mine||task103Own(t))&&(!query||[t.title,t.description,task103Owner(t)].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!priority||t.priority===priority)&&(period==='all'||period==='today'&&task103Today(t)||period==='late'&&task103Overdue(t)||period==='open'&&task103Open(t)||period==='done'&&!task103Open(t))).sort(task103Sort);
  const tabs='<div class="t103-toolbar">'+[['list','Список'],['kanban','Канбан'],['calendar','Календарь']].map(([id,t])=>'<button type="button" class="adm10-btn '+(view===id?'active':'')+'" data-t103-view="'+id+'">'+t+'</button>').join('')+(acl102Allowed('tasks','create')?adm10Btn(task103URL()+'&new=1','Создать задачу'):'')+'</div>';
  const periods=[['all','Все сроки и статусы'],['today','На сегодня'],['late','Просроченные'],['open','Открытые'],['done','Выполненные']];
  const filters='<div class="adm10-filters t103-filters"><input id="t103-query" type="search" placeholder="Поиск задачи" value="'+e(query)+'"><select id="t103-period">'+periods.map(([v,n])=>'<option value="'+v+'" '+(v===period?'selected':'')+'>'+n+'</option>').join('')+'</select><select id="t103-priority"><option value="">Все приоритеты</option>'+adm10Opt(task103Priorities,priority)+'</select><label class="ent103-check"><input id="t103-mine" type="checkbox" '+(mine?'checked':'')+'>Только мои</label></div>';
  const kanban=adm10Note('Перетаскивайте карточки между колонками и внутри колонки. Статус также можно изменить через список на карточке.')+'<div class="adm10-kanban">'+adm10States.map(s=>'<div class="adm10-column" data-t103-column="'+e(s)+'"><h3>'+s+' · '+rows.filter(t=>t.status===s).length+'</h3>'+task103Ordered(rows.filter(t=>t.status===s)).map(t=>{const can=task103Can(t,'edit');return '<article class="t103-item" data-t103-card="'+t.id+'" draggable="'+String(can)+'"><div class="t103-card-top">'+(can?'<span class="t103-drag-handle" aria-hidden="true">⠿</span>':'')+'<a draggable="false" href="'+e(task103URL(t.id))+'">'+e(t.title)+'</a></div>'+task103Meta(t)+(can?'<div class="t103-row-actions"><a draggable="false" class="adm10-btn t103-edit" data-t103-edit="'+t.id+'" href="'+e(task103URL(t.id)+'&edit=1')+'">Редактировать</a><select data-t103-status="'+t.id+'" aria-label="Статус задачи">'+adm10Opt(adm10States,t.status)+'</select></div>':'')+'</article>'}).join('')+'</div>').join('')+'</div>';
  const cal='<div class="t103-toolbar"><button class="adm10-btn" type="button" data-t103-month="-1">←</button><strong>'+e(new Date(month+'-15T12:00:00Z').toLocaleDateString('ru-RU',{year:'numeric',month:'long',timeZone:'UTC'}))+'</strong><button class="adm10-btn" type="button" data-t103-month="1">→</button><button class="adm10-btn" type="button" data-t103-month="0">Текущий месяц</button></div>'+task103Calendar(rows,month);
  el.innerHTML=adm10Panel('Задачи',tabs+filters+adm10Note('Найдено: '+rows.length)+(view==='calendar'?cal:view==='kanban'?kanban:rows.map(t=>task103Row(t)).join('')||adm10Note('Задач не найдено.')));
  el.querySelectorAll('[data-t103-view]').forEach(x=>x.onclick=()=>{view=x.dataset.t103View;render()});
  el.querySelector('#t103-query').oninput=ev=>{query=ev.target.value;const pos=ev.target.selectionStart;render();const x=el.querySelector('#t103-query');x.focus();if(pos!==null)x.setSelectionRange(pos,pos)};
  el.querySelector('#t103-period').onchange=ev=>{period=ev.target.value;render()};
  el.querySelector('#t103-priority').onchange=ev=>{priority=ev.target.value;render()};
  el.querySelector('#t103-mine').onchange=ev=>{mine=ev.target.checked;render()};
  el.querySelectorAll('[data-t103-month]').forEach(x=>x.onclick=()=>{const delta=Number(x.dataset.t103Month);if(!delta)month=task103Date().slice(0,7);else{const [y,m]=month.split('-').map(Number);month=new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7)}render()});
  el.querySelectorAll('[data-t103-edit]').forEach(x=>x.onclick=ev=>{ev.preventDefault();const t=acl102Tasks().find(t=>String(t.id)===x.dataset.t103Edit);if(t)task103QuickEdit(el,t,render)});
  task103BindStatuses(el,render,true);if(view==='kanban')task103BindBoard(el,render);
 }
 render();
}
function task103Editor(el,t=null,opts={}){
 const e=task103E,q=params(),u=acl102User(),links=task103Links(),existing=t?task103Linked(t,links):null,requested=q.get('link'),initial=existing||links.find(x=>x.key===requested);
 if(t&&!task103Can(t,'edit')||!t&&!acl102Allowed('tasks','create')){el.innerHTML=adm10Panel('Недоступно',adm10Note('Нет разрешения на изменение задачи.'));return;}
 const v=t||{title:initial?.request?'Обработать учебное обращение №'+initial.request:'',description:'',priority:'Обычный',status:'Новая',due:'',direction:initial?.direction||u.directions[0]||'Администрация',assigneeId:u.id,owner:u.owner||u.name,result:''};
 const input=(key,label,type='text',extra='')=>'<label>'+label+'<input name="'+key+'" type="'+type+'" value="'+e(v[key]||'')+'" '+extra+'></label>';
 const area=(key,label)=>'<label class="t103-wide">'+label+'<textarea name="'+key+'" maxlength="2000">'+e(v[key]||'')+'</textarea></label>';
 const selectedAssignee=v.assigneeId||acl102Users.find(x=>x.owner&&x.owner===v.owner)?.id||'';
 el.innerHTML=adm10Panel(t?'Редактирование задачи':'Новая учебная задача','<form class="t103-form" id="t103-edit">'+input('title','Название','text','required maxlength="160"')+'<label>Исполнитель<select name="assignee"><option value="">Не назначен</option>'+acl102Users.filter(x=>x.active||x.id===selectedAssignee).map(x=>'<option value="'+e(x.id)+'" '+(x.id===selectedAssignee?'selected':'')+'>'+e(x.name+(x.active?'':' (отключен)'))+'</option>').join('')+'</select></label><label>Приоритет<select name="priority">'+adm10Opt(task103Priorities,v.priority)+'</select></label><label>Статус<select name="status">'+adm10Opt(adm10States,t&&q.get('complete')==='1'?'Выполнена':v.status)+'</select></label>'+input('due','Срок (Смоленск, UTC+3)','datetime-local')+'<label>Направление<select name="direction">'+adm10Opt(acl102Directions,v.direction)+'</select></label><label class="t103-wide">Связанный объект<select name="link"><option value="">Без связи</option>'+links.map(x=>'<option value="'+e(x.key)+'" '+(x.key===initial?.key?'selected':'')+'>'+e(x.name)+'</option>').join('')+(t&&!existing&&(t.request||t.entityId||t.eventId||t.newsId||t.documentId||t.projectId||t.committee)?'<option value="keep" selected>Сохранить существующую связь (нет доступа)</option>':'')+'</select></label>'+area('description','Описание')+area('result','Результат')+'<div class="t103-wide t103-error" role="alert"></div><div class="t103-toolbar t103-wide"><button class="adm10-btn" type="submit">Сохранить</button>'+(opts.onCancel?'<button class="adm10-btn" type="button" data-t103-cancel>Отмена</button>':adm10Btn(task103URL(t?.id),'Отмена'))+'</div></form>'+adm10Note('Для завершения задачи требуется результат. Только учебные данные.'));
 const f=el.querySelector('form');if(opts.onCancel)f.querySelector('[data-t103-cancel]').onclick=opts.onCancel;
 f.onsubmit=ev=>{
  ev.preventDefault();const fd=new FormData(f),get=k=>String(fd.get(k)||'').trim(),title=get('title'),status=get('status'),priority=get('priority'),result=get('result'),assignee=acl102Users.find(x=>x.id===get('assignee')),linked=links.find(x=>x.key===get('link')),keep=get('link')==='keep',error=el.querySelector('.t103-error');
  if(!title||!adm10States.includes(status)||!task103Priorities.includes(priority)||status==='Выполнена'&&!result||get('due')&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(get('due'))){error.textContent='Укажите название, допустимый срок и результат для выполненной задачи.';return;}
  if(get('assignee')&&(!assignee||!assignee.active&&assignee.id!==t?.assigneeId)){error.textContent='Выберите активного исполнителя.';return;}
  const next={title,status,priority,result,description:get('description'),due:get('due'),direction:linked?.direction||(keep?t.direction:get('direction')),assigneeId:assignee?.id||'',owner:assignee?(assignee.owner||assignee.name):'Не назначен',request:keep?t.request:linked?.request,entityId:keep?t.entityId:linked?.entityId,eventId:keep?t.eventId:linked?.eventId,newsId:keep?t.newsId:linked?.newsId,documentId:keep?t.documentId:linked?.documentId,projectId:keep?t.projectId:linked?.projectId,committee:keep?t.committee:linked?.committee};
  if(typeof l107TaskProtected==='function'&&(l107TaskProtected(next)||t&&l107TaskProtected(t))){next.legalConfidential=true;if(t&&l107TaskProtected(t)&&(next.direction!=='Защита бизнеса'||next.request!==t.request)){error.textContent='Закрытую задачу нельзя вывести из защищенного направления или отвязать от обращения.';return;}}
  if(t?.projectId&&next.projectId!==t.projectId&&typeof p111Admin==='function'&&!p111Admin()){error.textContent='Связь задачи с проектом меняет администрация.';return;}
  const action=t?'edit':'create';
  if(t&&!task103Can(t,'edit')||!task103Can(next,action)||!task103Can(next,'read')){error.textContent='Новая область задачи или исполнитель не входят в ваши разрешения.';return;}
  const x=t||{id:Math.max(0,...adm10Tasks.map(x=>x.id))+1,authorId:u.id,createdAt:new Date().toISOString(),comments:[],history:[]};
  const changed=Object.keys(next).filter(k=>x[k]!==next[k]);Object.assign(x,next);x.completedAt=status==='Выполнена'?(x.completedAt||new Date().toISOString()):'';
  if(!t)adm10Tasks.push(x);if(!t||changed.length)task103Audit(x,t?'Изменена задача':'Создана задача',t?'Изменены поля: '+changed.join(', '):'Создана вручную');
  if(opts.onSave)opts.onSave(x);else go(task103URL(x.id));
 };
}
function task103Detail(el,t){
 const e=task103E,link=task103Linked(t),field=(k,v)=>'<div class="t103-field"><small>'+e(k)+'</small><div>'+e(v||'Не указано')+'</div></div>';
 const editable=task103Can(t,'edit');
 el.innerHTML='<div class="t103-toolbar">'+adm10Btn(task103URL(),'К задачам')+(editable?adm10Btn(task103URL(t.id)+'&edit=1','Редактировать'):'')+'</div>'+adm10Panel('Задача №'+t.id,'<h3 class="t103-heading">'+e(t.title)+'</h3>'+task103Meta(t)+'<div class="t103-detail-grid">'+field('Постановщик',task103Author(t))+field('Исполнитель',task103Owner(t))+field('Направление',t.direction)+field('Статус',t.status)+field('Приоритет',t.priority)+field('Срок',t.due?.replace('T',' '))+'</div><p class="t103-comment">'+e(t.description||'Описание не указано.')+'</p>'+(link?'<p>'+adm10Btn(link.url,link.name)+'</p>':adm10Note('Связанный объект не указан или недоступен.'))+'<h3 class="t103-heading">Результат</h3><p class="t103-comment">'+e(t.result||'Не зафиксирован')+'</p>')+adm10Panel('Комментарии',(t.comments||[]).map(c=>'<div class="t103-row"><div><small>'+e(acl102Users.find(u=>u.id===c.actor)?.name||c.actor)+' · '+e(new Date(c.at).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'}))+'</small><p class="t103-comment">'+e(c.text)+'</p></div></div>').join('')+(editable?'<form id="t103-comment" class="t103-form"><label class="t103-wide">Новый комментарий<textarea name="text" required maxlength="1000"></textarea></label><button class="adm10-btn" type="submit">Добавить</button></form>':''))+adm10Panel('История изменений',(t.history||[]).map(h=>'<div class="t103-row"><div><strong>'+e(h.action)+'</strong><small>'+e(h.detail)+'</small></div><small>'+e(new Date(h.at).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'}))+'</small></div>').join('')||adm10Note('История пока пуста.'));
 const f=el.querySelector('#t103-comment');if(f)f.onsubmit=ev=>{ev.preventDefault();if(!task103Can(t,'edit'))return;const text=String(new FormData(f).get('text')||'').trim();if(!text)return;(t.comments??=[]).push({text,actor:acl102Current,at:new Date().toISOString()});task103Audit(t,'Добавлен комментарий','Комментарий к задаче');task103Detail(el,t)};
}
function task103Init(el){
 const q=params(),id=q.get('id');if(id){const t=acl102Tasks().find(t=>String(t.id)===id);if(!t){el.innerHTML=adm10Panel('Задача недоступна',adm10Btn(task103URL(),'К задачам'));return;}if(q.get('edit')==='1')task103Editor(el,t);else task103Detail(el,t);return;}if(q.get('new')==='1')task103Editor(el);else task103List(el);
}
