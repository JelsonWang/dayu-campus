import {W,at,box,beam,cyl,ell,face,loc,pad,shadow,block,sign} from '../world.js'
import {PI} from '../data.js'

export const milk='#f9f6f1',terra='#ad5747',iron='#293b46',granite='#77716d',brass='#f1c878'

// 局部正面为 +Z。窗格共用玻璃材质，墙面装饰和百叶用单面片，减少大楼重复构件。
export function sheet(x,y,z,w,h,tint,material='trim'){
 const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2
 face([[a,c,z],[b,c,z],[b,d,z],[a,d,z]],tint,material,[[0,0],[1,0],[1,1],[0,1]])
}
export function pane(x,y,z,w,h,{lit=false,frame=milk,color='#adbfca',grill=false,open=false}={}){
 box(x,y,z+.041,w+.174,h+.174,.123,frame,'trim')
 sheet(x,y,z+.116,w,h,color,lit?'lampglass':'glass')
 if(grill){
  const n=Math.ceil(w/.165)
  for(let j=1;j<n;j++)sheet(x+w*(j/n-.5),y,z+.161,.021,h,'#79807e')
  for(const t of [-.32,0,.32])sheet(x,y+t*h,z+.164,w,.022,'#a6aaa5')
 }else if(open){
  const a=x-w*.47,b=x+w*.47,l=y+h*.258,t=y+h*.483
  sheet(x,(l+t)/2,z+.132,b-a,t-l,'#28363d')
  face([[a,l,z+.335],[b,l,z+.335],[b,t,z+.131],[a,t,z+.131]],'#94afc0','metal')
  box(x,l,z+.339,b-a,.045,.038,iron)
  for(const u of [a,b,x])beam([u,l,z+.335],[u,t,z+.135],.021,iron,'metal',4)
 }
}
export function grille(x,y,z,w,h){
 sheet(x,y,z,w,h,'#323b40')
 const n=Math.ceil(h/.131)
 for(let j=0;j<n;j++)sheet(x,y+(j+.5-n/2)*h/n,z+.015,w,.046,'#556266')
}
export function glazedDoor(x,z,w,h,n=4,stripe='#b53c48',base=.114){
 const pitch=w/n
 box(x,base+h/2,z,w+.18,h+.1,.175,iron)
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)/2)*pitch
  sheet(u,base+h*.5,z+.10,pitch-.067,h-.084,'#7995a3','glass')
  if(i%2===1)for(const dir of [-1,1])box(u-pitch/2+dir*.103,base+h*.45,z+.19,.034,.58,.034,'#aea997','stainless')
 }
 box(x,base+1.034,z+.133,w,.124,.027,stripe,'paint')
 box(x,base+h*.773,z+.14,w,.062,.057,iron,'metal')
 block(x,z+.052,w+.12,.2,h+base)
}
export function roundPillar(x,z,h,r=.318,base=.095){
 cyl(x,h/2+base,z,r,h,'#c6c4be','stone',r*.957,16)
 for(const [offset,height,k] of [[.197,.394,1.36],[.417,.095,1.287],[.51,.113,1.125],[h-.24,.194,1.16],[h-.078,.158,1.39]]){
  cyl(x,base+offset,z,r*k,height,milk,'stone',r*k,16)
 }
 block(x,z,r*2.53,r*2.53,h)
 shadow(x,z,r*5.3,r*4.2,.55,base+.025)
}
export function whiteEaves(w,d,h){
 box(0,h,0,w+.61,.34,d+.61,milk)
 box(0,h+.266,0,w+1.308,.21,d+1.308,'#e5e1d9')
 box(0,h+.476,0,w+1.826,.241,d+1.826,milk)
 box(0,h+.615,0,w+.38,.069,d+.38,'#9fa5a3','stone')
}
export function overhead(x,z,angle,w=2.9,base=3.07){
 at(x,z,angle,()=>{
  box(0,base,0,w,.19,1.5,milk,'stone')
  box(0,base+.143,0,w+.14,.117,1.57,milk)
  box(0,base+.221,0,w-.39,.051,1.143,'#b7b7b0')
  cyl(0,base-.111,.14,.134,.033,'#fff1cd','light',.134,10)
 })
}
export function roofName(text,y,z,pitch,size=1.21){
 for(let i=0;i<text.length;i++){
  const x=(i-(text.length-1)*.5)*pitch
  box(x,y,z,size*.95,size*1.09,.079,'#6c2633','paint')
  sign(text[i],x,y,z+.054,size*.973,size*.963,brass,'',0,'sans')
  for(const s of [-1,1])beam([x+s*size*.38,y+size*.31,z-.048],[x+s*size*.38,y-size*.63,z-.68],.012,iron,'metal',4)
 }
}
export function shrubBorder(x,z,w,d,h=.6,color='#73893c',b=.075){
 pad(x,z,w+.29,d+.24,b+.15,'#c8c6bd','stone',Math.min(w,d)*.22)
 pad(x,z,w,d,b+.155,'#7e6b4d','ground',Math.min(w,d)*.225)
 box(x,b+h*.5+.078,z,w*.964,h*.94,d*.835,color,'hedge')
 const n=Math.ceil(w/.93)
 for(let j=0;j<n;j++){
  ell(x+w*((j+.5)/n-.5),b+h*.795,z,w/n*.59,h*(.326+.07*Math.cos(j*2.78)),d*.46,j%2?color:'#809545','hedge','bush')
 }
 block(x,z,w+.27,d+.22,h+.16)
}
export function silverBin(x,z,a=0,y=.081){
 at(x,z,a,()=>{
  const metal='#8d9490'
  box(0,.064,0,.86,.13,.452,metal,'metal')
  box(0,.484,0,.799,.789,.402,'#697271','metal')
  for(const k of [-1,1]){
   box(k*.187,.5,.21,.362,.701,.019,'#969c99','stainless')
   box(k*.043,.596,.226,.016,.075,.025,iron)
   box(k*.361,.972,0,.051,.318,.4,'#c4c7bd','stainless')
  }
  box(0,1.143,0,.943,.073,.51,'#b5bab6','stainless')
  for(const d of [-1,1])face([[-.47,1.18,d*.26],[.47,1.18,d*.26],[.391,1.249,0],[-.391,1.249,0]],'#c5c9c8','stainless')
  block(0,0,.919,.49,1.21)
  shadow(0,0,1.476,.862,.6,.019)
 },y)
}
// 一盏灯用一个光晕，照明仍由公共夜景控制。
export function latticeLamp(x,z,a=0,base=.072){
 at(x,z,a,()=>{
  const dark='#393536'
  box(0,.128,0,.42,.256,.384,dark,'metal')
  for(const s of [-1,1]){
   box(.088*s,2.4,0,.052,4.656,.11,dark,'metal')
   for(let j=0;j<24;j++)box(s*.044,.27+j*.18,.047,.067,.022,.022,'#6d5950')
  }
  box(.184,4.674,0,.86,.083,.225,dark,'metal')
  box(.46,4.548,0,.045,.24,.06,dark,'metal')
  for(const y of [3.69,4.419])box(.46,y,0,.341,.062,.278,dark,'metal')
  box(.46,4.05,0,.244,.721,.19,'#fff4d5','light')
  for(const d of [-1,1])for(const t of [-1,1])box(.46+.134*d,4.052,.103*t,.033,.716,.039,dark,'metal')
  block(0,0,.347,.371,4.7)
  W.flares.push([loc(.46,4.05,0),7.4])
 },base)
}
