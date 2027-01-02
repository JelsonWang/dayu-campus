import {squareBed} from './treeBeds.js'
import {box,cyl,beam,ell,sign,block,mark} from './world.js'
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
