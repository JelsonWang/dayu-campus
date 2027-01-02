import {W,at,ell,beam,box,block,cyl,shadow,pad,mark,face,loc} from './world.js'
import {rng} from './data.js'
import {scienceII} from './dimensions.js'

// 屏幕朝局部 +Z。displaySide 按面向仪器时显示屏所在的一侧取值，两校布置相反。
export const stations={
 // 面向第二实验楼，观测场在门廊右侧、东端树前的矮墙外。
 old:{x:scienceII.x+20.46,z:scienceII.z+11.1,y:.181,yaw:0,span:2.53,displaySide:1},
 new:{x:141.06,z:-95.87,y:.124,yaw:-Math.PI/2,span:2.24,displaySide:-1}
}
export const eastStepZ=-92.32
export function observationPlot(site){
 const {x,z,y,yaw,span,displaySide}=stations[site],old=site==='old',screen=displaySide*span/2
 at(x,z,yaw,()=>{
  W.part=old?'第二实验楼':'教学区与连廊'
  if(old)oldPlot()
  else roadside()
  block(-screen,0,.71,.71,2)
  block(screen,0,.16,.18,3.55)
  block(screen,.083,old?1.155:.741,.135,y+1.654,y+1.046)
  shadow(-screen,0,1.3,1.04,.56,y+.006)
  shadow(screen,0,.7,.63,.39,y+.005)
 })
}
function oldPlot(){
 const r=rng(18291),bamboo='#c2a474',size=6.2
 pad(-.42,-.092,size,4.27,.181,'#8fab66','grass')
 mark(-.42,-.092,size,4.27,'#9caf77',3)
 box(-.42,.146,2.08,size+.2,.172,.125,'#d0cec2','stone')
 for(const s of [-1,1]){
  const x=-.42+3.15*s
  box(x,.15,-.055,.105,.19,4.37,'#c6c4b8','stone')
  for(let j=0;j<5;j++)beam([x,.17,1.93-j*.91],[x-.06+j*.024,.93,1.9-j*.91],.014,'#504d3a')
  for(let h of [.44,.75])beam([x,h,2.01],[x,h,-2.04],.013,'#504a33')
  block(x,-.055,.064,4.32,.93)
 }
 block(-.42,1.9,size+.2,.08,1.05)
 for(let i=0;i<=11;i++){
  const x=-3.52+i*size/11,lean=(r()-.5)*.18,h=1.04+r()*.22
  beam([x,.17,1.94],[x+lean,h,1.98],.019,bamboo,'wood',6,.013)
  for(let t of [.39,.71,.91])cyl(x+lean*t,.17+(h-.17)*t,1.94+.04*t,.02,.018,'#967c51','wood',.02,6)
 }
 for(const h of [.42,.76])beam([-3.58,h+.049,1.96],[2.75,h,1.962],.021,'#dbbf85','wood')
 for(let i=0;i<80;i++){
  const x=r()*5.9-3.41,z=r()*3.86-2.02
  for(let j of [-1,1]){
   const c=i%2?'#698647':'#809553'
   face([[x-.019,.173,z],[x+.031,.173,z+.02*j],[x+.053*j,.212+r()*.113,z+.042]],c)
  }
 }
 // 墙角落地栓
 at(-3.99,-1.31,0,()=>{
  cyl(0,.481,0,.116,.692,'#a73f2b','metal')
  for(let h of [.184,.249,.79,.836])cyl(0,h,0,.155,.033,'#742f24','metal')
  cyl(0,.9,0,.122,.104,'#9d3828','metal',.063)
  cyl(0,.974,0,.038,.069,'#6b5041','metal')
  beam([-.2,.656,0],[.2,.656,0],.071,'#9b3022','metal')
  block(0,0,.29,.29,.98)
 })
}
function roadside(){
 pad(0,-.67,6.81,3.88,.124,'#9daa6f','grass')
 box(0,.117,1.291,7.125,.184,.205,'#d4d1bd','stone')
 box(0,.093,1.46,7.125,.019,.05,'#71716d')
 // 面向实测站依次为路灯、显示屏、百叶箱和下坡石阶。
 at(-2.29,.23,0,()=>{
  const c='#385055'
  cyl(0,2.76,0,.066,5.32,c,'metal',.045)
  cyl(0,.425,0,.121,.653,c,'metal',.087)
  cyl(0,.75,0,.104,.056,c,'metal')
  for(let s of [-1,1]){
   beam([0,5.14,0],[s*.26,5.503,0],.033,c)
   beam([s*.26,5.503,0],[s*.53,5.586,0],.045,c)
   beam([s*.32,5.494,0],[s*.55,5.559,0],.039,'#ffffe1','light')
  }
  W.flares.push([loc(0,5.5,0),6.8]);block(0,0,.18,.18,5.56)
 })
}


// 东侧路肩和坡脚小路之间有落差。台阶沿坡面放置，路灯不再逐盏增加实时光源。
export function eastWalk(){
 W.part='道路与绿化'
 const z=eastStepZ,step=6/14
 pad(144.1,z,5.8,1.94,.072,'#d9d4c6','paving')
 for(let i=0;i<14;i++){
  const x=147+(i+.5)*step,y=.034-i*.151
  box(x,y-.118,z,step+.003,.236,1.94,'#dfd9ca','stone')
  box(x+step*.41,y+.002,z,.036,.008,1.94,'#b7b29e')
 }
 pad(153.51,z,1.037,1.94,-1.986,'#d7d4c8','stone')
 for(let j=0;j<25;j++){
  const x=162.3,u=-120+j*3.23,y=-2.114
  box(x,y+1.132,u,.437,2.325,.449,'#ae5b49','brick')
  box(x,y+2.279,u,.49,.083,.497,'#b98c79')
  ell(x,y+2.486,u,.174,.176,.174,'#fff3c9','light')
  W.flares.push([[x,y+2.486,u],2.742,0xffe5ab])
  if(j<24){
   box(x,y+.467,u+1.617,.292,.943,3.242,'#ad5d46','brick')
   for(let i=0;i<12;i++)box(x,y+1.486,u+.312+i*.236,.033,1.104,.04,'#59635d','metal')
   box(x,y+2.024,u+1.615,.057,.053,3.23,'#55605b','metal')
   block(x,u+1.615,.31,3.238,0,-2.13)
  }
 }
}
