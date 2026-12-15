/* 9.5.3 — shared person entity and media presentation. */
const profile953Esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const profile953Find=id=>dir86Data.find(x=>x.id===id);
const profile953Fallback='<svg viewBox="0 0 48 48" fill="none" stroke="#17477d" stroke-width="1.5" aria-hidden="true"><circle cx="24" cy="16" r="8"/><path d="M8 43v-5a16 16 0 0 1 32 0v5"/></svg>';
function profile953Media(person){
 const p=typeof person==='string'?profile953Find(person):person;if(!p)return '';
 const e=profile953Esc;
 return '<div class="person-media" data-person-media="'+e(p.id)+'">'+(p.photo?'<img loading="lazy" decoding="async" alt="'+e(p.name)+'" src="'+e(p.photo)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false">':'')+'<div class="person-media-fallback" '+(p.photo?'hidden':'')+'>'+profile953Fallback+'</div></div>';
}
function profile953Card(person){
 const p=typeof person==='string'?profile953Find(person):person;if(!p)return '';
 const e=profile953Esc,roles=(p.roles||[]).join(' · ');
 const status=p.status==='demo-profile'?'Учебный профиль':p.status==='demo-member'?'Член · учебный пример':p.catalogSeed?'Участник по предоставленному списку':p.communityVerified===true?'Участник сообщества':'Статус членства не подтвержден';
 return '<article class="company dir-card person-card" data-dir-id="'+e(p.id)+'">'+profile953Media(p)+'<div>'+(roles?'<span class="tag">'+e(roles)+'</span>':'')+'<h3>'+e(p.name)+'</h3>'+(p.desc?'<p>'+e(p.desc)+'</p>':'')+'<p class="dir-status">'+e(status)+'</p></div><a class="textlink" href="'+e(p.id)+'.html">Профиль →</a></article>';
}
function profile953Setup(){
 const st=document.createElement('style');st.textContent='.person-media{width:100%;aspect-ratio:4/3;min-width:0;display:grid;place-items:center;overflow:hidden;border-radius:16px;background:#f2f6fb;box-sizing:border-box;padding:10px;flex-shrink:0}.person-media img{width:100%;height:100%;min-height:0;max-height:100%;object-fit:contain;object-position:center center;display:block;border-radius:10px}.person-media [hidden]{display:none!important}.person-media-fallback{display:grid;place-items:center;width:100%;height:100%}.person-media-fallback svg{width:54px;height:54px}.dir-profile-top>.person-media{max-width:220px}.home95-profile>.person-media{aspect-ratio:3/4}.home95-profile>.person-media img{aspect-ratio:auto;padding:0;object-fit:contain;border-radius:10px}.page-team .leadership-grid.person-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.person-card>div:not(.person-media){width:100%;min-width:0}.person-card .textlink{margin-top:auto}@media(max-width:900px){.page-team .leadership-grid.person-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:620px){.page-team .leadership-grid.person-grid{grid-template-columns:minmax(0,1fr)}}';document.head.append(st);
 // All legacy person cards refer to their canonical directory entity.
 for(const [key,page] of Object.entries(pages)){
  if(!page.main||!/(data-dir-id="person-|data-mentor="person-|dir-profile-top|leadership-grid)/.test(page.main))continue;
  const d=new DOMParser().parseFromString(page.main,'text/html');
  let changed=false;
  for(const node of d.querySelectorAll('article[data-dir-id]')){
   const p=profile953Find(node.dataset.dirId);if(!p||p.type!=='people')continue;
   node.outerHTML=profile953Card(p);changed=true;
  }
  for(const node of d.querySelectorAll('article[data-mentor]')){
   const p=profile953Find(node.dataset.mentor);if(!p||p.type!=='people')continue;
   if(node.firstElementChild)node.firstElementChild.outerHTML=profile953Media(p);
   const name=node.querySelector('h3');if(name)name.textContent=p.name;
   changed=true;
  }
  const p=profile953Find(key);
  if(p?.type==='people'){
   const top=d.querySelector('.dir-profile-top');if(top?.firstElementChild){top.firstElementChild.outerHTML=profile953Media(p);changed=true}
  }
  const leadership=d.querySelector('.leadership-grid');
  if(leadership&&key==='team'){
   leadership.classList.add('dir-grid','person-grid');leadership.innerHTML=dir86Data.filter(p=>p.type==='people'&&p.leadership===true).map(profile953Card).join('');changed=true;
  }
  if(changed)page.main=d.body.innerHTML;
 }
}
