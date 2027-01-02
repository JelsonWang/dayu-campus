import {W,at,box,face,wall,pad,mark,seg,shadow,beam,strip,block} from './world.js'
import {trackStage} from './trackStage.js'
import {PI,rng,gateNorth} from './data.js'
import {eastFrontage,eastBlock,southBlock} from './eastFrontage.js'
import {labRemnant} from './wallRelics.js'
import {riverCourt} from './riversideCourt.js'
import {car} from './landscape.js'
import {pitched,glass} from './architecture.js'

// 只还原校内可辨的低矮屋面。卫星图能约束占地和屋脊方向，不能确定层数与室内分隔。
function wing(x,z,a,w,d,h,roof,front=1,highWindows=false,slope=false){
 at(x,z,a,()=>{
  const cream='#e1ddce',base='#a9a89e'
  wall(0,0,w,d,h,cream,'cream')
  box(0,.41,0,w+.09,.79,d+.09,base,'stone')
  mark(0,0,w,d,roof,4,.22)
  shadow(0,0,w+4,d+4,.62,.131)
  if(slope)pitched(w,d,h,.99,roof,.24)
  else{
   box(0,h,0,w+.68,.23,d+.65,cream,'cream')
   box(0,h+.142,0,w+.37,.078,d+.34,roof,'slate')
   for(const s of [-1,1])box(0,h+.23,s*d/2,w+.46,.227,.16,cream)
  }
  for(const s of [-1,1])at(0,0,s===1?0:PI,()=>{
   const n=Math.max(2,Math.round(w/3.3))
   for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    if(j===Math.floor(n/2)&&s===front){
     box(u,1.298,d/2+.061,1.635,2.563,.11,'#566761','metal')
     box(u,1.304,d/2+.132,.05,2.592,.05,base)
     box(u,2.78,d/2+.438,2.37,.168,1.057,cream)
     pad(u,d/2+.364,2.01,.709,.154,base,'stone')
    }else{
     const y=highWindows?2.52:1.94,H=highWindows?.589:1.52
     glass(u,y,d/2+.025,1.71,H)
     box(u,y,d/2+.18,.054,H,.066,base)
     box(u,y+H*.19,d/2+.18,1.72,.059,.066,base)
    }
   }
   box(w*.468,h/2,d/2+.089,.13,h,.128,'#a6aba4','metal')
  })
 })
}
function boundary(points){
 for(let i=1;i<points.length;i++)seg(points[i-1],points[i],l=>{
  wall(0,0,l,.25,1.792,'#e5dfd0','cream')
  box(0,.29,0,l,.546,.31,'#a59f94','stone')
  box(0,1.84,0,l+.04,.131,.39,'#777b78','slate')
  mark(0,0,l,.38,'#a49788',3.6)
  const bays=Math.ceil(l/4.7)
  for(let j=0;j<=bays;j++){
   const x=l*(j/bays-.5)
   box(x,1.012,0,.433,2.01,.429,'#dad3c4','cream')
   box(x,2.074,0,.54,.148,.562,'#747773','slate')
  }
 })
}
function carRow(x,z,spaces,occupied,angle=0){
 at(x,z,angle,()=>{
  const w=2.51*spaces
  for(let i=0;i<=spaces;i++)pad(i*2.51,0,.085,5.16,.118,'#eeece0','line')
  for(const s of [-1,1])pad(w/2,2.54*s,w,.084,.118,'#eeece0','line')
  for(const i of occupied)car((i+.5)*2.51,0,i%2?0:PI)
 })
}
// 第二实验楼转向南面可见两片车棚，汽车沿棚脊排开。立柱落在隔位线上。
// 借用西侧原长脊，碑东一排贴附房前沿。车位按常见车宽和全景估计。
function coveredParking(x,z,angle,n,occupied,south=false,blueEnd=false){
 at(x,z,angle,()=>{
  const w=2.51*n,iron='#596368',sheet='#b0a5a0',r=2.68
  mark(0,0,w,2*r,south?'#873e3d':'#ae8880',3.26)
  pad(0,0,w,2*r,.103,south?'#727478':'#b3aca3',south?'asphalt':'concrete')
  shadow(0,0,w+.49,2*r+.47,.63,.136)
  carRow(-w/2,0,n,[])
  const finishes=['#d2d5d7','#46535e','#e6e5e0','#babcc0','#52565b']
  for(const i of occupied)at((i+.5)*2.51-w/2,0,i%4===0?PI:0,()=>{
   const paint=finishes[i%5],dark='#353b40',glass='#394852'
   const rear=i%3 ? .96 : 1.45
   block(0,0,1.84,4.36,1.574)
   box(0,.68,0,1.839,.638,4.37,paint,'metal')
   box(0,1.543,(rear-.927)/2,1.516,.085,.927+rear,paint,'metal')
   for(const s of [-1,1]){
    const v=s*.903,t=s*.758
    face([[v,.995,-1.64],[v,.995,1.794],[t,1.529,rear],[t,1.529,-.927]],glass,'metal')
    for(const j of [-1,1]){
     const p=j*1.39
     beam([s*.737,.427,p],[s*.966,.427,p],.331,'#303136','flat',12)
     beam([s*.967,.427,p],[s*.979,.427,p],.195,'#9ca2a5','metal',10)
     box(v,.589,j*2.103,.075,.34,.151,paint,'metal')
    }
    beam([t,1.538,.146],[v,.99,.146],.039,dark,'metal')
    box(v*1.058,1.093,-.857,.193,.11,.196,paint,'metal')
    const a=s===1?1.794:-1.64,b=s===1?rear:-.927
    face([[-.904,.995,a],[.904,.995,a],[.762,1.535,b],[-.762,1.535,b]],glass,'metal')
    for(const k of [-1,1]){
     beam([k*.904,.995,a],[k*.762,1.54,b],.043,paint,'metal')
     box(k*.657,.837,2.192*s,.44,.152,.049,s===1?'#b5453b':'#e9ecdf','metal')
    }
    box(0,.46,s*2.188,1.745,.11,.085,dark,'metal')
    box(0,.679,s*2.21,.419,.128,.029,'#4a7099','metal')
   }
   shadow(0,0,2.3,5.24,.88,.129)
  })
  // 0916、0917：两坡镀锌板沿瓦楞渗出锈色，板缝顺排水方向。
  const rand=rng(916+n)
  for(const s of [-1,1]){
   for(let j=0;j<n*5;j++){
    const a=w*(j/(n*5)-.5),b=a+w/(n*5)
    const c=blueEnd&&j>=(n-1)*5?'#98bfd6':south?(rand()<.45?'#80403e':'#8d4742'):
     rand()<.33?sheet:rand()<.56?'#995e56':'#b17d74'
    face([[a,3.185,0],[b,3.185,0],[b,2.831,s*r],[a,2.831,s*r]],c,'metal')
    beam([a,3.193,0],[a,2.839,s*r],.018,south?'#af7975':'#c8bcb6','metal',5)
   }
   box(0,2.818,s*r,w,.103,.086,'#9f8883','metal')
   box(0,2.972,s*r/2,w,.059,.052,iron,'metal')
   for(let i=0;i<=n;i+=2){
    const u=2.51*i-w/2,v=s*(r-.136)
    wall(u,v,.084,.079,2.82,iron,'metal')
    beam([u,2.77,v],[u,3.156,0],.042,iron,'metal')
    beam([u,2.095,v],[u,2.935,v*.61],.037,iron,'metal')
    beam([u,2.772,v],[u,2.772,0],.031,iron,'metal')
   }
  }
  for(const s of [-1,1])box(s*w/2,2.695,0,.076,.375,r*1.25,'#997b75','metal')
 })
}
export function annexes(){
 const saved=W.rand
 W.rand=rng(3566)
 W.part='东门南侧 · 附房与院墙'
 pad(167,25.2,44,37,.088,'#cebfaa','paving')
 eastBlock()
 southBlock()

 riverCourt()
 W.part='东门 · 临河院墙'
 for(let i=1;i<gateNorth.length;i++)seg(gateNorth[i-1],gateNorth[i],w=>{
  wall(0,0,w+.04,.34,2.84,'#b57052','brick')
  box(0,.214,0,w+.07,.32,.391,'#855142','stone')
  box(0,2.736,0,w+.085,.073,.416,'#874a3c')
  box(0,2.887,0,w+.102,.146,.513,'#9a5843','brick')
  mark(0,0,w,.42,'#ae6f54',4)
 })
 eastFrontage()
 // 食堂东门到南侧横路是连续开敞的院子。
 pad(56.66,-74.6,17.63,16.2,.072,'#dbd0b8','paving')
 W.part='南门西侧 · 附房与院墙'
 // 0815 西附房临校道的两片红色坡顶。
 wing(-73.34,74.55,0,15.32,9.53,3.8,'#8d554a',-1,false,true)
 wing(-62.52,74.55,0,5.76,9.53,3.66,'#bb4742',-1,false,true)
 wing(-71.96,84.1,0,16.88,4.5,3.09,'#73797e',-1)
 boundary([[-84.86,84.95],[-80.4,84.95]])
 boundary([[-81,69.46],[-63.8,69.46]])
 boundary([[-58.4,66.53],[-55.73,66.53],[-55.73,85.9]])

 W.part='综合楼南面 · 停车场'
 pad(5.32,60.83,82,19.86,.081,'#7e7e80','asphalt',2)
 mark(5.32,60.83,82,19.86,'#c5c5c2',1.35,2)
 carRow(-32.4,58.06,19,[])
 carRow(-32.4,63.16,19,[])
 carRow(17.6,58.06,9,[5])
 carRow(17.6,63.16,3,[])
 // 0182、0188、0925。南门东边的枣红棚跟着墙线转折，东端一小跨是蓝板。
 W.part='南门东侧 · 沿墙停车棚'
 face([[-27,.087,70.2],[29,.087,70.2],[46,.087,67.6],[46,.087,73.62],[32,.087,75.59],
  [17,.087,80.96],[4,.087,83.2],[-27,.087,85.68]],'#7e7e80','asphalt')
 coveredParking(-11.29,82.13,.087,12,[0,1,2,3,4,6,7,9,10,11],true)
 coveredParking(14.29,78.68,.2,8,[0,2,3,4,5,7],true)
 coveredParking(34.92,73.04,.227,8,[0,1,2,4,6],true,true)
 W.part='东门北侧 · 河堤停车位'
 at(159.66,-47.26,-.174,()=>{
  pad(0,-2.34,57,12.73,.088,'#bfb9ab','stone',1.1)
  mark(0,-2.34,57,12.73,'#d6d1c2',1.3,1)
  carRow(-26.25,0,21,[0,3,6,9,11,14,16,19])
 })
 W.part='第二实验楼 · 棚下停车位'
 // 弯道从碑前经过，棚口铺灰色硬地，白边线外留出转身的余地。
 pad(-85.66,60.71,5.93,8.38,.097,'#b3afa6','stone')
 pad(-107.9,63.5,43.51,20.58,.086,'#b1aca2','concrete')
 pad(-110.62,49.04,43.53,17.68,.093,'#aaa69f','concrete')
 pad(-111.6,39.07,18.97,2.19,.106,'#c3bfb6','concrete')
 strip([[-89,61],[-89,68],[-87.53,71]],3.34,.091,'#b1aca2','block')
 pad(-73.1,66.71,21.52,5.39,.092,'#bbb7ad','stone')
 coveredParking(-107.83,60.7,.04,14,[0,1,3,4,6,8,9,10,11,12])
 coveredParking(-72.74,66.785,0,8,[0,1,2,3,5,6])
 labRemnant()
 trackStage()
 W.rand=saved
}
