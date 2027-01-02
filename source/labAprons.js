import {W,block,cyl,stair,mark,face,polyMark,lineMark,box,pad,shadow} from './world.js'
import {inside,ground,labApproach,labWestSection} from './data.js'
import {labCourt,labWalkEdge,labWalkWidth} from './dimensions.js'

// 从西山墙到东侧树池整片铺砖，台基伸至楼下，接缝沿支路路缘收口。
const pavement=labCourt.paving
// 铺装与行走落脚取同一断面。西面为齐平的水泥收边，南面只在车道降下去后露出台沿。
function westApron(){
 const {west,north,rise,descent}=labCourt
 const rows=[north-4,north,41,54,58,66.5,67.26,72.97,74]
 const point=(x,z)=>{
  const h=labApproach(x,z)
  const inset=z>58?Math.min(.055,(z-58)*.008):0
  return [x,h+(pavement-.017-inset)*h/rise+.017,z]
 }
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j]
  const row=z=>[...labWestSection(z),west,west+descent].map(x=>point(x,z))
  const p=row(a),q=row(b)
  for(let k=1;k<p.length;k++){
   if(k===3&&a<66.5)continue
   face([p[k-1],p[k],q[k],q[k-1]],'#bcbab3','concrete')
  }
 }
}
function labPlatform(){
 westApron()
 const {outline,rise}=labCourt,top=rise+pavement
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],length=Math.hypot(u-x,v-z)
  if(i===0)continue
  const edge=(bottom,y,tone)=>face([[x,bottom,z],[u,bottom,v],[u,y,v],[x,y,z]],tone,'stone',
   [[0,bottom],[length,bottom],[length,y],[0,y]])
  edge(-.015,top-.3,'#89867e')
  edge(top-.3,top-.045,'#b5b1a7')
  edge(top-.045,top,'#ddd9cf')
 }
}
// 一条没有车道线的窄路从主干道边线接到南侧横路。东侧两种铺砖随路收边。
function footpath(){
 const a=4.92,b=58.6
 const left=z=>[labWalkEdge(z),.092,z],right=z=>[labWalkEdge(z,1),.092,z]
 face([left(a),left(b),right(b),right(a)],'#797c7a','asphalt')
 lineMark([[labWalkEdge(a,.5),a],[labWalkEdge(b,.5),b]],labWalkWidth,'#fcfbef',2)
}
const eastRim=z=>[labWalkEdge(z,1),z]
// 签到处朝旗杆看，近处是灰色条砖，红白压花砖留在靠南的树列下。
const forecourt=[
 [[114.58,5.04],[114.58,12],[139.42,12],[139.42,12.31],[136.96,3.81],[126.01,2.36],[117.02,3.47]],
 [eastRim(12),eastRim(25),[139.42,25],[139.42,12]]
]
const southTiles=[
 [eastRim(25),eastRim(55.72),[127.15,55.39],[134.01,52.52],[139.42,38.54],[139.42,25]]
]
// 0269、0273：平台西端的褪色黄线和两排可见的白管框分开画。
// 不给空框加顶布或围挡，框脚参与碰撞，中间留出步行空间。
function courtFrames(){
 const floor=labCourt.rise+pavement
 W.part='第一实验楼 · 西侧场地'
 for(const z of [32.98,42.67]){
  const ink='#c6ac71'
  for(const x of [60.72,65.29,69.86,74.43])pad(x,z,.056,8.41,floor+.012,ink,'line')
  for(const v of [-4.2,-1.91,0,1.91,4.2])pad(67.575,z+v,13.76,.058,floor+.013,ink,'line')
 }
 const white='#e3e1da',span=2.89,top=floor+2.21
 for(const [x,z,n] of [[55.46,28.02,7],[55.64,32.78,6],[76.6,34.4,1],[92.25,44.83,2]]){
  for(let i=0;i<=n;i++){
   const u=x+i*span
   for(const v of [z,z+2.83]){
    box(u,(floor+top)/2,v,.047,top-floor,.047,white,'metal')
    block(u,v,.068,.068,top,floor-.1)
   }
   for(const y of [floor+.039,top])box(u,y,z+1.415,.041,.044,2.83,white,'metal')
  }
  for(const v of [z,z+2.83])for(const y of [floor+.042,top])
   box(x+span*n/2,y,v,span*n,.044,.041,white,'metal')
 }
}
// 雨棚东侧的白石小方台，东面两步登台。与主路三杆旗台分开建模。
function smallFlag(){
 W.part='第一实验楼 · 小升旗台'
 const [x,z]=labCourt.flag,base=labCourt.rise+pavement,r=1.56,top=base+.36
 const red='#9b5144',stone='#eee9db',steel='#979e9e'
 box(x,base+.15,z,2*r,.3,2*r,red,'stone')
 box(x,top-.035,z,2*r,.07,2*r,stone,'stone')
 stair(x,z,2*r,2*r,labCourt.rise+.36,labCourt.rise+.36)
 mark(x,z,2*r,2*r,'#a25b47',4)
 mark(x,z,2*r-.23,2*r-.23,'#f9efdd',4.1)
 for(const s of [-1,1]){
  box(x,top+.004,z+s*(r-.05),2*r,.014,.1,red,'stone')
  box(x+s*(r-.05),top+.004,z,.1,.014,2*r-.2,red,'stone')
  for(const k of [-1,1]){
   const u=x+k*1.46,v=z+s*1.46
   cyl(u,top+.256,v,.033,.512,red,'metal')
   cyl(u,top+.526,v,.045,.036,steel,'metal')
   block(u,v,.083,.083,top+.55)
  }
  block(x,z+s*(r-.05),2*r,.1,top)
 }
 for(const t of [-.49,.49]){
  for(const s of [-1,1])cyl(x+t,top+.227,z+s*1.46,.021,.454,red,'metal')
  cyl(x-1.46,top+.227,z+t,.021,.454,red,'metal')
 }
 block(x-r+.05,z,.1,2*r,top)
 for(let j=0;j<2;j++){
  const u=x+r+.17+.34*j,h=(2-j)*.12
  box(u,base+h/2,z,.34,h,3.12,stone,'stone')
  box(u+.164,base+h-.026,z,.016,.046,3.12,'#b3a598','stone')
  stair(u,z,.34,3.12,labCourt.rise+h,labCourt.rise+h)
 }
 cyl(x,top+.06,z,.145,.12,steel,'metal')
 cyl(x,top+3.73,z,.062,7.46,'#c3caca','metal',.034,12)
 cyl(x,top+7.49,z,.05,.08,'#bb9b5b','metal')
 block(x,z,.21,.21,top+7.5)
}
export function labAprons(){
 W.part='第一实验楼南侧 · 灰白条砖'
 labPlatform()
 courtFrames()
 smallFlag()
 footpath()
 for(const [sections,key,paint,y]of [
  [[labCourt.outline],'labStone','#d2cfc9',pavement+labCourt.rise],
  [forecourt,'labStone','#d2cfc9',pavement],
  [southTiles,'ringTile','#d39b83',pavement]
 ]){
  if(key==='ringTile')W.part='升旗台旁 · 红白压花方砖'
  for(const polygon of sections){
   face(polygon.map(([x,z])=>[x,y,z]),'#ffffff',key,
    polygon.map(([x,z])=>[x-82.19,25.91-z]))
   polyMark(polygon,paint,1.4)
  }
 }
}
// 从场地树木清单生成树池，树干如有调整，树池也跟随移动。
export function labTreeWells(){
 W.part='实验楼与升旗台 · 方树池'
 for(const [x,z]of W.trees){
  const dy=ground(x,z,'old')
  if(!inside(labCourt.outline,x,z)&&![...forecourt,...southTiles].some(p=>inside(p,x,z)))continue
  if(x===120&&z===20){
   // 签到处另一侧的圆池与旗台旁大榕树的方坛分开。
   cyl(x,.256,z,2.98,.31,'#b7aea1','stone',2.98,36)
   cyl(x,.41,z,2.78,.044,'#85994f','grass',2.78,36)
   mark(x,z,5.96,5.96,'#839953',4,2.98)
   for(let j=-2;j<=2;j++)block(x,z+j*1.1,2*Math.sqrt(2.94**2-(j*1.1)**2),1.11,.414)
   continue
  }
  const w=x>135?2.18:1.86
  pad(x,z,w,w,dy+.134,'#84694d','stone')
  for(let s of [-1,1]){
   box(x+s*w/2,dy+.143,z,.112,.11,w+.103,'#c0b7aa','stone')
   box(x,dy+.143,z+s*w/2,w-.113,.11,.107,'#c0b7aa','stone')
  }
  shadow(x,z,w*1.26,w*1.237,.54,dy+.143)
 }
}
