/* 10.14.3 — session-only membership dues ledger, amounts in integer kopecks. */
const fin143E=adm10E;
let fin143Seq=0;
const fin143URL=()=>adm10Link('analytics','&tab=finance');
const fin143Charges=p=>p.finCharges||[];
const fin143Payments=c=>c.payments||[];
const fin143Money=n=>n===null?'—':(n/100).toLocaleString('ru-RU',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})+' ₽';
const fin143Amount=v=>{const s=String(v).trim().replace(',','.');if(!/^\d{1,8}(\.\d{1,2})?$/.test(s))return null;const [a,b='']=s.split('.');const n=Number(a)*100+Number(b.padEnd(2,'0'));return n>0?n:null;};
const fin143Valid=v=>m105ValidDate(v);
const fin143Alive=(x,date)=>x.date<=date&&(!x.voidDate||x.voidDate>date);
const fin143Paid=(c,date)=>fin143Payments(c).filter(x=>fin143Alive(x,date)).reduce((n,x)=>n+x.amount,0);
const fin143Balance=(c,date)=>fin143Alive(c,date)?Math.max(0,c.amount-fin143Paid(c,date)):0;
const fin143Due=(c,date)=>fin143Alive(c,date)&&c.due<date&&fin143Balance(c,date)>0;
function fin143LegacyStatus(p,date=task103Date()){
 const all=fin143Charges(p).filter(c=>fin143Alive(c,date));
 if(all.length){if(all.some(c=>fin143Due(c,date)))return 'Просрочен';if((p.finLegacyDue||'')<date&&!!p.finLegacyDue&&!all.some(c=>c.due===p.finLegacyDue))return 'Просрочен';return 'Не просрочен';}
 return !p.due?'Срок не задан':p.due<date?'Просрочен':'Не просрочен';
}
function fin143Sync(p){
 const today=task103Date(),all=fin143Charges(p).filter(c=>fin143Alive(c,today)),last=all.flatMap(c=>fin143Payments(c).filter(x=>fin143Alive(x,today)).map(x=>x.date)).sort().pop();
 // Preserve legacy dates; never infer historical payments from them.
 if(!p.finLegacyCaptured){p.finLegacyCaptured=true;p.finLegacyPaid=p.paid||'';p.finLegacyDue=p.due||'';}
 p.paid=[p.finLegacyPaid||'',last||''].sort().pop();
 const pending=all.filter(c=>fin143Balance(c,today)>0).map(c=>c.due).sort();
 const legacy=p.finLegacyDue||'';p.due=[...pending,...(legacy&&!all.some(c=>c.due===legacy)?[legacy]:[])].sort()[0]||'';
}
function fin143AddCharge(p,v){
 if(!m105Can(p,'edit')||!m105Current(p))return 'Нет права на начисление.';
 const date=v.date,due=v.due,amount=fin143Amount(v.amount),from=v.from,to=v.to,note=v.note.trim(),today=task103Date();
 if(!amount||![date,due,from,to].every(fin143Valid)||date<p.start||date>today||due<date||from<p.start||to<from||!note)return 'Проверьте сумму, даты начисления, срок, расчетный период и основание.';
 const rows=fin143Charges(p);if(rows.some(c=>!c.voidDate&&from<=c.to&&to>=c.from))return 'На этот расчетный период уже есть начисление. Исправьте существующую запись.';
 (p.finCharges??=[]).push({id:'charge-'+(++fin143Seq),date,due,from,to,amount,note,actor:acl102Current,createdAt:new Date().toISOString(),payments:[]});fin143Sync(p);m105Log(p,'Начислен взнос',fin143Money(amount)+' · '+from+' — '+to,date);return '';
}
function fin143AddPayment(p,c,v){
 if(!m105Can(p,'edit')||!fin143Charges(p).includes(c)||c.voidDate)return 'Нет доступа или начисление отменено.';
 const date=v.date,amount=fin143Amount(v.amount),ref=v.ref.trim(),today=task103Date();
 if(!amount||!fin143Valid(date)||date<c.date||date>today||!ref)return 'Укажите сумму, дату и основание платежа.';
 const latest=fin143Payments(c).flatMap(x=>[x.date,x.voidDate||'']).sort().pop()||c.date;if(date<latest)return 'Дата платежа не может быть раньше последней операции этого начисления.';
 if(amount>fin143Balance(c,today))return 'Сумма превышает остаток начисления.';
 // Reject duplicate payment reference in the same charge; split payments use distinct references.
 if(fin143Payments(c).some(x=>!x.voidDate&&x.ref.toLowerCase()===ref.toLowerCase()))return 'Платеж с таким основанием уже зарегистрирован.';
 c.payments.push({id:'payment-'+(++fin143Seq),date,amount,ref,actor:acl102Current,createdAt:new Date().toISOString()});fin143Sync(p);m105Log(p,'Учтен платеж',fin143Money(amount)+' · '+c.id,date);return '';
}
function fin143Void(p,c,x,reason){
 if(!m105Can(p,'edit')||!fin143Charges(p).includes(c)||c.voidDate||x.voidDate||!reason.trim())return 'Нет доступа или запись уже отменена.';
 if(x!==c&&!fin143Payments(c).includes(x))return 'Платеж не найден.';
 if(x===c&&fin143Paid(c,task103Date())>0)return 'Сначала отмените связанные платежи.';
 x.voidDate=task103Date();x.voidReason=reason.trim();x.voidActor=acl102Current;x.voidAt=new Date().toISOString();fin143Sync(p);m105Log(p,x===c?'Отмена начисления':'Отмена платежа',x.id+' · '+reason,x.voidDate);return '';
}
function fin143MemberHTML(p){
 if(!m105Can(p))return '';
 const E=fin143E,today=task103Date(),rows=fin143Charges(p),edit=m105Can(p,'edit'),open=rows.filter(c=>fin143Alive(c,today)),sum=(r,f)=>r.reduce((n,x)=>n+f(x),0);
 const total=sum(open,c=>c.amount),paid=sum(open,c=>fin143Paid(c,today)),due=sum(open,c=>fin143Due(c,today)?fin143Balance(c,today):0);
 const field=(n,k,value,type='text',extra='')=>'<label>'+E(n)+'<input name="'+k+'" type="'+type+'" value="'+E(value||'')+'" '+extra+'></label>';
 const end='<button class="adm10-btn" type="submit">Сохранить</button><p class="m105-wide m105-error" role="status"></p>';
 const payment=c=>'<form class="m105-form" data-fin-pay="'+E(c.id)+'">'+field('Дата платежа','date',today,'date','required')+field('Сумма, ₽','amount','','number','required min="0.01" step="0.01"')+field('Основание / номер платежа','ref','','text','required maxlength="160"')+end+'</form>';
 const history=rows.slice().reverse().map(c=>'<div style="border-top:1px solid #dfe6ef;padding:14px 0"><div class="adm10-row"><div><strong>'+E(c.from+' — '+c.to)+'</strong><small>'+E('Начислено '+fin143Money(c.amount)+' · срок '+c.due+' · остаток '+fin143Money(fin143Balance(c,today))+(c.voidDate?' · отменено '+c.voidDate+' ('+c.voidReason+')':''))+'</small><small>'+E(c.note+' · '+m105User(c.actor))+'</small></div>'+(edit&&!c.voidDate&&!fin143Paid(c,today)?'<button class="adm10-btn" data-fin-void="'+E(c.id)+'" type="button">Отменить начисление</button>':edit&&!c.voidDate&&fin143Paid(c,today)>0?'<small>Сначала отмените связанные платежи</small>':'')+'</div>'+m105Table(['Дата','Сумма','Основание','Статус',''],fin143Payments(c).map(x=>[E(x.date),E(fin143Money(x.amount)),E(x.ref),E(x.voidDate?'Отменен '+x.voidDate+' · '+x.voidReason:'Учтен'),edit&&!x.voidDate&&!c.voidDate?'<button class="adm10-btn" data-fin-void="'+E(c.id+'|'+x.id)+'" type="button">Отменить</button>':'']))+(edit&&!c.voidDate&&fin143Balance(c,today)>0?payment(c):'')+'</div>').join('');
 const create=edit&&m105Current(p)?'<form class="m105-form" id="fin143-charge">'+field('Дата начисления','date',today,'date','required')+field('Срок оплаты','due',p.due||today,'date','required')+field('Расчетный период с','from',today,'date','required')+field('Расчетный период по','to','','date','required')+field('Сумма, ₽','amount','','number','required min="0.01" step="0.01"')+field('Основание начисления','note','','text','required maxlength="160"')+end+'</form>':'';
 return adm10Panel('Учет членских взносов',adm10Note('Учебный управленческий учет. Старые даты оплат и сроков не подтверждают суммы. Начисляйте только известные обязательства; отмена сохраняет историю. После выхода можно погасить ранее начисленный долг.')+'<div class="ent101-fields">'+m105Field('Начислено',E(rows.length?fin143Money(total):'—'))+m105Field('Оплачено',E(rows.length?fin143Money(paid):'—'))+m105Field('Остаток',E(rows.length?fin143Money(total-paid):'—'))+m105Field('Просрочено',E(rows.length?fin143Money(due):'—'))+'</div>'+(acl102Allowed('analytics','read')?adm10Btn(fin143URL(),'Финансовая аналитика'):'')+history+(create?'<h3 style="margin:14px 0 8px;font-size:14px">Новое начисление</h3>'+create:''));
}
function fin143Bind(el,p){
 const vals=f=>Object.fromEntries(new FormData(f)),show=(f,err)=>{if(err)f.querySelector('[role=status]').textContent=err;else m105Detail(el,p);};
 const f=el.querySelector('#fin143-charge');if(f)f.onsubmit=ev=>{ev.preventDefault();show(f,fin143AddCharge(p,vals(f)));};
 el.querySelectorAll('[data-fin-pay]').forEach(f=>f.onsubmit=ev=>{ev.preventDefault();const c=fin143Charges(p).find(x=>x.id===f.dataset.finPay);if(c)show(f,fin143AddPayment(p,c,vals(f)));});
 el.querySelectorAll('[data-fin-void]').forEach(b=>b.onclick=()=>{if(!m105Can(p,'edit'))return;const [cid,pid]=b.dataset.finVoid.split('|'),c=fin143Charges(p).find(x=>x.id===cid),x=pid?fin143Payments(c||{}).find(x=>x.id===pid):c;if(!c||!x)return;el.querySelector('#fin143-void-form')?.remove();const host=document.createElement('div');host.id='fin143-void-form';host.style.cssText='padding:14px;margin:12px 0;border:1px solid #dfe6ef;border-radius:8px';host.innerHTML='<strong>'+fin143E(x===c?'Отмена начисления':'Отмена платежа')+' · '+fin143E(fin143Money(x.amount))+'</strong><form class="m105-form" style="margin-top:12px"><label class="m105-wide">Причина отмены<textarea name="reason" required maxlength="500"></textarea></label><div class="m105-wide" style="display:flex;gap:8px;flex-wrap:wrap"><button type="submit" class="adm10-btn">Подтвердить отмену</button><button type="button" class="adm10-btn" data-close>Не отменять</button></div><p class="m105-wide m105-error" role="status"></p></form>';b.closest('table')?.parentElement?.after(host);if(!host.isConnected)b.closest('.adm10-row').after(host);const form=host.querySelector('form');host.querySelector('[data-close]').onclick=()=>host.remove();form.onsubmit=ev=>{ev.preventDefault();const reason=form.elements.reason.value.trim();if(!reason){form.querySelector('[role=status]').textContent='Укажите причину.';return;}show(form,fin143Void(p,c,x,reason));};host.scrollIntoView({block:'nearest'});form.elements.reason.focus();});
}
function fin143Stats(members,p,today=task103Date()){
 if(members===null)return null;
 const charges=members.flatMap(member=>fin143Charges(member).map(c=>({member,c}))),has=charges.length>0;
 const paymentRows=charges.flatMap(x=>fin143Payments(x.c).map(pay=>({...x,pay})));
 const sum=(rows,f)=>rows.reduce((n,x)=>n+f(x),0),live=charges.filter(x=>fin143Alive(x.c,today)),out=live.filter(x=>fin143Balance(x.c,today)>0),late=out.filter(x=>fin143Due(x.c,today));
 const receipts=paymentRows.filter(x=>an141In(x.pay.date,p)),reversals=paymentRows.filter(x=>an141In(x.pay.voidDate,p));
 const issued=charges.filter(x=>an141In(x.c.date,p)),canceled=charges.filter(x=>an141In(x.c.voidDate,p));
 const dueCohort=charges.filter(x=>an141In(x.c.due,p)&&fin143Alive(x.c,p.to)),dueAmount=sum(dueCohort,x=>x.c.amount),duePaid=sum(dueCohort,x=>fin143Paid(x.c,p.to));
 const forecast=days=>sum(out.filter(x=>x.c.due>=today&&x.c.due<=an141Shift(today,days-1)),x=>fin143Balance(x.c,today));
 return {has,charges,live,out,late,receipts,reversals,issued,canceled,dueCohort,covered:new Set(charges.map(x=>x.member.id)).size,total:members.length,receipt:has?sum(receipts,x=>x.pay.amount):null,reversed:has?sum(reversals,x=>x.pay.amount):null,net:has?sum(receipts,x=>x.pay.amount)-sum(reversals,x=>x.pay.amount):null,accrued:has?sum(issued,x=>x.c.amount)-sum(canceled,x=>x.c.amount):null,balance:has?sum(out,x=>fin143Balance(x.c,today)):null,debt:has?sum(late,x=>fin143Balance(x.c,today)):null,rate:dueAmount?Math.round(duePaid/dueAmount*100):null,dueAmount,duePaid,plan:has?[30,90,365].map(forecast):[null,null,null]};
}
function fin143Csv(s,p){
 if(!acl102Allowed('analytics','export')||!s)return;
 const rows=[['С','По','Учет периодов членства','Всего периодов','Начисления нетто, ₽','Поступления, ₽','Отмены платежей, ₽','Поступления нетто, ₽','Остаток сейчас, ₽','Просрочено сейчас, ₽','Собираемость %','План 30 дней, ₽','План 90 дней, ₽','План 365 дней, ₽'],[p.from,p.to,s.covered,s.total,...[s.accrued,s.receipt,s.reversed,s.net,s.balance,s.debt].map(x=>x===null?'':x/100),s.rate??'',...s.plan.map(x=>x===null?'':x/100)]];
 const u=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='opora-dues-'+p.from+'-'+p.to+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function fin143Panel(el,d,p,previous,compare){
 const s=fin143Stats(d.membership,p),old=compare?fin143Stats(d.membership,previous):null,E=fin143E,today=task103Date();if(!s){el.innerHTML=adm10Panel('Финансы членства',adm10Note('Нет доступа к реестру членства.'));return;}
 const tile=(n,v,prev,plain=false)=>'<article class="an141-card"><strong>'+E(n)+'</strong><div class="an141-value">'+E(plain?(v===null?'—':v+'%'):fin143Money(v))+'</div>'+(compare&&prev!==undefined?'<small class="an141-note">Пред. период: '+E(plain?(prev===null?'—':prev+'%'):fin143Money(prev))+'</small>':'')+'</article>';
 const cards=tile('Начисления нетто за период',s.accrued,old?.accrued)+tile('Поступления за период',s.receipt,old?.receipt)+tile('Отмены платежей за период',s.reversed,old?.reversed)+tile('Поступления нетто',s.net,old?.net)+tile('Собираемость к концу периода',s.rate,old?.rate,true)+tile('Остаток сейчас',s.balance)+tile('Просрочено сейчас',s.debt);
 const plan=s.plan.map((v,i)=>tile('Ожидается в ближайшие '+[30,90,365][i]+' дней',v)).join('');
 const table=(rows,mode)=>m105Table(mode==='pay'?['Член','Дата','Сумма','Основание','']:['Член','Период','Срок','Остаток',''],rows.map(x=>{const name=m105Name(x.member.personId),link=adm10Btn(m105URL('members','&id='+encodeURIComponent(x.member.id)),'Карточка');return mode==='pay'?[E(name),E(x.pay.date),E(fin143Money(x.pay.amount)),E(x.pay.ref+(x.pay.voidDate?' · отменен '+x.pay.voidDate:'')),link]:[E(name),E(x.c.from+' — '+x.c.to),E(x.c.due),E(fin143Money(fin143Balance(x.c,today))),link];}));
 // Amount chart with explicit units; negative correction months remain visible in the table.
 const days=Math.round((Date.parse(p.to)-Date.parse(p.from))/86400000)+1,step=Math.max(1,Math.ceil(days/12)),buckets=[];
 for(let j=0;j<days;j+=step){const q={from:an141Shift(p.from,j),to:an141Shift(p.from,Math.min(j+step-1,days-1))},v=fin143Stats(d.membership,q);buckets.push({q,v});}
 const max=Math.max(1,...buckets.map(x=>Math.max(x.v.receipt||0,x.v.reversed||0))),chart=s.has?'<div class="an141-legend"><span><i class="an141-color-0"></i>Поступления</span><span><i class="an141-color-1"></i>Отмены платежей</span></div><div class="an141-chart">'+buckets.map(({q,v})=>'<div class="an141-bucket"><div class="an141-bars">'+[v.receipt,v.reversed].map((n,i)=>'<div class="an141-bar an141-color-'+i+'" style="height:'+(n/max*100)+'%" title="'+E(fin143Money(n))+'"></div>').join('')+'</div><small>'+E(q.from.slice(8)+'.'+q.from.slice(5,7))+'</small></div>').join('')+'</div>'+m105Table(['Интервал','Поступления','Отмены','Нетто'],buckets.map(({q,v})=>[E(q.from+' — '+q.to),E(fin143Money(v.receipt)),E(fin143Money(v.reversed)),E(fin143Money(v.net))])):adm10Note('Нет начислений в денежном реестре.');
 el.innerHTML=adm10Panel('Финансовый учет взносов','<div class="an141-grid">'+cards+'</div>'+adm10Note('Денежный реестр заполнен по '+s.covered+' из '+s.total+' доступных периодов членства. '+(s.has?'Суммы относятся только к внесенным операциям.':'Суммы недоступны, пока не внесены начисления.')+' Собираемость: оплаченная доля начислений со сроком в выбранном периоде, на конец периода. Отмены учитываются датой отмены.'))+adm10Panel('План поступлений','<div class="an141-grid">'+plan+'</div>'+adm10Note('Непогашенные начисления с наступающими сроками. Горизонты накопительные, включают сегодняшний день; просрочка отдельно. Это план по заведенным обязательствам, а не прогноз вероятности оплаты.'))+adm10Panel('Динамика платежей',chart)+adm10Panel('Просроченная задолженность сейчас',table(s.late,'charge'))+adm10Panel('Поступления за период',table(s.receipts,'pay'))+(acl102Allowed('analytics','export')?'<button type="button" class="adm10-btn" id="fin143-export">Экспорт сводки CSV</button>':'');
 const exp=el.querySelector('#fin143-export');if(exp)exp.onclick=()=>fin143Csv(s,p);
}
