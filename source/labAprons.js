import {W,block,cyl,mark,face,polyMark,lineMark,box,pad,shadow} from './world.js'
import {inside,ground} from './data.js'
import {labCourt,labWalkEdge,labWalkWidth} from './dimensions.js'

// 从西山墙到东侧树池整片铺砖，台基伸至楼下，接缝沿支路路缘收口。
const pavement=.118
function labPlatform(){
 const {outline,rise}=labCourt,top=rise+pavement
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],length=Math.hypot(u-x,v-z)
  const edge=(bottom,y,tone)=>face([[x,bottom,z],[u,bottom,v],[u,y,v],[x,y,z]],tone,'stone',
   [[0,bottom],[length,bottom],[length,y],[0,y]])
  edge(-.015,top-.3,'#89867e')
  edge(top-.3,top-.045,'#b5b1a7')
  edge(top-.045,top,'#ddd9cf')
 }
}
// 一条没有车道线的窄路从主干道边线接到南侧横路。东侧两种铺砖随路收边。
function footpath(){
 const a=4.92,b=46.2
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
 [eastRim(25),eastRim(43),[118.14,43.66],[139.42,37.12],[139.42,25]]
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
 for(const [x,z,n] of [[55.46,28.02,7],[55.64,32.78,6]]){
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
export function labAprons(){
 W.part='第一实验楼南侧 · 灰白条砖'
 labPlatform()
 courtFrames()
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
  if(dy<=0&&![...forecourt,...southTiles].some(p=>inside(p,x,z)))continue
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
