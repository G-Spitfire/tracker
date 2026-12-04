import {all,get,put,remove} from './db.js';
import {localKey} from './core.js';
import {icon} from './icons.js';
const $=id=>document.getElementById(id),uid=()=>crypto.randomUUID();
let unlockedUntil=0,lockTimer=null,chosen=localKey(Date.now()),mode='home',attempts=0,lockedUntil=0;
const dayText=k=>new Date(k+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
const hex=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
const fromHex=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
const salt=()=>crypto.getRandomValues(new Uint8Array(16));
const hash=async(pin,s)=>{const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:s,iterations:150000,hash:'SHA-256'},key,256);return hex(new Uint8Array(bits))};
function notifyMain(){window.dispatchEvent(new Event('moya-data-changed'))}
function say(s){const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(say.timer);say.timer=setTimeout(()=>t.hidden=true,3000)}
function isOpen(){return unlockedUntil>Date.now()}
function lock(){unlockedUntil=0;clearTimeout(lockTimer);mode='login';render()}
function unlock(){unlockedUntil=Date.now()+5*60*1000;clearTimeout(lockTimer);lockTimer=setTimeout(lock,5*60*1000);mode='home';render()}
async function render(){if(!isOpen()&&mode!=='login')mode='login';const back=$('parentBack');back.innerHTML=icon('arrow-left')+(mode==='login'||mode==='home'?' На главную':' Назад');if(mode==='login')return login();if(mode==='home')return home();if(mode==='sessions')return sessionsPage();if(mode==='nights')return nightsPage();if(mode==='journal')return journalPage()}
let pinRender=0;
async function login(){
 const ticket=++pinRender,rec=await get('meta','parent-pin');
 if(ticket!==pinRender||mode!=='login')return;
 const root=$('parentContent');
 let digits='',first='',confirming=false,busy=false;
 const keys=['1','2','3','4','5','6','7','8','9','','0','del'].map(k=>k?'<button type="button" class="kapa-pin-key'+(k==='del'?' kapa-pin-delete':'')+'" data-pin-key="'+k+'" aria-label="'+(k==='del'?'Удалить цифру':k)+'">'+(k==='del'?'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-7 7 7 7h12zM12 9l6 6m0-6-6 6"/></svg>':k)+'</button>':'<span aria-hidden="true"></span>').join('');
 root.innerHTML='<div class="parent-auth kapa-pin"><div class="parent-symbol">'+icon(rec?'lock-keyhole':'shield-check')+'</div><h2 id="kapaPinTitle">'+(rec?'Введите PIN-код':'Создайте PIN-код')+'</h2><p id="kapaPinHint">'+(rec?'Родительский доступ':'Выберите четыре цифры')+'</p><div class="kapa-pin-dots" role="status" aria-label="Введено 0 из 4 цифр">'+Array.from({length:4},()=>'<span aria-hidden="true"></span>').join('')+'</div><p class="kapa-pin-error" role="alert"></p><div class="kapa-pin-grid">'+keys+'</div><p class="parent-note">'+(rec?'Доступ автоматически закроется через 5 минут.':'PIN хранится на этом устройстве.')+'</p></div>';
 const panel=root.querySelector('.kapa-pin'),dots=panel.querySelector('.kapa-pin-dots'),error=panel.querySelector('.kapa-pin-error');
 const current=()=>ticket===pinRender&&mode==='login'&&panel.isConnected&&!$('page-parent').hidden;
 function paint(){dots.setAttribute('aria-label','Введено '+digits.length+' из 4 цифр');[...dots.children].forEach((el,i)=>el.classList.toggle('filled',i<digits.length))}
 function fail(msg){digits='';paint();error.textContent=msg;dots.classList.remove('kapa-pin-shake');void dots.offsetWidth;dots.classList.add('kapa-pin-shake')}
 async function verify(){busy=true;try{
  if(!rec){
   if(!confirming){first=digits;digits='';confirming=true;paint();$('kapaPinTitle').textContent='Повторите PIN-код';$('kapaPinHint').textContent='Введите те же четыре цифры';return}
   if(digits!==first){first='';confirming=false;$('kapaPinTitle').textContent='Создайте PIN-код';$('kapaPinHint').textContent='Выберите четыре цифры';return fail('Коды не совпадают')}
   const s=salt(),h=await hash(digits,s);if(!current())return;await put('meta',{key:'parent-pin',salt:hex(s),hash:h});if(current())unlock();return
  }
  if(Date.now()<lockedUntil)return fail('Подождите минуту и попробуйте снова');
  const h=await hash(digits,fromHex(rec.salt));if(!current())return;
  if(h!==rec.hash){if(++attempts>=5){attempts=0;lockedUntil=Date.now()+60000;return fail('Подождите минуту и попробуйте снова')}return fail('Неверный PIN-код')}
  attempts=0;unlock()
 }catch{if(current())fail('Не удалось проверить PIN-код')}finally{busy=false}}
 function key(k){if(busy||!current())return;error.textContent='';if(k==='del')digits=digits.slice(0,-1);else if(/^[0-9]$/.test(k)&&digits.length<4)digits+=k;paint();if(digits.length===4)verify()}
 panel.addEventListener('click',e=>{const b=e.target.closest('[data-pin-key]');if(b)key(b.dataset.pinKey)});
 panel.addEventListener('keydown',e=>{if(/^[0-9]$/.test(e.key)||e.key==='Backspace'){e.preventDefault();key(e.key==='Backspace'?'del':e.key)}});
}
function home(){$('parentContent').innerHTML='<div class="parent-top"><div><h2>Родительский доступ</h2><p>Корректировка учёта Полины</p></div><button class="parent-lock" id="parentLock">'+icon('lock')+'</button></div><div class="parent-menu"><button data-go="sessions"><span>'+icon('clock')+'</span><b>Дневные сеансы</b><small>Изменить, добавить или удалить</small></button><button data-go="nights"><span>'+icon('moon')+'</span><b>Ночные отметки</b><small>Носила / не носила</small></button><button data-go="journal"><span>'+icon('history')+'</span><b>Журнал изменений</b><small>История корректировок</small></button></div>';$('parentLock').onclick=lock;document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{mode=b.dataset.go;render()})}
const header=t=>'<h2>'+t+'</h2>';
const dateControl=()=>'<label class="parent-date">Дата<input id="parentDate" type="date" value="'+chosen+'"></label>';
const bindDate=()=>{$('parentDate').onchange=()=>{chosen=$('parentDate').value;render()}};
const info=s=>s.type==='manual'?{date:s.date,minutes:Math.round(s.seconds/60),label:'Добавленная запись'}:{date:localKey(s.start),minutes:Math.round((s.end-s.start)/60000),label:new Date(s.start).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+' · таймер'};
async function audit(action,oldValue,newValue){await put('audit',{id:uid(),at:Date.now(),action,date:chosen,oldValue,newValue})}
async function sessionsPage(){const rows=(await all('sessions')).filter(s=>info(s).date===chosen).sort((a,b)=>(a.start||0)-(b.start||0));let h=header('Дневные сеансы')+dateControl();if(!rows.length)h+='<p class="parent-note">За этот день записей нет.</p>';for(const s of rows){const x=info(s);h+='<div class="parent-record"><div><b>'+x.label+'</b><small>Записано: '+x.minutes+' мин</small></div><label>Факт, мин<input type="number" min="1" max="1440" value="'+x.minutes+'" data-minutes="'+s.id+'"></label><div class="parent-record-actions"><button data-save-session="'+s.id+'">Сохранить</button><button class="danger-button" data-delete-session="'+s.id+'">Удалить</button></div></div>'}h+='<div class="parent-add"><h3>Добавить пропущенный сеанс</h3><label>Продолжительность, минут<input id="newMinutes" type="number" min="1" max="1440" value="15"></label><button class="primary" id="addSession">Добавить сеанс</button></div>';$('parentContent').innerHTML=h;bindDate();document.querySelectorAll('[data-save-session]').forEach(b=>b.onclick=async()=>{const id=b.dataset.saveSession,s=(await all('sessions')).find(x=>x.id===id),v=Number(document.querySelector('[data-minutes="'+id+'"]').value);if(!s||!Number.isInteger(v)||v<1||v>1440)return say('Проверь продолжительность');const old=info(s).minutes;if(s.type==='manual')s.seconds=v*60;else s.end=s.start+v*60000;await put('sessions',s);notifyMain();await audit('Изменён дневной сеанс',old+' мин',v+' мин');say('Время исправлено');sessionsPage()});document.querySelectorAll('[data-delete-session]').forEach(b=>b.onclick=async()=>{const id=b.dataset.deleteSession,s=(await all('sessions')).find(x=>x.id===id);if(!s||!confirm('Удалить эту запись?'))return;await remove('sessions',id);notifyMain();await audit('Удалён дневной сеанс',info(s).minutes+' мин','Удалено');say('Запись удалена');sessionsPage()});$('addSession').onclick=async()=>{const v=Number($('newMinutes').value);if(!Number.isInteger(v)||v<1||v>1440)return say('Укажи от 1 до 1440 минут');await put('sessions',{id:uid(),type:'manual',date:chosen,seconds:v*60});notifyMain();await audit('Добавлен дневной сеанс','—',v+' мин');say('Сеанс добавлен');sessionsPage()}}
async function nightsPage(){const n=(await all('nights')).find(x=>x.date===chosen);$('parentContent').innerHTML=header('Ночные отметки')+dateControl()+'<div class="parent-night-box"><p>Ночь началась '+dayText(chosen)+'.</p><div class="parent-night-actions"><button data-night-status="all" class="'+(n?.status==='all'?'selected':'')+'">'+icon('moon')+' Носила</button><button data-night-status="none" class="'+(n?.status==='none'?'selected':'')+'">'+icon('moon-off')+' Не носила</button><button data-night-status="unset" class="'+(!n?'selected':'')+'">Снять отметку</button></div></div>';bindDate();document.querySelectorAll('[data-night-status]').forEach(b=>b.onclick=async()=>{const v=b.dataset.nightStatus,old=n?.status||'Нет отметки';if(v==='unset'){if(n)await remove('nights',chosen)}else await put('nights',{date:chosen,status:v});notifyMain();await audit('Изменена ночная отметка',old,v==='unset'?'Нет отметки':v==='all'?'Носила':'Не носила');say('Ночная отметка обновлена');nightsPage()})}
async function journalPage(){const rows=(await all('audit')).sort((a,b)=>b.at-a.at);let h=header('Журнал изменений');if(!rows.length)h+='<p class="parent-note">Пока исправлений нет.</p>';for(const r of rows)h+='<article class="parent-journal"><b>'+r.action+'</b><small>'+dayText(r.date)+' · '+new Date(r.at).toLocaleString('ru-RU')+'</small><p>'+r.oldValue+' → '+r.newValue+'</p></article>';$('parentContent').innerHTML=h}
export function initParent(){const open=$('openParent');open.onclick=()=>{lock();document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!=='page-parent');render()};$('page-parent').addEventListener('click',e=>{if(e.target.closest('[data-parent-home]')){if(mode==='login'||mode==='home'){lock();document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!=='page-today')}else{mode='home';render()}}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen())lock()})}
