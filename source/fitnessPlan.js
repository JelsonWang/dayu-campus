// 生活区东侧以宿舍端墙和梅国楼北楼配准。边界来自鸟瞰圈注，尺寸和坡度为推算值。
export const yardLevel=0
export const yardFrame={x:66.4,z:-294,a:Math.PI/6}
const {x,z,a}=yardFrame,c=Math.cos(a),s=Math.sin(a)
export const yardXY=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
export const yardLocal=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]
// v 沿上层车道，u 从黄线指向坡下。照片未给标高，先按两端各 24 m 的坡道衔接。
export const lot={u0:4.6,u1:8.2,u2:24.4,u3:28.4,v0:-56,v1:-32,v2:20,v3:44,depth:3.6}
const {u0,u1,u2,u3,v0,v1,v2,v3,depth}=lot
// 鸟瞰标注的四边路中心线。场地内缩，给柏油路和路灯留出净空。
export const yardCorners=[[-59,-14],[0,-14],[0,48],[-59,48]]
export const activityPad=yardCorners.map(([u,v])=>yardXY(u?u+4:-5,v<0?v+4:v-4))
export const [yardTurn,north,east,south]=yardCorners.map(p=>yardXY(...p))
export const crossZ=-142,crossWidth=9
export const yardRoads={
 west:[[-17,-279],yardTurn,north],
 teaching:[[36,crossZ],south],
 east:[east,[112,-245],[119,-241],[126.95,-232],[132.35,-222],[135,-212]],
 perimeter:[yardTurn,south,east]
}
// 同一个弯道切面用于铺路和计算高度，内弯不会在两段路之间跳变。
export function roadAxes(pts){
 const normals=pts.slice(1).map(([x,z],i)=>{
  const [a,b]=pts[i],l=Math.hypot(x-a,z-b)
  return [(b-z)/l,(x-a)/l]
 })
 return pts.map((_,i)=>{
  const [a,b]=normals[i-1]||normals[0],[c,d]=normals[i]||normals.at(-1),k=1/(1+a*c+b*d)
  return [(a+c)*k,(b+d)*k]
 })
}
// 切去原有平地中停车场的投影，四片斜面和底板在 fitness.js 中按相同折线补齐。
const rim=[yardXY(u0,v0),yardXY(u0,v3),yardXY(u3,v3),yardXY(u3,v0)]
const lo=[0,1].map(i=>Math.min(...rim.map(p=>p[i])))
const hi=[0,1].map(i=>Math.max(...rim.map(p=>p[i])))
// 荣兴路按同一中心线切分地面与步行高度。横向断面保留双向车道和路肩。
// 按荣兴路南段原有方向延长，庾岭大道中心 z=70，北侧路缘 z=56.5。
export const avenueZ=70,avenueEdge=avenueZ-13.5
const southX=z=>287+(z-16)*82/147
export const junctionX=southX(avenueZ)
export const rongxing=[[junctionX,avenueZ],[287,16],[205,-131],[157,-223],[83,-360],[-29,-567],[-71,-649]]
export function roadX(z){
 let i=1
 while(i<rongxing.length-1&&z<rongxing[i][1])i++
 const [x,a]=rongxing[i-1],[y,b]=rongxing[i]
 return x+(y-x)*(z-a)/(b-a)
}
// 仅将荣兴路西侧边坡向宿舍退让，空出的低平台接水泥梯。
export const stairShift=24
// 宿舍北段沿银色护栏起坡，坡脚留出一条接送车道。水泥梯两边仍用原断面。
const railOffset=z=>roadX(z)-x-(z-yardFrame.z)*s/c-4.856/c-24
function bankShift(z){
 if(z>=-438)return stairShift*Math.max(0,Math.min(1,(-378-z)/12))
 if(z> -450)return stairShift+(railOffset(-450)-stairShift)*(-438-z)/12
 if(z>=-552)return railOffset(z)
 return railOffset(-552)*Math.max(0,(z+566)/14)
}
export function roadCut(x,z,base){
 const d=x-roadX(z)
 // 入口地形本身也在下降，按绝对标高从 -5 米缓接到 -3.6 米。
 const depth=z<=-80?5:z>=40?0:base+5-1.4*(z+80)/120
 return depth*Math.max(0,Math.min(1,(24-d)/12,(24+d+bankShift(z))/12))
}
export const dormStart=-303
export function splitRoadBanks(poly){
 let parts=parkingClip(poly)
 for(const offset of [-24,-12,12,24]){
  const next=[]
  for(const p of parts){
   const dist=([x,z])=>x-roadX(z)-offset+(offset<0?bankShift(z):0)
   if(p.every(q=>dist(q)>=0)||p.every(q=>dist(q)<=0)){next.push(p);continue}
   let a=p.at(-1),u=dist(a)
   const left=[],right=[]
   for(const b of p){
    const v=dist(b)
    if(u*v<0){
     const cut=a.map((n,i)=>n+(b[i]-n)*u/(u-v))
     left.push(cut);right.push(cut)
    }
    if(v<=0)left.push(b)
    if(v>=0)right.push(b)
    a=b;u=v
   }
   next.push(left,right)
  }
  parts=next
 }
 return parts
}
function parkingClip(poly){
 if([0,1].some(i=>poly.every(p=>p[i]<=lo[i])||poly.every(p=>p[i]>=hi[i])))return [poly]
 const pieces=[]
 for(let [i,bound,dir] of [[0,u0,1],[0,u3,-1],[1,v0,1],[1,v3,-1]]){
  if(poly.length<3)break
  const keep=[],rest=[],dist=p=>dir*(yardLocal(...p)[i]-bound)
  let a=poly.at(-1),da=dist(a)
  for(const b of poly){
   const db=dist(b)
   if((da<0&&db>0)||(da>0&&db<0)){
    const t=da/(da-db),cut=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
    keep.push(cut);rest.push(cut)
   }
   if(db>=0)keep.push(b)
   if(db<=0)rest.push(b)
   a=b;da=db
  }
  if(rest.length>=3)pieces.push(rest)
  poly=keep
 }
 return pieces
}
// 宿舍、健身操场和教学区同高，仅护栏外的停车场下沉。
// 浏览器和独立模型在相同的坡折处细分网格。
export const yardBanks=[10,20,38,46,48.5,50.8,78,94,98,99,104,109,112,115,117,119,121,123,124.7,126,128,130,132,134,136,138,140,144]
export const yardKnots=[...rongxing.map(p=>p[1]),-80,10,40,avenueEdge,-566,-552,-450,-438,-390,-378,-369,-366,-363,-300,-286,-271,-261,-257,-253,-250,-247,-245,-243,-241,-239,-238,-236,-234,-232,-230,-228,-226.2,-224,-222,-220,-216,-212,-209,-195,-161,-156,-147]
export function yardHeight(x,d,base){
 if(x>=lo[0]&&x<=hi[0]&&-d>=lo[1]&&-d<=hi[1]){
  const [u,v]=yardLocal(x,-d)
  const k=Math.min((u-u0)/(u1-u0),(u3-u)/(u3-u2),(v-v0)/(v1-v0),(v3-v)/(v3-v2),1)
  if(k>0)return yardLevel-depth*k
 }
 return base
}
