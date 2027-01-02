import {diningWing,diningCell,diningStep,diningFlight,inFoodStair,onPorch,porchLeft} from './diningPlan.js'
import {fortSurface,alongFort,stairRay} from './fortPlan.js'
import {lastLevel,stairTop,roofWalk} from './yingRoofPlan.js'
import {wrongSide} from './washroomPlan.js'
import {libraryWing,libraryCell} from './libraryPlan.js'
import {skyFloor,skyY,onLink} from './skyway.js'
import {homeY,allWings,roomPose,firstRise,corridorZ} from './decks.js'
import {labWing,labIIWing,inTower,towerFlight,towerStep} from './labPlan.js'
import {len,clamp,mix} from './data.js'
import {Navigator,BODY,GUARD} from './nav.js'
import {eastBridge} from './dimensions.js'
import {W,block} from './world.js'

// 每层的平面包含走廊、门洞和室内家具。楼梯使用两个反向坡段，半层平台把两段连接起来。
const pitch=1.06
const check=(o,x,z,r)=>{
 let u=Math.abs(o.x-x)-o.w,v=Math.abs(o.z-z)-o.d
 return u<r&&v<r&&(u<=0||v<=0||u*u+v*v<r*r)
}
export function initDecks(){
 const campus=W.data.id
 W.buildings=campus==='old'?[...allWings.old,libraryWing(homeY),diningWing(homeY),labWing(homeY),labIIWing(homeY)]:allWings[campus]
 W.washWing=W.buildings.find(b=>b.id==='ying')
 W.decks=W.buildings.map(b=>({b,levels:b.levels.map(l=>({...l,obs:[],spatial:{}}))}))
 for(let [point,wing,slot] of campus==='new'?[['room','westclass',1]]:[['class','guang',3],['study','ying',2]]){
  let v=W.data.points.find(a=>a.id===point),b=W.buildings.find(t=>t.id===wing)
  const {x,z,vx,vz,tx,tz,block,f,fy}=roomPose(b,0,b.levels[0].rooms.find(k=>k.index===slot))
  Object.assign(v,{x,z,vx,vz,tx,tz,block,f,fy,slot})
 }
 W.portals=[]
 W.floorGrids=new Map()
}
export function barrier(b,f,x,z,w,d){
 if(w<=0||d<=0)return
 if(f===0)block(x,z,w,d,b.y(1),0)
 let l=W.decks.find(d=>d.b===b).levels[f]
 let o={x,z,w:w*.5,d:d*.5}
 l.obs.push(o)
 for(let i=Math.floor((x-w*.5-.65)/3);i<=Math.floor((x+w*.5+.65)/3);i++)
  for(let j=Math.floor((z-d*.5-.65)/3);j<=Math.floor((z+d*.5+.65)/3);j++)
   (l.spatial[i*4096+j]??=[]).push(o)
}
export function stairFlight(b,s,f){
 if(b.tower)return towerFlight(b,s,f)
 if(b.dining)return diningFlight(b,s,f)
 let left=s.x+s.dir*pitch,right=s.x-s.dir*pitch,a=b.B,t=b.T,y=b.y(f),up=b.y(f+1),h=y+firstRise(b,s,f)
 if(s.entry&&f===0){
  const {approach,start,knee,turn,end,mid}=s.entry,{aisle,frontRun,rise,merge,join,top,exit}=b.lobby
  return [[approach,aisle,y],[start,aisle,y],[knee,aisle,y+rise],[turn,aisle,y+rise],
   [turn,frontRun,y+rise],[knee,frontRun,y+rise],[end,frontRun,y+merge],[mid,frontRun,y+merge],
   [mid,join,y+merge],[mid,top,up],[mid,exit,up]]
 }
 return [[left,corridorZ(b,f,left),y],[left,a,y],[left,t,h],[left,t-1.14,h],[right,t-1.14,h],[right,t,h],[right,a,up],[right,b.roof&&f===b.n-1?b.roof.door:b.hall,up]]
}
export function wingAt(w,x,z,r=0){
 return w.decks?.find(({b})=> (x>=b.left-r||b.dining&&onPorch(b,x,z,-r))&&x<=b.right+r&&z>=b.N-r&&
  (z<=b.F+r||inTower(b,x,z,r)||onYingBay(b,x,z)||b.lobby&&Math.abs(x-b.x)<=b.lobby.porch.half+r&&z<=b.lobby.porch.front+r||
   b.terrace&&(x>=b.terrace.left-r&&x<=b.terrace.right+r&&z<=b.terrace.front+r||onScreenDeck(b,b.n-1,x,z,r))))?.b
}
const onYingBay=(b,x,z)=>b.id==='ying'&&Math.abs(x-b.stairs[1].x)<b.stairs[1].w/2&&z<=b.F+1.24
const onScreenDeck=(b,f,x,z,r=0)=>b.roof&&f===b.n-1&&x>=b.terrace.left-r&&x<=b.roof.split+r&&z<=b.F+b.roof.projection+r
const onTerrace=(b,f,x,z,r=0)=>onScreenDeck(b,f,x,z,r)||b.terrace&&f>=b.terrace.first&&f<=b.terrace.last&&
 x>=b.terrace.left-r&&x<=b.terrace.right+r&&z<=b.terrace.front+r
// 以左右镜像的局部横坐标量取梯程。末段跨在起步上方，按脚底高度分层。
// segment 与 stairFlight 的线段一一对应，支持在转角临时改变目的地。
function entrySurface(b,x,z,y,r=0){
 const e=b.lobby
 if(!e||z<Math.min(e.back,e.top-r)-.001||z>e.join+e.width-r-.026||y>b.y(1)+.25)return null
 const s=b.stairs[+(x>b.x)],{wall,start,end,knee,far,mid}=s.entry
 const u=(wall-x)*s.dir,lim=p=>(wall-p)*s.dir,at=(h,segment)=>({s,high:homeY+h,segment})
 if(u<0||u>lim(far)-r-.03)return null
 if(u<lim(end)&&y>=homeY+e.merge-.35){
  if(u<r+.03)return null
  if(z<e.join){
   if(u>lim(end)-r-.03)return null
   return at(mix(e.merge,b.H,clamp((e.join-z)/(e.join-e.top),0,1)),8)
  }
  return at(e.merge,z<e.frontRun&&u<=lim(mid)+.001?7:6)
 }
 if(z<e.back+r+.026)return null
 if(u>lim(knee)+r+.04)return at(e.rise,3)
 if(z<e.join-.064-r-.025&&u>=lim(start)-.0001){
  const t=clamp((u-lim(start))/(lim(knee)-lim(start)),0,1)
  return at(t*e.rise,u>lim(knee)?2:1)
 }
 if(z>e.join+r+.025&&u>=lim(end)-.0001){
  const t=clamp((u-lim(end))/(lim(knee)-lim(end)),0,1)
  return at(e.merge-t*e.rise,u>lim(knee)?4:5)
 }
 return null
}
function inRoundOffice(b,f,x,z){
 return f===1&&b.roundOffice&&Math.abs(x-b.x)<b.roundOffice.w/2&&z>b.F&&z<b.lobby.porch.front
}
function floorIndex(b,y){
 const h=y-b.y(0)
 if(!b.firstExtra)return h/b.H
 return h<b.H+b.firstExtra?h/(b.H+b.firstExtra):(h-b.firstExtra)/b.H
}
// 丽泽二楼的回梯下方是平地。按上方梯段的斜底留出站立净高，避免走进低矮的转台底下。
function underReturn(b,s,x,z,r=0){
 if(!s.entry)return false
 const offset=(s.x-x)*s.dir
 const headroom=b.H*.5*(1+(z-r-b.T)/(b.B-b.T))-.31
 return offset>r+.101&&offset<s.w/2-r-.118&&headroom>=1.91
}
export function inspectFloor(w,x,z,y,tolerance=.21){
 let b=wingAt(w,x,z,.12)
 if(!b)return null
 if(b.roof&&Math.abs(y-b.roof.top)<tolerance*b.H&&roofWalk(b,x,z))return {b,f:b.n,high:b.roof.top,roof:true}
 let q=floorIndex(b,y)
 let f=clamp(Math.round(q),0,b.n-1)
 if(inTower(b,x,z)){
  const hit=towerStep(b,x,z,y)
  return hit&&Math.abs(hit.high-y)<tolerance*b.H?hit:null
 }
 if(b.dining){
  if(inFoodStair(b,x,z)){
   const hit=diningStep(b,x,z,y)
   return hit&&Math.abs(hit.high-y)<tolerance*b.H?hit:null
  }
  return Math.abs(y-b.y(f))>tolerance*b.H?null:{b,f,r:diningCell(b,f,x,z),high:b.y(f)}
 }
 const a=entrySurface(b,x,z,y)
 if(a&&Math.abs(a.high-y)<tolerance*b.H)return {b,f:0,top:(a.high-homeY)/b.H,...a}
 if(inRoundOffice(b,f,x,z)&&Math.abs(y-b.y(f))<.31)return {b,f,r:b.roundOffice,high:b.y(f)}
 if(b.lobby&&f>0&&z>b.F+.12)return null
 if(b.terrace&&z>b.F+.12&&!onTerrace(b,f,x,z,.12)&&!onYingBay(b,x,z))return null
 let s=!b.tower&&b.stairs.find(s=>Math.abs(x-s.x)<=s.w/2&&z<b.B-.00001)
 if(s){
  let side=(x-s.x)*s.dir>0?0:1,t=clamp((b.B-z)/(b.B-b.T),0,1)
  // 首层门洞、半层平台和上层梯段投影重叠，按脚底实际高度识别。
  if((s.rear&&(side||z<=b.T)||s.entry)&&Math.abs(q)<.105)return {b,f:0,high:b.y(0),under:true}
  if(Math.abs(q-1)<.105&&underReturn(b,s,x,z))return {b,f:1,high:b.y(1),under:true}
  for(let j=Math.max(0,f-1);j<=Math.min(f,stairTop(b,s)-1);j++){
   if(s.entry&&j===0)continue
   const rise=firstRise(b,s,j)/(b.y(j+1)-b.y(j)),k=side?1-t*(1-rise):t*rise
   if(Math.abs(q-j-k)<tolerance)return {b,s,f:j,top:j+k,high:b.y(j+k),side,landing:z<=b.T}
  }
 }
 if(Math.abs(f-q)>tolerance)return null
 let l=b.levels[f]
 if(x<l.left-.1||x>l.right+.1)return null
 let r=b.interior?libraryCell(b,f,x,z):z<(b.lobby&&f===1&&Math.abs(x-b.x)<b.slots[2].w/2?b.lobby.office:b.front)?l.cells.find(o=>x>=o.l&&x<=o.r):null
 if(b.corridorEnd&&x>b.corridorEnd)r=l.rooms.at(-1)
 if(!r&&b.id==='ying'&&!f&&z<=b.F)r=l.rooms.find(o=>o.kind==='R'&&x>=o.l&&x<=o.r)
 return {b,f,r,high:b.y(f)}
}
function levelWalk(w,b,f,x,z,r){
 if(b.roof&&f===b.n)return roofWalk(b,x,z,r)
 if(inTower(b,x,z)){
  const p=towerStep(b,x,z,b.y(f),r)
  return !!p&&!p.s
 }
 let l=w.decks.find(d=>d.b===b).levels[f]
 if(!l||x<l.left&&!(b.dining&&f&&onPorch(b,x,z,r+.21))||x>l.right||z>b.F&&!inRoundOffice(b,f,x,z)&&!onTerrace(b,f,x,z)&&!onYingBay(b,x,z)||z<b.N||wrongSide(w,x,z,b.y(f)))return false
 // 从回梯下向横廊转弯时，寻路同样要绕开梯口的扶手端柱。
 if(b.lobby&&f===1&&z>=b.B&&z<b.B+r&&b.stairs.some(s=>Math.abs(x-s.x)<r+.101))return false
 if(b.dining?inFoodStair(b,x,z):!b.tower&&z<b.B-.00001&&b.stairs.some(s=>Math.abs(x-s.x)<s.w/2&&!(f===1&&underReturn(b,s,x,z,r))))return false
 let obs=l.spatial[Math.floor(x/3)*4096+Math.floor(z/3)]
 return !obs?.some(o=>check(o,x,z,r))
}
// 天桥平台、台阶和栏杆共用同一组边线。首层为平接通道，六层为萤竹楼独有。
function onBridge(w,x,z,f,r){
 const {left,right,near,far}=eastBridge
 return w.data?.id==='old'&&f>=0&&f<w.buildings[3].n&&x>=left&&x<=right&&
  (f?z>far+r+.055&&z<near-r-.103:z>=far&&z<near-r-.103&&w.walk(x,z,r))
}
function bridgeHeight(w,x,f){
 const {cuts:[a,b],rise}=eastBridge
 if(x<=a)return w.buildings[2].y(f)
 if(x>=b)return w.buildings[3].y(f)
 return w.buildings[3].y(f)+(f?rise:0)
}
function bridgeAt(w,x,z,y,r,tolerance=.26){
 if(w.data?.id!=='old'||x<eastBridge.left||x>eastBridge.right)return null
 const f=Math.round((y-homeY)/w.buildings[3].H)
 if(!onBridge(w,x,z,f,r))return null
 const high=bridgeHeight(w,x,f)
 return Math.abs(high-y)<tolerance?{f,high,b:w.buildings[2]}:null
}
// 返回与上一步脚底高度相接的表面。即使上下层投影重叠，也不能穿过楼板。
export function stepY(w,x,z,y,r=BODY,landing=null){
 if(!w.buildings)return w.walk(x,z,r)?w.height(x,z):null
 let b=wingAt(w,x,z)
 if(!b) {
  const stair=fortSurface(w,x,z,r)
  if(stair!=null)return Math.abs(stair-y)<.3?stair:null
  if(onLink(w,x,z,y,r))return skyY
  const link=bridgeAt(w,x,z,y,r)
  if(link)return link.high
  let h=w.height(x,z)
  // 仅室外地面允许跨越低障碍，楼梯、连廊和室内仍按原通行规则判断。
  if(landing)landing.ground=h
  return Math.abs(h-y)<.33&&w.walk(x,z,r,landing)?h:null
 }
 if(b.tower){
  if(inTower(b,x,z)){
   const p=towerStep(b,x,z,y,r)
   return p&&Math.abs(p.high-y)<.3?p.high:null
  }
  const f=Math.round(floorIndex(b,y))
  if(f<0||f>=b.n||Math.abs(y-b.y(f))>.32)return null
  return (f?levelWalk(w,b,f,x,z,r):w.walk(x,z,r))?b.y(f):null
 }
 if(b.dining){
  const s=b.stairs[0]
  if(inFoodStair(b,x,z)){
    const p=diningStep(b,x,z,y,r)
    return p&&Math.abs(p.high-y)<.3?p.high:null
  }
  const f=clamp(Math.round((y-homeY)/b.H),0,b.n-1)
  if(Math.abs(y-b.y(f))>.31)return null
  const east=b.stairs[1]
  if(f&&z>east.start-r-.09&&z<east.end&&x>east.l-r-.07){
   if(Math.abs(x-east.x)<r+.09||x<east.l+r+.055||x>east.r-r-.065)return null
   if(f===east.minFloor&&x>east.x||f===b.n-1&&x<east.x)return null
  }
  if(z>b.B-r-.04&&x>s.l-r&&x<s.r+r){
    if(Math.abs(x-s.x)<r+.09||x<s.l+r+.03||x>s.r-r-.03)return null
    const first=(x-s.x)*s.dir>0
    if(f===0&&!first||f===b.n-1&&first)return null
  }
  return (f?levelWalk(w,b,f,x,z,r):w.walk(x,z,r))?b.y(f):null
 }
 if(b.roof&&Math.abs(y-b.roof.top)<.325&&!(x>b.roof.s.l&&x<b.roof.s.r&&z<b.B)){
  return roofWalk(b,x,z,r)?b.roof.top:null
 }
 const entry=entrySurface(b,x,z,y,r)
 if(entry&&Math.abs(entry.high-y)<.3)return entry.high
 let s=b.stairs.find(s=>Math.abs(s.x-x)<s.w/2&&z<b.B-.00001)
 if(s){
  if(s.entry&&Math.abs(y-b.y(0))<.31)return w.walk(x,z,r)?b.y(0):null
  if(s.entry&&(x-s.x)*s.dir<0&&Math.abs(y-b.y(1))<.3)return levelWalk(w,b,1,x,z,r)?b.y(1):null
  if(s.rear&&((x-s.x)*s.dir<0||z<=b.T)&&Math.abs(y-b.y(0))<.31){
    if(Math.abs(x-s.x)>s.w/2-r-.118)return null
    return w.walk(x,z,r)?b.y(0):null
  }
  if(z<b.N+r+.14||Math.abs(x-s.x)>s.w/2-r-.118)return null
  if(z>b.T-r-.074&&Math.abs(x-s.x)<r+.101)return null
  let a=inspectFloor(w,x,z,y,.082)
  return a?.s&&Math.abs(a.high-y)<.3?a.high:null
 }
 let f=Math.round(floorIndex(b,y))
 if(f<0||f>=b.n||Math.abs(b.y(f)-y)>.32)return null
 if(z<b.B+r*.94&&z>=b.B&&b.stairs.some(q=>(f>0||!q.entry&&!q.rear)&&Math.abs(q.x-x)<r+.08))return null
 if(z<b.B+r&&f===0&&b.stairs.some(q=>!q.entry&&!q.rear&&x>=q.l&&x<=q.r&&(x-q.x)*q.dir<=0))return null
 if(z<b.B+r&&b.stairs.some(q=>f===stairTop(b,q)&&x>=q.l&&x<=q.r&&(x-q.x)*q.dir>=0))return null
 if(f===0)return w.walk(x,z,r)?b.y(0):null
 return levelWalk(w,b,f,x,z,r)?b.y(f):null
}
export function floorY(w,x,z){
 return wingAt(w,x,z)?.y(0)??(onBridge(w,x,z,0,0)?homeY:w.height(x,z))
}
export function groundNode(w,p){
 return [p[0],p[1],floorY(w,p[0],p[1])]
}
function localNav(w,b,f){
 const k=b.group+'/'+f
 if(w.floorGrids.has(k))return w.floorGrids.get(k)
 let group=w.buildings.filter(u=>u.group===b.group&&lastLevel(u)>=f)
 const left=u=>u.dining&&f?porchLeft(u):u.left
 let min=Math.min(...group.map(left)),max=Math.max(...group.map(u=>u.right))
 let north=Math.min(...group.map(u=>u.N))
 let south=Math.max(...group.map(t=>f<=1&&t.lobby?t.lobby.porch.front:t.terrace?.front??t.F+(t.tower?.depth??0)))
 let flat={
  bounds:[min-1,north-1,max+1,south+(f===0?2.6:1)],
  data:{id:'floor'},plan:group.map(k=>({pts:[[k.left,k.hall],[k.right,k.hall]],paint:'#fff',w:1.25,layer:1})),
  walk:(x,z,r)=>{
   if(z<north||z>south+(f===0?1.9:0)||x<min||x>max)return false
   if(f===0)return w.walk(x,z,r)
   let a=group.find(u=>x>=left(u)&&x<=u.right)
   return a?levelWalk(w,a,f,x,z,r):onBridge(w,x,z,f,r)
  },
  clear:(a,b,r)=>{
   let n=Math.ceil(len(a,b)/.113)
   for(let j=0;j<=n;j++)if(!flat.walk(mix(a[0],b[0],j/n),mix(a[1],b[1],j/n),r))return false
   return true
  }
 }
 // 阅览桌的椅背和墙柱之间只有一条窄道，细网格避免越过整条走道。
 const reading=f===0&&group.find(u=>u.id==='ying')
 if(reading){
  // 连通的六个开间按同一空间计算，避免点到下一排窗边却绕到室外走廊。
  const sections=reading.levels[0].rooms.filter(r=>r.kind==='R')
  if(sections.length)flat.plan.push({pts:sections.map(r=>[r.x,r.cz]),w:reading.front-reading.N+2,layer:1})
 }
 let nav=new Navigator(flat,reading?.165:group.includes(w.washWing)?.18:.235)
 w.floorGrids.set(k,nav)
 return nav
}
function flatRoute(w,a,d,b,f){
 let src=a.slice(0,2),dest=d.slice(0,2)
 let nav=b?localNav(w,b,f):(w.nav??=new Navigator(w))
 let path=nav.route(src,dest)
 if(!path)return null
 if(b?.group==='east'&&f>0&&f<w.buildings[3].n){
  // 导航会将两端教室间的直路简化为一条线。插入踏步边缘节点，避免在整条外廊上渐变高度。
  const result=[],{left,right,cuts:[a,c]}=eastBridge
  const cuts=[left,a-.045,a+.045,c-.045,c+.045,right]
  for(let i=0;i<path.length;i++){
   const [x,z]=path[i]
   if(i){
    const [u,v]=path[i-1]
    for(const t of (u<x?cuts:cuts.slice().reverse())){
     if(t<=Math.min(x,u)||t>=Math.max(x,u))continue
     result.push([t,mix(v,z,(t-u)/(x-u)),bridgeHeight(w,t,f)])
    }
   }
   result.push([x,z,bridgeHeight(w,x,f)])
  }
  return result
 }
 // 北穿廊门槛和路面分开取高，避免把最后一级摊到整段穿堂。
 if(!f&&w.data.id==='old'){
  const lab=w.buildings.find(q=>q.id==='lab1'),s=lab?.stairs[0]
  if(s)for(let j=path.length-1;j>0;j--){
   const [x,z]=path[j-1],[u,v]=path[j]
   if((z-lab.N)*(v-lab.N)>=0)continue
   const at=t=>mix(x,u,(t-z)/(v-z))
   if(Math.abs(at(lab.N)-s.x)>s.w/2)continue
   const cuts=[lab.N-.537,lab.N-.181,lab.N+.015]
   if(v<z)cuts.reverse()
   path.splice(j,0,...cuts.filter(t=>(t-z)*(t-v)<0).map(t=>[at(t),t]))
  }
 }
 return path.map(p=>[...p,b&&f?b.y(f):floorY(w,...p)])
}
function exitStair(a,st,goingUp){
 const {b,s,f,side,landing}=st
 let p=stairFlight(b,s,f)
 if(st.segment!=null){
  const i=st.segment,m=p[i],n=p[i+1]
  const on=[m[0]===n[0]?m[0]:a[0],m[1]===n[1]?m[1]:a[1],a[2]]
  return [a,on,...(goingUp?p.slice(i+1):p.slice(0,i+1).reverse())]
 }
 if(landing){
  let target=p[goingUp?4:3]
  let on=[a[0],Math.min(a[1],b.T-.53),target[2]]
  return [a,on,target,...(goingUp?p.slice(5):p.slice(0,3).reverse())]
 }
 if(!side)return goingUp?[a,[s.x+s.dir*pitch,a[1],a[2]],...p.slice(2)]:[a,[s.x+s.dir*pitch,a[1],a[2]],p[1],p[0]]
 return goingUp?[a,[s.x-s.dir*pitch,a[1],a[2]],p[6],p[7]]:[a,[s.x-s.dir*pitch,a[1],a[2]],...p.slice(0,6).reverse()]
}
function join(a,b){return a&&b?[...a,...b.slice(1)]:null}
function stack(w,from,to,b,fa,fd,force=null){
 if(fa===fd)return flatRoute(w,from,to,b,fa)
 let up=fa<fd,sgn=up?1:-1
 const high=Math.max(fa,fd)
 let ss=w.buildings.filter(t=>t.group===b.group&&lastLevel(t)>=high)
  .flatMap(t=>t.stairs.filter(s=>(s.minFloor??0)<=Math.min(fa,fd)&&stairTop(t,s)>=high).map(s=>({s,b:t})))
 let metric=({s,b:t})=>Math.abs(from[0]-s.x)+Math.abs(to[0]-s.x)+.28*Math.abs(from[0]-s.x)+(t===b?0:1)
 ss.sort((p,q)=>metric(p)-metric(q))
 for(let {b:t,s} of ss){
  if(force&&force!==s)continue
  let path=null
  for(let i=fa;i!==fd;i+=sgn){
    let flight=up?stairFlight(t,s,i):stairFlight(t,s,i-1).reverse()
    if(!path)path=flatRoute(w,from,flight[0],b,fa)
    else if(t.lobby&&i===1)path=join(path,flatRoute(w,path.at(-1),flight[0],t,i))
    else path.push(flight[0])
    if(!path)break
    path.push(...flight.slice(1))
  }
  if(!path)continue
  let end=flatRoute(w,path.at(-1),to,t,fd)
  if(end)return join(path,end)
 }
 return null
}
// 只在三层可行面内寻路。两侧北楼经芷宾楼相通，梅国楼仍只在本组内换楼。
function galleryPath(w,a,b){
 if(!w.galleryNav){
  const bounds=w.sky.flatMap(s=>s.parts)
  const edge=Math.max(...bounds.map(p=>p[1]))+1
  const walk=(x,z,r)=>!!onLink(w,x,z,skyY,r)
  const clear=(p,q,r)=>{
   const n=Math.max(1,Math.ceil(len(p,q)/.09))
   for(let i=0;i<=n;i++)if(!walk(mix(p[0],q[0],i/n),mix(p[1],q[1],i/n),r))return false
   return true
  }
  w.galleryNav=new Navigator({
   bounds:[-edge,Math.min(...bounds.map(p=>p[2]))-1,edge,Math.max(...bounds.map(p=>p[3]))+1],
   data:{id:'gallery'},plan:[],walk,clear
  },.23)
 }
 const u=a.slice(0,2),v=b.slice(0,2)
 if(w.galleryNav.w.clear(u,v,BODY))return [a,b]
 return w.galleryNav.route(u,v)?.map(([x,z])=>[x,z,skyY])??null
}
function newRoute(w,a,d,A,B){
 const S=onLink(w,...a,.21),T=onLink(w,...d,.21)
 const network=K=>K&&w.sky.find(s=>s.branches.some(t=>t.b===K.b))
 const left=S||network(A),right=T||network(B)
 function access(p,K,v,side){
   if(v)return [p]
   const link=side.branches.find(t=>t.b===K.b)
   return join(stack(w,p,link.entry,K.b,K.f,skyFloor),[link.entry,link.knee])
 }
 if(left&&right&&(left===right||left.office&&right.office)&&(S||T||A.b!==B.b&&A.f>0&&B.f>0)){
   const first=access(a,A,S,left),last=access(d,B,T,right)
   if(first&&last){
    const path=galleryPath(w,first.at(-1),last.at(-1))
    if(path)return join(join(first,path),last.reverse())
   }
 }
 function leave(p,v){
   const local=v.branches.slice().sort((a,b)=>Math.abs(a.b.hall-p[1])-Math.abs(b.b.hall-p[1]))[0]
   return join(galleryPath(w,p,local.knee),[local.knee,local.entry])
 }
 if(S){
   const section=leave(a,S)
   return section&&join(section,openRoute(w,section.at(-1),d))
 }
 if(T){
   const section=leave(d,T)
   return section&&join(openRoute(w,a,section.at(-1)),section.reverse())
 }
 return null
}
export function inPassage(w,x,z,y){
 if(wingAt(w,x,z))return false
 return onLink(w,x,z,y,.21)||!!bridgeAt(w,x,z,y,.23)
}
function openRoute(w,a,d){
 let A=inspectFloor(w,...a),B=inspectFloor(w,...d)
 if(w.data.id==='old'){
   A=bridgeAt(w,...a,.21)??A
   B=bridgeAt(w,...d,.21)??B
 }
 if(A?.s){
  let dir=B?.b.group===A.b.group?(B.top??B.f)>A.top:false
  let p=exitStair(a,A,dir)
  return join(p,openRoute(w,p.at(-1),d))
 }
 if(B?.s){
  let dir=A?.b.group===B.b.group?(A.top??A.f)>B.top:false
  let p=exitStair(d,B,dir)
  return join(openRoute(w,a,p.at(-1)),p.reverse())
 }
 if(w.sky){
   let route=newRoute(w,a,d,A,B)
   if(route)return route
 }
 if(A&&B&&A.b.group===B.b.group){
  let local=stack(w,a,d,A.b,A.f,B.f)
  if(local)return local
 }
 if(A&&A.f>0){
   let {b,f}=A
   const x=clamp(d[0],b.left+2,(b.corridorEnd??b.right)-2)
   let p=stack(w,a,b.dining?[b.stairs[0].x,b.hall,b.y(0)]:[x,corridorZ(b,0,x),b.y(0)],b,f,0)
   if(!p)return null
   return join(p,openRoute(w,p.at(-1),d))
 }
 if(B&&B.f>0){
   let {b,f}=B
   const x=clamp(a[0],b.left+2,(b.corridorEnd??b.right)-2)
   let p=stack(w,d,b.dining?[b.stairs[0].x,b.hall,b.y(0)]:[x,corridorZ(b,0,x),b.y(0)],b,f,0)
   if(!p)return null
   return join(openRoute(w,a,p.at(-1)),p.reverse())
 }
 // 进入首层狭窄门洞时，在屋内改用更细的格网。
 if(A&&!A.b.interior&&(A.r?.endRoom||a[1]<A.b.front-.02)){
   let b=A.b,exit=[A.r?.endRoom?b.corridorEnd-1:a[0],b.hall,b.y(0)]
   let path=flatRoute(w,a,exit,b,0)
   if(path)return join(path,openRoute(w,exit,d))
 }
 if(B&&!B.b.interior&&(B.r?.endRoom||d[1]<B.b.front-.02)){
   let b=B.b,exit=[B.r?.endRoom?b.corridorEnd-1:d[0],b.hall,b.y(0)]
   let path=flatRoute(w,d,exit,b,0)
   if(path)return join(openRoute(w,a,exit),path.reverse())
 }
 return flatRoute(w,a,d,null,0)
}
export function route3(w,a,d){
 if(!a||!d||wrongSide(w,d[0],d[1],d[2])||wrongSide(w,a[0],a[1],a[2]))return null
 if(a.length<3)a=groundNode(w,a)
 if(d.length<3)d=groundNode(w,d)
 let path=alongFort(w,a,d,openRoute)
 if(!path)return null
 path=path.filter((p,i)=>!i||len(p,path[i-1])>.00001)
 return path.length>1?path:[a,d]
}
export function roomRay(w,o,dir,y){
 const stair=stairRay(w,o,dir,GUARD)
 if(stair)return stair
 if(!w.buildings||dir.y>-.021)return null
 let last=o.y-y
 let here=inspectFloor(w,o.x,o.z,y)
 for(let t=.1;t<42;t+=.073){
  let x=o.x+t*dir.x,z=o.z+t*dir.z,rayY=o.y+t*dir.y
  let block=wingAt(w,x,z)
  // 点选可看向对侧平台，步行时仍须逐级经过踏面。
  const bridge=!block&&bridgeAt(w,x,z,y,.23,2*eastBridge.rise+.01)
  let link=!block&&(bridge||onLink(w,x,z,y,.21))
  if(!block&&!here&&!link)continue
  let s=!block?.tower&&!block?.dining&&block?.stairs.find(q=>z<=block.B&&x>=q.l&&x<=q.r)
  let f=block?clamp(Math.round(floorIndex(block,y)),0,lastLevel(block)):0
  if(f===block?.n&&block.roof&&s&&!s.roofExit)s=null
  let top=block?block.y(f):link?(bridge?.high??y):floorY(w,x,z)
  const a=block?.lobby&&entrySurface(block,x,z,rayY)
  if(block?.tower&&inTower(block,x,z)){
   const p=towerStep(block,x,z,rayY)
   if(!p)continue
   top=p.high
  }
  else if(block?.dining&&inFoodStair(block,x,z)){
   const stair=diningStep(block,x,z,rayY)
   if(!stair)continue
   top=stair.high
  }
  else if(a&&Math.abs(a.high-rayY)<.33)top=a.high
  else if(s&&f===1&&Math.abs(y-block.y(1))<.3&&underReturn(block,s,x,z))top=block.y(1)
  else if(s&&z<=block.B&&!((s.rear&&((x-s.x)*s.dir<0||z<=block.T)||s.entry)&&y<.52&&rayY<2.25)){
   let u=clamp((block.B-z)/(block.B-block.T),0,1),first=(x-s.x)*s.dir>0
   let j=clamp(Math.floor(floorIndex(block,rayY)-(first?.5*u:1-.5*u)+.12),0,stairTop(block,s)-1)
   if(s.entry&&j===0)continue
   let rise=firstRise(block,s,j)/(block.y(j+1)-block.y(j))
   top=block.y(j+(first?u*rise:1-u*(1-rise)))
  }
  if(rayY-top<.041&&last>=-.051&&Math.abs(rayY-top)<.16){
   if(wrongSide(w,x,z,top)||!block&&!link&&y>1.3)return null
   for(let r=0;r<1.35;r+=.15)for(let a=0;a<Math.PI*2;a+=r?.72:7){
    let u=x+r*Math.cos(a),v=z+r*Math.sin(a),h=stepY(w,u,v,top,GUARD)
    if(h!==null&&Math.abs(h-top)<.16)return [u,v,h]
   }
   return null
  }
  last=rayY-top
 }
 return null
}
