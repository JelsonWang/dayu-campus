import {roundBed,squareBed} from './treeBeds.js'
import {pingPong} from './tableTennis.js'
import {fortStairs,eastFacade} from './fortStair.js'
import {exerciseYard} from './exerciseYard.js'
import {frontWells,westGrove} from './guangFront.js'
import {meiStone} from './art/meiStone.js'
import {gardenCarving,hewnStone} from './art/stoneCarving.js'
import {tallMagnolia,magnolia,avenueFlowers} from './flowerBeds.js'
import {W,polyMark,random as R,choose,pos,loc,at,mark,lineMark,block,curb,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,wall,zone,medallion} from './world.js'
import {TAU,PI,D,rng,oldCourt,courtWash,courtBanyan,courtRowX,ground,trackSite} from './data.js'
import {tree,smallTree,planter,hedge,bench,flowerbed,lamp,rowTrees} from './landscape.js'
import {pavilion,brickHouse,schoolAxis,dimensions,diningFront,dormStreet,yardLawn} from './dimensions.js'
import {fortressWall} from './historicWall.js'
import {repeat} from './interior.js'
import {inscription} from './art/inscription.js'
import {pavilionScript} from './art/oldPlaques.js'
const iron='#5d6667',field='#a6ac6d',wood='#79533e',bark='#70523c',terracotta='#ba6957',slate='#545d62',pale='#ede8d7',red='#a4392d'
function ancient(x,z,lean,h,thick=.78,well=true,wide=false){
 // 老樟树的树干带白灰、外露树根和向外倾斜的粗枝。树冠沿四周分叉而非竖直排列。
 const seed=rng(Math.round((x+200)*121+(z+50)*17))
 const base=[x,.16,z],low=[x+lean*.236,1.59,z+.163],trunk=[x+lean*1.357,h*.261,z-.336]
 let paint='#e4e1d1',color=choose(['#634633','#835b3c','#6b5340'])
 beam(base,low,thick*1.16,paint,'bark',14,thick*.94)
 beam([low[0],low[1]-.145,low[2]],trunk,thick*.965,color,'bark',14,thick*.821)
 ell(...trunk,.91*thick,1.143*thick,.88*thick,color,'bark')
 for(let j=0;j<11;j++){
  let a=j*2.398+.166
  beam([x+.148*lean,well?1.136:.879,z+.1],[x+Math.cos(a)*(1.12+.8*seed()),.205,z+Math.sin(a)*1.621],thick*(well?.53:.419),paint,'bark',8,.081)
 }
 for(let j=0;j<(wide?15:9);j++){
  let a=j*2.404+.5*seed(),u=Math.cos(a),v=Math.sin(a)
  let d=h*(wide?.346+.119*seed():.298+.265*seed())
  let branch=[trunk[0]+u*.334*d,h*(.317+.13*seed()),z+v*d*.306]
  let high=[trunk[0]+u*.752*d,h*(.518+.231*seed()),z+v*d*.681]
  let leaf=[trunk[0]+u*d,h*(.581+.288*seed()),z+v*d]
  const bend=p=>{let d=p[2]-z;if(!wide&&d>0)p[2]=z+3.54*Math.tanh(d/4.8);return p}
  bend(high);bend(leaf)
  beam(trunk,branch,thick*.633,color,'bark',9,thick*.431)
  beam(branch,high,thick*.432,bark,'bark',9,thick*.236)
  beam(high,leaf,thick*.236,color,'bark',7,.054)
  ell(...branch,thick*.445,thick*.523,thick*.488,bark,'bark')
  let end=[high[0]+3.01*v,high[1]+h*.158,high[2]-2.667*u]
  bend(end)
  beam(branch,end,thick*.248,bark,'bark',8,.075)
  for(let [k,p] of [leaf,high,end].entries()){
   let c=choose(['#6b8b38','#698745','#4e733d','#547538','#658b3a','#799446'])
   let size=h*(.153+.062*seed())
   ell(...p,size*1.26,size*.899,size*1.163,c,'canopy','crown'+(j%3),a)
   for(let q=0;q<4;q++){
     let m=a+q*1.51
     item('plane','leaves',choose(['#64832d','#638b39','#62833c','#88a649']),[p[0]+Math.cos(m)*size,p[1]-.54*size,p[2]+Math.sin(m)*size],[size*1.51,size*1.44,1],-m+PI/2)
   }
  }
 }
 ell(trunk[0],h*.81,trunk[2],h*.317,h*.203,h*.302,'#638b39','canopy','crown2')
 W.trees.push([x,z,wide?13.25:h*.498])
 if(wide){
  const {side,base,rise}=courtBanyan,top=base+rise
  squareBed(x,z,side,side,base,top,{width:.264,radius:.075,rim:'#d0c6b5',wall:'#948778',soil:'#786045',recess:.075})
  // 分块压顶和白灰根颈。气根沿着树干收进方坛，不伸到路面。
  for(const s of [-1,1])for(const t of [-1,0,1]){
   const a=s*(side/2-.132),b=t*side/4
   box(x+a,top+.001,z+b,.258,.003,.013,'#968a7e')
   box(x+b,top+.001,z+a,.013,.003,.258,'#968a7e')
  }
  for(let i=0;i<8;i++){
   const a=i*TAU/8+.11,u=Math.cos(a),v=Math.sin(a)
   const p=(d,t,k)=>[x+d*u-t*v+lean*k*.2,k,z+d*v+t*u]
   const root=p(1.13+.09*Math.cos(i*2.47),.17,1.56)
   beam(p(1.52+.22*Math.cos(i*4.1),0,top-.13),root,.192,paint,'bark',8,.088)
   beam(root,p(1.08,-.08,3.67),.079,color,'bark',8,.116)
   beam(p(1.08,-.08,3.67),p(.71,.24,5.6),.117,color,'bark',8,.174)
  }
  block(x,z,side,side,top)
  mark(x,z,side,side,'#c9bfae',3)
  mark(x,z,side-.53,side-.53,'#8b7658',3.1)
 }else if(well){
  roundBed(x,z,2.28,.116,.476,{width:.21,segments:42,rim:'#caa589',wall:'#ad896e',soil:'#85865b',mat:'grass'})
 }
 curb(x+lean*.22,z+.073,thick*1.29,4.87)
 shadow(x,z,wide?24:8.55,wide?23:7.463,.893,.379)
 if(!wide)mark(x,z,4.348,4.348,'#8caa6b',3,2.15)
}
function rock(x,z,w,h,d,txt='',a=0){
 at(x,z,a,()=>{
   const color=choose(['#928675','#b0a98b','#beb094','#99896f'])
   if(txt)return hewnStone(w,h,d,txt,2)
   ell(0,h*.482,0,w*.563,h*.663,d*.54,color,'stone','rock2')
   block(0,0,w*.954,d*.971,h+.127)
   shadow(0,0,w*1.985,d*2.48,.868,.202)
 })
}
export function eastGarden(){
 // 校友圈注在最后一排车棚以东，长轴指向梅国楼。石块数量与大小为估算。
 W.part='梅国楼后 · 弯道景石'
 const saved=W.rand
 W.rand=rng(19232023)
 at(122.06,-33.34,.094,()=>{
  pad(0,0,3.18,8.26,.138,'#bdb5a2','pebble')
  mark(0,0,3.18,8.26,'#b4a891',3,1.46)
  rock(-.22,-3.39,1.47,.89,1.18)
  rock(.22,-1.65,2.12,1.73,2.19)
  rock(-.43,.47,1.66,1.02,1.63)
  rock(.39,2.58,2.38,1.39,1.79)
  rock(-.42,3.61,1.24,.54,.89)
 })
 W.part='梅国楼东 · 红字景石和树丛'
 meiStone()
 // 楼端花带衔接景石矮座，石右保留食堂路口的视线。窄高树冠的树种未确认。
 squareBed(128.47,-16.16,1.92,9.28,.115,.427,{width:.11,rim:'#b4a998',soil:'#655943'})
 block(128.47,-16.16,1.89,9.18,.52)
 for(let i=0;i<15;i++){
  const z=-11.96-i*.596
  ell(128.53,.59,z,.805,.368,.531,i%3?'#739045':'#657c35','hedge','bush')
  if(i%3===1)ell(128.69,.909,z,.577,.51,.588,i%2?'#663d39':'#619336','hedge','bush')
 }
 tree(126.74,-25.11,15.6,'pop')
 tree(128.77,-27.82,14.9,'pop')
 for(const [x,z,h,r] of [[128.59,-20.32,3.77,1.26],[127.13,-21.83,5.71,1.74],[127.56,-23.73,6.69,1.77],[128.91,-25.04,3.33,.816]]){
  beam([x,.071,z],[x+.124,h*.787,z],.128,bark,'bark',7,.056)
  block(x,z,.225,.225,h)
  for(let j=0;j<17;j++){
   const a=j*2.4,v=r*(.91-j*.019),y=h*(.33+j*.042)
   ell(x+v*Math.cos(a),y,z+v*Math.sin(a),r*.45,r*.397,r*.43,
    ['#4a702c','#6b8738','#568235'][j%3],'canopy','crown'+j%3,a)
  }
  for(let i=0;i<9;i++){
   const a=i*2.4,v=r*(i>6?.24:.66)
   ell(x+v*Math.cos(a),h*(.42+i*.062),z+v*Math.sin(a),r*.721,h*.226,r*.679,
    ['#3f6b30','#64833a','#476f2d'][i%3],'canopy','crown'+i%3,a)
  }
 }
 W.rand=saved
}
export function shadeCourt(){
 W.part='丽泽楼北 · 香樟庭院'
 // 0233、0235：北边两个圆角接宿舍横路，白线在中轴两侧各自转弯。
 const start=dormStreet.z+dormStreet.width/2
 for(const [l,r] of [[-75.75,-45.6],[-38.4,-7.22]]){
  const outline=rounded((l+r)/2,(start-21.64)/2,r-l,-21.64-start,1.34)
  face(outline.map(([x,z])=>[x,.145,z]),'#d6d0be','pebble')
  pad((l+r)/2,-32.31,r-l-.54,20.08,.152,'#819359','grass',1.2)
  mark((l+r)/2,-32.31,r-l-.54,20.08,'#94a96f',2.2,1.2)
  const corners=[...arc(l+1.34,start+1.34,1.34,PI,PI*1.5,7),...arc(r-1.34,start+1.34,1.34,-PI/2,0,7)]
  strip(corners,.116,.179,'#faf7e8','line')
  for(const x of [l+1.67,r-1.67]){
   pad(x,start-.18,.81,.34,.143,'#555754','metal')
   for(let j=-3;j<=3;j++)pad(x+j*.099,start-.18,.039,.29,.155,'#333634','metal')
  }
 }
 // 从院门一直铺到北穿堂。只有白边线在横向车道处断开。
 const end=dimensions.li.z-dimensions.li.depth/2,width=7.2
 pad(schoolAxis,(end+diningFront)/2,width,end-diningFront,.169,'#797c7a','asphalt')
 lineMark([[schoolAxis,diningFront],[schoolAxis,end]],width,'#fcfbef',2.4)
 for(const side of [-1,1]){
  const z=start+1.34
  pad(schoolAxis+side*width/2,(z+end)/2,.116,end-z,.18,'#f5f2e6','line')
 }
 ancient(-34.956,-28.69,.914,16.5,.768)
 ancient(-54.36,-29.14,-1.154,17.638,.822)
 zone('tree',-34.94,-27.9,25.66,11.224,14.17)
 for(let [x,z] of [[-23.65,-23.24],[-49.193,-36.317],[-59.12,-36.39],[-35.51,-36.166],[-65.86,-28.4]]){
   roundBed(x,z,1.52,.136,.413,{width:.16,rim:'#bc9b82',soil:'#849e62',mat:'grass',segments:24})
   tree(x,z,R(5.7,10.6))
   if(x===-49.193)planeTreePlaque(x,z)
 }
 // 0239 东草坪内侧的白色平顶小屋。用途、进深与背面的开口尚待确认。
 const x=-27.35,z=-28.94,w=3.28,d=9.64
 box(x,1.81,z,w,3.34,d,'#ebeae3','cream')
 box(x,3.49,z,w+.12,.109,d+.12,'#83827b','tar')
 for(const s of [-1,1]){
  box(x+s*(w-.12)/2,3.68,z,.14,.39,d,'#d9d8ce','cream')
  box(x,3.68,z+s*(d-.12)/2,w-.24,.39,.14,'#d9d8ce','cream')
 }
 block(x,z,w,d,3.88)
 mark(x,z,w,d,'#ded9ca',4)
 // 东侧方穴在卵石地上错开，西侧连池留有一段斜切的步道。
 const saved=W.rand
 W.rand=rng(233239)
 for(const [x,z,h] of [[-9.1,-50.9,6.1],[-11.63,-48.84,5.3],[-13.84,-52.05,5.9],[-17.59,-53.63,6.4],[-23.9,-53.89,8],[-29.56,-53.72,6.3],[-32.18,-49.43,6.1]]){
  squareBed(x,z,1.43,1.43,.13,.238,{rim:'#c3b295',soil:'#876f50',recess:.046})
  tree(x,z,h,'sapling')
 }
 for(const [x,z] of [[-10.45,-25.1],[-15.32,-23.94],[-20.38,-23.98],[-10.41,-31.4],[-10.36,-37.3],[-11.52,-42.4],[-15.8,-44.14],[-16.3,-47]]){
  const r=z< -43?1.21:2.17
  cyl(x,1.04,z,.106,1.86,bark,'bark')
  block(x,z,.286,.286,1.86)
  ell(x,r+.95,z,r,r*.95,r,'#597835','hedge','bush')
  ell(x+.23,r+1.27,z,r*.9,r*.88,r*.91,'#6a903f','hedge','bush')
 }
 // 0230 俯视与宿舍楼 1 全景交叉核对。靠路一条短池，后排绕着方台折回，树下留出走道。
 const beds=[
  rounded(-65.05,-53.43,9.54,1.88,.41),
  rounded(-54.7,-53.43,9.88,1.88,.5),
  [...arc(-64.13,-51.39,5.46,0,PI/2,10),[-64.13,-47.91],[-61.69,-47.91],[-61.69,-51.39]],
  rounded(-68.47,-48.68,4.44,5.48,.69)
 ]
 for(const [j,path] of beds.entries()){
  if(j===2){
   // 内凹处不能用扇形填充。两条直边围出方台的缺口。
   const corner=path.at(-2)
   face([corner,path.at(-1),...path.slice(0,-2)].map(([x,z])=>[x,.172,z]),'#91865d','grass')
  }else face(path.map(([x,z])=>[x,.171,z]),'#837954','grass')
  strip([...path,path[0]],.209,.294,'#dddace','stone')
 }
 box(-63.53,.42,-49.63,1.051,.547,.972,'#d7d3c7','stone')
 block(-63.53,-49.63,1.051,.972,.69)
 for(const [u,v] of [[-61.23,-48.51],[-66.74,-53.48],[-68.15,-47.48]])tree(u,v,6.85,'sapling')
 for(const u of [-65.59,-57.31])cycad(u,-40.79,1.12)
 for(const k of [-1,1]){
  const u=schoolAxis+k*5.74
  for(let j=0;j<9;j++)ell(u+.33*k*(j%2),.62,-39.8+j*1.79,1.36,.66,1.17,j%3?'#577534':'#718b44','hedge','bush')
 }
 W.rand=saved
 hedge(-30.95,-37.31,13.319,1.442,.58)
 hedge(-55.943,-37.62,12.632,1.031,.611)
}
function planeTreePlaque(x,z){
 // 丽泽楼北侧，西边长椅前的小树。牌面朝向北面的路。
 at(x,z,PI+.206,()=>{
  W.part='丽泽楼北 · 法国梧桐'
  const y=1.54
  for(const k of [-1,1]){
   beam([k*.108,y+.332,.089],[k*.201,y+.098,.237],.008,'#655648','metal',5)
   beam([k*.108,y+.332,.089],[k*.073,y+.332,-.214],.007,'#655648','metal',5)
  }
  box(0,y,.217,.614,.296,.03,'#e7e5dd','flat')
  box(0,y,.235,.606,.287,.009,'#fffefa')
  sign('法国梧桐',0,y-.005,.244,.526,.15,'#151514','',0,'sans')
  for(const k of [-1,1])ell(k*.201,y+.101,.247,.012,.012,.007,'#535854','metal')
 })
}
function gardenRoof(){
 const count=6
 for(let k=0;k<count;k++){
   let a=k*TAU/count,b=(k+1)*TAU/count
   const p=(a,d,y)=>[Math.cos(a)*d,y,Math.sin(a)*d]
   let prev=null
   for(let i=0;i<=8;i++){
    let t=i/8,d=.012+3.657*t,h=3.44+1.69*(1-t)**2.12
    let row=[]
    for(let j=0;j<=12;j++){
     let u=j/12,r=2*Math.abs(u-.5)
     row.push([d*((1-u)*Math.cos(a)+u*Math.cos(b)),h+.963*(r*t)**3.52,d*((1-u)*Math.sin(a)+u*Math.sin(b))])
    }
    if(prev)for(let j=1;j<=12;j++){
      face([prev[j-1],row[j-1],row[j],prev[j]],j%2?'#a55039':'#b36242')
      if(j<12)beam(prev[j],row[j],.047,'#cc7651','flat',6)
    }
    if(prev)beam(prev[0],row[0],.098,'#944032')
    if(i===8)for(let j=0;j<12;j++){
      beam(row[j],row[j+1],.074,'#a72824')
      if(j)beam(row[j],[row[j][0]*1.035,row[j][1]-.028,row[j][2]*1.035],.069,'#d45343','flat',7)
    }
    prev=row
   }
   let [x,y,z]=p(a,2.63,0)
   cyl(x,1.844,z,.144,3.184,'#ad3432','flat',.134,14)
   cyl(x,.395,z,.194,.418,'#b1987f','stone',.185,10)
   block(x,z,.322,.323,3.659)
   for(let [y,w,h,c] of [[2.85,.172,.117,'#cc9a5b'],[3.114,.166,.434,'#273669'],[3.385,.192,.106,'#148083']])cyl(x,y,z,w,h,c)
   const ca=(a+b)/2
   at(0,0,PI*.5-ca,()=>{
    const z=2.277
    box(0,3.451,z,2.737,.157,.255,'#1e3e76')
    box(0,3.134,z,2.403,.538,.137,'#823736')
    for(let s of [-1,1]){
     box(0,3.134+s*.269,z,2.52,.105,.184,'#30517f')
     box(0,3.134+s*.223,z+.086,2.421,.022,.034,'#dbaf76')
     box(s*1.123,3.134,z+.096,.037,.437,.027,'#d6b36d')
     box(s*1.026,3.134,z+.097,.067,.421,.052,'#b17052')
     beam([s*1.238,2.635,z],[s*.847,2.879,z],.052,'#197575','flat',7)
    }
    // 正面匾额按实拍从右向左描摹，两侧梁下是扇面彩绘。
    if(k===1){
     box(0,3.32,z+.086,2.12,.151,.042,'#243778')
     box(0,2.958,z+.086,2.12,.153,.042,'#34654e')
     inscription(0,3.14,z+.074,1.16,.293,.018,0,pavilionScript)
     for(let i=-6;i<=6;i++){
      const x=i*.143
      ell(x,2.954+.039*Math.cos(i*1.43),z+.116,.056,.028,.012,i%2?'#f6d077':'#93c8cb')
      box(x,3.351,z+.116,.039,.051,.016,'#e4b46b')
     }
    }else for(let i=-1;i<=1;i++){
      const c=i*.567
      box(c,3.137,z+.078,.371,.272,.032,k%2?'#235d76':'#8b2d32')
      for(let n=0;n<5;n++){
       const angle=n*TAU/5
       ell(c+.073*Math.sin(angle),3.138+.073*Math.cos(angle),z+.106,.054,.047,.017,'#efd59c')
      }
      ell(c,3.135,z+.119,.044,.048,.023,'#e3a650')
    }
    for(let n=-5;n<=5;n++)box(n*.202,2.867,z+.108,.083,.041,.021,n%2?'#e8b677':'#4f9c99')
    beam([0,3.425,.1],[0,3.382,3.192],.078,'#8b3428','flat',7)
   })
   beam(p(a,2.5,3.44),p(a,3.554,4.17),.093,'#233957','flat')
   beam(p(a,3.536,4.187),p(a,3.74,4.628),.086,'#c7423a','flat',7,.04)
   if(k!==1&&k!==4)at(0,0,PI/2-ca,()=>{
    box(0,.736,2.227,2.62,.129,.47,'#873932','wood')
    box(0,1.344,2.494,2.825,.109,.119,'#993f39','wood')
    for(const x of [-.93,.93])box(x,.498,2.22,.172,.428,.344,'#76362e')
    for(let j=-7;j<=7;j++)beam([j*.161,.777,2.307],[j*.171,1.32,2.494],.031,'#a04a44','wood',6)
    block(0,2.275,2.64,.51,1.386)
   })
 }
 cyl(0,5.206,0,.172,.425,'#9a3730','flat',.081,10)
 ell(0,5.397,0,.106,.114,.106,'#c45942')
}
function pool(x,z){
 at(x,z,0,()=>{
  const edge=(t,rad,y)=>{let r=rad*(1+.098*Math.sin(5*t));return [Math.cos(t)*r,y,Math.sin(t)*r*.79]}
  for(let i=0;i<50;i++){
   let a=i*TAU/50,b=(i+1)*TAU/50
   face([edge(a,3.504,.147),edge(a,3.504,.657),edge(b,3.504,.657),edge(b,3.504,.147)],'#898b8a')
   face([edge(a,3.504,.655),edge(a,3.18,.655),edge(b,3.18,.655),edge(b,3.504,.655)],pale)
   face([edge(a,3.18,.657),edge(a,3.18,.482),edge(b,3.18,.482),edge(b,3.18,.657)],'#49769e')
   face([edge(a,3.512,.492),edge(a,3.512,.649),edge(b,3.512,.649),edge(b,3.512,.492)],'#6283ab')
   face([[0,.486,0],edge(a,3.19,.486),edge(b,3.19,.486)],'#5f9da4','water')
  }
  for(let i=0;i<8;i++){
   let a=TAU*i/8,r=R(.26,1.75),h=R(1.031,2.371)
   ell(Math.cos(a)*r,h*.513+.35,Math.sin(a)*r*.794,.683,h*.637,.505,choose(['#665249','#64574b','#826957']),'stone','rock2',a)
  }
  block(0,0,6.735,5.46,2.92)
  mark(0,0,6.939,5.494,'#82a8a7',3,2.714)
 })
}
// 校友确认景石在怀朴大道南侧、图书馆北面。树荫下的具体间距按两侧空地估算。
function libraryStones(){
 W.part='图书馆北 · 景石'
 for(const [x,w] of [[-55.64,15.36],[-29.82,13.96]]){
  pad(x,16.73,w,6.17,.135,'#b0ab99','stone',2.24)
  pad(x,16.73,w-.38,5.79,.159,'#d4cbb5','pebble',2.05)
  mark(x,16.73,w,6.17,'#d0c8ae',2.3,2.24)
 }
 rock(-30.57,17.58,3.166,2.071,1.871)
 rock(-35.36,16.38,1.773,.568,.879)
 rock(-49.22,17.93,1.833,.812,.986)
 // 景石落在卵石坪中线，背面留出绕西梯到水写台的通道。
 rock(-51.68,16.61,3.548,2.415,1.483,'饮水思源',PI-.58)
 gardenCarving(-60.28,16.57,.784)
 // 从光华楼东端过街，树池前能看到一高一低两块粗面石，后面接卵石步道。
 // 西北角临路面在全景放大后能辨出竖排「武漢大學」。保留另一面原有的行书石。
 W.part='图书馆西北 · 武漢大學题石'
 at(-71.63,13.74,-.26,()=>{
  pad(0,0,5.7,6.76,.136,'#b1a593','stone',1.38)
  pad(0,0,5.46,6.51,.153,'#d2c5ac','pebble',1.25)
  mark(0,0,5.7,6.76,'#c9bea5',2.3,1.38)
  at(-.71,-1.49,PI+.79,()=>hewnStone(1.41,1.59,.92,'武漢大學'))
  at(-.13,.69,PI+.55,()=>hewnStone(1.66,2.01,1.26,'',1))
  at(.12,2.62,.34,()=>hewnStone(.94,.41,.68,'',1))
 })
 W.part='图书馆北 · 景石'
 squareBed(-73.97,7.01,2.16,1.77,.136,.278,{width:.108,radius:.18,rim:'#cc9972',soil:'#748749',mat:'grass'})
 for(let i=0;i<12;i++){
  const a=i*2.4
  ell(-73.97+Math.cos(a)*.53,.357,7.01+Math.sin(a)*.347,.316,.19,.25,chooseLeaf(i/12),'hedge','bush',a)
 }
 for(const [x,z,r] of [[-71.87,8.26,1.424],[-69.68,8.24,1.336],[-67.97,8.58,1.52]]){
  cyl(x,.197,z,r,.224,'#ce9973','stone',r,22)
  cyl(x,.531,z,r-.1,.728,'#567831','hedge',r-.09,22)
  ell(x,.897,z,r-.079,.224,r-.084,'#74973c','hedge','bush')
  curb(x,z,r-.08,1.025)
 }
 rock(-33.08,17.86,1.321,.668,.857)
 rock(-25.39,16.15,1.621,.939,.855)
}
// 3652、3654：南门廊右手有双球灯，灯杆两侧悬有红边宣传牌。
function libraryLamp(x=-35.51,z=45.78,avenue=false){
 at(x,z,0,()=>{
  const metal='#9c9c8a'
  cyl(0,1.97,0,.058,3.87,metal,'metal',.047,9)
  for(const s of [-1,1]){
   const pts=[[0,3.72],[.11,3.46],[.33,3.36],[.57,3.42],[.69,3.61],[.69,3.78]]
   for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],[u,v]=pts[i]
    beam([s*x,y,0],[s*u,v,0],.026,metal,'metal',6)
   }
   cyl(s*.69,3.77,0,.103,.075,metal,'metal')
   ell(s*.69,3.995,0,.218,.227,.218,'#f5eac0','light')
   box(s*.351,2.41,0,.622,1.237,.05,'#ac4d46')
   box(s*.351,2.41,.027,.57,1.142,.012,'#e9ebe1')
   for(let j=0;j<7;j++)box(s*.351,2.86-j*.115,.038,j?.39:.46,.032,.012,j?'#8d9893':'#ae5d51')
  }
  if(avenue)W.flares.push([[x,3.995,z],8.4])
  block(0,0,.13,.13,4)
 })
}
// 图书馆南面，全景右侧的苏铁藏在矮篱后。用折面做弯曲的羽叶，露出中脊。
function cycad(x,z,size){
 const point=(a,d,h,w=0)=>[
  x+size*(d*Math.cos(a)-w*Math.sin(a)),.46+size*h,z+size*(d*Math.sin(a)+w*Math.cos(a))
 ]
 cyl(x,.45+size*.39,z,.19*size,.8*size,'#765235','bark',.145*size,9)
 for(let j=0;j<22;j++){
  const a=j*2.4,t=j/22,reach=1.21-.68*t
  const mid=u=>point(a,u*reach,.78+u*(1.36+.49*t)-u*u*(1.55-.84*t))
  for(let k=0;k<9;k++){
   const u=k/9,v=(k+1)/9,p=mid(u),q=mid(v)
   const width=.155*(1-u**3),dy=.059*size
   for(const s of [-1,1]){
    const edge=point(a,(u+.13)*reach,(q[1]-.46-dy)/size,s*width)
    face([p,q,edge],s<0?'#365c27':j%3?'#659539':'#88a63c')
   }
  }
 }
}

// 丽泽楼对面，夹道绿篱随路口圆角收边，留出两侧景石与中间的白线。
function northBeds(){
 const rand=rng(3434)
 for(const s of [-1,1]){
  const x=schoolAxis+s*8.4,z=10.4
  squareBed(x,z,6,5.58,.128,.344,{radius:1.51,rim:'#cab89f',soil:'#776448'})
  mark(x,z,5.85,5.39,'#64834b',3,1.45)
  block(x,z,5.34,4.88,.78)
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
   if(Math.abs(i)+Math.abs(j)>6)continue
   const u=x+i*.578+.13*rand(),v=z+j*.67+.11*rand()
   const h=.29+rand()*.13
   ell(u,.254+h,v,.498,h,.503,chooseLeaf(rand()),'hedge','bush',i+j)
  }
 }
}
const chooseLeaf=t=>t<.27?'#486c32':t<.67?'#587e39':'#6c913c'
// 0297、0815、0831：两条砖径从南侧弯道旁穿过草坪，向北汇到假山池。
function westLawn(){
 const lawn=[[-75.6,41.2],[-62.46,41.2],[-60.85,47.29],[-62.05,52.7],[-61.36,58.33],[-71.6,58.33],...arc(-71.6,54,4.33,PI/2,PI,10).slice(1)]
 face(lawn.map(([x,z])=>[x,.129,z]),'#81a554','grass')
 polyMark(lawn,'#98b875',2.58)
 strip([...lawn,lawn[0]],.24,.143,'#b38568','block')
 const paths=[
  [[-71.6,58.3],[-71.34,55.67],[-70.6,53.19],[-69.31,50.12],[-69.13,48.68],[-69.36,47.25],[-70.4,45.19],[-71.86,43.47],[-72.31,41.32]],
  [[-63.65,58.3],[-63.78,55.16],[-63.69,52.44],[-63.01,49.44],[-62.18,47.74],[-60.41,46.7],[-57.32,46.51],[-54.77,47.69]]
 ]
 paths.push([[-69.36,47.25],[-67.53,45.26],[-65.31,45.11],[-62.18,47.74]])
 for(const [i,path] of paths.entries()){
  strip(path,1.58,.15+i*.004,'#aa7157','block')
  strip(path,1.21,.158+i*.004,'#dac3a7','paving')
  lineMark(path,1.39,'#d8b197',2.67)
 }
 strip([...arc(-71.6,54,4.55,PI,PI/2,12),[-48.17,58.55]],.115,.165,'#f5efe3','line')
 strip([[-52.6,61.4],[-49.8,61.4],...arc(-49.8,66.4,5,-PI/2,0,12).slice(1)],.113,.156,'#dfbb76','line')
}
// 0139、0141、0824。用斑马线两端和馆角比对，树荫下的砖径按可见段接续。
function libraryEastGarden(){
 const saved=W.rand,part=W.part
 W.rand=rng(139824)
 W.part='图书馆东 · 林间砖径'
 const rim='#d4d1c4',brick='#bc7759'
 function lawn(x,z,w,d,r){
  pad(x,z,w,d,.128,'#74934c','grass',r)
  mark(x,z,w,d,'#91ad71',2.48,r)
 }
 function well(x,z,side,soil){
  squareBed(x,z,side,side,.119,.301,{rim,width:.14,soil})
  mark(x,z,side,side,soil,3.33,.085)
 }
 lawn(-24.12,14.27,29.24,17.54,.85)
 lawn(-14.04,32.95,9.08,30.7,1.18)
 lawn(-16.61,44.11,14.22,8.38,1.09)
 // 两只白边方池露红土。靠横道的细树在圆池里，池与路沿相切。
 for(const x of [-19.17,-26.36])well(x,7.03,1.98,'#b86d4d')
 const fork=[-15.51,13.89],turn=[-23.62,7.74]
 const paths=[
  [[-9.46,10.47],[-12.52,12.61],fork,[-17.07,15.94],[-18.97,19.33],[-20.85,20.84],[-23.13,21.16],[-25.17,19.42]],
  [fork,[-17.98,12.84],[-20.06,11.49],[-22.07,9.62],turn,[-23.68,5.39]],
  [turn,[-23.47,10.13],[-23.14,12.23],[-23.67,14.96]]
 ]
 for(const [i,path] of paths.entries()){
  strip(path,1.29,.151+.004*i,brick,'block')
  lineMark(path,1.29,'#d89f76',3.32)
 }
 for(const [x,z,w,h,d] of [[-15.71,6.75,.76,.46,.59],[-16.44,10.21,1.19,.94,.92],[-17.65,15.21,.88,.56,.56],[-12.82,17.04,.83,.48,.61]]){
  at(x,z,R(-1,1),()=>hewnStone(w,h,d,'',h>.6?1:0))
 }
 // 0140 的两只红土池以西，双球灯紧邻低石。旧全景中的临时展板不复设。
 libraryLamp(-29.43,6.59,true)
 at(-28.52,6.62,-.34,()=>hewnStone(.91,.433,.67,'',1))
 at(-22.39,6.37,.18,()=>hewnStone(1.28,.49,.64,'',2))
 // 林间分岔南侧有一排低伏粗石，石隙被矮灌木覆盖。
 at(-20.26,15.05,-.46,()=>hewnStone(2.47,.731,1.014,'',1))
 for(const [x,z] of [[-20.96,14.61],[-21.31,14.92],[-19.22,15.4],[-18.83,15.69],[-29.64,8.45],[-30.33,8.54],[-31.02,8.53],[-31.61,8.82]]){
  ell(x,.402,z,.613,.374,.503,chooseLeaf(R()),'hedge','bush',x)
 }
 const tx=-10.71,tz=15.26
 tree(tx,tz,7.2,'sapling')
 roundBed(tx,tz,1.16,.128,.3,{rim,width:.13,soil:'#856446',segments:24})
 mark(tx,tz,2.32,2.32,'#ad956e',3.2,1.16)
 cyl(tx,.72,tz,.191,1.12,'#e3dfcc','bark',.148,10)
 // 两侧树冠沿南北路延伸。让主干避开砖径、图书馆转角和综合楼西窗。
 for(const [x,z,h,style='camphor'] of [
  [-19.88,16.53,9.3],[-14.8,21.28,10.2],[-12.36,27.18,11.5],[-14.24,34.7,12.1],
  [-11.49,41.78,9.5],[-13.55,46.28,7.16,'elaeocarpus'],
  [3.03,47.09,7.31,'elaeocarpus']
 ])tree(x,z,h,style)
 // 南侧白边绕过灯杆和转角，留出亭前往东的横向车道。
 const west=[[-9.5,11.18],[-9.5,47.22],...arc(-10.58,47.22,1.08,0,PI/2,8).slice(1),[-14.04,48.3]]
 const east=[[11.08,5.5],...arc(2.59,6.91,1.41,-PI/2,-PI,8),[1.18,18.38],[-.77,21.21],[-.77,38.49],[1.18,41.4],...arc(2.69,46.79,1.51,PI,PI/2,9),[10,48.3]]
 for(const pts of [west,east])strip(pts,.126,.15,'#f2efe3','line')
 for(const x of [-10.46,2.33])libraryLamp(x,47.14)
 const bend=[[-9.57,18.28],[-11.62,18.28],...arc(-11.62,19.54,1.26,-PI/2,-PI,7).slice(1),[-12.88,23.21]]
 strip(bend,.179,.233,rim,'stone')
 for(let j=0;j<7;j++){
  const z=19.34+j*.82
  ell(-11.42,.54,z,1.16,.61,.91,chooseLeaf(R()),'hedge','bush',j)
 }
 block(-11.42,21.8,2.11,5.51,1.05)
 W.part='综合楼西北角'
 // 0141 至 0143。方池在横道外分作两段，中间的空隙通到林下。
 pad(6.4,12.74,10.41,14.52,.119,'#91694e','pebble',1.42)
 mark(6.4,12.74,10.41,14.52,'#b89979',2.5,1.42)
 for(const [x,z,h,style='elaeocarpus'] of [
  [2.33,9.46,7.3],[2.52,14.79,7.9],[2.87,17.06,6.3,'sapling'],
  [6.08,6.74,7.8],[8.25,6.78,6.86,'sapling']
 ]){
  tree(x,z,h,style)
  well(x,z,1.94,'#856344')
 }
 // 照片只露出浅青色板墙和锈蚀的浅色薄顶，未据此假定用途或门位。
 const x=3.44,z=19.27
 box(x,1.44,z,3.12,2.7,2.39,'#74a3a1','metal')
 for(const s of [-1,1]){
  box(x+s*1.571,1.44,z,.066,2.71,2.43,'#719997','metal')
  for(const t of [-1,1])box(x+s*1.56,1.44,z+t*1.2,.09,2.71,.082,rim,'metal')
 }
 box(x,2.826,z,3.42,.118,2.66,'#d3c4a4','metal')
 for(let i=-8;i<=8;i++){
  const u=x+i*.193,d=R(.49,2.25)
  box(u,2.899,z,.033,.039,2.64,'#ded1b5','metal')
  box(u+.088,2.89,z+R(-.17,.17),.154,.021,d,i%3?'#b66a43':'#c58b68','metal')
 }
 block(x,z,3.16,2.42,2.9)
 mark(x,z,3.42,2.66,'#aa9276',4)
 pad(.226,29.85,1.98,17.29,.122,'#846b4e','grass')
 mark(.226,29.85,1.98,17.29,'#91ad71',2.5)
 for(let j=0;j<7;j++){
  const v=22.16+j*2.48,h=R(.51,.78)
  ell(.137,h*.81,v,.706,h,.779,chooseLeaf(R()),'hedge','bush',j)
  block(.137,v,1.21,1.39,h*1.8)
 }
 W.rand=saved
 W.part=part
}
export function libraryGarden(){
 libraryStones()
 W.part='图书馆庭院'
 // 航拍可见挑檐下的门廊、门前水池及东侧林间小亭，保留中轴的连续步行空间。
 const {x,z}=pavilion
 pad(schoolAxis,49.56,54.8,19.33,.083,'#d7d4c7','stone',2.41)
 pad(schoolAxis,63.22,8.28,40.24,.137,'#858582','asphalt')
 // 3434：北入口的白边线延伸至两座侧拱的外缘。
 pad(schoolAxis,14.15,9.98,18.65,.137,'#858582','asphalt')
 for(const side of [-1,1]){
  const edge=schoolAxis+side*4.029
  pad(edge,63.22,.109,40.24,.148,'#f2f1e5','line')
  pad(schoolAxis+side*4.89,14.15,.109,18.65,.148,'#f2f1e5','line')
  const u=schoolAxis+side*5.49
  hedge(u,45.39,2.46,3.45,.84,0,true)
  // 3652 和图书馆全景都拍到了东低西高的两丛绿篱。
  const rand=rng(3652+side)
  for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
   const h=side>0?.31+rand()*.05:.45+rand()*.24
   const color=side>0?(rand()>.4?'#99b642':'#81a531'):chooseLeaf(rand())
   ell(u+j*.461,.35+h,43.92+i*.427,.414,h,.397,color,'hedge','bush',i+j)
  }
 }
 cycad(schoolAxis+5.9,44.31,1.14)
 cycad(schoolAxis+5.39,46.32,.98)
 cycad(schoolAxis+6.22,46.65,.7)
 libraryLamp()
 // 3652 的白线从绿篱旁直达门廊，水池收在西侧树池之前。
 pool(-51.48,48.4)
 planter(x+1.84,z-3.25,10.62,9.46,3.18,0,false)
 at(x,z,0,()=>{
   cyl(0,.157,0,3.401,.277,'#cbbb9f','stone',3.252,6)
   gardenRoof()
   box(0,.152,3.077,2.62,.162,.69,'#d2c4aa','stone')
   zone('pav',0,0,6.197,6.19,4.63)
   mark(0,0,5.195,5.195,'#b95846',4,2.18)
 })
 // 亭西侧的校区平面图，按实拍示意道路、教学楼和跑道。
 at(x-5.34,z+.45,0,()=>{
  for(const u of [-1.04,1.04])cyl(u,1.19,0,.04,2.31,'#b5bbbc','metal')
  box(0,1.773,0,2.41,1.687,.104,pale)
  sign('大余中学校园平面图',0,2.412,.062,1.832,.153,'#963a33')
  box(0,1.625,.062,2.148,1.223,.022,'#a0c578')
  box(0,1.427,.08,2.114,.081,.023,'#626663')
  for(const u of [-.65,-.18,.28,.724]){
   box(u,1.426,.093,.049,.687,.021,'#626663')
   for(const y of [1.249,1.614])box(u-.186,y,.102,.308,.137,.026,'#e2e0d9')
  }
  box(-.534,2.015,.084,.635,.319,.034,'#b16c55')
  box(-.534,2.015,.104,.543,.235,.024,'#74914a')
  block(0,0,2.41,.12,2.62)
 })
 for(let [u,v] of [[-28.86,46.12],[-18.43,45.41],[-18.4,47.83]]){
   tree(u,v,R(9.15,13.3))
 }
 // 3416：校园平面图背后到亭侧是连续的灌木，前方留出入口。
 for(const [u,v,r,h] of [[-29.64,48.43,1.44,.68],[-28.02,47.14,1.16,.78],[-25.81,45.89,1.42,1.1],[-23.82,45.32,1.46,.86],[-21.51,45.38,1.63,1.23],[-19.82,48.99,1.38,.81],[-18.55,49.62,1.34,.63]]){
  ell(u,.16+h*.53,v,r,h*.7,r*.79,'#5f813d','hedge','bush')
 }
 for(let u of [-57.332,-30.81]){
   flowerbed(u,10.72,6.85,1.116)
   hedge(u,11.69,6.68,.834,.693)
 }
 // 石身落在砖台上，最下方的「人」不可沉入台座。
 at(0,0,0,()=>rock(-16.2,47.8,3.129,2.843,1.472,'立德树人',-.867),.622)
 at(-16.2,47.8,-.867,()=>block(0,0,3.725,2.112,.736))
 box(-16.2,.388,47.8,3.725,.695,2.112,'#9a6554','block',-.867)
 // 图书馆门前的卵石空地、石桌和相邻的樟树树池。
 pad(-54.87,55.62,13.67,5.74,.131,'#b68b6d','pebble',.61)
 westLawn()
 ancient(-59.54,52.12,-1.024,13.4,.576,false)
 ancient(-56.97,51.84,.71,14.5,.528,false)
 ancient(-52.26,54.19,.914,15.34,.63,false)
 for(let [u,v,r] of [[-58.24,51.43,3.48],[-52.256,54.188,2.163]]){
  const top=.131+.43
  roundBed(u,v,r,.131,top,{segments:40,width:.214,rim:'#cbc9bd',soil:'#996b51'})
  curb(u,v,r,top)
 }
 // 石桌只在西边老樟树下。小亭和平面图前留作通道。
 {
  const u=-55.5,v=56.9
  box(u,.512,v,.392,.742,.429,'#aba9a6','stone')
  box(u,.927,v,1.548,.11,1.13,'#b9b8b3','stone')
  block(u,v,1.38,1.38,1.08)
  for(let n=0;n<4;n++){
   const tx=u+Math.cos(n*1.57+.36)*1.26,tz=v+Math.sin(n*1.57+.36)*1.26
   if(n===2){
    cyl(tx,.365,tz,.167,.445,'#a3a7a4','stone',.137,9)
    cyl(tx,.59,tz,.202,.069,'#bdbfbb','stone',.197,12)
   }else{
    box(tx,.356,tz,.291,.445,.322,'#8f928e','stone')
    box(tx,.571,tz,.346,.059,.372,'#aaa8a5','stone')
   }
   block(tx,tz,.4,.4,.642)
  }
 }
}
// 体育场南端。两幅卫星图上，窄长屋顶在跑道和篮球场之间，西隔小路是乒乓区。
// 外墙高度、切角和窗口深度由地面照片估算。
function brickFacade(width,openings){
 const brick='#d4beaa'
 wall(0,0,width,.43,4.72+oldCourt.drop,brick,'agedBrick',-oldCourt.drop)
 box(0,5.29,0,width,1.14,.43,brick,'agedBrick')
 box(0,6.72,0,width,.68,.43,brick,'agedBrick')
 box(0,7.27,0,width,.42,.45,'#969790','stone')
 box(0,7.52,0,width+.034,.107,.514,'#747776','stone')
 let start=-width/2
 for(const [x,w] of openings){
  const left=x-w/2
  box((start+left)/2,6.12,0,left-start,.52,.43,brick,'agedBrick')
  box(x,6.12,-.193,w,.52,.052,'#292d29')
  box(x,5.835,.046,w+.126,.079,.519,'#a7a696','stone')
  box(x,6.412,.041,w+.173,.093,.492,'#88887d','stone')
  start=x+w/2
 }
 box((start+width/2)/2,6.12,0,width/2-start,.52,.43,brick,'agedBrick')
 for(let i=1;i<width-1;i+=2.613)box(i-width/2,5.096,.219,.171,.162,.018,'#383e3a')
}
// 0914、0924、0930：跑道到老墙之间是疏林地，格架沿绿篱布置。
function bendGarden(){
 W.part='田径场南弯 · 藤架与疏林'
 const height=(x,z)=>ground(x,z,'old')
 at(-30,-141,-.49,()=>{
  const steel='#bfc7c1'
  for(let i=-8;i<=8;i++){
   box(i,2.69,0,.048,.051,4.09,steel,'metal')
   if(i%4===0)for(const z of [-2,2]){
    box(i,1.307,z,.087,2.73,.087,'#738873','metal')
    block(i,z,.119,.119,2.72,-.1)
   }
  }
  for(let i=-2;i<=2;i++)box(0,2.647,i,16.12,.058,.064,steel,'metal')
 },height(-30,-141))
 const rand=rng(924)
 for(let i=-12;i<=12;i++){
  const x=-29+i*1.14,z=-133+i*.59
  for(let j=0;j<3;j++){
   const v=z+j*1.31
   ell(x,height(x,v)+.49,v,1.27,.72+rand()*.37,1.11,j===0?'#657b3d':'#536934','hedge','bush',rand())
  }
 }
 for(const [x,z] of [[-44,-143],[-38,-150],[-26,-149],[-18,-143],[-14,-134],[-9,-143],[-5,-128],[1,-136],[7,-126],[10,-134],[15,-120]]){
  const y=height(x,z)
  tree(x,z,5.5+rand()*2.6,'pruned')
  ell(x,y+.031,z,2.04,.126,1.45,'#a77958','ground','rock2',rand()*3)
  ell(x+1.9,y+.16,z-.42,.56,.37,.48,'#918b7e','stone','rock2',rand()*3)
 }
 // 0878 河堤脚的一排树，以及其后的窄竹篱。沿跑道轴线排，逐点取地面。
 const {x,z,angle}=trackSite
 at(x,z,angle,()=>{
  for(let v=-48;v<=60;v+=6)tree(42.8,v,5.9+rand()*1.39,'elaeocarpus')
  for(let v=-52;v<=68;v+=1.7){
   const [u,t]=pos(45.7,v),h=1.61+rand()*.8
   ell(45.7,height(u,t)+h*.75,v,1.17,h,1.64,rand()<.46?'#748842':'#849a4d','hedge','bush',rand())
  }
 })
}
export function trackCorner(){
 fortressWall()
 const state=W.rand
 W.rand=rng(6191)
 tree(-73.6,-139.6,10.6,'camphor')
 tree(-69.8,-137.3,8.7,'camphor')
 bendGarden()
 W.rand=state
 W.part='水城古城墙 · 烽火台'
 const {x,z,angle,width:w,depth:d}=brickHouse
 at(x,z,angle,()=>{
  // 0897、0900 从上面能看到整个平顶，树冠来自台东的院墙边。
  const cut=1.18
  pad(0,0,w-.14,d-.14,.025,'#91897a','stone',cut)
  for(let side=0;side<4;side++)at(0,0,side*PI/2,()=>{
   const half=(side%2?d:w)/2,front=(side%2?w:d)/2
   const width=2*(half-cut)+.18
   at(0,front-.214,0,()=>side===1?eastFacade(width,brickFacade):brickFacade(width,side%2?[[-4.61,1.29],[.94,1.36]]:[[.96,1.37]]))
   at(half-cut/2-.15,front-cut/2-.15,PI/4,()=>brickFacade(cut*Math.SQRT2+.03,[[0,1.105]]))
  })
  block(0,0,w-.48,d-.48,7.45)
  mark(0,0,w,d,'#868783',4,1.12)
  shadow(0,0,w+5,d+6,.78,.139)
  fortStairs()
  W.part='水城古城墙 · 烽火台'
  const random=rng(3609)
  // 水城古城墙全景正对南面。藤蔓成片沿缝攀生，保留上部窄窗。
  const ivy=rng(3398)
  for(let j=0;j<100;j++){
   const y=.28+ivy()*6.63,u=1.22+.22*y+(ivy()-.5)*(1.84+.69*Math.sin(y))
   if(y>5.54&&u<1.95)continue
   ell(u,y,d/2+.071,.156+ivy()*.267,.15+ivy()*.28,.091,chooseLeaf(ivy()),'hedge','bush')
  }
  for(const [origin,height,lean] of [[1.45,6.61,.9],[2.73,4.97,-.72],[2.85,2.46,-.91],[-3.27,1.4,.63]]){
   let u=origin
   for(let i=0;i<height*11;i++){
    const y=i/11,t=y/height,v=origin+t*lean+.161*Math.sin(y*2)
    beam([u,y,d/2+.036],[v,y+.101,d/2+.036],.019,'#655738','bark',4)
    ell(v+random()*.38-.196,y,d/2+.046,.074+random()*.111,.126,.052,i%2?'#596b39':'#758349','hedge','bush')
    u=v
   }
  }
 })
 exerciseYard(true)
 at(0,0,0,tableTennis,-oldCourt.drop)
}
function tableTennis(){
 W.part='球场旁乒乓区'
 pad(-116.391,-134.416,29.865,8.486,.11,'#af6d61','sport')
 for(let i=0;i<22;i++)for(let j=0;j<6;j++)if((i+j)%2===0)pad(-130.641+i*1.338,-137.638+j*1.291,1.335,1.289,.123,'#e9dfcb','paving')
 exerciseYard()
 pad(-115.55,-137.7,32.1,22.46,.054,'#e1d5c4','paving')
 // 0032 斜拍，靠器械的两排各六张，向舞台依次收为五张和三张。
 pad(-116.1,-156.3,29.6,28.6,.079,'#bdb9b2','concrete')
 mark(-116.1,-156.3,29.6,28.6,'#b9b5ac',3)
 for(const [row,count] of [6,6,5,3].entries()){
  const z=-145.8-row*6.55
  for(let col=0;col<count;col++){
   const x=-127+4.25*col
   pingPong(x,z)
   mark(x,z,1.525,2.74,'#507bb0',3.3)
  }
 }
}
export function sidelines(){
 // 从台阶向宿舍院墙望去，方坛在横路南边，树冠横跨路口。
 W.part='篮球场东侧 · 大榕树'
 ancient(courtBanyan.x,courtBanyan.z,-.47,21.4,1.17,true,true)
 W.part='篮球场东侧树列'
 for(const z of [-60.1,-72.1,-80.8,-89.2,-98.1,-106.6,-114.7]){
  const x=courtRowX(z)
  tree(x,z,z< -85?5.1:11.65,z< -85?'elaeocarpus':'camphor')
  planter(x,z,2.237,2.47,.511)
 }
 for(let [x,z] of [[-150.37,-107.264],[-151.21,-81.351]])bench(x,z,PI)
 // 校友指认用途。0794、0796 露出粉墙转角和两端的浅色台阶，树下的门窗分格按原模型推算。
 W.part='篮球场西侧 · 公厕'
 const {x,z,width:w,depth:d,offset,landing}=courtWash
 at(x,z,PI/2,()=>{
  const c='#d6998b',f=d/2,toe=oldCourt.west-x
  wall(0,0,w,d,3.21,c,'cream')
  mark(0,0,w,d,'#c68d80',4,.114)
  box(0,.26,0,w+.062,.52,d+.087,'#837973','stone')
  box(0,3.295,0,w+.34,.232,d+.45,'#e1b6a5','cream')
  box(0,3.439,0,w-.215,.067,d-.21,'#91867f','stone')
  box(0,3.742,.297,w-6.1,.59,1.371,'#bf998b','cream')
  box(0,4.084,.291,w-5.884,.155,1.693,'#dfd7ce','stone')
  for(const side of [-1,1]){
   const u=side*offset
   pad(u,(f+toe)/2,landing,toe-f,.057,'#b6b6b0','concrete')
   mark(u,(f+toe)/2,landing,toe-f,'#bebdb6',3)
   // 两端各有一段折墙。门往里收，外面可走至檐下，不推断隔间方向。
   wall(u+side*1.93,f+1.34,.207,2.71,2.78,c,'cream')
   wall(u+side*.952,f+2.611,2.15,.187,2.78,c,'cream')
   box(u,2.914,f+1.38,4.35,.213,3.07,'#e7c5b7','cream')
   box(u+side*.74,1.214,f+.072,1.421,2.373,.126,'#414e4e','metal')
   for(let j=-4;j<=4;j++)box(u+side*.74+j*.146,1.203,f+.153,.035,2.3,.06,'#697575','metal')
   box(u-side*.62,1.869,f+.028,.416,.393,.062,'#485d5b')
   sign('公厕',u-side*.62,1.866,f+.066,.335,.169,'#f2ede0','',0,'sans')
   cyl(u+side*2.23,1.627,f+.083,.063,3.24,'#ad9e94','metal')
  }
  for(let i=-4;i<=4;i++){
   const u=i*1.756
   box(u,2.232,f+.043,1.32,.647,.093,'#4c5858','glass')
   for(const t of [-.65,0,.65])box(u+t,2.231,f+.102,.039,.676,.064,'#ccd1c7','metal')
   for(const y of [1.916,2.55])box(u,y,f+.12,1.39,.061,.101,'#dedcd5','stone')
  }
  wall(0,f+1.079,16.32,1.53,.34,'#c69a87')
  hedge(0,f+1.079,16.09,1.294,.77,.19)
  pad(0,(f+toe)/2,16.58,toe-f,.028,'#877760','ground')
 })
}


export function labGarden(){
 W.part='光华楼前小花园'
 frontWells()
 // 主路南侧的树列下有分段绿带。中央留出第二实验楼入口。
 planter(-128.73,10.784,27.215,6.887,2.341,0,false)
 planter(-94.125,10.817,16.729,6.84,2.213,0,false)
 for(const [x,z,scale] of [[-118.732,9.296,2.294],[-120.07,9.712,.984],[-96.945,10.213,1.647]]){
  rock(x,z,scale*1.147,scale,scale*.743)
 }
 for(const [x,z,h] of [[-139.469,11.127,1.315],[-134.247,9.42,.972],[-127.739,9.069,1.335],[-125.033,11.761,.715],[-123.479,11.543,.746],[-122.627,12.793,.796],[-116.467,11.181,1.175],[-97.685,12.492,1.182],[-94.368,9.45,.836],[-88.46,11.19,1.183]]){
  ell(x,.586,z,h*1.313,h*.81,h,'#688040','hedge','crown2',h*.72)
  shadow(x,z,h*3.26,h*2.88,.67,.218)
  block(x,z,1.61*h,h*1.283,h)
 }
 // 篮球场东侧浓密的老树与阶梯。
 for(let [x,z,h] of [[courtRowX(-42.865),-42.865,13.928],[courtRowX(-34.261),-34.261,14.557],[courtRowX(-51.4),-51.4,11.623],[-147.147,-27.104,11.97]]){
  tree(x,z,h)
  roundBed(x,z,1.04,.111,.363,{width:.13,rim:'#bbb3a2',soil:'#889457',mat:'grass',segments:20})
 }
}

// Google Maps 影像以金球和两侧路口配准。对照实拍树池调整斜视和冠幅偏移。
// 每项为 x、z 和估算树高。树种按校友描述分配，连续的树冠无法逐株辨识。
export function canopyGroups(){
 W.part='道路与绿化'
 const camphors=[
  // 舞台北侧三排方池按俯拍定位，见 trackStage。
  [-110,-181,11],[-107,-173,13],[-102,-164,12],
  [-101,-153,13],[-102,-144,12],[-100,-136,11],[-117,-137,11],
  [-128,-138,12],[-133,-148,11],[-131,-157,10],[-141,-132,13],
  [-72,-143,12],[-68.4,-139.8,12],[-71.6,-134.2,14],[-57,-131,11],[-64,-129,12],
  // 球场西缘在中段向西突出，南侧树丛贴着公厕向内回折。
  [-150,-124,13],[-151,-115,13],[-152,-105,14],[-154,-96,13],[-155,-86,11],
  [-157,-76,14],[-158,-67,13],[-151.48,-55.47,13],[-151.68,-48.41,15],[-151.46,-41.72,14],
  [-152.88,-32,12],[-154,-22,12],[-153,-12,13],[-151,-6.8,13],[-149,8,13],[-144,18,12],
  // 丽泽楼后两团树冠之间保留通向宿舍的纵向小路与东西向横道。
  [-51,-42,11],[-71,-35,12],[-62,-35,9],
  [-33,-46,12],[-29,-41,11],[-22,-42,13],[-18.8,-39.72,9],
  [-19,-110,12],[-13.2,-105.8,11],
  // 食堂东侧附房外树荫沿弯道向东门延伸。棚顶留孔的树归车棚模块管理。
  [59,-65.8,9.8],[88.6,-64,12],[95,-68,14],[97,-64,12],
  [105,-58,13],[112,-68,14],[114,-56,14],[122,-59,15],[129,-62,12],
  [135,-54,11],[120,-48.4,12],[129.8,-41.8,14],[127.2,-29.2,12],
  [138.7,-34.95,12],[146.2,-32.9,13],[154.5,-29.6,12],[162.9,-27.7,13],[173,-26,13],[180,-23,11],
  // 第二实验楼前是开敞硬地，综合楼前的白线区域不补树。
  [-144,28,12],[-138,38,12],[-134,47,12],[-136,58,12],
  [-73,29,13],[-73,42,10.5],[-74,52,8.4],
  [-31,47,12],[-16,42,12],[3,44,11],[13,43,10],[36,43,10],[45,46,12],
  [51,57,13],[59.4,53.5,12],[71.9,48.6,14],[87.7,45.9,14],[95.6,28.5,10],[106.4,36.3,11],
  [108,19,14],[120,20,13],[136.83,22.35,10.4],[133,27,14],[136,36.7,13],[145,43,12],
  [145,4.9,10],[159,.46,8.65],[173,1.75,7.29]
 ]
 // 靠球场的树冠来自西角大樟。临中轴的一株在全景里可见低处分叉与气根。
 {
  const x=-50.1,z=-50.61
  tree(x,z,12.5,'banyan')
  for(let j=0;j<6;j++){
   const a=j*TAU/6,u=Math.cos(a),v=Math.sin(a)
   beam([x+u*.37,.31,z+v*.37],[x+u*.72,2.64,z+v*.72],.167,'#635442','bark',7,.112)
   beam([x+u*.72,2.64,z+v*.72],[x+u*2.19,4.61,z+v*2.19],.112,'#635442','bark',7,.068)
  }
  roundBed(x,z,1.58,.115,.462,{width:.206,soil:'#7b745b'})
  curb(x,z,1.58,.462)
 }
 const banyans=[[-138,-141,11],[-75.4,-74,9],[-16,-48,9],
  [117,-31,11],[92,-63,10],[-29,43,11],[99.8,43.4,11],[151,33,9],
  [73,60.1,11.7],[86,57,12.3],[98,54.2,12.8],[109.4,51.5,11.8]]
 const elaeocarpus=[
  // 河堤步道内侧的窄冠树列。
  [-66,-298.5,8],[-63,-295,8],[-60,-289,7],[-57,-283,8],[-54,-277,8],[-52,-272,13],
  [-49,-267,8],[-45,-259,8],[-41,-251,8],[-37,-243,8],[-33,-235,8],
  [-29,-227,7],[-25,-219,8],[-21,-211,8],[-17,-203,8],[-13,-195,8],
  [-9,-187,8],[-5,-179,8],[-1,-171,8],[3,-163,8],[7,-155,8],
  [11,-147,8],[15,-139,8],[20,-131,8],[25,-123,8],[31,-116,8],[39,-109,8],
  [46,-101,8],[55,-92,9],[64,-86,8],[80,-86.5,9],[91,-83,8],[109,-77,8],
  [123,-73,8],[136,-68,8],[149,-63,8],[163,-59,8],[176,-56,8],
  [-133,43,8],[-87,43,8],[-14,-40,7],[-9.26,-35,7],
  [56.3,62,8],[63,62.4,8]
 ]
 const avenue=[
  [-141,10.5,13],[-132,10.2,11],[-122,9.6,12],[-112,10.2,11],[-103,9.4,12],[-93.2,10.8,13],
  [-70,10,13],[-62,11,14],[-53,11.8,13],[-34,10.5,13],[-26,12.4,12.8],[-12.16,7.63,8.8],
  [6.39,9.98,8.9],[13,10.5,10.52],[23,10,11.431],[33,11,11.62],[44,10,11.74],[53,9,12],
  [63,9.4,13],[72,9,12],[...tallMagnolia,19],[92,9.1,13],[103,9.8,13],[113,9.3,11]
 ]
 for(const [x,z,h] of avenue){
  const large=x===6.39
  // 第一实验楼步道口留住树干，只把树池西边退到步道外。
  if(x===-12.16)planter(x,z,2.41,2.68,1.2,0,false)
  else if(x===113)planter(x+.32,z,3.26,3.56,.32,0,false)
  else planter(x,z,large?3.6:3.9,large?2.74:3.56,.32,0,false)
  if(x===tallMagnolia[0])magnolia(x,z)
  else tree(x,z,h,large?'old':'camphor')
 }
 // tree 会检查已有碰撞。植好行道樟再做围绕树干的花坛。
 northBeds()
 // 光华楼对面的行道树在硬地上有分开的浅灰石池，池间保留步道。
 for(const [x,z] of W.trees){
  if(x< -143||x> -85||z<8||z>12)continue
  squareBed(x,z,3.53,3.16,.112,.392,{width:.17,radius:.19,rim:'#c4c2b4',soil:'#8a7c5e'})
  block(x,z,3.53,3.16,.392)
 }
 for(const [x,z,h] of camphors)tree(x,z,h,'camphor')
 westGrove()
 // 外圈浅色铺砖与草坪齐地，只有中央树池挡路。
 // 0864 院心樟树拍摄时已经修枝，仅此处按校友记忆恢复高冠。
 const gardenState=W.rand
 W.rand=rng(864)
 tree(yardLawn.x,yardLawn.z,16.4,'camphor',0,true)
 W.rand=gardenState
 const yardTree=W.trees.find(([x,z])=>Math.hypot(x-yardLawn.x,z-yardLawn.z)<.1)
 if(yardTree){
  const [x,z]=yardTree,{r}=yardLawn
  cyl(x,.11,z,r,.052,'#c6c2b8','paving',r,72)
  cyl(x,.14,z,r-1.24,.026,'#73924f','grass',r-1.24,72)
  for(let k=0;k<72;k++)at(x,z,k*TAU/72,()=>box(0,.14,r-.61,.024,.008,1.216,'#9a978f','stone'))
  mark(x,z,2*r,2*r,'#cecabf',3,r)
  mark(x,z,2*r-2.48,2*r-2.48,'#8fa668',3.1,r-1.24)
  const top=.153+.38
  roundBed(x,z,1.68,.153,top,{soil:'#849461',mat:'grass',width:.16})
  const ring=arc(x,z,2.29,0,TAU,48)
  strip(ring,.103,.162,'#f5f2e6','line',false)
  at(x+1.12,z+.5,-.74,()=>{
   box(0,.779,0,.059,.841,.059,'#8a5733')
   box(0,1.19,0,.491,.287,.051,'#834e31')
   box(0,1.19,.031,.424,.231,.018,'#c2a26e')
  })
  box(x,1.718,z+.441,.241,.363,.051,'#578572')
  for(let i=0;i<4;i++)box(x,1.808-i*.057,z+.471,.166,.018,.016,'#f0ead4')
  curb(x,z,1.68,top)
  mark(x,z,3.32,3.32,'#939563',3,1.66)
 }
 for(const [x,z,h] of banyans)tree(x,z,h,'banyan')
 for(const [x,z,h] of elaeocarpus)tree(x,z,h,'elaeocarpus')
 avenueFlowers()
 libraryEastGarden()
}

function avenueSign(title,x,z,angle,lines){
 W.part=title
 at(x,z,angle,()=>{
  cyl(0,.884,-.061,.038,1.55,'#c2c5c2','metal')
  box(0,1.611,0,1.536,.776,.043,'#e2e6e7')
  box(0,1.824,.025,1.536,.337,.015,'#254578')
  medallion(-.49,1.824,.042,.212,0)
  sign(title,.119,1.824,.044,.979,.217,'#f4f6ed')
  lines.forEach((t,i)=>sign(t,-.701+t.length*.022,1.588-i*.092,.031,t.length*.044,.068,'#234372','',0,'avenue'))
  block(0,0,1.536,.094,2.01)
 })
}

export function avenueDetails(){
 // 守正大道牌的位置由图书馆廊柱和池中景石的相对方位推算。
 avenueSign('守正大道',-47.72,49.64,PI/2,[
   '怀朴寻道，守正出新。孟子有云：“立天下之正位，行天下之大',
   '道。”生于人世，守天下之正道，开未有之大业，吾辈学子孜孜以求',
   '者，岂非此乎？'
 ])
 // 蓝白路牌的文字取自 3404、3405，具体树池按主路照片推定。
 avenueSign('怀朴大道',-54.63,9.51,PI,[
   '“怀朴”即回归本真，摒除外欲杂念，唯有质朴无华之心，方能体悟',
   '天道。秉怀诚朴之心，追寻家国大道，尊重和传承崇高的精神与道德，',
   '完整地继承人类所创造和积累的文明成果，亦指学子当持赤子之心，拂',
   '浮华而守本真。'
 ])
 for(const x of [-132,-104,-64,-23,13,50,79,104]){
  const z=5.96
  cyl(x,.598,z,.277,.961,'#464e50','metal',.295,14)
  for(let k=0;k<12;k++){
   const a=k*TAU/12
   cyl(x+.281*Math.cos(a),.57,z+.281*Math.sin(a),.015,.887,'#2f3637','metal',.015,5)
  }
  cyl(x,1.072,z,.321,.073,'#596061','metal',.325,16)
  cyl(x,1.111,z,.216,.01,'#202525','flat',.216,16)
  block(x,z,.57,.57,1.11)
 }
}
