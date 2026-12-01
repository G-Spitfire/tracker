const C=require("./logic.js");
const assert=require("node:assert/strict");
const near=(a,b)=>assert.ok(a!==null&&Math.abs(a-b)<1e-9,JSON.stringify({a,b}));
const d="2026-11-30", tue="2026-12-01", sun="2026-12-06";
const make=(type,schedule,extra={})=>({id:"x",name:"Test",type,versions:[{from:d,type,goal:type==="check"?1:60,step:1,schedule,days:[0,1,2,3,4],frequency:4,...extra}]});
const state=(h,logs={})=>({schema:1,habits:[h],logs:{x:logs},settings:{palette:"sage",group:false}});
let count=0;
for(const type of ["check","count","duration"])for(const schedule of ["daily","days","weekly"]){
 const h=make(type,schedule,schedule==="weekly"?{weeklyTarget:type==="check"?4:100}:{});
 const s=state(h,{[d]:type==="check"?1:20});
 assert.ok(C.valid(s));
 const day=type==="check"?1:1/3;
 if(schedule==="weekly"){assert.equal(C.dayProgress(s,d),null);near(C.weekProgress(s,d),type==="check"?.25:.2);}
 else{near(C.dayProgress(s,d),day);near(C.weekProgress(s,d),day/(schedule==="daily"?7:5));}
 assert.equal(C.activeCount(s,d),1);count++;
}
let h=make("duration","weekly",{weeklyTarget:100}),s=state(h,{[d]:20,[tue]:120});
near(C.weekProgress(s,d),.2);near(C.weekProgress(s,tue),1);assert.equal(C.activeCount(s,sun),0);
h=make("duration","weekly");s=state(h,{[d]:20,[tue]:60});near(C.weekProgress(s,tue),.25);
h=make("duration","weekly",{from:tue,weeklyTarget:70});s=state(h,{[tue]:30});near(C.weekProgress(s,tue),.5);
h=make("duration","daily");s=state(h,{[d]:120});near(C.dayProgress(s,d),1);near(C.weekProgress(s,d),1/7);
h=make("check","days");s=state(h);assert.equal(C.dayProgress(s,sun),null);
h=make("duration","weekly",{weeklyTarget:100});s=state(h,{[d]:20});const h2={...make("check","weekly",{weeklyTarget:4}),id:"y"};s.habits.push(h2);s.logs.y={[d]:1};near(C.weekProgress(s,d),.225);
assert.equal(C.weekProgress(state(make("check","daily",{from:"2026-12-07"})),d),null);
h=make("duration","weekly",{weeklyTarget:100});s=state(h,{[d]:20});near(C.periodProgress(s,d,sun),.2);
near(C.periodProgress(s,d,tue),.7);
h=make("duration","daily");s=state(h,{[d]:30,[tue]:60});near(C.periodProgress(s,d,tue),.75);
assert.equal(C.periodProgress(s,"2026-11-01","2026-11-02"),null);
console.log("Period analytics: 4 scenarios passed");
console.log("CORE 1.6: "+count+" combinations + 7 edge scenarios passed");

// CORE 1.7 calendar analytics
const now="2026-12-01";
assert.equal(C.analyticsRange(now,7).from,"2026-11-30");
assert.equal(C.analyticsRange(now,30).from,"2026-12-01");
assert.equal(C.analyticsRange(now,90).from,"2026-10-01");
assert.equal(C.analyticsRange(now,30).to,"2026-12-31");
assert.equal(C.analyticsRange("2024-02-15",30).to,"2024-02-29");
assert.equal(C.analyticsRange("2026-01-01",90).from,"2025-11-01");
h=make("duration","weekly",{weeklyTarget:100});s=state(h,{[d]:20,[tue]:10});
assert.equal(C.analyticsHabit(s,h,now,7).p,null);
assert.equal(C.analyticsHabit(s,h,now,30).p,null);
assert.ok(C.analyticsHabit(s,h,now,30).hasOpen);
near(C.analyticsSeries(s,now,30)[0].p,.3);
assert.ok(C.analyticsSeries(s,now,30)[0].open);
assert.equal(C.analyticsSeries(s,now,7)[2].future,true);
assert.equal(C.analyticsSeries(s,now,7)[2].p,null);
near(C.analyticsHabit(s,h,"2026-12-07",30).p,.3);
h=make("duration","daily");s=state(h,{[d]:30,[tue]:60});
near(C.analyticsHabit(s,h,now,7).p,.75);
near(C.analyticsSeries(s,now,7)[0].p,.5);
assert.equal(C.analyticsSeries(s,now,7)[2].p,null);
h=make("check","weekly",{weeklyTarget:4,from:"2026-12-04"});s=state(h,{"2026-12-04":1,"2026-12-05":1});
near(C.analyticsHabit(s,h,"2026-12-07",30).p,1);
h=make("check","weekly",{weeklyTarget:4,from:"2026-12-07"});s=state(h);
assert.equal(C.analyticsHabit(s,h,now,30).p,null);
assert.equal(C.analyticsHabit(s,h,now,30).hasOpen,false);
console.log("CORE 1.7: 20 calendar analytics assertions passed");
