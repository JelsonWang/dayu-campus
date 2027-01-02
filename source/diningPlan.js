import {oldHalls,servingZ,queueZ,diningWestZ,diningEastZ,diningPillars,diningRecess} from './dimensions.js'
import {clamp} from './data.js'

// 老食堂首层比上面几层高。从西门檐下面朝南，先走右侧西跑，再折向左侧东跑回到上一层。
// 同一组轴线供踏步、楼板留洞、手动行走和连续导航使用。二楼小卖部从西廊卷帘门进，门心与一楼西门重合。
const stairEast=6.48
export const foodBay={
 west:2.18,east:stairEast,start:oldHalls.dining.z+diningPillars[1],knee:-64.52,turn:-63.39,end:-62.48,approach:-69.41,
 upperWest:4.29,shopWest:stairEast+.078,shopEast:24.23,shopFront:-70.05,shopBack:-95.81,doorN:diningWestZ-1.59,doorS:diningWestZ+1.59
}
// 以楼心为原点，顶层封闭房间与屋面共用这一道采光井。
export const skywell={l:-16.35,r:15.75,n:-8.18,s:-2.66}
// 0105、0113。弧廊的坐标从楼心向南量，东廊缺口从楼心往北量。
export const porch={radius:2.48,u:2.85,end:11.29,lip:.14}
export const eastNotch={start:3.54,end:11.87,inset:3.05}
export const porchLeft=b=>b.left-porch.radius-porch.lip
export function onPorch(b,x,z,r){
 const {radius,u,end,lip}=porch,t=z-b.z
 return t<=end-r&&Math.hypot(Math.max(0,u-t),Math.max(0,b.left-x-lip))<=radius-r
}
// 楼面和顶板的折角对齐。南侧二、三层的凹窗仅在中段内收。
export function northPlate(b,left,right,north,south,draw){
 const {start,end,inset}=eastNotch,x=b.right-inset
 const a=Math.max(north,b.z-end),e=Math.min(south,b.z-start)
 if(a>=e||right<=x)return draw(left,right,north,south)
 if(left<x)draw(left,x,north,south)
 const m=Math.max(x,left)
 if(a>north)draw(m,right,north,a)
 if(e<south)draw(m,right,e,south)
}
export function diningWing(base){
 const {x,z,width,depth:d,H,floors:n}=oldHalls.dining
 const {west:l,east:r,start:B,knee:T,approach:hall}=foodBay
 const left=x-width*.5,right=x+width*.5,F=z+d*.5,N=z-d*.5
 const second=4.56
 const stair={x:(l+r)*.5,w:r-l,l,r,index:0,kind:'S',key:'s',label:'西南角楼梯',short:'西南梯',dir:-1}
 // 0113 可见东北侧室外折返梯。蓝雨棚下铁门关闭，漫游仅连接二至四层。
 const corner=z-eastNotch.start,north=z-eastNotch.end,w=eastNotch.inset
 const east={x:right-w/2,w,l:right-w,r:right,index:1,kind:'S',key:'s',label:'东北角楼梯',short:'东北梯',dir:-1,
  minFloor:1,approach:north+.89,start:north+1.83,knee:corner-1.78,end:corner}
 const y=f=>f<=1?base+(second-base)*f:second+(H*n-second)*(f-1)/(n-1)
 const b={id:'dining',name:'食堂',group:'dining',interior:true,dining:true,x,z,width,d,n,H,left,right,N,F,B,T,front:B,hall,stairs:[stair,east],y}
 b.levels=Array.from({length:n},(_,f)=>{
  const places=f===0?[
   ['就餐大厅','餐厅',24.5,-76.23,23.6,servingZ],
   ['北侧售饭窗','打饭窗',27.8,queueZ,26.77,servingZ],
   ['东侧档口','档口',35.98,diningEastZ,42.7,diningEastZ]
  ]:f===1?[['小卖部','小卖部',9.24,-71.76,10.87,-78.16]]:[]
  const rooms=places.map(([label,short,x,cz,tx,tz],index)=>({key:'r',index,kind:'L',label,short,open:true,w:10,x,cz,tx,tz,f}))
  const cells=[stair,...rooms]
  if(f)cells.push({key:'r',kind:'X',label:'未开放',short:'—',open:false,x:33,w:17})
  if(f>=east.minFloor)cells.push(east)
  return {f,y:y(f),left,right,rooms,cells}
 })
 return b
}
export function diningPose(b,f,r,x=b.x){
 const east=b.stairs[1]
 if(!r&&f>=east.minFloor&&Math.abs(x-east.x)<.05){
  const v=east.approach
  return {id:'dining_'+f+'_east',name:'食堂 · '+('一二三四'[f])+'层东北梯口',rank:4,x,z:v,h:b.y(f)+2,fy:b.y(f),
   vx:x,vz:v,tx:x,tz:east.knee,pitch:f===b.n-1?-.32:.16,block:b.id,f}
 }
 const stair=!r&&Math.abs(x-b.stairs[0].x)<.05
 const vx=r?.x??(stair||f?b.stairs[0].x:b.x),vz=r?.cz??(stair||f?b.hall:-77)
 const tx=r?.tx??(f===1?b.left:stair||f?9.26:42.7),tz=r?.tz??(f===1?diningWestZ:vz)
 return {id:'dining_'+f+'_'+(r?.index??'hall'),name:b.name+' · '+('一二三四'[f])+'层'+(r?.label||'走廊'),
  rank:4,x:vx,z:vz,h:b.y(f)+2,fy:b.y(f),vx,vz,tx,tz,pitch:f===1?-.071:.014,block:b.id,f,slot:r?.index}
}
// 只作楼层状态栏提示，不把廊道当作可选房间。
export function diningPassage(b,f,x,z){
 if(!f)return '西门檐下'
 if(x<b.left)return '西侧弧廊'
 if(x<(f===1?foodBay.shopWest:foodBay.upperWest)||x<foodBay.east&&z<foodBay.shopFront)return '西侧外廊'
 if(x>b.right-2.24||x>b.right-eastNotch.inset-2.24&&z<b.z-eastNotch.start+2.24)
  return f===1?'东侧窗廊':'东侧外廊'
 return '内廊'
}
export function diningCell(b,f,x,z){
 const l=b.levels[f],a=foodBay
 if(f&&x>b.stairs[1].l&&z<b.z-eastNotch.start)return b.stairs[1]
 if(x<=a.east+.22&&z>b.hall-.79)return b.stairs[0]
 if(!f&&x<a.east&&z>diningRecess)return null
 if(!f)return z<queueZ+1.65&&x<34.1?l.rooms[1]:x>37?l.rooms[2]:l.rooms[0]
 if(f===1&&x>a.shopWest&&x<a.shopEast&&z<a.shopFront)
  return {...l.rooms[0],label:z< -85.72?'仓库':'小卖部'}
 return null
}
export function diningFlight(b,s,f){
 const y=b.y(f),up=b.y(f+1),m=(y+up)*.5
 const pitch=s.w/4,first=s.x+s.dir*pitch,back=s.x-s.dir*pitch
 const {approach,start,knee,end,turn=(knee+end)/2}=s===b.stairs[0]?foodBay:s
 return [[first,approach,y],[first,start,y],[first,knee,m],[first,turn,m],[back,turn,m],[back,knee,m],[back,start,up],[back,approach,up]]
}
export function inFoodStair(b,x,z){
 if(!b.dining)return false
 const east=b.stairs[1]
 return x>foodBay.west&&x<foodBay.east&&z>b.B+.00001||
  x>east.l&&x<east.r&&z>east.start+.00001&&z<east.end
}
// 两个梯间按各自首级的方向量进深，转台上用脚底高度区分上下层。
export function diningStep(b,x,z,y,r=0){
 const east=x>b.x,s=b.stairs[+east]
 const {start,knee,end}=east?s:foodBay
 if(x<s.l+r+.055||x>s.r-r-.065||z>end-r-.052)return null
 const landing=z>knee+r+.072
 if(!landing&&Math.abs(x-s.x)<r+.08)return null
 const down=(x-s.x)*s.dir<0,t=clamp((z-start)/(knee-start),0,1)*.5
 const q=down?1-t:t,segment=landing?3:down?t===.5?4:5:t===.5?2:1
 const f=clamp(Math.round((y-b.y(0))/b.H-q),s.minFloor??0,b.n-2)
 return {b,s,f,high:b.y(f+q),top:f+q,segment,landing,side:+down}
}
