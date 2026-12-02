"use strict";
const C = Core,
  $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("#modal");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const icons = {
  check: "M5 12l4 4L19 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  settings: "M4 7h16M4 17h16M8 4v6M16 14v6",
  today: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  chart: "M4 20V4M4 20h16M8 15l4-5 4 2 4-7",
  book: "M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14",
  body: "M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12",
  time: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  water: "M12 3C8 9 5 12 5 15a7 7 0 0 0 14 0c0-3-3-6-7-12z",
  star: "M12 3l2.6 5.6 6.2.8-4.5 4.4 1.1 6.2-5.4-3-5.4 3 1.1-6.2-4.5-4.4 6.2-.8z",
  leaf: "M20 4C8 3 3 8 5 16c8 5 15-2 15-12zM4 20l12-11",
  brain:
    "M12 4v16M12 5C8 1 4 5 5 9c-5 4-1 10 4 9l3 3M12 5c4-4 8 0 7 4 5 4 1 10-4 9l-3 3",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n] || icons.star}"/></svg>`;
const palettes = {
  sage: [
    "#f5f4ee",
    "#fffefa",
    "#26372e",
    "#5a6657",
    "#355740",
    "#e2e9d9",
    "#91a889",
    "#dedfd6",
    "#ad8b56",
  ],
  sand: [
    "#f7f4ed",
    "#fffdf8",
    "#463c2b",
    "#6c604f",
    "#75603e",
    "#eae1ce",
    "#bca67f",
    "#e2d9ca",
    "#a88953",
  ],
  ocean: [
    "#f3f5f6",
    "#ffffff",
    "#293b43",
    "#55666e",
    "#426779",
    "#dce6eb",
    "#8eabb9",
    "#d8e0e3",
    "#779ba9",
  ],
  stone: [
    "#f5f5f2",
    "#ffffff",
    "#343b35",
    "#5b645d",
    "#525b54",
    "#e2e5df",
    "#9aa79c",
    "#dbdfd9",
    "#93917b",
  ],
};
const colors = ["#527755", "#896936", "#456f85", "#77648a", "#995d48"];
let state = {
    schema: 1,
    habits: [],
    logs: {},
    settings: { palette: "sage", group: false },
  },
  tab = "today",
  selected = C.today(),
  period = 30,
  filter = "all",
  db,
  saveQueue = Promise.resolve(),
  lastToday = C.today(),
  saveFailed = false, storageBlocked = false, pendingWrites = 0;
const id = () =>
  crypto.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
function openDB() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("core-personal", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("data");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function readDB() {
  return new Promise((resolve, reject) => {
    const r = db.transaction("data").objectStore("data").get("state");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function save() {
  if(storageBlocked)return Promise.resolve(false);
  const copy = JSON.parse(JSON.stringify(state));
  if(!C.valid(copy)){saveFailed=true;toast("Данные не прошли проверку. Сохраните резервную копию.");return Promise.resolve(false);}
  pendingWrites++;
  document.documentElement.dataset.saveStatus="pending";
  saveQueue = saveQueue
    .catch(() => {})
    .then(
      () =>
        new Promise((resolve, reject) => {
          const tx = db.transaction("data", "readwrite");
          tx.objectStore("data").put(copy, "state");
          tx.oncomplete = () => {saveFailed=false;resolve(true);};
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error);
        }),
    )
    .catch((e) => {
      saveFailed=true;
      toast("Ошибка сохранения. Экспортируйте резервную копию.");
      console.error(e);
      return false;
    }).finally(()=>{pendingWrites--;if(!pendingWrites)document.documentElement.dataset.saveStatus=saveFailed?"error":"saved";});
  return saveQueue;
}
window.addEventListener("beforeunload",e=>{if(pendingWrites||saveFailed){e.preventDefault();e.returnValue="";}});
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => e.classList.remove("show"), 2800);
}
function theme() {
  const p = palettes[state.settings.palette];
  [
    "bg",
    "surface",
    "ink",
    "muted",
    "accent",
    "soft",
    "mid",
    "line",
    "gold",
  ].forEach((k, i) =>
    document.documentElement.style.setProperty("--" + k, p[i]),
  );
  $("meta[name=theme-color]").content = p[0];
}
const fmt = (d, opts) => C.parse(d).toLocaleDateString("ru-RU", opts);
const short = (d) => fmt(d, { day: "numeric", month: "short" });
const kind = (h,d) => C.config(h,d)?.type || h.type;
const measure = (h,d) => ({type:kind(h,d),unit:C.config(h,d)?.unit ?? h.unit});
const unit = (h, v) =>
  h.type === "duration"
    ? `${v} мин`
    : h.type === "count"
      ? `${v} ${h.unit || "ед."}`
      : `${v} выполн.`;
const ratio = (a) => C.pct(a.done, a.total);
const score = (p) => (p === null ? "—" : p + "%");
function luminance(rgb){return rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);}
const rgb = hex => hex.slice(1).match(/../g).map(x=>parseInt(x,16));
function heatColor(p){
  if(p===null)return "var(--ink)";
  const palette=palettes[state.settings.palette], f=p/100, bg=rgb(palette[4]).map((v,i)=>v*f+rgb(palette[5])[i]*(1-f));
  const L=luminance(bg), dark=luminance(rgb(palette[2]));
  return 1.05/(L+.05)> (Math.max(L,dark)+.05)/(Math.min(L,dark)+.05) ? "white" : "var(--ink)";
}
function animateScore(el,old){
  if(!el||!/^\d+%$/.test(old||"")||!/^\d+%$/.test(el.textContent)||old===el.textContent)return;
  const start=parseInt(old),end=parseInt(el.textContent),at=performance.now();
  function tick(now){if(!el.isConnected)return;const p=Math.min(1,(now-at)/280);el.textContent=Math.round(start+(end-start)*(1-(1-p)**3))+"%";if(p<1)requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}
function btn(action, label, body, cls = "") {
  return `<button class="${cls}" data-action="${action}" aria-label="${esc(label)}">${body}</button>`;
}
function setValue(h, d, n) {
  if (storageBlocked || d > C.today() || !C.active(h, d) || (h.archived && d === h.archived)) return;
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return;
  state.logs[h.id] ??= {};
  state.logs[h.id][d] =
    kind(h,d) === "check" ? Number(v > 0) : Math.round(v * 100) / 100;
  save();
  render();
}
function motionKey(el) {
  const habit = el.closest(".habit");
  if(habit) return habit.querySelector(".habitname").dataset.action + ":" + (el.matches(".weekly-progress i") ? "week"+[...el.parentNode.children].indexOf(el) : el.matches(".progress i") ? "progress" : "action");
  const day = el.closest(".day");
  if(day) return day.dataset.action;
  const bar = el.closest(".barcol");
  return bar ? "bar:"+bar.title.split(":")[0] : "";
}
const scrollPositions={today:0,progress:0};
function render() {
  if(storageBlocked)return;
  const oldTab = app.dataset.tab;
  const oldPeriod=app.dataset.period;
  const oldFilter=app.dataset.filter;
  const oldDate=app.dataset.date;
  if(oldTab && oldTab!==tab) scrollPositions[oldTab]=window.scrollY;
  const previous = new Map([...app.querySelectorAll(".check,.quick,.progress i,.weekly-progress i,.barfill,.day em i")].map(el => [motionKey(el),{cls:el.className, width:el.style.width, height:el.style.height, text:el.textContent}]));
  const oldScore = app.querySelector(".hero .big")?.textContent;
  const oldCards=new Map([...app.querySelectorAll(".habit .habitname")].map(el=>[el.dataset.action,el.closest(".habit").classList.contains("is-done")]));
  const oldRing=app.querySelector(".week-ring-fill")?.getAttribute("stroke-dasharray");
  const oldTicks = [...app.querySelectorAll(".dial-tick")].map(x=>x.classList.contains("lit"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  theme();
  $("#nav").innerHTML =
    btn(
      "today",
      "Сегодня",
      icon("today") + "Сегодня",
      tab === "today" ? "active" : "",
    ) +
    btn("new", "Новая привычка", icon("plus"), "add") +
    btn(
      "progress",
      "Прогресс",
      icon("chart") + "Прогресс",
      tab === "progress" ? "active" : "",
    );
  app.innerHTML = tab === "today" ? todayView() : progressView();
  app.dataset.tab = tab;
  app.dataset.period=String(period);app.dataset.filter=filter;app.dataset.date=selected;
  if(oldTab && oldTab!==tab)window.scrollTo(0,scrollPositions[tab]);
  if (!reduced && oldTab === tab && tab === "today") {
    const ease = "cubic-bezier(.22,1,.36,1)";
    for (const el of app.querySelectorAll(".check,.quick,.progress i,.weekly-progress i,.barfill,.day em i")) {
      const old = previous.get(motionKey(el));
      if (!old) continue;
      if (el.matches(".check") && old.cls !== el.className) {
        el.querySelector("span").animate([{transform:"scale(.78)"},{transform:"scale(1.08)",offset:.65},{transform:"scale(1)"}],{duration:320,easing:ease});
        if(el.classList.contains("done")) el.querySelector("svg").animate([{strokeDashoffset:24,opacity:0},{strokeDashoffset:0,opacity:1}],{duration:350,easing:ease});
      } else if (el.matches(".barfill") && old.height !== el.style.height) {
        el.animate([{height:old.height},{height:el.style.height}],{duration:450,easing:ease});
      } else if (el.style.width && old.width !== el.style.width) {
        el.animate([{width:old.width},{width:el.style.width}],{duration:450,easing:ease});
      } else if (el.matches(".weekly-progress i") && old.cls !== el.className) {
        el.animate([{opacity:.3,transform:"scaleX(.55)"},{opacity:1,transform:"scaleX(1)"}],{duration:300,easing:ease});
      }
    }
    [...app.querySelectorAll(".dial-tick")].forEach((el,i)=>{if(oldTicks[i]!==undefined && oldTicks[i]!==el.classList.contains("lit")) el.animate([{opacity:.3},{opacity:1}],{duration:300,delay:Math.min(180,i*3),easing:ease});});
    const big = app.querySelector(".hero .big");
    animateScore(big,oldScore);
    const ring=app.querySelector(".week-ring-fill");if(ring&&oldRing&&oldRing!==ring.getAttribute("stroke-dasharray"))ring.animate([{strokeDasharray:oldRing},{strokeDasharray:ring.getAttribute("stroke-dasharray")}],{duration:420,easing:ease});
    for(const el of app.querySelectorAll(".habit .habitname")){const card=el.closest(".habit"),old=oldCards.get(el.dataset.action);if(old!==undefined&&old!==card.classList.contains("is-done"))card.animate([{opacity:.78},{opacity:1}],{duration:230,easing:ease});}
  } else if(!reduced && oldTab && oldTab !== tab) {
    app.animate([{opacity:.55,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:220,easing:"cubic-bezier(.2,.8,.2,1)"});
  }
  if(!reduced && oldTab===tab && tab==="progress" && (oldPeriod!==String(period)||oldFilter!==filter)) {
    app.querySelectorAll(".chart button:not([style*='opacity:0'])").forEach((el,i)=>el.animate([{transform:"scaleY(.1)",opacity:.25},{transform:"scaleY(1)",opacity:1}],{duration:320,delay:Math.min(i*9,100),easing:"cubic-bezier(.22,1,.36,1)"}));
  }
  if(!reduced && oldTab===tab && tab==="today" && oldDate && oldDate!==selected)app.querySelector(".list")?.animate([{opacity:.5,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});
  const heat = app.querySelector(".heat");
  if (heat) heat.style.setProperty("--heat-weeks", heat.children.length / 7);
}
function header(title) {
  return `<header>${title ? `<h1>${title}</h1>` : '<div><div class="brand">core<i>.</i></div></div>'}${btn("settings", "Настройки", icon("settings"), "iconbtn")}</header>`;
}
function todayView() {
  const now = C.today(),
    week = C.range(C.monday(selected), 7),
    a = C.daily(state, selected),
    hs = state.habits.filter((h) => C.scheduled(h, selected)),
    wh = state.habits.filter(
      (h) =>
        C.active(h, selected) && C.config(h, selected).schedule === "weekly",
    );
  const daynames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  let html =
    header("") +
    `<div class="row between date-heading"><div><h2>${esc(fmt(selected,{day:"numeric",month:"long"}))}</h2><div class="muted">${esc(fmt(selected,{weekday:"long",year:"numeric"}))}</div></div><div class="row date-controls">${btn("prevweek","Предыдущая неделя",icon("left"))}${selected!==now?btn("now","Вернуться к сегодняшнему дню","Сегодня","smallbutton"):""}${btn("nextweek","Следующая неделя",icon("right"))}</div></div><div class="week">${week.map((d,i)=>{
      const f=C.activityFraction(state,d), p=f===null?null:Math.round(f*100), activity=C.activeCount(state,d);
      return `<button class="day ${d===selected?"selected":""} ${p===null?"no-plan":""}" data-action="date:${d}" ${d>now?"disabled":""} aria-label="${short(d)} · активность ${score(p)}"><span>${daynames[i]}</span><b>${C.parse(d).getDate()}</b><em><i style="width:${d>now?0:p===null?0:p}%"></i></em></button>`;
    }).join("")}</div><div class="calendar-key muted">Полоска — доля привычек с отметкой</div>${planHero(selected)}<div class="row between section"><h2>Привычки</h2></div>`;
  if (!state.habits.some(h=>(hs.includes(h)||wh.includes(h))&&(!h.archived||selected<h.archived)))
    html += `<div class="empty">${state.habits.length ? "На этот день нет запланированных привычек." : "Начните с одного маленького действия."}<br><button class="primary" data-action="new" style="margin-top:14px">Создать привычку</button></div>`;
  const all = state.habits.filter(h => (hs.includes(h) || wh.includes(h)) && (!h.archived || selected < h.archived));
  const renderRows = list => list.map(h => habitRow(h, selected, wh.includes(h))).join("");
  if (all.length) html += `<div class="list">${renderRows(all)}</div>`;
  return html;
}
const planPct = x=>x===null?null:Math.round(x*100);
const displayAmount = n=>String(Math.round(n*100)/100).replace(".",",");
function planHero(d){
 const dp=C.dayProgress(state,d),wp=C.weekProgress(state,d),n=C.activeCount(state,d);
 const day=planPct(dp),week=planPct(wp);
 return `<div class="hero core-hero dual-hero"><div class="core-dial" role="img" aria-label="День: ${score(day)}; неделя: ${score(week)}; привычек с активностью: ${n}"><svg viewBox="0 0 160 160" aria-hidden="true"><circle class="week-ring-track" cx="80" cy="80" r="72"/><circle class="week-ring-fill" cx="80" cy="80" r="72" pathLength="100" stroke-dasharray="${(wp||0)*100} 100" transform="rotate(-90 80 80)" style="opacity:${wp>0?1:0}"/>${Array.from({length:48},(_,i)=>`<line class="dial-tick ${dp!==null&&i<Math.round(dp*48)?"lit":""}" x1="80" x2="80" y1="22" y2="${i%4===0?34:30}" transform="rotate(${i*7.5} 80 80)"/>`).join("")}</svg><div class="dial-label"><div class="big">${n}</div><span>${d===C.today()?"СЕГОДНЯ":"ЗА ДЕНЬ"}</span></div></div><div class="hero-summary"><div class="eyebrow plan-key"><i></i>День</div><b>${score(day)}</b><div class="week-summary"><div class="eyebrow plan-key week-key"><i></i>Неделя</div><b>${score(week)}</b></div></div></div>`;
}
function habitRow(h,d,w=false){
 const v=C.config(h,d),n=C.val(state,h,d),type=kind(h,d),m=measure(h,d),wa=w?C.weekAmount(state,h,d):null,wk=w&&!wa?C.weekly(state,h,d):null;
 const suffix=type==="duration"?" мин":type==="count"?" "+(m.unit||"ед."):" раз";
 const actual=wa?wa.actual:wk?wk.count:n, goal=wa?wa.goal:wk?wk.goal:v.goal;
 const p=C.fraction(actual,goal)||0,done=p>=1;
 const label=w?(wk?`${wk.count} / ${wk.goal} дн. · неделя${type!=="check"?` · ${unit(m,n)} сегодня`:""}`:`${displayAmount(actual)} / ${displayAmount(goal)}${suffix} · неделя`):type==="check"?(n>0?"Выполнено":"На сегодня"):`${displayAmount(n)} / ${displayAmount(goal)}${suffix} · день`;
 const checked=n>0;
 return `<div class="habit ${done?"is-done":""}"><div class="glyph" style="color:${colors[h.color]||"var(--accent)"}">${icon(h.icon)}</div><button class="habitname" data-action="entry:${h.id}"><strong>${esc(h.name)}</strong><small>${esc(label)}</small>${w||type!=="check"?`<div class="progress"><i style="width:${p*100}%"></i></div>`:""}</button>${type==="check"?btn("toggle:"+h.id,"Отметить "+h.name,`<span>${icon("check")}</span>`,"check "+(checked?"done":"")):btn("inc:"+h.id,"Добавить "+v.step,`+${v.step}${type==="duration"?" м":""}`,"quick")}</div>`;
}
const numericDate=d=>fmt(d,{day:"2-digit",month:"2-digit"}).replace(/\.$/,"");
const intervalLabel=x=>x.from===x.to?short(x.from):short(x.from)+" — "+short(x.to);
function analyticsBars(series,mini=false,actual=false){
  if(!series.some(x=>x.p!==null))return mini?'<span class="mini-empty muted">—</span>':'<div class="analytics-empty muted">'+(period===7?'Нет дневных данных':'Пока нет данных за этот период')+'</div>';
  const max=actual?Math.max(1,...series.map(x=>x.p||0)):1;
  const labels=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
  return '<div class="analytics-chart '+(mini?'mini-chart':'')+'">'+(mini?'':'<div class="analytics-axis"><span>'+ (actual?displayAmount(max):'100%')+'</span><span>'+(actual?displayAmount(max/2):'50%')+'</span><span>'+(actual?'0':'0%')+'</span></div>')+'<div class="analytics-bars '+(mini?'mini-bars':'')+'" '+(mini?'role="img" aria-label="Динамика"':'aria-label="Динамика выполнения целей"')+'>'+series.map((x,i)=>{
    const p=x.p===null?null:Math.round(x.p/max*100),lab=period===7?labels[i]:numericDate(x.from),value=x.p===null?(x.future?"Будущий период":"Нет данных"):actual?displayAmount(x.p):score(p);
    const label=intervalLabel(x)+" · "+value+(x.open?" · в процессе":"");
    const tag=mini?"div":"button";
    return '<'+tag+' class="analytics-column '+(x.open?'provisional ':'')+(x.future?'future':'')+'" '+(mini?'':'type="button" data-chart-tip="'+esc(label)+'" aria-label="'+esc(label)+'"')+' title="'+esc(label)+'">'+(mini?'':'<span class="bar-value">'+(series.length>8||p===null?'':value)+'</span>')+'<div class="analytics-track"><i style="height:'+(p===null?0:Math.max(p,1))+'%;visibility:'+(p===null?'hidden':'visible')+'"></i></div>'+(mini?'':'<span class="bar-date">'+esc(series.length>8&&i%2!==0?'':lab)+'</span>')+'</'+tag+'>';
  }).join('')+'</div>'+(mini?'':'<div class="chart-tip muted" aria-live="polite">Нажмите на столбец для подробностей</div>')+'</div>';
}
function planFacts(data){
 return data.totals.map(g=>displayAmount(g.actual)+' / '+displayAmount(g.goal)+(g.type==="check"?' дн.':g.type==="duration"?' мин':' '+(g.unit||'ед.'))).join(' · ');
}
function currentFacts(h,data){
 if(data.todayGoal){const g=data.todayGoal;return g.actual>=g.goal?'Сегодня: выполнено':g.type==="check"?'Сегодня: ещё не выполнено':'Сегодня: '+displayAmount(g.actual)+' / '+displayAmount(g.goal)+(g.type==="duration"?' мин':' '+(g.unit||'ед.'));}
 if(data.currentGoal){const g=data.currentGoal;return 'Текущая неделя: '+displayAmount(g.actual??g.count)+' / '+displayAmount(g.goal);}
 return data.hasOpen?'Неделя в процессе':'';
}
function historyText(data){
 return data.p===null?'Нет завершённых целей':planFacts(data)+' · '+score(planPct(data.p));
}
function habitTotals(h,from,to){
 const amounts=new Map();
 for(const [d,n] of Object.entries(state.logs[h.id]||{})){
  if(d<from||d>to||!C.config(h,d))continue;
  const m=measure(h,d),key=JSON.stringify(m);amounts.set(key,(amounts.get(key)||0)+n);
 }
 return [...amounts].map(([k,n])=>{const m=JSON.parse(k);return m.type==="duration"&&n>=60?Math.floor(n/60)+" ч "+displayAmount(n%60)+" мин":unit(m,n);}).join(" · ")||unit(measure(h,C.today()),0);
}
function individualSeries(h,now,data){
 if(period!==7)return {series:data.series,actual:false};
 const values=new Map(data.actualDays.map(x=>[x.d,x.value]));
 // Daily mini-bars show activity for weekly habits, not an artificial daily target.
 const flexible=data.actualDays.some(x=>C.active(h,x.d)&&C.config(h,x.d).schedule==="weekly");
 return flexible?{series:data.series.map(x=>({...x,p:x.future?null:values.get(x.from)||0})),actual:true}:{series:data.series,actual:false};
}
function activityCalendar(hs,now){
 const {from,to}=C.analyticsRange(now,period),start=C.monday(from);
 const dates=C.range(start,Math.round((C.parse(C.add(C.monday(to),6))-C.parse(start))/86400000)+1);
 const {days:elapsed,count}=C.activityDays(state,now,period,hs);
 const months=period===90?'<div class="heat-months" style="grid-template-columns:repeat('+Math.ceil(dates.length/7)+',minmax(0,1fr))">'+dates.filter((d,i)=>i%7===0).map((d,i)=>{const candidate=C.range(d,7).find(x=>x>=from&&x<=to&&C.parse(x).getDate()===1);return candidate?'<span style="grid-column:'+(i+1)+'">'+esc(fmt(candidate,{month:"short"}))+'</span>':'';}).join('')+'</div>':'';
 return '<div class="panel activity-panel"><div class="row between"><h2>Активность</h2><span class="muted">'+count+' из '+elapsed.length+' дн.</span></div>'+months+'<div class="heat-wrap '+(period===90?'heat-wrap-long':'')+'"><div class="heat-labels">'+["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="heat '+(period===90?'heat-long':'')+'">'+dates.map(d=>{
 const available=C.activityAvailable(state,d,hs),disabled=d<from||d>now||d>to||!available,p=disabled?null:planPct(C.activityFraction(state,d,hs));
 return '<button '+(disabled?'disabled':'')+' data-action="inspect:'+d+'" title="'+short(d)+': '+score(p)+'" aria-label="'+short(d)+': '+score(p)+'" class="'+(d===now?'heat-today':'')+'" style="opacity:'+(disabled?.15:p===null?.42:1)+';background:'+(p===null?'var(--line)':'color-mix(in srgb,var(--accent) '+p+'%,var(--soft))')+';color:'+heatColor(p)+'">'+(period===90?'':C.parse(d).getDate())+'</button>';
 }).join('')+'</div></div><div class="legend muted">Меньше '+[10,35,65,100].map(p=>'<i style="background:color-mix(in srgb,var(--accent) '+p+'%,var(--soft))"></i>').join('')+' Больше</div></div>';
}
function progressView(){
 const now=C.today(),{from,to}=C.analyticsRange(now,period),hs=state.habits.filter(h=>h.versions.some(v=>v.from<=now)&&(!h.archived||h.archived>=from));
 const series=C.analyticsSeries(state,now,period,hs);
 const closed=series.filter(x=>!x.open&&!x.future&&x.p!==null),diff=closed.length>1?Math.round((closed[closed.length-1].p-closed[0].p)*100):null;
 const heading=period===7?"Дневная динамика":"Недельная динамика";
 return header("Прогресс")+'<div class="segments">'+[[7,"Неделя"],[30,"Месяц"],[90,"3 месяца"]].map(([n,label])=>btn("period:"+n,label,label,period===n?"active":"")).join('')+'</div><div class="analytics-range muted">'+esc(short(from)+' — '+short(to))+'<small>Данные по '+esc(short(now))+'</small></div><div class="panel plan-panel"><div class="row between"><h2>'+heading+'</h2><button class="plan-info" data-action="planhelp" aria-label="Как считается прогресс">ⓘ</button></div>'+analyticsBars(series)+(period===7?'':'<div class="analytics-note muted">Полные недели, включая границы месяцев</div>')+(series.some(x=>x.open&&!x.future&&x.p!==null)?'<div class="analytics-note muted">Контур — '+(period===7?'сегодня':'текущая неделя: '+esc(intervalLabel(series.find(x=>x.open))))+'</div>':'')+(diff===null?'':'<div class="analytics-note muted">'+(diff>0?'+':'')+diff+' п.п. между завершёнными '+(period===7?'днями':'неделями')+'</div>')+'</div>'+activityCalendar(hs,now)+'<div class="section"><h2>Мои привычки</h2></div><div class="list">'+(hs.length?hs.map(h=>{
 const data=C.analyticsHabit(state,h,now,period),p=planPct(data.p),mini=individualSeries(h,now,data);
 return '<button class="habit analytics-habit" data-action="filterhabit:'+esc(h.id)+'"><div class="analytics-habit-head"><span class="glyph" style="color:'+(colors[h.color]||"var(--accent)")+'">'+icon(h.icon)+'</span><strong>'+esc(h.name)+'</strong>'+icon("right")+'</div><div class="analytics-habit-body"><div class="analytics-result"><b>'+esc(habitTotals(h,from,now))+'</b><small>'+esc(historyText(data))+'</small>'+(currentFacts(h,data)?'<small class="current-facts">'+esc(currentFacts(h,data))+'</small>':'')+'</div>'+analyticsBars(mini.series,true,mini.actual)+'</div></button>';
 }).join(''):'<div class="empty">Здесь появятся ваши результаты.</div>')+'</div>';
}
function habitAnalytics(h){
 const now=C.today(),{from,to}=C.analyticsRange(now,period),data=C.analyticsHabit(state,h,now,period),mini=individualSeries(h,now,data),p=planPct(data.p);
 show('<h2>'+esc(h.name)+'</h2><div class="muted">'+short(from)+' — '+short(to)+'</div><div class="analytics-detail"><div><span class="muted">Фактический результат</span><h2>'+esc(habitTotals(h,from,now))+'</h2></div><div><span class="muted">Завершённые цели</span><h2>'+score(p)+'</h2><small>'+esc(planFacts(data))+'</small></div></div>'+(currentFacts(h,data)?'<div class="analytics-note muted">'+esc(currentFacts(h,data))+'</div>':'')+'<div class="panel"><h2>'+ (mini.actual?'Активность по дням':'Динамика')+'</h2>'+analyticsBars(mini.series,false,mini.actual)+(data.hasOpen?'<p class="muted">Текущая гибкая неделя не входит в итоговый процент.</p>':'')+'</div>'+activityCalendar([h],now));
}
let sheetClosing = false, sheetReturn = null, pendingImport = null;
function show(html, back = false) {
  const wasOpen = modal.open;
  sheetClosing = false;
  modal.classList.remove("closing");
  const heading = html.match(/^<h2>(.*?)<\/h2>/s);
  const title = heading ? heading[1] : "";
  const content = heading ? html.slice(heading[0].length) : html;
  modal.setAttribute("aria-labelledby","sheet-title");
  modal.innerHTML = `<div class="sheet-handle" aria-hidden="true"></div><div class="sheet-header">${back?btn("settings","Назад к настройкам",icon("left"),"sheet-back"):""}<h2 id="sheet-title" tabindex="-1">${title}</h2>${btn("close","Закрыть",icon("close"),"sheet-close")}</div><div class="sheet-body">${content}</div>`;
  if (!wasOpen) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector("#sheet-title").focus({preventScroll:true});
  if(wasOpen && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    modal.querySelector(".sheet-body").animate([{opacity:.55,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});
}
function close(immediate=false) {
  if(!modal.open || (sheetClosing && !immediate)) return;
  pendingImport = null;
  sheetReturn = null;
  if(immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) { sheetClosing=false;modal.classList.remove("closing");modal.close(); return; }
  sheetClosing = true;
  modal.classList.add("closing");
  setTimeout(()=>{if(sheetClosing){modal.close();modal.classList.remove("closing");sheetClosing=false;}},180);
}
modal.addEventListener("cancel",e=>{e.preventDefault();close();});
modal.addEventListener("click",e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)close();}});
function formHabit(h) {
  const today=C.today();
  const v=h?C.config(h,today):{goal:1,step:1,schedule:"daily",days:[0,1,2,3,4,5,6],frequency:2};
  const original=h?measure(h,today):{type:"check",unit:""};
  const types=[["check","Галочка"],["count","Количество"],["duration","Минуты"]];
  const symbols={star:"Звезда",book:"Книга",body:"Спорт",time:"Время",water:"Вода",leaf:"Здоровье",brain:"Развитие",check:"Галочка"};
  show(`<h2>${h?"Редактирование":"Новая привычка"}</h2><form id="habitform" class="habit-form"><label for="habit-name">Название</label><input id="habit-name" name="name" required maxlength="70" placeholder="Например, кардио" value="${esc(h?.name)}"><label>Как измерять?</label><div class="form-choices">${types.map(([k,n])=>`<label><input type="radio" name="type" value="${k}" ${original.type===k?"checked":""}><span>${n}</span></label>`).join("")}</div><div id="quantity"><label for="habit-goal" id="goal-label">Цель за день</label><input id="habit-goal" name="goal" type="number" inputmode="decimal" min=".01" step=".01" value="${v.goal}"><div id="unit"><label>Единица измерения</label><input name="unit" maxlength="24" placeholder="страниц" value="${esc(original.unit)}"></div></div><label>Как часто?</label><div class="form-choices">${[["daily","Ежедневно"],["days","По дням"],["weekly","За неделю"]].map(([k,n])=>`<label><input type="radio" name="schedule" value="${k}" ${v.schedule===k?"checked":""}><span>${n}</span></label>`).join("")}</div><div id="days"><label>Дни недели</label><div class="dayspick">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map((x,i)=>`<label><input type="checkbox" name="days" value="${i}" ${v.days.includes(i)?"checked":""}><span>${x}</span></label>`).join("")}</div></div><div id="weekly-volume"><label for="weekly-target" id="weekly-label">Цель на неделю</label><input id="weekly-target" name="weeklyTarget" type="number" inputmode="decimal" min=".01" step=".01" value="${v.weeklyTarget??(original.type==="check"?v.frequency:v.goal*v.frequency)}"></div><div id="legacy-week"><label><input type="checkbox" name="legacy" ${h&&v.schedule==="weekly"&&v.weeklyTarget===undefined?"checked":""}> Сохранить прежнюю норму по дням</label></div><div id="freq"><label>Дней в неделю</label><div class="form-choices frequency">${Array.from({length:7},(_,i)=>`<label><input type="radio" name="frequency" value="${i+1}" ${v.frequency===i+1?"checked":""}><span>${i+1}</span></label>`).join("")}</div></div><p id="type-note" class="notice" hidden>Новый тип применяется с сегодняшнего дня. Прошлая история сохраняется. Сегодняшняя запись будет сброшена при смене типа или единицы.</p><div class="form-appearance"><div id="step-wrap"><label>Шаг быстрого добавления</label><input name="step" type="number" inputmode="decimal" min=".01" step=".01" value="${v.step}"></div><label>Иконка</label><div class="symbol-picker">${Object.entries(symbols).map(([k,n])=>`<label title="${n}"><input type="radio" name="icon" value="${k}" aria-label="${n}" ${(h?.icon||"star")===k?"checked":""}><span>${icon(k)}</span></label>`).join("")}</div><label>Цвет</label><div class="color-picker">${colors.map((color,i)=>`<label><input type="radio" name="color" value="${i}" aria-label="${["Зелёный","Песочный","Синий","Лавандовый","Терракота"][i]}" ${(h?.color??0)===i?"checked":""}><span style="--choice-color:${color}">${icon("check")}</span></label>`).join("")}</div></div><div class="actions"><button type="submit" class="primary full">Сохранить</button></div>${h?`<div class="habit-destructive"><button type="button" class="smallbutton" data-action="archive:${h.id}">В архив</button><button type="button" class="danger" data-action="deletehabit:${h.id}">Удалить привычку</button></div>`:""}</form>`);
  const f=$("#habitform");
  let lastType=original.type;
  function fields(){
    const t=f.elements.type.value,q=f.elements.schedule.value;
    if(t!==lastType){f.elements.goal.value=t==="duration"?30:1;f.elements.step.value=t==="duration"?5:1;lastType=t;}
    const legacy=q==="weekly"&&!!h&&v.schedule==="weekly"&&v.weeklyTarget===undefined&&f.elements.legacy.checked;
    $("#legacy-week").hidden=!(q==="weekly"&&h&&v.schedule==="weekly"&&v.weeklyTarget===undefined);
    $("#quantity").hidden=t==="check"||(q==="weekly"&&!legacy);
    $("#unit").hidden=t!=="count";if(t==="count"&&q==="weekly"&&!legacy)$("#quantity").hidden=false;
    $("#habit-goal").hidden=q==="weekly"&&!legacy;$("#goal-label").hidden=q==="weekly"&&!legacy;
    $("#step-wrap").hidden=t==="check";$("#days").hidden=q!=="days";$("#freq").hidden=!legacy;
    $("#weekly-volume").hidden=q!=="weekly"||legacy;
    $("#weekly-label").textContent=t==="check"?"Дней за неделю (1–7)":t==="duration"?"Минут за неделю":"Количество за неделю";
    const wt=f.elements.weeklyTarget;wt.min=t==="check"?"1":".01";wt.step=t==="check"?"1":".01";wt.max=t==="check"?"7":"";
    if(t==="check"&&Number(wt.value)>7)wt.value="4";
    for(const el of f.querySelectorAll('input[type=number]'))el.disabled=!!el.closest('[hidden]');
    $("#goal-label").textContent=t==="duration"?"Минут за день":"Количество за день";
    $("#type-note").hidden=!h||(t===original.type&&(t!=="count"||(f.elements.unit.value.trim()||"ед.")===(original.unit||"ед.")));
  }
  f.onchange=fields;fields();
  f.onsubmit=e=>{
    e.preventDefault();const fd=new FormData(f),type=fd.get("type"),schedule=fd.get("schedule"),days=fd.getAll("days").map(Number),legacy=schedule==="weekly"&&!$("#legacy-week").hidden&&f.elements.legacy.checked,weeklyTarget=schedule==="weekly"&&!legacy?Number(fd.get("weeklyTarget")):undefined,goal=type==="check"||weeklyTarget!==undefined?1:Number(fd.get("goal")),step=type==="check"?1:Number(fd.get("step")),unitName=type==="count"?String(fd.get("unit")||"").trim()||"ед.":"";
    if(!fd.get("name").trim()||!Number.isFinite(goal)||goal<=0||!Number.isFinite(step)||step<=0||(schedule==="days"&&!days.length)||(weeklyTarget!==undefined&&(!Number.isFinite(weeklyTarget)||weeklyTarget<=0||(type==="check"&&(!Number.isInteger(weeklyTarget)||weeklyTarget>7))))){toast("Проверьте цель и расписание");return;}
    const changed=h&&(type!==original.type||(type==="count"&&unitName!==(original.unit||"ед.")));
    if(changed&&C.val(state,h,today)>0&&!confirm("Тип или единица изменились. Сбросить сегодняшнюю запись? Прошлые дни сохранятся."))return;
    const item=h||{id:id(),type,versions:[]};
    if(h) item.versions=item.versions.map(x=>({...x,type:x.type||h.type,unit:x.unit??h.unit??""}));
    Object.assign(item,{type,unit:unitName,name:fd.get("name").trim(),icon:fd.get("icon")||"star",color:Number(fd.get("color"))});
    const next={from:today,type,unit:unitName,goal,step,schedule,days,frequency:Number(fd.get("frequency"))||2,...(weeklyTarget!==undefined?{weeklyTarget}:{})};
    const same=h&&type===(v.type||original.type)&&unitName===(v.unit??original.unit??"")&&goal===v.goal&&step===v.step&&schedule===v.schedule&&weeklyTarget===v.weeklyTarget&&(schedule!=="days"||JSON.stringify([...days].sort())===JSON.stringify([...v.days].sort()))&&(schedule!=="weekly"||weeklyTarget!==undefined||next.frequency===v.frequency);
    if(!same)item.versions=item.versions.filter(x=>x.from!==today).concat(next);
    if(changed&&state.logs[item.id])delete state.logs[item.id][today];
    if(!h)state.habits.push(item);
    save();render();if(sheetReturn==="manage")manageHabits(false);else close();
  };
}
function entry(h) {
  const d = selected,
    v = C.config(h, d),
    n = C.val(state, h, d);
  show(
    `<h2>${esc(h.name)}</h2><div class="muted">${short(d)} · ${v.weeklyTarget!==undefined?`За неделю: ${esc(unit(measure(h,d),v.weeklyTarget))}`:`Цель: ${esc(unit(measure(h,d),v.goal))}`}</div>${kind(h,d) === "check" ? `<button class="primary full detail" data-action="toggleclose:${h.id}">${n ? "Снять отметку" : "Отметить выполнение"}</button>` : `<form id="entryform"><label>Результат ${kind(h,d) === "duration" ? "· минуты" : ""}</label><input name="value" type="number" min="0" step="0.01" required value="${n}"><div class="actions"><button type="button" class="secondary" data-action="close">Отмена</button><button class="primary">Сохранить</button></div></form>`}<button class="secondary full detail" data-action="edit:${h.id}">Настроить привычку</button>`,
  );
  if ($("#entryform"))
    $("#entryform").onsubmit = (e) => {
      e.preventDefault();
      setValue(h, d, Number(new FormData(e.target).get("value")));
      close();
    };
}
const settingsIcons = {
 list:"M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1",
 archive:"M4 8h16v13H4zM3 3h18v5H3zM10 12h4",
 download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
 upload:"M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"
};
function settingRow(action,label,glyph,meta="") {
 return btn(action,label,`<span class="setting-icon"><svg viewBox="0 0 24 24"><path d="${settingsIcons[glyph]}"/></svg></span><span class="setting-label">${esc(label)}</span>${meta!==""?`<span class="setting-meta">${esc(meta)}</span>`:""}${icon("right")}`,"setting-row");
}
function settings() {
  sheetReturn=null;
  const active=state.habits.filter(h=>!h.archived).length, archived=state.habits.length-active;
  show(`<h2>Настройки</h2><div class="settings-section"><div class="eyebrow">Оформление</div><div class="palette-grid">${Object.entries(palettes).map(([k,p])=>`<button class="palette-choice ${state.settings.palette===k?"active":""}" data-action="palette:${k}" aria-pressed="${state.settings.palette===k}"><span class="palette-preview" style="--preview:${p[4]};--preview-bg:${p[5]}"><i>${state.settings.palette===k?icon("check"):""}</i></span><span>${k[0].toUpperCase()+k.slice(1)}</span></button>`).join("")}</div></div><div class="settings-section"><div class="eyebrow">Привычки</div><div class="settings-group">${settingRow("manage","Управление привычками","list",active)}${settingRow("archiveview","Архив","archive",archived)}</div></div><div class="settings-section"><div class="eyebrow">Данные</div><div class="settings-group">${settingRow("export","Создать резервную копию","download")}${settingRow("importpick","Восстановить из копии","upload")}</div><input id="import" type="file" accept="application/json,.json" hidden><p class="notice settings-note">Данные хранятся на устройстве. Сохраняйте резервную копию.</p></div><div class="settings-footer"><div class="brand">core<i>.</i></div><span class="muted">Версия 1.7.1 RC1</span></div>`);
  $("#import").onchange=async e=>{
    try {
      const file=e.target.files[0]; if(!file)return;
      const x=JSON.parse(await file.text());
      if(!C.valid(x))throw Error("invalid");
      pendingImport=x;
      show(`<h2>Восстановить данные?</h2><p class="sheet-message">Резервная копия содержит ${x.habits.length} привычек. Текущие данные будут полностью заменены. Перед восстановлением можно сохранить свою копию.</p><button class="secondary full" data-action="export">Сохранить текущую копию</button><div class="actions"><button class="secondary" data-action="settings">Отмена</button><button class="primary" data-action="importconfirm">Восстановить</button></div>`,true);
    }catch{toast("Некорректная резервная копия");}
  };
}
function manageHabits(archived=false){
  sheetReturn=archived?"archiveview":"manage";
  const hs=state.habits.filter(h=>!!h.archived===archived);
  show(`<h2>${archived?"Архив":"Мои привычки"}</h2><div class="settings-group">${hs.map(h=>`<div class="manage-row"><span class="glyph" style="color:${colors[h.color]||"var(--accent)"}">${icon(h.icon)}</span><span class="manage-name">${esc(h.name)}</span>${btn((archived?"restore:":"edit:")+h.id,(archived?"Вернуть ":"Изменить ")+h.name,archived?"Вернуть":icon("right"),"smallbutton")}${archived?btn("deletehabit:"+h.id,"Удалить "+h.name,"Удалить","danger smallbutton"):""}</div>`).join("")||`<div class="sheet-empty">${archived?"Архив пуст. Здесь сохраняются завершённые привычки.":"Пока нет привычек."}</div>`}</div>${archived?"":`<button class="primary full detail" data-action="new">Добавить привычку</button>`}`,true);
}
function archiveConfirm(h){
  show(`<h2>В архив?</h2><p class="sheet-message">«${esc(h.name)}» исчезнет из активного списка. История сохранится, а привычку можно будет вернуть.</p><div class="actions"><button class="secondary" data-action="edit:${h.id}">Отмена</button><button class="primary destructive" data-action="archiveconfirm:${h.id}">В архив</button></div>`);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const [a, ...parts] = b.dataset.action.split(":"),
    arg = parts.join(":"),
    h = state.habits.find((x) => x.id === arg);
  switch (a) {
    case "today":
    case "progress":
      tab = a;
      render();
      break;
    case "new":
      formHabit();
      break;
    case "close":
      close();
      break;
    case "settings":
      pendingImport=null;
      settings();
      break;
    case "manage":
      manageHabits(false);
      break;
    case "archiveview":
      manageHabits(true);
      break;
    case "importpick":
      $("#import")?.click();
      break;
    case "importconfirm":
      if(pendingImport && C.valid(pendingImport)){
        state=pendingImport; pendingImport=null; filter="all"; save().then(ok=>{if(ok)toast("Данные восстановлены");}); close(); render();
      }
      break;
    case "date":
      selected = arg;
      render();
      break;
    case "now":
      selected = C.today();
      render();
      break;
    case "prevweek":
      selected = C.add(selected, -7);
      render();
      break;
    case "nextweek":
      selected = [C.add(selected, 7), C.today()].sort()[0];
      render();
      break;
    case "toggle":
    case "toggleclose":
      if (h) setValue(h, selected, C.val(state, h, selected) ? 0 : 1);
      if (a === "toggleclose") close();
      break;
    case "inc":
      if (h)
        setValue(
          h,
          selected,
          C.val(state, h, selected) + C.config(h, selected).step,
        );
      break;
    case "entry":
      if (h) entry(h);
      break;
    case "edit":
      if (h) formHabit(h);
      break;
    case "deletehabit":
      if(h)show(`<h2>Удалить привычку?</h2><p class="sheet-message">«${esc(h.name)}» и вся её история будут удалены без возможности восстановления, кроме ранее сохранённой резервной копии.</p><div class="actions"><button class="secondary" data-action="${h.archived?"archiveview":"edit:"+h.id}">Отмена</button><button class="primary destructive" data-action="deleteconfirm:${h.id}">Удалить</button></div>`);
      break;
    case "deleteconfirm":
      if(h){state.habits=state.habits.filter(x=>x.id!==h.id);delete state.logs[h.id];if(filter==="h:"+h.id)filter="all";save();render();manageHabits(!!h.archived);toast("Привычка удалена");}
      break;
    case "archive":
      if(h) archiveConfirm(h);
      break;
    case "archiveconfirm":
      if (h) {
        h.archived = C.today();
        h.archiveInclusive = true;
        save();
        render();
        manageHabits(true);
      }
      break;
    case "restore":
      if (h) {
        if (h.archived && h.archived < C.today())
          (h.pauses ??= []).push({from: h.archiveInclusive ? C.add(h.archived,1) : h.archived, to: C.today()});
        delete h.archived;
        delete h.archiveInclusive;
        save();
        manageHabits(true);
        render();
      }
      break;
    case "period":
      period = Number(arg);
      render();
      break;
    case "filterhabit":
      {const h=state.habits.find(h=>h.id===arg);if(h)habitAnalytics(h);}
      break;
    case "planhelp":
      show(`<h2>Выполнение плана</h2><p class="sheet-message">Дневной график учитывает только привычки с дневным расписанием. Недельный график показывает долю полного недельного плана. Каждая привычка имеет одинаковый вес. График показывает полные недели на границах месяцев. Исторический итог гибких целей относит неделю к месяцу её воскресенья. Сегодня и текущая гибкая неделя не входят в исторический процент привычки. Текущий период выделен контуром.</p>`);
      break;
    case "inspect":
      if(modal.open)close(true);
      selected = arg;
      tab = "today";
      render();
      break;
    case "palette":
      state.settings.palette = arg;
      save();
      render();
      settings();
      break;
    case "export": {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(state, null, 2)], {
          type: "application/json",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "CORE-" + C.today() + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      break;
    }
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "filter") {
    filter = e.target.value;
    render();
  }
});
function refreshDate() {
  const n = C.today();
  if (n !== lastToday) {
    if (modal.open) close(true);
    if (selected === lastToday) selected = n;
    lastToday = n;
    render();
  }
}
document.addEventListener("visibilitychange", refreshDate);
setInterval(refreshDate, 30000);
async function setupUpdates() {
  try {
    let controlled = !!navigator.serviceWorker.controller;
    let reloadPending = false;
    async function reloadWhenSafe() {
      if (!reloadPending || modal.open || document.visibilityState !== "visible") return;
      reloadPending = false;
      await saveQueue;
      if(saveFailed || storageBlocked){reloadPending=true;return;}
      if (modal.open || document.visibilityState !== "visible") { reloadPending = true; return; }
      location.reload();
    }
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (controlled) { reloadPending = true; reloadWhenSafe(); }
      controlled = true;
    });
    modal.addEventListener("close", reloadWhenSafe);
    const registration = await navigator.serviceWorker.register("./sw.js", {updateViaCache:"none"});
    const check = () => {
      if(document.visibilityState === "visible") {
        reloadWhenSafe();
        registration.update().catch(()=>{});
      }
    };
    document.addEventListener("visibilitychange",check);
    window.addEventListener("pageshow",check);
    check();
  } catch(e) { console.error(e); }
}
(async () => {
  try {
    db = await openDB();
    const saved = await readDB();
    if (saved && C.valid(saved)) state = saved;
    else if (saved) {
      storageBlocked=true;
      app.innerHTML = `<div class="empty">Данные не прошли проверку. Они не изменены. Сохраните исходную копию для восстановления.<button id="recover-raw" class="primary full detail">Скачать исходные данные</button></div>`;
      $("#recover-raw").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(saved,null,2)],{type:"application/json"}));const link=document.createElement("a");link.href=url;link.download="CORE-recovery.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
      return;
    }
    render();
    if ("serviceWorker" in navigator) setupUpdates();
  } catch (e) {
    app.textContent =
      "Не удалось открыть локальное хранилище. Проверьте настройки браузера.";
    console.error(e);
  }
})();

document.addEventListener("click",e=>{const b=e.target.closest("[data-chart-tip]");if(!b)return;const chart=b.closest(".analytics-chart");chart.querySelector(".chart-tip").textContent=b.dataset.chartTip;chart.querySelectorAll("[data-chart-tip]").forEach(x=>x.classList.toggle("bar-selected",x===b));});
