/* 10.9.1 — concierge workspace, one request and task registry. */
const c109E=adm10E;
const c109Stages=()=>con90States;
const c109Milestones=[['contactAt','Контакт установлен'],['meetingAt','Встреча состоялась'],['collaborationAt','Сотрудничество началось'],['contractAt','Контракт'],['projectAt','Совместный проект']];
const c109Results=[...c109Milestones.map(x=>x[1]),'Нет результата'];
const c109URL=(tab='overview',extra='')=>adm10Link('concierge','&tab='+tab+extra);
const c109Is=r=>adm10Dir(r)==='Деловой консьерж';
const c109Can=(r,a='read')=>acl102Allowed('concierge',a,acl102RequestContext(r));
const c109Req=(r,a='read')=>c109Is(r)&&c109Can(r,a)&&req104Can(r,a);
const c109Rows=()=>acl102Requests().filter(r=>c109Req(r));
const c109Profile=id=>dir86Data.find(p=>p.id===id);
const c109Name=id=>m105Directory()?c109Profile(id)?.name||'Не сопоставлен':'Недоступен';
const c109Media=id=>m105Directory()&&c109Profile(id)?m105LinkProfile(id):c109E(c109Name(id));
const c109Candidates=r=>r.candidates??=[];
const c109Initiator=r=>r.requesterId&&c109Profile(r.requesterId)?r.requesterId:r.companyId&&c109Profile(r.companyId)?r.companyId:'';
const c109People=p=>p.type==='people'?[p]:ent101Related(p).filter(x=>x.type==='people');
const c109Member=p=>c109People(p).some(x=>m105Active(x.id));
const c109Committees=p=>com87Data.filter(c=>m105Directory()&&(!c.adminDraft||c106Can(c))&&c106Active(c).some(x=>c109People(p).some(y=>y.id===x.personId)));
const c109Link=r=>req104URL(r.id);
const c109History=(id,other='',exclude=null)=>!id?[]:c109Rows().flatMap(r=>c109Candidates(r).filter(c=>r!==exclude&&((c109Initiator(r)===id&&(!other||c.profileId===other))||(c.profileId===id&&(!other||c109Initiator(r)===other)))).map(c=>({r,c})));
const c109Outcome=c=>c.projectAt?'Совместный проект':c.contractAt?'Контракт':c.collaborationAt?'Сотрудничество началось':c.meetingAt?'Встреча состоялась':c.contactAt?'Контакт установлен':c.candidateConsent==='Отказ'||c.requesterConsent==='Отказ'?'Отказ':'Подбор / согласование';
const c109Field=(...a)=>m105Field(...a);
const c109Table=(...a)=>m105Table(...a);
const c109Select=(...a)=>m105Select(...a);
const c109Input=(...a)=>m105Input(...a);
const c109Area=(k,n,v='')=>'<label class="m105-wide">'+c109E(n)+'<textarea name="'+k+'" maxlength="2000">'+c109E(v)+'</textarea></label>';
const c109End=()=>m105FormEnd();
const c109Error=(f,s)=>m105Err(f,s);
const c109Empty=()=>adm10Note('Нет доступных записей.');
const c109Row=(title,meta,link)=>'<div class="adm10-row"><div><strong>'+c109E(title)+'</strong><small>'+c109E(meta)+'</small></div>'+adm10Btn(link,'Карточка')+'</div>';
function c109Setup(){
 const s=document.createElement('style');s.textContent='.c109-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.c109-toolbar .active{background:#e8f0fc;border-color:#abc1df}.c109-pair{border:1px solid #dfe6ef;border-radius:10px;padding:14px;margin:12px 0}.c109-pair .adm10-person{margin-bottom:8px}.c109-marks{display:grid;gap:6px;margin:12px 0}.c109-marks .adm10-row{padding:8px 0}.c109-small{font-size:13px;color:#62738a}.c109-bar{height:8px;background:#edf2f8;border-radius:4px;overflow:hidden}.c109-bar i{display:block;height:100%;background:#17477d}.c109-chart{display:grid;gap:12px}.c109-chart>div>div:first-child{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}.c109-label{display:block;font-size:14px;font-weight:700;margin:12px 0 6px}';document.head.append(s);
 for(const r of dir86Queue.filter(c109Is)){
  r.candidates??=[];r.scenario??='search';r.history??=[];
  for(const t of r.tasks||[]){if(!adm10Tasks.some(x=>x.request===r.id&&x.title===t.text)){const id=Math.max(0,...adm10Tasks.map(x=>Number(x.id)||0))+1;adm10Tasks.push({id,title:t.text,direction:'Деловой консьерж',request:r.id,owner:r.owner,assigneeId:r.assigneeId||'',priority:'Обычный',status:t.done?'Выполнена':'Новая',due:t.due?t.due+'T17:00':'',result:t.done?'Перенесено из учебного прототипа':'',createdAt:r.createdAt,history:[],comments:[]});}}
  r.tasks=[]; // Legacy local task registry is no longer used.
 }
}
function c109ValidateGeneral(next,old){
 if(old&&c109Is(old)){
  if(req104Closed(old))return 'Закрытое обращение доступно только для просмотра.';
  if(next.status!==old.status||next.outcome!==old.outcome)return 'Этап и результат изменяются в рабочем блоке консьержа.';
  if(c109Candidates(old).some(c=>c.profileId===(next.requesterId||next.companyId)))return 'Инициатор не может быть собственным партнером.';
  if(!c109Is(next)&&c109Candidates(old).length)return 'Обращение с подобранными партнерами нельзя передать в другое направление.';
  if(c109Candidates(old).some(c=>c.contactAt||c.requesterConsent==='Согласие'||c.candidateConsent==='Согласие')&&(next.requesterId!==old.requesterId||next.companyId!==old.companyId))return 'После согласования нельзя заменить инициатора. Создайте новое обращение.';
 }
 if(c109Is(next)&&!old&&next.status!=='Новый')return 'Новое обращение создается на начальном этапе.';
 if(c109Is(next)&&!c109Can(next,old?'edit':'create'))return 'Нет права на работу консьержа.';
 return '';
}
function c109Add(r,id){
 if(!c109Req(r,'edit')||req104Closed(r)||!m105Directory()||!c109Profile(id)||!c109Initiator(r)||id===c109Initiator(r)||c109Candidates(r).some(c=>c.profileId===id))return 'Выберите другого партнера из справочника и сопоставьте инициатора.';
 c109Candidates(r).push(con90Candidate(id));if(['Новый','Уточнение'].includes(r.status))r.status='Подбор';req104Log(r,'Подобран партнер: '+c109Profile(id).name);return '';
}
function c109Consent(r,c,v){
 if(!c109Req(r,'edit')||req104Closed(r)||!c109Candidates(r).includes(c)||!con90Consent.includes(v.requesterConsent)||!con90Consent.includes(v.candidateConsent))return 'Нет разрешения или неверное согласие.';
 if((v.requesterConsent==='Согласие'||v.candidateConsent==='Согласие')&&(!c109Initiator(r)||!c109Profile(c.profileId)||c109Initiator(r)===c.profileId))return 'Сначала сопоставьте обе стороны с разными профилями справочника.';
 if(c.contactAt&&(v.requesterConsent!=='Согласие'||v.candidateConsent!=='Согласие'))return 'Согласие, на основании которого уже состоялось знакомство, сохранено в истории. Для прекращения дальнейшей работы отметьте отказ от продолжения.';
 Object.assign(c,{requesterConsent:v.requesterConsent,candidateConsent:v.candidateConsent,note:String(v.note||'').trim(),stopped:!!v.stopped});
 if(!c.contactAt&&['Подбор','Уточнение','Новый'].includes(r.status))r.status='Согласование';
 req104Log(r,'Согласование: '+c109Name(c.profileId)+' · инициатор: '+c.requesterConsent+' · партнер: '+c.candidateConsent+(c.stopped?' · дальнейшая работа прекращена':''));return '';
}
function c109Mark(r,c,key){
 if(!c109Req(r,'edit')||req104Closed(r)||!c109Candidates(r).includes(c)||!c109Initiator(r)||!c109Profile(c.profileId)||c.profileId===c109Initiator(r)||c.stopped||c[key]||!c109Milestones.some(x=>x[0]===key))return 'Действие недоступно.';
 if(c.requesterConsent!=='Согласие'||c.candidateConsent!=='Согласие')return 'Необходимо согласие обеих сторон.';
 if(key==='meetingAt'&&!c.contactAt||key==='collaborationAt'&&!c.meetingAt||['contractAt','projectAt'].includes(key)&&!c.collaborationAt)return 'Сначала зафиксируйте предыдущий этап.';
 c[key]=new Date().toISOString();if(key==='contactAt')r.status='Знакомство';else r.status='Обратная связь';req104Log(r,c109Milestones.find(x=>x[0]===key)[1]+' · '+c109Name(c.profileId));return '';
}
function c109Save(r,v){
 if(!c109Req(r,'edit')||req104Closed(r))return 'Обращение недоступно.';
 if(!Object.hasOwn(con90Goals,v.scenario)||!con90States.includes(v.status)||v.satisfaction&&!['1','2','3','4','5'].includes(v.satisfaction))return 'Проверьте значения.';
 const closing=['Завершен','Закрыт без результата'].includes(v.status),key=c109Milestones.find(x=>x[1]===v.outcome)?.[0];
 if(['Знакомство','Обратная связь'].includes(v.status)&&!c109Candidates(r).some(c=>c.contactAt))return 'Сначала зафиксируйте знакомство.';
 if(v.status==='Завершен'&&(!key||!c109Candidates(r).some(c=>c[key])))return 'Результат должен подтверждаться этапами хотя бы одного партнера.';
 if(v.status==='Закрыт без результата'&&(v.outcome!=='Нет результата'||c109Candidates(r).some(c=>c.contactAt)))return 'При состоявшемся знакомстве укажите подтвержденный результат.';
 if(closing&&!String(v.note||'').trim())return 'Укажите итог или причину закрытия.';
 Object.assign(r,{scenario:v.scenario,status:v.status,partnerType:String(v.partnerType||'').trim(),satisfaction:v.satisfaction||'',outcome:closing?v.outcome:'',conciergeResultNote:closing?v.note.trim():'',closedAt:closing?new Date().toISOString():''});
 req104Log(r,'Консьерж: '+v.status+(closing?' · '+v.outcome:'')+(v.note?' · '+v.note.trim():''));return '';
}
function c109Filter(r,p,v){
 const hay=[p.name,p.cat,p.sub,p.desc,p.bio,p.products,p.offer,p.need,...(p.tags||[])].join(' ').toLowerCase();
 return p.id!==c109Initiator(r)&&(!v.query||hay.includes(v.query.toLowerCase()))&&(!v.cat||p.cat===v.cat)&&(!v.member||(v.member==='yes')===c109Member(p))&&(!v.committee||c109Committees(p).some(c=>c.id===v.committee))&&(!v.prior||c109History(c109Initiator(r),p.id,r).length>0);
}
function c109Picker(el,r){
 if(!c109Req(r,'edit')||req104Closed(r)||!m105Directory())return;
 const e=c109E;el.innerHTML=adm10Panel('Подбор из единого справочника',(!c109Initiator(r)?adm10Note('Сначала сопоставьте инициатора в общей карточке обращения.'): '')+'<div class="adm10-filters"><input id="c109-q" type="search" placeholder="Имя, отрасль, компетенции, услуги"><select id="c109-cat"><option value="">Все отрасли</option>'+m105Options([...new Set(dir86Data.map(p=>p.cat).filter(Boolean))].map(x=>[x,x]),'')+'</select><select id="c109-member"><option value="">Любое членство</option><option value="yes">Член Опоры / связанная компания</option><option value="no">Членство не подтверждено</option></select><select id="c109-committee"><option value="">Все комитеты</option>'+m105Options(com87Data.filter(c=>!c.adminDraft||c106Can(c)).map(c=>[c.id,c.name]),'')+'</select><label><input id="c109-prior" type="checkbox"> Были взаимодействия</label></div><div id="c109-pool"></div><p class="m105-error" role="alert"></p>');
 const render=()=>{const v=id=>el.querySelector('#c109-'+id).value,rows=dir86Data.filter(p=>c109Filter(r,p,{query:v('q'),cat:v('cat'),member:v('member'),committee:v('committee'),prior:el.querySelector('#c109-prior').checked})&&!c109Candidates(r).some(c=>c.profileId===p.id));
 el.querySelector('#c109-pool').innerHTML=c109Table(['Профиль','Отрасль / компетенции','Членство','Предыдущие связи',''],rows.map(p=>[c109Media(p.id),e([p.cat,...(p.tags||[])].filter(Boolean).join(' · ')),e(c109Member(p)?'Подтверждено':'Не подтверждено'),e(c109Initiator(r)?c109History(c109Initiator(r),p.id,r).map(x=>c109Outcome(x.c)).join(' · ')||'Нет записей':'—'),'<button class="adm10-btn" data-c109-add="'+e(p.id)+'" '+(!c109Initiator(r)?'disabled':'')+'>Подобрать</button>']));
 el.querySelectorAll('[data-c109-add]').forEach(b=>b.onclick=()=>{const err=c109Add(r,b.dataset.c109Add);if(err){el.querySelector('[role=alert]').textContent=err;return;}go(c109Link(r));});};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function c109Append(el,r){
 if(!c109Req(r))return;const e=c109E,edit=c109Req(r,'edit')&&!req104Closed(r),rows=c109Candidates(r);
 el.insertAdjacentHTML('beforeend',adm10Panel('Деловой консьерж','<div class="ent101-fields">'+c109Field('Сценарий',e(con90Goals[r.scenario]||'Поиск партнера'))+c109Field('Инициатор',c109Media(c109Initiator(r)))+c109Field('Запрошенный партнер',c109Media(r.targetId))+c109Field('Тип партнера',e(r.partnerType||'—'))+c109Field('Итог',e(r.outcome||'—'))+'</div><p class="r104-text">'+e(r.conciergeResultNote||'')+'</p><div class="c109-toolbar">'+adm10Btn(c109URL('requests'),'К обращениям')+(edit?adm10Btn(c109URL('matching','&id='+r.id),'Подбор партнеров'):'')+'</div>')+adm10Panel('Подобранные партнеры',rows.map((c,i)=>{
 const history=c109History(c109Initiator(r),c.profileId,r);
 return '<div class="c109-pair">'+c109Media(c.profileId)+'<p class="c109-small">Предыдущие связи: '+e(history.map(x=>c109Outcome(x.c)).join(' · ')||'Нет записей')+'</p><div class="ent101-fields">'+c109Field('Согласие инициатора',e(c.requesterConsent))+c109Field('Согласие партнера',e(c.candidateConsent))+'</div>'+(edit?'<form class="m105-form" data-c109-consent="'+i+'">'+c109Select('requester','Согласие инициатора',con90Consent.map(x=>[x,x]),c.requesterConsent)+c109Select('partner','Согласие партнера',con90Consent.map(x=>[x,x]),c.candidateConsent)+c109Area('note','Заметка',c.note||'')+'<label class="m105-wide"><span><input type="checkbox" name="stopped" '+(c.stopped?'checked':'')+'> Прекратить дальнейшую работу</span></label>'+c109End()+'</form>':'<p class="r104-text">'+e(c.note||'')+'</p>')+'<div class="c109-marks">'+c109Milestones.map(([k,n])=>'<div class="adm10-row"><div><strong>'+e(n)+'</strong><small>'+e(c[k]?req104Date(c[k]):'Не зафиксировано')+'</small></div>'+(edit&&!c[k]?'<button class="adm10-btn" data-c109-mark="'+i+'" data-key="'+k+'">Зафиксировать</button>':'')+'</div>').join('')+'</div><div class="m105-error" data-c109-error="'+i+'" role="alert"></div></div>';}).join('')||c109Empty())+(edit?adm10Panel('Этап и результат','<form class="m105-form" id="c109-stage">'+c109Select('scenario','Сценарий',Object.entries(con90Goals),r.scenario||'search')+c109Input('type','Тип партнера',r.partnerType||'')+c109Select('status','Этап',con90States.map(x=>[x,x]),r.status)+c109Select('outcome','Результат при закрытии',c109Results.map(x=>[x,x]),r.outcome||'','Выберите')+c109Select('satisfaction','Оценка 1–5',['1','2','3','4','5'].map(x=>[x,x]),r.satisfaction||'','Нет оценки')+c109Area('note','Комментарий / итог')+c109End()+'</form>'):''));
 el.querySelectorAll('[data-c109-consent]').forEach(f=>f.onsubmit=ev=>{ev.preventDefault();const c=rows[Number(f.dataset.c109Consent)],err=c109Consent(r,c,{requesterConsent:f.elements.requester.value,candidateConsent:f.elements.partner.value,note:f.elements.note.value,stopped:f.elements.stopped.checked});if(err)return c109Error(f,err);req104Detail(el,r);});
 el.querySelectorAll('[data-c109-mark]').forEach(b=>b.onclick=()=>{const err=c109Mark(r,rows[Number(b.dataset.c109Mark)],b.dataset.key);if(err){el.querySelector('[data-c109-error="'+b.dataset.c109Mark+'"]').textContent=err;return;}req104Detail(el,r);});
 const f=el.querySelector('#c109-stage');if(f)f.onsubmit=ev=>{ev.preventDefault();const err=c109Save(r,{scenario:f.elements.scenario.value,status:f.elements.status.value,partnerType:f.elements.type.value,outcome:f.elements.outcome.value,satisfaction:f.elements.satisfaction.value,note:f.elements.note.value});if(err)return c109Error(f,err);req104Detail(el,r);};
}
function c109List(el,tab){
 const e=c109E,rows=c109Rows().filter(r=>tab!=='results'||req104Closed(r));
 el.innerHTML=adm10Panel(tab==='results'?'Результаты':tab==='matching'?'Выберите обращение для подбора':'Обращения',(tab==='requests'&&acl102Allowed('requests','create',{direction:'Деловой консьерж'})?adm10Btn(req104URL()+'&new=1&kind=concierge','Создать обращение'):'')+'<div class="adm10-filters"><input id="c109-search" type="search" placeholder="Тема, номер, инициатор"><select id="c109-status"><option value="">Все этапы</option>'+m105Options(con90States.map(x=>[x,x]),'')+'</select><select id="c109-owner"><option value="">Все ответственные</option>'+m105Options([...new Set(rows.map(req104Owner))].map(x=>[x,x]),'')+'</select><select id="c109-scenario"><option value="">Все сценарии</option>'+m105Options(Object.entries(con90Goals),'')+'</select></div><div id="c109-list"></div>');
 const render=()=>{const v=id=>el.querySelector('#c109-'+id).value,q=v('search').toLowerCase(),s=v('status'),o=v('owner'),sc=v('scenario');el.querySelector('#c109-list').innerHTML=c109Table(['Обращение','Инициатор','Этап','Ответственный','Партнеры',tab==='results'?'Итог':'Срок',''],rows.filter(r=>(tab!=='matching'||!req104Closed(r)&&c109Req(r,'edit'))&&(!s||r.status===s)&&(!o||req104Owner(r)===o)&&(!sc||r.scenario===sc)&&[r.id,r.title,c109Name(c109Initiator(r))].join(' ').toLowerCase().includes(q)).map(r=>[e('#'+r.id+' · '+r.title),e(c109Name(c109Initiator(r))),e(r.status),e(req104Owner(r)),String(c109Candidates(r).length),e(tab==='results'?r.outcome:r.due?.replace('T',' ')||'—'),adm10Btn(tab==='matching'?c109URL('matching','&id='+r.id):c109Link(r),'Открыть')]));};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function c109Analytics(el,overview){
 const e=c109E;el.innerHTML=adm10Panel(overview?'Обзор':'Аналитика','<div class="adm10-filters">'+c109Input('from','С',task103Date().slice(0,4)+'-01-01','date')+c109Input('to','По',task103Date(),'date')+'</div><div id="c109-metrics"></div>'+adm10Note('Когорта по дате поступления. Воронка считает уникальные обращения, знакомства и результаты по партнерам — отдельные связи. Удовлетворенность: доля оценок 4–5 среди ответивших. Повторность только по сопоставленным профилям.'));
 const render=()=>{const f=el.querySelector('[name=from]').value,t=el.querySelector('[name=to]').value,h=el.querySelector('#c109-metrics');if(!m105ValidDate(f)||!m105ValidDate(t)||f>t){h.innerHTML=adm10Note('Укажите корректные даты.');return;}
 const date=v=>v&&!isNaN(Date.parse(v))?new Date(Date.parse(v)+10800000).toISOString().slice(0,10):'',rows=c109Rows().filter(r=>date(r.createdAt)>=f&&date(r.createdAt)<=t),input=rows.map(r=>({...r,status:req104Closed(r)?'Завершен':r.status,requesterId:c109Initiator(r),membership:c109Initiator(r)?c109Member(c109Profile(c109Initiator(r)))?'Членство подтверждено':'Не подтверждено':'Не уточнено',industry:c109Profile(c109Initiator(r))?.cat||r.industry||'Не уточнено',candidates:c109Candidates(r)})),m=con90Metrics(input),fmt=n=>n===null||!Number.isFinite(n)?'—':n.toLocaleString('ru-RU',{maximumFractionDigits:1}),stats=[[m.total,'Обращения'],[rows.filter(r=>r.status==='Новый').length,'Новые'],[m.open,'Открытые'],[m.connections,'Знакомства'],[m.meetings,'Встречи'],[m.collab,'Обращения с сотрудничеством'],[m.contracts,'Контракты'],[m.projects,'Совместные проекты'],[fmt(m.firstDays),'Дней до знакомства'],[fmt(m.closeDays),'Дней до закрытия'],[m.satisfaction===null?'—':fmt(m.satisfaction)+'%','Удовлетворенность'],[m.repeat,'Повторные инициаторы']];
 const groups=(title,data)=>adm10Panel(title,c109Table(['Группа','Количество'],data.map(([k,n])=>[e(con90Goals[k]||k),String(n)])));
 h.innerHTML='<div class="adm10-metrics">'+stats.map(([n,s])=>'<div class="adm10-stat"><strong>'+e(n)+'</strong><span>'+e(s)+'</span></div>').join('')+'</div><strong class="c109-label">Воронка</strong><div class="c109-chart">'+[['Получено',m.total],['Подобраны партнеры',m.selected],['Знакомства',m.contact],['Встречи',m.meeting],['Сотрудничество',m.collab]].map(([s,n])=>'<div><div><span>'+e(s)+'</span><strong>'+n+' · '+(m.total?Math.round(n/m.total*100)+'%':'—')+'</strong></div><div class="c109-bar"><i style="width:'+(m.total?n/m.total*100:0)+'%"></i></div></div>').join('')+'</div><p class="c109-small">Оценок: '+m.satisfactionN+'; сопоставленных инициаторов: '+m.knownRequesters+'.</p>'+groups('Сценарии',m.scenario)+groups('Членство (на текущую дату)',m.membership)+groups('Отрасли',m.industry)+groups('Типы партнеров',m.types)+groups('Нагрузка по открытым обращениям',m.owners);
 };el.querySelectorAll('input').forEach(x=>x.onchange=render);render();
 if(overview)el.insertAdjacentHTML('beforeend',adm10Panel('Требуют внимания',c109Rows().filter(r=>!req104Closed(r)&&(!r.assigneeId||req104Late(r))).map(r=>c109Row(r.title,!r.assigneeId?'Не назначен ответственный':'Просрочено',c109Link(r))).join('')||c109Empty()));
}
function c109ProfileHTML(p){
 const rows=c109History(p.id);return c109Table(['Партнер','Обращение','Последний подтвержденный этап',''],rows.map(({r,c})=>[c109Media(c.profileId===p.id?c109Initiator(r):c.profileId),c109E(r.title),c109E(c109Outcome(c)),adm10Btn(c109Link(r),'Карточка')]));
}
function c109Init(el){
 const q=params(),tabs=[['overview','Обзор'],['requests','Обращения'],['matching','Подбор партнеров'],['results','Результаты'],['analytics','Аналитика']],tab=tabs.some(x=>x[0]===q.get('tab'))?q.get('tab'):'overview';
 el.innerHTML='<div class="c109-toolbar">'+tabs.map(([k,n])=>'<a class="adm10-btn'+(k===tab?' active':'')+'" href="'+c109E(c109URL(k))+'">'+n+'</a>').join('')+'</div><div id="c109-body"></div>';
 const body=el.querySelector('#c109-body');if(tab==='matching'&&q.get('id')){const r=c109Rows().find(x=>String(x.id)===q.get('id'));if(r&&c109Req(r,'edit')&&!req104Closed(r))c109Picker(body,r);else body.innerHTML=c109Empty();}else if(tab==='overview'||tab==='analytics')c109Analytics(body,tab==='overview');else c109List(body,tab);
}
