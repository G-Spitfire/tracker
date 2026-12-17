'use strict'
// A common regression for the two WordScene paths published together by Pages.
// Both must preserve the three required two-way retrieval passes on a perfect lesson.
const test=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const original=require('../engine.js')
const currentRoot=path.resolve(__dirname,'../../wordscene2')
const available=fs.existsSync(path.join(currentRoot,'model.js'))
test('Both WordScene paths require three complete passes per direction',{skip:!available},()=>{
 const current=require(path.join(currentRoot,'model.js'))
 const ids=Array.from({length:10},(_,i)=>i)
 const a=original.start(original.empty(),'new',ids.map(String))
 while(a.stage==='learn')original.learnNext(a)
 while(a.stage==='recall'&&a.answers.length<100)original.answer(a,true)
 const b=current.begin(ids)
 while(b.queue.length&&b.events.length<100)current.act(b,true,100)
 for(const i of ids)for(const d of [0,1]){
  const expected=a.answers.filter(e=>e.id===String(i)&&e.dir===1-d).length
  assert.equal(expected,3)
  assert.equal(b.events.filter(e=>e.id===i&&e.d===d).length,expected)
 }
})
test('WordScene dictionary, lessons and offline manifest',{skip:!available,timeout:60000},()=>{
 execFileSync(process.execPath,['test.cjs'],{cwd:currentRoot,stdio:'inherit',timeout:55000})
})
test('WordScene phone widths, saved lesson and offline assets in a clean browser',{skip:!available,timeout:65000},async()=>{
 await require(path.join(currentRoot,'tests','browser.cjs'))()
})
