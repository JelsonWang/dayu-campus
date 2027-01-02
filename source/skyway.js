// 校友圈注确定三层侧挑、梅国楼独立和两处挑空楼厅。廊宽、柱距和屋面按实拍比例估算。
// 平面以离中轴的距离 u 排布，绘制和碰撞共用楼板边界和开口。
import {W,at,box,cyl,face,sign,mark,shadow,block,stair} from './world.js'
import {moonCenter,moonGate} from './newCampus/courts.js'
import {arch,pitched} from './architecture.js'
import {furnishOffice,officeShell} from './galleryOffice.js'
import {homeY} from './decks.js'
import {southBlock,courtFront} from './dimensions.js'
import {PI} from './data.js'
export const skyFloor=2,skyY=homeY+skyFloor*southBlock.H
const width=3.72,officeEdge=courtFront.officeWidth/2,hallWidth=8.8,hallHalf=4.2,officeDepth=5.6
const pearl='#f9f8f1',red='#984939',iron='#445765',slate='#505c69'

function plan(south,north){
 const side=Math.sign(south.x),edge=side>0?south.left:-south.right
 const main=side*(edge-width/2)
 const branches=[north,south].map(b=>({
  b,entry:[side*(edge+.81),b.hall,skyY],knee:[main,b.hall,skyY]
 }))
 const mei=south.mapId==='emei'
 const name=mei?'梅国楼':side>0?'东侧':'西侧'
 const s={name,side,main,edge,branches,parts:[],walls:[]}
 if(!mei){
  s.hall=north.hall
  const door=s.hall-hallHalf
  s.office={x:side*(edge-hallWidth/2),door,back:door-officeDepth}
  s.boardZ=(s.office.back+1+north.front)/2
 }
 return s
}
export function onLink(w,x,z,y,r=.31){
 if(!w.sky||Math.abs(y-skyY)>.241)return null
 for(const s of w.sky){
  if(x*s.side<0)continue
  const u=x*s.side
  if(!s.parts.some(([a,b,c,d])=>u>=a&&u<=b&&z>=c&&z<=d))continue
  if(!s.walls.some(([a,b,c,d])=>u>a-r-.16&&u<b+r+.16&&z>c-r-.16&&z<d+r+.16))return s
 }
 return null
}
export function galleryName(s,x,z){
 if(s.office&&z<s.office.door)return s.branches[0].b.name+' · 三层办公室'
 if(Math.abs(x)<officeEdge)return '芷宾楼 · 三层内廊'
 return s.name+' · 三层环廊'
}
export function officePassage(w,side=-1){
 const z=w.sky.find(s=>s.office).hall
 return {key:'passage',id:'office',label:'芷宾楼内廊',name:'芷宾楼 · 三层内廊',vx:0,vz:z,tx:-side*officeEdge,tz:z,fy:skyY,pitch:-.04}
}
export function galleryDestinations(w,b,f=skyFloor){
 const s=w.sky?.find(t=>t.office&&t.branches.some(link=>link.b===b))
 if(!s)return []
 const north=s.branches[0].b===b
 if(f===0){
  const k=s.side,z=b.hall
  const stops=[{key:'exit',label:'柱廊口',name:b.name+' · 一层柱廊口',vx:k*(s.edge+3),vz:z,tx:s.main,tz:z,pitch:0}]
  if(north)stops.push(
   {key:'grades',label:'年级成绩单',name:b.name+' · 年级成绩单',vx:k*(s.edge-3.6),vz:s.boardZ,tx:k*s.edge,tz:s.boardZ,pitch:.02},
   {key:'door',label:'芷宾楼侧门',name:'芷宾楼 · '+(k>0?'东':'西')+'侧门',vx:k*(officeEdge+2.1),vz:z,tx:0,tz:z,pitch:.04}
  )
  return stops.map(p=>({...p,id:p.key+'-'+b.id,block:p.key==='door'?'office':b.mapId}))
 }
 if(!north||f!==skyFloor)return []
 const {x,door}=s.office
 return [
  {key:'office',id:'gallery-'+b.id,block:b.mapId,label:'环廊办公室',name:b.name+' · 三层办公室',vx:x,vz:door-1.18,tx:x,tz:door-4,fy:skyY,pitch:-.12},
  officePassage(w,s.side)
 ]
}
export function officeCore(w,d,h,col){
 const z=W.sky.find(s=>s.office).hall-W.oz
 officeShell(w,d,h,col,z,width,skyY)
}
function deck(s,a,b,c,d,hall=false){
 s.parts.push([a,b,c,d])
 let x=s.side*(a+b)/2,z=(c+d)/2,w=b-a,l=d-c
 box(x,skyY-.19,z,w,.38,l,pearl)
 box(x,skyY+.004,z,w,.012,l,'#d4d3cb','floor')
 if(hall){
  at(x,z,0,()=>{
   box(0,skyY+3.49,0,w+.68,.26,l+.68,pearl)
   pitched(w,l,skyY+3.92,1.14,slate,.63)
   box(0,skyY+5.12,0,.32,.21,l-w*.87,pearl)
   for(const j of [-1,1]){
    box(0,skyY+5.22,j*(l-w*.87)/2,.32,.37,.4,pearl)
    for(let i=-3;i<=3;i++)box(i*1.08,skyY+3.29,j*(l/2+.18),.15,.24,.42,pearl)
   }
  })
 }else{
  box(x,skyY+3.18,z,w+.32,.32,l+.32,pearl)
  box(x,skyY+3.44,z,w+.48,.21,l+.48,slate,'slate')
 }
 let n=Math.ceil(Math.max(w,l)/5.6)
 for(let i=0;i<n;i++){
  let t=(i+.5)/n-.5
  box(x+(w>l?t*w:0),skyY+(hall?3.33:2.99),z+(w>l?0:t*l),w>l?1.42:.22,.07,w>l?.22:1.42,'#fffbe4','light')
 }
 shadow(x,z,w+4,l+5,.49,.113)
 mark(x,z,w,l,hall?'#c8a887':'#d4c5ad',3.95)
}
// 窗墙和山墙都封住行走边界。贴楼的一侧直接借用原墙，只在走廊端头留口。
function panel(s,a,c,b,d,style='normal'){
 if(b<a||d<c||b-a+d-c<.01)return
 s.walls.push([a,b,c,d])
 if(style==='wall')return
 const size=b-a+d-c,hall=style==='hall',h=hall?3.44:3.04
 at(s.side*(a+b)/2,(c+d)/2,a===b?PI/2:0,()=>{
  const n=Math.ceil(size/(hall?2.8:4.3))
  box(0,skyY+.394,0,size,.788,.24,hall?pearl:red,hall?'cream':'brick')
  box(0,skyY+.81,0,size,.094,.31,pearl)
  box(0,skyY+h-.12,0,size,.24,.29,pearl)
  box(0,skyY+1.07,0,size,.057,.11,iron)
  for(let i=0;i<=n;i++){
   const l=(i/n-.5)*size,r=l+size/n
   box(l,skyY+h/2,0,hall?.38:.24,h,.29,pearl)
   if(i===n)break
   for(let t of [.25,.5,.75])box(l+t*(r-l),skyY+h/2+.3,0,.052,h-.99,.087,iron)
   box((l+r)/2,skyY+h-.62,0,r-l,.065,.088,iron)
   face([[l,skyY+.85,0],[r,skyY+.85,0],[r,skyY+h-.23,0],[l,skyY+h-.23,0]],'#6c97ae','backboard')
  }
 })
}
// 廊下的浅灰方砖比广场高一级。与可见台面同高的落脚面，不在车道上铺台阶。
function tileStrip(x,c,d,w){
 const z=(c+d)/2,h=.15
 box(x,h/2,z,w,h,d-c,'#acadae','galleryTile')
 stair(x,z,w,d-c,h,h)
 for(const j of [-1,1])box(x+j*(w/2-.085),h-.01,z,.17,.023,d-c,'#85898c','stone')
}
function pillar(x,z){
 box(x,(skyY-.37)/2,z,.56,skyY-.37,.56,pearl)
 box(x,.94,z,.61,1.58,.61,'#e4e1db','cream')
 box(x,1.73,z,.63,.052,.63,'#d2d0c8')
 for(let i=1;i<4;i++)box(x,.15+i*.395,z,.615,.01,.615,'#acaaa5')
 box(x,skyY-.62,z,.69,.5,.69,pearl)
 block(x,z,.65,.65,skyY)
}
function supports(s,a,b,c,d){
 const n=Math.ceil((d-c)/6.6),mid=s.side*(a+b)/2
 for(const u of [a+.03,a+(b-a)*.72,b-.03])box(u*s.side,skyY-.63,(c+d)/2,.24,.52,d-c+.6,pearl)
 for(let i=0;i<=n;i++){
  const z=c+(d-c)*i/n
  for(let u of [a,b]){
    if(!s.office&&u===a&&Math.abs(z-moonCenter)<12.72)continue
    pillar(u*s.side,z)
  }
  box(mid,skyY-.63,z,b-a+.55,.53,.32,pearl)
  if(i<n){
   const t=z+(d-c)/n/2
   cyl(mid,skyY-.425,t,.205,.1,'#a7a8a5')
   cyl(mid,skyY-.48,t,.163,.025,'#fffde6','light')
  }
 }
}
function opening(s,b){
 const x=s.side*s.edge
 sign(b.name,x-s.side*.18,skyY+2.78,b.hall,1.69,.36,pearl,'#226352',-s.side*PI/2,'sans')
 box(x,skyY+2.9,b.hall,.31,.7,b.F-b.front,pearl)
}
function lobby(s,north){
 const {side:k,edge:b,hall:z}=s,a=b-hallWidth,c=z-hallHalf,d=z+hallHalf
 const {back}=s.office
 deck(s,a,b,back,d,true)
 panel(s,a,back,b,back,'hall')
 panel(s,a,back,a,c,'hall')
 panel(s,b,back,b,c,'wall')
 furnishOffice(s,skyY,hallWidth)
 tileStrip(k*(a+b)/2,back,d,hallWidth+1.1)
 panel(s,a,d,b-width,d,'hall')
 panel(s,b,c,b,north.front,'wall')
 panel(s,b,north.F,b,d,'hall')
 panel(s,a,c,a,z-width/2,'hall')
 panel(s,a,z+width/2,a,d,'hall')
 // 北排角墩退至办公室后沿，侧拱加宽但不抬高，廊口和成绩单前均不再落柱。
 const x=k*(a+b)/2
 for(const dir of [-1,1]){
  for(const [u,v,angle,span] of [[x,dir<0?back:d,0,hallWidth],[x+dir*hallWidth/2,(back+d)/2,PI/2,d-back]]){
   at(u,v,angle,()=>{
    const r=span/2-.97
    arch(0,0,r,4.14,skyY-.36,.68,red,'brick',.22,Math.min(r,3.43))
    for(const j of [-1,1]){
     const t=j*(span/2-.485)
     box(t,(skyY-.36)/2,0,.97,skyY-.36,.68,red,'brick')
     box(t,.35,0,1.02,.7,.78,'#b5ada0','block')
     box(j*(r+.095),2.07,0,.214,4.14,.74,pearl)
     block(t,0,1.02,.78,skyY)
    }
    box(0,skyY-.26,0,span+.66,.48,.72,red,'brick')
    box(0,skyY-.085,0,span+.74,.12,.86,pearl)
   })
  }
 }
 // 成绩单挂在首层廊口以北的实墙上，避开新角墩。
 at(k*b,s.boardZ,-k*PI/2,()=>{
  box(0,1.84,.25,5.56,1.9,.14,'#535e61','metal')
  box(0,1.84,.33,5.46,1.8,.04,'#e2e2d8')
  sign('年级成绩单',0,1.84,.357,5.38,1.72,'','',0,'gradeBoard')
  box(0,.87,.27,5.66,.07,.27,pearl)
 })
 // 地面铺到车道两沿。三层步道继续穿过芷宾楼，两边在中轴相接。
 deck(s,officeEdge,a,z-width/2,z+width/2)
 for(let v of [z-width/2,z+width/2]){
  panel(s,officeEdge,v,a,v)
  pillar(k*(a-2.25),v)
 }
 s.parts.push([0,officeEdge,z-width/2,z+width/2])
 for(let v of [z-width/2,z+width/2])panel(s,0,v,officeEdge,v,'wall')
 for(const [u1,u2] of [[officeEdge,39.52],[48.5,a-.55]])
  at(k*(u1+u2)/2,z,PI/2,()=>tileStrip(0,(u1-u2)/2,(u2-u1)/2,width+1.1))
}
function draw(s){
 const [north,south]=s.branches.map(t=>t.b)
 const {side:k,edge:b,office}=s,a=b-width
 const c=office?s.hall+hallHalf:north.hall-width/2
 const tower=k>0?courtFront.east:courtFront.west
 const d=office?courtFront.towerZ-tower.d/2:south.hall+width/2
 W.part=s.name+' · 三层环廊'
 deck(s,a,b,c,d)
 tileStrip(s.main,c,d,width+1.1)
 // 横穿柱廊的路口按沥青面落脚，接上 15 厘米高的廊下地砖。
 for(const z of office?[k<0?-48.5:-55,-92]:[-194])stair(s.main,z,width+3,5.6,.111,.111)
 panel(s,a,c,a,d)
 panel(s,b,office?c:north.F,b,south.N)
 panel(s,b,south.N,b,south.front,'wall')
 panel(s,b,south.F,b,d)
 // 楼厅的拱券承托第一跨，南侧不在拱口再立一排柱。
 supports(s,a,b,office?c+6.1:c+.65,d-.65)
 for(const t of s.branches)opening(s,t.b)
 if(!office){
  moonGate(a-.128)
  panel(s,a,c,b,c)
  panel(s,a,d,b,d)
  panel(s,b,c,b,north.front,'wall')
  return
 }
 panel(s,a,d,b,d,'wall')
 lobby(s,north)
}
export function links(){
 // 以同名南北楼为一组，丽泽楼和梅国楼之间没有高架通路。
 W.sky=W.buildings.filter(b=>b.id===b.mapId).map(b=>plan(b,W.buildings.find(n=>n.id===b.id+'N')))
 for(const s of W.sky)draw(s)
}
