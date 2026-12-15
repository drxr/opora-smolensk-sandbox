/* 10.13.4 — structured public content and SEO, session only. */
const s116E=home95E,s116Copy=x=>JSON.parse(JSON.stringify(x));
const s116Pages={index:'Главная',about:'О сообществе',community:'Бизнес-сообщество',opportunities:'Поддержка бизнеса',support:'Защита бизнеса',mentoring:'Наставничество',committees:'Комитеты',events:'Мероприятия',stories:'Бизнес-медиа',membership:'Членство',people:'Люди и компании',team:'Руководство',documents:'Документы',contacts:'Контакты'};
let s116Default,s116Live,s116Draft,s116History=[],s116Preview=false;
const s116URL=(tab='content')=>adm10Link('site','&tab='+tab);
const s116IntroSelector=k=>k==='about'?'.about-fast > p':'.pagehead .intro';
const s116CanEdit=()=>site113Can('edit');
const s116CanPublish=()=>site113Can('edit')&&site113Can('publish');
const s116Equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function site116Setup(){
 const intro={},seo={};for(const k of Object.keys(s116Pages)){if(!pages[k])continue;const d=new DOMParser().parseFromString(pages[k].main,'text/html');if(k!=='index'){const n=d.querySelector(s116IntroSelector(k));if(n&&n.textContent.trim())intro[k]=n.textContent;}seo[k]={title:pages[k].title||s116Pages[k],description:'',imageId:''};}
 const d=new DOMParser().parseFromString(pages.membership.main,'text/html');
 const terms=[...d.querySelectorAll('.reading h3')].find(x=>x.textContent.trim()==='Кто может вступить')?.nextElementSibling?.textContent||'';
 s116Default={intro,seo,contact:{...s116Copy(org94Contact),social:[]},membership:{...s116Copy(mem93Settings),terms,source:'',effective:''},organization:{federation:'Смоленское региональное отделение входит в общероссийскую общественную организацию малого и среднего предпринимательства «ОПОРА РОССИИ».',priorities:'Защита интересов бизнеса, развитие деловых связей, обмен опытом и участие предпринимателей в обсуждении вопросов отраслей.'}};
 s116Live=s116Copy(s116Default);s116Draft=s116Copy(s116Default);
}
function site116Before(key,path){
 s116Preview=key!=='admin'&&new URLSearchParams(path.split('?')[1]||'').get('content-preview')==='1'&&s116CanEdit();
 const state=s116Preview?s116Draft:s116Live;
 Object.assign(org94Contact,s116Copy(state.contact));Object.assign(mem93Settings,s116Copy(state.membership));
}
function s116Text(root,selector,value){const n=root.querySelector(selector);if(n)n.textContent=value;}
function s116ContactDOM(state){
 const old=s116Default.contact,c=state.contact;
 const phone='tel:'+c.phone.replace(/[^\d+]/g,''),oldPhone=old.phone.replace(/[^\d+]/g,'');
 for(const a of document.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]')){
 const h=a.getAttribute('href');if(h==='tel:'+oldPhone||h==='tel:'+oldPhone.replace(/^\+/,''))a.setAttribute('href',phone);
 if(h==='mailto:'+old.email)a.setAttribute('href','mailto:'+c.email);
 }
 const roots=[document.querySelector('#head-slot'),document.querySelector('main'),document.querySelector('footer'),document.querySelector('#bottom-slot')].filter(Boolean);
 for(const root of roots){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement?.closest('script,style,textarea,input'))continue;const v=n.nodeValue;n.nodeValue=v.split(old.phone).join(c.phone).split(old.email).join(c.email).split(old.address).join(c.address);}}
 // Footer is not remounted by SPA navigation, so update its canonical contact explicitly.
 const foot=document.querySelector('footer a[href^="mailto:"]');if(foot){foot.href='mailto:'+c.email;foot.textContent=c.email;}
}
function site116After(key){
 const state=s116Preview?s116Draft:s116Live;if(key==='admin'){const foot=document.querySelector('footer a[href^="mailto:"]');if(foot){foot.href='mailto:'+s116Live.contact.email;foot.textContent=s116Live.contact.email;}s116Meta(null);return;}
 const main=document.querySelector('main'),c=state.contact,m=state.membership;
 if(state.intro[key]!==undefined&&state.intro[key]!==s116Default.intro[key])s116Text(main,s116IntroSelector(key),state.intro[key]);
 s116ContactDOM(state);
 if(key==='contacts'){
 for(const card of main.querySelectorAll('article.company')){const tag=card.querySelector('.tag')?.textContent.trim();if(tag==='Адрес'&&c.address!==s116Default.contact.address){s116Text(card,'h3',c.address);s116Text(card,'p',c.hours||'Режим работы уточняйте в отделении.');}}
 const map=main.querySelector('a[href^="https://yandex.ru/maps/?text="]');if(map){map.href='https://yandex.ru/maps/?text='+encodeURIComponent(c.address);const reading=map.closest('.reading');if(reading){if(c.hours){const p=[...reading.querySelectorAll('p')].find(x=>x.textContent.includes('Режим работы'));if(p)p.textContent=c.hours;}if(c.social.length){const div=document.createElement('div');div.className='action-row';for(const item of c.social){const a=document.createElement('a');a.className='btn ghost';a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=item.name+' ↗';div.append(a);}reading.append(div);}}}
 }
 if(key==='membership'){
 for(const price of main.querySelectorAll('.membership-price')){s116Text(price,'strong',mem93Fee());s116Text(price,'span','Членский взнос за '+m.period);const n=price.nextElementSibling;if(n?.tagName==='P'){if(m.verified)n.textContent='Подтверждено отделением'+(m.effective?' · действует с '+m.effective:'')+'.';else if(m.fee!==s116Default.membership.fee||m.period!==s116Default.membership.period)n.textContent='Размер взноса требует подтверждения отделением.';}}
 const term=[...main.querySelectorAll('.reading h3')].find(x=>x.textContent.trim()==='Кто может вступить')?.nextElementSibling;if(term&&m.terms)term.textContent=m.terms;
 }
 if(key==='about'){const sec=[...main.querySelectorAll('section')].find(x=>x.querySelector('h2')?.textContent.trim()==='Часть большой организации');if(sec){const p=sec.querySelectorAll('.reading p');if(p[0])p[0].textContent=state.organization.federation;if(p[1])p[1].textContent=state.organization.priorities;}}
 s116Meta(state.seo[key]||null);
 if(s116Preview){const notice=document.createElement('div');notice.className='wrap';notice.innerHTML='<div class="info-panel"><strong>Предпросмотр черновика содержимого / SEO</strong><a class="btn ghost" href="'+s116URL()+'">Вернуться к редактированию →</a></div>';main.prepend(notice);}
}
function s116Meta(v){
 const keys=[['name','description'],['property','og:title'],['property','og:description'],['property','og:image']];
 for(const [a,n] of keys)document.head.querySelectorAll('meta['+a+'="'+n+'"][data-s116]').forEach(x=>x.remove());
 if(!v)return;const set=(a,n,value)=>{if(!value)return;const x=document.createElement('meta');x.setAttribute(a,n);x.content=value;x.dataset.s116='1';document.head.append(x);};
 if(v.title)document.title=v.title;set('name','description',v.description);set('property','og:title',v.title);set('property','og:description',v.description);
 const image=e110Asset(v.imageId);if(image&&site114Public(image)&&/^https:\/\//.test(image.url))set('property','og:image',image.url);
 // No change to robots, canonical routing or sandbox URLs.
}
function s116Validate(x){
 const c=x.contact,m=x.membership;
 if(!c.address.trim()||!/^\+?[\d ()-]{7,25}$/.test(c.phone)||c.phone.replace(/\D/g,'').length<7||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email))return 'Проверьте адрес, телефон и email.';
 if(c.social.some(s=>!s.name.trim()||!news92URL(s.url)))return 'Для соцсетей используйте название и ссылку HTTPS.';
 if(!Number.isInteger(m.fee)||m.fee<0||m.fee>10000000||!['год','месяц','квартал'].includes(m.period))return 'Проверьте размер и период взноса.';
 if(m.verified&&(!m.source.trim()||!m.effective||!s115Date(m.effective)||m.effective>s115Today()))return 'Подтвержденный взнос требует источника и даты вступления в силу не позднее сегодняшней.';
 if(Object.values(x.intro).some(v=>!v.trim()||v.length>800))return 'Вводный текст должен содержать от 1 до 800 символов.';
 if(Object.values(x.seo).some(v=>!v.title.trim()||v.title.length>150||v.description.length>300))return 'Проверьте SEO-заголовок и описание.';
 return '';
}
function site116Init(el,tab){
 if(!site113Can()){el.innerHTML=adm10Panel('Управление содержимым',adm10Note('Нет доступа.'));return;}
 const E=s116E,edit=s116CanEdit(),dis=edit?'':' disabled';let page=tab==='seo'?'index':'about',notice='';
 if(!document.getElementById('s116-css')){const st=document.createElement('style');st.id='s116-css';st.textContent='.s116-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.s116-form label{display:grid;gap:6px;min-width:0;font-size:14px;font-weight:650}.s116-form input,.s116-form select,.s116-form textarea{width:100%;min-width:0;box-sizing:border-box;font:inherit;font-weight:400;border:1px solid #dfe6ef;border-radius:8px;padding:9px;color:#192b42;background:white}.s116-wide{grid-column:1/-1}.s116-check{display:flex!important;align-items:center;gap:8px}.s116-check input{width:auto}.s116-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0 16px}.s116-note{font-size:13px;color:#63748b;overflow-wrap:anywhere}.s116-snippet{border:1px solid #dfe6ef;border-radius:10px;padding:14px;display:grid;gap:6px}.s116-snippet strong{color:#17477d;font-size:18px;overflow-wrap:anywhere}.s116-snippet p{margin:0;overflow-wrap:anywhere}@media(max-width:720px){.s116-form{grid-template-columns:1fr}}';document.head.append(st);}
 const button=(n,attr='',disabled=false)=>'<button type="button" class="adm10-btn" '+attr+(disabled?' disabled':'')+'>'+E(n)+'</button>';
 const field=(n,k,v,type='text',extra='')=>'<label>'+E(n)+'<input data-field="'+k+'" type="'+type+'" value="'+E(v??'')+'" '+extra+dis+'></label>';
 const area=(n,k,v,max=800)=>'<label class="s116-wide">'+E(n)+'<textarea data-field="'+k+'" rows="3" maxlength="'+max+'"'+dis+'>'+E(v||'')+'</textarea></label>';
 const choose=(n,k,opts,v)=>'<label>'+E(n)+'<select data-field="'+k+'"'+dis+'>'+opts.map(([id,label])=>'<option value="'+E(id)+'" '+(id===v?'selected':'')+'>'+E(label)+'</option>').join('')+'</select></label>';
 const pageSelect=keys=>'<label>Страница<select id="s116-page">'+keys.map(k=>'<option value="'+k+'" '+(page===k?'selected':'')+'>'+E(s116Pages[k])+'</option>').join('')+'</select></label>';
 function render(){
 const d=s116Draft,c=d.contact,m=d.membership,dirty=!s116Equal(d,s116Live);
 const actions='<div class="s116-tools">'+button('Предпросмотр','data-action="preview"',!edit)+button('Опубликовать','data-action="publish"',!s116CanPublish()||!dirty)+button('Отменить правки','data-action="discard"',!edit||!dirty)+'</div>';
 el.innerHTML=site114Nav()+'<p class="s116-note" role="status">'+E(notice||(dirty?'Есть неопубликованные изменения.':'Черновик совпадает с опубликованной версией.'))+'</p>'+actions;
 let body='';
 if(tab==='seo'){const v=d.seo[page];site114Sync();const imgs=e110Media.filter(a=>site114Public(a)&&/^https:\/\//.test(a.url));body=adm10Panel('SEO страниц','<div class="s116-form">'+pageSelect(Object.keys(d.seo))+field('Title','seo.title',v.title,'text','maxlength="150"')+area('Description','seo.description',v.description,300)+choose('Обложка для соцсетей','seo.imageId',[['','Не задана'],...imgs.map(a=>[a.id,a.name])],v.imageId)+'</div><p class="s116-note">Адреса страниц и noindex песочницы не меняются. Для индексации и социальных превью нужен серверный HTML.</p><div class="s116-snippet"><small>'+E(page==='index'?'Главная':page+'.html')+'</small><strong id="s116-title">'+E(v.title)+'</strong><p id="s116-desc">'+E(v.description||'Описание не задано')+'</p></div>');}
 else {if(!Object.hasOwn(d.intro,page))page=Object.keys(d.intro)[0];body=adm10Panel('Тексты разделов','<div class="s116-form">'+pageSelect(Object.keys(d.intro))+area('Вводный текст','intro',d.intro[page])+'</div>'+adm10Note('Заголовки, слоган, меню, карточки и структура сохраняются. Главная настраивается отдельно.'))+adm10Panel('Контакты и социальные сети','<div class="s116-form">'+field('Адрес','contact.address',c.address,'text','maxlength="250"')+field('Телефон','contact.phone',c.phone,'tel')+field('Email','contact.email',c.email,'email')+field('Режим работы','contact.hours',c.hours,'text','maxlength="200"')+area('Социальные сети — название | HTTPS-ссылка (по одной на строку)','social',c.social.map(s=>s.name+' | '+s.url).join('\n'),2000)+'</div>')+adm10Panel('Условия членства','<div class="s116-form">'+field('Размер взноса, ₽','membership.fee',m.fee,'number','min="0" max="10000000" step="1"')+choose('Период','membership.period',['год','месяц','квартал'].map(x=>[x,x]),m.period)+field('Действует с','membership.effective',m.effective,'date')+field('Источник подтверждения','membership.source',m.source,'text','maxlength="250"')+'<label class="s116-wide s116-check"><input type="checkbox" data-field="membership.verified" '+(m.verified?'checked':'')+dis+'> Размер взноса подтвержден администрацией</label>'+area('Кто может вступить','membership.terms',m.terms,1600)+'</div>'+adm10Note('Настройки не меняют начисленные взносы, историю оплат и действующие обязательства членов.'))+adm10Panel('Информация об организации','<div class="s116-form">'+area('Федеральная организация','organization.federation',d.organization.federation)+area('Приоритеты','organization.priorities',d.organization.priorities)+'</div>');}
 el.insertAdjacentHTML('beforeend',body+actions+adm10Panel('История публикаций',s116History.map((h,i)=>'<div class="adm10-row"><div><strong>'+E(new Date(h.at).toLocaleString('ru-RU'))+'</strong><small>'+E(h.actor)+'</small></div>'+button('Восстановить в черновик','data-version="'+i+'"',!edit)+'</div>').join('')||adm10Note('В текущем сеансе публикаций нет.')));
 el.querySelector('#s116-page').onchange=ev=>{page=ev.target.value;render();};
 }
 function changed(){const dirty=!s116Equal(s116Draft,s116Live);el.querySelectorAll('[data-action="publish"]').forEach(b=>b.disabled=!s116CanPublish()||!dirty);el.querySelectorAll('[data-action="discard"]').forEach(b=>b.disabled=!edit||!dirty);el.querySelector('[role=status]').textContent=dirty?'Есть неопубликованные изменения.':'Черновик совпадает с опубликованной версией.';}
 function save(t){if(!s116CanEdit())return;const k=t.dataset.field;if(!k)return;let v=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?null:Number(t.value)):t.value;
 if(k==='intro')s116Draft.intro[page]=v;
 else if(k==='social')s116Draft.contact.social=v.split('\n').filter(x=>x.trim()).map(x=>{const pos=x.indexOf('|');return {name:pos<0?x.trim():x.slice(0,pos).trim(),url:pos<0?'':x.slice(pos+1).trim()};});
 else {const [group,prop]=k.split('.');if(group==='seo')s116Draft.seo[page][prop]=v;else s116Draft[group][prop]=v;if(group==='membership'&&['fee','period','source','effective'].includes(prop)){s116Draft.membership.verified=false;const check=el.querySelector('[data-field="membership.verified"]');if(check)check.checked=false;}}
 if(tab==='seo'){el.querySelector('#s116-title').textContent=s116Draft.seo[page].title;el.querySelector('#s116-desc').textContent=s116Draft.seo[page].description||'Описание не задано';}changed();}
 el.oninput=ev=>{if(ev.target.matches('[data-field]')&&ev.target.tagName!=='SELECT'&&ev.target.type!=='checkbox')save(ev.target);};
 el.onchange=ev=>{if(ev.target.matches('[data-field]'))save(ev.target);};
 el.onclick=ev=>{const b=ev.target.closest('button');if(!b||!s116CanEdit())return;const action=b.dataset.action;if(b.dataset.version!==undefined){const h=s116History[+b.dataset.version];if(h){s116Draft=s116Copy(h.data);notice='Версия восстановлена в черновик.';render();}return;}
 if(action==='discard'){s116Draft=s116Copy(s116Live);notice='Правки отменены.';render();return;}
 if(action==='preview'||action==='publish'){const error=s116Validate(s116Draft);if(error){el.querySelector('[role=status]').textContent=error;return;}if(action==='preview'){go(page+'.html?content-preview=1');return;}if(!s116CanPublish())return;if(!confirm('Опубликовать изменения содержимого и SEO в учебной песочнице?'))return;s116History.unshift({at:new Date().toISOString(),actor:acl102User()?.name||'Учебный пользователь',data:s116Copy(s116Live)});s116Live=s116Copy(s116Draft);acl102Log('Управление сайтом','Опубликованы тексты и SEO');notice='Опубликовано в текущем сеансе.';render();}
 };
 render();
}
