/* 10.7.1 — legal protection workspace; demonstration only. */
const l107E=adm10E;
const l107Stages=['Получено обращение','Первичная консультация','Изучение ситуации и документов','Определение плана действий','Работа по обращению','Получение результата','Закрытие обращения'];
const l107Outcomes=['Вопрос полностью решен','Вопрос частично решен','Предоставлена консультация','Передано в вышестоящую организацию','Закрыто без решения','Заявитель отказался'];
const l107Is=r=>r.kind==='legal'||adm10Dir(r)==='Защита бизнеса'||r.legalCase===true;
const l107URL=(tab='overview',extra='')=>adm10Link('legal','&tab='+tab+extra);
const l107Stage=r=>req104Closed(r)?l107Stages[6]:l107Stages.slice(0,6).includes(r.legalStage)?r.legalStage:req104Status(r)==='Новое'?l107Stages[0]:l107Stages[4];
const l107Topic=r=>legal88Topics.find(x=>x.id===r.topic)?.name||'Требует уточнения';
const l107Rows=()=>acl102Requests().filter(l107Is);
const l107StatsRows=()=>dir86Queue.filter(r=>l107Is(r)&&acl102Allowed('legal','read',acl102RequestContext(r))&&acl102Allowed('analytics','read',acl102RequestContext(r)));
const l107Can=(r,a='read')=>req104Can(r,a)&&acl102Allowed('legal',a,acl102RequestContext(r));
const l107TaskProtected=t=>t.legalConfidential===true||t.direction==='Защита бизнеса'||dir86Queue.some(r=>r.id===t.request&&l107Is(r));
function l107TaskGate(t,a='read'){
 if(!l107TaskProtected(t))return true;
 const r=dir86Queue.find(x=>x.id===t.request);
 if(r&&!req104Can(r))return false;
 const ctx={...acl102TaskContext(t),direction:'Защита бизнеса'};
 return acl102Allowed('requests','sensitive',ctx)&&acl102Allowed('legal','read',ctx);
}
function l107RequestGate(r,a='read'){return !l107Is(r)||acl102Allowed('legal',a,acl102RequestContext(r));}
function l107ValidateGeneral(next,old){
 if(!l107Is(next)&&!(old&&l107Is(old)))return '';
 if(adm10Dir(next)!=='Защита бизнеса')return 'Закрытое обращение нельзя передать в открытое направление. Используйте обезличенную отдельную задачу.';
 next.legalCase=true;next.confidential=true;
 if(old&&req104Closed(old))return 'Закрытое обращение доступно только для просмотра.';
 if(req104Closed(next))return 'Зафиксируйте итог через карточку защиты бизнеса.';
 if(old&&next.status!==old.status)return 'Измените этап в карточке защиты бизнеса.';
 if(!old&&next.status!=='Новый')return 'Новое обращение создается на начальном этапе.';
 return '';
}
function l107Setup(){
 const s=document.createElement('style');s.textContent='.l107-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.l107-toolbar .active{background:#e8f0fc;border-color:#abc1df}.l107-chart{display:grid;gap:10px}.l107-chart-row{display:grid;grid-template-columns:minmax(150px,1fr) minmax(60px,1fr) 32px;gap:10px;align-items:center;font-size:13px}.l107-track{background:#edf2f8;height:9px;border-radius:4px;overflow:hidden}.l107-bar{background:#17477d;height:100%}.l107-period{display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-bottom:14px}.l107-period label{display:grid;gap:4px;font-size:13px}.l107-note{font-size:13px;color:#62738a}.l107-heading{font-size:14px;font-weight:700;margin:0 0 6px}.l107-details{display:grid;gap:12px}.l107-details p{margin:0}.l107-table td{max-width:320px;overflow-wrap:anywhere}';document.head.append(s);
 if(!dir86Queue.some(l107Is))for(const [i,t] of legal88Topics.slice(0,3).entries()){
 const closed=i===2,created=task103Date(-10+i)+'T09:00:00+03:00';
 dir86Queue.push({id:Math.max(0,...dir86Queue.map(r=>Number(r.id)||0))+1,kind:'legal',legalCase:true,confidential:true,topic:t.id,category:t.category,title:'Учебный запрос: '+t.name,description:'Вымышленная ситуация для проверки интерфейса. Не является реальным юридическим делом.',source:'Вручную',status:closed?'Завершено':i===0?'Новый':'В работе',legalStage:closed?l107Stages[6]:i===0?l107Stages[0]:l107Stages[4],owner:'Сотрудник 2',assigneeId:'legal-demo',createdAt:new Date(created).toISOString(),due:task103Date(i===1?-1:4)+'T17:00',closedAt:closed?new Date(task103Date(-2)+'T12:00:00+03:00').toISOString():'',legalOutcome:closed?l107Outcomes[2]:'',outcome:closed?'Учебный пример: проведена консультация.':'',history:[]});
 }
}
function l107Stats(el,overview=false){
 const rows=l107StatsRows();
 if(!acl102Allowed('analytics','read')){el.innerHTML=adm10Note('Нет права на аналитику.');return;}
 el.innerHTML=adm10Panel(overview?'Обзор защиты бизнеса':'Аналитика','<div class="l107-period">'+m105Input('from','С',task103Date().slice(0,4)+'-01-01','date')+m105Input('to','По',task103Date(),'date')+'</div><div id="l107-stats"></div>'+adm10Note('Только учебные данные. Новые и открытые — по обращениям, поступившим в выбранном периоде. Итоги — по дате закрытия. Доля решенных = полностью или частично решенные / все закрытые за период.'));
 const date=v=>v&&!Number.isNaN(Date.parse(v))?new Date(Date.parse(v)+10800000).toISOString().slice(0,10):'';
 const render=()=>{
 const f=el.querySelector('[name=from]').value,t=el.querySelector('[name=to]').value,h=el.querySelector('#l107-stats');
 if(!m105ValidDate(f)||!m105ValidDate(t)||f>t){h.innerHTML=adm10Note('Укажите корректный период.');return;}
 const inRange=d=>!!d&&d>=f&&d<=t,received=rows.filter(r=>inRange(date(r.createdAt))),closed=rows.filter(r=>req104Closed(r)&&inRange(date(r.closedAt))),solved=closed.filter(r=>l107Outcomes.slice(0,2).includes(r.legalOutcome)),days=closed.map(r=>(Date.parse(r.closedAt)-Date.parse(r.createdAt))/86400000).filter(n=>Number.isFinite(n)&&n>=0);
 const stats=[[received.length,'Поступило'],[received.filter(r=>req104Status(r)==='Новое').length,'Новые'],[received.filter(r=>!req104Closed(r)&&req104Status(r)!=='Новое').length,'В работе'],[received.filter(r=>req104Late(r)).length,'Просроченные'],[closed.length,'Закрыто'],[closed.length?Math.round(solved.length/closed.length*100)+'%':'—','Доля решенных'],[days.length?(days.reduce((a,b)=>a+b,0)/days.length).toFixed(1)+' дн.':'—','Средний срок закрытия']];
 const groups=[...legal88Topics.map(x=>[x.name,received.filter(r=>r.topic===x.id).length]),['Требует уточнения',received.filter(r=>!legal88Topics.some(x=>x.id===r.topic)).length]];
 const bars=data=>'<div class="l107-chart">'+data.map(([s,n])=>'<div class="l107-chart-row"><span>'+l107E(s)+'</span><div class="l107-track"><div class="l107-bar" style="width:'+100*n/Math.max(1,...data.map(x=>x[1]))+'%"></div></div><strong>'+n+'</strong></div>').join('')+'</div>';
 const visible=received.filter(r=>l107Can(r)&&!req104Closed(r));const loads=[...new Set(visible.map(req104Owner))].map(n=>[n,visible.filter(r=>req104Owner(r)===n).length]);
 h.innerHTML='<div class="adm10-metrics">'+stats.map(([n,s])=>'<div class="adm10-stat"><strong>'+l107E(n)+'</strong><span>'+l107E(s)+'</span></div>').join('')+'</div><strong class="l107-heading">Обращения по темам</strong>'+bars(groups)+'<div style="margin-top:20px"><strong class="l107-heading">Исходы закрытых обращений</strong>'+bars([...l107Outcomes.map(s=>[s,closed.filter(r=>r.legalOutcome===s).length]),['Не классифицировано',closed.filter(r=>!l107Outcomes.includes(r.legalOutcome)).length]])+'</div><div style="margin-top:20px"><strong class="l107-heading">Нагрузка специалистов</strong>'+ (l107Rows().length?bars(loads):adm10Note('Детализация сотрудников доступна только при праве просмотра закрытых обращений.'))+'</div>';
 };el.querySelectorAll('input').forEach(x=>x.onchange=render);render();
}
function l107List(el,results=false){
 const e=l107E,rows=l107Rows().filter(r=>!results||req104Closed(r));
 el.innerHTML=adm10Panel(results?'Результаты':'Реестр обращений','<div class="l107-toolbar">'+(!results&&acl102Allowed('requests','create',{direction:'Защита бизнеса'})&&acl102Allowed('requests','sensitive',{direction:'Защита бизнеса'})?adm10Btn(req104URL()+'&new=1&kind=legal','Создать обращение'):'')+'</div><div class="adm10-filters"><input id="l107-search" type="search" placeholder="Номер, тема, заявитель"><select id="l107-topic"><option value="">Все темы</option>'+m105Options(legal88Topics.map(x=>[x.id,x.name]),'')+'</select><select id="l107-state"><option value="">Все этапы</option>'+m105Options(l107Stages.map(x=>[x,x]),'')+'</select><select id="l107-owner"><option value="">Все ответственные</option>'+m105Options([...new Set(rows.map(req104Owner))].map(s=>[s,s]),'')+'</select><label><input id="l107-late" type="checkbox"> Просроченные</label></div><div id="l107-rows"></div>');
 const render=()=>{const v=id=>el.querySelector('#'+id).value,s=v('l107-search').toLowerCase(),topic=v('l107-topic'),stage=v('l107-state'),owner=v('l107-owner'),late=el.querySelector('#l107-late').checked,shown=rows.filter(r=>(!topic||r.topic===topic)&&(!stage||l107Stage(r)===stage)&&(!owner||req104Owner(r)===owner)&&(!late||req104Late(r))&&[r.id,r.title,m105Directory()?req104Person(r.requesterId)?.name:'',m105Directory()?req104Person(r.companyId)?.name:''].join(' ').toLowerCase().includes(s)).sort((a,b)=>Number(req104Late(b))-Number(req104Late(a))||Number(req104Closed(a))-Number(req104Closed(b))||b.id-a.id);
 el.querySelector('#l107-rows').innerHTML=m105Table(['Обращение','Тема','Заявитель','Этап','Ответственный',results?'Результат':'Срок',''],shown.map(r=>['<a href="'+e(req104URL(r.id))+'">#'+e(r.id)+' · '+e(r.title)+'</a>',e(l107Topic(r)),e(m105Directory()?req104Person(r.requesterId)?.name||'Не сопоставлен':'Недоступен'),e(l107Stage(r)),e(req104Owner(r)),results?e(r.legalOutcome||'Не классифицировано'):'<span class="'+(req104Late(r)?'r104-late':'')+'">'+e(r.due?.replace('T',' ')||'Без срока')+'</span>',adm10Btn(req104URL(r.id),'Карточка')]));};el.querySelectorAll('input,select').forEach(x=>x.oninput=render);render();
}
function l107Save(r,v){
 if(!l107Can(r,'edit')||req104Closed(r))return 'Обращение недоступно для редактирования.';
 if(!l107Stages.includes(v.stage)||!legal88Topics.some(t=>t.id===v.topic))return 'Выберите тему и этап.';
 const closing=v.stage===l107Stages[6];if(closing&&(!l107Outcomes.includes(v.result)||!v.note.trim()))return 'Для закрытия выберите исход и укажите фактический итог.';
 r.legalCase=true;r.confidential=true;r.topic=v.topic;r.category=legal88Topics.find(t=>t.id===v.topic).category;r.legalStage=v.stage;r.status=closing?(l107Outcomes.slice(4).includes(v.result)?'Закрыт без результата':'Завершено'):v.stage===l107Stages[0]?'Новый':'В работе';
 if(closing){r.legalOutcome=v.result;r.outcome=v.note.trim();r.closedAt=new Date().toISOString();}
 req104Log(r,'Защита бизнеса: '+v.stage+(closing?' · '+v.result:'')+(v.note?' · '+v.note.trim():''));return '';
}
function l107Append(el,r){
 if(!l107Can(r))return;
 const e=l107E,closed=req104Closed(r),edit=l107Can(r,'edit')&&!closed;
 const interactionRows=(r.legalInteractions||[]).map(x=>[e(req104Date(x.at)),e(x.type),e(x.note),e(m105User(x.actor))]);
 const docRows=(r.legalDocuments||[]).map(x=>[e(x.title),e(x.note),e(m105User(x.actor)),e(req104Date(x.at))]);
 const area=(k,n)=>'<label class="m105-wide">'+n+'<textarea name="'+k+'" maxlength="2000"></textarea></label>';
 const html=adm10Panel('Защита бизнеса','<div class="ent101-fields">'+m105Field('Тема',e(l107Topic(r)))+m105Field('Этап',e(l107Stage(r)))+m105Field('Итог',e(r.legalOutcome||'Не зафиксирован'))+'</div><div class="l107-toolbar">'+adm10Btn(l107URL('requests'),'К защите бизнеса')+'</div>'+(edit?'<form class="m105-form" id="l107-stage">'+m105Select('topic','Тема',legal88Topics.map(t=>[t.id,t.name]),r.topic,'Выберите')+m105Select('stage','Этап',l107Stages.map(x=>[x,x]),l107Stage(r))+m105Select('result','Исход при закрытии',l107Outcomes.map(x=>[x,x]),'','Выберите')+area('note','Комментарий / итог')+m105FormEnd()+'</form>':''))+adm10Panel('Взаимодействия',m105Table(['Дата','Тип','Содержание','Сотрудник'],interactionRows)+(edit?'<form class="m105-form" id="l107-interaction">'+m105Select('type','Тип',['Встреча','Консультация','Звонок','Переписка','Другое'].map(x=>[x,x]),'Консультация')+area('note','Содержание')+m105FormEnd()+'</form>':''))+adm10Panel('Документы',m105Table(['Название','Примечание','Сотрудник','Дата'],docRows)+adm10Note('Только учет учебных описаний, без загрузки файлов.')+(edit?'<form class="m105-form" id="l107-document">'+m105Input('title','Название','','text','required maxlength="160"')+area('note','Примечание')+m105FormEnd()+'</form>':''));
 el.insertAdjacentHTML('beforeend',html);
 const stage=el.querySelector('#l107-stage');if(stage)stage.onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,err=l107Save(r,{topic:f.elements.topic.value,stage:f.elements.stage.value,result:f.elements.result.value,note:f.elements.note.value});if(err)return m105Err(f,err);req104Detail(el,r);};
 for(const [id,key] of [['l107-interaction','legalInteractions'],['l107-document','legalDocuments']]){const f=el.querySelector('#'+id);if(!f)continue;f.onsubmit=ev=>{ev.preventDefault();if(!l107Can(r,'edit')||req104Closed(r))return;const note=f.elements.note.value.trim(),type=f.elements.type?.value||'',title=f.elements.title?.value.trim()||'';if(key==='legalInteractions'?!note||!['Встреча','Консультация','Звонок','Переписка','Другое'].includes(type):!title)return m105Err(f,'Заполните обязательные поля.');(r[key]??=[]).push({note,type,title,actor:acl102Current,at:new Date().toISOString()});req104Log(r,key==='legalInteractions'?'Зафиксировано взаимодействие':'Добавлена запись о документе');req104Detail(el,r);};}
}
function l107Init(el){
 const q=params(),tabs=[['overview','Обзор'],['requests','Обращения'],['results','Результаты'],['analytics','Аналитика']],tab=tabs.some(x=>x[0]===q.get('tab'))?q.get('tab'):'overview';
 el.innerHTML='<div class="l107-toolbar">'+tabs.map(([k,n])=>'<a class="adm10-btn'+(k===tab?' active':'')+'" href="'+l107E(l107URL(k))+'">'+n+'</a>').join('')+'</div><div id="l107-body"></div>';
 const body=el.querySelector('#l107-body');if(tab==='overview'||tab==='analytics')l107Stats(body,tab==='overview');else if(!acl102Allowed('requests','sensitive'))body.innerHTML=adm10Note('Доступна только обезличенная аналитика.');else l107List(body,tab==='results');
}
