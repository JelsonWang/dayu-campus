import {W,at,box,wall,stair,mark,pad,face,arc,block,shadow,beam} from './world.js'
import {trackSite,trackWest,oldCourt,PI} from './data.js'
import {steps} from './architecture.js'
import {cooling} from './details.js'
import {tree} from './landscape.js'

// 0748 俯拍对齐中线，0776、0066 两个斜视约束台口及侧房。局部 +x 朝北，+z 朝跑道。
export function trackStage(){
 // 从球台外沿到树池北端，水泥坪贴墙转折。标高与低坪一致，墙外仍为巷道。
 const {x,z,angle}=trackSite,c=Math.cos(angle),s=Math.sin(angle)
 const bank=trackWest.map(([a,b])=>[-(a-x)*s-(b-z)*c,47+(a-x)*c-(b-z)*s])
 at(x,z,angle,()=>at(-47,0,PI/2,()=>{
  W.part='田径场西侧 · 舞台'
  const plaster='#e1ded6',base='#686766',top=1.01,deck='#c7bcb1'
  // 一块水泥坪从折墙铺到排水沟。南边沿乒乓区北边线裁切，避免平面交叠。
  const apron=pts=>face(pts.slice().reverse().map(([u,v])=>[u,.081,v]),'#c1bfb7','concrete')
  const south=-170.6,corner=[-29.6,47+(z-south+29.6*c)/s]
  const [a,b]=trackWest[2]
  const meet=[-(a-x)*s-(south-z)*c,47+(a-x)*c-(south-z)*s]
  apron([corner,meet,bank[2],[bank[2][0],6.3],[-29.6,6.3]])
  for(let i=3;i<=6;i++){
   const prev=bank[i-1],next=bank[i]
   apron([prev,next,[next[0],6.3],[prev[0],6.3]])
  }
  mark(0,0,26,12.6,'#bbb8ae',2.8)
  // 0088、0089 树下靠跑道一段铺红白砖。
  pad(-21.3,3.59,16.6,5.28,.098,'#a56f61','paving')
  for(let i=0;i<24;i++)for(let j=0;j<8;j++)if((i+j)%2===0){
   pad(-29.6+(i+.5)*16.6/24,1.28+j*.66,.687,.653,.111,'#d1c1a7','paving')
  }
  // 西直道边的浅灰排水沟，离台口约半米。
  pad(0,6.03,81.8,.39,.118,'#908e85','stone')
  for(let j=-45;j<=45;j++)box(j*.89,.122,6.03,.32,.016,.055,'#5c605d','metal')
  const well=-14.38
  tree(well,3.05,7.58,'banyan',.12)
  pad(well,3.05,2.3,2.3,.227,'#8c715b','stone')
  for(let k=0;k<4;k++)at(well,3.05,k*PI/2,()=>box(0,.252,1.13,2.44,.32,.18,'#ccc6b9','stone'))
  block(well,3.05,2.44,2.44,.412)
  // 只在台口收圆，背沿贴墙。相邻两层共用轮廓，避免直角底座从圆角外穿出。
  function slab(w,d,r,y,h,c,cap){
   const u=w/2,v=d/2
   const edge=[[-u,-v],[u,-v],...arc(u-r,v-r,r,0,PI/2,7),...arc(-u+r,v-r,r,PI/2,PI,7)]
   const ring=t=>edge.map(([a,b])=>[a,t,b])
   const lo=ring(y),hi=ring(y+h)
   face(lo.slice().reverse(),c,'stone')
   face(hi,cap,'stone')
   for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length
    face([lo[i],lo[j],hi[j],hi[i]],c,'stone')
   }
  }
  slab(15.8,10.8,.87,.065,top-.13,base,deck)
  slab(15.84,10.84,.89,top-.065,.069,deck,deck)
  stair(0,0,15.8,10.8,top,top)
  // 前沿挡住直上，左右短梯留完整的横向通道。
  block(0,5.38,14.3,.1,top)
  wall(0,-5.28,16,.24,6.07,plaster)
  backstage(plaster,base)
  // 舞台面浅色方砖，沿前缘留窄包边。
  for(let i=-6;i<=6;i++)box(i*1.14,top+.009,0,.014,.006,10.72,'#99958d','stone')
  for(let j=-4;j<=4;j++)box(0,top+.009,j*1.14,15.56,.006,.014,'#99958d','stone')
  for(let i=-2;i<=2;i++){
   box(i*3.23,5.82,-4.78,.37,.23,.21,'#555953','metal')
   box(i*3.23,5.8,-4.66,.27,.155,.043,'#dddacb','flat')
  }
  box(0,top+.078,-5.13,15.8,.155,.068,base)
  for(const s of [-1,1]){
   block(7.83*s,4.92,.14,1.03,top)
   block(7.83*s,2.76,.14,.62,top)
   at(8.65*s,3.75,s*PI/2,()=>steps(0,0,1.42,1.62,top-.081,5,.081,'#bbb5ac'))
   // 两侧矮房外墙和沿跑道一面按现场指认留白，外侧木门与铁格窗为立面。
   // 0066 可透过侧墙看到球台。门洞上方留过梁，短梯下到后场。
   wall(s*9.5,-.33,3.22,6.16,3.54,plaster)
   box(s*9.5,3.36,-4.33,3.22,.36,1.84,plaster,'cream')
   stair(s*8.85,-4.28,2.02,1.74,top,top)
   box(s*8.85,top/2,-4.28,2.02,top,1.74,deck,'stone')
   at(s*10.56,-4.28,s*PI/2,()=>steps(0,0,1.74,1.44,top-.081,5,.081,'#b9b3aa'))
   block(s*9.49,-5.19,3.25,.12,top)
   box(s*9.5,.44,-.33,3.26,.8,6.21,base,'stone')
   box(s*9.5,3.57,-1.25,3.49,.17,8.22,'#b5b0a6','stone')
   box(s*9.5,3.69,-1.25,3.18,.09,7.95,'#898783','stone')
   box(s*9.5,3.87,2.77,3.5,.43,.16,plaster,'stone')
   box(s*11.13,3.87,-1.26,.15,.43,8.19,plaster,'stone')
   box(s*11.147,1.19,1.72,.069,2.27,1.06,'#643e32','wood')
   box(s*11.32,2.49,1.72,.55,.104,1.51,'#aaa79e','stone')
   box(s*11.135,1.99,-1.28,.056,1.13,2.88,'#425757','glass')
   for(let j=-8;j<=8;j++)box(s*11.19,1.99,-1.28+j*.169,.039,1.16,.031,'#737774','metal')
   box(s*11.19,1.98,-1.28,.044,.045,2.94,'#a4a7a4','metal')
   wall(s*8,-1.25,.235,8,2.64,plaster,'cream',3.54)
   box(s*7.79,4.38,2.53,.17,1.23,.335,'#434747','metal')
   for(let i=0;i<4;i++)box(s*7.925,4.64,-4.3+1.9*i,.19,.18,.23,'#696961','metal')
  }
  // 照片中屋顶是四列三排格梁，前侧深色长屏不放文字。
  slab(19.56,11.05,1.28,6.08,.31,plaster,'#6a6966')
  slab(19.56,11.05,1.28,6.39,.72,'#c5c5c0','#cbc9c0')
  pad(0,0,18.96,10.47,7.118,'#666562','stone',1.14)
  for(let i=-2;i<=2;i++)box(i*3.86,7.26,0,.17,.32,10.42,'#b7b6ae','stone')
  // 内圈有低矮女儿墙。前檐收圆，侧边抹灰紧贴格梁。
  const parapet=[[-9.61,-5.37],[9.61,-5.37],...arc(8.5,4.24,1.11,0,PI/2,7),...arc(-8.5,4.24,1.11,PI/2,PI,7),[-9.61,-5.37]]
  for(let i=1;i<parapet.length;i++){
   const [x,z]=parapet[i-1],[u,v]=parapet[i]
   const a=-Math.atan2(v-z,u-x)
   box((x+u)/2,7.34,(z+v)/2,Math.hypot(u-x,v-z)+.034,.48,.18,'#b7b8b1','stone',a)
  }
  for(const z of [-3.94,0,3.94])box(0,7.23,z,18.96,.295,.17,'#bbb9af','stone')
  box(0,6.62,5.574,13.94,.89,.102,'#363c3f','metal')
  box(0,7.095,5.581,14.03,.058,.18,'#dfded6','metal')
  mark(0,0,19.56,11.05,'#a39f96',4,1.28)
  for(const s of [-1,1])mark(s*9.51,-1.25,3.23,8,'#bdb9ad',3.9)
  shadow(0,0,23,12.5,.63,.113)
  forecourt()
 }),-oldCourt.drop)
}

// 0083、0084、0086 拍到台后低屋及连续排水沟。窗内空间不可见，只做外立面。
function backstage(plaster,base){
 const z=-8.85
 wall(0,-7.1,15.6,3.5,3.58,plaster)
 mark(0,-7.1,15.6,3.5,'#a8a69d',4)
 box(0,.385,z,15.7,.7,.12,base,'stone')
 box(0,3.63,-7.12,15.97,.2,3.86,'#b6b2a8','stone')
 pad(0,-7.11,15.71,3.61,3.75,'#898680','worn')
 for(let i=-2;i<=2;i++)box(i*3.89,3.838,-7.12,.13,.195,3.82,'#bcbab1','stone')
 box(0,3.851,z-.09,15.98,.209,.14,'#c9c7be','stone')
 for(const x of [-6,-2.26,2.26,6]){
  box(x,2.16,z-.036,2.64,.97,.07,'#475757','glass')
  for(let j=-7;j<=7;j++)box(x+j*.174,2.16,z-.094,.026,.98,.03,'#8d908b','metal')
  for(const y of [1.67,2.16,2.65])box(x,y,z-.103,2.68,.041,.038,'#a9aaa3','metal')
 }
 for(const s of [-1,1]){
  const x=s*7.64
  beam([x,.09,z-.162],[x,3.71,z-.162],.081,'#acada7','metal')
  box(x,.49,z-.162,.194,.82,.194,base,'metal')
  cooling(4.1*s,2.17,z-.223,PI)
 }
 box(0,1.226,z-.111,1.25,2.31,.118,'#634438','wood')
 box(0,2.48,z-.47,1.86,.126,1.04,'#a29f97','stone')
 pad(0,z-.9,1.54,1.74,.098,'#c9c1b5','stone')
 for(const s of [-1,1]){
  pad(s*4.52,z-.8,7.46,.244,.094,'#68665e','stone')
  for(let j=0;j<36;j++)box(s*(.89+j*.205),.105,z-.8,.047,.017,.25,'#a5a196','metal')
 }
}

// 0865、0064 可见的空池与补过的水泥块也保留。树高和株距按舞台宽度估算。
function forecourt(){
 W.part='舞台北侧 · 方池'
 mark(29.5,-1.95,33,16.5,'#c5c2ba',2.8)
 const rows=[
  [3.8,[6.3,0,4.5,5.1,4.7,5.4,0,6.6]],
  [-1.85,[6.4,0,5,0,4.6,5.5,-1,3.8]],
  [-7.7,[4.5,5.2,4.6,4.2,0,5.9,4.8,0]]
 ]
 for(const [z,heights] of rows)for(const [i,h] of heights.entries()){
  const x=14.75+4.2*i
  if(!h){pad(x,z,1.93,1.93,.091,'#b6b1a8','stone');continue}
  if(h>0)tree(x,z,h,h>5.9?'banyan':'elaeocarpus',.13)
  pad(x,z,1.75,1.75,.201,'#8d7358','stone')
  for(let j=0;j<4;j++)at(x,z,j*PI/2,()=>box(0,.238,.91,1.96,.329,.155,'#a5a39e','stone'))
  block(x,z,1.96,1.96,.41)
  mark(x,z,1.96,1.96,'#93918a',3.3)
 }
 for(const x of [16.6,40.8]){
  beam([x,.08,4.96],[x,5.64,4.96],.063,'#ecece2','metal',7)
  beam([x,5.64,4.96],[x,6.01,5.85],.054,'#ecece2','metal',7)
  box(x,6.01,5.91,.24,.105,.54,'#e3e4de','metal')
  block(x,4.96,.14,.14,5.64)
 }
}
