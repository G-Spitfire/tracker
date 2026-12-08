'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {overallAverage}=require('../analytics.js');
const quarters=[{start:'2026-11-04',end:'2026-12-30'}];
test('overall average is the unweighted mean of subject averages',()=>{
 const subjects=[{grades:[{value:5,date:'2026-11-10'},{value:5,date:'2026-11-11'},{value:5,date:'2026-11-12'}]},{grades:[{value:3,date:'2026-11-10'}]}];
 assert.equal(overallAverage(subjects,'1',quarters),4);
});
test('ignores grades outside the quarter and empty subjects',()=>{
 const subjects=[{grades:[{value:4,date:'2026-11-10'},{value:2,date:'2026-10-10'}]},{grades:[]}];
 assert.equal(overallAverage(subjects,'1',quarters),4);
});
test('empty or unknown quarter returns zero',()=>{
 assert.equal(overallAverage([], '1',quarters),0);
 assert.equal(overallAverage([{grades:[{value:5,date:'2026-11-10'}]}],'2',quarters),0);
});

const {dynamicsSummary,weightedAverage,forecastGrade}=require('../analytics.js');
test('dynamics compares only shared subjects, not the overall quarter',()=>{
 const a={start:'2026-09-01',end:'2026-10-05'},b={start:'2026-11-04',end:'2026-12-08'};
 const subjects=[{name:'A',grades:[{value:3,date:a.start},{value:4,date:b.start}]},{name:'B',grades:[{value:5,date:b.start}]}];
 const d=dynamicsSummary(subjects,a,b);assert.equal(d.m,3);assert.equal(d.n,4);assert.equal(d.now.length,1);assert.equal(d.common.length,1);assert.equal(d.status,'Недостаточно данных');assert.equal(overallAverage(subjects,'1',[b]),4.5);
});
test('empty dynamics has no fabricated average',()=>{const r={start:'2026-11-04',end:'2026-12-08'};const d=dynamicsSummary([],r,r);assert.equal(d.m,null);assert.equal(d.n,null);assert.equal(d.status,'Недостаточно данных')});
test('school weights and minimum forecast count',()=>{assert.equal(weightedAverage([{value:5,type:'Контрольная работа'},{value:2,type:'Урок'}]),3.8);assert.equal(forecastGrade([{value:5},{value:5}]),null);assert.equal(forecastGrade([{value:4},{value:4},{value:5}]),4)});
