import {W,at,block,box,ell,cyl,beam,face,sign,mark,pad,wall} from './world.js'
import {PI,TAU,rng} from './data.js'
import {inscription} from './art/inscription.js'
import {tree} from './landscape.js'

function lantern(x,y,z,r){
 const red='#cb2b23',gold='#efba52'
 cyl(x,y+r*1.5,z,r*.028,r*1.37,red,'flat',r*.028,6)
 ell(x,y,z,r,r*.859,r,red,'flat','ball')
 for(let u of [-1,1])cyl(x,y+u*r*.802,z,r*.491,r*.178,gold,'brass',r*.475,10)
 for(let i=0;i<10;i++){
  let a=i*TAU/10
  let p=t=>[x+r*1.004*Math.cos(t)*Math.sin(a),y+r*.858*Math.sin(t),z+r*1.004*Math.cos(t)*Math.cos(a)]
  for(let j=0;j<5;j++)beam(p(-1+j*.4),p(-.6+j*.4),.009,gold,'brass',4)
 }
 cyl(x,y-r*1.235,z,r*.08,r*.68,red,'flat',r*.034,8)
}

// 从校外看，东门石墙的右边缘向内收分，绿篱和三条矮花带依次降低。
export function nameWall(){
 const oldRand=W.rand, r=rng(41039); W.rand=r
 const granite='#544749'
 let a=-15.37,b=-5.47,t=-6.312,h=2.787
 const slope=.229, front=y=>1.74-slope*y
 for(let [lo,hi] of [[front(0),front(h)],[-1.04,-1.04]]){
  face([[a,0,lo],[b,0,lo],[t,h,hi],[a,h,hi]],granite,'stone',[[0,0],[10,0],[9,h],[0,h]])
 }
 for(let [l,u] of [[b,t],[a,a]])face([[l,0,-1.04],[l,0,front(0)],[u,h,front(h)],[u,h,-1.04]],'#493b3d','stone')
 box((a+t)/2,h,.066,t-a+.081,.068,2.28,'#44383b','stone')
 block(-10.42,.32,9.9,2.85,h)
 box(-10.42,.189,1.71,9.926,.26,.123,'#823c37','brick')
 for(let i=1;i<=6;i++){
  let x=a+i*1.31
  beam([x,0,front(0)],[x,h,front(h)],.006,'#352e31','flat',4)
 }
 for(let i=0;i<3;i++){
  let y=.692+i*.695,r=b+(t-b)*y/h
  box((a+r)/2,y,front(y)+.002,r-a,.01,.008,'#372a2e')
 }
 box((a+t)/2,h+.046,front(h)+.071,t-a+.04,.059,.092,'#6e645c','metal')
 box((a+t)/2,h+.054,front(h)+.119,t-a,.024,.016,'#fff3db','light')
 inscription(-10.612,1.752,front(1.752)+.015,8.154,1.043,.069,slope)
 tree(-14.793,2.491,6.63,'camphor')
 for(const [x,y,z] of [[-12.47,4.08,2.69],[-13.26,4.46,2.04],[-14.82,4.28,3.65],[-12.14,5.22,3.13],[-14.22,5.07,3.07]]){
  beam([x,y+.14,z],[x,y+1.26,z],.011,'#aa352b','flat',4)
  lantern(x,y,z,.185)
 }
 pad(-10.543,2.968,10.84,3.5,.239,'#d2c7b6','stone',.322)
 pad(-10.543,2.968,10.65,3.264,.262,'#6e8231','grass',.3)
 for(let i=0;i<13;i++){
  let x=-15.36+.835*i
  if(Math.abs(x+15.128)<.57)continue
  ell(x,.594,1.943,.403,.401+r()*.085,.401,['#536d28','#50652d','#668438'][i%3],'hedge','bush')
 }
 for(let i=0;i<3;i++) {
  let z=2.969+i*.58, h=.535-i*.055
  box(-10.524,h-.14,z,10.466,.22,.58,'#69822e','hedge')
  let col=i===1?['#a80e30','#ae2535','#c31834']:['#e27d14','#f17e0f','#fba733']
  for(let k=0;k<125;k++){
   let x=-15.68+r()*10.337
   ell(x,h+r()*.072,z+(r()-.5)*.489,.056+r()*.056,i===1?.105:.072,.082,col[k%3],'flat','tiny')
  }
 }
 // 塔下校庆合照可见校名墙前整排白色矮栅，围住橙、红、橙三条花带。
 for(const y of [.184,.316])box(-10.543,y,4.654,10.66,.03,.039,'#dddcd3','trim')
 for(let i=0;i<82;i++){
  const x=-15.785+i*.1294
  box(x,.268,4.68,.076,.297,.037,'#ecece7','trim')
  face([[x-.038,.416,4.699],[x+.038,.416,4.699],[x,.471,4.699]],'#ecece7','trim')
 }
 block(-10.543,2.967,10.85,3.394,.773)
 mark(-10.543,2.967,10.85,3.394,'#8ba354',4,.4)
 W.rand=oldRand
}

export function gateStreet(){
 // 按东门两侧卫星影像区分墙外人行带、支路口和城上路，门口网格留给门楼模块。
 pad(193.18,-31.86,4.13,24.71,.099,'#b9ad98','paving')
 pad(192.03,25.61,5.96,40.54,.097,'#b9ad98','paving')
 pad(202.8,1,13.6,101,.077,'#817f79','asphalt')
 for(let x of [195.72,209.78]){
  pad(x,0,1.97,98,.084,'#a49f97','paving')
  for(let [z,len] of [[15.02,17.04],[-32,23],[36.87,12.92]])pad(x+(x<200?1.13:-1.13),z,.116,len,.097,'#f5f0dc','line')
 }
 for(let z=-45;z<49;z+=5.4)if(z<-23||z>7&&Math.abs(z-27.05)>7)pad(202.33,z,.115,2.49,.112,'#f8da74','line')
 // 校门以南靠墙的斜列停车线终止于进车口北边。
 at(196.24,17.93,1.284,()=>{
  for(let j=-2;j<=2;j++)pad(j*2.48,0,.089,4.67,.119,'#efe9dc','line')
  for(const s of [-1,1])pad(0,s*2.338,9.96,.093,.119,'#efe9dc','line')
 })
 for(let z of [-46.1,21.46])for(let k=0;k<13;k++)pad(196.9+k*.923,z,.477,3,.108,'#edece1','line')
 // 卫星图上门北为一组斜向黄带，门南为两组平行带，中央保持车辆通道。
 at(202.8,-26.5,-.29,()=>{
  for(let i=0;i<10;i++)pad(0,-3.66+i*.807,12.38,.353,.117,'#e9d599','line')
 })
 for(const z of [4.1,7.65])for(let i=0;i<3;i++)pad(202.8,z+i*.447,12.19,.317,.12,'#e5d6aa','line')
 for(let i=0;i<8;i++){
  const l=8.83-i*.86
  at(197.89+i*.9,-38.96+l/2,.127,()=>pad(0,0,.161,l,.119,'#e7e4d8','line'))
 }
 for(let z=-14.6;z< -1;z+=5.19)pad(205.13,z,.129,2.68,.124,'#ede8d6','line')
 // 城上路对面的树冠、白色圆顶与两块相邻浅色雨篷取自卫星图。树高及棚下构造为估算。
 const saved=W.rand
 W.rand=rng(1981)
 for(const [x,z,h] of [[211.4,-32.34,10.3],[216.58,-32.88,9.7],[214.9,-25.48,9.4],[218.36,-2.57,7.9],[218.43,6.14,7.3]])tree(x,z,h,'camphor')
 W.rand=saved
 at(211.36,-15.37,0,()=>{
  cyl(0,.534,0,1.26,.988,'#77736c','stone',1.26,16)
  cyl(0,1.718,0,1.193,1.399,'#617478','glass',1.193,16)
  for(let i=0;i<8;i++)at(0,0,PI*.25*i,()=>box(0,1.692,1.195,.072,1.463,.077,'#cbc7b7','metal'))
  cyl(0,2.54,0,1.659,.258,'#d7c8b6','metal',1.659,20)
  cyl(0,2.836,0,1.677,.341,'#e9ded1','metal',.675,20)
  block(0,0,2.52,2.52,2.54)
 })
 for(const z of [3.25,8.61])at(213.65,z,0,()=>{
  for(const x of [-2.29,2.29])for(const s of [-1,1])wall(x,s*2.327,.122,.123,3.013,'#a3a59f','metal')
  box(0,2.965,0,5.367,.191,5.352,'#dddacb','metal')
  for(let i=-5;i<=5;i++)box(.468*i,3.072,0,.039,.042,5.35,'#c9c7bf','metal')
 })
 for(let z of [-47.71,19.13]){
   cyl(195.53,1.92,z,.064,3.73,'#71777a','metal',.05,10)
   box(195.53,3.46,z,.101,.53,2.32,'#256990','flat')
   for(let a of [-1,1])sign('城 上 路',195.53+.063*a,3.469,z,1.962,.391,'#f5fbff','',a*PI/2,'sans')
   block(195.53,z,.13,.13,3.9)
 }
}
