'use strict';
const photoTest=new URLSearchParams(location.search).get('photoTest');
const testingPhotos=['demo','drive'].includes(photoTest);
const simulate=photoTest==='demo';
const $=id=>document.getElementById(id), scroll=$('scroll'), gallery=$('gallery');
const key='wedding-0228-demo-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
let notes=[],found=!!saved.found,entry=saved.entry||null,playing=false,lp=false,eventDay=false,hintShown=false,appearTimer,hideTimer,hintTimer,toastTimer,armStart=null;
function persist(){try{localStorage.setItem(key,JSON.stringify({found,entry}))}catch{toast("저장 공간을 사용할 수 없어요. 새로고침하면 기록이 사라집니다.")}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

document.querySelectorAll('.portrait').forEach((el,i)=>el.innerHTML=art(-1-i));
gallery.innerHTML=photos.map((_,i)=>`<button type="button" aria-label="사진 ${i+1} 크게 보기" class="photo pic" data-photo="${i}">${art(i)}</button>`).join('');
$('thumbs').innerHTML=photos.map((_,i)=>`<button class="photo thumb ${i===0?'active':''}" aria-current="${i===0}" aria-label="${i+1}번째 사진으로 이동"></button>`).join('');
$('thumbs').addEventListener('click',e=>{
 const i=[...$('thumbs').children].indexOf(e.target.closest('button'));
 if(i>=0)gallery.scrollTo({left:i*(gallery.children[1].offsetLeft-gallery.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});
$('cal').innerHTML=['일','월','화','수','목','금','토','',...Array.from({length:28},(_,i)=>i+1)].map(n=>`<span class="${n===28?'date':''}">${n}</span>`).join('');
function dateMode(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=t=>+parts.find(p=>p.type===t).value;const d=Math.round((Date.UTC(2027,1,28)-Date.UTC(get('year'),get('month')-1,get('day')))/86400000);$('day').textContent=eventDay||d===0?'오늘, 결혼합니다!':d>0?'결혼식까지 '+d+'일 남았습니다':'결혼한 지 '+Math.abs(d)+'일';$('uploadBtn').textContent=d>0?'2월 28일 사진 업로드 OPEN':'사진 업로드하기';$('uploadBtn').disabled=d>0&&!testingPhotos;if(testingPhotos)$('uploadBtn').textContent=simulate?'모의 전송 테스트':'드라이브 저장 테스트';$('dateTest').textContent=eventDay?'현재 날짜로 복귀':'예식 당일 모드'}dateMode();setInterval(()=>{const day=new Date(Date.now()+32400000).getUTCDate();if(day!==lastDay){lastDay=day;dateMode()}},1000);document.addEventListener('visibilitychange',dateMode);
function card(n,i){return `<button class="note ${n.side==='신랑 측'?'groom':n.side==='공통'?'common':''}" data-note="${esc(n.id)}"><span class="tab">${esc(n.side)}</span><span class="paper"><b>${esc(n.name)}</b><span>↗</span></span></button>`}
function render(){
 $('notes').hidden=!notes.length;
 document.querySelector('.book [data-open="all"]').hidden=notes.length<=6;
 document.querySelector('.book').classList.toggle('empty',!notes.length);
 $('notes').innerHTML=notes.slice(0,6).map(card).join('');$('count').textContent=notes.length+'명이 축하했어요';$('breakdown').textContent=['신랑 측','신부 측','공통'].map(s=>s+' '+notes.filter(n=>n.side===s).length).join(' · ')}render();
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').style.display='block';toastTimer=setTimeout(()=>$('toast').style.display='none',2300)}
let previousFocus=null;
function show(html){
  if($('overlay').classList.contains('show')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('modalBody').animate([{opacity:0},{opacity:1}],{duration:280});
$('overlay').querySelector('.modal').scrollTop=0;if(!$('overlay').classList.contains('show'))previousFocus=document.activeElement;$('modalBody').innerHTML=html;$('overlay').classList.add('show');scroll.style.overflowY='hidden';lockBackground();$('lucky').classList.remove('show');$('close').focus({preventScroll:true})}
function dismiss(){if($('close').disabled)return;const was=$('overlay').classList.contains('show');$('overlay').classList.remove('show');scroll.style.overflowY='auto';lockBackground();if(was&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true});if(was)checkGallery()}
function zoom(i){previousFocus=document.activeElement;$('zoom').innerHTML=art(i);$('zoom').classList.add('show');scroll.style.overflowY='hidden';lockBackground();$('lucky').classList.remove('show');$('zoom').focus({preventScroll:true})}
function unzoom(){const was=$('zoom').classList.contains('show');$('zoom').classList.remove('show');scroll.style.overflowY='auto';lockBackground();if(was&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
gallery.querySelectorAll('.pic').forEach((photo,i)=>photo.onclick=()=>zoom(i));
gallery.style.touchAction='pan-x pan-y';
$('zoom').style.touchAction='none';
for(const area of [gallery,$('zoom')]){
  const preventPinch=e=>{
    if(e.cancelable && (e.type==='gesturestart'||e.touches.length>1)) e.preventDefault();
  };
  for(const type of ['gesturestart','touchstart','touchmove'])
    area.addEventListener(type,preventPinch,{passive:false});
}
$('zoom').onclick=unzoom;$('zoom').onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();unzoom()}};
function runHint(){clearTimeout(hintTimer);$('hint').classList.remove('run');void $('hint').offsetWidth;$('hint').classList.add('run');hintShown=true;hintTimer=setTimeout(()=>$('hint').classList.remove('run'),3000)}
function checkGallery(){if(hintShown||$('overlay').classList.contains('show'))return;let a=$('galleryWrap').getBoundingClientRect(),b=scroll.getBoundingClientRect();if(a.top<b.bottom-150&&a.bottom>b.top+60)runHint()}
gallery.addEventListener('scroll',()=>{
 $('hint').classList.remove('run');
 const step=gallery.children[1].offsetLeft-gallery.children[0].offsetLeft;
 const i=Math.max(0,Math.min(photos.length-1,Math.round(gallery.scrollLeft/step)));
 $('num').textContent=(i+1)+' / '+photos.length;
 [...$('thumbs').children].forEach((t,j)=>{t.classList.toggle('active',i===j);t.setAttribute('aria-current',String(i===j))});
});
scroll.addEventListener('scroll',()=>{if(scroll.scrollTop>0) $('names').classList.add('revealed');checkGallery()});
$('disc').onclick=musicToggle;
function musicToggle(){playing=!playing;$('disc').classList.toggle('play',playing);$('arm').classList.toggle('play',playing);updateMusic();$('arm').setAttribute('aria-pressed',String(playing))}
$('music').onclick=()=>{lp=!lp;updateMusic();$('record').inert=!lp;$('lucky').classList.remove('show');$('record').classList.toggle('show',lp);$('music').setAttribute('aria-expanded',String(lp))};
$('arm').onpointerdown=e=>{armStart={x:e.clientX,y:e.clientY};$('arm').setPointerCapture?.(e.pointerId)};$('arm').onpointerup=()=>{if(armStart){finishDrag();musicToggle()}};$('arm').onpointercancel=finishDrag;$('arm').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();musicToggle()}};
function appear(){return;clearTimeout(hideTimer);if(document.hidden||found||$('overlay').classList.contains('show')||$('zoom').classList.contains('show')||lp)return;const left=Math.random()>.5,l=$('lucky');l.style.left=left?'5px':'auto';l.style.right=left?'auto':'5px';l.style.top=(24+Math.random()*51)+'%';l.classList.remove('show');void l.offsetWidth;l.classList.add('show');hideTimer=setTimeout(()=>l.classList.remove('show'),6500)}
function schedule(){return;clearTimeout(appearTimer);if(!found)appearTimer=setTimeout(()=>{appear();schedule()},6500+Math.random()*8500)}
function renderTicket(){
  const button=$('checkTicket');
  button.hidden=true;
  button.setAttribute('aria-label',entry?'상품 응모 확인증 보기':'발견한 행운의 티켓 확인하기');
  $('bottom').hidden=true;
  $('bottom').innerHTML='<p class="muted">어딘가 작은 행운이 나타날지도 몰라요.</p>';
}
renderTicket();
function ticket(){show(entry?`<div class="ticket"><p>2027년 2월 28일</p><h2>상품 응모 확인증</h2><hr><b>${esc(entry.name)} 님</b><p>응모 번호 ${esc(entry.no)}</p><strong>응모 완료</strong><hr><p>두 사람이 준비한 작은 선물</p><small>시안용 확인증 · 실제 응모 없음</small></div>`:'<div class="ticket"><p>두 사람이 준비한 작은 선물</p><h2>행운을 발견했어요!</h2><p>숨겨진 야구공을 찾으셨군요.<br>상품 응모 기회를 획득했습니다.</p><form id="entryForm"><label for="entryName">성함</label><input id="entryName" class="field" required maxlength="40"><button class="wide solid">응모하기</button></form><button id="later">나중에 응모하기</button></div>')}
$('lucky').onclick=()=>{found=true;$('lucky').classList.remove('show');clearTimeout(appearTimer);persist();renderTicket();ticket()};
function modal(k){if(k==='write')show('<h2>축하 남기기</h2><form id="noteForm"><label>성함<input name="name" class="field" required maxlength="25"></label><label>구분<select name="side" class="field"><option>신랑 측</option><option>신부 측</option><option>공통</option></select></label><label>축하 메시지<textarea name="msg" class="field" rows="5" maxlength="300" required></textarea></label><button class="wide solid">등록하기</button></form><p class="muted">이름과 축하 메시지는 청첩장을 보는 분들께 공개됩니다.</p>');else if(k==='all')show('<h2>방명록</h2><div class="notes">'+notes.map(card).join('')+'</div>');else if(k==='schedule')scheduleDialog();else if(k==='upload')showUpload()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.open)modal(b.dataset.open);if(b.dataset.note!==undefined){let n=notes.find(row=>row.id===b.dataset.note);if(!n)return;show(`<div class="ticket"><small>${esc(n.side)}</small><h2>축하 메시지</h2><p style="min-height:90px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.msg)}</p><p style="text-align:right">보낸 사람 · ${esc(n.name)}</p><button data-open="all">전체 목록</button></div>`)}if(b.classList.contains('demo'))toast('실제 정보 연동 전인 시안입니다.');if(b.id==='checkTicket')ticket();if(b.id==='later')dismiss();});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='noteForm'){const f=new FormData(e.target),name=f.get('name').trim(),msg=f.get('msg').trim();if(!name||!msg){toast('성함과 메시지를 입력해주세요.');return}saveGuest(e.target,name,f.get('side'),msg)}else if(e.target.id==='entryForm'){const name=$('entryName').value.trim();if(!name)return toast('성함을 입력해주세요.');entry={name,no:'DEMO-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()};persist();renderTicket();ticket()}});
$('close').onclick=dismiss;$('overlay').onclick=e=>{if(e.target===$('overlay'))dismiss()};document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('zoom').classList.contains('show'))unzoom();else dismiss()}});
$('copy').onclick=async()=>{if(location.protocol==='file:'){toast('로컬 시안입니다. 공개 주소는 배포 후 연결됩니다.');return}try{await navigator.clipboard.writeText(location.href.split('#')[0]);toast('주소를 복사했습니다.')}catch{toast('복사가 지원되지 않습니다.')}};
$('hintTest').onclick=()=>{scroll.scrollTop=$('galleryWrap').offsetTop-65;runHint()};$('test').onclick=()=>{if(found)ticket();else appear()};$('dateTest').onclick=()=>{eventDay=!eventDay;dateMode()};$('reset').onclick=()=>{found=false;entry=null;hintShown=false;eventDay=false;lp=false;playing=false;$('record').inert=true;$('music').setAttribute('aria-expanded','false');$('arm').setAttribute('aria-pressed','false');persist();render();renderTicket();dismiss();unzoom();$('lucky').classList.remove('show');$('record').classList.remove('show');$('disc').classList.remove('play');$('arm').classList.remove('play');updateMusic();scroll.scrollTop=0;gallery.scrollLeft=0;document.querySelectorAll('details').forEach(d=>d.open=false);dateMode();schedule()};schedule();checkGallery();

function finishDrag(){
  armStart=null;
  $('arm').style.cssText='';
}
$('arm').onpointermove=e=>{
  if(!armStart)return;
  const dy=e.clientY-armStart.y;
  $('arm').style.transition='none';
  $('arm').style.transform='rotate('+Math.max(-4,Math.min(46,(playing?39:0)-dy*.9))+'deg)';
};
gallery.addEventListener('touchmove',()=> $('hint').classList.remove('run'),{passive:true});
document.addEventListener('click',async e=>{
  if(e.target.id==='ics'){
    const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//0228//Wedding//KO','BEGIN:VEVENT','UID:wedding-20270228-feb28@invitation.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:20270228T032000Z','SUMMARY:결혼식','LOCATION:그랜드 머큐어 앰배서더 창원 2층 그랜드볼룸','END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
    a.download='wedding-20270228.ics';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  if(e.target.closest('.share')){
    if(!navigator.share||location.protocol==='file:')return $('copy').click();
    try{await navigator.share({title:document.querySelector('meta[property="og:title"]')?.content.trim() || document.title,url:location.href.split('#')[0]})}
    catch(err){if(err.name!=='AbortError')$('copy').click()}
  }
});
function lockBackground(){
  const locked=$('overlay').classList.contains('show')||$('zoom').classList.contains('show');
  for(const id of ['scroll','music','lucky','checkTicket'])$(id).inert=locked;
  $('record').inert=locked||!lp;
}
let lastDay=new Date(Date.now()+32400000).getUTCDate();


// Start once the bookshop layers are ready.
const opening=$('intro');if(testingPhotos)opening.hidden=true;
function startOpening(){
  scroll.scrollTop=0;
  opening.hidden=false;
  opening.classList.remove('run');
  void opening.offsetWidth;
  opening.classList.add('run');
}
$('replay').onclick=startOpening;
const canvas=opening.querySelector('.shopCanvas');
function sizeOpening(){
 const host=$('phone');
 canvas.style.setProperty('--shop-scale',Math.max(host.clientWidth/393,host.clientHeight/852));
}
sizeOpening();
new ResizeObserver(sizeOpening).observe($('phone'));
const loadLayer=img=>img.decode?img.decode():new Promise((ok,fail)=>{
 if(img.complete)return img.naturalWidth?ok():fail();
 img.onload=ok;img.onerror=fail;
});
const timeout=setTimeout(()=>{opening.hidden=true},8000);
Promise.all([...opening.querySelectorAll('img')].map(loadLayer)).then(()=>{
 clearTimeout(timeout);
 if(!opening.hidden)requestAnimationFrame(startOpening);
},()=>{clearTimeout(timeout);opening.hidden=true});

function updateMusic(){
  $('disc').setAttribute('aria-pressed',String(playing));
  $('music').classList.toggle('playing',playing);
  $('music').setAttribute('aria-label',(playing?'재생 중 · ':'')+'음악 플레이어 '+(lp?'접기':'열기'));
}


function openNotice(){

  show($('noticeContent').innerHTML);
  $('noticeDone').onclick=dismiss;
}
$('noticeBtn').onclick=openNotice;
$('copyAddress').onclick=async()=>{
  const address=$('address').textContent;
  try{
    await navigator.clipboard.writeText(address);
    toast('예식장 주소를 복사했어요.');
  }catch{
    show('<h2>예식장 주소</h2><p>주소를 길게 눌러 복사해 주세요.</p><p>'+esc(address)+'</p>');
  }
};
function fitInvitation(){
  const width=document.documentElement.clientWidth;
  const scale=width<=500 ? width/393 : 1;
  document.body.style.setProperty('--fit',String(scale));
  sizeOpening();
}
fitInvitation();
window.addEventListener('resize',fitInvitation);


const directoryConfig={url:'https://zehphekwsitzjbyhzbvp.supabase.co',key:'sb_publishable_AHAEQRHs1SsG7qboyn6gzw_RTGeq2t8'};
const familyLists=Object.create(null);
function escDirectory(value){return esc(value)}
async function loadDirectory(){
 const {url,key}=directoryConfig;
 if(!url||!key)return;
 const response=await fetch(url+'/rest/v1/invitation_directory?select=section,items',{headers:{apikey:key},cache:'no-store'});
 if(!response.ok)throw Error('directory');
 for(const {section,items} of await response.json()){
  if(!/^(tel|bank)[01]$/.test(section)||!Array.isArray(items)||items.length!==3||!items.every(v=>typeof v==='string'))continue;
  familyLists[section]=items;
 }
 if(familyLists.tel0&&familyLists.tel1)document.querySelectorAll('.family [data-list]').forEach(b=>b.hidden=false);
 if(familyLists.bank0&&familyLists.bank1){
  for(const id of ['bank0','bank1'])$(id).innerHTML=familyRows(id);
  $('accounts').hidden=false;
 }
}
loadDirectory().catch(()=>console.warn('연락처 정보를 가져오지 못했습니다.'));
function familyRows(key){
   const isTel=key.startsWith('tel'), side=key.endsWith('0')?'신랑':'신부';
   const rows=familyLists[key].map((value,i)=>{
     const label=side+['',' 부',' 모'][i],digits=value.replace(/[^0-9]/g,'');
     const text=isTel?'<a href="tel:'+digits+'">'+escDirectory(value)+'</a>':'<span>'+escDirectory(value)+'</span>';
     return '<div><b>'+label+'</b>'+text+'<button data-number="'+digits+'" aria-label="'+label+(isTel?' 전화번호':' 계좌번호')+' 복사"></button></div>';
   }).join('');
   return rows;
}

document.addEventListener('click',async e=>{
 const key=e.target.closest('[data-list]')?.dataset.list;
 if(key==='tel0'||key==='tel1')show('<div class="familyList phones">'+familyRows(key)+'</div>');
 const btn=e.target.closest('[data-number]');
 if(btn){
   try{await navigator.clipboard.writeText(btn.dataset.number);toast('번호를 복사했어요.')}
   catch{const range=document.createRange();range.selectNodeContents(btn.previousElementSibling);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);toast('선택한 번호를 길게 눌러 복사해 주세요.')}
 }
});

const guestEndpoint=directoryConfig.url+'/rest/v1/guestbook';
const guestHeaders={apikey:directoryConfig.key};
const guestButton=document.querySelector('.book .row button');
guestButton.textContent='＋ 축하 남기기';
guestButton.dataset.open='write';
guestButton.disabled=false;
guestButton.style.cssText='flex:0 0 49%;margin-left:auto;min-height:44px';
const guestStatus=document.createElement('div');
guestStatus.setAttribute('role','status');
guestButton.parentElement.after(guestStatus);
let loadingVersion=0, saving=false;
async function guestRequest(query,options={}){
 const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),15000);
 try{
  const res=await fetch(guestEndpoint+query,{cache:'no-store',signal:ctrl.signal,headers:guestHeaders,...options});
  if(!res.ok)throw Error(String(res.status));
  return await res.json();
 }finally{clearTimeout(timeout)}
}
function asNote(row){
 return {id:row.id,name:row.name,side:row.side,msg:row.message};
}
async function loadGuests(){
 const version=++loadingVersion;
 try{
  const rows=await guestRequest('?select=id,name,side,message&order=created_at.desc,id.desc');
  if(version!==loadingVersion)return;
  notes=rows.map(asNote);
  render();
  guestStatus.replaceChildren();
 }catch{
  if(version!==loadingVersion)return;
  const retry=document.createElement('button');
  retry.textContent='방명록을 불러오지 못했어요. 다시 시도';
  retry.onclick=loadGuests;
  guestStatus.replaceChildren(retry);
 }
}
async function saveGuest(form,name,side,message){
 if(saving)return;
 const button=form.querySelector('button'), notice=form.nextElementSibling;
 saving=true;
 button.disabled=true;
 button.textContent='등록 중…';
 const id=form.dataset.uuid ||= crypto.randomUUID();
 try{
  const [row]=await guestRequest('?select=id,name,side,message',{
   method:'POST',headers:{...guestHeaders,'Content-Type':'application/json',Prefer:'return=representation'},
   body:JSON.stringify({id,name,side,message})
  });
  ++loadingVersion;
  notes=[asNote(row),...notes.filter(n=>n.id!==id)];
  render();
  guestStatus.replaceChildren();
  if(form.isConnected)dismiss();
  toast('축하 메시지를 남겼어요.');
  loadGuests();
 }catch(error){
  const msg=error.message==='409'?'이미 등록된 글이에요. 목록을 확인해 주세요.':'등록을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.';
  if(error.message==='409')loadGuests();
  if(form.isConnected)notice.textContent=msg;
  else toast(msg);
 }finally{
  saving=false;
  button.disabled=false;
  button.textContent='등록하기';
 }
}
loadGuests();
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!saving&&!$('overlay').classList.contains('show'))loadGuests();
});

const uploadEndpoint='https://script.google.com/macros/s/AKfycbxKKAhwGhS5uLWEGOxhjVYBru_OToqhmEsVwFRNMTT8YyodgSSCa88KWnh5jVqzGK_7VA/exec';
const photoTypes={jfif:'image/jpeg',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',heic:'image/heic',heif:'image/heif'};
function photoType(f){
 const type=f.type.toLowerCase();
 if(['image/jpg','image/pjpeg','image/jfif'].includes(type))return 'image/jpeg';
 if(Object.values(photoTypes).includes(type))return type;
 const ext=f.name.split('.').pop().toLowerCase();
 return (!type||type==='application/octet-stream')&&Object.prototype.hasOwnProperty.call(photoTypes,ext)?photoTypes[ext]:null;
}
function photoData(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result.split(',')[1]);
  reader.onerror=reader.onabort=()=>reject(Error('read'));
  reader.readAsDataURL(file);
 });
}
function showUpload(){
 if($('uploadBtn').disabled)return;
 show(`<h2>${simulate?'모의 전송':testingPhotos?'드라이브 저장 테스트':'사진 보내기'}</h2>
 <p>${simulate?'사진을 전송하거나 저장하지 않아요.':testingPhotos?'실제 하객 업로드 폴더에 저장돼요.':'두 사람에게 사진 원본을 보내 주세요.'}</p>
 ${photoTest==='drive'?'<input class="field" id="testCode" type="password" autocomplete="off" placeholder="테스트 코드 입력" aria-label="테스트 코드">':''}
 <label class="field" style="position:relative;min-height:48px;box-sizing:border-box;text-align:center;cursor:pointer">
  <span>사진 선택하기</span>
  <input type="file" aria-label="사진 선택하기" accept="image/*" multiple id="files" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px">
 </label>
 <p class="muted">장당 15MB 이하 · JPG, PNG, WebP, HEIC, HEIF<br>원본에 촬영 위치가 포함될 수 있어요.</p>
 <progress style="width:100%" aria-label="전송 진행률" hidden></progress>
 <p id="fileCount" role="status" style="overflow-wrap:anywhere"></p>
 <button class="wide solid" id="send" disabled>사진 전송하기</button>`);
 const input=$('files'),status=$('fileCount'),btn=$('send'),bar=$('modalBody').querySelector('progress');
 let queue=[],total=0;
 input.onchange=()=>{
  bar.hidden=true;
  queue=Array.from(input.files);
  total=queue.length;
  const invalid=queue.find(f=>!f.size||f.size>15*1024*1024||!photoType(f));
  btn.disabled=!total||!!invalid;
  btn.textContent=simulate?'모의 전송하기':'사진 전송하기';
  status.textContent=invalid?invalid.name+'의 형식이나 용량을 확인하고 다시 선택해 주세요.':total+'장 선택';
 };
 btn.onclick=async()=>{
  if(!queue.length||btn.disabled)return;
  const testCode=$('testCode')?.value.trim();
  if(photoTest==='drive'&&!testCode){status.textContent='테스트 코드를 입력해 주세요.';return;}
  btn.disabled=input.disabled=$('close').disabled=true;
  btn.textContent='전송 중…';
  bar.hidden=false;
  bar.max=total;
  bar.value=total-queue.length;
  const failed=[];
  try{
   for(const file of queue){
    status.textContent=(bar.value+1)+' / '+total+'장 전송 중 · 화면을 닫지 마세요.';
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),120000);
    try{
     if(simulate){await new Promise(resolve=>setTimeout(resolve,650));bar.value++;continue;}
     const base64=await photoData(file);
     const res=await fetch(uploadEndpoint,{method:'POST',credentials:'omit',signal:ctrl.signal,
      headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({type:photoType(file),base64,testCode})});
     if(!res.ok||(await res.json()).success!==true)failed.push(file);
    }catch{failed.push(file)}
    finally{clearTimeout(timer)}
    bar.value++;
   }
  }finally{
   input.disabled=$('close').disabled=false;
  }
  queue=failed;
  bar.value=total-failed.length;
  if(failed.length){
   status.textContent=bar.value+'장 저장 완료 · '+failed.length+'장 저장 미확인. 다시 보내면 중복될 수 있어요.';
   btn.textContent='미확인 사진만 다시 보내기';
   btn.disabled=false;
  }else{
   status.textContent=simulate?total+'장 모의 전송 완료 · 실제 저장 없음':total+'장 모두 저장됐어요. 고맙습니다!';
   input.value='';
   btn.textContent='확인';
   btn.disabled=false;
   btn.onclick=dismiss;
   input.parentElement.style.display='none';
  }
 };
}

if(testingPhotos){
 $('uploadBtn').scrollIntoView({block:'center'});
 showUpload();
}
function scheduleDialog(){
 const android=/Android/i.test(navigator.userAgent);
 const google=new URL('https://calendar.google.com/calendar/render');
 google.search=new URLSearchParams({
  action:'TEMPLATE',text:'준현 ♥ 명신 결혼식',
  dates:'20270228T032000Z/20270228T042000Z',ctz:'Asia/Seoul',
  location:'그랜드 머큐어 앰배서더 창원 2층 그랜드볼룸',
  details:$('address').textContent
 });
 const choices=android?`
  <a class="wide solid" style="display:block;padding:12px 0;text-align:center;text-decoration:none" href="${esc(google.href)}" target="_blank" rel="noopener">Google 캘린더에 추가</a>
  <a class="wide" style="display:block;margin-top:10px;padding:12px 0;text-align:center;color:var(--red);border:1px solid;text-decoration:none" href="./wedding-20270228.ics" download="wedding-20270228.ics">삼성 캘린더용 파일 받기</a>
  <p class="muted">내 파일 → 다운로드에서 .ics 파일을 열고 저장해 주세요. 반응이 없으면 삼성 인터넷이나 Chrome에서 청첩장을 열어 주세요.</p>`
  :'<button class="wide solid" id="ics">캘린더에 추가하기</button>';
 show('<h2>일정 저장</h2><p>2027년 2월 28일 일요일</p><p>그랜드 머큐어 앰배서더 창원</p><p class="muted">낮 12시 20분 · 그랜드볼룸</p>'+choices);
}
