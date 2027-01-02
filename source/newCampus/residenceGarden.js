import {W,at,box,beam,face,cyl,ell,pad,mark,seg,block,sign,shadow} from '../world.js'
import {PI,rng} from '../data.js'
import {dormRows} from '../newPlan.js'
import {roadX,yardFrame} from '../fitnessPlan.js'
import {car} from '../landscape.js'
import {arrow} from './roadMarks.js'
import {petalLamp} from '../fitness.js'
import {sapling} from './farm.js'
import {sheet,milk} from './forms.js'

function plot(x,z,w,d,r=1.01){
 pad(x,z,w,d,.143,'#bebdb2','stone',r)
 pad(x,z,w-.342,d-.342,.152,'#93a565','grass',r-.161)
 mark(x,z,w,d,'#b5ca8d',2,r)
}
function bush(x,z,r,tone){
 ell(x,.265+r*.31,z,r,r*.87,r*.928,tone,'hedge','bush',x*.281)
 ell(x+r*.08,.309+r*.6,z-.048,r*.789,r*.648,r*.744,'#7b8b45','hedge','tiny',z)
 shadow(x,z,2.1*r,1.857*r,.56,.165)
}
// 三号楼拐角的棕色立式导览牌。小图只标宿舍楼群和横路。
function wayfinder(){
 const rust='#774835'
 box(0,.913,0,.946,1.616,.192,rust)
 box(0,.39,0,.948,.596,.203,milk)
 sign('生活区',0,1.518,.101,.712,.176,milk,'',0,'sans')
 sheet(0,1.069,.105,.747,.624,'#dadac1')
 for(let j=0;j<6;j++){
  const u=(2.5-j)*.054
  sheet(u,1.286-j*.079,.11,j===0||j===5?.235:.353,.048,'#aa6a54')
 }
 sign('学生宿舍',0,.421,.114,.738,.189,rust,'',0,'sans')
 block(0,0,.985,.227,1.738)
}
// 花带收在楼端台阶两旁。从高处校道走进楼间，能绕到中央两柱门廊。
export function residenceGarden(){
 const random=W.rand
 W.rand=rng(721117)
 W.part='生活区楼前花带'
 for(const [j,[x,z,w]] of dormRows.entries()){
  if(j===6||j===7)continue
  const side=x+w/2
  if(j>0){
   plot(side+2.69,z+7.591,6.314,8.462)
   sapling(side+3.14,z+5.748,5.537)
   sapling(side+1.8,z+9.437,6.182)
   petalLamp(side+4.997,z+8.106,4.294)
   for(let i=0;i<5;i++)bush(side+1.027+i*.822,z+4.363,.497,'#835c44')
   if(j===3)at(side+3.31,z+10.264,.73,wayfinder,.135)
  }
  // 背面一层为防护窗，树干避开主门通道和横街。
  for(const s of [-1,1]){
   const n=(w-21)*.5
   const u=x+s*(n*.5+6.75)
   plot(u,z-9.723,n,4.636,1.321)
   for(let k=0;k<n-2;k+=8.646){
    const t=u-n*.5+k+1.696
    sapling(t,z-10.467,5.531+(k%2)*.46)
    bush(t+.64,z-8.412,.62,k%2?'#7e7743':'#9b5542')
   }
   plot(u,z+9.366,n,4.035)
  }
 }
 // 食堂前的弧线接入宿舍区，给图栏和两侧入口留下通道。
 for(const [x,z,w,d] of [[-44.6,-304.239,6.114,4.575],[-39.5,-315.373,6.721,4.438],[-40.204,-327.361,8.015,3.633],[-20.42,-288.842,14.601,2.992]]){
  plot(x,z,w,d)
  for(let i=0;i<5;i++)bush(x+(i-2)*w*.156,z+.187*Math.cos(i),.521+i%3*.077,i%3?'#69813d':'#775440')
  if(z< -310)sapling(x-2,z-.983,5.943)
 }
 W.rand=random
}

// 上层护栏在水泥梯口圆滑转折。沿梯行走的通道保留在两道回折栏之间。
function railTurn(v,dir){
 const p=t=>[4.36+2.31*(1-Math.cos(t*PI/2)),v+dir*2.31*Math.sin(t*PI/2)]
 const n=7,steel='stainless',tone='#c8d0d5'
 for(let i=1;i<=n;i++){
  const a=p((i-1)/n),b=p(i/n)
  const point=(t,h)=>[a[0]+t*(b[0]-a[0]),h,a[1]+t*(b[1]-a[1])]
  for(const [h,r] of [[.394,.022],[1.055,.027],[1.29,.049]])beam(point(0,h),point(1,h),r,tone,steel,8)
  seg(a,b,l=>{
   box(0,.151,0,l+.061,.304,.418,'#babcb8','stone')
   block(0,0,l,.411,1.322)
  })
  for(let k=1;k<=3;k++)beam(point(k/3,.379),point(k/3,k===3?1.319:1.075),k===3?.026:.015,tone,steel,6)
 }
}

// 从宿舍上路往外看，护栏下是接送车道。以荣兴路直段为轴，车位留在白线外，南端接大台阶。
function arrivalLane(){
 const z=-493,a=Math.atan(112/207),x=roadX(z)-20.86/Math.cos(a)
 const random=W.rand
 W.rand=rng(102062)
 at(x,z,a,()=>{
  const white='#f2f0df',height=.074
  pad(0,9,20.7,122,height,'#707479','asphalt',2.77)
  mark(0,9,20.7,122,'#c4c8c7',2,2.77)
  pad(1.2,79,12.93,22,height+.002,'#707479','asphalt',.79)
  for(const s of [-1,1]){
   const u=s*7.77
   for(let j=0;j<=36;j++){
    const v=-41+j*2.86
    box(u,.087,v,4.9,.01,.103,white,'line')
    if((s<0?[0,1,4,9,10,23,30]:[2,8,14,17,19,28]).includes(j))car(u,v+1.43,-s*PI/2)
   }
   box(s*5.294,.087,10.48,.112,.011,102.96,white,'line')
   for(const v of [-25,17,52])arrow(s*2.27,v,s>0?0:PI,.093)
   for(const v of [-43,-21,1,23,45,66]){
    at(s*10.7,v,0,()=>{
     cyl(0,2.94,0,.071,6.04,'#aeb5b6','metal',.042,8)
     beam([0,5.616,0],[-s*.696,6.086,0],.036,'#aeb5b6','metal',8)
     ell(-s*.82,6.092,0,.431,.073,.123,'#fff1be','light')
     block(0,0,.158,.158,6.08)
    })
   }
  }
  for(let v=-45;v<67;v+=4.7)box(0,.09,v,.11,.01,2.28,white,'line')
  for(let j=-5;j<=5;j++)box(j*.915,.089,-44,.443,.01,3.29,white,'line')
 },-5)
 W.rand=random
}
// 护栏外的低处仍为原有荣兴路。红砖柱和球灯沿对面一侧排开。
export function eastPedestrianEdge(){
 W.part='生活区东侧校道'
 arrivalLane()
 at(yardFrame.x,yardFrame.z,yardFrame.a,()=>{
  railTurn(-145.4,1)
  railTurn(-103.1,-1)
  // 护栏收头的红锥留在白线外，避免走进校道时绊住。
  at(3.983,-145.879,.13,()=>{
   box(0,.171,0,.381,.041,.381,'#454445')
   cyl(0,.538,0,.156,.701,'#c3343e','paint',.024,12)
   cyl(0,.674,0,.083,.103,'#f8f3e2','paint',.064,12)
   shadow(0,0,.61,.545,.48,.157)
   block(0,0,.317,.317,.87)
  },-.059)
 })
 at(0,0,0,()=>{
  const a=-544,b=-384,n=26,wall='#a95949',p=j=>[roadX(a+(b-a)*j/n)+11.751,a+(b-a)*j/n]
  for(let j=0;j<n;j++){
   seg(p(j),p(j+1),l=>{
    box(0,.538,0,l,1.23,.376,wall,'brick')
    box(0,1.172,0,l,.098,.45,'#bca296')
    box(-l/2,1.482,0,.635,3.014,.632,wall,'brick')
    box(-l/2,3.041,0,.723,.112,.705,'#b8806a')
    ell(-l/2,3.343,0,.235,.235,.235,'#ffedbe','light','grove')
    face([[-l/2,1.177,0],[l/2,1.177,0],[l/2,2.724,0],[-l/2,2.724,0]],'#516a5d','cyclone',[[0,0],[l,0],[l,1.56],[0,1.56]])
    block(0,0,l,.498,2.986)
   })
  }
 },-5)
}
