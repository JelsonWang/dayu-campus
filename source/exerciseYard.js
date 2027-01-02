import {labCourt} from './dimensions.js'
import {W,at,mark,block,cyl,ell,box,beam,shadow} from './world.js'

// 站在乒乓球台这边朝南。画面从左到右为东至西，双杠另放在靠球场的一排。
export const frames=[
 {id:'ladder',name:'高低肋木',x:-105.91,z:-135.2},
 {id:'monkey',name:'平梯',x:-114.32,z:-135.2},
 {id:'single',name:'单杠',x:-120.46,z:-135.2},
 {id:'pair',name:'高低单杠',x:-126.58,z:-135.2},
 {id:'parallel',name:'双杠',x:-117.88,z:-131.86}
]
// 校友指认器材在广场上沿树荫单排分布。中间的空档对着雨棚。各架种类和间距为估算。
export const yardAngle=.204
export const southFrames=[
 ['single','单杠',59.9],
 ['pair','高低单杠',64.3],
 ['parallel','双杠',69.3],
 ['ladder','高低肋木',74.1],
 ['parallel','双杠',78.6],
 ['single','单杠',86.6],
 ['monkey','天梯',91.3],
 ['parallel','双杠',96.2],
 ['pair','高低单杠',100.8],
 ['monkey','天梯',106.5]
].map(([id,name,x])=>({id,name,x,z:53.03-(x-82.5)*Math.tan(yardAngle)}))
const navy='#204ba8',cap='#ffce31',steel='#b0b3ad',sky='#4794b4'
function post(x,z,h,r=.058,col=navy){
 cyl(x,h*.5,z,r,h,col,'metal',r,12)
 cyl(x,.024,z,r*1.94,.048,col,'metal',r*1.94,12)
 cyl(x,.074,z,r*1.27,.075,col,'metal',r*1.12,12)
 for(let k=0;k<4;k++){
  const a=(k+.5)*Math.PI/2
  cyl(x+Math.cos(a)*r*1.51,.059,z+Math.sin(a)*r*1.51,.012,.023,steel,'metal',.012,6)
 }
 shadow(x,z,.54,.42,.5,.016)
 block(x,z,2*r,2*r,h)
}
function barPosts(x,heights){
 heights.forEach((h,i)=>{
  const u=x[i]
  post(u,0,h+.075)
  ell(u,h+.076,0,.059,.046,.059,cap,'metal')
  if(!i)return
  for(const v of [u,x[i-1]]){
   cyl(v,h,0,.061,.081,navy,'metal',.061,12)
   beam([v,h,-.068],[v,h,.068],.013,steel,'metal',6)
  }
  beam([x[i-1],h,0],[u,h,0],.0255,cap,'metal',12)
 })
}
function ladder(){
 // 背墙一侧的老式竖梯，矮架在左。间隔保留横档磨出的浅色和掉漆的接头。
 const p=[1.57,0,-1.57]
 for(let i=0;i<3;i++){
  const x=p[i],h=i?3.14:2.19
  post(x,0,h,.044,sky)
  cyl(x,h+.008,0,.044,.024,'#487c94','metal')
  if(!i)continue
  for(let j=0;j<(i===1?7:10);j++){
   const y=.303+j*.3
   beam([p[i-1],y,0],[x,y,0],.0225,j%4===0?'#579eba':sky,'metal',10)
   for(const k of [-1,1]){
    const end=k>0?p[i-1]:x
    beam([end,y,0],[end-k*.086,y,0],.026,j%3===0?'#83624e':'#387899','metal',10)
   }
  }
 }
 block(0,0,3.18,.083,3.04)
}
function monkey(){
 for(const k of [-1,1]){
  const z=k*.551
  for(const x of [-2.05,2.05]){
   post(x,z,2.365)
   ell(x,2.37,z,.06,.05,.06,cap,'metal')
  }
  beam([-2.05,2.32,z],[2.05,2.32,z],.035,cap,'metal',12)
  beam([k*2.05,2.32,-.551],[k*2.05,2.32,.551],.033,cap,'metal',12)
  for(const j of [-1,1])beam([k*2.05,2.022,j*.551],[k*1.74,2.319,j*.551],.022,navy,'metal')
 }
 for(let i=1;i<12;i++){
  const x=2.05*(i/6-1)
  beam([x,2.303,-.551],[x,2.303,.551],.022,cap,'metal',12)
 }
}
function parallel(){
 for(const z of [-.30,.30]){
  for(const x of [-.86,.86]){
   post(x,z,1.118,.061)
   cyl(x,1.154,z,.061,.086,navy,'metal',.034,12)
   cyl(x,1.341,z,.031,.297,navy,'metal',.031,12)
   cyl(x,1.46,z,.038,.052,steel,'metal',.038,12)
  }
  beam([-1.25,1.5,z],[1.25,1.5,z],.03,cap,'metal',12)
  for(const u of [-1.25,1.25])ell(u,1.5,z,.029,.03,.03,cap,'metal')
  block(0,z,2.54,.061,1.53)
 }
}
export function exerciseYard(south=false){
 const make={ladder,monkey,single:()=>barPosts([.87,-.87],[2.24,2.24]),pair:()=>barPosts([1.78,0,-1.78],[2.415,2.415,1.914]),parallel}
 const [group,place,angle,base]=south?[southFrames,'一实广场树荫下',yardAngle,labCourt.rise+labCourt.paving]:[frames,'篮球场北',0,.126]
 for(const {x,z,id,name} of group)at(x,z,angle,()=>{
  W.part=place+' · '+name
  make[id]()
  mark(0,0,id==='monkey'?4.16:id==='parallel'?2.52:id==='single'?1.79:id==='pair'?3.66:3.22,id==='monkey'?1.15:.54,'#466c90',3.7,.15)
 },base)
}
