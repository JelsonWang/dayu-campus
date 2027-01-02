import {petalLamp} from '../fitness.js'
import {publicBoard} from '../campusDetails.js'
import {sapling} from './farm.js'
import {W,at,box,cyl,ell,curb,mark,beam,face,pad,sign,block,stair,wall,shadow} from '../world.js'
import {PI} from '../data.js'
import {arch,glass} from '../architecture.js'
import {shrubBorder} from './forms.js'
import {announcement} from './hall.js'

const brick='#ad5545',pearl='#f9f8f3',gray='#94938e',red='#b72036',gold='#f4c344'

// 两端转角楼下的拱口。门厅有三个入口，靠前楼的第四面做成室内门窗。
export function towerHall(w,d,h,clock){
 const direction=clock?1:-1,soffit=7.762
 box(0,(soffit+h)/2,0,w,h-soffit,d,brick,'brick')
 box(0,soffit-.123,0,w,.254,d,pearl,'cream')
 pad(0,0,w+.19,d+.19,.14,'#c2c3bf','galleryTile')
 stair(0,0,w+.23,d+.23,.14,.14)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*(w/2-.641),z=t*(d/2-.641)
  wall(x,z,1.283,1.283,soffit,brick,'brick')
  box(x,.711,z,1.417,1.422,1.417,gray,'stone')
  box(x,1.476,z,1.42,.105,1.42,'#c0b9b2','stone')
 }
 for(const yaw of [0,PI,-direction*PI/2])at(0,0,yaw,()=>{
  const r=(!yaw||yaw===PI?w:d)*.5-1.288,z=(!yaw||yaw===PI?d:w)*.5-.325
  arch(0,z,r,4.612,soffit,.648,brick,'brick',.269,1.066)
  for(const s of [-1,1]){
   box(s*(r+.115),2.347,z,.267,4.698,.737,pearl)
   block(s*(r+.121),z,.274,.735,4.75)
  }
  if(yaw===PI){
    box(0,5.522,z-.485,2*r,4.361,.317,pearl,'cream')
    sign(clock?'东风楼':'光华楼',0,3.948,z-.317,2.354,.677,red,'',0,'sans')
   }
 })
 at(direction*(w*.5-.3),0,-direction*PI/2,()=>{
   wall(0,0,d,.61,soffit,pearl,'cream')
   box(0,.823,.306,d-1,1.646,.073,'#dfdfda','galleryTile')
   glass(-.829,1.557,.386,2.369,2.875,0,false,false)
   for(let i=-2;i<=2;i++)box(-.823+i*.566,1.59,.455,.053,2.866,.091,'#444f54','metal')
   box(-.823,2.447,.454,2.355,.048,.097,'#444f54','metal')
   announcement(1.72,.387)
 })
 for(const x of [-1.52,1.52])for(const z of [-2.14,2.14])cyl(x,soffit-.276,z,.185,.055,'#fff7d1','light')
 shadow(0,0,w*1.436,d*1.254,.59,.149)
 if(!clock){
  box(0,10.026,0,w+.226,4.507,d+.236,pearl,'cream')
  for(const s of [-1,1]){
   for(let k=-1;k<=1;k++)glass(1.939*k,9.86,s*(d/2+.146),1.325,2.278,s<0?PI:0,false,false)
   box(0,7.945,s*(d/2),w+.48,.315,.854,pearl)
  }
 }
}


// 绿色活动场在北楼外廊前。场线按双打宽度，球网易见且可从两端绕行。
export function gardenCourts(){
 W.part='梅国楼 · 羽毛球场'
 at(109.231,-204.516,0,()=>{
  box(0,.071,0,14.741,.016,6.721,'#509888','sport')
  mark(0,0,14.741,6.721,'#59998d',3)
  for(const s of [-1,1]){
   for(const x of [1.98,5.94,6.7])box(x*s,.082,0,.038,.004,6.129,'#bfcdc1','line')
   for(const z of [2.59,3.05])box(0,.082,z*s,13.41,.004,.04,'#bfcdc1','line')
   box(4.351*s,.082,0,4.695,.004,.04,'#bfcdc1','line')
   box(0,.131,s*3.145,.411,.095,.247,'#d69b2c','metal')
   cyl(0,.892,s*3.103,.023,1.496,'#b99453','metal',.019,8)
   block(0,s*3.123,.341,.265,1.629)
   const n=s*3.11
   face([[0,.813,0],[0,.847,n],[0,1.621,n],[0,1.592,0]],'#454341','cyclone',[[0,0],[12,0],[12,3],[0,3]])
   beam([0,1.604,0],[0,1.633,n],.023,pearl,'paint',5)
  }
  block(0,0,.046,6.184,1.637,.772)
 })
 at(122.236,-205.415,-PI/2,publicBoard,.068)
 petalLamp(119.1,-207.943,4.92)
 petalLamp(99.23,-207.416,4.92)
 roundBed(115.218,-195.182,2.872,false)
 W.part='丽泽楼 · 庭院'
 roundBed(74.331,-50.718,2.622,true)
 petalLamp(73.363,-61.624,4.65)
 petalLamp(114.151,-61.555,4.65)
 for(const x of [-109.233,-78.803])petalLamp(x,-62.898,4.65)
}
function roundBed(x,z,r,hedges){
 cyl(x,.151,z,r,.214,'#c8c2b9','stone',r,32)
 cyl(x,.247,z,r-.146,.071,'#829848','grass',r-.176,32)
 sapling(x,z,6.71)
 shadow(x,z,r*3.27,r*2.751,.36,.067)
 if(hedges){
  for(let i=0;i<18;i++){
   const a=PI*i/9
   ell(x+(r-.803)*Math.cos(a),.636,z+(r-.803)*Math.sin(a),.69,.427,.69,i%3?'#698239':'#829245','hedge','bush')
  }
 }
 curb(x,z,r,hedges?1:.31)
}

function ring(r,base,inner,tone,z){
 const p=(i,d)=>[Math.cos(PI*i/24)*d,base+Math.sin(PI*i/24)*d,z]
 for(let i=0;i<24;i++)face([p(i,inner),p(i,r),p(i+1,r),p(i+1,inner)],tone,'paint')
}
// 校前广场东花坛的弧形景观牌，底座朝向校门内侧横路。
export function forecourt(){
 W.part='校前广场'
 at(24.775,-24.329,.141,()=>{
  const ink='#7c1820'
  box(0,.427,0,6.271,.759,.885,'#5e3e39','stone')
  box(0,.81,0,6.123,.059,.805,'#81534d','stone')
  block(0,0,6.294,.831,3.476)
  for(const s of [1,-1])at(0,0,s===1?0:PI,()=>{
   for(const [color,y,z] of [[gold,2.696,.18],[red,2.61,.192],[ink,1.945,.2],[red,1.885,.217]])
    ring(y,.841,y-.239,color,z)
   const flag=[[-2.046,1.846],[-3.008,3.312],[-2.252,3.997],[-1.13,4.268],[-1.732,3.84],[-.876,3.822],[-1.581,3.522],[-1.051,3.262],[-1.836,2.98]]
   if(s===1)for(let j=0;j<flag.length;j++)face([[-2.071,3.366,.244],[...flag[j],.244],[...flag[(j+1)%flag.length],.244]],red,'paint')
   if(s===1)beam([-2.09,1.98,.272],[-3.123,3.816,.272],.055,gold,'brass')
   for(const [u,y,r,first,last] of [[-2.054,1.613,.957,'永远','跟党走'],[-.504,3.318,.569,'感','党恩'],[1.069,3.128,.572,'听','党话'],[2.237,1.932,.593,'跟','党走']]){
    const x=u*s
    beam([x,y,.15],[x,y,.347],r,gold,'paint',32)
    beam([x,y,.354],[x,y,.376],r*.923,ink,'paint',32)
    const t=u< -1?pearl:gold
    sign(first,x,y+r*.326,.382,first.length*r*.654,r*.653,t)
    sign(last,x,y-r*.277,.383,r*1.196,r*.491,t)
   }
   if(s<0)return
   const point=i=>[.313+Math.cos(i*PI/5+PI/2)*(i%2?.247:.583),1.769+Math.sin(i*PI/5+PI/2)*(i%2?.247:.583),.273]
   for(let i=0;i<10;i++)face([[.313,1.769,.396],point(i),point(i+1)],i%2?'#d58e2d':gold,'brass')
  })
  shadow(0,0,8.25,2.88,.49,.182)
 })
}

export const moonCenter=-193.34125
export function moonGate(x){
 // 梅国楼两翼之间的圆洞券。下部向地面收口，内外圈同心，通道宽度取地面弦长。
 at(x,moonCenter,-PI/2,()=>{
  W.part='梅国楼 · 月洞门'
  const top=7.796,R=3.52,cy=3.135,half=7.774,l=.32
  const u=y=>Math.sqrt(Math.max(0,R*R-(y-cy)**2)),outer=y=>Math.sqrt(Math.max(0,(R+.184)**2-(y-cy)**2))
  const levels=[0,...Array.from({length:55},(_,k)=>cy+R*Math.sin(-1.076+(PI/2+1.076)*k/54)),cy+R+.095,cy+R+.147,cy+R+.184,top]
  for(let i=0;i<levels.length-1;i++){
    const a=levels[i],b=levels[i+1]
    for(const s of [-1,1]){
     const p=(x,y,z)=>[s*x,y,z]
     for(const z of [l,-l]){
      face([p(u(a),a,z),p(u(b),b,z),p(half,b,z),p(half,a,z)],brick,'brick',[[u(a),a],[u(b),b],[half,b],[half,a]])
      if(outer(a)>0||outer(b)>0){
       const k=z*1.083
       face([p(u(a),a,k),p(u(b),b,k),p(outer(b),b,k),p(outer(a),a,k)],pearl)
      }
     }
     if(u(a)||u(b))face([p(u(a),a,-l*1.085),p(u(a),a,l*1.085),p(u(b),b,l*1.085),p(u(b),b,-l*1.085)],pearl)
    }
  }
  for(const s of [-1,1]){
   const lip=u(.12)
   block(s*(half+lip)/2,0,half-lip,l*2,top)
   box(s*(half-.159),top/2,0,.334,top,.683,brick,'brick')
   box(s*5.363,.271,1.26,4.994,.542,1.904,'#b3aba4','stone')
   shrubBorder(s*5.363,1.26,4.929,1.848,.476,'#6c4544',.523)
   block(s*5.363,1.26,5.008,1.945,1.012)
   for(const j of [-1,1])ell(s*5.363+j*.794,1.063,1.196,.78,.62,.727,'#638342','hedge','tiny')
   for(let j=0;j<2;j++){
    const u=s*(9.118+2.57*j)
    arch(u,0,1.136,5.961,top,.385,brick,'brick',.136,1.397)
    wall(u+s*1.223,0,.289,.472,6.108,pearl)
   }
  }
  box(0,top+.198,0,15.958,.678,.979,pearl)
  box(0,top+.638,0,16.218,.245,1.204,pearl)
 })
}
