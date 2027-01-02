import {squareBed} from './treeBeds.js'
import {use,W,random as R,choose,loc,pos,at,mark,polyMark,lineMark,block,curb,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,wall,zone,floorplan,stair} from './world.js'
import {TAU,PI,D,clamp,mix,rng,inside,trackSite,trackWest,trackRoad,flagCourt,flagTrees,ground,oldWalls,eastReturn,oldCourt,courtRowX,diningRoad} from './data.js'
import {tree,hedge,bench,flowerbed,lamp,flag,street} from './landscape.js'
import {cycleYard,sideShelters} from './cycleShelters.js'
import {eastGarden,shadeCourt,libraryGarden,sidelines,labGarden,trackCorner,avenueDetails,canopyGroups} from './oldGarden.js'
import {labI,labII,comprehensive,dorm} from './heritage.js'
import {labAprons,labTreeWells} from './labAprons.js'
import {canteen} from './canteen.js'
import {campusWall} from './eastFrontage.js'
import {annexes} from './oldAnnexes.js'
import {riverWalls} from './riverWalls.js'
import {oldHalls,schoolAxis,diningFront,dormStreet,gateHouse,dimensions,labCourt} from './dimensions.js'
import {schoolBlocks} from './school.js'
import {libraryLandings} from './school.js'
import {library,iron} from './architecture.js'
import {gateStreet} from './gateDetails.js'
import {letterboxes} from './community/letterboxes.js'
import {eastGate} from './eastEntrance.js'
import {southGate} from './southEntrance.js'
import {stadium,basketball,oldCourts} from './sports.js'
const gray='#a7a699',pave='#e1d5c4'
// 东门全景与卫星图交叉定位。以金球池心为基准，三角区内的斜纹裁到两条边。
function trafficIsland(points,slope,spacing){
 const outline=[...points,points[0]],paint='#f5f1df'
 strip(outline,.18,.143,paint,'line')
 const offsets=points.map(([x,z])=>z-slope*x)
 const step=spacing*Math.hypot(1,slope)
 for(let h=Math.min(...offsets)+step*.6;h<Math.max(...offsets);h+=step){
  const line=[]
  points.forEach(([x,z],i)=>{
   const [u,v]=outline[i+1],a=offsets[i],b=offsets[(i+1)%3]
   if((h>=a)===(h>=b))return
   const t=(h-a)/(b-a)
   line.push([mix(x,u,t),mix(z,v,t)])
  })
  strip(line,.157,.141,paint,'line')
 }
}
// 弯道各断面在角平分线上对接，路面和两条石边与行走地形共用采样高度。
function gradedRoad(points,width,h,color='#797c7a',material='asphalt'){
 const half=width/2,offsets=[-half-.28,-half,-half/2,0,half/2,half,half+.28]
 const normals=points.slice(1).map(([x,z],i)=>{
  const dx=x-points[i][0],dz=z-points[i][1],l=Math.hypot(dx,dz)
  return [-dz/l,dx/l]
 })
 const cuts=points.map(([x,z],i)=>{
  const a=normals[i-1]||normals[i],b=normals[i]||a
  const k=1+a[0]*b[0]+a[1]*b[1]
  return offsets.map(d=>[x+d*(a[0]+b[0])/k,z+d*(a[1]+b[1])/k])
 })
 let prev
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i],n=Math.ceil(Math.hypot(x-points[i-1][0],z-points[i-1][1])/.7)
  for(let j=i===1?0:1;j<=n;j++){
   const cur=cuts[i].map(([x,z],k)=>{
    const [a,b]=cuts[i-1][k],u=mix(a,x,j/n),v=mix(b,z,j/n)
    return [u,ground(u,v,'old')+h,v]
   })
   if(prev)for(let k=1;k<cur.length;k++){
    const rim=k===1||k===cur.length-1
    face([prev[k-1],prev[k],cur[k],cur[k-1]],rim?'#d4cfc2':color,rim?'stone':material)
   }
   prev=cur
  }
 }
 lineMark(points,width,material==='paving'?'#dfddbd':'#fcfbef',2)
}
import {observationPlot} from './stationSites.js'
export function oldSite(){
 // 东门与主路。北侧一列教学楼和南侧实验区之间留出完整步行道。
 pad(137,-6,142,28,.049,pave,'paving',7)
 pad(139,-10,37,53,.068,'#c6c1b6','paving',9)
 pad(166,-9,66,28,.073,'#888681','asphalt',4)
 gateStreet()
 pad(192,-8,18,20,.082,'#8d867a','paving')
 strip([[201,-42],[199,-48],[191,-49]],10,.075,'#858479','asphalt')
 pad(4,0,312,24,.044,'#ddd7c8','paving',2)
 pad(-43,39,23,96,.063,'#e2dece','paving')
 pad(35,34,46,70,.058,'#d7d4c3','paving')
 pad(-105,27.5,75,59,.04,'#d7daca','paving')
 pad(-46.49,-48,77.96,37,.046,'#dfdacb','paving')
 pad(-34.84,-97,100.028,17,.041,pave,'paving')
 pad(33,-53,125,38,.045,pave,'paving')
 pad(167,-31,48,27,.048,pave,'stone')
 // 第二实验楼全景与卫星图均可见弧形路缘。南端转向东，避开城墙碑座。
 const labBend=arc(-71.6,54,7.4,PI,PI/2,12)
 // 只向球场一侧拓宽原校道。西沿随树列走，升旗台旁留出台阶，南北接回原路。
 street([[-79,-118],...labBend],6.18,.074)
 const verge=[[-82.09,-118],...[-114,-70,-68,-62,-60,oldCourt.south].map(z=>[courtRowX(z)+(z>=-68&&z<=-62?2.46:1.61),z])]
 for(let i=1;i<verge.length;i++){
  const [a,b]=verge[i-1],[x,z]=verge[i]
  face([[a,.074,b],[-82.09,.074,b],[-82.09,.074,z],[x,.074,z]],'#797c7a','asphalt')
  face([[a-.25,.078,b],[a,.078,b],[x,.078,z],[x-.25,.078,z]],'#d4cfc2','stone')
 }
 polyMark([...verge,[-82.09,oldCourt.south]],'#fcfbef',2)
 // 光华楼后沿四级台阶整段铺柏油，东端绕过山墙接至横道，台阶边保留最后一棵树。
 const g=dimensions.guang,rear=g.z-g.depth/2,end=g.x+g.width/2
 for(const [left,north,south] of [[oldCourt.west,oldCourt.south,rear],[end,rear,-12]]){
  const x=(left-82.09)/2,z=(north+south)/2,width=-82.09-left
  pad(x,z,width,south-north,.074,'#797c7a','asphalt')
  mark(x,z,width,south-north,'#fcfbef',2)
 }

 // 白线从楼前空地掠过碑脚，转弯外侧较宽，内侧不动。
 const outer=arc(-77.58,55.03,9.09,PI,PI/2,20)
 face([[-79,.1,53.02],[-76.5,.1,64.12],
  ...outer.slice().reverse().map(([x,z])=>[x,.1,z]),[-86.67,.1,53.02],[-82.09,.1,50.44]],'#797c7a','asphalt')
 strip([[-82.09,50.44],[-86.67,53.02],...outer,[-71.6,64.12]],.114,.114,'#f6f3e8','line')
 strip([[-79,45],...labBend],.117,.112,'#e1c373','line')
 // 0824、0854。南北路的白线以内是行车道，外侧一直铺到两旁树池。
 street([[-4,-8],[-4,-57.2]],6.44,.077)
 pad(-6.7,-12.9,16.45,16.2,.084,'#797c7a','asphalt')
 pad(-4,21.7,11,53.4,.088,'#797c7a','asphalt')
 lineMark([[-4,49],[-4,-8]],11,'#fcfbef',2)
 // 南门雨篷下是进出平台，横路位于雨篷与车棚之间。
 pad(24.5,-60.864,45.7,2.938,.108,'#c1bdb5','concrete')
 street(diningRoad.slice(0,2),5.74,.121,true)
 street(diningRoad.slice(1),5.74,.121,true,true)
 strip([[-4,-54.586],[11,-53.976]],.1,.134,'#faf6e2','line')
 street([[-71.6,61.4],[-38,61.4],[-34,51],[41,51]],5.42,.082,true)
 const bend=[[41,51],[48.5,63.5],[52.5,70.43],[58.8,69.57],[87.49,63.28]]
 street(bend,5.42,.082,true)
 street([[87.49,63.28],[116.9,58.33],[127.8,58.1],[136.1,54.8],[142,39]],5.42,.082,true)
 street([[138.75,.4],[142,12],[142,39]],5.08,.083)
 // 楼后只留一条推车小路，沿两栋教学楼的后墙错开。
 const rearPath=[[-4,-21.53],[78.8,-21.53],[81,-20.28],[112.8,-20.28],[125,-20.28]]
 strip(rearPath,2.04,.118,'#b4b3ad','concrete')
 lineMark(rearPath,2.04,'#e2ddd2',2)
 // 怀朴大道的白线在图书馆路口两边收住，不横穿斑马线。
 street([[-151,0],[117,0]],10,.095)
 for(const s of [-1,1])for(const [a,b] of [[-151,-17],[9,117]])
  strip([[a,s*4.744],[b,s*4.744]],.1,.11,'#faf6e2','line')
 // 怀朴大道。十字路口的横道之间留出转弯空间，黄线在横道前收住。
 // 两个路口按各自中心量距。卫星图上横道长约 6 m，中间留出转弯区。
 const crossings=[-87,-71,-12,4]
 for(let x=-148;x<116;x+=4){
  if(Math.abs(x+79)>12&&Math.abs(x+4)>19)pad(x,0,1.88,.153,.116,'#f4cc64','line')
 }
 for(const x of crossings){
  for(let i=-5;i<=5;i++)pad(x,i*.866,5.86,.437,.125,'#f4f1e8','line')
 }
 for(const s of [-1,1]){
  for(let i=-3;i<=3;i++)pad(-79+i*.873,s*8.23,.446,5.87,.125,'#f4f1e8','line')
  pad(-79,s*11.94,5.98,.146,.116,'#f4f1e8','line')
  for(let i=-5;i<=5;i++)pad(-4+i*.943,s*8.23,.451,5.87,.125,'#f4f1e8','line')
  // 每个来向只画本车道的停止线，黄色实线在远离横道后变成虚线。
  const x=-4+s*13
  strip([[x,0],[x,-4.74*s]],.314,.12,'#f4f1e8','line')
  strip([[x,0],[x+5.2*s,0]],.135,.126,'#e5c272','line')
  strip([[-4,s*12.6],[-4+3*s,s*12.6]],.315,.123,'#f4f1e8','line')
  strip([[-4,s*12.6],[-4,s*18.8]],.125,.129,'#e5c272','line')
  strip([[-4+s*3,-54.1],[-4+s*3,-12.6]],.109,.136,'#f6f2e8','line')
 }
 strip([[-7,12.6],[-7,48.42]],.109,.127,'#f6f2e8','line')
 for(let z=21.6;z<40;z+=6)pad(-4,z,.127,2.53,.135,'#e6c16f','line')
 strip([[-4,41.2],[-4,48.42]],.125,.129,'#e5c272','line')
 street([[117,0],[126,-1.1],[141,.8],[155,-1.5],[164,-9],[191,-9]],6.8,.094)
 for(let x of [171,177,183])pad(x,-9,3.6,.148,.128,'#f5cb6a','line')
 {
   const x=165
   pad(x,-9.68,3.37,.133,.148,'#f1efe4','line')
   face([[x-2.41,.148,-9.68],[x-1.239,.148,-10.441],[x-1.239,.148,-8.901]],'#f1efe4','paint')
 }
 trafficIsland([[151,-12.6],[151,-6.9],[158.8,-9.5]],.87,.89)
 trafficIsland([[131.8,-27.9],[131.8,-19.2],[142.8,-22.7]],.59,.96)
 trafficIsland([[135.3,.3],[143.3,.5],[141,5.65]],1.73,.96)
 street([[118,-1],[124,-15],[134,-20.7],[148,-20.3],[164,-9]],6.34,.09)
 for(let z of [-9,38,68])pad(schoolAxis,z,7.6,16,.119,pave,'paving')
 lineMark([[schoolAxis,dimensions.li.z-dimensions.li.depth/2],[schoolAxis,87]],6,'#fefff2',2.25)
 lineMark([[145,-10],[193,-9]],12,'#fff9ee',2.11)
 // 田径场与河湾。
 stadium(trackSite.x,trackSite.z,trackSite.angle,false)
 W.part='篮球场'
 // 俯视影像中，西侧场地长边横向，东排顺着通往田径场的方向。
 oldCourts()
 at(0,0,0,()=>zone('court',-119.1,-81,53.1,93.5,.36),-oldCourt.drop)
 trackCorner()
 W.part='道路与绿化'
 gradedRoad(trackRoad,5.36,.083)
 riverWalls()
 campusWall(oldWalls.bend,'track')
 pad(55,-74,16,29,.064,'#d4cdb9','paving')
 const {z:cross,width:roadWidth}=dormStreet
 street([[-78.5,cross],[-16,cross],[-4,-57.2]],roadWidth,.121,true)
 // 院墙前横路贴墙延伸，院口白条位于门内。东西向黄线止于纵向柏油路。
 const edge=cross-roadWidth/2
 pad(-37,(edge+diningFront)/2,78,edge-diningFront,.115,'#797c7a','asphalt')
 // 0809 门前白线沿蓝顶屋墙脚转出，绕过楼梯下的卷帘门。
 const turn=[[-12.55,-61.74],[-7.32,-61.74],[-5.82,-61.54],[1.47,-59.94],[4.29,-59.57],[10.98,-59.18]]
 face([[2,-62.1],[10.98,-59.18],[10.98,-58.94],[-4,-59.4],[-4,-62.1]].map(([x,z])=>[x,.124,z]),'#797c7a','asphalt')
 strip(turn,.109,.143,'#f6f3e8','line')
 const east=oldHalls.dining.x-oldHalls.dining.width/2
 const north=oldHalls.dormN.z+oldHalls.dormN.depth/2
 pad((east-30)/2,(north+diningFront)/2,east+30,diningFront-north,.104,'#797c7a','asphalt')
 const entry=(gateHouse.west-20.29)/2
 for(let j=0;j<6;j++)pad(entry,diningFront-.76-j*.862,5.61,.384,.128,'#f5f2e6','line')
 // 0235 东侧树池直接临南北校道，车棚前只有一条车道。
 for(let z=-51.65;z< -20;z+=6)pad(-4,z,.126,2.46,.136,'#f3dec0','line')
 // 门与两排教学建筑。
 eastGate();southGate();letterboxes('old');sculpture()
 schoolBlocks();cycleYard()
 labI();labII();comprehensive()
 // 将馆内和宿舍院景观的随机序列分开，改室内时保留原有树形、枝叶和窗色。
 W.rand=rng(1773725780)
 library()
 libraryLandings(W.buildings.find(b=>b.id==='library'))
 W.rand=rng(-943024400)
 // 北侧宿舍错开布置，食堂临河。
 W.part='学生宿舍'
 for(const name of ['dormK','dormL','dormN','dormM'])dorm(oldHalls[name],name)
 canteen()
 // 窗框及后厨设备增减不改变院内树形和花坛。
 W.rand=rng(8093566)
 pad(-12.52,-68.52,35,40,.058,'#ceccc3','paving')
 W.part='附属用房'
 annexes()
 shadeCourt();libraryGarden();sidelines();sideShelters();eastGarden()
 W.part='道路与绿化'
 for(let [x,z,scale] of [[8.6,9,1.9],[15,12,1.4]]){
  ell(x,scale*.53,z,scale*.69,scale*.76,scale*.438,'#a99a80','stone','rock2')
  block(x,z,scale*1.17,scale*.76,1.88)
 }
 for(let x of [-68,-53])hedge(x,55,2.3,6.3,.67)
 for(let x of [-133,-96,-58,4.32,42,69,94,117,158]){
   lamp(x,6.44,4.57,1)
   if(x<113&&x!==-58)bench(x+6,7.46,PI)
 }
 for(const z of [-55.24,-75.76,-99.28,-122.8])lamp(z< -118?-83.34:courtRowX(z)+.86,z,6)
 for(const [x,z] of [[-67,-36],[-16,-36],[.25,-31.5],[8.32,-30.9],[110.99,-30.5],[162,-29]])lamp(x,z,4.84,0)
 for(let z of [55,67,81])for(let i of [-1,1])lamp(schoolAxis+i*(z===81?11.4:5.226),z,4.37,1)
 flowerbed(50,16.6,7,1.38)
 // 东北角花坛收回楼后绿地，留出树池与旗台之间整条支路。
 const bedX=oldHalls.lab1e.x+oldHalls.lab1e.width/2,bedZ=oldHalls.lab1e.z-oldHalls.lab1e.depth/2-1.04
 flowerbed(bedX,bedZ,7,1.38)
 block(bedX,bedZ,7,1.38,.465)
 mark(bedX,bedZ,7,1.38,'#75943b',3)
 labAprons()
 // 单独保留沿道树列的随机种子，地面铺装不影响树形。
 W.rand=rng(-650620845)
 // 从金球往第一实验楼看，升旗台在主路对面的方砖地上。
 W.part='升旗台'
 const {x:fx,z:fz,angle,spacing,width,depth}=flagCourt
 at(fx,fz,angle,()=>{
  zone('flags',0,0,width,depth,15.55)
  pad(0,.62,width+2.45,depth+2,.14,'#cfc7b9','paving')
  for(let j=0;j<3;j++)box(0,.18+j*.148,0,width-j*.34,.149,depth-j*.44,j===2?'#dbcebc':'#974841','stone')
  block(0,0,width-.05,depth-.05,.56)
  for(const i of [-1,0,1])flag(i*spacing,0,i===0?15.54:13.93,i===0?'national':'school',.544,.87,i<0)
  // 从签到处看，灰色石座在后缘突出，左右是较矮的条石花坛。
  box(0,.418,1.666,width-.56,.611,.524,'#756965','stone')
  block(0,1.666,width-.56,.524,.725)
  for(const s of [-1,1]){
   const u=s*(width/2+1.54)
   box(u,.375,.548,3.08,.504,1.846,'#a59c80','block')
   box(u,.643,.548,3.13,.061,1.906,'#c3bba9','stone')
   pad(u,.548,2.91,1.65,.686,'#697c37','grass')
   for(let k=-2;k<=2;k++)ell(u+k*.54,.797,.61,.437,.303,.552,'#57713a','hedge','bush')
   block(u,.548,3.08,1.846,.82)
   mark(u,.548,3.08,1.846,'#91a463',4)
  }
  mark(0,0,width,depth,'#be644c',5)
 })
 W.part='道路与绿化'
 for(let k=0;k<4;k++)bench(-62+k*14,-33,PI)
 const split=oldWalls.west.length-trackWest.length
 // 门楼两翼斜墙接临街砖墙，西侧过车棚后改接实验楼外的灰墙。
 campusWall(oldWalls.west.slice(0,3))
 campusWall(oldWalls.west.slice(2,split+1),'plaster')
 campusWall(trackWest,'track')
 // 车棚背后是连续的墙。往东过蓝色棚头后，广场树带与街道间换成浅色压顶墙。
 const southern=oldWalls.south.slice(eastReturn.length-1)
 const shelterEnd=southern.findIndex(([x])=>x===58.8)
 campusWall(southern.slice(0,shelterEnd+1),'plaster')
 campusWall(southern.slice(shelterEnd))
 labGarden()
 avenueDetails()
 canopyGroups()
 labTreeWells()
 // 城上路东门的香樟。枝叶越过墙头，给沿街树灯提供着落。
 W.part='东门行道树'
 const saved=W.rand;W.rand=rng(1923)
 for(let [x,z,h] of [[192.53,-21.71,11.8],[187.35,-24.92,10.8],[187.9,-29.91,11.41]]){
   tree(x,z,h,'camphor')
 }
 W.part='升旗台 · 榕树与方花坛'
 W.rand=rng(2712)
 for(const [i,[x,z]] of flagTrees.entries()){
  tree(x,z,i?14.4:10.2,i?'banyan':'camphor')
  const side=i?3.78:2.52
  const top=labCourt.paving+.37
  squareBed(x,z,side,side,labCourt.paving,top,{soil:'#738745',mat:'grass',rim:'#d1cabd',width:.164})
  block(x,z,side,side,top)
  mark(x,z,side,side,'#849456',4)
  if(i)for(const s of [-1,1]){
   beam([x+s*.751,.411,z+.24],[x+s*.25,3.62,z],.176,'#6d5040','bark',8,.094)
   for(const v of [-1,1])beam([x+s*1.173,.418,z+v*.856],[x+s*.461,1.52,z+v*.142],.123,'#6d5040','bark',7,.081)
  }
 }
 W.rand=saved
 observationPlot('old');W.seal()
}
function sculpture(){
 at(140,-10,PI/2,()=>{
  W.part='金球雕塑'
  zone('sculpt',0,0,15,15,9)
  shadow(0,0,21,21,.93,.109)
  // 0775 长焦、0935 俯拍：环池外白线、浅蓝池底和深灰八边形叠台。
  const rim=arc(0,0,7.59,0,TAU,84)
  strip(rim,.114,.157,'#eeeae2','line',false)
  for(let [y,r,h,c,m] of [[.27,7.25,.439,'#bb8b66','brick'],[.51,7.29,.154,'#dfb395','stone'],[.58,6.64,.096,'#81b9c6','water']])cyl(0,y,0,r,h,c,m,r,68)
  for(let i=0;i<7;i++)cyl(0,.714+i*.134,0,4.54-i*.349,.139,i===6?'#c87364':i%2?'#42484b':'#56595b','stone',4.498-i*.349,8)
  // 池沿是连续的低绿篱，球体下方留出能看见的池面。
  for(let i=0;i<119;i++){
   let a=i*TAU/119
   const h=R(.33,.392),color=choose(['#789837','#94a839','#648239'])
   ell(Math.sin(a)*7.018,.758,Math.cos(a)*7.018,.406,h*.84,.319,color,'hedge','bush',a)
   ell(Math.sin(a)*6.743,.799,Math.cos(a)*6.743,.418,h*.87,.31,i%3?'#7a8b40':'#8d8542','hedge','bush',a)
   if(i%3===0)ell(Math.sin(a)*6.491,.778,Math.cos(a)*6.491,.61,h*.78,.222,'#677c3d','hedge','bush',a)
  }
  const stops=[[1.527,0,0,.636,.15],[2.5,-.14,.06,.93,.02],[3.39,-1.239,.48,2.278,-.23],[4.09,-1.42,.636,2.368,-.57],[4.671,.93,1.19,1.268,-.54],[5.41,1.62,.41,.78,-.51],[5.91,.86,-.636,.829,-.73],[6.4,-.99,-.49,.71,-.71],[7.31,-.795,.12,.537,-.53],[8.72,.69,.18,.251,-.38],[10.416,3.479,.53,.016,0]]
  let rows=[]
  for(let i=0;i<stops.length-1;i++)for(let s=0;s<9;s++){
   let t=s/9
   let [y,x,z,w,a]=stops[i].map((b,k)=>{
    let a=stops[Math.max(0,i-1)][k],c=stops[i+1][k],d=stops[Math.min(i+2,stops.length-1)][k]
    return b+.5*((c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*(b-c)+d-a)*t*t*t)
   })
   rows.push(Array.from({length:8},(_,i)=>{
    let v=i/7*2-1
    return [x+Math.cos(a)*v*w,y+v*.174*w,z+Math.sin(a)*v*w+(1-v*v)*.65*w]
   }))
  }
  for(let i=1;i<rows.length;i++){
   for(let j=1;j<8;j++)face([rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]],j<=2?'#a6b4b9':'#e2e8e5','metal')
   for(let k of [0,7])beam(rows[i-1][k],rows[i][k],.052,'#cdd3d2','metal',5)
  }
  ell(.07,5.638,.026,1.245,1.245,1.245,'#eec155','brass','globe')
  for(let i=0;i<32;i++){
    let a=TAU*i/32
    cyl(Math.cos(a)*5.88,.705,Math.sin(a)*5.88,.052,.232,iron,'metal',.044,7)
  }
  curb(0,0,7.45,.91)
  mark(0,0,14.53,14.53,'#50a7aa',4,7.24)
 })
}
