import {academyBank,walkRise,walkWidth} from './academyRoad.js'
import {hillScale,academyFloor} from './dimensions.js'
import {crossZ,roadAxes,yardXY,dormStart,yardCorners,yardTurn} from './fitnessPlan.js'

// 按鸟瞰图两条直线定宿舍区边界，横路端点由交点计算。
export const westEnd=yardXY(-102,-43),westBend=yardXY(-102,-230),westTip=[-175,-530]
const eastEnd=yardXY(...yardCorners[2]),eastTip=yardXY(0,dormStart)
function intersection([x,z],[a,b],level){
 return [x+(a-x)*(level-z)/(b-z),level]
}
const west=z=>z<westBend[1]?intersection(westBend,westTip,z):intersection(westEnd,westBend,z),east=z=>intersection(eastEnd,eastTip,z)
export const foodTurn=west(-322)
export const dormRoads={
 westDorm:[westTip,westBend,westEnd,[-38,-280],[-17,-279]],
 eastDorm:[eastTip,eastEnd]
}
// 蓝线总平面图。芷宾楼中心 (835,991) 对应 (0,-118)，图上楼栋长轴向右上。
// 按约 2.32 像素/米配准，交点落在实际柱廊净空和坡顶。每条支路只画一次。
// 书院双弯道和生活区东侧的路复用各自带标高的断面。
const northRoad=[westTip,[-148,-532],[-131,-553],eastTip]
// 每片大理石铺地首点为三角扇中心，其余点沿围合道路排列。
export const courts=[
 [[-65,-408],...northRoad,yardXY(...yardCorners[1]),yardTurn,[-17,-279],westEnd,westBend,westTip],
 [[-116,-309],[-169,-315],[-157,-324],[-119,-348],west(-363),foodTurn,[-66,-303],[-72,-282],[-82,-282],[-105,-276],[-126,-256],[-133,-254],[-145,-264],[-160,-297],[-169,-315]],
 [foodTurn,westEnd,[-72,-282],[-66,-303]]
]
export const lanes=[
 // 校门内侧横路、教学区两翼、办公楼前后
 [[-137,-6],[-96,-6],[-44,-7],[0,-8],[44,-8],[136,-6]],
 [[-137,-6],[-136,-48.5],[-134,-92],[-132,crossZ]],
 [[-132,crossZ],[136,crossZ]],
 [[-44,crossZ],[-44,-80],[-44,-7]], [[-44,-80],[0,-78],[44,-80]],
 [[46,crossZ],[44,-92],[44,-55],[44,-8]],
 [[136,-6],[136,-55],[136,-92],[136,-132],[135,-195],[135,-212]],
 // 球场南沿止于看台北端，泳馆前与食堂西侧在书院外弯汇合
 [[-241.44,-137.28],[-239.9,-141.5],[-238,-145.6],[-235.6,-149.5],[-232.7,-153],[-229.2,-156.1],[-225.2,-158.6],[-220.8,-160.5],[-216.2,-161.6],[-211.2,-162],[-182.2,-162],[-163,-160],[-132,-157],[-132,-151]],
 [[-199,-248],[-158,-244],[-144,-246],[-126,-256]],
 [[-169,-315],[-160,-297],[-145,-264],[-133,-254],[-126,-256]],
 [[-169,-315],[-157,-324],[-119,-348],west(-363),foodTurn,[-66,-303],[-72,-282]],

 // 宿舍区两侧直路，保留楼间横路和山脚连接
 dormRoads.westDorm,
 northRoad,
 [west(-503),[-119,-499]],
 [west(-482),[-108,-477],east(-480)],
 [west(-443),east(-445)],
 [west(-405),[-53,-405],east(-405)],
 [west(-363),[-28,-363],east(-366)],
 // 香樟农场牌前的岔路止于游泳馆后方的坡脚。
 [[-169,-315],[-185,-308],[-201,-299],[-204,-292]]
]
// 由南向北。倒数第二排在西侧另有一栋短楼，与东段错开。
export const dormRows=[
 [-8,-303,48],[-19,-342,84],[-44,-383,96],[-67,-422,96],
 [-85,-463,84],[-90,-501,52],[-136,-518,48],[-110,-536,48]
]

// 由环路走向山脚。折点为平台中心，首尾分别接两条道路。
export const stairHalf=1.5
export const academyStairs=[
 {name:'北梯',path:[[-46,-253],[-46,-266],[-57,-268],[-53,-282]]},
 {name:'东北梯',apron:3.05,path:[[-17,-244],[-9,-254],[3,-248],[16,-258]]}
]
for(const plan of academyStairs){
 const axes=roadAxes(plan.path)
 plan.levels=plan.path.map(([x,z],i)=>i===3?.11+walkRise:academyBank(x,-z,academyFloor-.049)+[plan.apron?.01:.07,.16,.18][i])
 plan.runs=plan.path.slice(1).map(([u,v],i)=>{
  const [x,z]=plan.path[i],length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  // 末级随步道内缘退让，保留原路面上的接入点。
  const setback=i===2?walkWidth-2+(plan.apron?0:.4):0
  const start=i?2.25:4.35,end=length-(i===2?(plan.apron?2.9:6.15):2.25)-setback
  const point=(s,t=0)=>[x+s*dx-t*dz,z+s*dz+t*dx]
  // 梯段、转角平台及路口共用栏杆的角平分线，不在栏外塑坡。
  const edge=(j,side)=>plan.path[j].map((v,k)=>v+side*stairHalf*axes[j][k])
  const entry=3.55,exit=length-4.7+(plan.apron||0)-setback
  const upper=side=>i?edge(i,side):point(entry,side*stairHalf)
  const lower=side=>i===2?point(exit,side*stairHalf):edge(i+1,side)
  const outline=[upper(-1),lower(-1),lower(1),upper(1)]
  const cuts=outline.map(([a,b],j)=>{
   const [c,d]=outline[(j+1)%4]
   return (X,Z)=>(c-a)*(Z-b)-(d-b)*(X-a)
  })
  return {x,z,dx,dz,length,start,end,point,cuts,entry,exit,upper,lower,top:plan.levels[i],base:plan.levels[i+1]}
 })
}
const flights=academyStairs.flatMap(p=>p.runs)
export function stairCut(x,z,h){
 if(x< -61||x>19||z> -243||z< -285)return h
 for(const r of flights){
  if(!r.cuts.every(f=>f(x,z)>=-1e-8))continue
  const s=(x-r.x)*r.dx+(z-r.z)*r.dz
  const k=Math.max(0,Math.min(1,(s-r.start)/(r.end-r.start)))
  return Math.min(h,r.top+(r.base-r.top)*k-.09)
 }
 return h
}

// 从草地网格扣除栏内的四边形。保留的每块仍是凸多边形。
export function clearStairs(cell){
 let pieces=[cell]
 for(const {cuts} of flights){
  if(cuts.some(f=>cell.every(p=>f(...p)<=0)))continue
  const next=[]
  for(let poly of pieces)for(const f of cuts){
   if(poly.length<3)break
   const keep=[],rest=[]
   let a=poly.at(-1),da=f(...a)
   for(const b of poly){
    const db=f(...b)
    if(da*db<0){
     const t=da/(da-db),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
     keep.push(p);rest.push(p)
    }
    if(db>=0)keep.push(b)
    if(db<=0)rest.push(b)
    a=b;da=db
   }
   if(rest.length>=3)next.push(rest)
   poly=keep
  }
  pieces=next
 }
 return pieces
}

// 旧版山坡存档只有绝对高度。仅匹配原断面的步行点，仍由 stepY 检查落脚。
export function savedHillLevel(x,z,level,current){
 if(x< -111||x>16||z< -282||z> -132||level<=0||Math.abs(current-level)<=.32)return level
 return Math.abs(current-level*hillScale)<.18?current:level
}
