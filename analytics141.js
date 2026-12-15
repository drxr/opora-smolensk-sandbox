/* 10.14.1 — management analytics from existing registries. */
const an141E=adm10E;
const an141Domains=[['overview','Сводка'],['membership','Членство'],['finance','Финансы членства'],['engagement','Вовлеченность'],['requests','Обращения'],['committees','Комитеты'],['events','Мероприятия'],['projects','Проекты'],['media','Бизнес-медиа'],['tasks','Сотрудники и задачи'],['website','Сайт']];
const an141Day=v=>{if(!v)return '';const s=String(v);if(/^\d{4}-\d{2}-\d{2}$/.test(s)||/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s))return s.slice(0,10);const d=new Date(s);return Number.isFinite(+d)?d.toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}):'';};
const an141In=(v,p)=>{const d=an141Day(v);return !!d&&d>=p.from&&d<=p.to;};
const an141Shift=(v,n)=>new Date(Date.parse(v+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
function an141Previous(p){const n=Math.round((Date.parse(p.to)-Date.parse(p.from))/86400000)+1;return {from:an141Shift(p.from,-n),to:an141Shift(p.from,-1)};}
const an141Pct=(n,d)=>d?Math.round(n/d*100):null;
const an141Unique=(rows,key)=>new Set(rows.map(key).filter(Boolean)).size;
const an141Source=k=>acl102Allowed(k,'read');
function an141Data(){
 // Never bypass source ACLs, including sensitive requests and scoped project/task gates.
 return {membership:an141Source('membership')?m105Members():null,candidates:an141Source('membership')?m105CandidateRows():null,requests:an141Source('requests')?acl102Requests():null,committees:an141Source('committees')?c106Rows():null,events:an141Source('events')?e110Rows():null,projects:an141Source('projects')?p111Rows():null,media:an141Source('media')?b112Rows():null,tasks:an141Source('tasks')?acl102Tasks():null};
}
const an141Metric=(id,label,rows,opts={})=>({id,label,rows,value:rows===null?null:rows.length,...opts});
const an141Missing=(id,label,note)=>an141Metric(id,label,null,{note});
const an141Filter=(r,fn)=>r===null?null:r.filter(fn);
function an141Metrics(d,p){
 const today=task103Date(),inP=v=>an141In(v,p),m=d.membership,r=d.requests,t=d.tasks,e=d.events,pr=d.projects,b=d.media;
 const active=an141Filter(m,x=>!x.end),entered=an141Filter(m,x=>inP(x.start)),exited=an141Filter(m,x=>inP(x.end));
 const paid=an141Filter(m,x=>inP(x.paid)),late=an141Filter(active,x=>m105Payment(x,today)==='Просрочен');
 const open=an141Filter(r,x=>!req104Closed(x)),incoming=an141Filter(r,x=>inP(x.createdAt)),closed=an141Filter(r,x=>req104Closed(x)&&inP(x.closedAt)),success=an141Filter(closed,x=>req104Status(x)==='Завершено');
 const held=an141Filter(e,x=>!!x.heldAt&&inP(x.date)),scheduled=an141Filter(e,x=>inP(x.date)&&!x.archive&&x.state==='Опубликовано');
 const regs=scheduled===null?null:scheduled.flatMap(x=>e110Regs(x).map(y=>({event:x,reg:y})));
 const confirmed=held===null?null:held.flatMap(x=>e110Regs(x).filter(y=>y.state==='Подтверждена').map(y=>({event:x,reg:y})));
 const marked=confirmed===null?null:confirmed.filter(x=>['Присутствовал','Не пришел'].includes(x.reg.attendance));
 const present=marked===null?null:marked.filter(x=>x.reg.attendance==='Присутствовал');
 const participants=present===null?null:present.filter(x=>x.reg.personId);
 const published=an141Filter(b,x=>news92Public(x)&&inP(x.date));
 const complete=an141Filter(t,x=>!task103Open(x)&&inP(x.completedAt)),created=an141Filter(t,x=>inP(x.createdAt));
 const currentProjects=an141Filter(pr,p111Open),started=an141Filter(pr,x=>inP(x.start));

 return {
 membership:[an141Metric('members-active','Действующие члены сейчас',active,{snapshot:true,domain:'membership'}),an141Metric('members-in','Вступления и повторные вступления',entered,{domain:'membership',date:x=>x.start}),an141Metric('members-out','Прекращения членства',exited,{domain:'membership',date:x=>x.end}),an141Metric('members-paid','Записи с последней оплатой за период',paid,{domain:'membership',date:x=>x.paid,note:'Не число транзакций: хранится последняя дата оплаты.'}),an141Metric('members-late','Просроченные взносы сейчас',late,{snapshot:true,domain:'membership'}),an141Metric('members-candidates','Кандидаты сейчас',an141Filter(d.candidates,x=>!m105Terminal.includes(m105Stage(x))),{snapshot:true,domain:'candidates'}),{...an141Missing('members-money','Поступления взносов нетто, ₽','Только зарегистрированные денежные операции. Детализация во вкладке «Финансы членства».'),value:typeof fin143Stats==='function'&&m!==null?(fin143Stats(m,p).net===null?null:fin143Stats(m,p).net/100):null},{...an141Missing('members-debt','Просроченный долг сейчас, ₽','Только заведенные начисления. Неучтенные суммы неизвестны.'),snapshot:true,value:typeof fin143Stats==='function'&&m!==null?(fin143Stats(m,p).debt===null?null:fin143Stats(m,p).debt/100):null}],
 requests:[an141Metric('requests-in','Поступило обращений',incoming,{domain:'requests',date:x=>x.createdAt}),an141Metric('requests-closed','Закрыто за период',closed,{domain:'requests',date:x=>x.closedAt}),an141Metric('requests-success','Завершено с результатом (статус)',success,{domain:'requests',date:x=>x.closedAt}),an141Metric('requests-rate','Доля завершенных среди закрытых',closed,{domain:'requests',value:closed===null?null:an141Pct(success.length,closed.length),suffix:'%',note:'Статус «Завершено», не проверка фактического результата.'}),an141Metric('requests-open','Открыто сейчас',open,{domain:'requests',snapshot:true}),an141Metric('requests-late','Просрочено сейчас',an141Filter(open,req104LateSafe),{domain:'requests',snapshot:true})],
 committees:[an141Metric('committees-total','Доступные комитеты сейчас',d.committees,{domain:'committees',snapshot:true}),an141Metric('committees-roster','Действующие места в составах',d.committees===null||m===null?null:d.committees.flatMap(c=>c106Roster(c).filter(x=>!x.end&&m.some(y=>y.personId===x.personId&&!y.end)).map(x=>({committee:c,member:x}))),{domain:'roster',snapshot:true,note:'Один человек в двух комитетах — два места. Только доступные записи членства.'})],
 events:[an141Metric('events-held','Подтверждено проведенных мероприятий',held,{domain:'events',date:x=>x.date,note:'По дате события; наличие отметки проведения обязательно.'}),an141Metric('events-published','Опубликованные мероприятия по дате',scheduled,{domain:'events',date:x=>x.date}),an141Metric('events-registrations','Регистрации на опубликованные мероприятия',regs,{domain:'registrations',note:'По дате мероприятия, не по дате регистрации.'}),an141Metric('events-visit','Подтвержденные посещения',present,{domain:'registrations',value:present===null||!marked.length?null:present.length}),an141Metric('events-attendance','Явка среди отмеченных',marked,{domain:'registrations',value:marked===null?null:an141Pct(present.length,marked.length),suffix:'%',note:marked===null?'':marked.length+' из '+confirmed.length+' подтвержденных регистраций имеют отметку.'}),an141Metric('events-unique','Уникальные сопоставленные посетители',participants,{domain:'registrations',value:participants===null||!marked.length?null:an141Unique(participants,x=>x.reg.personId),note:'Не учитывает посетителей без связанного профиля.'})],
 projects:[an141Metric('projects-active','Открытые проекты сейчас',currentProjects,{domain:'projects',snapshot:true}),an141Metric('projects-late','Проекты с просрочкой сейчас',an141Filter(currentProjects,x=>p111Late(x)),{domain:'projects',snapshot:true}),an141Metric('projects-start','Проекты с датой начала в периоде',started,{domain:'projects',date:x=>x.start}),an141Metric('projects-complete','Завершенные проекты сейчас',an141Filter(pr,x=>x.status==='Завершен'),{domain:'projects',snapshot:true,note:'Дата завершения не ведется отдельным полем.'})],
 media:[an141Metric('media-pub','Публикации за период',published,{domain:'media',date:x=>x.date}),an141Metric('media-draft','Черновики и редактура сейчас',an141Filter(b,x=>['Черновик','В редактуре','На согласовании'].includes(x.state)),{domain:'media',snapshot:true}),an141Missing('media-views','Охват и просмотры','Нет данных каналов распространения.'),an141Missing('media-click','Переходы по публикациям','Нет подключенной статистики переходов.')],
 tasks:[an141Metric('tasks-in','Создано задач',created,{domain:'tasks',date:x=>x.createdAt}),an141Metric('tasks-done','Выполнено задач',complete,{domain:'tasks',date:x=>x.completedAt}),an141Metric('tasks-open','Открытые задачи сейчас',an141Filter(t,task103Open),{domain:'tasks',snapshot:true}),an141Metric('tasks-late','Просроченные задачи сейчас',an141Filter(t,x=>task103Overdue(x)),{domain:'tasks',snapshot:true})],
 website:[an141Missing('web-users','Посетители','Счетчик не подключен.'),an141Missing('web-sessions','Визиты','Счетчик не подключен.'),an141Missing('web-conversion','Конверсия в обращение','Нет связанного источника посещений и обращений.')]
 };
}
function req104LateSafe(x){return req104Late(x);}
function an141Detail(metric){
 const rows=metric.rows||[],E=an141E;
 const d=metric.domain;
 return rows.map(x=>{
 let name='',info='',url='';
 if(d==='membership'){name=m105Name(x.personId);info=[x.start,x.end?'Выход: '+x.end:'Действует',x.paid?'Оплата: '+x.paid:'',x.due?'Срок: '+x.due:''].filter(Boolean).join(' · ');url=m105URL('members','&id='+encodeURIComponent(x.id));}
 if(d==='candidates'||d==='requests'){name=x.title||('Обращение №'+x.id);info=adm10Dir(x)+' · '+req104Status(x)+' · '+(an141Day(x.createdAt)||'Дата не указана');url=req104URL(x.id);}
 if(d==='committees'){name=x.name;info=x.type||'';url=c106URL(x.id);}
 if(d==='roster'){name=x.committee.name;info=m105Name(x.member.personId)+' · '+(x.member.role||'');url=c106URL(x.committee.id,'roster');}
 if(d==='events'){name=x.title;info=x.date+' · '+x.state;url=e110Card(x);}
 if(d==='registrations'){name=x.event.title;info='Регистрация №'+x.reg.id+' · '+x.reg.state+' · '+(x.reg.attendance||'Не отмечено');url=e110Card(x.event,'attendance');}
 if(d==='projects'){name=p111Title(x);info=x.status+(x.due?' · срок '+x.due:'');url=p111Card(x);}
 if(d==='media'){name=x.title;info=x.state+' · '+(an141Day(x.date)||'Дата не указана');url=b112Card(x);}
 if(d==='tasks'){name=x.title;info=task103Owner(x)+' · '+x.status;url=task103URL(x.id);}
 return '<div class="adm10-row"><div><strong>'+E(name)+'</strong><small>'+E(info)+'</small></div>'+(url?adm10Btn(url,'Карточка'):'')+'</div>';
 }).join('')||adm10Note('Нет доступных записей.');
}
function an141Export(metrics,prior,p){
 if(!acl102Allowed('analytics','export'))return;
 const cell=v=>{const s=String(v??'');return '"'+(/^[=+\-@\t\r]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"';};
 const rows=[['Раздел','Показатель','С','По','Значение','Предыдущий период','Примечание']];
 for(const [k,items] of Object.entries(metrics))for(const m of items){const old=prior[k].find(x=>x.id===m.id);rows.push([an141Domains.find(x=>x[0]===k)?.[1],m.label,m.snapshot?'сейчас':p.from,m.snapshot?'сейчас':p.to,m.value===null?'Нет данных':m.value,m.snapshot||old?.value===null?'':old?.value,m.note||'']);}
 const u=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(x=>x.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='opora-analytics-'+p.from+'-'+p.to+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function an141Chart(items,p){
 const x=items.filter(m=>m.date&&m.rows!==null);if(!x.length)return '';
 // Aggregate into up to 12 intervals, compare absolute record counts only.
 const days=Math.round((Date.parse(p.to)-Date.parse(p.from))/86400000)+1,step=Math.max(1,Math.ceil(days/12));
 const buckets=[];for(let j=0;j<days;j+=step)buckets.push({from:an141Shift(p.from,j),to:an141Shift(p.from,Math.min(j+step-1,days-1))});
 const series=x.slice(0,2).map(m=>({label:m.label,values:buckets.map(b=>m.rows.filter(r=>an141In(m.date(r),b)).length)})),max=Math.max(1,...series.flatMap(s=>s.values)),E=an141E;
 return '<div class="an141-legend">'+series.map((s,i)=>'<span><i class="an141-color-'+i+'"></i>'+E(s.label)+'</span>').join('')+'</div><div class="an141-chart" role="img" aria-label="Динамика показателей по интервалам">'+buckets.map((b,j)=>'<div class="an141-bucket"><div class="an141-bars">'+series.map((s,i)=>'<div class="an141-bar an141-color-'+i+'" style="height:'+Math.max(0,s.values[j]/max*100)+'%" title="'+E(s.label+': '+s.values[j]+' ('+b.from+' — '+b.to+')')+'"><span>'+s.values[j]+'</span></div>').join('')+'</div><small>'+E(b.from.slice(8)+'.'+b.from.slice(5,7))+'</small></div>').join('')+'</div>';
}
function an141Breakdown(d,key,p){
 const E=an141E,group=(rows,fn)=>{const map=new Map();for(const x of rows||[]){const k=fn(x)||'Не указано';map.set(k,(map.get(k)||0)+1);}return [...map.entries()].sort((a,b)=>b[1]-a[1]);};
 if(key==='requests'&&d.requests!==null){return adm10Panel('Входящие по направлениям',m105Table(['Направление','Поступило'],group(d.requests.filter(x=>an141In(x.createdAt,p)),adm10Dir).map(([k,n])=>[E(k),String(n)])));}
 if(key==='tasks'&&d.tasks!==null){const map=new Map();for(const x of d.tasks){const k=task103Owner(x),v=map.get(k)||[0,0,0];if(task103Open(x))v[0]++;if(task103Overdue(x))v[1]++;if(!task103Open(x)&&an141In(x.completedAt,p))v[2]++;map.set(k,v);}return adm10Panel('Нагрузка по ответственным',m105Table(['Ответственный','Открыто сейчас','Просрочено сейчас','Выполнено за период'],[...map.entries()].map(([k,v])=>[E(k),...v.map(String)])));}
 if(key==='committees'&&d.committees!==null){return adm10Panel('Работа комитетов',m105Table(['Комитет','Входящие обращения','Проведенные мероприятия','Открытые проекты сейчас'],d.committees.map(c=>[adm10Btn(c106URL(c.id),c.name),d.requests===null?'—':String(d.requests.filter(r=>acl102RequestContext(r).committee===c.id&&an141In(r.createdAt,p)).length),d.events===null?'—':String(d.events.filter(e=>e.committee===c.id&&e.heldAt&&an141In(e.date,p)).length),d.projects===null?'—':String(d.projects.filter(x=>p111Open(x)&&p111Committees(x).includes(c.id)).length)])));}
 if(key==='media'&&d.media!==null)return adm10Panel('Опубликовано по форматам',m105Table(['Формат','Количество'],group(d.media.filter(x=>news92Public(x)&&an141In(x.date,p)),x=>x.format).map(([k,n])=>[E(k),String(n)])));
 return '';
}
function an141Init(el){
 if(!acl102Allowed('analytics','read')){el.innerHTML=adm10Panel('Аналитика',adm10Note('Нет доступа.'));return;}
 const E=an141E;let tab=params().get('tab')||'overview';if(!an141Domains.some(x=>x[0]===tab))tab='overview';let p={from:task103Date(-29),to:task103Date()},detail='',compare=true;const engagementUI={person:params().get('person')||'',query:'',segment:'',sort:'low'};
 if(!document.getElementById('an141-css')){const st=document.createElement('style');st.id='an141-css';st.textContent='.an141-tabs,.an141-filters{display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin-bottom:16px}.an141-tabs .active{background:#e8f0fc;border-color:#abc1df}.an141-filters label{display:grid;gap:4px;font-size:13px;font-weight:650}.an141-filters input{border:1px solid #dfe6ef;border-radius:8px;padding:8px;font:inherit;color:#192b42;background:white}.an141-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}.an141-card{padding:14px;border:1px solid #dfe6ef;border-radius:10px;display:grid;gap:6px;min-width:0;background:#fff}.an141-card strong{font-size:14px}.an141-value{font-size:30px;font-weight:750;color:#17477d;line-height:1.15}.an141-note{font-size:12px;color:#63748b;overflow-wrap:anywhere}.an141-card button{justify-self:start;margin-top:3px}.an141-chart{display:flex;gap:10px;overflow-x:auto;padding-top:20px}.an141-bucket{flex:1;min-width:34px;text-align:center}.an141-bars{display:flex;height:120px;gap:3px;align-items:end;justify-content:center;border-bottom:1px solid #dfe6ef}.an141-bar{position:relative;width:min(35%,30px);min-height:0;border-radius:4px 4px 0 0}.an141-bar span{position:absolute;font-size:10px;top:-15px;left:50%;transform:translateX(-50%)}.an141-color-0{background:#17477d}.an141-color-1{background:#88a9d0}.an141-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px}.an141-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px}.an141-bucket small{font-size:10px;color:#63748b}@media(max-width:620px){.an141-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.an141-card{padding:10px}}';document.head.append(st);}
 const button=(n,attr='')=>'<button type="button" class="adm10-btn" '+attr+'>'+E(n)+'</button>';
 function render(){
 const data=an141Data(),prev=an141Previous(p),metrics=an141Metrics(data,p),prior=an141Metrics(data,prev);
 const fmt=m=>m.value===null?'—':String(m.value)+(m.suffix||'');
 const card=(m,k)=>{const old=prior[k].find(x=>x.id===m.id),delta=m.value!==null&&old?.value!==null&&old?.value!==undefined?m.value-old.value:null;return '<article class="an141-card"><strong>'+E(m.label)+'</strong><div class="an141-value">'+E(fmt(m))+'</div><span class="an141-note">'+E(m.snapshot?'На текущий момент':m.value===null?'Нет данных':compare&&delta!==null?'Пред. период: '+fmt(old)+' · '+(delta>0?'+':'')+delta+(m.suffix?' п.п.':''):'За выбранный период')+'</span>'+(m.note?'<span class="an141-note">'+E(m.note)+'</span>':'')+(m.rows!==null?button('Подробнее','data-detail="'+E(m.id)+'"'):'')+'</article>';};
 const tabs='<div class="an141-tabs">'+an141Domains.map(([k,n])=>'<button type="button" class="adm10-btn'+(k===tab?' active':'')+'" data-tab="'+k+'">'+E(n)+'</button>').join('')+'</div>';
 const filters='<div class="an141-filters"><label>С<input type="date" id="an141-from" value="'+p.from+'"></label><label>По<input type="date" id="an141-to" value="'+p.to+'"></label>'+button('Применить','id="an141-apply"')+button('7 дней','data-days="7"')+button('30 дней','data-days="30"')+button('90 дней','data-days="90"')+'<label style="display:flex;align-items:center"><input type="checkbox" id="an141-compare" '+(compare?'checked':'')+'> Сравнить</label>'+(!['engagement','finance'].includes(tab)&&acl102Allowed('analytics','export')?button('Экспорт CSV','id="an141-export"'):'')+'</div><p class="an141-note" role="status">'+(compare?'Предыдущий период: '+E(prev.from)+' — '+E(prev.to)+'. ':'')+'Показатели «сейчас» не пересчитываются на историческую дату. Доступ определяется правами исходных реестров. Все данные учебные; отсутствие источника или права обозначено «—». Записи без необходимых дат не входят в период.</p>';
 el.innerHTML=tabs+filters;
 if(tab==='overview'){const picks={membership:['members-active','members-in','members-late'],requests:['requests-in','requests-success','requests-late'],events:['events-held','events-visit','events-attendance'],projects:['projects-active','projects-late'],media:['media-pub'],tasks:['tasks-open','tasks-late']};el.insertAdjacentHTML('beforeend',Object.entries(picks).map(([k,ids])=>adm10Panel(an141Domains.find(x=>x[0]===k)[1],'<div class="an141-grid">'+metrics[k].filter(m=>ids.includes(m.id)).map(m=>card(m,k)).join('')+'</div>')).join('')+adm10Panel('Динамика обращений',an141Chart(metrics.requests,p)||adm10Note('Нет доступных дат.')));}
 else if(tab==='finance'){el.insertAdjacentHTML('beforeend','<div id="fin143-host"></div>');fin143Panel(el.querySelector('#fin143-host'),data,p,prev,compare);}
 else if(tab==='engagement'){el.insertAdjacentHTML('beforeend','<div id="eng142-host"></div>');eng142Panel(el.querySelector('#eng142-host'),data,p,prev,compare,engagementUI);}
 else {el.insertAdjacentHTML('beforeend',adm10Panel(an141Domains.find(x=>x[0]===tab)[1],'<div class="an141-grid">'+metrics[tab].map(m=>card(m,tab)).join('')+'</div>')+(an141Chart(metrics[tab],p)?adm10Panel('Динамика',an141Chart(metrics[tab],p)):'')+an141Breakdown(data,tab,p));}
 if(detail){const m=Object.values(metrics).flat().find(x=>x.id===detail);if(m)el.insertAdjacentHTML('beforeend',adm10Panel(m.label,button('Закрыть','id="an141-close"')+an141Detail(m))); }
 el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;detail='';render();});
 el.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{p={from:task103Date(1-Number(b.dataset.days)),to:task103Date()};detail='';render();});
 el.querySelector('#an141-apply').onclick=()=>{const from=el.querySelector('#an141-from').value,to=el.querySelector('#an141-to').value;if(!from||!to||from>to||to>task103Date()||(Date.parse(to)-Date.parse(from))/86400000>1095){el.querySelector('[role=status]').textContent='Укажите корректный период до сегодняшней даты, не более трех лет.';return;}p={from,to};detail='';render();};
 el.querySelector('#an141-compare').onchange=ev=>{compare=ev.target.checked;render();};
 const exp=el.querySelector('#an141-export');if(exp)exp.onclick=()=>an141Export(metrics,prior,p);
 el.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{detail=b.dataset.detail;render();el.querySelector('#an141-close')?.scrollIntoView({block:'center'});});
 const close=el.querySelector('#an141-close');if(close)close.onclick=()=>{detail='';render();};
 }
 render();
}
