// 教学楼的分间和楼层。数组从西到东，层号由下至上。数字只表示 2024 年春季的考场号。
import {labPose} from './labPlan.js'
import {roofPlan} from './yingRoofPlan.js'
// O 办公室，B 备用教室，P 穿堂，R 阅览室，C 未编号教室，X 未标明用途，- 为屋面退台。
import {homeroom} from './rooms/homerooms.js'
import {diningPose} from './diningPlan.js'
import {libraryPose} from './libraryPlan.js'
import {D} from './data.js'
import {dimensions,scienceII,eastBridge,southBlock,liPorch,terrace} from './dimensions.js'
const rows={
 guang:[['X','B','B','B','O'],[70,71,72,73,74],[69,68,67,66,65],[60,61,62,63,64],[59,58,57,56,55]],
 li:[[54,53,'P',52,51],[48,49,'O',50,'O'],[47,46,'O',45,44],[39,40,41,42,43],['-',38,37,36,'-']],
 ying:[['R','R','R','R','R','R'],[31,32,33,34,35,'O'],[30,29,28,27,26,'O'],[21,22,23,24,25,'O'],[20,19,18,17,16,'O'],['C','C','C','C','C','C']],
 mei:[['X',15,14,'X'],['O',12,13,'O'],['O',11,10,9],[5,6,7,8],[4,3,2,1]]
}
export const firstRise=(b,s,f)=>s.rear&&f===0?2.39:b.H*.5
export const flightWidth=stair=>stair/2-.213
// 楼梯类比.SLDPRT 只取两跑折返和转向关系。靠走廊起步、外端折回、四步向北接横廊。
function liEntry(b){
 const {H,F}=b,steps=8,finish=4,unit=H/(steps*2+finish)
 // 首跑北缘、二楼短梯顶沿都与走廊南沿 F 重合。梯间完全在门廊两翼。
 const width=flightWidth(dimensions.li.stair),join=F+width+.064
 return {porch:{...liPorch,front:F+liPorch.depth},width,join,top:F,back:F,officeHalf:5.5,
  aisle:F+width/2,frontRun:join+width/2,exit:b.hall,office:b.front,
  steps,finish,rise:steps*unit,merge:2*steps*unit}
}
export function corridorZ(b,f,x){
 if(b.id==='li'&&f===1&&Math.abs(x-frogSpot.x)<.9)return frogSpot.z-.89
 if(b.lobby&&Math.abs(x-b.x)<=b.stairs[1].x-b.x+.48){
  if(f===1)return b.lobby.exit
 }
 return b.hall
}
export const CN='一二三四五六七八九'
export const floorLabel=f=>CN[f]+'层'
export const homeY=.173
export function wing(id,name,x,z,width,keys,modern=false){
 let config=modern?southBlock:dimensions[id]
 let {depth:d,H,corridor,stair,run,steps,outer}=config
 let n=modern?5:rows[id].length
 let F=z+d/2,N=z-d/2,front=F-corridor,hall=(front+F)/2
 let B=F-(modern?5.31:corridor+1.85),T=B-run
 let modules=[],stairs=[],slots=[],roomCount=keys.filter(k=>k==='r').length
 const wash=config.washWidth||0
 const roomSpace=width-keys.reduce((t,k)=>t+(k==='s'?stair:k==='w'?wash:0),0)
 const weights={g:4.2,a:2.8,m:4.2,s:stair,w:wash,r:outer?(roomSpace-2*outer)/(roomCount-2):roomSpace/roomCount}
 // 梅国楼西端收进一跨的部分宽度，保留两处梯井与车棚推车道的对位。
 if(config.westRoom)weights.r=(roomSpace-config.westRoom)/(roomCount-1)
 // 丽泽楼的双梯围着中间一跨，顶层退台下三跨不变。
 if(config.centre)weights.r=(roomSpace-2*outer-config.centre)/(roomCount-3)
 if(modern)weights.r=(roomSpace-11.2)/4
 let t=x-width/2
 const b={id,name,x,z,width,n,d,H,F,N,front,hall,B,T,steps,modules,stairs,slots,modern,left:t,right:t+width,group:['mei','ying'].includes(id)?'east':id}
 // 高差全部留在首层层高里，二层及以上逐层保持相同的两级差。
 b.firstExtra=id==='ying'?2*eastBridge.rise:0
 b.y=f=>homeY+f*H+Math.min(1,Math.max(0,f))*b.firstExtra
 if(id==='li')b.lobby=liEntry(b)
 if(id==='ying')b.terrace=terrace
 for(let key of keys){
  let wide=key==='r'&&outer&&(slots.length===0||slots.length===roomCount-1)
  let w=weights[key]
  if(key==='r'&&!slots.length&&config.westRoom)w=config.westRoom
  else if(wide)w=outer
  else if(key==='r'&&config.centre&&slots.length===2)w=config.centre
  const o={key,x:t+w/2,w,l:t,r:t+w}
  if(key==='s'){
   o.index=stairs.length
   // 保留光华楼从走廊看左边上楼、右边出球场的方向。梅国、萤竹从车棚向南看右侧通行。
   o.rear=!modern&&id!=='li'
   o.dir=(id==='mei'||id==='ying'||id==='li'&&o.index===0)?1:-1
   if(b.lobby){
    const {width,officeHalf}=b.lobby,wall=x-o.dir*officeHalf,knee=wall-o.dir*(width+1.82)
    o.entry={wall,approach:wall+o.dir*.62,start:wall-o.dir*.48,knee,cut:knee-o.dir*.24,turn:knee-o.dir*width/2,
     far:knee-o.dir*width,end:wall-o.dir*width,mid:wall-o.dir*width/2,pass:o.x+o.dir*1.35}
   }
   stairs.push(o)
  }
  if(key==='r'){
   // 由办公室向外依次为 01、02、03，办公室沿用第四格。
   o.index=modern?(x<0?[2,1,0,3]:[3,0,1,2])[slots.length]:slots.length
   slots.push(o)
  }else if(modern&&key!=='s')o.index=({g:4,m:5,a:6})[key]
  modules.push(o);t+=w
 }
 if(id==='ying'){
  stairs[1].roofExit=true
  b.roof=roofPlan(b)
 }
 b.levels=Array.from({length:n},(_,f)=>{
  let row=modern?['C','C','C','O']:rows[id][f],room=0
  let cells=modules.map(m=>{
   let code=m.key==='r'?row[m.index]:m.key==='s'?'S':'W'
   let kind=typeof code==='number'?'C':code
   let label=({S:m.index?'东梯':'西梯',W:'卫生间',O:'办公室',P:'穿堂',X:'未标注',C:'教室',B:'备用教室',R:'阅览室','-':'屋面'})[kind]
   if(modern&&kind==='W')label=({g:'女厕',a:'无障碍卫生间',m:'男厕'})[m.key]
   let open='CBRPO'.includes(kind)
   let serial=kind==='C'||kind==='B'?++room:0
   let unit=serial?(f+1)+'0'+(m.index+1):''
   let exam=typeof code==='number'?String(code).padStart(2,'0'):''
   let short=unit||label
   let cx=m.x,cz=(N+front)/2
   if(id==='li'&&f===1&&m.index===2&&kind==='O')cz=(N+b.lobby.office)/2
   let door=m.w/2-1.06
   // 从正面由西往东数。+1 黑板在西端，-1 在东端，整室桌椅与讲台采用同一朝向。
   const eastBoard=id==='li'?[1,4]:id==='guang'?[0,4]:id==='ying'?[3]:[]
   // 新校区萤竹楼南北两栋所有教室均朝东，老校区仍按各列单独定向。
   const facesEast=id==='westclass'||id==='westclassN'||eastBoard.includes(m.index)
   const axis=(kind==='C'||kind==='B')&&facesEast?-1:1
   const plate=modern&&unit?homeroom(id,unit):undefined
   return {...m,kind,code,exam,label,unit,short,plate,open,cx,cz,door,f,wing:id,axis,boardX:m.x-axis*(m.w/2-.32)}
  })
  // 三圆窗后为穿堂上方的办公室，和走廊北侧原有的 B203 分开，不占用原有房号。
  if(id==='li'&&f===1){
   const w=b.lobby.officeHalf*2,cz=(F+b.lobby.porch.front-.42)/2
   b.roundOffice={kind:'O',key:'round',round:true,open:true,short:'圆窗办公室',label:'圆窗办公室',
    x,cx:x,cz,w,door:w/2-1.06,l:x-w/2,r:x+w/2,f,axis:1,boardX:x-w/2+.31,wing:id,index:-1}
   cells.push(b.roundOffice)
  }
  let inds=cells.filter(q=>!q.round&&q.kind!=='-')
  return {f,cells,left:inds[0].l,right:inds.at(-1).r,y:b.y(f),rooms:cells.filter(q=>q.open)}
 })
 return b
}
const A=['r','s','r','r','r','s','r'],B=['s','r','r','r','r','r','r','s']
const modernRow=['g','a','m','s','r','r','r','r','s']
function oldWing(id,name,keys){
 const {x,z,width}=dimensions[id]
 return wing(id,name,x,z,width,keys)
}
export const oldBlocks=[
 oldWing('guang','光华楼',A),
 oldWing('li','丽泽楼',['r','r','s','r','s','r','r']),
 oldWing('ying','萤竹楼',['w',...B,'w']),
 oldWing('mei','梅国楼',['r','s','r','r','s','r'])
]
const modern=(id,name,x,z,north=false)=>{
 const b=wing(id+(north?'N':''),name+(north?'北楼':'南楼'),x,z,64,x<0?modernRow:[...modernRow].reverse(),true)
 b.mapId=id
 return b
}
export const newBlocks=[
 modern('westclass','萤竹楼',-94,-78),modern('westclass','萤竹楼',-94,-117,true),
 modern('eclass','丽泽楼',94,-78),modern('eclass','丽泽楼',94,-117,true),
 modern('emei','梅国楼',87,-174),modern('emei','梅国楼',87,-218,true)
]
export const allWings={old:oldBlocks,new:newBlocks}
export function roomPose(b,f,r){
 if(b.lab)return labPose(b,f,r)
 if(b.dining)return diningPose(b,f,r)
 if(b.interior)return libraryPose(b,f,r)
 let through=r.kind==='P',reading=r.kind==='R',x=r.x+(through?0:reading?2.58:r.round?3.43:r.axis*(r.w/2-1.03)),z=through?b.hall:r.cz
 let suffix=r.unit?r.unit+' 教室':r.label
 return {id:'slot_'+b.id+'_'+f+'_'+r.index,name:b.name+' · '+(r.unit?suffix:floorLabel(f)+suffix),desc:through?'沿南北向穿过门洞。':reading?'书架和长桌沿窗布置。':'沿过道走向讲台，从前门或后门回到外廊。',rank:4,
  x:r.x,z:r.cz,h:b.y(f)+2,vx:x,vz:z,tx:r.boardX,tz:z,fy:b.y(f),pitch:(through?-1:reading?-4:-3)*D,block:b.id,f,slot:r.index}
}
export function hallPose(b,f,x=b.x,dir=1){
 if(b.corridorEnd)x=Math.min(x,b.corridorEnd-.83)
 if(b.dining)return diningPose(b,f,null,x)
 if(b.tower){
  const s=b.stairs.find(s=>Math.abs(s.x-x)<.01)
  if(s)x=b.x+s.dir*(b.tower.inner+b.tower.start)/2
 }
 const entry=b.lobby&&!f&&b.stairs.find(s=>Math.abs(x-s.x)<.01)?.entry
 if(entry)x=entry.approach
 const z=entry?b.lobby.aisle:corridorZ(b,f,x)
 const room=b.id==='ying'&&!f&&b.levels[f].rooms.some(r=>r.kind==='R'&&x>=r.l&&x<=r.r)
 return {id:'hall_'+b.id+'_'+f,name:b.name+' · '+floorLabel(f)+(room?'阅览室':'走廊'),rank:4,x,z,h:b.y(f)+2,fy:b.y(f),vx:x,vz:z,tx:x+dir*10,tz:z,pitch:-4.5*D,block:b.id,f}
}
export const roomByExam=num=>{
 for(let b of oldBlocks)for(let l of b.levels)for(let r of l.rooms)if(r.exam&&+r.exam===num)return {b,f:l.f,r}
}


// 行列与模型放置课桌使用同一组尺寸，坐下时仍保留走道内的起身点。
export function deskRows(b,r){
 const n=r.w>11.8?8:r.w>=9.85?7:r.w<8.5?4:6
 const columns=b.front-b.N<8.5?[-3.456,-2.782,-1.406,-.732,.732,1.406,2.782,3.456]:[-3.52,-2.844,-1.488,-.812,.812,1.488,2.844,3.52]
 // 行号从黑板向后算，外窗在北侧。桌椅随教室转向时，北侧对应的列也要翻转。
 const windowCol=r.axis===1?0:columns.length-1
 const reserved=b.id==='guang'&&r.unit==='205'?[
  {key:'coral',row:3,col:windowCol},{key:'zhouzhou',row:n-1,col:windowCol}
 ]:b.id==='li'&&r.unit==='405'?[{key:'orange',row:0,col:r.axis===-1?5:columns.length-6}]:[]
 const occupied=(row,col)=>reserved.some(d=>d.row===row&&d.col===col)
 return {n,columns,first:-r.w/2+2.19,last:r.w/2-2.226,reserved,occupied}
}
function reservedDesk(id,f,unit,key){
 const b=oldBlocks.find(b=>b.id===id),r=b.levels[f].rooms.find(r=>r.unit===unit)
 const {n,columns,first,last,reserved}=deskRows(b,r)
 const {row,col}=reserved.find(d=>d.key===key)
 const x=r.x+r.axis*(first+(last-first)*row/(n-1)),z=r.cz+r.axis*columns[col]
 return {x,y:b.y(r.f),z,b,r,dir:-r.axis*Math.PI/2}
}
export const coralDesk=reservedDesk('guang',1,'205','coral')
export const zhouDesk=reservedDesk('guang',1,'205','zhouzhou')

// 萤竹楼南楼的教室从东向西编号。站在 301 外花盆东侧与下一根柱子之间，留出走廊中线。
const southYing=newBlocks.find(b=>b.id==='westclass')
const eastRoom=southYing.levels[2].rooms.find(r=>r.unit==='301')
export const zhouHall={b:southYing,f:eastRoom.f,x:eastRoom.x+1.03,z:southYing.F-.67,
 y:southYing.y(eastRoom.f),dir:.72,balcony:true}
// 从南侧门边向北数第六列，第一排靠东侧黑板。桌面、椅子和座位选择共用同一行列。
export const orangeDesk=reservedDesk('li',3,'405','orange')

// 丽泽二楼 B202 门外，斜披与外廊交界的西侧。给楼下仰望的人留出视线。
const lize=oldBlocks.find(b=>b.id==='li')
// 两间教室相邻的后门之间，靠走廊外栏，避开两扇门的通道。
const room401=lize.levels[3].rooms.find(r=>r.unit==='401')
const sx=room401.r-.24,sz=lize.F-.57
export const skySpot={b:lize,x:sx,z:sz,y:lize.y(3),dir:Math.atan2(scienceII.x-sx,scienceII.z-sz),balcony:true}
export const frogSpot={b:lize,x:lize.x-lize.lobby.porch.half-.40,z:lize.F-.75,y:lize.y(1),dir:-1.396,balcony:true}
// 萤竹楼三楼西端，合影里瓷砖矮墙和金属栏杆相接的角落。面向外廊。
const ying=oldBlocks.find(b=>b.id==='ying')
export const bearSpot={b:ying,x:terrace.left+1.18,z:terrace.front-.98,y:ying.y(terrace.viewFloor),dir:2.06,balcony:true}
export function seatNear(b,r,x,z){
 const {n,columns,first,last,occupied}=deskRows(b,r)
 let best=null,min=Infinity
 for(let i=0;i<n;i++)for(let [j,col] of columns.entries()){
  if(occupied(i,j))continue
  let u=r.x+r.axis*(first+(last-first)*i/(n-1)+.365),v=r.cz+r.axis*col
  let d=(x-u)**2+(z-v)**2
  if(d<min){best=[u,v];min=d}
 }
 return best
}
