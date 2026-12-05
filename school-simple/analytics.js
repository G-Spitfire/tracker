/* Pure grade calculations. No DOM, network or application state. */
(function(root){
 'use strict';
 const mean=values=>values.length?values.reduce((sum,value)=>sum+value,0)/values.length:0;
 // School 359 work-type weights in tenths, to keep threshold comparisons exact.
 // Unlisted/missing journal types use the neutral baseline (not inferred from tasks).
 function gradeWeightUnits(grade){
  const type=String(grade.type||'').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/\s+/g,' ');
  if(['контрольная','контрольная работа'].includes(type))return 15;
  if(['проверочная','проверочная работа'].includes(type))return 13;
  if(['самостоятельная','самостоятельная работа'].includes(type))return 12;
  return 10;
 }
 function gradeTotals(grades){
  let sum=0,weight=0,count=0;
  for(const g of grades||[]){if(![1,2,3,4,5].includes(g.value))continue;const w=gradeWeightUnits(g);sum+=w*g.value;weight+=w;count++;}
  return {sum,weight,count};
 }
 function weightedAverage(grades){const t=gradeTotals(grades);return t.weight?t.sum/t.weight:0;}
 function forecastGrade(grades){const t=gradeTotals(grades);if(t.count<3)return null;return 10*t.sum>=46*t.weight?5:10*t.sum>=36*t.weight?4:10*t.sum>=26*t.weight?3:2;}
 function goalFives(grades){const t=gradeTotals(grades);const current=forecastGrade(grades);if(current===null||current===5)return 0;const target=current===4?46:current===3?36:26;for(let i=1;i<=3;i++)if(10*(t.sum+50*i)>=target*(t.weight+10*i))return i;return 0;}
 function cumulativeAverage(subjects,range,until){
  const averages=subjects.map(s=>(s.grades||[]).filter(g=>g.date>=range.start&&g.date<=range.end&&g.date<=until)).filter(g=>gradeTotals(g).count).map(weightedAverage);
  return averages.length?mean(averages):null;
 }
 function overallAverage(subjects,quarter,quarters){const range=quarters[Number(quarter)-1];return range?cumulativeAverage(subjects,range,range.end)??0:0;}
 function achievementCharge(grades){
  let good=0,total=0;
  for(const g of grades){if(![2,3,4,5].includes(g.value))continue;const type=String(g.type||'');const w=/контрольн/i.test(type)?3:/самостоятельн|проверочн|тест|диктант/i.test(type)||g.test?2:1;total+=w*(g.value===2?2:1);if(g.value>=4)good+=w;}
  return total?Math.round(100*good/total):null;
 }
 const api=Object.freeze({overallAverage,cumulativeAverage,achievementCharge,gradeWeightUnits,gradeTotals,weightedAverage,forecastGrade,goalFives});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.SchoolAnalytics=api;
})(typeof globalThis!=='undefined'?globalThis:this);

