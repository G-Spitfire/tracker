(function (g) {
  const date = (d) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  const parse = (s) => new Date(s + "T12:00:00");
  const add = (s, n) => {
    const x = parse(s);
    x.setDate(x.getDate() + n);
    return date(x);
  };
  const today = () => date(new Date());
  const monday = (s) => add(s, -((parse(s).getDay() + 6) % 7));
  const range = (s, n) => Array.from({ length: n }, (_, i) => add(s, i));
  const config = (h, d) =>
    [...(h.versions || [])].reverse().find((v) => v.from <= d);
  const active = (h, d) =>
    !!config(h, d) && (!h.archived || d < h.archived || (h.archiveInclusive === true && d === h.archived)) &&
    !(h.pauses || []).some(p => d >= p.from && d < p.to);
  const scheduled = (h, d) => {
    const v = config(h, d);
    return (
      active(h, d) &&
      v.schedule !== "weekly" &&
      (v.schedule === "daily" || v.days.includes((parse(d).getDay() + 6) % 7))
    );
  };
  const val = (s, h, d) => Number(s.logs[h.id]?.[d] || 0);
  const complete = (s, h, d) => {
    const v = config(h, d);
    return !!v && val(s, h, d) >= v.goal;
  };
  const weekly = (s, h, d) => {
    const start = monday(d);
    const eligible = range(start, 7).filter(x => active(h,x) && config(h,x).schedule === "weekly");
    const ds = eligible.filter(x => x <= d);
    const v = ds.length ? config(h, ds[ds.length - 1]) : null;
    return {
      count: ds.filter((x) => complete(s, h, x)).length,
      goal: v ? Math.min(v.frequency, eligible.length) : 0,
    };
  };
  const daily = (s, d, hs = s.habits) => {
    const list = hs.filter((h) => scheduled(h, d));
    return {
      done: list.filter((h) => complete(s, h, d)).length,
      total: list.length,
      volume: list.reduce((n,h)=>n+Math.min(1,val(s,h,d)/config(h,d).goal),0),
    };
  };
  const pct = (n, d) => (d ? Math.round((100 * n) / d) : null);
  const activity = (s,d,hs=s.habits) => {
    const a = daily(s,d,hs);
    const flexible = hs.filter(h => active(h,d) && config(h,d).schedule === "weekly" && complete(s,h,d)).length;
    return {done: a.done + flexible,total:a.total + flexible};
  };
  function stats(s, from, to, hs = s.habits, asOf = today()) {
    let volume = 0, volumeTotal = 0, weeklyDone=0, weeklyTotal=0;
    let done = 0,
      total = 0,
      streak = 0,
      best = 0,
      actions = 0;
    const days = [];
    for (let d = from; d <= to; d = add(d, 1)) {
      const a = daily(s, d, hs);
      done += a.done;
      total += a.total;
      volume += a.volume;
      volumeTotal += a.total;
      actions += a.done + hs.filter(h => active(h,d) && config(h,d).schedule === "weekly" && complete(s,h,d)).length;
      const act = activity(s,d,hs);
      days.push({ d, ...act, p: pct(act.done, act.total) });
      if (a.total) {
        streak = a.done === a.total ? streak + 1 : 0;
        best = Math.max(best, streak);
      }
    }
    for (let w = monday(from); w <= to; w = add(w, 7)) {
      const end = add(w, 6);
      if (end < from || end > to || end >= asOf) continue;
      for (const h of hs) {
        const x = weekly(s, h, end);
        if (x.goal) {
          weeklyDone += Math.min(x.count, x.goal);
          weeklyTotal += x.goal;
          done += Math.min(x.count, x.goal);
          total += x.goal;
        }
      }
    }
    return { done, total, p: pct(done, total), volumePct:pct(volume,volumeTotal), weeklyDone,weeklyTotal, best, actions, days };
  }
  // Normalized plan progress. Legacy flexible goals retain their distinct-day meaning.
  const fraction = (actual,goal) => goal>0 ? Math.max(0,Math.min(1,actual/goal)) : null;
  const mean = values => {const a=values.filter(x=>x!==null);return a.length?a.reduce((n,x)=>n+x,0)/a.length:null;};
  const dayProgress = (s,d,hs=s.habits) => mean(hs.filter(h=>scheduled(h,d)).map(h=>fraction(val(s,h,d),config(h,d).goal)));
  const activeCount = (s,d,hs=s.habits) => hs.filter(h=>config(h,d)&&val(s,h,d)>0).length;
  function weekAmount(s,h,d) {
    const v=config(h,d);
    if(!v||v.schedule!=="weekly"||v.weeklyTarget===undefined)return null;
    const ds=range(monday(d),7).filter(x=>active(h,x)&&config(h,x)===v);
    const check=(v.type||h.type)==="check";
    return {goal:check?Math.min(ds.length,Math.ceil(v.weeklyTarget*ds.length/7)):v.weeklyTarget*ds.length/7,
      actual:ds.filter(x=>x<=d).reduce((n,x)=>n+(check?Math.min(1,val(s,h,x)):val(s,h,x)),0)};
  }
  function weekHabit(s,h,d) {
    const groups=new Map();
    for(const x of range(monday(d),7)){
      if(!active(h,x))continue;
      const v=config(h,x);
      if(v.schedule!=="weekly"&&!scheduled(h,x))continue;
      if(!groups.has(v))groups.set(v,[]);
      groups.get(v).push(x);
    }
    let weighted=0,weight=0;
    for(const [v,ds] of groups){
      const elapsed=ds.filter(x=>x<=d);
      let goal,actual;
      if(v.schedule==="weekly"){
        if(v.weeklyTarget!==undefined){
          const check=(v.type||h.type)==="check";
          goal=check?Math.min(ds.length,Math.ceil(v.weeklyTarget*ds.length/7)):v.weeklyTarget*ds.length/7;
          actual=elapsed.reduce((n,x)=>n+(check?Math.min(1,val(s,h,x)):val(s,h,x)),0);
        }else{
          goal=Math.min(v.frequency,ds.length);
          actual=elapsed.filter(x=>complete(s,h,x)).length;
        }
      }else{
        goal=ds.length;
        actual=elapsed.reduce((n,x)=>n+fraction(val(s,h,x),v.goal),0);
      }
      if(goal>0){weighted+=fraction(actual,goal)*ds.length;weight+=ds.length;}
    }
    return weight?weighted/weight:null;
  }
  const weekProgress = (s,d,hs=s.habits) => mean(hs.map(h=>weekHabit(s,h,d)));
  function periodHabit(s,h,from,to) {
    let earned=0,weight=0;
    for(let start=monday(from);start<=to;start=add(start,7)){
      const groups=new Map();
      for(const d of range(start,7)){
        if(!active(h,d))continue;
        const v=config(h,d);
        if(v.schedule!=="weekly"&&!scheduled(h,d))continue;
        if(!groups.has(v))groups.set(v,[]);
        groups.get(v).push(d);
      }
      for(const [v,ds] of groups){
        const inside=ds.filter(d=>d>=from&&d<=to);
        if(!inside.length)continue;
        if(v.schedule!=="weekly"){
          earned+=inside.reduce((n,d)=>n+fraction(val(s,h,d),v.goal),0);
          weight+=inside.length;
        }else{
          const check=(v.type||h.type)==="check";
          const full=v.weeklyTarget!==undefined?(check?Math.min(ds.length,Math.ceil(v.weeklyTarget*ds.length/7)):v.weeklyTarget*ds.length/7):Math.min(v.frequency,ds.length);
          const target=full*inside.length/ds.length;
          const actual=inside.reduce((n,d)=>n+(v.weeklyTarget===undefined?Number(complete(s,h,d)):check?Math.min(1,val(s,h,d)):val(s,h,d)),0);
          earned+=fraction(actual,target)*inside.length;weight+=inside.length;
        }
      }
    }
    return weight?earned/weight:null;
  }
  const periodProgress=(s,from,to,hs=s.habits)=>mean(hs.map(h=>periodHabit(s,h,from,to)));
  // Calendar analytics: historical weekly scores never include an unfinished week.
  const monthStart=(d,offset=0)=>{const x=parse(d);return date(new Date(x.getFullYear(),x.getMonth()+offset,1));};
  function analyticsRange(now,period){
    if(period===7)return {from:monday(now),to:add(monday(now),6)};
    if(period===30)return {from:monthStart(now),to:add(monthStart(now,1),-1)};
    return {from:monthStart(now,-2),to:add(monthStart(now,1),-1)};
  }
  function analyticsWeeks(now,period){
    const {from,to}=analyticsRange(now,period),out=[];
    for(let start=monday(from);start<=to;start=add(start,7)){
      const end=add(start,6);
      out.push({from:start,to:end,open:start<=now&&end>=now,future:start>now,asOf:end<now?end:now,belongs:end>=from&&end<=to});
    }
    return out;
  }
  const activityAvailable=(s,d,hs=s.habits)=>hs.filter(h=>active(h,d)||(config(h,d)&&val(s,h,d)>0)).length;
  const activityFraction=(s,d,hs=s.habits)=>fraction(activeCount(s,d,hs),activityAvailable(s,d,hs));
  function activityDays(s,now,period,hs=s.habits){
    const {from,to}=analyticsRange(now,period),last=to<now?to:now,days=[];
    for(let d=from;d<=last;d=add(d,1))if(activityAvailable(s,d,hs))days.push(d);
    return {days,count:days.filter(d=>activeCount(s,d,hs)>0).length};
  }
  function analyticsSeries(s,now,period,hs=s.habits){
    if(period===7)return range(monday(now),7).map(d=>({from:d,to:d,open:d===now,future:d>now,p:d>now?null:dayProgress(s,d,hs)}));
    return analyticsWeeks(now,period).map(w=>({...w,p:w.future?null:weekProgress(s,w.asOf,hs)}));
  }
  function analyticsHabit(s,h,now,period){
    const {from,to}=analyticsRange(now,period),last=to<now?to:now;
    const days=[];for(let d=from;d<=last;d=add(d,1))days.push(d);
    let earned=0,weight=0;
    const groupsTotal=new Map();
    const addTotal=(v,actual,goal,legacy=false)=>{
      const type=legacy?"check":(v.type||h.type),unit=type==="count"?(v.unit??h.unit??"ед."):"";
      const key=JSON.stringify([type,unit]),g=groupsTotal.get(key)||{type,unit,actual:0,goal:0};
      g.actual+=actual;g.goal+=goal;groupsTotal.set(key,g);
    };
    for(const d of days.filter(d=>d<now&&scheduled(h,d))){const v=config(h,d),n=val(s,h,d);earned+=fraction(n,v.goal);weight++;addTotal(v,n,v.goal);}
    for(const w of analyticsWeeks(now,period).filter(w=>!w.open&&!w.future&&w.belongs)){
      const groups=new Map();
      for(const d of range(w.from,7)){
        if(!active(h,d))continue;
        const v=config(h,d);if(v.schedule!=="weekly")continue;
        if(!groups.has(v))groups.set(v,[]);groups.get(v).push(d);
      }
      for(const [v,ds] of groups){
        const check=(v.type||h.type)==="check",legacy=v.weeklyTarget===undefined;
        const goal=!legacy?(check?Math.min(ds.length,Math.ceil(v.weeklyTarget*ds.length/7)):v.weeklyTarget*ds.length/7):Math.min(v.frequency,ds.length);
        const actual=ds.reduce((n,d)=>n+(legacy?Number(complete(s,h,d)):check?Math.min(1,val(s,h,d)):val(s,h,d)),0);
        if(goal>0){earned+=fraction(actual,goal)*ds.length;weight+=ds.length;addTotal(v,actual,goal,legacy);}
      }
    }
    const p=weight?earned/weight:null,series=analyticsSeries(s,now,period,[h]);
    const actualDays=days.map(d=>({d,value:val(s,h,d)}));
    const todayGoal=scheduled(h,now)?{actual:val(s,h,now),goal:config(h,now).goal,type:config(h,now).type||h.type,unit:config(h,now).unit??h.unit??""}:null;
    const current=active(h,now)&&config(h,now).schedule==="weekly";
    const currentGoal=current?(weekAmount(s,h,now)||weekly(s,h,now)):null;
    return {p,series,actualDays,totals:[...groupsTotal.values()],todayGoal,currentGoal,hasOpen:analyticsWeeks(now,period).some(w=>w.open&&range(w.from,7).some(d=>d<=now&&active(h,d)&&config(h,d).schedule==="weekly"))};
  }
  const record = x => !!x && typeof x === "object" && !Array.isArray(x);
  function valid(s) {
    if (
      !s ||
      s.schema !== 1 ||
      !Array.isArray(s.habits) ||
      !record(s.logs) ||
      !record(s.settings) ||
      (s.settings.group !== undefined && typeof s.settings.group !== "boolean") ||
      !["sage", "sand", "ocean", "stone"].includes(s.settings.palette)
    )
      return false;
    const validDate = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && date(parse(d)) === d;
    const ids = new Set();
    for (const h of s.habits) {
      if (
        !h || typeof h.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(h.id) ||
        ["constructor","prototype","__proto__"].includes(h.id) ||
        ids.has(h.id) ||
        typeof h.name !== "string" ||
        !h.name.trim() ||
        !["check", "count", "duration"].includes(h.type) ||
        !Array.isArray(h.versions) ||
        !h.versions.length
      )
        return false;
      if (h.archived && !validDate(h.archived)) return false;
      if(h.archiveInclusive !== undefined && typeof h.archiveInclusive !== "boolean") return false;
      if(h.category !== undefined && typeof h.category !== "string")return false;
      if(h.unit !== undefined && typeof h.unit !== "string")return false;
      if(h.icon !== undefined && !["star","book","body","time","water","leaf","brain","check"].includes(h.icon))return false;
      if (h.pauses !== undefined && (!Array.isArray(h.pauses) || h.pauses.some(p => !p || !validDate(p.from) || !validDate(p.to) || p.from > p.to))) return false;
      if (h.color !== undefined && (!Number.isInteger(h.color) || h.color < 0 || h.color > 4)) return false;
      ids.add(h.id);
      let previous = "";
      for (const v of h.versions) {
        if (
          !v || !validDate(v.from) || v.from <= previous ||
          (v.type !== undefined && !["check","count","duration"].includes(v.type)) ||
          (v.unit !== undefined && typeof v.unit !== "string") ||
          (v.weeklyTarget !== undefined && (v.schedule!=="weekly" || !Number.isFinite(v.weeklyTarget) || v.weeklyTarget<=0 || ((v.type||h.type)==="check" && (!Number.isInteger(v.weeklyTarget)||v.weeklyTarget>7)))) ||
          !Number.isFinite(v.goal) ||
          v.goal <= 0 ||
          !Number.isFinite(v.step) ||
          v.step <= 0 ||
          !["daily", "days", "weekly"].includes(v.schedule) ||
          !Array.isArray(v.days) ||
          v.days.some((x) => !Number.isInteger(x) || x < 0 || x > 6) ||
          (v.schedule === "days" && !v.days.length) ||
          !Number.isInteger(v.frequency) ||
          v.frequency < 1 ||
          v.frequency > 7
        )
          return false;
        previous = v.from;
      }
    }
    for (const [id, entries] of Object.entries(s.logs)) {
      if (!ids.has(id) || !record(entries)) return false;
      for (const [d, v] of Object.entries(entries))
        if (
          !validDate(d) ||
          typeof v !== "number" ||
          !Number.isFinite(v) ||
          v < 0
        )
          return false;
    }
    return true;
  }
  g.Core = {
    date,
    parse,
    add,
    today,
    monday,
    range,
    config,
    active,
    scheduled,
    val,
    complete,
    weekly,
    daily,
    activity,
    pct,
    stats,
    valid,
    fraction, mean, dayProgress, activeCount, weekHabit, weekProgress, weekAmount, periodHabit, periodProgress, analyticsRange, analyticsWeeks, analyticsSeries, analyticsHabit, activityAvailable, activityFraction, activityDays,
  };
  if (typeof module !== "undefined") module.exports = g.Core;
})(globalThis);
