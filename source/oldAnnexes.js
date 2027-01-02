import {W,at,box,face,wall,pad,mark,seg,shadow,beam,strip,block} from './world.js'
import {trackStage} from './trackStage.js'
import {PI,rng,gateNorth,oldWalls} from './data.js'
import {eastFrontage,eastBlock,southBlock} from './eastFrontage.js'
import {labRemnant} from './wallRelics.js'
import {riverCourt} from './riversideCourt.js'
import {car} from './landscape.js'

function carRow(x,z,spaces,occupied,angle=0){
 at(x,z,angle,()=>{
  const w=2.51*spaces
  for(let i=0;i<=spaces;i++)pad(i*2.51,0,.085,5.16,.118,'#eeece0','line')
  for(const s of [-1,1])pad(w/2,2.54*s,w,.084,.118,'#eeece0','line')
  for(const i of occupied)car((i+.5)*2.51,0,i%2?0:PI)
 })
}
// 第二实验楼转向南面可见两片车棚，汽车沿棚脊排开。立柱落在隔位线上。
// 南门西侧共用一根长脊，两边向外排水。车位数量和后排车辆为推演。
function coveredParking(x,z,angle,n,occupied,south=false,blueEnd=false,double=false){
 at(x,z,angle,()=>{
  const w=2.51*n,iron='#596368',sheet='#b0a5a0',r=double?5.36:2.68
  mark(0,0,w,2*r,south?'#873e3d':'#ae8880',3.26)
  pad(0,0,w,2*r,.103,south?'#727478':'#b3aca3',south?'asphalt':'concrete')
  shadow(0,0,w+.49,2*r+.47,.63,.136)
  const front=double?-2.68:0
  carRow(-w/2,front,n,[])
  if(double)carRow(-w/2,2.68,n,[1,3,4,7,8])
  const finishes=['#d2d5d7','#46535e','#e6e5e0','#babcc0','#52565b']
  for(const i of occupied)at((i+.5)*2.51-w/2,front,i%4===0?PI:0,()=>{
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
 // 5377 地坪有纵横分缝和不同深浅的水泥补块。
 for(let i=0;i<4;i++)for(let j=0;j<7;j++){
  const x=47+4.6*i,z=-94.36+4.61*j
  const shade=['#a4a39d','#b4b3ac','#aba9a2','#aeafa9'][(i+3*j+j*i)%4]
  // 东北角沿河岸斜墙收口。
  const [[u,v],[p,q]]=oldWalls.bank.slice(1,3)
  const bank=t=>v+(t-u)*(q-v)/(p-u)+.18
  const top=z+.013,bottom=z+4.597,left=x+.012,right=x+4.588
  const limit=t=>u+(t-v-.18)*(p-u)/(q-v)
  if(bank(left)>=bottom)continue
  const edge=Math.min(right,limit(bottom))
  const pts=[[left,Math.max(top,bank(left))]]
  if(limit(top)>left&&limit(top)<edge)pts.push([limit(top),top])
  pts.push([edge,Math.max(top,bank(edge))],[edge,bottom],[left,bottom])
  face(pts.map(([a,b])=>[a,.083,b]),shade,'concrete')
 }
 W.part='南门西侧 · 敞开车棚'
 // 0193、0921：二实遗墙与门房间是整片水泥坪，靠车道为红顶长棚，贴街另有一道窄棚。
 face([[-83.97,64.16],[-51.47,64.16],[-51.47,86],[-55.97,92.45],[-70.13,88.16],[-83.97,86.28]]
  .map(([x,z])=>[x,.096,z]),'#b5b3aa','concrete')
 coveredParking(-70.38,73.11,0,10,[0,1,3,5,6,7,9],true,false,true)
 at(-71.77,84.18,-.091,()=>{
  const w=21.36
  mark(0,0,w,2.68,'#8d5047',3.24)
  for(let j=0;j<48;j++){
   const x=w*(j/48-.5),u=x+w/48
   face([[x,2.64,-1.34],[u,2.64,-1.34],[u,2.97,1.34],[x,2.97,1.34]],j%3?'#894841':'#98584e','metal')
   beam([x,2.651,-1.34],[x,2.981,1.34],.014,'#c78d81','metal',5)
  }
  for(const s of [-1,1]){
   const h=s<0?2.605:2.935
   box(0,h,1.33*s,w,.08,.088,'#8e6e62','metal')
   for(let i=0;i<=5;i++)wall(w*(i/5-.5),1.26*s,.072,.079,h,'#656662','metal')
  }
 })
 W.part='综合楼南面 · 停车场'
 pad(5.32,60.83,82,19.86,.081,'#7e7e80','asphalt',2)
 mark(5.32,60.83,82,19.86,'#c5c5c2',1.35,2)
 carRow(-32.4,58.06,19,[])
 carRow(-32.4,63.16,19,[])
 carRow(17.6,58.06,9,[5])
 carRow(17.6,63.16,3,[])
 // 0182、0188、0925。南门东边的枣红棚跟着墙线转折，东端一小跨是蓝板。
 W.part='南门东侧 · 沿墙停车棚'
 face([[-32.69,.087,69.72],[29,.087,70.2],[46,.087,67.6],[46,.087,73.62],[32,.087,75.59],
  [17,.087,80.96],[4,.087,83.92],[-28.36,.087,92.4],[-32.69,.087,85.92]],'#7e7e80','asphalt')
 coveredParking(-12.34,85.13,.256,12,[0,1,2,3,4,6,7,9,10,11],true)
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
 coveredParking(-107.83,60.7,.04,14,[0,1,3,4,6,8,9,10,11,12])
 labRemnant()
 trackStage()
 W.rand=saved
}
