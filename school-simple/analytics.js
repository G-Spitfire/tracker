/* Pure grade calculations. No DOM, network or application state. */
(function(root){
 'use strict';
 const mean=values=>values.length?values.reduce((sum,value)=>sum+value,0)/values.length:0;
 function overallAverage(subjects,quarter,quarters){
  const range=quarters[Number(quarter)-1];
  if(!range)return 0;
  const averages=subjects.map(subject=>(subject.grades||[])
   .filter(grade=>grade.date>=range.start&&grade.date<=range.end)
   .map(grade=>grade.value))
   .filter(grades=>grades.length)
   .map(mean);
  return mean(averages);
 }
 function cumulativeAverage(subjects,range,until){
  const averages=subjects.map(s=>s.grades.filter(g=>g.date>=range.start&&g.date<=range.end&&g.date<=until)).filter(g=>g.length).map(g=>mean(g.map(x=>x.value)));
  return averages.length?mean(averages):null;
 }
 function achievementCharge(grades){
  let good=0,total=0;
  for(const g of grades){if(![2,3,4,5].includes(g.value))continue;const type=String(g.type||'');const w=/контрольн/i.test(type)?3:/самостоятельн|проверочн|тест|диктант/i.test(type)||g.test?2:1;total+=w*(g.value===2?2:1);if(g.value>=4)good+=w;}
  return total?Math.round(100*good/total):null;
 }
 const api=Object.freeze({overallAverage,cumulativeAverage,achievementCharge});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.SchoolAnalytics=api;
})(typeof globalThis!=='undefined'?globalThis:this);

