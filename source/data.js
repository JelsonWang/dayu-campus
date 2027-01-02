import {roadSection,academyBank,westFoot,wallFoot} from './academyRoad.js'
import {hillScale,schoolAxis,courtFront,labCourt,diningEastZ} from './dimensions.js'
export const PI=Math.PI, TAU=2*PI, D=PI/180, clamp=(a,x,y)=>Math.max(x,Math.min(y,a)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
// 东大门局部坐标。青瓦纪念墙、碰撞和校庆树灯共用一个位置。
export const eastTablet={x:26.377,z:1.972,width:22.71}
export function rng(n){return ()=>{ n=(n+0x6D2B79F5)|0; let t=Math.imul(n^n>>>15,1|n);t=(t+Math.imul(t^t>>>7,61|t))^t;return ((t^t>>>14)>>>0)/4294967296 }}
export const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function inside(p,x,z) {let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok
}return ok}
// 以校友圈注的校墙为界。沿街两座门分别留出门洞，门外取景带只参与步行检测。
// 城上路航拍可见折墙尽端和蓝铁皮长棚之间的出入口。校界线连续，墙体、地图和碰撞在门口断开。
export const parkingGate={x:190.19,z:27.05,span:6.02}
const {x:px,z:pz,span:pw}=parkingGate
export const eastReturn=[[190.29,6.24],[193.52,13.25],[px,pz-pw/2],[px,pz+pw/2],[190.15,44.86],[187.97,47.05]]
// 按北弯球门、河堤和桥头路口配准卫星底图。住宅背面的校墙和门前水泥地平行。
export const bendStreet={x:-116.94,z:-276.78,angle:.662,unit:12.87,depth:12.5,apron:4.85,width:12.1}
export function bendPoint(u,v=0){
 const {x,z,angle}=bendStreet,c=Math.cos(angle),s=Math.sin(angle)
 return [x+u*c+v*s,z-u*s+v*c]
}
// 0866、0869 舞台背后的巷道随校墙转折。末端绕过蓝顶房，接到北侧住宅排头。
export const trackWest=[[-137.07,-146.45],[-133.1,-156.7],[-131.8,-170.8],[-131.4,-184],[-132.4,-192.1],[-140.3,-210.4],[-150.7,-231.1],[-154.9,-238.8],bendPoint(-52)]
// 0191、0921：斜墙从门楼正面张向两侧街口，沿街墙直接接在外端。
export const southPortal={z:86,jamb:9.16,spread:13.74,run:6.78}
const {z:gateZ,jamb,spread,run}=southPortal
export const oldWalls={
 river:[[-66.84,-307.43],[-45.18,-262.97],[-12.14,-196.85],[27.93,-129.37],[40.54,-111.81]],
 bank:[[40.54,-111.81],[51.91,-97.61],[71.96,-83.78],[85.08,-75.38],[94.34,-71.49],[108.24,-66.95],[109.2,-61.45],[112.3,-59.4],[128.7,-54.48],[133.92,-49.57],[155.68,-46.39],[170.23,-42.77],[191,-39.91],[191,-20]],
 south:[...eastReturn,[179.74,47.19],[157.37,49.78],[150.64,54.84],[132.23,61.61],[116.9,61.85],[87.49,66.8],[58.8,73.09],[33.19,76.58],[17.44,81.91],[4.88,84.1],[schoolAxis+spread,gateZ+run]],
 west:[[schoolAxis-spread,gateZ+run],[-62.82,90.76],[-70.13,88.41],[-94.82,85.1],[-117.36,78.34],[-132.87,58.06],[-139.26,40.88],[-151.22,26.13],[-151.7,21.52],[-161.6,11.1],[-162.32,6.05],[-177.45,-9.29],[-179.6,-13.28],[-178.44,-23.36],[-171.41,-48.05],[-158.34,-92.9],[-155.34,-120.29],[-145.5,-134.47],...trackWest],
 bend:[trackWest.at(-1),bendPoint(51.6),[-66.84,-307.43]]
}
// 橙线按金球和道路交叉口配准。东段绕开树下景石，再接东门环路。
export const diningRoad=[[-4,-57.2],[11,-56.59],[17.75,-56.28],[28,-56.58],[46,-56.42],[58,-56.48],[70,-56.91],[78,-56.8],[88,-54.1],[101,-49.7],[113,-44.91],[120,-42.55],[125,-39.65],[129,-35.8],[134.5,-30.7],[142,-26.92],[149,-22.96],[157,-17.8],[164,-9]]
// 0766、0767、0773。东门北墙在棚头外折向碑墙，古城墙仍止于河堤转角。
export const gateNorth=[oldWalls.bank.at(-2),[191,-26.12],[190.56,-23.45],[187.47,-20.49]]
export const oldEdge=[...oldWalls.river,...oldWalls.bank.slice(1,-2),...gateNorth,[191.85,-20.49],[191.85,-14.55],...oldWalls.south,[schoolAxis+jamb,gateZ],[schoolAxis-jamb,gateZ],...oldWalls.west,...oldWalls.bend.slice(1,-1)]
// 河堤在校墙外。游览范围沿墙顶至下坡口，再接东门外的城上路。
export const oldWalkEdge=[[-81,-337],[-74.7,-341],[-60.1,-310],[-38.5,-265.9],[-5.55,-200.4],[34.6,-133.1],[46.2,-116.4],[57.3,-102.5],[76.4,-89.9],[90,-81.1],[119,-72.1],[139,-61.7],[156,-56.5],[184,-50.9],[195,-49.6],[210.24,-48.9],[210.24,-21],[216,-21],[216,2],[210.24,2],[210.24,43],[195,44.86],
 ...oldWalls.south.slice(eastReturn.length-2),[schoolAxis+spread,97.83],[-34.42,97.83],[-34.42,101],[-50.54,101],[-50.54,97.83],[schoolAxis-spread,97.83],...oldWalls.west,...oldWalls.bend.slice(1,-1)]
// 看台北端，长边顺着跑道弯道。尺寸与坡长按卫星图估算。
export const pingSite={x:-249,z:-129.4,a:1.22,w:20,d:18,ramp:2.6,h:1}
export function pingHeight(x,z,base){
 const {x:cx,z:cz,a,w,d,ramp,h}=pingSite,c=Math.cos(a),s=Math.sin(a)
 const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c
 return Math.max(base,h*(1-Math.max(0,Math.abs(u)-w/2,Math.abs(v)-d/2)/ramp))
}
export const newEdge=[[-271,38],[-269,-94],[-275,-117],[-271,-142],[-250,-169],[-241,-230],[-228,-286],[-207,-320],[-192,-372],[-151,-389],[-184,-527],[-167,-557],[-95,-569],[-12,-562],[38,-470],[75,-407],[119,-331],[179,-219],[201,-160],[172,-144],[171,-96],[168,55],[-265,55]]
// 校园局部坐标，以米为近似单位。正 x 轴沿主干道或校前大道，正 z 轴指向校园图的下方。
// 由旋转后的卫星影像弯道和直段拟合，保留搬迁前视频中的场内草地。
export const trackSite={x:-77.9,z:-216.7,angle:26.1*D,r:29.6,L:59.1}
// 田径场局部坐标，z 正向是靠城墙的南弯。球门、点球点和碰撞共用。
export const oldGoal={z:32,half:3.1,bar:2.48,brace:1.56,post:.055,spot:32-11}
// 条纹草坪南北各留 2.4 米给球网。球门、白点、寻路落点与踢球共用田径场坐标。
export const newTrack={x:-191.2,z:-62,angle:0,r:36.5,L:84.39,width:66,length:104}
const goalLine=newTrack.length/2-2.4
export const newGoal={z:goalLine,half:3.66,bar:2.59,brace:1.97,post:.0675,spot:goalLine-11}
// 校友在卫星图上标出的运动区。篮球场东缘四级，烽火台西侧弯道与场地高差同为一米。
export const oldCourt={west:-148,east:-86.55,corner:-93.35,north:-126.5,south:-32.4,run:1.932,drop:1,steps:4}
// 0790、0794、0796。西边只有树下两处踏步，其余仍是原来的护坡。
export const courtWash={x:-156.1,z:-48.348,width:27.62,depth:5.28,offset:10.92,landing:5.18}
export const washFlights=[-1,1].map(s=>courtWash.z+s*courtWash.offset)
export function courtEast(z){
 const {north,south,east,corner}=oldCourt
 return mix(east,corner,clamp((z-north)/(south-north),0,1))
}
export const trackRoad=[[-79,-118],[-79.8,-126.6],[-82.45,-130.27],[-85.4,-130.5],[-90.85,-132.26],[-93.15,-134.35],[-93.78,-138.98],[-93.8,-146],[-92.4,-156],[-89.5,-163]]
const ramp=trackRoad.slice(2,7)
const trackCos=Math.cos(trackSite.angle),trackSin=Math.sin(trackSite.angle)
// 取弯道中心线最近的投影，按累计行程降坡，外侧渐接草坡，坡底接乒乓区。
const legs=ramp.slice(1).map(([x,z],i)=>{
 const [a,b]=ramp[i],dx=x-a,dz=z-b
 return {a,b,dx,dz,length:Math.hypot(dx,dz)}
})
const rampLength=legs.reduce((n,s)=>n+s.length,0)
function rampDepth(x,z,depth){
 let best=36,travel=0,along=0
 for(const {a,b,dx,dz,length} of legs){
  const u=x-a,v=z-b,t=clamp((u*dx+v*dz)/(length*length),0,1)
  const dist=(u-dx*t)**2+(v-dz*t)**2
  if(dist<best){best=dist;along=travel+t*length}
  travel+=length
 }
 return mix(depth,along/rampLength,1-smooth((Math.sqrt(best)-2.74)/3.26))
}
export function courtHeight(x,z){
 const {west,east,north,south,run,drop,steps}=oldCourt
 if(z>=south||x< -162||x>29||z< -300)return 0
 if(z>=north&&x< -60){
  const edge=courtEast(z)
  if(x<=west||x>=edge)return 0
  const fraction=clamp((x-west)/run,0,1)
  const side=washFlights.some(c=>Math.abs(z-c)<=courtWash.landing/2)?Math.floor(fraction*steps)/steps:fraction
  const tread=Math.floor(Math.min(edge-x,south-z)*steps/run)/steps
  return -drop*Math.min(side,tread)
 }
 // 跑道随河湾旋转。保留两条外伸的直道、西侧舞台和东南角草地，河堤和宿舍仍在上层。
 const X=x-trackSite.x,Z=z-trackSite.z,u=X*trackCos-Z*trackSin,v=X*trackSin+Z*trackCos
 const radius=Math.hypot(u,Math.max(0,Math.abs(v)-trackSite.L/2))
 const oval=Math.min((46-radius)/5,(v+73)/2.5)
 const straight=Math.min((45-Math.abs(u))/5,(v+65)/5,(76-v)/5,Math.max((53-v)/5,(u+5)/5))
 const stand=Math.min((u+66)/5,(-u-35)/4,(v+52)/6,(29-v)/9)
 // 缓冲坪和沙坑外沿同样落在低区，避免在南端被草坡吞没。
 const pit=Math.min((u-27)/2.5,(42-u)/2.5,(79-v)/3,(v-60)/3)
 const apron=Math.min((u+28)/3,(33-u)/3,(75-v)/3,(v-39)/3)
 const lawn=Math.min((x+54)/7,(26-x)/8,(z+185)/8,(.435*x-115-z)/6,(48-u)/6)
 const tables=Math.min((x+138)/6,(-x-88.9)/3.14,(z+195)/11,(-z-121.5)/5)
 let depth=clamp(Math.max(oval,straight,stand,lawn,tables,pit,apron),0,1)
 if(z>north-10&&x<east){
  const edge=clamp(Math.min(x-west,east-x)/run,0,1)
  depth=mix(edge,depth,smooth((north-z)/10))
 }
 if(x> -100&&x< -76&&z> -146&&z< -124)depth=rampDepth(x,z,depth)
 return -drop*depth
}
// 局部地形断面与台阶共用折点，走过两处平台时不越过中间斜墙。
const ridge=[[149,0],[153,.324],[158,1.087],[174,3.743],[177,3.743],[192,6.942],[195.5,6.942],[203,9.571],[211,9.571]].map(([d,h])=>[d,h*hillScale])
export const terraceKnots=[-256.6,-249.4,-249,-247,-245,...ridge.map(p=>-p[0]).reverse()].concat(Array.from({length:76},(_,i)=>-134-i*2))
export const terraceBanks=[-29.5,westFoot,-128.4,-100.6,-93.4,-76.5,-86,-81,-77,-70,-53,-38,-37,-36,-29,-25,-20].concat(Array.from({length:76},(_,i)=>-144+i*2))
import {stairCut} from './newPlan.js'
import {yardHeight,roadCut} from './fitnessPlan.js'
// 跑道外沿、旗台和西看台共用低坪。东侧坡道和草坡共用同一断面。
export const fieldBank={drop:.5,toe:-140.94,run:1.5,stairs:-98,ramp:-34,width:9}
function fieldHeight(x,z){
 const {drop,toe,run}=fieldBank,u=x+191.2,v=Math.abs(z+62)
 const oval=Math.hypot(u,Math.max(0,v-42.7))-50.6
 const stand=Math.max(-254.2-x,x+237.2,v-51)
 // 东直道收坡至教学区路边，其余弯道保留四米草坡。
 const bank=Math.min(oval,stand,Math.max(x-toe,-152.2-x,v-45))/4
 return -drop*clamp(1-Math.max(bank,(x-toe)/run),0,1)
}
// 一实西侧与综合楼之间只有窄缝，过综合楼南墙后才向停车坪放宽。
export function labWestSection(z){
 const t=clamp((z-41)/13,0,1)
 return [mix(51.84,43.5,t),mix(53.04,49.9,t)]
}
export function labApproach(x,z){
 const {west,north,rise,descent}=labCourt
 const [left,right]=labWestSection(z),width=right-left
 return rise*clamp(Math.min((x-left)/width,(z-north+4)/4,(west+descent-x)/descent,(74-z)/1.03),0,1)
}
export function ground(x,z,which) {
 if(which==='old'){
  if(x>=labCourt.west&&x<115&&z>=labCourt.north&&z<68&&inside(labCourt.outline,x,z))return labCourt.rise
  if(x>43&&x<labCourt.west+labCourt.descent&&z>11&&z<74&&(x<=labCourt.west||z>66.5))return labApproach(x,z)
  return courtHeight(x,z)
 }
 const base=stairCut(x,z,campusLevel(x,z))
 return base-roadCut(x,z,base)
}
export const westRim=d=>mix(-83,-76.5,smooth((d-195.5)/7.5))
export function campusLevel(x,z){
 const edge=smooth((-x-137.7)/13), center=1-smooth((Math.abs(x)-16)/14)
 const top=mix(2.4+10.6*center,34,edge),bottom=mix(10+20*center,51,edge)
 const entry=-3.6*clamp((z-top)/(bottom-top),0,1)
 const d=-z
 if(x>=-266&&x<=-139&&z>=-160&&z<=36)return entry+fieldHeight(x,z)
 if(x>147&&x<202&&d>17&&d<147){
  const bank=clamp((x-147)/6,0,1)*clamp((202-x)/20,0,1)*clamp((d-17)/23,0,1)*clamp((147-d)/23,0,1)
  return entry-2.114*bank
 }
 if(x<=westFoot||x>=40||d<=132||d>=278.4||(x>=8&&d<=203))return entry+yardHeight(x,d,0)
 // 书院是独立山包。中轴按台阶断面升到院基，北侧在食堂横路前收坡。
 let j=1
 while(j+1<ridge.length&&ridge[j][0]<d)j++
 const [a,u]=ridge[j-1],[b,v]=ridge[j]
 const crest=mix(u,v,clamp((d-a)/(b-a),0,1))
 // 西面以院墙、环山路两缘、球场路内缘为控制线，整段线性放坡。
 // 正面阶席西端接上平台，再沿最后一段台阶退至院墙。
 const rim=westRim(d)
 if(x<=rim&&d<=225){
  const h=roadSection(-97,z,1).h
  if(x<=-97)return h*clamp((x-westFoot)/(-100.6-westFoot),0,1)
  return mix(h,crest,clamp((x+93.4)/(rim+93.4),0,1))
 }
 // 北、东坡沿环山路展开，南侧接入 C。
 const weight=smooth((d-203)/10.75)
 const bank=weight>0?academyBank(x,d,crest):0
 if(weight===1)return d>245?wallFoot(x,d,bank):bank
 const road=roadSection(x,z,1)
 // C 正面沿用原平台、阶席和最后一段上山路的断面。
 const core=crest*smooth((8-x)/32)*smooth((x+96)/13)
 const shoulder=road.h*smooth((8-x)/13)
 const join=smooth((road.distance-5)/8)
 const landing=1-smooth((x+60)/10)*(1-smooth((x+36)/2))*(1-smooth((d-205)/10))
 // 阶席下方保持与中梯同坡，东端在环路南缘前接平。
 const seats=smooth(x+38)*(1-smooth((x+23)/4))*smooth((d-171)/5)*(1-smooth((d-190)/1.8))
 const seatHeight=mix(ridge[4][1],ridge[5][1],clamp((d-177)/13,0,1))
 const hill=mix(mix(core,shoulder,(1-join)*landing),seatHeight,seats)
 return mix(hill,bank,weight)

}
function place(id,name,x,z,h,vx,vz,tx,tz,pitch,desc,rank=3) {
 return {id,name,x,z,h,vx,vz,tx,tz,pitch:pitch*D,desc,rank}
}
const p=place
// 由场内两座相邻篮球架、宿舍端墙和台阶反推。随球场东缘定位，独立于金球旁的三杆旗台。
// 沿篮球场东侧台阶向南移 5 米，保留旗台距上缘的退距。
const courtFlagZ=-65.3
export const sportsFlag={x:courtEast(courtFlagZ)+2.23,z:courtFlagZ,angle:-Math.atan((oldCourt.east-oldCourt.corner)/(oldCourt.south-oldCourt.north)),side:3.3}
// “校园校训”和“签到处”对看，旗台退到两支路之间的铺地上，正面朝金球路口。
// 两侧树池从旗杆中心放样，方花坛在面对旗台的右手。距离与高差为全景估算。
export const flagCourt={x:132.42,z:9.26,angle:-.884,spacing:2.29,width:6.27,depth:3.46}
export function flagPoint(right,front){
 const {x,z,angle}=flagCourt,c=Math.cos(angle),s=Math.sin(angle)
 return [x-c*right-s*front,z+s*right-c*front]
}
export const flagTrees=[flagPoint(-7.76,.12),flagPoint(9.2,-4.38)]
export const campuses={
 old:{
  id:'old',name:'老校区',short:'建桂街',loc:'南安镇 · 建桂街城上路',stamp:'搬迁前',angle:16.69*D,bounds:[-183,-342,213,101],edge:oldEdge,
  home:[14,-45,.43,.77,414],start:[211,-9,139,-10,6],
  points:[
   p('east','东大门',190,-9,12,211,-9,170,-10,8,'进门左手是红砖门柱，抬头能看见银色尖顶。右侧的传达室旁有一段青瓦碑墙，墙中留着通往车棚的开口。',0),
   p('sculpt','金球雕塑',140,-10,9,163,-5,140,-10,7,'银色曲面托起金球，脚下是圆形水池。绕过水池，抬头能看见梅国楼的外廊。',1),
   p('mei','梅国楼',104,-14,19,131,2,102,-13,16,'从东门进来，主干道北侧第一栋教学楼。沿东西两侧的楼梯都能上楼。上层西端过小天桥，再上两级台阶就到萤竹楼的宽廊。',1),
   p('ying','萤竹楼',43,-15,23,49,5,40,-15,20,'抬头可见顶层的竖向格栅。一层中央的两处门廊通往阅览区，二至五层每层有五间考场教室，东侧另设办公室。',1),
   p('flags','升旗台',flagCourt.x,flagCourt.z,15,...flagPoint(.48,15.7),flagCourt.x,flagCourt.z,19,'第一实验楼旁，旗台斜对着主路的分岔口。面向国旗，右手的方形花坛里长着一棵大榕树，背后是第一实验楼前的铺地。',2),
   p('tree','古香樟',-34.94,-27.9,14,-36.7,-35.83,-43.01,-24.55,9.74,'从丽泽楼的拱门往北走，老樟树向一侧斜伸，树荫落在卵石铺成的地面上。回头能看见蓝色凸窗和三道拱门。',1),
   p('pav','图书馆小亭',-24.15,49.6,5,-29.48,58.72,-23.95,49.47,7.2,'从南大门往里走，图书馆正面左手是水池，右手是红亭。穿过图书馆的拱门，隔着主干道就是丽泽楼。',3),
   p('bikes','自行车棚',-106,67.1,3,-87.4,65.8,-108,67.1,3,'第二实验楼南侧，最外一排是汽车位。走过水城古城墙碑，往里是蓝顶自行车棚，南墙边还有一排短棚。',3),
   p('li','丽泽楼',schoolAxis,-15.15,19,schoolAxis,7.8,schoolAxis,-16,19,'三扇圆窗下是拱形穿堂。向北穿过楼体能到生活区，转身向南可以望见图书馆。穿堂两边是通往五层的楼梯。',0),
   p('guang','光华楼',-118,-14,19,-83,1,-118,-14,14,'主干道最西边的教学楼。二层连拱排成一列，四层外廊横向贯通。上楼后从后窗能看到篮球场。',2),
   p('class','光华楼教室',-107,-16,4,-102.958,-16.335,-112,-16.335,-3,'这间房在 2024 年考场图上标作备用考场。木色蓝边课桌、绿门和吊扇参照毕业影像制作。可以从后门出去，转向东梯。',4),
   p('lab1','第一实验楼',82.19,20.8,14.4,78.95,45.8,82.19,25.2,14,'广场上有一座小升旗台，树荫下是健身器材。从南面雨棚进来，左边上楼，右边穿过梯下到楼后。北面小铁门通向梯下杂物间，平时锁着。沿铁栅走到一层西端，可以通到综合楼旁。西段三层，东段四层。',0),
   p('general','综合楼',26.48,30.1,19,13,57,26.48,30.1,14,'在图书馆东侧。长窗带横贯外墙，两道白色竖框之间是红色斜撑，屋顶中央有浅蓝色板面。',2),
   p('library','图书馆',schoolAxis,31.05,20,schoolAxis,71.26,schoolAxis,31.05,16,'从南门看，图书馆门前左边是水池，右边是六角亭。走进拱门，内廊往左是打印室和库房。两侧楼梯靠近丽泽楼，直走就能穿到怀朴大道。',0),
   p('reading','阅览室体验',-27,26.6,4,-26.63,27.86,-24.89,24.21,-4,'原木色书架、浅色桌面和蓝白座椅取自图书馆照片。室内尺度与出入口作了简化。',4),
   p('lab2','第二实验楼',-111.6,30.8,16.6,-111.63,53.9,-111.6,30.8,16.2,'位于图书馆西侧，隔着主干道与光华楼相望。两边楼梯塔上各有一列圆窗。东南弯道的水城古城墙从碑后一直延伸到南侧围墙。',3),
   p('south','南大门',schoolAxis,86,9,schoolAxis,99.7,schoolAxis,85,11,'红瓦屋顶下，两根大圆柱夹着拱门，门上是校名。站在门口向里望，图书馆和丽泽楼的拱门前后相对。',1),
   p('court','篮球场',-117,-80,3,-102.47,-79.54,-118.6,-20.676,8.1,'篮球场比校道低一米。东侧台阶上有一座铺着棕色大砖的方形升旗台。四级台阶沿场边转弯，一直延伸到光华楼背后。西侧树下的两道短阶通向公厕。北边是铺着红白砖的肋木、平梯和单双杠。再往前，过了乒乓球台就是田径场。',2),
   p('exercise','篮球场边的器械',-114.3,-135.2,3.6,-104.76,-144,-111.48,-133.8,-1.8,'站在乒乓球台边，面向篮球场。从左往右是矮高相接的肋木、平梯、单杠和高低单杠。再往球场走一步，树下还横着一副双杠。',3),
   p('track','田径场',-77.9,-216.7,3,-73,-159,-85,-214,1,'绕过烽火台，沿弯道下坡一米就是运动场。跑道顺着章水河湾转向，西侧是舞台。条纹草坪南北两端的点球点各有一只足球。',0),
   p('fort','老城墙与烽火台',-82.85,-142.55,9,-77.044,-126.578,-82.34,-142.30,11.7,'烽火台东侧有树，白墙旁的砖阶前立着「禁止攀登」。这段老城墙沿着宿舍后面缓缓伸向河坝。点「看墙线」可以从空中看清两段墙的走向。',0),
   p('river','章水河畔',-.8,-182,3,-1.01,-182.25,66,-198,-3,'从东门外沿河上坡，沿坝道走到田径场边。老城墙沿河延伸，墙顶同高，另一段从树旁的烽火台缓缓接过来。',2),
   p('dining','食堂',24.5,-79.1,21,24.5,-54.26,24.5,-76.5,13,'从教学楼后穿过单车场，正对南面唯一的入口。西门通往宿舍院。东侧档口中间有条通道，穿过两边的玻璃窗就到院子了。西南角的楼梯通往楼上。',0),
   p('canteen','食堂一层',28.625,diningEastZ,4,28.625,diningEastZ,47,diningEastZ,3,'一层东侧是挂着彩色招牌的售卖窗口，银灰长桌旁连着蓝色圆凳。南窗外是车棚。',4),
   p('study','萤竹楼阅览室',36,-16,4,38.107,-16.335,29.108,-16.335,-4,'沿主路进萤竹楼，首层是一整片阅览区。走过相连的长桌，东边的楼梯可以上到六层。',4),
   p('dorm','学生宿舍',-50,-78,14,-16.64,-55.48,-17.4,-81,5.4,'从教学楼走到河岸，一排排宿舍的灰白檐边和浅色遮阳板很醒目。沿河一排按卫星轮廓推定，楼高待核实。',3),
   p('inkstone','图书馆水写台',-65.89,31.05,1.08,-67.44,30.18,-65.89,30.18,-24,'图书馆西墙，面朝光华楼。长台分六块石板，蘸清水落笔，字迹过一会儿便淡了。点石板或按 E 写字。',3)
  ],
  tour:['east','sculpt','mei','ying','library','south','li','tree','dining','court','track','fort']
 },
 new:{
  id:'new',name:'新校区',short:'庾岭大道',loc:'庾岭大道中段',stamp:'2024 年启用',angle:31*D,bounds:[-284,-580,182,67],edge:newEdge,
  home:[-35,-95,.26,.672,402],start:[0,45,0,-20,11],
  points:[
   p('main','正大门',0,0,15,0,45,0,0,13,'沿庾岭大道一侧的宽台阶上行，从两座门塔之间穿过，正前方就是校训石和办公楼。',0),
   p('rock','校训石',0,-26,3,0,-12.7,0,-26,4,'“怀朴寻道，守正出新”。站在校训石前，左右两侧的连廊把前广场围合起来。',1),
   p('clock','钟楼',courtFront.east.x,courtFront.towerZ,28,27,-16,courtFront.east.x,courtFront.towerZ,20,'钟楼竖在东侧楼群的转角。红砖墙面上嵌着竖向长窗，白色钟室上覆灰色坡屋顶。',0),
   p('office','办公楼',0,-118,24,0,-74,0,-118,13,'芷宾楼一层东西侧门分别正对丽泽楼北楼和萤竹楼北楼的走廊。三层内廊连通两栋北楼。',0),
   p('west','光华楼',-94,-34,17,-66,-15,-94,-33,14,'从正门向左望，光华楼在广场西南侧，再往西就是田径场。',1),
   p('westclass','萤竹楼',-94,-94,21,-65,-62,-94,-82,12,'沿三层环廊走进北楼楼厅，北侧是办公室，向东通芷宾楼。',2),
   p('room','萤竹楼教室',-91,-79,4,-94.97,-79.505,-86.447,-79.505,-3,'萤竹楼南北两栋的教室都朝东，黑板在东墙，南侧外廊通往前后门。课桌尺寸和室内陈设为推演。',4),
   p('eastwing','东风楼',94,-34,18,73,-13,94,-34,14,'东风楼与光华楼分列在入口广场两侧，靠广场的一端与钟楼相邻。',2),
   p('eclass','丽泽楼',94,-92,20,66,-61,94,-79,13,'三层环廊经过北楼办公室，向西通芷宾楼。去梅国楼要先下到地面。',1),
   p('emei','梅国楼',87,-189,20,63,-149,87,-172,13,'南北两栋梅国楼之间有独立的三层环廊。从这里往西看，可以望见坡上的道源书院。',2),
   p('academy','道源书院',-53,-222,13,-53,-193.6,-53,-220,11,'沿台阶走到白色斜墙前，从左、右任一侧上行。回到中间再上最后一段石阶，门廊后就是内庭。',0),
   p('sports','田径场',-191.2,-62,3,-186.2,-60,-244.2,-62,5,'田径场位于校区西侧，跑道内是条纹草坪。南北两端的点球点各有一只足球。西侧看台中部有四个白色膜顶，两侧台阶可以走上去。',0),
   p('stand','西看台',-245.2,-62,9,-229.2,-31,-244.2,-59,10,'从砖红色主席台两侧的台阶登上平台，头顶是白色桁架和四个膜顶。',3),
   p('court','篮球场',-187,-207,3,-142,-181,-192,-215,0,'田径场北面有八个篮球场，最西侧是两个网球场。沿弯道往看台走，矩形塑胶场上有两排乒乓球桌，每排三张。',2),
   p('food','食堂',-124,-312,14,-67,-317,-99,-332,7,'食堂在书院后方偏西，沿弯道靠近就能看见圆弧形的外墙和连续的窗带。',2),
   p('res','生活区',-40,-398,23,54,-309,-28,-374,10,'宿舍沿山谷向北依次错开。东侧校道旁的大台阶通往荣兴路，沿银色护栏可看到下沉停车场。',1),
   p('courtHall','书院内庭',-53,-231,5,-53,-213,-53,-233,13,'从道源书院门廊向内走，正厅的重檐在前方，两侧是木色立柱和白墙灰瓦的厢房。内庭陈设与绿化参考传统院落推演。',3),
   p('pool','游泳馆',-192.5,-264,3,-187,-246,-193,-255,4,'篮球场北边是一座低矮的红砖游泳馆。从坡脚的小路绕到门口，可以看见门上的蓝绿腰线和两边的方窗。',2),
   p('farm','香樟农场',-183.67,-326.97,1.2,-171.31,-314.55,-174.042,-318.637,-2,'从食堂旁的弯道走到山脚，路口的木牌后面就是香樟农场。这里有红土、田埂和刚种下的菜苗。',2)
  ],
  tour:['main','rock','clock','office','westclass','sports','court','pool','academy','courtHall','food','farm','res']
 }
}
