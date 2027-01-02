import {box,cyl,ell,beam,wall,block,at} from './world.js'
import {diningEastZ,diningFront,oldHalls} from './dimensions.js'
import {PI} from './data.js'
const tile='#f6f3e8',steel='#b9c1bd',rim='#dce0d8',iron='#596865'
// 以朝西的售卖窗为原点，号牌沿北到南排列。原外墙仍是后厨的背墙。
export const counterX=42.7, counterDepth=46.82-counterX
// 北面九扇售饭窗的前墙与东排第一家垂直接合。三家按原有比例分摊到东门边。
export const northWallZ=-91.71,northFace=northWallZ+(.39/2)+(oldHalls.dining.z+78.5)
export const northEnd=northFace-diningEastZ
const run=-1.055-northEnd
export const northBays=[northEnd,northEnd+run*2.77/9.5,northEnd+run*6.14/9.5,-1.055]
export const bunEnd=diningFront-.144-diningEastZ
function frame(x,z,width,low,top,n,open=false){
 box(x,low,z,width,.06,.11,rim,'metal')
 box(x,top,z,width,.055,.099,rim,'metal')
 const cross=low+(top-low)*(open?.43:.75)
 for(let k=0;k<=n;k++){
  const u=x+width*(k/n-.5)
  box(u,(low+top)*.5,z,.046,top-low,.08,rim,'metal')
 }
 const h=top-(open?cross:low)
 box(x,top-h*.5,z-.011,width,h,.018,'#a8d2d1','clearPane')
 box(x,cross,z,width,.046,.084,steel,'metal')
}
function passageWall(side){
 const depth=counterDepth
 at(side*1.055,-depth*.5,-side*PI/2,()=>{
  const a=.986,b=2.466
  wall(0,0,depth,.17,a,tile,'cream')
  box(0,(4.30+b)*.5,0,depth,4.3-b,.18,tile,'cream')
  box(0,a,0,depth,.063,.24,steel,'metal')
  for(const s of [-1,1])box(s*(depth*.5-.083),1.729,0,.168,b-a,.189,tile,'cream')
  frame(0,0,depth-.316,a+.047,b-.031,5)
 })
}
export function counterShell(){
 const z=-counterDepth
 for(const [l,r] of [[northEnd,-1.055],[1.055,bunEnd]]){
  const x=(l+r)*.5,w=r-l
  wall(x,z,w,.34,4.35,tile)
 }
 // 两边的腰墙和窗都沿着出院的方向折过去，尽头才是卷帘。
 for(const side of [-1,1])passageWall(side)
 box(0,3.793,z*.5,2.13,.97,counterDepth,tile,'cream')
 box(0,3.28,z*.5,.268,.058,1.24,'#ebefe3','metal')
 box(0,3.242,z*.5,.22,.032,1.18,'#fff8db','light')
}
function steamer(x,y,z,count){
 cyl(x,y+.084,z,.272,.168,steel,'metal',.245,16)
 for(let j=0;j<count;j++){
  cyl(x,y+.242+j*.115,z,.243,.113,'#d8ad70','wood',.243,16)
  cyl(x,y+.288+j*.115,z,.248,.016,'#a67b4c','wood',.248,16)
 }
 const h=y+.17+count*.115
 for(let i=0;i<6;i++)ell(x+.144*Math.cos(i*1.047),h+.036,z+.144*Math.sin(i*1.047),.067,.054,.067,'#fff0c5')
}
function pot(x,y,z){
 cyl(x,y+.213,z,.25,.418,steel,'metal',.227,18)
 cyl(x,y+.428,z,.264,.028,rim,'metal',.247,18)
 cyl(x,y+.472,z,.046,.068,iron,'metal')
 for(let k of [-1,1])box(x+k*.288,y+.334,z,.096,.045,.09,iron,'metal')
}
function riceSteamer(x,y,z){
 box(x,y+.336,z,.69,.671,.615,'#919f9f','metal')
 for(let i=0;i<4;i++){
  box(x,y+.113+.135*i,z+.309,.662,.117,.035,rim,'metal')
  box(x,y+.115+.135*i,z+.358,.205,.041,.078,iron,'metal')
 }
}
function pans(x,z){
 for(let i=-1;i<2;i++){
  const u=x+i*.379
  box(u,1.126,z,.363,.125,.398,rim,'metal')
  box(u,1.189,z,.332,.02,.366,['#b86c43','#dcac55','#829944'][i+1])
  for(let k=-1;k<2;k++)ell(u+.092*k,1.218,z-.067*k,.064,.044,.076,['#e7b675','#f5e5b6','#96b24f'][i+1])
  if(i<1)for(let j=-1;j<2;j++)beam([u+.067*j,1.208,z-.092],[u+.131*j,1.477+.026*j,z-.134],.006,'#d6ba86','wood')
 }
}
export function serviceWindow(left,right,i){
 const u=(left+right)/2,w=right-left,back=-counterDepth
 // 透明推窗下留出餐口，窗后是操作案、半高隔断、后灶和调料架。
 wall(u,0,w,.258,1.04,tile,'cream')
 block(u,-counterDepth*.5,w,counterDepth,4.28)
 box(u,1.062,-.146,w,.077,.927,'#a4b0ac','metal')
 box(u,.928,-.454,w-.074,.242,.475,'#d1d7cf','metal')
 box(u,.223,.141,w,.143,.04,iron,'metal')
 frame(u,0,w-.044,1.108,2.314,Math.ceil(w/1.01),true)
 if(i!==0&&i!==3){
  box(left,1.02,back*.5,.088,1.723,counterDepth-.12,tile,'cream')
  box(left,1.89,back*.5,.105,.045,counterDepth-.12,steel,'metal')
 }
 box(u,3.152,-.825,w*.79,.062,.192,'#edf2e8','metal')
 box(u,3.11,-.825,w*.762,.037,.113,'#ffefbc','light')
 // 后灶钢橱与排烟罩
 const work=back+.638
 box(u,.612,work,w-.263,.932,.812,'#98a2a1','metal')
 box(u,1.053,work,w-.194,.074,.88,rim,'metal')
 const doors=Math.max(3,Math.round(w/1.15)),pitch=(w-.28)/doors
 for(let k=0;k<doors;k++){
  const x=u+(k+.5-doors/2)*pitch
  box(x,.62,work+.408,pitch-.045,.742,.037,'#b8c0bb','metal')
  box(x,.927,work+.442,.241,.029,.057,'#505b5f','metal')
 }
 box(u-w*.161,2.597,work+.071,w*.532,.275,.936,steel,'metal')
 box(u-w*.161,2.442,work+.447,w*.525,.046,.144,'#fff5d9','light')
 box(u-w*.161,3.428,work,.424,1.465,.428,iron,'metal')
 pot(u-w*.254,1.09,work)
 if(i===4||i===0)steamer(u+.035,1.09,work,i===0?4:5)
 else pot(u+.045,1.09,work)
 const rack=u+w*.29
 for(let j=0;j<2;j++){
  box(rack,1.58+j*.427,back+.376,w*.318,.052,.392,steel,'metal')
  for(let k=0;k<4;k++){
   let x=rack+(k-1.5)*.19,h=.155+(k+j)%3*.05,y=1.606+j*.427
   cyl(x,y+h/2,back+.436,.066,h,['#bf5933','#f4e3be','#948252','#84432e'][k],'flat',.059,8)
   cyl(x,y+h+.021,back+.436,.058,.042,k%2?'#be3536':'#fbefc5','flat',.057,8)
  }
 }
 if(i===2)pans(u,-.33)
 else if(i===3)riceSteamer(u+w*.23,1.108,-.494)
 else if(i===0||i===4)steamer(u+w*.25,1.108,-.373,i===4?4:2)
 else {
  for(let k=0;k<6;k++)cyl(u+w*.25,1.153+k*.051,-.39,.133,.087,'#fff4d9','flat',.081,14)
 }
 // 小型刷卡机，留出盘子递送的宽度。
 const reader=u-w*.321
 box(reader,1.122,.171,.246,.045,.223,'#293c42')
 box(reader,1.255,.156,.051,.254,.053,iron,'metal')
 box(reader,1.369,.145,.251,.159,.077,'#283b40')
 box(reader,1.385,.187,.194,.078,.009,'#a4ddaf','light')
 for(let k=0;k<3;k++)box(reader+.036*k-.033,1.317,.188,.021,.017,.01,k?'#ddd5c1':'#eb7852')
}
