/* 10.14.2 — observable member engagement, no inferred interest or financial score. */
const eng142E=adm10E;
const eng142Types=[['visit','Посещения'],['request','Обращения за помощью'],['committee','Начало участия в комитете'],['project','Начало участия в проекте']];
const eng142Segments=[['multi','Разносторонняя активность'],['regular','Повторная активность'],['single','Единичная активность'],['none','Нет записанной активности'],['unknown','Недостаточно данных']];
const eng142URL=(id='')=>adm10Link('analytics','&tab=engagement'+(id?'&person='+encodeURIComponent(id):''));
const eng142Overlap=(x,p)=>!!an141Day(x.start)&&an141Day(x.start)<=p.to&&(!x.end||an141Day(x.end)>=p.from);
const eng142MemberOn=(periods,date)=>periods.some(x=>eng142Overlap(x,{from:date,to:date}));
const eng142Segment=(actions,coverage)=>!coverage?'unknown':!actions.length?'none':new Set(actions.map(x=>x.type)).size>=2?'multi':actions.length>=2?'regular':'single';
function eng142Build(d,p){
 if(d.membership===null)return null;
 const people=new Map(),add=(id,x)=>{const a=people.get(id);if(a)a.actions.push(x);};
 for(const m of d.membership){if(!m.personId||!eng142Overlap(m,p))continue;let a=people.get(m.personId);if(!a){a={id:m.personId,periods:[],actions:[],committees:new Map(),projects:new Map()};people.set(m.personId,a);}a.periods.push(m);}
 const coverage={visit:d.events!==null,request:d.requests!==null,committee:d.committees!==null,project:d.projects!==null};
 const seen=new Set(),record=(id,type,raw,key,label,url,info='')=>{const a=people.get(id),date=an141Day(raw),unique=id+'|'+type+'|'+key;if(!a||!date||!an141In(date,p)||!eng142MemberOn(a.periods,date)||seen.has(unique))return;seen.add(unique);add(id,{type,date,label,url,info});};
 for(const e of d.events||[]){if(!e.heldAt)continue;for(const r of e110Regs(e))if(r.attendance==='Присутствовал'&&r.state==='Подтверждена')record(r.personId,'visit',e.date,e.id,e.title,e110Card(e,'attendance'),'Посещение подтверждено');}
 for(const r of d.requests||[]){if(adm10Dir(r)==='Членство')continue;record(r.requesterId,'request',r.createdAt,r.id,'Обращение №'+r.id,req104URL(r.id),adm10Dir(r)+' · '+req104Status(r));}
 function roles(rows,type,getRoles,getLabel,getURL){
 for(const obj of rows||[])for(const role of getRoles(obj)||[]){
  const a=people.get(role.personId);if(!a)continue;
  const start=an141Day(role.start),end=an141Day(role.end);
  if(!start)continue;
  // A role is a structural participation record, not evidence of daily work.
  if(eng142Overlap(role,p)&&a.periods.some(m=>eng142Overlap(m,{from:[start,p.from].sort().pop(),to:[end||p.to,p.to].sort()[0]})))(type==='committee'?a.committees:a.projects).set(obj.id,{name:getLabel(obj),role:role.role||'',url:getURL(obj),start,end});
  if(!(getRoles(obj)||[]).some(pr=>pr!==role&&pr.personId===role.personId&&an141Day(pr.start)<=start&&an141Day(pr.end)===start))record(role.personId,type,start,obj.id+'|'+start,getLabel(obj),getURL(obj),role.role||'');
 }
 }
 roles(d.committees,'committee',c106Roster,c=>c.name,c=>c106URL(c.id,'roster'));
 roles(d.projects,'project',p=>p.team||[],p111Title,p=>p111Card(p,'team'));
 const available=Object.values(coverage).filter(Boolean).length;
 const rows=[...people.values()].map(a=>{
 a.actions.sort((x,y)=>y.date.localeCompare(x.date)||x.type.localeCompare(y.type));
 a.counts=Object.fromEntries(eng142Types.map(([k])=>[k,coverage[k]?a.actions.filter(x=>x.type===k).length:null]));
 a.last=a.actions[0]?.date||'';a.segment=eng142Segment(a.actions,available);a.active=a.periods.some(m=>eng142MemberOn([m],p.to));
 a.member=a.periods.slice().sort((x,y)=>y.start.localeCompare(x.start))[0];return a;
 });
 return {rows,coverage,available,partial:available<eng142Types.length};
}
function eng142Stats(x){if(!x)return null;const rows=x.rows,active=rows.filter(a=>a.actions.length).length;return {total:rows.length,active:x.available?active:null,rate:x.available?an141Pct(active,rows.length):null,none:x.available?rows.length-active:null,multi:x.available?rows.filter(a=>a.segment==='multi').length:null};}
function eng142Export(result,p){
 if(!acl102Allowed('analytics','export')||!result)return;
 const s=eng142Stats(result),cell=v=>{const x=String(v??'');return '"'+(/^[=+\-@\t\r]/.test(x)?"'":'')+x.replace(/"/g,'""')+'"';};
 const rows=[['Период с','Период по','Участники','С активностью','Доля %','Без записанной активности','Разносторонняя','Доступные источники'],[p.from,p.to,s.total,s.active,s.rate,s.none,s.multi,result.available+' из 4'],[],['Сегмент','Количество']];
 for(const [k,n] of eng142Segments)rows.push([n,result.rows.filter(a=>a.segment===k).length]);
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='opora-engagement-'+p.from+'-'+p.to+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function eng142Panel(el,d,p,previous,compare,ui){
 if(!acl102Allowed('analytics','read')||!an141Source('membership')){el.innerHTML=adm10Panel('Вовлеченность',adm10Note('Для расчета нужен доступ к реестру членства.'));return;}
 const result=eng142Build(d,p),old=compare?eng142Build(d,previous):null;if(!result)return;
 const E=eng142E,s=eng142Stats(result),prev=eng142Stats(old),label=k=>eng142Segments.find(x=>x[0]===k)?.[1]||k,fmt=x=>x===null?'—':String(x);
 const name=a=>m105Directory()?m105Name(a.id):'Профиль недоступен';
 const allowNames=m105Directory();
 const button=(n,attr='')=>'<button type="button" class="adm10-btn" '+attr+'>'+E(n)+'</button>';
 if(!document.getElementById('eng142-css')){const st=document.createElement('style');st.id='eng142-css';st.textContent='.eng142-segments{display:grid;gap:12px}.eng142-segment{display:grid;grid-template-columns:minmax(140px,1fr) 2fr 48px;align-items:center;gap:10px;font-size:13px}.eng142-track{height:9px;border-radius:6px;background:#edf2f8;overflow:hidden}.eng142-track i{display:block;height:100%;background:#17477d;border-radius:6px}.eng142-detail{margin-top:16px}.eng142-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0}.eng142-controls input,.eng142-controls select{font:inherit;border:1px solid #dfe6ef;border-radius:8px;padding:8px;max-width:100%;background:#fff;color:#192b42}.eng142-timeline{display:grid;gap:8px}.eng142-timeline .adm10-row small{display:block}@media(max-width:620px){.eng142-segment{grid-template-columns:1fr 40px}.eng142-track{grid-row:2;grid-column:1/-1}}';document.head.append(st);}
 const tile=(title,v,oldV,suffix='')=>'<article class="an141-card"><strong>'+E(title)+'</strong><div class="an141-value">'+E(fmt(v)+(v!==null?suffix:''))+'</div>'+(compare&&oldV!==undefined?'<span class="an141-note">Пред. период: '+E(fmt(oldV)+(oldV!==null?suffix:''))+'</span>':'')+'</article>';
 const cards=tile('Члены в выбранном периоде',s.total,prev?.total)+tile('С записанной активностью',s.active,prev?.active)+tile('Доля с активностью',s.rate,prev?.rate,'%')+tile('Без записанной активности',s.none,prev?.none);
 const coverage=eng142Types.map(([k,n])=>n+': '+(result.coverage[k]?'доступны':'нет доступа')).join(' · ');
 const segments='<div class="eng142-segments">'+eng142Segments.map(([k,n])=>{const count=result.rows.filter(a=>a.segment===k).length;return '<div class="eng142-segment"><span>'+E(n)+'</span><div class="eng142-track"><i style="width:'+(s.total?count/s.total*100:0)+'%"></i></div><strong>'+count+'</strong></div>';}).join('')+'</div>';
 const actions=result.rows.flatMap(a=>a.actions);
 const series=eng142Types.filter(([k])=>result.coverage[k]).map(([k,n])=>({label:n,rows:actions.filter(a=>a.type===k),date:a=>a.date}));
 const chart=series.length?an141Chart(series,p):'';
 el.innerHTML=adm10Panel('Вовлеченность членов','<div class="an141-grid">'+cards+'</div>'+adm10Note('Когорта: члены, чей период членства пересекается с выбранным периодом; действия учитываются только в даты членства. Данные учебные. '+coverage+'. '+(result.partial?'Картина неполная из-за недоступных источников. ':'')+'Отсутствие записей не означает отсутствие интереса.'))+adm10Panel('Сегменты',segments+adm10Note('Разносторонняя — действия двух и более типов; повторная — два и более действия одного типа; единичная — одно действие; нет записанной активности — ни одного в доступных источниках; недостаточно данных — ни один источник недоступен.'))+(chart?adm10Panel('Динамика: первые два доступных типа действий',chart):'')+(acl102Allowed('analytics','export')?'<div class="eng142-controls">'+button('Экспорт сводки CSV','id="eng142-export"')+'</div>':'');
 const selected=result.rows.find(a=>a.id===ui.person);
 if(selected&&allowNames){
 const a=selected,older=old?.rows.find(x=>x.id===a.id),per=eng142Types.map(([k,n])=>tile(n,a.counts[k],older?.counts[k])).join('');
 const roleList=(map,title,available)=>adm10Panel(title,available?([...map.values()].map(x=>'<div class="adm10-row"><div><strong>'+E(x.name)+'</strong><small>'+E(x.role+' · '+x.start+' — '+(x.end||'без даты окончания'))+'</small></div>'+adm10Btn(x.url,'Карточка')+'</div>').join('')||adm10Note('Нет записей в периоде.')):adm10Note('Источник недоступен.'));
 el.insertAdjacentHTML('beforeend',adm10Panel('Карточка активности · '+name(a),'<div class="eng142-controls">'+button('К списку','id="eng142-back"')+adm10Btn(m105URL('members','&id='+encodeURIComponent(a.member.id)),'Карточка членства')+'</div><p class="an141-note">'+E(label(a.segment))+' · Последнее действие в периоде: '+E(a.last||'—')+'</p><div class="an141-grid">'+per+'</div>')+roleList(a.committees,'Участие в комитетах в периоде',result.coverage.committee)+roleList(a.projects,'Участие в проектах в периоде',result.coverage.project)+adm10Panel('Хронология действий',a.actions.map(x=>'<div class="adm10-row"><div><strong>'+E(x.date+' · '+x.label)+'</strong><small>'+E(eng142Types.find(t=>t[0]===x.type)[1]+' · '+x.info)+'</small></div>'+adm10Btn(x.url,'Открыть')+'</div>').join('')||adm10Note('Нет зафиксированных действий в периоде.')));
 el.querySelector('#eng142-back').onclick=()=>{ui.person='';eng142Panel(el,d,p,previous,compare,ui);};
 }else if(allowNames){
 const opt='<option value="">Все сегменты</option>'+eng142Segments.map(([k,n])=>'<option value="'+k+'" '+(ui.segment===k?'selected':'')+'>'+E(n)+'</option>').join('');
 const table='<div class="eng142-controls"><input type="search" id="eng142-search" placeholder="Поиск участника" value="'+E(ui.query||'')+'"><select id="eng142-segment">'+opt+'</select><select id="eng142-sort"><option value="low" '+(ui.sort!=='high'?'selected':'')+'>Сначала меньше действий</option><option value="high" '+(ui.sort==='high'?'selected':'')+'>Сначала больше действий</option></select></div><div id="eng142-list"></div>';
 el.insertAdjacentHTML('beforeend',adm10Panel('Участники',table));
 const draw=()=>{const rows=result.rows.filter(a=>(!ui.segment||a.segment===ui.segment)&&(!ui.query||name(a).toLowerCase().includes(ui.query.toLowerCase()))).sort((a,b)=>(ui.sort==='high'?b.actions.length-a.actions.length:a.actions.length-b.actions.length)||name(a).localeCompare(name(b),'ru'));
 el.querySelector('#eng142-list').innerHTML=m105Table(['Участник','Сегмент','Посещения','Обращения','Комитеты*','Проекты*','Последнее действие',''],rows.map(a=>[E(name(a)),E(label(a.segment)),E(fmt(a.counts.visit)),E(fmt(a.counts.request)),E(result.coverage.committee?String(a.committees.size):'—'),E(result.coverage.project?String(a.projects.size):'—'),E(a.last||'—'),button('Активность','data-eng-person="'+E(a.id)+'"')]))+adm10Note('* Количество комитетов и проектов с периодом участия, а не количество выполненных работ.');
 el.querySelectorAll('[data-eng-person]').forEach(b=>b.onclick=()=>{ui.person=b.dataset.engPerson;eng142Panel(el,d,p,previous,compare,ui);});};
 el.querySelector('#eng142-search').oninput=e=>{ui.query=e.target.value;draw();};el.querySelector('#eng142-segment').onchange=e=>{ui.segment=e.target.value;draw();};el.querySelector('#eng142-sort').onchange=e=>{ui.sort=e.target.value;draw();};draw();
 }else el.insertAdjacentHTML('beforeend',adm10Panel('Участники',adm10Note('Для персональной детализации нужен доступ к справочнику людей.')));
 const exp=el.querySelector('#eng142-export');if(exp)exp.onclick=()=>eng142Export(result,p);
}
