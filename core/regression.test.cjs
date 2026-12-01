const C=require("./logic.js");
const assert=(ok,name)=>{if(!ok)throw Error(name); passed.push(name);}; const passed=[];
const h=(from,schedule="daily",goal=1)=>({id:"x",name:"Test",type:"check",versions:[{from,goal,step:1,schedule,days:[0,1,2,3,4],frequency:4}]});
const s=(habit,logs={})=>({schema:1,habits:[habit],logs:{x:logs},settings:{palette:"sand",group:false}});
let x=h("2026-11-27","weekly"),v=s(x,{"2026-11-27":1,"2026-11-28":1,"2026-11-29":1});
assert(C.weekly(v,x,"2026-11-27").goal===3,"partial week target");
assert(C.stats(v,"2026-11-23","2026-11-29",v.habits,"2026-11-30").p===100,"partial week regularity");
x=h("2026-11-23","daily",30);v=s(x,{"2026-11-23":29});assert(C.stats(v,"2026-11-23","2026-11-23").volumePct===97,"partial volume");assert(C.stats(v,"2026-11-23","2026-11-23").p===0,"binary regularity");
x=h("2026-11-23");x.archived="2026-11-24";x.archiveInclusive=true;v=s(x,{"2026-11-23":1,"2026-11-24":1});assert(C.stats(v,"2026-11-23","2026-11-24").actions===2,"archive preserves day");
assert(C.valid(v),"legacy schema");assert(!C.valid({...v,logs:[]}),"reject array logs");assert(!C.valid({...v,settings:{palette:"sand",group:"false"}}),"reject invalid group");assert(!C.valid({...v,habits:[{...x,icon:"constructor"}]}),"reject icon");assert(!C.valid({...v,habits:[{...x,category:{}}]}),"reject category");

x=h("2026-11-23","weekly");v=s(x,{"2026-11-23":1,"2026-11-24":1,"2026-11-25":1,"2026-11-26":1});
assert(C.stats(v,"2026-11-24","2026-11-30",v.habits,"2026-12-01").p===100,"rolling period includes closed week");
assert(C.stats(v,"2026-11-24","2026-11-29",v.habits,"2026-11-29").p===null,"Sunday remains open");
assert(C.stats(v,"2026-11-30","2026-12-06",v.habits,"2026-12-01").p===null,"future weeks excluded");
assert(C.stats(v,"2026-11-24","2026-11-30",v.habits,"2026-12-01").weeklyTotal===4,"weekly denominator");
x=h("2026-11-23","days");v=s(x,{"2026-11-27":1,"2026-11-30":1});
assert(C.stats(v,"2026-11-27","2026-11-30").best===2,"rest days preserve streak");
console.log(passed.join("\n"));