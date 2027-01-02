import {W,at,box,beam,block,cyl,ell,face,mark,medallion,pad,seg,shadow,sign,zone} from '../world.js'
import {PI,rng} from '../data.js'
import {petalLamp} from '../fitness.js'
import {tree} from '../landscape.js'
import {sheet} from './forms.js'

function farmSign(){
 const brown='#855744',dark='#54242b',gold='#d19a39'
 for(const s of [-1,1]){
  box(s*1.072,1.308,0,.124,2.616,.125,brown,'wood')
  box(s*1.072,.038,0,.38,.115,.35,'#e7e1d9','stone')
 }
 block(0,0,2.27,.196,2.681)
 box(0,2.641,0,2.394,.127,.159,brown,'wood')
 box(0,1.143,0,2.116,.101,.117,brown,'wood')
 box(0,1.88,0,2.063,1.389,.085,'#f8f5ed','cream')
 medallion(0,2.302,.058,.374)
 sign('香樟农场',0,1.925,.059,1.21,.322,dark)
 sign('脚下有泥  身上有汗  眼里有光',0,1.596,.056,1.862,.175,gold,'',0,'sans')
 sign('在实践中成长　　在劳动中收获',0,1.347,.055,1.365,.112,'#493a34','',0,'sans')
 // 手绘牌角的樟叶和果实用色片勾出，字与校徽仍使用校内文字和徽章材质。
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(.808-.166*j),y=2.558-.037*j
   for(let i=0;i<4-j;i++){
    const dx=s*(.044+(i%2)*.038),a=x+(i%2?1:-1)*s*.037,b=y-i*.094
    face([[a,b,.053],[a-dx,b-.043,.053],[a-dx*.68,b-.102,.053],[a+.012,b-.062,.053]],
     ['#758d3d','#32754d','#659c45'][(j+i)%3],'trim')
   }
  }
 }
 for(const [x,y] of [[.77,2.361],[.636,2.306],[.915,2.266]])ell(x,y,.067,.047,.045,.017,'#e78d3a','trim')
 shadow(0,0,3.7,.632,.56,.086)
}

export function sapling(x,z,h=5.72){
 const n=W.trees.length
 tree(x,z,h,'sapling')
 if(n===W.trees.length)return
 at(x,z,0,()=>{
  for(const a of [0,2*PI/3,4*PI/3])beam([Math.cos(a)*.652,.041,Math.sin(a)*.652],[0,1.598,0],.04,'#765741','bark',5)
  cyl(0,1.445,0,.105,.128,'#3f4538','bark',.105,7)
  cyl(0,.457,0,.102,.898,'#dfd8ca','bark',.092,7)
  shadow(0,0,1.6,1.15,.28,.078)
 })
}

function fieldBins(){
 const jade='#377354'
 box(0,2.154,-.624,3.275,.12,1.172,'#3a4841','metal')
 box(0,1.384,-.872,3.016,1.068,.082,'#e8e6d8')
 for(const x of [-1.485,1.485])box(x,1.099,-.857,.092,2.2,.094,'#303835','metal')
 for(let i=-1;i<=1;i++){
  const x=.826*i
  sheet(x,1.565,-.817,.704,.191,'#9fcdba')
  for(let j=0;j<4;j++)sheet(x,1.39-j*.066,-.815,.62,.026,'#929d92')
  box(x,.574,0,.68,.957,.612,jade,'paint')
  box(x,1.076,0,.726,.115,.679,'#21593b','paint')
  box(x,.976,.331,.171,.055,.042,'#91a894')
  for(const s of [-1,1])beam([x+s*.338,.142,-.257],[x+s*.28,.142,-.257],.136,'#292f31','metal',8)
 }
 sign('垃圾分类',0,1.573,-.804,.624,.15,'#184c35','',0,'sans')
 block(0,-.224,3.127,1.453,2.23)
}

export function farm(){
 W.part='生活区 · 香樟农场'
 const rnd=rng(4156)
 // 以食堂外弯和寝室之间的岔路为参照，畦数和地块轮廓按场地留白推定。
 at(-175.913,-318.073,.38,()=>{
  pad(0,0,9.21,6.143,.054,'#b77e57','ground',1.936)
 })
 at(-174.042,-318.637,.619,farmSign)
 zone('farm',-183.67,-326.97,23.3,13,.74)
 at(-183.226,-327.163,.302,()=>{
  pad(0,0,23.847,14.023,.044,'#ae7452','ground',1.92)
  mark(0,0,23.847,14.023,'#c99469',1.5,1.92)
  for(const s of [-1,1])for(let i=0;i<10;i++){
   const x=s*5.789,z=(i-4.5)*1.259
   box(x,.098,z,10.236,.176,.815,i%2?'#b86f4a':'#ac643d','ground')
   for(const k of [-1,1])face([[x-5.117,.187,z+k*.394],[x+5.117,.187,z+k*.394],[x+5.117,.046,z+k*.584],[x-5.117,.046,z+k*.584]],'#a06542','ground')
   if((i+s+1)%3===0)for(let j=0;j<19;j++){
    const u=x+(j-9)*.526,y=.189+rnd()*.076
    ell(u,y,z,.163,.115,.194,j%2?'#83a543':'#617e32','hedge','tiny')
    ell(u-.06,y+.057,z+.08,.068,.116,.08,'#b6cb61','hedge','tiny')
   }
  }
  // 低矮地垄可横穿。
  for(const s of [-1,1]){
    beam([s*11.348,.092,-6.64],[s*11.348,.092,6.69],.047,'#33383c','metal')
    cyl(s*11.348,.31,6.69,.027,.622,'#4e4c46','metal')
    beam([s*11.348,.62,6.69],[s*11.348,.62,6.834],.029,'#bfbfc1','metal')
  }
 })
 at(-168.726,-320.209,.91,fieldBins)
 for(let j=0;j<16;j++){
  const x=-195+j*2.063
  cyl(x,1.023,-338,.051,2.063,'#416448','metal')
  if(j<15)face([[x,0,-338],[x+2.063,0,-338],[x+2.063,2.02,-338],[x,2.02,-338]],'#12573e','cyclone',[[0,0],[4,0],[4,4],[0,4]])
 }
 block(-179.527,-338,31,.105,2.04)
 petalLamp(-178.396,-316.913,4.72)
 for(const [x,z] of [[-176.814,-319.177],[-171.426,-319.759],[-164.886,-323.446],[-160.901,-326.258]])sapling(x,z,5.84)
}

// 球架背后的护坡有一段浅色格梁，格子里能看到红土和稀疏草丛。
function bankGrid(a,b,point,span){
 const col='#bfa682',rows=6,columns=Math.round(span/2.51)
 const atGrid=(u,v,depth)=>{
  const edge=a.map((x,k)=>x+(b[k]-x)*u)
  const p=point(edge,.162+.812*v)
  p[0]+=depth
  return p
 }
 face([atGrid(0,0,.049),atGrid(0,1,.049),atGrid(1,1,.049),atGrid(1,0,.049)],'#986444','ground',[[0,0],[0,3],[9,3],[9,0]])
 for(let i=0;i<=rows;i++){
  const v=i/rows
  face([atGrid(0,v-.008,.117),atGrid(0,v+.008,.117),atGrid(1,v+.008,.117),atGrid(1,v-.008,.117)],col,'stone')
 }
 for(let j=0;j<=columns;j++){
  const u=j/columns
  face([atGrid(u-.0025,0,.123),atGrid(u-.0025,1,.123),atGrid(u+.0025,1,.123),atGrid(u+.0025,0,.123)],col,'stone')
  if(j===columns)continue
  for(let i=0;i<rows;i++)if((i+2*j)%4){
   const [x,y,z]=atGrid(u+.48/columns,(i+.4)/rows,.143)
   ell(x,y,z,.273,.378+(j%3)*.072,.57+(i%3)*.131,['#736440','#828343','#625536','#69774b'][(i+j)%4],'hedge','tiny')
  }
 }
}
// 随围栏走势分段收坡。坡脚和坡顶的折线共用节点，避免拐角出现漏缝。
export function cutBank(){
 W.part='运动区 · 山侧挡坡'
 const rim=[[-248.2,-156,3.25],[-243.9,-175,8.7],[-239.4,-209,10.06],[-234.48,-232,12.17],[-225.6,-266,11.24],[-217.1,-286,9.82],[-202.16,-310.8,8.16],[-196.34,-326,7.19],[-193.81,-347,4.36],[-188.426,-363,1.05]]
 const point=([x,z,h],f)=>[x-h*.683*f-.35,h*f-.067,z-h*.262*f]
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i],span=Math.hypot(b[0]-a[0],b[1]-a[1])
  seg(a,b,l=>block(0,0,l+.17,.446,Math.max(a[2],b[2])))
  for(const [m,n,c] of [[0,.496,'#9b9b91'],[.496,.514,'#b5b6a7'],[.514,1,'#a8a697']]){
   face([point(a,m),point(a,n),point(b,n),point(b,m)],c,'stone',[[0,m*a[2]],[0,n*a[2]],[span,n*b[2]],[span,m*b[2]]])
  }
  if(i===2)bankGrid(a,b,point,span)
  const count=Math.ceil(span/5)
  for(let j=0;j<count;j++){
   const v=j/count,p=a.map((u,k)=>u+(b[k]-u)*v),top=point(p,1)
   beam(point(p,.035),point(p,.994),.061,'#828475','stone',5)
   ell(top[0],top[1]-.352,top[2],3.16,1.34+(j%3)*.59,3.442,['#58723b','#6d7833','#78834c'][j%3],'canopy','tiny')
  }
  const u=point(a,1),v=point(b,1)
  face([u,v,[v[0]-8,-.07,v[2]],[u[0]-8,-.07,u[2]]],'#779543','grass')
 }
 // 篮球场沿校道一侧的支架树和路灯，避开两扇网门。
 for(const z of [-173,-183,-197,-209,-224,-233])sapling(-137.655,z,5.887)
 for(const z of [-178.3,-212.66,-230.28])petalLamp(-137.354,z,5.165)
 for(const x of [-180.307,-166.643,-156.784])sapling(x,-238.68,5.443)
}