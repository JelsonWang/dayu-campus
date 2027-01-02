import {W,at,box,cyl,ell,face,seg,strip,pad,shadow,arc} from './world.js'
import {PI,rng,trackWest,bendPoint,oldWalls,eastReturn} from './data.js'
import {schoolAxis} from './dimensions.js'
import {car} from './landscape.js'
import {edgeOf} from './historicWall.js'

// 金球为配准点。道路转角、紧邻校墙的屋顶、城上路对面运动场按卫星图取近似位置。
// 背街的进深、楼层和立面按航拍及校友照片估计，不标注具体住户或商铺。
export function cityBlocks(){
 const r=rng(51087),pick=a=>a[Math.floor(r()*a.length)]
 const plaster=['#e4dbcb','#c6b5a9','#cec7be','#e5e0d3','#c09e8c','#b2b0a9','#e0d2c3']
 const roofs=['#6d6b69','#7c736d','#6d7379','#86827c','#89584b','#6a6a64','#82665c']
 function canopy(x,z,h){
  cyl(x,h*.3,z,.159,h*.61,'#715949','ground',.094,6)
  ell(x,h*.707,z,h*.38,h*.409,h*.421,pick(['#547446','#507543','#66864a','#466947']),'canopy','grove',r()*PI)
 }
 function lane(pts,width,lines=false){
  strip(pts,width,.045,'#938d84','asphalt')
  if(!lines)return
  for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l=>{
   for(const s of [-1,1])box(0,.061,s*width*.446,l,.018,.106,'#e4dfca','line')
   for(let x=2;x<l-2;x+=6.4)box(x-l/2,.059,0,3.2,.017,.148,'#f8d37d','line')
  })
 }
 // 前排按开间刻画，后几排仅保留窗纹、屋脊、晒台及错层。
 function house(x,z,a,w,d,n,near=false,tile=null){
  at(x,z,a,()=>{
   const h=n*3.16,c=pick(plaster),top=tile||pick(roofs),pitch=tile||r()<.48
   box(0,h/2,0,w,h,d,c,near?'cream':'ground')
   box(0,h+.092,0,w+.32,.271,d+.38,top,'slate')
   if(pitch){
    const u=w/2+.23,v=d/2+.22,t=h+.18,y=t+Math.min(d*.18,2.81)
    for(const s of [-1,1]){
     face([[-u,t,s*v],[u,t,s*v],[u-.48,y,0],[-u+.48,y,0]],top,'slate')
     face([[s*u,t,-v],[s*u,t,v],[s*(u-.48),y,0]],c,'cream')
    }
    if(near)box(0,y,0,w-.42,.152,.204,top)
   }else{
    const hu=w*.32,hv=d*.37
    box(-w*.23,h+1.07,d*.21,hu,1.98,hv,c,'ground')
    box(-w*.23,h+2.11,d*.21,hu+.32,.19,hv+.31,r()<.27?'#61859a':top,'slate')
    if(near){
     for(const s of [-1,1]){
      box(s*w*.49,h+.435,0,.19,.479,d,c)
      box(0,h+.435,s*d*.49,w,.479,.19,c)
     }
     if(r()>.47)cyl(w*.3,h+1.124,-d*.24,.787,1.834,'#b6b5a9','metal',.787,10)
     else box(w*.227,h+.689,0,w*.357,.121,d*.654,'#526a7d','metal')
    }
   }
   for(const s of [-1,1]){
    box(s*(w*.5+.014),h*.492,0,.057,h*.853,d*.68,c,'windows')
    const f=s*(d*.5+.05)
    if(!near){
     box(0,h*.51,f,w*.904,h*.893,.133,c,'windows')
     continue
    }
    const bays=Math.max(2,Math.round(w/3.68)),step=w/bays,veranda=r()<.42
    for(let i=0;i<n;i++){
     const y=i*3.16
     for(let j=0;j<bays;j++)box(step*(j-(bays-1)/2),y+1.846,f,step*.617,1.62,.153,'#acb9b9','glass')
     if(i===0){
      box(-w*.186,1.358,f+s*.112,step*.84,2.667,.137,'#686762')
      box(-w*.173,2.815,f+s*.472,w*.476,.207,1.132,pick(['#837060','#ac5f53','#537987']))
     }else if(veranda){
      box(0,y+.048,f+s*.567,w*.919,.191,1.25,'#d4ccbf','stone')
      box(0,y+.591,f+s*1.11,w*.919,.872,.134,'#beb4a6')
      box(0,y+1.082,f+s*1.11,w*.924,.093,.221,'#757776')
      for(const k of [-1,1])box(k*w*.438,y+1.57,f+s*1.08,.189,3.16,.189,c)
     }else if(r()<.66){
      box(w*.111,y+1.489,f+s*.247,.915,.681,.488,'#d9d7c8')
      box(w*.111,y+1.489,f+s*.506,.593,.456,.047,'#6a7476')
     }
    }
   }
   if(near)shadow(0,0,w+4,d+5,.6,.086)
  })
 }
 function row(a,b,d,near=false,small=2,large=5){
  seg(a,b,l=>{
   let cursor=0
   while(l-cursor>6){
    const width=l-cursor<21?l-cursor:8.6+r()*8.5
    house(cursor+(width-l)*.5,(r()-.5)*1.73,(r()-.5)*.111,width,d*(.85+r()*.212),
      small+Math.floor(r()*(large-small+1)),near)
    cursor+=width+.79+r()*1.6
   }
  })
 }
 // 老城屋面之间是窄巷。硬化地面沿校界收边，避免覆盖校内球场。
 function court(pts){
  face(pts.map(([x,z])=>[x,.012,z]),'#b6ab9a','ground')
 }
 court([[-450,-280],[-187,-245],[-148,-173],[-164,-85],[-160,15],[-250,130],[-450,120]])
 court([[-340,14],[-154,34],[-141,74],[-108,98],[-340,200]])
 court([[-340,109],[14,93],[395,27],[404,310],[-340,310]])
 W.part='建桂街 · 沿街民居'
 // 建桂街和校墙共用折点。南门两翼伸至街口，过西侧车棚后人行带放宽为停车坪。
 const wallLine=oldWalls.south.slice(eastReturn.length-1,-2)
 const kerb=[[202,46.52],...wallLine,[-23.8,87.1],[schoolAxis+13.74,92.78],[schoolAxis-13.74,92.78],
  [-70.13,91.6],[-84.8,91.22],[-94.82,91.87],[-117.36,85.11],[-149,73.8],[-197,53],[-242,52]]
 const outside=edgeOf(kerb)
 for(let i=1;i<kerb.length;i++){
  const slab=(a,b,y,c,m)=>face([outside(i-1,a),outside(i,a),outside(i,b),outside(i-1,b)]
   .map(([x,z])=>[x,y,z]),c,m)
  slab(0,.52,.091,'#afa99e','stone')
  slab(.52,5.56,.084,'#aba9a1','concrete')
  slab(5.56,5.85,.081,'#737777','stone')
  slab(5.85,9.84,.09,'#bdb9af','concrete')
  seg(outside(i-1,3.04),outside(i,3.04),l=>{
   for(let u=-l/2+4.4;u<l/2;u+=4.4)box(u,.086,0,.024,.005,5.03,'#84847e')
  })
 }
 // 二实外侧的三角停车带，车辆沿街排列，始终留在墙外。
 const apron=[...oldWalls.west.slice(1,5),[-124.7,82.49],[-117.36,85.11],[-94.82,91.87],[-84.8,91.22],[-70.13,91.6],[-55.74,92.78]]
 face(apron.map(([x,z])=>[x,.074,z]),'#bab6ab','concrete')
 face([[-28.26,.07,92.78],[-23.8,.07,87.1],[-26.85,.07,86.87],[-28.3,.07,86]],'#b5b0a6','concrete')
 const state=W.rand
 W.rand=rng(1928)
 at(-105.87,85.02,-.291,()=>{
  for(let j=-4;j<=4;j++){
   box(2.55*j,.08,0,.078,.01,4.87,'#efede2','line')
   if(j<4&&j!==-2&&j!==2)car(2.55*j+1.275,0,PI)
  }
 })
 W.rand=state
 lane([[-327,-186],[-295,-113],[-298,-40],[-263,60],[-209,139],[-138,180]],6.2)
 lane([[-264,24],[-222,21],[-202,57],[-192,96],[-158,125],[-119,150]],4.6)
 lane([[-278,129],[-214,137],[-167,134],[-57,129],[73,108],[133,93]],3.8)
 lane([[203,45],[197,106],[184,176],[166,281]],12,true)
 lane([[-53,329],[67,258],[188,178],[307,92],[423,16]],18.6,true)
 // 0191、0194、0175。门对面为贴街枣红低棚。一实段的灰瓦矮房紧贴高层住宅。
 row([-172,77],[-125,99],12,true)
 house(-109,102,-.26,20,11,4,true)
 house(-88,105,-.05,17,10,4,true)
 house(-62.9,104.38,-.034,26.8,4.83,1,true,'#954846')
 house(-40.6,104.38,0,16.7,4.81,1,true,'#a94947')
 row([-79,113.7],[-32,113.7],11,true,3,5)
 house(-25,104,.21,11,10,4,true,'#a66755')
 house(-11,101,.148,14,10.6,3,true,'#cebc9b')
 for(const [x,z,w,n] of [[3,97.35,11,4],[14,95.3,9.9,5],[25,92.8,9.6,5],[36,90,10.25,6],[47,88.5,9.68,5]])
  house(x,z,.2,w,10.05,n,true)
 house(58.9,85.89,.18,11.5,9.8,4,true,'#ae6253')
 for(const [x,z,w] of [[72.4,79.74,13],[87.7,76.6,15.6],[104.7,73.51,16.73],[121.8,71.53,14.29]])
  house(x,z,x>114?.066:.197,w,4.81,1,true,'#707b83')
 row([65,90],[126,81],9.8,true,2,4)
 row([133,76],[153,68],9.45,true)
 row([156,64],[191,61],9.5,true)
 row([2,117],[179,91],12)
 for(let j=0;j<6;j++){
  row([-246+j*22,107+j*22],[-96,123+j*20],15)
  row([-89,141+j*23],[j<3?133:206-j*33,125+j*21],17)
 }
 for(let j=0;j<3;j++)row([213,72+j*20],[283-j*25,64+j*20],14)
 for(let j=0;j<7;j++)row([212+j*27,186-j*17],[192+j*27,305],18)
 W.part='球场西侧 · 老城街坊'
 lane([[-262,-210],[-227,-184],[-191,-181],[-141,-160]],4.4)
 lane([[-189,-181],[-207,-83],[-209,-42],[-194,-16],[-221,26]],3.53)
 // 影像可见窄巷紧随校墙。贴墙的路缘、行车面、门前水泥地取同一折线的法向偏移。
 const edge=edgeOf(trackWest)
 const ribbon=(l,r,y,c,mat)=>{
  for(let i=1;i<trackWest.length;i++){
   const pts=[edge(i-1,l),edge(i,l),edge(i,r),edge(i-1,r)]
   face(pts.map(([x,z])=>[x,y,z]),c,mat)
  }
 }
 ribbon(0,.55,.068,'#bebcb3','stone')
 ribbon(.55,4.42,.063,'#898a85','asphalt')
 ribbon(4.42,7.04,.075,'#c5c2ba','concrete')
 lane([edge(trackWest.length-1,2.49),bendPoint(-55,-26)],5.2)
 // 从舞台望向墙外，先是低铁皮顶，再到连续的临街住宅。
 for(const [i,n,roof] of [[4,1,'#905d47'],[5,5,null],[6,4,null],[7,1,'#647f91']]){
  seg(edge(i,12.1),edge(i+1,12.1),length=>{
   const count=i===5?2:1
   for(let j=0;j<count;j++)house(length*((j+.5)/count-.5),0,PI,length/count-.6,10.7,n-j,true,roof)
  })
 }
 row([-211,-202],[-168,-223],11)
 row([-233,-169],[-151,-150],12,true)
 row([-259,-152],[-154,-134],11,true)
 row([-164,-125],[-174,-91],14,true,4,6)
 house(-177,-79,-.318,18.44,17.5,4,true,'#9a5144')
 row([-182,-66],[-189,-16],14,true,3,5)
 row([-176,2],[-172,26],12.3,true)
 row([-164,33],[-164,53],11,true)
 row([-210,36],[-171,39],17)
 for(let j=0;j<4;j++)row([-203-j*21,-124+j*2],[-203-j*21,9+j*8],15)
 for(let j=0;j<5;j++)row([-315-j*27,-95-j*18],[-278-j*27,60+j*18],17,false,3,6)
 for(let j=0;j<4;j++)row([-397,-182-j*37],[-259,-263-j*35],19)
 row([-240,-248],[-209,-218],12)
 row([-264,-187],[-229,-207],12)
 // 远处高层的浅墙、深色竖带和屋顶台阶参考 3397，距离、层数按天际线估计。
 at(-290,-185,.57,()=>{
  for(let i=0;i<4;i++){
   const x=(i-1.5)*14.71,h=51.2+i*1.92
   box(x,h/2,0,14.48,h,16.5,'#d9d3c7','cream')
   box(x,h+1.39,-1.5,9.2,2.76,11,'#686465')
   for(const s of [-1,1]){
    for(let j=0;j<4;j++)box(x,h*(.138+.234*j),s*8.35,12.39,h*.231,.27,'#adacaa','windows')
    for(const k of [-1,1])box(x+k*4.99,h*.511,s*8.57,.79,h*.98,.54,'#59565a')
    box(x,h-1.35,s*8.63,14.63,2.55,.49,'#655f60')
    box(x+6.93,h*.5,s*8.71,.633,h,.791,'#f4efe6')
   }
  }
 })
 for(let i=0;i<15;i++)canopy(-311+i*8.8,-185-i*5.76,8+r()*4)
 for(const [x,z] of [[-121,95],[-88,102],[-41,105],[-32,101],[4,94],[38,92],[78,79],[107,73],[162,62],[183,59]])
  canopy(x,z,6+r()*4)

 // 城上路东侧蓝色操场、内场和两边的长楼。临河一侧沿岸线退让。
 W.part='城上路对面 · 邻校'
 pad(253.3,8.5,86.8,41,.019,'#c9b49c','stone')
 pad(263,19,104,49,.026,'#cabbab','stone')
 at(266,12,-.022,()=>{
  pad(0,0,94,29,.066,'#606c9e','sport',12)
  for(let i=0;i<3;i++){
   let radius=11.98+.91*i
   for(const s of [-1,1]){
    pad(0,s*radius,66,.087,.074,'#c7bcc0','line')
    strip(arc(33*s,0,radius,s>0?-PI/2:PI/2,s>0?PI/2:PI*1.5,18),.078,.076,'#c7bcc0','line',false)
   }
  }
  for(let j=0;j<10;j++)pad(-29+j*4.69,0,4.689,21.4,.077,j%2?'#69864d':'#819653','grass')
  for(const s of [-1,1]){
   pad(-7.9,s*10.46,46.39,.132,.085,'#e8e5d1','line')
   pad(-7.9+s*23.11,0,.13,21,.085,'#e8e5d1','line')
  }
  pad(-7.9,0,.13,21,.085,'#e8e5d1','line')
  strip(arc(-7.9,0,3.36,0,2*PI,20),.085,.086,'#e8e5d1','line',false)
 })
 // 校门航拍和街面全景中的对街白墙、灰勒脚及后退的低楼。
 house(216.27,23,PI/2,24,8.64,2,true)
 at(210.83,24.2,-PI/2,()=>{
  box(0,1.45,0,41.7,2.9,.314,'#e3e1d9','cream')
  box(0,.296,0,41.7,.592,.368,'#878782','stone')
  box(0,2.921,0,41.82,.18,.508,'#874e40','brick')
  for(let j=-4;j<=4;j++)box(j*5.1,1.446,0,.35,2.923,.419,'#cbc7bd','cream')
 })
 house(230.42,-13.7,.012,26,13.8,3,true)
 house(287.25,35.51,-.02,60,12.53,4,true)
 house(242.3,37.9,0,12,5.7,1,true,'#ac5c4b')
 row([326,21],[350,22],10)
 row([372,21],[395,22],10)
 row([329,41],[345,42],12)
 lane([[359,5],[352,39],[347,65]],14,true)
 for(let j=0;j<10;j++){
  const x=318+j*8.2
  if(x<350||x>369)canopy(x,7.44+r()*4,8+r()*4)
 }
 for(const [x,z] of [[213,-28],[222,-24],[231,-24],[243,-22],[254,-16],[262,-14],[273,-10],[211,8],[220,37],[236,45],[249,45]])
  canopy(x,z,5.8+r()*3)
 // 中山南路转角的另一片小球场，与校内球场分开。
 at(166,158,.144,()=>{
  pad(0,0,34,55,.068,'#9e9e86','ground',5)
  pad(0,6,27,37,.079,'#768e53','grass')
  pad(0,-18,26,10,.08,'#c09075','sport')
  for(const s of [-1,1]){
   pad(0,6+s*17.5,25,.129,.088,'#e2e4d4','line')
   pad(12.5*s,6,.129,35,.088,'#e2e4d4','line')
  }
  pad(0,6,25,.123,.088,'#e2e4d4','line')
  strip(arc(0,6,3.9,0,2*PI,24),.088,.087,'#e2e4d4','line',false)
 })
 for(let j=0;j<11;j++)canopy(145-j*.8,125+j*6,6+r()*4)
 // 远景街坊沿道路延伸，留出两条主路的分叉。
 for(let j=0;j<5;j++)row([-388+j*8,179+j*22],[-259+j*11,152+j*22],16)
 for(let j=0;j<6;j++)row([-172+j*5,296+j*23],[-26-j*8,284+j*23],17)
 for(let j=0;j<5;j++)row([67+j*24,285-j*16],[68+j*24,364],14)
 for(let j=0;j<3;j++)row([391+j*21,78-j*9],[379+j*21,286],15)
 W.part='场地'
}
