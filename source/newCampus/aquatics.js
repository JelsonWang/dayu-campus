import {W,at,beam,box,cyl,face,loc,mark,block,pad,shadow,wall,zone} from '../world.js'
import {PI,rng} from '../data.js'
import {sapling} from './farm.js'
import {ballFence} from '../sports.js'
import {petalLamp} from '../fitness.js'
import {milk,terra,glazedDoor,pane,roofName} from './forms.js'

function ladder(x,z,dir){
 at(x,z,dir,()=>{
  for(const s of [-.286,.286]){
   const p=t=>[s,.217+.547*Math.sin(t),-.21-.413*Math.cos(t)]
   for(let i=0;i<8;i++)beam(p(i*PI/8),p((i+1)*PI/8),.028,'#bec6cb','stainless',8)
   cyl(s,.226,-.63,.069,.052,'#b9c1c7','metal')
   cyl(s,.15,.195,.026,.208,'#b9c1c7','metal')
  }
  box(0,.183,.195,.62,.047,.174,'#acb6be','stainless')
  block(0,-.207,.689,.924,.79)
 })
}
function deck(){
 // 室外泳池在红砖门房后。照片只辨得池壁和蓝色池底，保留空池，不模拟游泳。
 const sand='#e1d1af',blue='#6cb4d7',white='#f7f5ed'
 const w=24.1,d=12.45
 pad(0,0,31,20,.064,sand,'paving')
 mark(0,0,31,20,'#dbcbac',2)
 pad(0,0,w,d,.082,blue,'galleryTile')
 mark(0,0,w,d,'#7cbad0',3)
 block(0,0,w+.3,d+.3,1.03)
 for(const s of [-1,1]){
  for(const [offset,width,col,y] of [[.234,.468,white,.274],[.599,.256,'#adb1ac',.226],[2.169,2.903,sand,.222]]){
   box(0,y-.119,(d*.5+offset)*s,w,.238,width,col,'paving')
   box((w*.5+offset)*s,y-.119,0,width,.238,d+7.24,col,'paving')
  }
  for(const x of [-9.968,9.968])ladder(x,d/2*s,s>0?PI:0)
  for(let i=0;i<6;i++){
   const z=(i-2.5)*d/6
   box(s*(w/2+.873),.336,z,.648,.281,.731,'#e7e4d7','stone')
   box(s*(w/2+.873),.491,z,.685,.076,.762,'#527799')
   box(s*(w/2-1),.095,z,.162,.025,.78,'#376d96','line')
   if(s>0)box(0,.095,z,w-1.929,.024,.139,'#396e99','line')
  }
 }
 for(let i=-2;i<=2;i++)box(0,.11,d/6*i,w-.1,.028,.054,'#e4f0f6','line')
}
// 北边的球网与步道之间留一排撑木小树。池边深槽一直通到墙脚的水龙头。
function poolEdge(){
 const random=W.rand
 W.rand=rng(19912)
 for(const x of [-16.658,-8.536,-.901,6.881,13.4])sapling(x,-16.426,5.47+.39*Math.sin(x))
 for(const s of [-1,1]){
  const x=-2+s*17.48
  for(const z of [-12.425,-5.135,2.009])sapling(x,z,5.297+.3*s)
  pad(-2+s*19.867,-3.37,2.42,27.676,.074,'#c8c3b8')
  box(-2+s*18.723,.072,-3.37,.147,.129,27.681,'#c9c7ba','stone')
 }
 pad(-2,-18.438,42.166,2.479,.076,'#bcb6a6')
 box(-2,.073,-17.247,42.166,.126,.151,'#c9c7ba','stone')
 for(const [x,z,wide,deep] of [[-2,-14.662,32.47,1.17],[-2,6.669,32.46,2.41],[-17.931,-4.31,.7,19.563],[13.9,-4.31,.62,19.563]])
  pad(x,z,wide,deep,.161,'#ddd1b8')
 for(const x of [-17.078,13.078]){
  box(x,.225,-3.392,.252,.02,22.489,'#6a7174','metal')
  for(const s of [-1,1])box(x+s*.146,.229,-3.392,.038,.019,22.492,'#adb1ad','metal')
 }
 const x=14.858,z=7.233
 cyl(x,.519,z,.037,.913,'#606d76','metal')
 beam([x,.96,z],[x,.96,z-.239],.036,'#858e92','metal')
 cyl(x,.941,z-.211,.053,.157,'#aebcc1','stainless')
 cyl(x,1.019,z-.211,.031,.087,'#5b4866','metal')
 box(x,1.079,z-.211,.119,.044,.043,'#304487','metal')
 block(x,z-.091,.125,.294,1.112)
 pad(x,6.922,.431,.38,.094,'#6d7174','stone')
 for(let k=-3;k<=3;k++)box(x+k*.057,.103,6.922,.019,.024,.367,'#b4bcc2','metal')
 W.rand=random
}
export function swimmingHall(){
 at(-192,-270,0,()=>{
  W.part='游泳馆'
  zone('pool',-.5,6,39,11,4.48)
  // 南面的低房有四组白框小窗、深色排门、湖蓝色防撞带。
  const width=35.026,depth=7.611,front=15.502
  pad(-1,8,41,20,.069,'#cec4b6','paving')
  mark(-1,8,41,20,'#dbd3bf',1.5)
  at(-1,front-depth*.5,0,()=>{
   wall(0,0,width,depth,4.49,terra,'brick')
   mark(0,0,width,depth,'#b36756',4,.1)
   box(0,4.497,0,width+.233,.238,depth+.245,'#979595','metal')
   box(0,4.651,0,width+.251,.089,depth+.263,milk)
   box(0,4.511,0,width-.32,.202,depth-.33,'#9dabb4','metal')
   for(const s of [-1,1]){
    at(0,0,s>0?0:PI,()=>{
     for(const x of [-13.681,-7.995,7.995,13.681])pane(x,2.29,depth*.5+.023,2.597,1.384,{color:'#829eb1'})
     glazedDoor(0,depth*.5+.127,7.824,3.354,8,'#58bdc4')
    })
    box(3.994*s,1.764,depth*.5+.152,.145,3.6,.264,milk)
    at(s*width*.5,0,s*PI/2,()=>pane(0,2.288,.032,2.574,1.39))
    cyl(s*4.831,2.114,depth*.5+.099,.046,4.219,'#c4bdb3','metal',.046,7)
   }
   box(0,3.898,depth*.5+.719,8.967,.348,1.762,milk)
   shadow(0,depth*.5+.784,10.15,3.527,.54,.086)
   roofName('游泳馆',5.407,depth*.5-.139,2.198,1.441)
   pad(0,depth*.5+2.049,9.413,4.168,.094,'#b7b3a6','stone')
  })
  at(-2,-4.478,0,deck)
  poolEdge()
  ballFence([[-18.285,7.792],[-18.285,-15.291],[14.218,-15.291],[14.218,7.792]])
  for(const i of [-1,1]){
   petalLamp(i*14,17.578,4.24)
   for(const z of [-12,3]){
    cyl(i*15.771,2.684,z,.058,5.369,'#aaaaa1','metal',.043)
    box(i*15.771,5.419,z,.816,.207,.276,'#868a85','metal')
    block(i*15.771,z,.148,.148,5.6)
   }
  }
 })
}
function courtFloodlight(x,z){
 at(x,z,0,()=>{
  const col='#dbdfe1'
  cyl(0,3.982,0,.096,7.962,col,'metal',.063)
  cyl(0,.516,0,.148,.891,'#acbbc4','metal',.116)
  box(0,7.946,0,.918,.091,.12,col,'metal')
  for(const d of [-1,1])for(const side of [-1,1]){
   box(d*.268,8.078,side*.157,.343,.254,.143,col,'metal')
   box(d*.268,8.066,side*.237,.303,.218,.021,'#f6f5db','light')
   beam([d*.268,7.894,0],[d*.268,8.143,side*.189],.025,col,'metal',5)
  }
  block(0,0,.317,.317,8.24)
  W.flares.push([loc(0,8.036,0),8.426])
 })
}
function meshGate(){
  const mesh='#214f45'
  box(0,3.296,0,4.279,.126,.116,mesh,'metal')
  for(const dir of [-1,1]){
   at(dir*2.08,0,dir*1.399,()=>{
    const end=-dir*2.026
    for(const x of [0,end])box(x,1.677,0,.081,3.061,.091,mesh,'metal')
    for(const y of [.216,3.186])box(end/2,y,0,2.108,.08,.082,mesh,'metal')
    face([[0,.229,0],[end,.229,0],[end,3.155,0],[0,3.155,0]],mesh,'cyclone',[[0,0],[4,0],[4,6],[0,6]])
    box(end*.913,1.211,0,.318,.081,.156,'#313f3e','metal')
    block(end/2,0,2.14,.145,3.261)
   })
  }
}
export function courtGates(north){
 W.part='篮球场'
 // 南北门留在相邻两片场地之间，从门心直走避开两端球架。
 const axis=-195.23
 for(const s of [-1,1]){
  const z=-203+s*33.64
  at(axis,z,s===1?0:PI,meshGate)
  ballFence([[s>0?-232:-213.6,z],[axis-2.1,z]])
  ballFence([[axis+2.1,z],[-139.08,z]])
  if(s<0)ballFence([[-232,north-.4],[-213.6,north-.4],[-213.6,z]])
  pad(axis,z+s*1.061,4.209,4.108,.105,'#54a298','sport')
 }
 for(let i=0;i<6;i++)courtFloodlight(-232+18.442*i+(i===2?1.007:0),-206.846)
 // 门前绿道沿中线铺进两排球场，门扇向外打开。
 pad(-137.448,-203,5.248,4.271,.106,'#54a298','sport')
 for(const s of [-1,1])box(-137.488,.089,-203+s*2.21,4.896,.165,.148,'#c4bea9','stone')
 at(-139.08,-203,PI/2,meshGate)
 ballFence([[-232,north-.4],[-232,-169.36]])
 // 靠教学区一侧的球场门在两排交界处。
 for(const s of [-1,1])ballFence([[-139.08,-203+s*2.131],[-139.08,-203+s*33.64]])
}
