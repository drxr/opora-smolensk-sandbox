/* 10.15.1 settings — existing registries, no live integrations. */
const cfg151E=adm10E;
const cfg151Tabs=[['users','Пользователи'],['roles','Роли и права'],['structure','Структура'],['catalogs','Справочники'],['processes','Процессы'],['notifications','Уведомления'],['integrations','Интеграции'],['audit','Журнал'],['test','Проверка разрешений']];
const cfg151URL=t=>adm10Link('settings','&tab='+t);
const cfg151Deadlines={};
const cfg151Deadline=k=>Number.isInteger(cfg151Deadlines[k])&&cfg151Deadlines[k]>0?task103Date(cfg151Deadlines[k])+'T18:00':'';
const cfg151Templates=[
 ['request','Обращение получено','Обращение №{number}','{name}, обращение принято в работу. Ответственный: {owner}.','email'],
 ['event','Регистрация подтверждена','Регистрация: {event}','{name}, ваша регистрация подтверждена. Дата: {date}.','email'],
 ['dues','Напоминание о взносе','Срок оплаты взноса','{name}, срок оплаты — {date}. Остаток: {amount}.','email'],
 ['task','Срок задачи','Задача №{number}','{name}, срок выполнения — {date}.','internal']
].map(([id,name,subject,body,channel])=>({id,name,subject,body,channel,ready:false}));
const cfg151Samples={name:'Учебный участник',number:'123',owner:'Учебный сотрудник',event:'Деловая встреча',date:'20.12.2026',amount:'5 000 ₽'};
const cfg151Substitute=s=>s.replace(/\{([a-z]+)\}/g,(m,k)=>Object.hasOwn(cfg151Samples,k)?cfg151Samples[k]:m);
const cfg151ValidTemplate=s=>[...s.matchAll(/\{([^{}]*)\}/g)].every(m=>Object.hasOwn(cfg151Samples,m[1]))&&!/[{}]/.test(s.replace(/\{[^{}]*\}/g,''));
const cfg151Integrations=[
 ['mail','Электронная почта','Исходящие уведомления'],['sms','SMS / мессенджеры','Уведомления'],['payments','Банк / бухгалтерия','Сверка платежей'],['analytics','Веб-аналитика','Посещения и конверсии'],['storage','Хранилище файлов','Документы и медиатека'],['auth','Авторизация','Серверный контроль доступа']
].map(([id,name,purpose])=>({id,name,purpose,provider:'',note:''}));
const cfg151Can=()=>acl102IsSuper()&&acl102Allowed('settings','edit');
function cfg151Render(el,tab){
 if(!acl102IsSuper()||!acl102Allowed('settings','read')){el.innerHTML=adm10Panel('Настройки',adm10Note('Нет доступа.'));return;}
 const E=cfg151E,edit=cfg151Can(),dis=edit?'':' disabled';
 const field=(n,k,v='',extra='')=>'<label>'+E(n)+'<input name="'+k+'" value="'+E(v)+'" '+extra+dis+'></label>';
 const area=(n,k,v='',max=1000)=>'<label class="acl102-wide">'+E(n)+'<textarea name="'+k+'" rows="4" maxlength="'+max+'"'+dis+'>'+E(v)+'</textarea></label>';
 const button=(n,attr='')=>'<button type="button" class="adm10-btn" '+attr+'>'+E(n)+'</button>';
 const status='<p class="acl102-wide" role="status"></p>',submit=edit?'<div class="acl102-wide"><button class="adm10-btn">Сохранить</button></div>':'';
 const report=(f,t)=>{const s=f.querySelector('[role=status]');if(s)s.textContent=t;};
 if(tab==='structure'){
  const dirs=acl102Directions.map(n=>[E(n),E(acl102Users.filter(u=>u.active&&u.directions.includes(n)).map(u=>u.name).join(' · ')||'Не назначены')]);
  const cs=c106Rows().map(c=>[adm10Btn(c106URL(c.id),c.name),E(c.type||'—'),String(c106Active(c).length),E(acl102Users.filter(u=>u.active&&u.committees.includes(c.id)).map(u=>u.name).join(' · ')||'Не назначены')]);
  el.innerHTML=adm10Panel('Структура организации',adm10Note('Направления, комитеты, состав и назначения берутся из действующих реестров.')+adm10Btn(cfg151URL('users'),'Учетные записи и назначения')+' '+adm10Btn(adm10Link('committees'),'Комитеты')+' '+adm10Btn(adm10Link('site','&tab=content'),'Сведения об организации'));
  el.innerHTML+=adm10Panel('Направления',m105Table(['Направление','Активные учетные записи'],dirs))+adm10Panel('Комитеты',m105Table(['Комитет','Тип','Действующие участники','Назначенные учетные записи'],cs));return;
 }
 if(tab==='catalogs'){
  const block=(title,rows,key)=>adm10Panel(title,'<div style="display:flex;flex-wrap:wrap;gap:8px">'+rows.map(n=>'<span class="adm10-status">'+E(n)+'</span>').join('')+'</div>'+(key&&edit?'<form class="acl102-form" data-cfg-catalog="'+key+'" style="margin-top:12px">'+field('Новое значение','value','','required maxlength="80"')+'<div><button class="adm10-btn">Добавить</button></div>'+status+'</form>':''));
  el.innerHTML=block('Каналы обращений',req104Sources,'source')+block('Категории документов',org94Categories,'doc')+block('Приоритеты задач',task103Priorities)+block('Статусы задач',adm10States)+block('Этапы членства',m105Stages)+block('Типы комитетов',c106Types)+adm10Note('Системные статусы защищены. Удаление и переименование не предусмотрены, чтобы сохранить историю. Каналы и категории добавляются в общие справочники.');
  el.querySelectorAll('[data-cfg-catalog]').forEach(f=>f.onsubmit=ev=>{ev.preventDefault();if(!cfg151Can())return;const v=f.elements.value.value.trim(),rows=f.dataset.cfgCatalog==='source'?req104Sources:org94Categories;if(!v||v.length>80||rows.some(x=>x.toLowerCase()===v.toLowerCase()))return report(f,'Укажите новое уникальное значение.');rows.push(v);acl102Log('Добавлено значение справочника',f.dataset.cfgCatalog+' · '+v);cfg151Render(el,tab);});return;
 }
 if(tab==='processes'){
  el.innerHTML=adm10Panel('Сроки новых ручных обращений',adm10Note('Календарные дни. Ноль — срок не задается. При создании вручную срок подставляется на 18:00 по Смоленску; его можно изменить. Автоматические входящие формы пока не применяют норматив. Существующие записи не меняются.')+'<form class="acl102-form" id="cfg151-deadlines">'+req104Kinds.map(([id,n])=>field(n,id,String(cfg151Deadlines[id]||0),'type="number" min="0" max="365" step="1" required')).join('')+submit+status+'</form>');
  el.innerHTML+=adm10Panel('Действующие процессы',adm10Btn(adm10Link('membership'),'Членство')+' '+adm10Btn(adm10Link('tasks'),'Задачи')+' '+adm10Btn(adm10Link('events'),'Мероприятия')+' '+adm10Btn(adm10Link('media'),'Публикации')+' '+adm10Btn(adm10Link('site','&tab=content'),'Условия членства')+adm10Note('Утвержденные переходы между статусами сохранены.'));
  const f=el.querySelector('#cfg151-deadlines');f.onsubmit=ev=>{ev.preventDefault();if(!cfg151Can())return;const next={};for(const [id] of req104Kinds){const raw=f.elements[id].value,v=Number(raw);if(raw===''||!Number.isInteger(v)||v<0||v>365)return report(f,'Допустимы целые числа от 0 до 365.');next[id]=v;}Object.assign(cfg151Deadlines,next);acl102Log('Изменены нормативы обработки','Сроки новых ручных обращений');report(f,'Сохранено в текущем сеансе.');};return;
 }
 if(tab==='notifications'){
  let current=cfg151Templates[0].id;
  function draw(){
   const t=cfg151Templates.find(x=>x.id===current);
   const options=cfg151Templates.map(x=>'<option value="'+x.id+'" '+(x.id===current?'selected':'')+'>'+E(x.name)+'</option>').join('');
   const channels=[['email','Почта'],['sms','SMS'],['internal','Внутреннее']].map(([k,n])=>'<option value="'+k+'" '+(k===t.channel?'selected':'')+'>'+n+'</option>').join('');
   const form='<form class="acl102-form" id="cfg151-notify"><label class="acl102-wide">Шаблон<select id="cfg151-template">'+options+'</select></label>'+field('Тема','subject',t.subject,'required maxlength="160"')+'<label>Канал<select name="channel"'+dis+'>'+channels+'</select></label>'+area('Текст','body',t.body,2000)+adm10Note('Переменные: '+Object.keys(cfg151Samples).map(k=>'{'+k+'}').join(', '))+'<label style="display:flex;align-items:center;gap:8px"><input style="width:auto" type="checkbox" name="ready" '+(t.ready?'checked':'')+dis+'> Шаблон подготовлен</label><div class="acl102-wide">'+button('Предпросмотр','id="cfg151-preview"')+'</div>'+submit+status+'</form>';
   el.innerHTML=adm10Panel('Шаблоны уведомлений',adm10Note('Подготовка текстов. Отправка и триггеры не подключены.')+form+'<div id="cfg151-sample"></div>');
   const f=el.querySelector('#cfg151-notify');el.querySelector('#cfg151-template').onchange=ev=>{current=ev.target.value;draw();};
   const preview=()=>{el.querySelector('#cfg151-sample').innerHTML=adm10Panel('Учебный предпросмотр','<strong>'+E(cfg151Substitute(f.elements.subject.value))+'</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+E(cfg151Substitute(f.elements.body.value))+'</p>'+adm10Note('Ничего не отправлено.'));};
   el.querySelector('#cfg151-preview').onclick=preview;f.onsubmit=ev=>{ev.preventDefault();if(!cfg151Can())return;const subject=f.elements.subject.value.trim(),body=f.elements.body.value.trim(),channel=f.elements.channel.value;if(!subject||!body||!cfg151ValidTemplate(subject)||!cfg151ValidTemplate(body)||!['email','sms','internal'].includes(channel))return report(f,'Заполните текст и используйте поддерживаемые переменные.');Object.assign(t,{subject,body,channel,ready:f.elements.ready.checked});acl102Log('Изменен шаблон уведомления',t.id);report(f,'Сохранено. Отправка не подключена.');preview();};preview();
  }draw();return;
 }
 if(tab==='integrations'){
  el.innerHTML=adm10Panel('Интеграции',adm10Note('Реестр требований к боевой версии. Все интеграции не подключены. Не вводите пароли, токены, ключи API или реальные платежные реквизиты.'));
  for(const x of cfg151Integrations)el.innerHTML+=adm10Panel(x.name,'<p class="adm10-muted">'+E(x.purpose)+' · Не подключено</p><form class="acl102-form" data-cfg-integration="'+x.id+'">'+field('Планируемый сервис','provider',x.provider,'maxlength="100"')+area('Требования (без секретов)','note',x.note,500)+submit+status+'</form>');
  el.querySelectorAll('[data-cfg-integration]').forEach(f=>f.onsubmit=ev=>{ev.preventDefault();if(!cfg151Can())return;const x=cfg151Integrations.find(x=>x.id===f.dataset.cfgIntegration);if(!x)return;const provider=f.elements.provider.value.trim(),note=f.elements.note.value.trim();if(/(?:bearer\s+\S+|(?:api[_ -]?key|token|password|пароль|секрет)\s*[:=]\s*\S+)/i.test(provider+' '+note))return report(f,'Не вводите секреты.');Object.assign(x,{provider,note});acl102Log('Уточнены требования интеграции',x.id);report(f,'Сохранено. Интеграция не подключена.');});return;
 }
 if(tab==='audit'){
  let query='',actor='',from='',to='';
  const opts=[...new Set(acl102Audit.map(r=>r.actor))].map(id=>'<option value="'+E(id)+'">'+E(acl102Users.find(u=>u.id===id)?.name||id)+'</option>').join('');
  el.innerHTML=adm10Panel('Журнал учебных действий','<div class="acl102-form"><label>Поиск<input id="cfg151-q" type="search" placeholder="Действие или запись"></label><label>Сотрудник<select id="cfg151-actor"><option value="">Все</option>'+opts+'</select></label><label>С<input id="cfg151-from" type="date"></label><label>По<input id="cfg151-to" type="date"></label></div><div style="margin:12px 0">'+(acl102Allowed('settings','export')?button('Экспорт CSV','id="cfg151-export"'):'')+'</div><p role="status"></p><div id="cfg151-audit"></div>'+adm10Note('Журнал текущего сеанса, не защищенный серверный аудит.'));
  const rows=()=>acl102Audit.filter(r=>(!actor||r.actor===actor)&&(!query||[r.action,r.detail,r.actor].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!from||an141Day(r.at)>=from)&&(!to||an141Day(r.at)<=to));
  const draw=()=>{const r=rows();el.querySelector('[role=status]').textContent='Записей: '+r.length;el.querySelector('#cfg151-audit').innerHTML=r.map(x=>'<div class="adm10-row"><div><strong>'+E(x.action)+'</strong><small>'+E((acl102Users.find(u=>u.id===x.actor)?.name||x.actor)+' · '+x.detail)+'</small></div><small>'+E(new Date(x.at).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'}))+'</small></div>').join('')||adm10Note('Нет записей.');};
  for(const [id,set] of [['q',v=>query=v],['actor',v=>actor=v],['from',v=>from=v],['to',v=>to=v]])el.querySelector('#cfg151-'+id).oninput=ev=>{set(ev.target.value);draw();};
  const exp=el.querySelector('#cfg151-export');if(exp)exp.onclick=()=>{if(!acl102IsSuper()||!acl102Allowed('settings','export'))return;const cell=x=>{const s=String(x??'');return '"'+(/^[=+\-@\t\r]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"';},data=[['Дата (UTC)','Учетная запись','Действие','Запись'],...rows().map(x=>[x.at,x.actor,x.action,x.detail])];const u=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='opora-audit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};draw();return;
 }
 el.innerHTML=adm10Note('Раздел не найден.');
}
