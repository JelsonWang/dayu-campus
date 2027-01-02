import {tree} from './landscape.js'
import {roundBed,squareBed} from './treeBeds.js'
import {W,at,curb,face,shadow,box,cyl,beam,ell,sign,block,mark} from './world.js'
import {barrier} from './storey.js'
import {rng,TAU} from './data.js'
import {spreadingCamphor} from './riversideCourt.js'

// 光华楼底层，深色墙裙和白色两层花架贴着窗下，前后门口都留出净宽。
export function flowerRack(b,r){
 const x=r.x,z=b.front+.369,y=b.y(0),rand=rng(481+17*r.index)
 const col=['#913f30','#867764','#dfded5','#9c6943']
 const width=r.w-4.141
 box(x,y+.504,b.front+.118,width+.492,1.012,.071,'#575b5d')
 for(let i=0;i<2;i++){
  const xx=x+(i?.244:-.244)*width,w=width*.425
  barrier(b,0,xx,z,w,.388)
  for(const s of [-1,1])for(const k of [-1,1])box(xx+s*(w/2-.049),y+.264,z+k*.153,.032,.489,.031,'#f0efdd','metal')
  for(const h of [.091,.5]){
   box(xx,y+h,z,w,.046,.367,'#edece3','metal')
   for(let k=0;k<4;k++){
    const u=xx+w*((k+.45)/4-.5),p=y+h+.028,d=.136+rand()*.079
    cyl(u,p+d/2,z,.092,d,col[(k+i+r.index)%4],'flat',.123,9)
    cyl(u,p+d,z,.108,.012,'#514a37','stone',.108,9)
    for(let j=0;j<5;j++){
     const a=TAU*j/5+k*.922,ht=p+d+.036+rand()*(h<.4?.103:.292)
     const v=u+Math.sin(a)*.132,t=z+Math.cos(a)*.125
     beam([u,p+d,z],[v,ht,t],.009,'#486d39','flat',5)
     ell(v,ht,t,.089,.067,.051,j%2?'#527142':'#689443','flat','bush',a)
     if(j===2&&k===1&&h>.4)ell(v,ht+.063,t,.043,.056,.044,'#d88575','flat','tiny')
    }
   }
  }
 }
}

export function guangBanner(b,r,f){
 const lines=[
  ['博学之　审问之　慎思之　明辨之　笃行之','学而不思则罔　思而不学则殆','锲而不舍　金石可镂'],
  ['千里之行　始于足下','读书破万卷　下笔如有神','天行健　君子以自强不息'],
  ['志存高远　脚踏实地','不积跬步　无以至千里','业精于勤　行成于思']
 ]
 const k=({0:0,2:1,4:2})[r.index]
 if(k==null||!f||f>3)return
 const x=r.x+(k===2?-1.066:0),z=b.F+.232,y=b.y(f)+.588,w=k===1?8.116:9.322
 // 照片能辨认横幅位置，文字按常见劝学语推演。
 box(x,y,z,w,.698,.032,'#bb3737')
 for(let s of [-1,1])box(x,y+.326*s,z+.021,w,.018,.018,'#e8624a')
 sign(lines[k][f-1],x,y,z+.028,w-.237,.569,'#ffd491','',0,'sans')
}

export const guangTrees=[[-140.73,-6.84,12.72],[-120.17,-6.77,13.847],[-109.07,-6.916,11.75],[-98.35,-6.863,13.26]]
export function frontWells(){
 for(let [i,[x,z,h]] of guangTrees.entries()){
  squareBed(x,z,2.238,1.904,.111,.424,{width:.115,radius:.148,rim:'#b0aea6',soil:'#8e754f'})
  mark(x,z,2.17,1.84,'#848e59',3.22,.154)
  block(x,z,2.238,1.904,.424)
  spreadingCamphor(x,z,h,i%2?.674:-.831,481+i)
 }
}

// 光华楼西端全景。白线在圆池前结束，校墙向西折出的地块被连续树冠遮住。
// 航拍仅能分辨冠幅，林内树干和石凳位置按路宽估计。
export function westGrove(){
 const state=W.rand,part=W.part
 W.part='光华楼西端 · 樟树与圆池'
 W.rand=rng(5373)
 const x=-153.32,z=-1.24,r=2.68
 const edge=[[-151,-5.4],[-153.7,-6.2],[-156.72,-5.7],[-157.24,1.24],[-155.68,4.14],[-151,5.34]]
 face(edge.map(([u,v])=>[u,.081,v]),'#aea99a','concrete')
 spreadingCamphor(x,z,18.95,-1.58,314,false,true)
 roundBed(x,z,r,.081,.463,{width:.159,rim:'#bcbab1',soil:'#718544',mat:'grass',segments:40})
 curb(x,z,r,.463)
 mark(x,z,2*r,2*r,'#819560',3.3,r)
 for(const [u,v,a] of [[-153.16,2.45,.06],[-156.52,-2.84,1.17]]){
  at(u,v,a,()=>{
   for(const s of [-1,1])box(s*.604,.258,0,.218,.382,.374,'#99978e','stone')
   box(0,.493,0,1.951,.123,.484,'#bdbbb1','stone')
   block(0,0,1.951,.484,.554)
   shadow(0,0,2.68,1.15,.62,.115)
  })
 }
 for(const [u,v,h] of [[-158.6,-28.4,16],[-166.8,-33,14],[-171.3,-24,17],[-162.9,-20.7,15],
  [-172.6,-13.8,13],[-163.7,-10.7,17],[-158.3,-6.1,10],[-162.3,-.37,15],[-156.5,7.62,14],
  [-151.7,14.46,11],[-148.3,20.84,9]])tree(u,v,h,'camphor')
 for(const [u,v] of [[-155.4,-29],[-158.4,-21],[-157.32,-14],[-158.2,-7.5],[-159.58,-.4],[-156.38,5.59],[-153.3,11.28]]){
  for(let i=0;i<9;i++){
   const a=i*2.4,h=.6+W.rand()*(u< -157?2.55:1.57)
   ell(u+Math.sin(a)*1.84,h*.61,v+Math.cos(a)*2.69,h*.93,h,h*.95,i%2?'#446239':'#506f3d','hedge','crown2',a)
  }
  block(u,v,3.55,5.25,1.24)
 }
 for(const [dx,dz] of [[1.6,2.25],[-1.24,-2.75]]){
  const knee=[x+dx*.43,4.21,z+dz*.39]
  beam([x-.105,2.37,z-.11],knee,.325,'#604d3c','bark',9,.237)
  beam(knee,[x+dx*1.75,9.06,z+dz*1.75],.242,'#604d3c','bark',9,.09)
  ell(x+dx*1.75,9.06,z+dz*1.75,2.78,2.23,2.67,'#486738','canopy','crown2',dx)
 }
 W.rand=state
 W.part=part
}
