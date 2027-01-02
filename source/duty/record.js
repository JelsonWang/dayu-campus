import {campus,house,getBoard} from './public.js'
import {notebook,walkClock,validPlace} from './notebook.js'

const privacyKey='dy-anonymous-visits-1'
const limits=[40,4,4,3,1]
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
function device(){
 const ua=navigator.userAgent||''
 if(/HarmonyOS|OpenHarmony/i.test(ua))return 1
 if(/iPhone|iPad|iPod/i.test(ua)||/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)return 2
 if(/Android/i.test(ua))return 0
 return /Win|Mac|Linux|X11|CrOS/i.test(ua)?3:4
}
function randomTicket(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
}
async function send(body,last=false){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9600)
 try{
  const res=await fetch(house+'/api/visit',{method:'POST',body:JSON.stringify(body),keepalive:last,
   credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:ctrl.signal})
  if(!res.ok)throw new Error('暂时无法登记')
  return await res.json()
 }finally{clearTimeout(timer)}
}

// 仅由正式站启动页持有随机票。内层场景没有写入地址或可供跟踪的持久编号。
export function countVisits(publish){
 if(location.origin!==new URL(campus).origin||!location.pathname.startsWith(new URL(campus).pathname))
  return {view(){},receive(){},destroy(){}}
 const restricted=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||
  window.doNotTrack==='1'||!globalThis.crypto?.getRandomValues
 let enabled=true
 try{enabled=localStorage.getItem(privacyKey)!=='no'}catch{}
 const setting=()=>restricted?'protected':enabled?'on':'off'
 let current=null,inScene=false,visible=true,loaded=false,kind=0,stopped=false
 let timer=null,lockPending=null,failed=false,latest=null,checked=0,readPending=false
 const front=()=>!stopped&&visible&&!document.hidden&&inScene&&loaded
 const willing=()=>front()&&setting()==='on'
 const journal=notebook(!restricted&&enabled)
 const tick=walkClock(journal,(id,ms)=>{
  if(current&&setting()==='on'){
   current.times[id]=(current.times[id]||0)+ms
   current.elapsed[id]=(current.elapsed[id]||0)+ms
  }
 })
 const local=()=>front()&&!lockPending
 const chronometer=setInterval(()=>{if(local())tick(true)},2500)
 const post=()=>publish({type:'dy:duty-info',admitted:loaded,mode:setting(),online:navigator.onLine!==false&&Date.now()-checked<92000?latest:null})
 function update(data){
  if(integer(data?.online,1e9)){latest=data.online;checked=Date.now()}
  post()
 }
 async function read(){
  if(readPending||Date.now()-checked<26000)return
  readPending=true
  try{const info=await getBoard('live',house);if(!current&&front())update(info)}catch{post()}finally{readPending=false}
 }
 // 以区域编号排序，合并同一地点多次停留。保留不足一秒的余数，不上送顺序、时间点或坐标。
 function summary(session,op){
  const stays=[]
  let left=95
  for(const id of Object.keys(session.times).map(Number)){
   const n=Math.min(left,Math.floor(session.times[id]/1000))
   if(!n)continue
   stays.push([id,n,session.visited.has(id)?0:1])
   session.visited.add(id)
   session.times[id]-=n*1000
   left-=n
  }
  const events=session.counts.splice(0,5,0,0,0,0,0)
  const data={op,ticket:session.ticket,seq:++session.seq,events,stays}
  if(op==='leave'&&!session.cleared){
   const top=Object.entries(session.elapsed).sort((a,b)=>b[1]-a[1])[0]
   data.favorite=top&&top[1]>=1000?+top[0]:0
   Object.assign(data,journal.reach(Date.now()))
  }
  return data
 }
 function end(){
  const session=current
  if(!session)return
  current=null
  // 最后一次离开只清票。关闭统计时连同尚未发送的几项计数一起丢弃。
  if(setting()!=='on'){session.cleared=true;session.times={};session.counts.fill(0)}
  const data=summary(session,'leave')
  send(data,true).then(v=>{if(!current)update(v)}).catch(()=>{})
  session.unlock?.()
 }
 const fresh=()=>({ticket:randomTicket(),since:Date.now(),seq:0,visited:new Set(),counts:[0,0,0,0,0],times:{},elapsed:{}})
 async function report(session){
  if(session.busy||current!==session)return
  session.busy=true
  const data=session.pending??(session.registered?summary(session,'beat'):
   {op:'enter',ticket:session.ticket,seq:0,device:device(),load:kind})
  session.pending=data
  try{
   const res=await send(data)
   if(current!==session){
    // 极快关闭时离开包可能先到。已登记的旧票再清一次，服务端按票去重。
    if(res?.active)send(summary(session,'leave'),true).catch(()=>{})
    return
   }
   update(res)
   if(!res.active){
    current=null
    session.unlock?.()
    if(session.registered&&willing())setTimeout(step,500)
   }else if(res.received){
    if(res.town)journal.town(res.now*1000,res.town)
    session.registered=true
    session.pending=null
   }
  }catch{
   // 同一票号、同一序号重试，优先消除网络重传带来的重复到访。
   if(current===session){
    if(!session.registered&&Date.now()-session.since>87000)end()
    post()
   }
  }finally{session.busy=false}
 }
 function start(unlock){
  if(!willing()||current||navigator.onLine===false){unlock?.();return}
  current=fresh();current.unlock=unlock;tick(local())
  report(current)
 }
 // 在前台排队等同一浏览器的登记权。现有窗口退出时直接接班，退到后台则取消排队。
 function cancelWait(){
  const slot=lockPending
  if(!slot)return
  lockPending=null
  clearTimeout(slot.preview)
  slot.controller.abort()
 }
 function takeTurn(){
  if(!navigator.locks?.request){start();return}
  if(lockPending){read();return}
  const slot=lockPending={controller:new AbortController()}
  slot.preview=setTimeout(()=>{if(lockPending===slot)read()},180)
  navigator.locks.request('dayu-campus-visit',{signal:slot.controller.signal},()=>{
   if(lockPending!==slot)return
   clearTimeout(slot.preview)
   lockPending=null
   return new Promise(release=>start(release))
  }).catch(()=>{
   if(lockPending!==slot)return
   clearTimeout(slot.preview)
   lockPending=null
   start()
  })
 }
 function step(){
  clearTimeout(timer)
  if(!willing()||navigator.onLine===false)cancelWait()
  tick(local()&&(!willing()||!!current||navigator.onLine===false))
  if(!willing())end()
  if(navigator.onLine===false)checked=0
  if(!front()||navigator.onLine===false){post();return}
  timer=setTimeout(step,30000)
  if(!willing()){read();return}
  if(current){report(current);return}
  takeTurn()
 }
 function leave(){visible=false;step()}
 function resume(){visible=true;step()}
 function storage(e){
  journal.storage(e)
  if(e.key!==privacyKey&&e.key!==null)return
  enabled=e.newValue!=='no'
  step();post()
 }
 const listeners=[[window,'pagehide',leave],[window,'pageshow',resume],[document,'visibilitychange',step],
  [window,'online',step],[window,'offline',step],[window,'storage',storage]]
 for(const [t,k,f] of listeners)t.addEventListener(k,f)
 function receive(data){
  if(stopped||!data||data.type!=='dy:duty')return
  const {op,value}=data
  if(op==='status')return post()
  if(op==='preference'&&typeof value==='boolean'&&!restricted){
   enabled=value
   try{localStorage.setItem(privacyKey,enabled?'yes':'no')}catch{}
   post();step()
  }
  if(op==='ready'&&integer(value,3)){
   if(!loaded){kind=value;loaded=true;step()}
   post()
  }
  if(op==='failed'&&!loaded&&inScene&&!failed&&setting()==='on'&&!document.hidden){
   failed=true
   send({op:'failed',ticket:randomTicket(),seq:0}).catch(()=>{})
  }
  if(op==='journal'&&front()&&['read','remember','forget','pause'].includes(value)){
   tick(local())
   journal.option(value)
   publish({type:'dy:walkbook',book:journal.snapshot(Date.now())})
   return
  }
  if(op==='area'&&validPlace(value))tick(local(),value)
  if(op==='event'&&integer(value,3)&&local())journal.event(Date.now(),value)
  if(!current||!willing())return
  if(op==='event'&&integer(value,4))current.counts[value]=Math.min(limits[value],current.counts[value]+1)
 }
 return {
  receive,
  view(on){if(inScene!==on){inScene=on;step()}},
  destroy(){stopped=true;clearInterval(chronometer);tick(false);clearTimeout(timer);cancelWait();end();for(const [t,k,f] of listeners)t.removeEventListener(k,f)}
 }
}
