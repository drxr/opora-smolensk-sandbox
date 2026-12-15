/* 10.16.0 — non-destructive image framing, session-only. */
const photo160Formats={'1:1':1,'3:4':3/4,'16:9':16/9,'4:3':4/3,'original':0};
const photo160Prepared=new WeakMap(),photo160Inputs=new WeakMap(),photo160Profiles=new WeakMap();
const photo160Types=['image/jpeg','image/png','image/webp','image/gif'];
const photo160Clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const photo160Default=(format='1:1',mode='crop')=>({format:photo160Formats[format]!==undefined?format:'1:1',mode,zoom:1,x:0,y:0,turn:0,brightness:100,contrast:100});
const photo160Ratio=(w,h,s)=>photo160Formats[s.format]||((s.turn%2)?h/w:w/h);
function photo160Geometry(w,h,s,fw,fh){
 const iw=s.turn%2?h:w,ih=s.turn%2?w:h,base=s.mode==='fit'?Math.min(fw/iw,fh/ih):Math.max(fw/iw,fh/ih),scale=base*s.zoom;
 const dx=Math.max(0,(iw*scale-fw)/2),dy=Math.max(0,(ih*scale-fh)/2);
 return {scale,dx,dy,x:photo160Clamp(s.x,-1,1)*dx,y:photo160Clamp(s.y,-1,1)*dy,iw,ih};
}
function photo160Dimensions(w,h,s,max=1600){
 const ar=photo160Ratio(w,h,s),iw=s.turn%2?h:w,ih=s.turn%2?w:h;
 // Avoid enlarging source pixels on a crop; for fit the longest side remains bounded.
 const long=s.mode==='crop'?Math.min(max,Math.max(1,Math.min(iw/ar,ih)*Math.max(1,ar)/s.zoom)):Math.min(max,Math.max(iw,ih));
 return ar>=1?[Math.max(1,Math.round(long)),Math.max(1,Math.round(long/ar))]:[Math.max(1,Math.round(long*ar)),Math.max(1,Math.round(long))];
}
function photo160Draw(ctx,img,s,x,y,w,h,background=false){
 const g=photo160Geometry(img.naturalWidth,img.naturalHeight,s,w,h);
 ctx.save();if(background){ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);}
 ctx.translate(x+w/2+g.x,y+h/2+g.y);ctx.rotate(s.turn*Math.PI/2);ctx.scale(g.scale,g.scale);
 ctx.filter='brightness('+s.brightness+'%) contrast('+s.contrast+'%)';ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);ctx.restore();return g;
}
function photo160Load(url){return new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>no(Error('Не удалось открыть изображение.'));img.src=url;});}
async function photo160ReadSource(source){
 if(source instanceof Blob){if(!photo160Types.includes(source.type)||!source.size||source.size>12*1024*1024)throw Error('JPEG, PNG, WebP или GIF до 12 МБ.');return source;}
 if(typeof source!=='string'||! /^(https:|blob:|data:image\/)/i.test(source))throw Error('Выберите файл или HTTPS-адрес.');
 let r;try{r=await fetch(source,{credentials:'omit',referrerPolicy:'no-referrer'});}catch{throw Error('Источник не разрешает редактирование. Скачайте фото и загрузите файл с компьютера.');}
 if(!r.ok)throw Error('Не удалось загрузить фото. Выберите локальный файл.');
 const blob=await r.blob();if(!photo160Types.includes(blob.type)||!blob.size||blob.size>12*1024*1024)throw Error('Нужен JPEG, PNG, WebP или GIF до 12 МБ.');
 return blob;
}
let photo160Dialog=null;
function photo160CSS(){
 if(document.getElementById('photo160-css'))return;
 const st=document.createElement('style');st.id='photo160-css';st.textContent=
 '.ph160-dialog{border:1px solid #dfe6ef;border-radius:16px;padding:0;width:min(940px,calc(100% - 24px));max-height:92dvh;overflow:auto;background:#fff;color:#192b42;box-shadow:0 20px 70px #172b4540;font-family:Manrope,system-ui,sans-serif}.ph160-dialog::backdrop{background:#15263e88}.ph160-head,.ph160-foot{padding:14px 20px;border-bottom:1px solid #dfe6ef;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ph160-foot{border-top:1px solid #dfe6ef;border-bottom:0}.ph160-head h2{margin:0;font-size:19px;letter-spacing:0}.ph160-head small,.ph160-note{font-size:12px;color:#62738a}.ph160-body{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(210px,1fr);gap:18px;padding:18px 20px}.ph160-stage{width:100%;height:auto;aspect-ratio:4/3;background:#263444;border-radius:10px;display:block;touch-action:none;cursor:grab}.ph160-stage:active{cursor:grabbing}.ph160-preview{max-width:100%;max-height:150px;object-fit:contain;display:block;background:repeating-conic-gradient(#edf1f5 0% 25%,#fff 0% 50%) 0 0/16px 16px;border:1px solid #dfe6ef;border-radius:6px;margin:6px 0}.ph160-controls{display:grid;gap:12px;min-width:0}.ph160-controls label{font-size:13px;font-weight:650;display:grid;gap:5px}.ph160-controls select{width:100%;min-width:0;border:1px solid #dfe6ef;border-radius:8px;padding:8px;background:#fff;color:#192b42}.ph160-controls input[type=range]{width:100%;accent-color:#17477d;margin:0}.ph160-actions{display:flex;flex-wrap:wrap;gap:6px}.ph160-btn{font:650 13px Manrope,system-ui,sans-serif;border:1px solid #cbd8e6;border-radius:8px;padding:8px 11px;background:white;color:#17477d;cursor:pointer}.ph160-primary{background:#17477d;color:white;border-color:#17477d}.ph160-btn:disabled{opacity:.5;cursor:not-allowed}.ph160-status{min-height:1em;font-size:12px;color:#62738a;overflow-wrap:anywhere}.ph160-inline{display:grid;gap:8px;padding:12px;border:1px solid #dfe6ef;border-radius:8px}.ph160-inline img{max-width:180px;max-height:130px;object-fit:contain}.ph160-inline input[type=file]{max-width:100%}.ph160-preview-title{font-size:12px;font-weight:700;margin:10px 0 2px}.ph160-panel{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ph160-panel .ph160-status{width:100%}@media(max-width:680px){.ph160-body{grid-template-columns:1fr;padding:12px}.ph160-head,.ph160-foot{padding:12px}.ph160-dialog{max-height:94dvh}.ph160-preview{max-height:110px}.ph160-controls{gap:9px}}';document.head.append(st);
}
async function photo160Edit(source,opts={}){
 if(photo160Dialog)throw Error('Сначала завершите редактирование текущего фото.');
 photo160CSS();const blob=await photo160ReadSource(source),url=URL.createObjectURL(blob);
 let img;try{img=await photo160Load(url);}catch(e){URL.revokeObjectURL(url);throw e;}
 if(photo160Dialog){URL.revokeObjectURL(url);throw Error('Фоторедактор уже открыт.');}
 if(img.naturalWidth*img.naturalHeight>80000000){URL.revokeObjectURL(url);throw Error('Слишком большое разрешение (максимум 80 мегапикселей).');}
 const d=document.createElement('dialog');d.className='ph160-dialog';d.setAttribute('aria-labelledby','ph160-title');
 const state={...photo160Default(opts.format||'1:1',opts.mode||'crop'),...(opts.settings||{})};
 if(!Object.hasOwn(photo160Formats,state.format))state.format='1:1';
 const name=opts.name||source.name||'Изображение';
 d.innerHTML='<div class="ph160-head"><div><h2 id="ph160-title">Редактирование фото</h2><small id="ph160-name"></small></div><button type="button" class="ph160-btn" data-p160="cancel" aria-label="Закрыть">Закрыть</button></div><div class="ph160-body"><div><canvas class="ph160-stage" id="ph160-stage" width="720" height="540" tabindex="0" aria-label="Область кадрирования, перемещайте фото мышью или стрелками"></canvas><p class="ph160-note">Перемещайте фото внутри рамки. Колесо мыши или ползунок — масштаб. На телефоне доступны касание и ползунки.</p><div class="ph160-preview-title">Как будет выглядеть на сайте</div><canvas class="ph160-preview" id="ph160-preview"></canvas><p class="ph160-status" id="ph160-size"></p></div><div class="ph160-controls"><label>Формат<select id="ph160-format"><option value="1:1">1:1 · квадрат</option><option value="3:4">3:4 · портрет / мобильная версия</option><option value="16:9">16:9 · баннер / широкая обложка</option><option value="4:3">4:3 · галерея</option><option value="original">Пропорции оригинала</option></select></label><label>Размещение<select id="ph160-mode"><option value="crop">Заполнить рамку</option><option value="fit">Вписать целиком (логотип)</option></select></label><label>Масштаб <span id="ph160-zoom-label"></span><input id="ph160-zoom" type="range" min="1" max="4" step="0.01"></label><label>По горизонтали<input id="ph160-x" type="range" min="-1" max="1" step="0.01"></label><label>По вертикали<input id="ph160-y" type="range" min="-1" max="1" step="0.01"></label><div class="ph160-actions"><button type="button" class="ph160-btn" data-p160="left">↶ 90°</button><button type="button" class="ph160-btn" data-p160="right">↷ 90°</button><button type="button" class="ph160-btn" data-p160="face">Автоцентр</button><button type="button" class="ph160-btn" data-p160="reset">Сброс</button></div><label>Яркость <span id="ph160-brightness-label"></span><input id="ph160-brightness" type="range" min="60" max="140" step="1"></label><label>Контраст <span id="ph160-contrast-label"></span><input id="ph160-contrast" type="range" min="60" max="140" step="1"></label><p class="ph160-note">Оригинал сохраняется. Кадр — отдельная версия. GIF при кадрировании станет статичным.</p><p class="ph160-status" id="ph160-status" role="status"></p></div></div><div class="ph160-foot"><button type="button" class="ph160-btn" data-p160="cancel">Отмена</button><div class="ph160-actions"><button type="button" class="ph160-btn" data-p160="original">Без обработки</button><button type="button" class="ph160-btn ph160-primary" data-p160="save">Сохранить кадр</button></div></div>';
 d.querySelector('#ph160-name').textContent=name+' · '+img.naturalWidth+' × '+img.naturalHeight;
 document.body.append(d);photo160Dialog=d;
 const q=s=>d.querySelector(s),stage=q('#ph160-stage'),preview=q('#ph160-preview'),ctx=stage.getContext('2d');let frame,geometry,drag=null,done=false,busy=false;
 const sync=()=>{for(const k of ['format','mode','zoom','x','y','brightness','contrast'])q('#ph160-'+k).value=state[k];q('#ph160-zoom-label').textContent=Math.round(state.zoom*100)+'%';q('#ph160-brightness-label').textContent=state.brightness+'%';q('#ph160-contrast-label').textContent=state.contrast+'%';};
 function render(){
  const ar=photo160Ratio(img.naturalWidth,img.naturalHeight,state),fw=Math.min(stage.width-72,(stage.height-72)*ar),fh=fw/ar;frame={x:(stage.width-fw)/2,y:(stage.height-fh)/2,w:fw,h:fh};
  ctx.clearRect(0,0,stage.width,stage.height);ctx.fillStyle='#263444';ctx.fillRect(0,0,stage.width,stage.height);
  geometry=photo160Draw(ctx,img,state,frame.x,frame.y,fw,fh);
  ctx.fillStyle='rgba(10,18,30,.66)';ctx.fillRect(0,0,stage.width,frame.y);ctx.fillRect(0,frame.y+fh,stage.width,stage.height-frame.y-fh);ctx.fillRect(0,frame.y,frame.x,fh);ctx.fillRect(frame.x+fw,frame.y,stage.width-frame.x-fw,fh);
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(frame.x,frame.y,fw,fh);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(frame.x+fw*i/3,frame.y);ctx.lineTo(frame.x+fw*i/3,frame.y+fh);ctx.moveTo(frame.x,frame.y+fh*i/3);ctx.lineTo(frame.x+fw,frame.y+fh*i/3);ctx.stroke();}
  const [pw,ph]=photo160Dimensions(img.naturalWidth,img.naturalHeight,state,260);preview.width=pw;preview.height=ph;photo160Draw(preview.getContext('2d'),img,state,0,0,pw,ph,state.mode==='crop');
  const [ow,oh]=photo160Dimensions(img.naturalWidth,img.naturalHeight,state);q('#ph160-size').textContent='Размер кадра: '+ow+' × '+oh+' px';sync();
 }
 const move=(dx,dy)=>{state.x=geometry.dx?photo160Clamp(state.x+dx/geometry.dx,-1,1):0;state.y=geometry.dy?photo160Clamp(state.y+dy/geometry.dy,-1,1):0;render();};
 stage.addEventListener('pointerdown',ev=>{if(drag)return;drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY};stage.setPointerCapture(ev.pointerId);});
 stage.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;const rect=stage.getBoundingClientRect();move((ev.clientX-drag.x)*stage.width/rect.width,(ev.clientY-drag.y)*stage.height/rect.height);drag.x=ev.clientX;drag.y=ev.clientY;});
 const end=ev=>{if(drag?.id===ev.pointerId)drag=null;};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
 stage.addEventListener('wheel',ev=>{ev.preventDefault();state.zoom=photo160Clamp(state.zoom+(ev.deltaY<0?.08:-.08),1,4);render();},{passive:false});
 stage.addEventListener('keydown',ev=>{const deltas={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};if(deltas[ev.key]){ev.preventDefault();move(...deltas[ev.key]);}});
 for(const k of ['format','mode','zoom','x','y','brightness','contrast'])q('#ph160-'+k).addEventListener('input',ev=>{state[k]=['format','mode'].includes(k)?ev.target.value:Number(ev.target.value);if(k==='mode'||k==='format'){state.x=state.y=0;}render();});
 const result=await new Promise(resolve=>{
  function finish(r){if(done)return;done=true;d.close();d.remove();photo160Dialog=null;URL.revokeObjectURL(url);resolve(r);}
  d.addEventListener('cancel',ev=>{ev.preventDefault();if(!busy)finish(null);});
  d.addEventListener('click',async ev=>{const b=ev.target.closest('[data-p160]');if(!b||busy)return;const a=b.dataset.p160;
   if(a==='cancel'){finish(null);return;}if(a==='original'){finish({file:blob,original:true});return;}
   if(a==='left'||a==='right'){state.turn=(state.turn+(a==='left'?3:1))%4;state.x=state.y=0;render();return;}
   if(a==='reset'){Object.assign(state,photo160Default(state.format,opts.mode||'crop'));q('#ph160-status').textContent='';render();return;}
   if(a==='face'){state.x=state.y=0;render();q('#ph160-status').textContent='Кадр по центру.';
    if('FaceDetector' in window){try{busy=true;const faces=await new FaceDetector({fastMode:true,maxDetectedFaces:1}).detect(img);if(faces.length){const b=faces[0].boundingBox,cx=b.x+b.width/2-img.naturalWidth/2,cy=b.y+b.height/2-img.naturalHeight/2,t=state.turn*Math.PI/2;state.x=geometry.dx?photo160Clamp(-(cx*Math.cos(t)-cy*Math.sin(t))*geometry.scale/geometry.dx,-1,1):0;state.y=geometry.dy?photo160Clamp(-(cx*Math.sin(t)+cy*Math.cos(t))*geometry.scale/geometry.dy,-1,1):0;q('#ph160-status').textContent='Лицо найдено, кадр скорректирован.';render();}else q('#ph160-status').textContent='Лицо не найдено, кадр по центру.';}catch{q('#ph160-status').textContent='Распознавание недоступно, кадр по центру.';}finally{busy=false;}}
    else q('#ph160-status').textContent='Распознавание лиц не поддерживается браузером, кадр по центру.';return;}
   if(a==='save'){busy=true;b.disabled=true;try{const [w,h]=photo160Dimensions(img.naturalWidth,img.naturalHeight,state),c=document.createElement('canvas');c.width=w;c.height=h;const mime=state.mode==='fit'||blob.type==='image/png'?'image/png':'image/jpeg';photo160Draw(c.getContext('2d'),img,state,0,0,w,h,mime==='image/jpeg');const out=await new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(Error('Не удалось сформировать кадр.')),mime,.91));if(out.size>12*1024*1024)throw Error('Кадр превышает 12 МБ.');const suffix=state.format==='original'?'orig':state.format.replace(':','x');const file=new File([out],name.replace(/\.[^.]+$/,'')+'-'+suffix+(mime==='image/png'?'.png':'.jpg'),{type:mime});finish({file,source:blob,settings:{...state},width:w,height:h});}catch(err){q('#ph160-status').textContent=err.message;b.disabled=false;busy=false;}}
  });
  render();d.showModal();q('#ph160-format').focus();
 });
 return result;
}
const photo160Hash=async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
const photo160Size=()=>e110Media.reduce((n,a)=>n+(a.size||0),0);
const photo160CanRead=a=>site114Admin()||a.actor===acl102Current||site114Public(a);
function photo160NextId(){let n=e110Media.length+1;while(e110Asset('photo-'+n))n++;return 'photo-'+n;}
async function photo160Register(file,can,kind='image'){
 const meta=photo160Prepared.get(file),actor=acl102Current,allowed=()=>acl102Current===actor&&can();
 if(!allowed())throw Error('Нет разрешения.');
 const input=await photo160ReadSource(file),hash=await photo160Hash(input);
 let source=meta?.sourceId?e110Asset(meta.sourceId):null,sourceData=null;
 if(meta?.sourceId&&(!source||!photo160CanRead(source)))throw Error('Оригинал недоступен.');
 if(meta&&!source){
  const original=await photo160ReadSource(meta.source),sourceHash=await photo160Hash(original);
  source=e110Media.find(a=>!a.sourceId&&a.hash===sourceHash&&photo160CanRead(a));
  if(!source)sourceData={blob:original,hash:sourceHash,name:meta.sourceName||'Оригинал изображения',size:original.size};
 }
 const existing=e110Media.find(a=>a.hash===hash&&photo160CanRead(a)&&(!meta?!a.sourceId:source&&a.sourceId===source.id));
 if(!allowed())throw Error('Права изменились.');if(existing)return {asset:existing,created:false};
 if(photo160Size()+input.size+(sourceData?.size||0)>100*1024*1024)throw Error('Достигнут общий лимит медиатеки 100 МБ.');
 const verify=URL.createObjectURL(input);try{await photo160Load(verify);}finally{URL.revokeObjectURL(verify);}
 if(!allowed())throw Error('Права изменились.');
 // Recheck after await, so concurrent uploads cannot exceed the limit.
 if(photo160Size()+input.size+(sourceData?.size||0)>100*1024*1024)throw Error('Достигнут общий лимит медиатеки 100 МБ.');
 if(sourceData){source=e110Media.find(a=>!a.sourceId&&a.hash===sourceData.hash&&photo160CanRead(a));if(!source){source={id:photo160NextId(),hash:sourceData.hash,url:URL.createObjectURL(sourceData.blob),size:sourceData.size,name:sourceData.name,kind,actor,reusable:false,rights:'',history:[]};e110Media.push(source);site114Log(source,'Сохранен оригинал фото');}}
 const duplicate=e110Media.find(a=>a.hash===hash&&photo160CanRead(a)&&(!meta?!a.sourceId:a.sourceId===source?.id));if(duplicate)return {asset:duplicate,created:false};
 const asset={id:photo160NextId(),hash,url:URL.createObjectURL(input),size:input.size,name:file.name||'Фото',kind:source?.kind==='logo'?'logo':kind,actor,reusable:!!source?.reusable,rights:source?.rights||'',history:[]};
 if(meta)Object.assign(asset,{sourceId:source.id,crop:{...meta.settings},width:meta.width,height:meta.height});
 e110Media.push(asset);site114Log(asset,meta?'Создан кадр '+meta.settings.format:'Загружен файл');return {asset,created:true};
}
function photo160Stage(result,source,name,sourceId=''){
 if(!result)return null;
 if(result.original)return source instanceof File?source:new File([result.file],name,{type:result.file.type});
 photo160Prepared.set(result.file,{source:result.source,sourceName:name,sourceId,settings:result.settings,width:result.width,height:result.height});return result.file;
}
function photo160Files(input){const p=photo160Inputs.get(input),raw=[...input.files];return p&&p.signature===raw.map(f=>[f.name,f.size,f.lastModified].join('|')).join('\n')?p.files:raw;}
const photo160UploadForms={'e110-upload':'4:3','p111-upload':'4:3','b112-upload':'16:9','s114-upload':'1:1'};
function photo160Setup(){
 photo160CSS();
 document.addEventListener('change',async ev=>{
  const input=ev.target;if(!input.matches?.('input[type=file]')||!Object.hasOwn(photo160UploadForms,input.form?.id))return;
  const form=input.form,files=[...input.files];photo160Inputs.delete(input);if(!files.length)return;
  const actor=acl102Current,b=form.querySelector('button[type=submit],button:not([type])');if(b)b.disabled=true;form.dataset.photo160Busy='1';
  const notice=document.createElement('p');notice.className='ph160-status';notice.setAttribute('role','status');form.querySelector('[data-ph160-notice]')?.remove();notice.dataset.ph160Notice='1';form.append(notice);
  try{const prepared=[];for(const f of files){if(!form.isConnected||actor!==acl102Current)throw Error('Форма или режим просмотра изменились.');const result=await photo160Edit(f,{format:photo160UploadForms[form.id],name:f.name});if(!result)throw Error('Выбор фотографий отменен.');prepared.push(photo160Stage(result,f,f.name));}
   if(!form.isConnected||actor!==acl102Current)throw Error('Форма или режим просмотра изменились.');
   photo160Inputs.set(input,{signature:files.map(f=>[f.name,f.size,f.lastModified].join('|')).join('\n'),files:prepared});notice.textContent='Подготовлено: '+prepared.length+'. Нажмите «Загрузить» для сохранения.';
  }catch(e){input.value='';notice.textContent=e.message;}finally{delete form.dataset.photo160Busy;if(b)b.disabled=false;}
 });
 document.addEventListener('submit',ev=>{if(ev.target.dataset.photo160Busy==='1'){ev.preventDefault();ev.stopImmediatePropagation();}},true);
}
function photo160ProfileBind(f,p,showMedia){
 if(!acl102IsSuper())return;photo160CSS();
 const host=f.querySelector('#ent103-preview'),box=document.createElement('div');box.className='ent103-wide ph160-inline';box.innerHTML='<strong>Фоторедактор</strong><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Загрузить фото или логотип"><div class="ph160-actions"><button type="button" class="ph160-btn" data-ph160-edit>Кадрировать текущее фото / ссылку</button><button type="button" class="ph160-btn" data-ph160-clear>Отменить выбранный кадр</button></div><p class="ph160-status" role="status">Квадрат, портрет, широкая обложка. Оригинал сохраняется в медиатеке.</p><img hidden alt="Подготовленный кадр">';host.after(box);
 const input=box.querySelector('input'),status=box.querySelector('[role=status]'),preview=box.querySelector('img');let temp='';
 const reset=()=>{photo160Profiles.delete(f);if(temp)URL.revokeObjectURL(temp);temp='';preview.hidden=true;preview.removeAttribute('src');input.value='';};
 async function open(source,asset=null,settings=null){
  if(!acl102IsSuper()||!f.isConnected)return;const actor=acl102Current,logo=(p?.type||f.elements.type.value)==='companies';f.dataset.photo160Busy='1';try{
   const root=asset?.sourceId?e110Asset(asset.sourceId):asset;if(asset&&(!root||!photo160CanRead(root)))throw Error('Оригинал недоступен.');
   const result=await photo160Edit(root?.url||source,{format:'1:1',mode:logo?'fit':'crop',settings:settings||asset?.crop,name:root?.name||source.name||p?.name||'Фото'});
   if(!result)return;if(!f.isConnected||acl102Current!==actor||!acl102IsSuper())throw Error('Права или форма изменились.');
   reset();const file=photo160Stage(result,source,root?.name||source.name||'Фото',result.original?'':root?.id||'');photo160Profiles.set(f,{file,asset:result.original&&root?root:null});temp=URL.createObjectURL(file);preview.src=temp;preview.hidden=false;f.elements.clearMedia.checked=false;status.textContent='Кадр подготовлен. Сохраните карточку профиля.';
  }catch(err){status.textContent=err.message;}finally{delete f.dataset.photo160Busy;}
 }
 input.onchange=()=>{if(input.files[0])open(input.files[0]);};
 box.querySelector('[data-ph160-edit]').onclick=()=>{const pending=photo160Profiles.get(f),data=pending&&photo160Prepared.get(pending.file),raw=f.elements.media.value.trim(),url=raw||p?.[p.type==='people'?'photo':'logo'];if(pending){open(data?.source||pending.file,pending.asset,data?.settings);return;}if(!url){status.textContent='Загрузите файл или укажите HTTPS-адрес.';return;}const a=e110Media.find(x=>x.url===url);open(url,a);};
 box.querySelector('[data-ph160-clear]').onclick=()=>{reset();status.textContent='Выбор отменен.';showMedia();};
 f.elements.media.addEventListener('input',()=>{reset();});f.elements.clearMedia.addEventListener('change',()=>{if(f.elements.clearMedia.checked)reset();});
}
async function photo160ProfileCommit(f,kind){const pending=photo160Profiles.get(f);if(!pending)return null;const allowed=()=>acl102IsSuper()&&f.isConnected;if(pending.asset){if(!allowed()||!photo160CanRead(pending.asset))throw Error('Нет разрешения.');return pending.asset;}return (await photo160Register(pending.file,allowed,kind)).asset;}
async function photo160MakeVariant(a,can,opts={}){
 if(!a||!site114Image(a)||!can()||!photo160CanRead(a))throw Error('Нет доступа к фото.');
 const actor=acl102Current,source=a.sourceId?e110Asset(a.sourceId):a;if(!source||!photo160CanRead(source))throw Error('Оригинал недоступен.');
 const result=await photo160Edit(source.url,{format:opts.format||'1:1',mode:a.kind==='logo'?'fit':'crop',settings:a.crop,name:source.name});
 if(!result)return null;if(actor!==acl102Current||!can())throw Error('Права изменились.');if(result.original)return source;
 const file=photo160Stage(result,source.url,source.name,source.id);return (await photo160Register(file,can,a.kind||'image')).asset;
}
