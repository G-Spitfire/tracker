'use strict'
const Model=(()=>{
const day=(d=new Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
function catalog(base,extra){
 const topics=Object.fromEntries(base.topics.map(t=>[t.id,t.name]))
 const words=base.words.map(w=>{
  const unit=w.curriculum?.E||'',g=Number(unit[0])||2
  const m=unit.match(/Module (\d+)/i),u=unit.match(/Unit[e]? (\d+)/i)
  const second={'My home':1,'In the bath':1,'My birthday':2,'My favourite food':2,'Yummy chocolate':2,'My animals':3,'I can jump':3,'At the circus':3,'My toys':4,'She has got blue eyes':4,'My holidays':5,'Itʹs windy!':5}
  const mod=m?.[1]||(g===3&&u?Math.ceil(+u[1]/2):g===2?second[unit.slice(3).replace(/\.$/,'')]:'')
  return {...w,grade:g,theme:topics[w.topics[0]]||'Тело и здоровье',book:unit?'Spotlight '+g+(mod?' · Модуль '+mod:' · '+unit.slice(3).replace(/, с\..*/,'').replace(/\.$/,'')):'',original:true}
 })
 const keys=new Set(words.map(w=>w.en))
 for(const line of extra.trim().split(/\r?\n/)){
  const [header,...pairs]=line.split('|')
  for(const entry of pairs){
   const parts=entry.match(/^(.+?) ([а-яё0-9].*)$/i)
   if(!parts)throw Error(entry)
   const [,en,ru]=parts
   if(keys.has(en))continue
   keys.add(en)
   words.push({en,ru,grade:+header[0],theme:header.slice(2),book:''})
  }
 }
 return words
}
function mix(a){a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function order(group,previous){
 const a=mix(group)
 if(a.length>1&&a[0]===previous)a.push(a.shift())
 return a
}
function batch(s){
 const previous=s.group||[]
 const right=previous.filter(id=>s.events.find(e=>e.id===id&&e.d===0)?.ok).length
 const rate=previous.length?right/previous.length:0
 const target=!previous.length?5:rate<.7?3:rate===1?7:5
 // Avoid leaving a single word for the final round.
 const count=s.left.length>target&&s.left.length-target<3?Math.max(3,s.left.length-3):target
 const group=s.left.splice(0,count)
 s.group=group;s.round=(s.round||0)+1
 const recall=order(group,group.at(-1)),recognition=order(group,recall.at(-1))
 s.queue.push(...group.map(id=>({id,d:2})),...recall.map(id=>({id,d:0})),...recognition.map(id=>({id,d:1})))
}
function begin(ids,review=false,cards=null,t=day()){
 const s={ids,left:[...ids],queue:[],hits:{},tries:{},review,events:[],edition:23}
 if(review){
  s.left=[]
  for(const d of [0,1]){
   const active=ids.filter(id=>!cards||!cards[id]?.tracks||cards[id].tracks[d].due<=t)
   s.queue.push(...order(active,s.queue.at(-1)?.id).map(id=>({id,d})))
  }
 }else batch(s)
 return s
}
function act(s,ok,ms,hint=false,now=day()){
 const {id,d}=s.queue.shift(),k=id+':'+d
 const pass=ok&&!hint
 s.events.push({id,d,ms,ok:pass,hint,day:now})
 if(d!==2){
  s.tries[k]=(s.tries[k]||0)+1
  s.hits[k]=pass?(s.hits[k]||0)+1:0
  const goal=d===0&&!s.review&&(s.edition!==23||s.tries[k]>1)?2:1
  if(s.tries[k]<4&&s.hits[k]<goal){
   let gap=Math.min(s.queue.length,pass?7:3)
   while(gap<s.queue.length&&(s.queue[gap]?.id===id||s.queue[gap-1]?.id===id))gap++
   s.queue.splice(gap,0,{id,d})
  }
 }
 if(!s.review&&s.left.length&&!s.queue.length)batch(s)
 // Prefer intervening words over immediate echoes when a retry is due.
 if(s.queue[0]?.id===id&&s.queue[0].d!==2){
  const i=s.queue.findIndex(x=>x.id!==id&&x.d!==2)
  if(i>0)s.queue.unshift(s.queue.splice(i,1)[0])
 }
}
function alternatives(id,ids,words){
 const options=[id],seen=new Set([words[id].ru.toLowerCase()])
 const sample=pool=>{
  for(const i of mix(pool)){
   if(options.length===4)break
   const value=words[i].ru.toLowerCase()
   if(!seen.has(value)){seen.add(value);options.push(i)}
  }
 }
 sample(ids)
 if(options.length<4)sample(words.filter(x=>x.theme===words[id].theme).map(x=>x.i))
 if(options.length<4)sample(words.map(x=>x.i))
 return mix(options)
}
function finish(db,s,t=day()){
 for(const id of s.ids){
  const r=db.cards[id]||{start:s.events.find(e=>e.id===id)?.day??t,step:0,due:t}
  const tracks=r.tracks||[0,1].map(()=>({step:r.step,due:r.due}))
  const attempts=[]
  for(const d of [0,1]){
   const first=s.events.find(e=>e.id===id&&e.d===d)
   if(!first)continue
   const x=tracks[d]
   attempts.push(first.ok)
   if(!first.ok){x.step=0;x.due=t+1}
   else if(x.due<=t){
    if(s.review)x.step=Math.min(5,x.step+1)
    x.due=t+[1,2,4,7,16,30][x.step]
   }
  }
  r.tracks=tracks
  r.step=Math.min(...tracks.map(x=>x.step))
  r.due=Math.min(...tracks.map(x=>x.due))
  r.pass=attempts.length>0&&attempts.every(Boolean)
  db.cards[id]=r
 }
 db.log.push({day:t,review:s.review,events:s.events,edition:s.edition||21})
 db.session=null
}
return {catalog,day,begin,act,finish,mix,alternatives}
})()
if(typeof module!=='undefined')module.exports=Model
