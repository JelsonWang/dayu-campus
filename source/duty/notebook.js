import {areas,campusOf} from './zones.js'

// 手账按北京时间分日，只存各地停留毫秒、两校用时和四项活动合计。没有路线、票号或个人资料。
const key='dayu.walkbook.1',dayLength=86400000
const dayAt=ms=>Math.floor((ms+28800000)/dayLength)
const january=(day,offset=0)=>Date.UTC(new Date(day*dayLength).getUTCFullYear()+offset,0,1)/dayLength
const blank=()=>({time:0,old:0,new:0,visits:0,events:[0,0,0,0],places:{}})
const counter=n=>Number.isSafeInteger(n)&&n>=0
function valid(row){
 return row&&[row.time,row.old,row.new,row.visits].every(counter)&&Array.isArray(row.events)&&
  row.events.length===4&&row.events.every(counter)&&row.places&&typeof row.places==='object'&&
  Object.entries(row.places).every(([k,n])=>Number(k)>0&&Number(k)<=areas.length&&String(+k)===k&&counter(n))
}
function plus(a,b){
 for(const f of ['time','old','new','visits'])a[f]+=b[f]
 b.events.forEach((n,i)=>{a.events[i]+=n})
 for(const [k,ms] of Object.entries(b.places))a.places[k]=(a.places[k]||0)+ms
 return a
}
export const validPlace=n=>Number.isInteger(n)&&n>=-2&&n<=areas.length
export function notebook(defaultSave=true){
 let store=null,keep=false,limited=false,rows={},pending={},session=blank(),started=false
 try{store=localStorage;keep=(store.getItem(key+'.save')??(defaultSave?'yes':'no'))==='yes'}catch{limited=true}
 // 同一浏览器只留今、上年各一组不重复的城市代号，不留日期、顺序或城市名。
 const citiesKey=key+'.cities'
 const yearOf=ms=>new Date(dayAt(ms)*dayLength).getUTCFullYear()
 function town(now,code){
  const year=yearOf(now)
  if(!store)return {}
  try{
   const groups=JSON.parse(store.getItem(citiesKey)||'{}')
   const codes=y=>Array.isArray(groups?.[y])?groups[y].filter(v=>Number.isInteger(v)&&v>=1101&&v<=8299):[]
   const list=new Set(codes(year))
   if(keep&&Number.isInteger(code)&&code>=1101&&code<=8299&&!list.has(code)){
    list.add(code)
    store.setItem(citiesKey,JSON.stringify({[year-1]:codes(year-1),[year]:[...list].sort((a,b)=>a-b)}))
   }
   return {year,reach:list.size,last:codes(year-1).length}
  }catch{return {}}
 }
 function reach(now){
  if(!keep)return {}
  const {year,reach}=town(now)
  return reach?{year,reach}:{}
 }
 function reload(){
  if(!store)return
  try{
   const parsed=JSON.parse(store.getItem(key)||'{}')
   rows={}
   const d=dayAt(Date.now())
   for(const [t,row] of Object.entries(parsed||{})){
    if(Number.isInteger(+t)&&+t>=january(d,-1)&&+t<=d&&valid(row))rows[t]=row
   }
  }catch{limited=true;keep=false;store=null}
 }
 function flush(){
  if(!keep||!store)return
  reload()
  if(!keep)return
  for(const [d,r] of Object.entries(pending))plus(rows[d]??=blank(),r)
  pending={}
  try{store.setItem(key,JSON.stringify(rows))}
  catch{limited=true;keep=false;store=null}
 }
 function apply(now,change){
  change(session)
  if(keep)change(pending[dayAt(now)]??=blank())
 }
 function enter(now){
  if(started)return
  started=true
  apply(now,r=>r.visits++)
 }
 function stay(now,ms,place){
  if(!ms||!validPlace(place))return
  const midnight=dayAt(now)*dayLength-28800000
  if(now-ms<midnight){
   const tail=now-midnight
   add(midnight-1,ms-tail)
   ms=tail
  }
  if(ms)add(now,ms)
  function add(end,n){
   apply(end,r=>{
    r.time+=n
    if(place!==0)r[place<0?(place===-1?'old':'new'):campusOf(place)]+=n
    if(place>0)r.places[place]=(r.places[place]||0)+n
   })
  }
 }
 function event(now,id){
  if(Number.isInteger(id)&&id>=0&&id<4)apply(now,r=>r.events[id]++)
 }
 function option(op){
  if(op==='forget'){
   try{store?.removeItem(key);store?.removeItem(citiesKey)}catch{limited=true;return}
   rows={};pending={};session=blank();started=false
  }
  if(!['remember','pause','forget'].includes(op)||!store)return
  if(op==='pause')flush()
  keep=op==='remember'
  try{store?.setItem(key+'.save',keep?'yes':'no')}catch{keep=false;limited=true}
 }
 function storage(e){
  if(e.key===key+'.save'||e.key===null){keep=!!store&&e.newValue==='yes';pending={}}
  if(!e.key||e.key===key&&e.newValue===null){rows={};pending={};session=blank();started=false}
 }
 function snapshot(now){
  if(keep)flush()
  else if(store)reload()
  const today=dayAt(now)
  const jan=january(today),cities=town(now)
  const periods=[[today,today],[today-6,today],[today-29,today],[jan,today],[january(today,-1),jan-1]].map(([from,to])=>{
   const data=blank()
   const days=[]
   for(const [day,r] of Object.entries(rows))if(+day>=from&&+day<=to){plus(data,r);days.push([+day,r.time])}
   return {...data,days,from,to,span:to-from+1}
  })
  periods[3].reach=cities.reach||0;periods[4].reach=cities.last||0
  return {today,periods,session:{...session,span:0,days:[]},keep,limited}
 }
 return {enter,stay,event,option,flush,snapshot,storage,town,reach}
}

// 角色只在跨区时改变计时归属。暂停、翻页和页面不可见时立即截断，唤醒后不追补休眠时间。
export function walkClock(book,collect){
 let last=null,location=0,saved=0
 function tick(running,where=location){
  const now=Date.now(),t=Math.round(performance.now())
  if(last!==null){
   const dt=t-last
   if(dt>0&&dt<=9000){
    book.stay(now,dt,location)
    if(location>0)collect?.(location,dt)
   }
  }else if(running)book.enter(now)
  if(last!==null&&!running||running&&t-saved>=12000){book.flush();saved=t}
  last=running?t:null
  if(validPlace(where))location=where
 }
 return tick
}
