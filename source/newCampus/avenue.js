import {W,at,box,cyl,beam,ell,mark,pad,shadow,block,seg,loc} from '../world.js'
import {PI} from '../data.js'
const amber='#e6b649',silver='#c4c8c6',graphite='#31373c'

function channelFence(x,z){
 at(x,z,0,()=>{
  for(const h of [.213,.885])box(0,h,0,3.476,.092,.081,amber,'paint')
  for(const t of [-1,1]){
   box(1.693*t,.528,0,.087,.996,.113,amber,'paint')
   box(1.691*t,.092,0,.127,.083,.621,graphite,'metal')
   for(const s of [-1,1])beam([1.635*t,.08,.228*s],[1.749*t,.08,.228*s],.087,graphite,'metal')
  }
  for(let i=0;i<6;i++){
   const start=-1.652+i*.552,p=i%2 ? .883 : .242,q=i%2 ? .242 : .883
   beam([start,p,0],[start+.563,q,0],.045,amber,'paint',5)
   beam([start+.182,p*.67+q*.33,0],[start+.36,p*.35+q*.65,0],.049,'#453f38','paint',5)
   box(start+.273,.886,.048,.199,.069,.011,'#f2e0b7')
  }
  block(0,0,3.494,.379,1.016)
  shadow(0,0,4.37,1.207,.48,.029)
 })
}

function roadLamp(x,z,side){
 const top=8.7
 cyl(x,top/2,z,.108,top,silver,'metal',.064,9)
 for(const t of [0,1,2]){
  const y=.095+t*.187
  cyl(x,y,z,.176,.21,t===1?'#d7c557':graphite,'metal')
 }
 const p=t=>[x,top-.59+1.557*Math.sin(PI*t*.46),z+side*2.42*(1-Math.cos(PI*t*.51))]
 for(let i=0;i<6;i++)beam(p(i/6),p((i+1)/6),.05,silver,'metal')
 const [u,v,w]=p(1)
 box(u,v,w,.346,.136,.732,'#adb6ba','metal')
 ell(u,v-.08,w,.14,.069,.307,'#fafefe','light')
 W.flares.push([loc(u,v-.212,w),12.74,0xe2f3ff])
 block(x,z,.23,.23,top)
}

function signal(x,z,side){
 at(x,z,side>0?0:PI,()=>{
  cyl(0,3.71,0,.128,7.418,silver,'metal',.099,10)
  beam([0,7.11,0],[9.9,7.11,0],.095,silver,'metal',8)
  beam([0,6.495,0],[1.921,7.102,0],.061,silver,'metal',7)
  box(2.113,7.035,0,1.619,.623,.254,graphite,'metal')
  for(let i=-1;i<=1;i++){
   beam([2.113+i*.462,7.041,.141],[2.113+i*.462,7.041,.261],.181,i===1?'#3ef7ae':'#373d42',i===1?'light':'flat',12)
  }
  for(const u of [5.401,7.422,9.476]){
   box(u,7.407,0,.081,.583,.097,silver,'metal')
   box(u,7.646,.142,.266,.227,.39,silver,'metal')
   box(u,7.646,.341,.232,.196,.031,graphite)
  }
  box(0,2.81,.145,.351,.705,.298,graphite)
  beam([0,2.987,.255],[0,2.987,.313],.122,'#f44133','light',9)
  block(0,0,.32,.32,7.56)
 })
}

export function gateSquare(){
 W.part='校前广场 · 庾岭大道'
 at(0,42.27,0,()=>{
  // 黄网格在大台阶与人行道之间，边界以外的斜线按端点裁切。
  const a=25.219,b=6.398
  pad(0,0,2*a+.331,2*b+.189,.007,'#737776','asphalt')
  mark(0,0,2*a,2*b,'#c5c7c0',2.03)
  const line=(p,q)=>seg(p,q,l=>box(0,.029,0,l,.006,.129,amber,'line'))
  for(const s of [-1,1]){
   line([-a,s*b],[a,s*b])
   line([s*a,-b],[s*a,b])
   for(let i=-29;i<31;i+=3.296){
    const m=Math.max(-b,-a-i),n=Math.min(b,a-i)
    if(m<n)line([s*(m+i),m],[s*(n+i),n])
   }
   for(const z of [-4.192,.034,4.323])at(s*25.153,z,PI/2,()=>channelFence(0,0))
  }
 },-3.439)
 at(0,55.472,0,()=>{
  for(let i=-10;i<=10;i++){
   if(i===0||Math.abs(i)===3)continue
   const x=i*2.416
   cyl(x,.045,0,.31,.112,'#91989b','stone')
   ell(x,.353,0,.29,.291,.29,'#dcdfd9','stone')
   block(x,0,.525,.493,.691)
   shadow(x,0,1.061,.713,.42,.045)
  }
 },-3.43)
 for(const side of [-1,1]){
  at(0,0,0,()=>{
   const z=70+side*13.98
   for(let j=-4;j<=4;j++)roadLamp(12.4+25.11*j,z,-side)
   signal(-27.53*side,z,side)
  },-3.53)
 }
}
