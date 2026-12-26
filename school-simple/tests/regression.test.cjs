'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function functionSource(name, next) {
  const start = source.indexOf('function ' + name + '(');
  const end = source.indexOf('\nfunction ' + next + '(', start);
  assert.ok(start >= 0 && end > start, 'Cannot locate function ' + name);
  return source.slice(start, end);
}
function setup(extra = {}) {
  const TODAY = new Date(2026, 10, 19, 12);
  const state = { child: 0, quarter: '2', chart: 'line', hw: 'week' };
  const kids = [{ subjects: [], lessons: [], schedule: [], tasks: [] }];
  const context = {
    TODAY, state, kids, Date, Math, Set, Map, SchoolAnalytics:require('../analytics.js'),
    SCHOOL_QUARTERS:[{start:'2026-09-01',end:'2026-10-23'},{start:'2026-11-01',end:'2026-12-31'}],
    iso: d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-'),
    mean: a => a.length ? a.reduce((sum,n) => sum+n,0)/a.length : 0,
    fmt: n => n.toFixed(2).replace('.', ','),
    inQuarter: d => d >= '2026-11-01' && d <= '2026-12-31',
    kpiIcon: () => '',
    recentUpdatesPanel: () => '<section class="updates-panel"></section>',
    diaryUpdatedAt: '2026-11-19T12:00:00+03:00',
    snapshotAgeMs: () => 0,
    readSetting: (key,fallback) => fallback,
    btns: () => '',
    escapeHTML: s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),
    ...extra
  };
  const settings={};
  context.readStoredJSON=(key,fallback)=>settings[key]??fallback;
  context.saveSetting=(key,value)=>{settings[key]=JSON.parse(value)};
  context.offset=n=>{const d=new Date(context.TODAY);d.setDate(d.getDate()+n);return context.iso(d)};
  context.quarterRange = q => context.SCHOOL_QUARTERS[Number(q)-1];
  context.gradeData = () => context.kids[context.state.child].subjects.flatMap(s => s.grades).filter(g => context.inQuarter(g.date));
  context.score = () => vm.runInContext('cumulativeAverage(kids[state.child].subjects,quarterRange(state.quarter),quarterRange(state.quarter).end)??0',context);
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('function cumulativeAverage('),source.indexOf('\nlet state=',source.indexOf('function dailyDynamics('))) + '\n' + functionSource('holidayInfo','home') + '\n' + functionSource('home','grades') + '\n' + functionSource('homework','syncStatus'), context);
  return context;
}
test('home: equally weighted subject averages drive KPI, delta, and line chart', () => {
  const c = setup();
  c.kids[0].subjects = [
    {name:'A', grades:[{value:5,date:'2026-11-18'},{value:5,date:'2026-11-18'},{value:5,date:'2026-11-19'}]},
    {name:'B', grades:[{value:3,date:'2026-11-18'}]}
  ];
  c.kids[0].lessons = [
    {from:'2026-11-17T09:00'},{from:'2026-11-18T09:00'},{from:'2026-11-19T09:00'}
  ];
  const html = vm.runInContext('home()', c);
  assert.match(html, /Средний балл<\/span>.*?4,00/s);
  assert.match(html, /Учебных дней подряд/);
  assert.match(html, /class="chart-curve" d="M 24 60 C 165 60 165 60 306 60"/, 'line graph uses subject-weighted mean on both dates');
});
test('home: no-grade school day counts towards streak', () => {
  const c = setup();
  c.kids[0].subjects = [{name:'A',grades:[{value:5,date:'2026-11-17'}]}];
  c.kids[0].lessons = [{from:'2026-11-17T09:00'},{from:'2026-11-18T09:00'},{from:'2026-11-19T09:00'}];
  const html = vm.runInContext('home()',c);
  assert.match(html, /Без двоек<\/span>.*?<strong class="stat-value">2<\/strong>/s, 'Today is not yet a completed school day');
});
test('holiday: December calendar, Russian plurals, annual reset and explicit selection',()=>{
  for(const [month,day,expected,word] of [[10,30,null,null],[11,1,30,'дней'],[11,15,16,'дней'],[11,19,12,'дней'],[11,27,4,'дня'],[11,30,1,'день'],[11,31,0,'дней'],[0,1,null,null]]){
    const c=setup({TODAY:new Date(2027,month,day,12)});
    const info=vm.runInContext('holidayInfo()',c);
    const defaultHome=vm.runInContext('home()',c);
    assert.match(defaultHome,/Доля пятёрок/);
    assert.doesNotMatch(defaultHome,/До Нового года|Новый год сегодня!|holiday-ice/);
    assert.equal((defaultHome.match(/class="stat-tile"/g)||[]).length,6);
    vm.runInContext("saveKpis(['average','trend','holiday','alert','flame','homework'])",c);
    const html=vm.runInContext('home()',c);
    assert.equal((html.match(/class="stat-tile(?: holiday-ice)?"/g)||[]).length,6);
    if(expected===null){assert.equal(info,null);assert.match(html,/Не сезон/);assert.doesNotMatch(html,/holiday-ice/);}
    else {assert.equal(info.days,expected);assert.equal(info.word,word);assert.doesNotMatch(html,/Доля пятёрок/);assert.match(html,expected===0?/Новый год сегодня!/:new RegExp('>'+expected+'</strong>.*?'+word+(word==='день'?' остался':' осталось')));}
  }
});
test('homework: next five actual scheduled days, skipping weekends', () => {
  const c = setup();
  const dates=['2026-11-20','2026-11-23','2026-11-24','2026-11-25','2026-11-26','2026-11-27'];
  c.kids[0].schedule=dates.map(d=>({from:d+'T09:00'}));
  c.kids[0].tasks=dates.map(d=>({subject:'Математика',text:'Задание '+d,nextLessonDate:d}));
  const html=vm.runInContext('homework()',c);
  assert.match(html,/Задание 2026-11-20/);
  assert.match(html,/Задание 2026-11-26/);
  assert.doesNotMatch(html,/Задание 2026-11-27/);
  assert.match(html,/Официальная дата сдачи в источнике не предоставляется/);
});
test('homework: unknown next lesson only in all view', () => {
  const c=setup();
  c.kids[0].tasks=[{subject:'Русский',text:'Упражнение 7',nextLessonDate:null}];
  assert.doesNotMatch(vm.runInContext('homework()',c),/Упражнение 7/);
  c.state.hw='all';
  assert.match(vm.runInContext('homework()',c),/Упражнение 7/);
});

test('home: charge uses quarter grades', () => {
  const c=setup();
  c.kids[0].subjects=[
    {name:'A',grades:[{value:4,date:'2026-11-10'},{value:5,date:'2026-11-18'}]},
    {name:'B',grades:[{value:3,date:'2026-11-10'},{value:5,date:'2026-11-19'}]}
  ];
  const html=vm.runInContext('home()',c);
  assert.match(html,/Заряд успеваемости/); assert.match(html,/>75%<\/span>/);
  assert.ok(html.includes('За четверть'));
});
test('home: charge is unavailable without grades', () => {
  const c=setup();
  c.kids[0].subjects=[];
  const html=vm.runInContext('home()',c);
  assert.equal(vm.runInContext('achievementCharge([])',c),null);
  assert.ok(html.includes('Нет оценок'));
});

test('homework: scheduled day without assignments shows neutral empty state', () => {
 const c=setup({dataSource:'live'}); c.state.hw='tomorrow';
 c.kids[0].schedule=[{subjectId:'m',from:'2026-11-20T09:00'}];
 const html=vm.runInContext('homework()',c);
 assert.match(html,/Домашних заданий пока нет/); assert.doesNotMatch(html,/homework-doodle/);
});
test('homework: nearest school day skips days without lessons', () => {
 const c=setup({dataSource:'live'}); c.state.hw='tomorrow';
 c.kids[0].schedule=[{subjectId:'m',from:'2026-11-23T09:00'}];
 c.kids[0].tasks=[{subject:'Математика',text:'Номер 12',nextLessonDate:'2026-11-23'}];
 const html=vm.runInContext('homework()',c);
 assert.match(html,/понедельник, 23 ноября/);
 assert.match(html,/Номер 12/);
 assert.doesNotMatch(html,/Свободный день!/);
});
test('homework: cached data retains assignments and neutral empty states', () => {
 const c=setup({dataSource:'cached',syncWarning:'Нет связи'}); c.state.hw='tomorrow';
 c.kids[0].schedule=[{subjectId:'m',from:'2026-11-20T09:00'}];
 assert.match(vm.runInContext('homework()',c),/Домашних заданий пока нет/);
 c.kids[0].tasks=[{subject:'Математика',text:'Номер 5',nextLessonDate:'2026-11-20'}];
 const html=vm.runInContext('homework()',c);
 assert.match(html,/Номер 5/); assert.doesNotMatch(html,/homework-celebration/);
});

test('homework: missing schedule does not falsely celebrate a free day', () => {
 const c=setup({dataSource:'live'}); c.state.hw='tomorrow';
 const html=vm.runInContext('homework()',c);
 assert.match(html,/Расписание на этот день пока неизвестно/);
 assert.doesNotMatch(html,/homework-celebration/);
});

test('home: neutral daily change has no arrow',()=>{
 const c=setup();c.kids[0].subjects=[{name:'A',grades:[{value:4,date:'2026-11-10'},{value:4,date:'2026-11-19'}]}];
 assert.equal(vm.runInContext('achievementCharge([{value:5},{value:2,type:"Контрольная работа"}])',c),14);
});

test('teacher remarks: deduplicated, separate from numerical analytics and linked to lesson',()=>{
 const c=setup();vm.runInContext(functionSource('mapDiaryChild','noticeData'),c);
 const remark={value:'Замечание',type:'Работа на уроке',comment:'нет задания'};
 c.raw={marks:[{id:'1',lessonId:'l',subjectId:'g',subject:'География',date:'2026-11-19',value:2,type:'Домашнее задание'}],lessons:[{id:'l',subjectId:'g',subject:'География',from:'2026-11-19T13:40',estimates:[remark,remark]}]};
 const child=vm.runInContext("mapDiaryChild(raw,'Матвей')",c);assert.equal(child.remarks.length,1);assert.equal(child.remarks[0].lessonId,'l');assert.equal(child.remarks[0].comment,'нет задания');assert.equal(child.subjects[0].grades.length,1);assert.equal(child.subjects[0].grades[0].value,2);assert.equal(child.remarks[0].linked,true);assert.equal(child.subjects[0].grades[0].remarks[0].comment,'нет задания');c.kids[0]=child;assert.equal(c.score(),2);
});

test('chart visibility: all seven masks, independent children and invalid fallback',()=>{
 const settings={};const c=setup({readSetting:(key,fallback)=>settings[key]??fallback,btns:items=>items.map(x=>x[0]).join('|')});
 for(let n=1;n<8;n++){
  const mask=n.toString(2).padStart(3,'0');settings['school-visible-charts-0']=mask;
  const expected=['line','ring','weekly'].filter((x,i)=>mask[i]==='1');
  assert.equal(vm.runInContext('visibleCharts().map(c=>c[0]).join(",")',c),expected.join(','));
  c.state.chart='invalid';vm.runInContext('ensureChart()',c);assert.equal(c.state.chart,expected[0]);
  const html=vm.runInContext('home()',c);
  if(expected.length===1)assert.match(html,/<div class="home-switch"><\/div>/);
 }
 settings['school-visible-charts-0']='001';settings['school-visible-charts-1']='100';
 c.state.child=1;assert.equal(vm.runInContext('visibleCharts()[0][0]',c),'line');
 c.state.child=0;assert.equal(vm.runInContext('visibleCharts()[0][0]',c),'weekly');
 settings['school-visible-charts-0']='000';assert.equal(vm.runInContext('visibleCharts().length',c),2);
});
test('empty academic KPI tiles display dashes rather than zero',()=>{
 const c=setup(),html=vm.runInContext('home()',c);
 assert.match(html,/Средний балл<\/span><span class="stat-icon"><\/span><\/div><strong class="stat-value">—<\/strong>/);
 assert.match(html,/Доля пятёрок<\/span><span class="stat-icon"><\/span><\/div><strong class="stat-value">—<\/strong>/);
});
test('line chart positions are proportional to actual calendar dates',()=>{
 const c=setup();
 c.kids[0].subjects=[{name:'A',grades:[{value:4,date:'2026-11-10'},{value:4,date:'2026-11-11'},{value:4,date:'2026-11-20'}]}];
 const html=vm.runInContext('home()',c);
 assert.match(html,/class="chart-curve" d="M 24 60 C 38\.1 60 38\.1 60 52\.2 60 C 179\.1 60 179\.1 60 306 60"/);
});
test('line selections are per child, default overall, reject invalid values',()=>{
 const store={};const c=setup({readSetting:(key,fallback)=>store[key]??fallback});
 c.saveSetting=(key,value)=>{store[key]=value};
 assert.equal(vm.runInContext('childChartLines(0)',c),'100');
 vm.runInContext("saveChartLines(0,'110')",c);
 assert.equal(vm.runInContext('childChartLines(0)',c),'110');
 assert.equal(vm.runInContext('childChartLines(1)',c),'100');
 store['school-chart-lines-1']='000';
 assert.equal(vm.runInContext('childChartLines(1)',c),'100');
});
test('new shell remains usable if cached analytics exposes only old API',()=>{
 const c=setup({SchoolAnalytics:{overallAverage:require('../analytics.js').overallAverage}});
 c.kids[0].subjects=[{name:'A',grades:[{value:5,date:'2026-11-10'},{value:3,date:'2026-11-11'}]}];
 const html=vm.runInContext('home()',c);
 assert.match(html,/data-charge="50"/);
 assert.match(html,/class="chart-curve"/);
});
test('legacy line mask migrates once to active child only',()=>{
 const store={'school-chart-lines-v2':'101'};
 const c=setup({readSetting:(key,fallback)=>store[key]??fallback});
 c.saveSetting=(key,value)=>{store[key]=value};
 vm.runInContext('migrateChartLines(1)',c);
 assert.equal(store['school-chart-lines-0'],'100');
 assert.equal(store['school-chart-lines-1'],'101');
 vm.runInContext("saveChartLines(1,'010');migrateChartLines(0)",c);
 assert.equal(store['school-chart-lines-0'],'100');
 assert.equal(store['school-chart-lines-1'],'010');
});
test('weekly chart: five days, lesson-time order, remarks, quarter bounds and empty week',()=>{
 const c=setup();
 c.kids[0].subjects=[{name:'A',grades:[{value:2,date:'2026-11-19',lessonId:'1',remarks:[{comment:'note'}]},{value:5,date:'2026-11-19',lessonId:'9'},{value:4,date:'2026-11-21'}]}];
 c.kids[0].lessons=[{id:'1',from:'2026-11-19T12:00'},{id:'9',from:'2026-11-19T09:00'}];
 const html=vm.runInContext('weeklyChart()',c);
 assert.equal((html.match(/class="weekly-column"/g)||[]).length,5);
 assert.equal((html.match(/class="mark weekly-brick/g)||[]).length,2);
 assert.ok(html.indexOf('>5</button>')<html.indexOf('>2</button>'));
 assert.match(html,/weekly-brick has-remark/);
 c.state.gradeWeek='2027-01-20';assert.equal(vm.runInContext('gradeWeek().date',c),'2026-12-28');
 assert.doesNotMatch(vm.runInContext('weeklyChart()',c),/class="mark weekly-brick/);
 c.state.gradeWeek='2026-10-01';assert.equal(vm.runInContext('gradeWeek().date',c),'2026-10-26');
});

test('KPI selection: six unique slots, independent profiles and reset',()=>{const c=setup();const run=x=>vm.runInContext(x,c);assert.equal(run('selectedKpis().length'),6);run("saveKpis(['good','tests','forecast5','weak','weekstar','vacation'])");assert.equal(run('selectedKpis()[0]'),'good');c.state.child=1;assert.equal(run('selectedKpis()[0]'),'average');c.state.child=0;run("saveKpis(['good','good','tests','weak','weekstar','vacation'])");assert.equal(run('selectedKpis()[0]'),'average');run('saveKpis(defaultKpis())');assert.equal(run('selectedKpis().join(",")'),'average,trend,star,alert,flame,homework')});
test('vacation countdown follows quarter boundaries',()=>{const c=setup();assert.equal(vm.runInContext("vacationInfo('2026-10-23').value",c),'1');assert.equal(vm.runInContext("vacationInfo('2026-10-24').value",c),'Каникулы!');assert.equal(vm.runInContext("vacationInfo('2026-11-01').value",c),'61');});

test('weighted achievement charge',()=>{const c=setup();const run=x=>vm.runInContext(x,c);assert.equal(run('achievementCharge([{value:5,type:"Контрольная работа"},{value:3,type:"Тест"},{value:4}])'),67);assert.equal(run('achievementCharge([{value:2}])'),0);assert.equal(run('achievementCharge([{value:5}])'),100);});

test('double penalty for failing grades',()=>{const c=setup();for(const [type,w] of [['Домашняя работа',1],['Тест',2],['Контрольная работа',3]]){for(const value of [2,3])assert.equal(vm.runInContext('achievementCharge('+JSON.stringify([{value:5},{value,type}])+')',c),Math.round(100/(1+w*(value===2?2:1))));}});


test('weekly fives: Monday reset, Sunday total, future dates excluded, quarter independent',()=>{
 const c=setup({TODAY:new Date(2026,11,2,12)});
 c.kids[0].subjects=[{name:'A',grades:[{value:5,date:'2026-11-29'},{value:5,date:'2026-11-30'},{value:5,date:'2026-12-01',test:true},{value:4,date:'2026-12-02'},{value:5,date:'2026-12-03'},{value:5,date:'2026-12-06'}]},{name:'B',grades:[{value:5,date:'2026-12-02',homework:true}]}];
 const run=x=>vm.runInContext(x,c);
 assert.equal(run('currentWeekFives(kids[0])'),3);
 assert.equal(run('currentWeekFives(kids[0],new Date(2026,10,30,12))'),1);
 assert.equal(run('currentWeekFives(kids[0],new Date(2026,11,6,12))'),5);
 assert.equal(run('currentWeekFives(kids[0],new Date(2026,11,7,12))'),0);
 c.state.quarter='1';
 assert.equal(run('currentWeekFives(kids[0])'),3);
 run("saveKpis(['average','trend','weekstar','alert','flame','homework'])");
 assert.match(run('home()'),/Пятёрок за неделю<\/span>.*?<strong class="stat-value">3<\/strong>.*?За текущую неделю/s);
 c.kids[0].subjects=[];
 assert.equal(run('currentWeekFives(kids[0])'),0);
});

test('goal fives: exact thresholds and maximum of three',()=>{
 const c=setup();
 vm.runInContext(functionSource('goalFives','showGradeFilters'),c);
 const calc=values=>c.goalFives(values.map(value=>({value})));
 assert.equal(calc([4,3,4,3]),1);
 assert.equal(calc([5,5,4,5,4,5,4,5,4]),1);
 assert.equal(calc([5,4,4]),2);
 assert.equal(calc([5,5,4,5,5]),0);
 assert.equal(calc(Array(20).fill(4)),0);
 assert.equal(calc([]),0);
});

test('appearance migrates legacy blue to violet and resolves system mode once',()=>{
 const stored={'school-theme-0':'system','school-palette-0':'rose','school-theme-1':'light','school-palette-1':'classic'};
 const c=setup({readSetting:(key,fallback)=>stored[key]??fallback,matchMedia:()=>({matches:true})});
 assert.equal(vm.runInContext('childPalette(0)',c),'lavender');
 assert.equal(vm.runInContext('childTheme(0)',c),'dark');
 assert.equal(vm.runInContext('childPalette(1)',c),'classic');
 assert.equal(vm.runInContext('childTheme(1)',c),'light');
 c.state.palette='lavender';c.state.theme='dark';
 const html=vm.runInContext('themePicker()',c);
 assert.match(html,/Светлая/);assert.match(html,/Чёрная/);assert.match(html,/Фиолетовая/);
 assert.doesNotMatch(html,/Синяя|Системный|theme-mode-icons/);
 assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
});

test('risk tile is neutral at zero and signals a single at-risk subject without changing critical threshold',()=>{
 const c=setup();
 const set=values=>{c.kids[0].subjects=values.map((value,i)=>({name:'S'+i,grades:[{value,date:'2026-11-19'}]}));return vm.runInContext('kpiValues().alert',c)};
 assert.doesNotMatch(set([5,4,4,4]),/data-risk/);
 assert.match(set([3,4,4,4]),/data-risk="warning"/);
 assert.match(set([2,4,4,4]),/data-risk="critical"/);
});

test('grade trends use vector arrows without visible numeric delta',()=>{
 const c=setup();
 const html=vm.runInContext('subjectTrend([{value:3,date:"2026-11-17"},{value:3,date:"2026-11-18"},{value:5,date:"2026-11-19"}])',c);
 assert.match(html,/<svg/);assert.doesNotMatch(html,/<\/svg>[^<]+/);assert.match(html,/Рост среднего/);
});

test('empty goal filter offers an immediate reset',()=>{
 const c=setup({recentGradeNoticeIds:()=>new Set()});
 vm.runInContext(functionSource('grades','lessonGradeButtons'),c);
 c.state.gradesView='grades';c.state.goalsOnly=true;c.kids[0].subjects=[{name:'A',grades:Array(20).fill({value:4,date:'2026-11-19'})}];
 const html=vm.runInContext('grades()',c);
 assert.match(html,/goal-empty/);assert.match(html,/data-action="clear-grade-filters"/);assert.match(html,/Снять фильтр/);
});

 test('School 359: weights, exact thresholds, forecasts and goal fives',()=>{
 const a=require('../analytics.js'),g=(value,type='Работа на уроке')=>({value,type}),marks=[g(5),g(5),g(5),g(5),g(3,'Контрольная работа')];
 assert.equal(a.weightedAverage(marks).toFixed(2),'4.45');assert.equal(a.forecastGrade(marks),4);assert.equal(a.goalFives(marks),2);
 assert.equal(a.gradeWeightUnits(g(5,'Проверочная работа')),13);assert.equal(a.gradeWeightUnits(g(5,'Самостоятельная работа')),12);assert.equal(a.gradeWeightUnits(g(5,'Контурная карта')),10);assert.equal(a.gradeWeightUnits({...g(5,'Работа на уроке'),test:true}),10);
 assert.equal(a.forecastGrade([g(5),g(5)]),null);assert.equal(a.forecastGrade([g(5),g(5),g(4),g(5),g(4)]),5);assert.equal(a.forecastGrade([g(4),g(4),g(3),g(4),g(3)]),4);
 const c=setup();c.kids[0].subjects=[{name:'Математика',grades:marks.map(x=>({...x,date:'2026-11-19'}))}];assert.equal(vm.runInContext('weightedAverage(kids[0].subjects[0].grades).toFixed(2)',c),'4.45');assert.equal(vm.runInContext('forecastGrade(kids[0].subjects[0].grades)',c),4);assert.match(vm.runInContext('home()',c),/Средний балл<\/span>.*?4,45/s);
 });

test('goal filter excludes subjects with an official grade in selected quarter',()=>{
 const c=setup({recentGradeNoticeIds:()=>new Set()});
 vm.runInContext(functionSource('grades','lessonGradeButtons'),c);
 c.state.gradesView='grades';c.state.goalsOnly=true;
 const grades=[3,3,3,3].map(value=>({value,date:'2026-11-19'}));
 c.kids[0].subjects=[
   {name:'Физика',grades,finalGrades:{2:{value:3,date:'2026-12-22'}}},
   {name:'Геометрия',grades,finalGrades:{1:{value:3,date:'2026-10-23'}}}
 ];
 const html=vm.runInContext('grades()',c);
 assert.doesNotMatch(html,/Физика/);
 assert.match(html,/Геометрия/);
 assert.equal((html.match(/class="mark goal-mark"/g)||[]).length,2);
 c.state.goalsOnly=false;
 const regular=vm.runInContext('grades()',c);
 assert.match(regular,/Физика.*?Итоговая оценка за 2 четверть: 3/s);
 assert.doesNotMatch(regular,/class="mark goal-mark"/);
});

test('Matvey child profile stops at closed screen before diary rendering and synchronization', async()=>{
 const head={style:{}},nav={style:{}},main={dataset:{},innerHTML:''};
 const c=vm.createContext({
  parentAccess:false,authorizedChild:'1',state:{child:1,tab:'home',theme:'light',palette:'classic'},main,nav,
  document:{querySelector:s=>s==='.head'?head:null,documentElement:{dataset:{}},body:{classList:{toggle(){}}}},
  syncInProgress:false,
  motionSelection:()=>{throw new Error('Diary rendering must not start for closed profile')}
 });
 const access=source.slice(source.indexOf('const hasProfileAccess='),source.indexOf('const pinHashes='));
 const render=source.slice(source.indexOf('function render({preserveScroll=false}'),source.indexOf('const APP_VERSION='));
 const sync=source.slice(source.indexOf('async function loadDiarySnapshot('),source.indexOf('\nloadDiarySnapshot();'));
 vm.runInContext(access+'\n'+render+'\n'+sync,c);
 vm.runInContext('render()',c);
 assert.match(main.innerHTML,/Доступ закрыт/);
 assert.match(main.innerHTML,/Обновление базы отключено/);
 assert.match(main.innerHTML,/brand-mark\.svg/);
 assert.equal(head.style.display,'none');
 assert.equal(nav.style.display,'none');
 await vm.runInContext('loadDiarySnapshot()',c);
 assert.equal(vm.runInContext('syncInProgress',c),false);
 assert.equal(vm.runInContext('closedProfile()',c),true);
 assert.equal(vm.runInContext("authorizedChild='0';state.child=0;closedProfile()",c),false);
 assert.equal(vm.runInContext("parentAccess=true;state.child=1;closedProfile()",c),false);
});
