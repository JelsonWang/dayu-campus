// 老校区局部坐标，单位 m。数字是还原模型的取值，并非竣工测量。
// x 从光华楼指向东门，z 向实验楼。地面金球中心 (140, -10)。
// 光华楼楼长来自 18 级卫星影像，侧跨与梯间来自航拍和篮球场镜头的窗列透视拟合。
// 两楼首层相平，萤竹楼上层统一比梅国楼高两级。机房、退台和顶层分间不能由工程总面积唯一确定。
// 建桂街校区纵轴以南门中线为准，依次穿过图书馆、丽泽楼、宿舍院门及各排穿堂。
export const schoolAxis=-42
// 书院东厢房南端，木柱与长椅之间。以地砖表面为脚底。
// 道源书院地板与萤竹楼四层顶齐平，草坡略低于石坪。
export const teachingRise=4.02,academyFloor=4*teachingRise,hillScale=(academyFloor-.049)/9.571
export const plazaPaving='#ebe6d8'
export const orangeSpot={x:-42.94,z:-211.56,y:academyFloor+.042,dir:-2.107}
// 两个街角都能看到穿堂的侧窗。南墙伸出量按窗宽和一层层高估计，教学楼主体尺寸不变。
export const liPorch={depth:4.31,half:11.64,shoulder:7.72,opening:5.16,wall:.34,recess:1.86}
export const dimensions={
 guang:{x:-116.8,z:-15.5,width:61.2,depth:10.38,H:3.9,corridor:2.38,stair:3.9,outer:12.9,run:3.64,steps:13},
 li:{x:schoolAxis,z:-15.15,width:54,depth:10.05,H:3.62,corridor:2.39,stair:4.30,outer:9.72,centre:7.10,run:3.6,steps:12},
 ying:{washWidth:8.58,x:40.09,z:-14.84,width:77,depth:12.5,H:3.78,corridor:3.6,stair:4.38,run:3.6,steps:12},
 mei:{westRoom:8.86,x:103.995,z:-14.01,width:46.81,depth:10.14,H:3.78,corridor:2.18,stair:4.08,run:3.6,steps:12}
}
// 校友指认及“教室走廊”全景。保留萤竹南檐和梅国东山墙。楼缝约 2 米，桥面仍比梅国廊宽约 1 米。
const {ying,mei}=dimensions
const left=ying.x+ying.width/2,right=mei.x-mei.width/2
const edgeZ=ying.z+ying.depth/2
export const eastBridge={
 left,right,near:edgeZ,far:edgeZ-(mei.corridor+1),rise:.15,
 // 由梅国楼向西上两级，中间踏面和两端平台均有落脚宽度。
 cuts:[left+(right-left)/3,right-(right-left)/3]
}
export const southBlock={depth:14.13,H:teachingRise,corridor:3.01,stair:4.38,run:3.86,steps:13}
// 新校区前排和两座转角塔楼，环廊在各自的北墙收口。
export const courtFront={
 z:-33.9,depth:19.75,towerZ:-34,officeWidth:74,
 east:{x:56.95,w:10.1,d:10.1,h:26.47},west:{x:-58.16,w:7.68,d:7.94,h:12.28}
}
// 10 月 3 日 0826 和 10 月 5 日 0144：西端实墙后接西梯挑台，二至五层同轴。
const west=ying.x-ying.width/2+ying.washWidth
const street=ying.z+ying.depth/2
export const terrace={
 left:west,right:west+ying.stair,back:street,front:street+2.86,
 first:1,last:4,viewFloor:2,
 camera:[west+3.63,street+.46,2.083,-.18,57],
 portrait:[west+3.39,street+.41,2.083,-.18,71]
}

export const scienceII={x:-111.6,z:30.8,width:51,depth:14,H:4.025,floors:4}
export const southCourt={x:schoolAxis,z:31.05,width:47,depth:15.4,H:3.83,floors:4}
// 三拱门两边的梯间向北挑出，西梯旁多一段直墙。水写台与这段墙共用同一组转角。
export const libraryStairs={axis:8.53,run:2.22,half:2.526,west:13.26,westRun:3.72}
export const pavilion={x:-24.15,z:49.6,width:6.36,depth:6.36,height:5.31}
// 校友在卫星图上圈出的体育场南侧屋顶，长宽和角度为估算值。
export const brickHouse={x:-82.85,z:-142.55,width:10.4,depth:17.42,angle:-.115}
export const oldHalls={
 lab2:scienceII,library:southCourt,
 general:{x:26.48,z:30.1,width:50.4,depth:18.55,H:3.91,floors:5},
 lab1w:{x:69.45,z:20.8,width:30.8,depth:10.14,H:3.84,floors:3},
 lab1e:{x:94.25,z:20.8,width:18.8,depth:10.14,H:3.84,floors:4},
 dining:{x:24.5,z:-79.1,width:45,depth:34,H:4.11,floors:4},
 // 同一张卫星影像上的屋顶边线，南排至中排、中排至河侧排中心距约 21.3、15.7 米。
 dormK:{x:-51.75,z:-91.95,width:46,depth:10.55,H:3.25,floors:4},
 dormL:{x:-50.7,z:-70.65,width:43.7,depth:10.54,H:3.25,floors:4},
 dormN:{x:-13.7,z:-91.95,width:27.4,depth:10.48,H:3.25,floors:4},
 // 高德、Google 卫星图和考点图均见沿河第三座长楼，东段与 K 平齐。
 // 按 K、L、N 的屋面与地面偏移估计位置。0989 北面窗列可数五层，年代和落位仍待确认。
 dormM:{x:-49.5,z:-107.65,width:45,depth:10.5,H:3.25,floors:5,uncertain:true}
}
// 一实及前坪暂与四周校道同高。保留铺砖厚度、门廊和小旗台自身的台阶。
const labWest=oldHalls.lab1w.x-oldHalls.lab1w.width/2
const labNorth=oldHalls.lab1w.z-oldHalls.lab1w.depth/2
export const labCourt={
 rise:0,paving:.118,west:labWest,north:labNorth,
 flag:[89.7,30.25],
 outline:[[labWest,labNorth],[labWest,67.26],[58.8,66.61],[87.49,60.32],[114.36,55.79],[109.77,labNorth]]
}
// 旗台西侧为可供三四人并行的步道。宽度沿法线量取，西沿贴第一实验楼前坪。
const [[cornerX,cornerZ],[backX,backZ]]=labCourt.outline.slice(-2)
const pathSlope=(cornerX-backX)/(cornerZ-backZ)
export const labWalkWidth=2.16
export function labWalkEdge(z,fraction=0){
 return backX+(z-backZ)*pathSlope+fraction*labWalkWidth*Math.hypot(1,pathSlope)
}
// 宿舍前墙与蓝顶屋的临街面齐平于食堂南面。门前横道和宿舍路口共用边线。
export const diningFront=oldHalls.dining.z+oldHalls.dining.depth/2
// 红线贴着西门北侧的第一道横梁，售饭窗后留出备餐区，东边五间共同以这道墙为界。
export const servingZ=-79.66,queueZ=servingZ+2.26
// 东侧五间等宽。北端接后墙，南端贴包子铺外墙，第三、四间之间留卷帘门。
export const diningHalfDoor=1.055
const counterNorth=servingZ+.39/2
export const diningBayWidth=(diningFront-.144-counterNorth-2*diningHalfDoor)/5
export const diningEastZ=counterNorth+3*diningBayWidth+diningHalfDoor
export const dormStreet={z:-57.32,width:4.42}
export const gateHouse={west:-12.62,east:oldHalls.dining.x-oldHalls.dining.width/2,depth:4.53}
// 0808、0809 院中樟树外是齐地草坪和浅色砖环。树心与院门东柱大致相对。
export const yardLawn={x:-13.45,z:-76.25,r:8.48}
// 从宿舍楼 2 向东看，玻璃门位于两根圆柱之间。以西南梯、蓝顶屋和宿舍墙定位，门心暂取靠南一跨。
export const diningPillars=[4.111,10.314]
export const diningWestZ=oldHalls.dining.z+(diningPillars[0]+diningPillars[1])/2
export const diningRecess=-77.56
