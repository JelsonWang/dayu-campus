import {W,at,box,glassPanel,cyl,beam,block,sign} from './world.js'
import {barrier} from './storey.js'
import {foodBay as a,skywell} from './diningPlan.js'
import {warehouse} from './warehouse.js'
import {PI} from './data.js'

const cream='#f0eee4',rail='#424c50',hand='#794f39',steel='#798582',shade='#b9c1b6'
const {west:L,east:R,start:B,knee:T,end,approach,shopWest,shopEast,shopFront,shopBack,doorL,doorR}=a
// 只给梯段和转台留洞。楼层横廊从梯口北边经过，不与上一层的折返梯相交。
function slabs(b,f){
 const y=b.y(f),{left,right,N,F}=b
 for(const [l,r,u,v] of [[left,right,N,B],[R,right,B,f===2||f===3?F-2.03:F],[left,L,B,F]]){
  box((l+r)*.5,y-.139,(u+v)*.5,r-l,.221,v-u,cream,'cream')
  box((l+r)*.5,y-.021,(u+v)*.5,r-l,.021,v-u,'#cbc8bd','floor')
 }
}
function railAt(x,y,z,toX,toY,toZ,n){
 beam([x,y+.945,z],[toX,toY+.945,toZ],.041,hand,'wood',8)
 beam([x,y+.174,z],[toX,toY+.174,toZ],.023,rail,'metal',6)
 for(let j=0;j<=n;j++){
  const p=j/n
  cyl(x+(toX-x)*p,y+(toY-y)*p+.447,z+(toZ-z)*p,j===0||j===n?.03:.019,1.001,rail,'metal',j===0||j===n?.03:.019,6)
 }
}
function flights(b,f){
 const bottom=b.y(f),top=b.y(f+1),half=(bottom+top)/2,count=f?11:12
 const dy=(top-bottom)/2/count,run=(T-B)/count,m=(L+R)/2
 box(m,half-.133,(end+T)/2,R-L,.21,end-T,cream,'cream')
 box(m,half-.026,(end+T)/2,R-L,.052,end-T,'#c6c7bf','stone')
 for(const side of [1,-1]){
  const width=(R-L)/2-.054,x=m+side*(width*.5+.049)
  const start=side===1?B:T,y=side===1?bottom:half
  for(let j=0;j<count;j++){
   const z=start+side*(j+.5)*run,t=y+dy*(j+1)
   box(x,t-.197,z,width,.343,run+.004,cream,'stone')
   box(x,t-.026,z-side*.009,width,.052,run+.022,'#babfb7','stone')
   box(x,t+.002,z-side*(run/2-.03),width-.056,.006,.022,'#656c68')
   box(x,t+.003,z-side*(run/2-.062),width-.056,.006,.014,'#e6d6a3')
  }
  railAt(m+side*.082,y+.073,start,x-side*(width*.5-.033),y+count*dy+.019,start+side*(T-B),count*2)
 }
 beam([m-.082,half+.96,T],[m+.082,half+.96,T],.041,hand,'wood',8)
 // 0866 西南角向南敞开。低矮的白色挡墙围着每一个半层转台，通高墙只在西侧。
 const front=b.F+1.02,depth=front-end
 box(m,half-.116,(front+end)/2,R-L,.232,depth,cream,'stone')
 box(m,half+.481,front-.089,R-L+.05,1.13,.188,'#e7e6df','cream')
 box(m,half+1.064,front-.087,R-L+.103,.058,.242,'#b1b1a9','stone')
 for(const s of [-1,1]){
  const u=m+s*((R-L)/2-.068)
  box(u,half+.467,(front+end)/2,.166,1.14,depth,cream,'cream')
  box(u,half+1.057,(front+end)/2,.202,.059,depth,'#b1b1a9','stone')
  box(u,half+.029,(end+T)/2,.167,.051,end-T,'#9e6860','stone')
 }
 // 平台照明装在梯间内侧。
 at(R-.121,T+.42,-PI/2,()=>{
  box(0,half+1.874,0,.654,.19,.081,steel,'metal')
  box(0,half+1.874,.049,.606,.107,.028,'#fff3c8','light')
 })
}
function storeDoor(b,f){
 const y=b.y(f),h=b.y(f+1)-y,back=shopFront
 const walls=f===1?[[shopWest,doorL],[doorR,shopEast]]:[[shopWest,shopEast]]
 for(const [l,r]of walls){
  box((l+r)/2,y+h/2,back,r-l,h,.168,cream,'cream')
  box((l+r)/2,y+.574,back,r-l,1.189,.186,shade,'cream')
  box((l+r)/2,y+.092,back,r-l,.184,.207,steel,'stone')
  barrier(b,f,(l+r)/2,back,r-l,.196)
 }
 if(f===1){
  const x=(doorL+doorR)/2
  glassPanel(x,y+2.77,back,2.39,.3)
  box(x,y+2.908,back,doorR-doorL,.06,.143,rail,'metal')
  box(x,y+(h+2.922)/2,back,doorR-doorL,h-2.922,.166,cream,'cream')
  box(x,y+2.619,back,doorR-doorL,.066,.222,rail,'metal')
  for(let side of [-1,1]){
   const u=x+side*1.199
   box(u,y+1.47,back,.093,2.931,.254,rail,'metal')
   box(u,y+.636,back-.699,.086,1.257,1.149,'#527876','metal')
   box(u,y+2.44,back-.699,.086,.27,1.149,'#527876','metal')
   for(const s of [-1,1])box(u,y+1.784,back-.699+s*.493,.086,1.04,.163,'#527876','metal')
   glassPanel(u,y+1.784,back-.699,.822,1.04,{side:true})
   box(u-side*.092,y+.954,back-1.157,.107,.211,.043,rim,'metal')
   barrier(b,f,u,back-.627,.178,1.438)
  }
  sign('仓　库',doorL-.574,y+2.204,back+.101,.764,.284,'#fff6da','#334d4c',0,'sans')
  warehouse(b,y)
 }
}
const rim='#d9dfd9'
// 院内小间占西跑正下方。顺每一级踏步底封侧墙，东跑首级前保持净空。
function underReturn(b){
 const x=(L+R)/2,z=B+.08,y=b.y(0),dy=(b.y(1)-y)/24,step=(T-B)/12
 const pale='#d6dfe0'
 for(let j=0;j<12;j++){
  const h=b.y(1)-dy*j-y-.292
  box(x-.113,y+h/2,B+(j+.5)*step,.112,h,step+.001,pale,'cream')
 }
 box((L+x)/2,y+1.99,z,x-L-.062,3.98,.156,pale,'cream')
 block((L+x)/2,z,x-L-.062,.156,4.14)
 box(L+.602,y+1.11,B-.019,.936,2.22,.057,'#aababd','metal')
 box(L+.602,y+1.09,B-.056,.821,2.11,.037,'#d7e2e0')
 box(L+.953,y+.998,B-.088,.05,.24,.042,rail,'metal')
 for(const u of [L+1.562,L+.602]){
  box(u,y+1.583,B-.093,.676,.693,.033,u>L+1?'#3a617b':'#45575f','glass')
  for(const s of [-1,1])box(u+s*.349,y+1.583,B-.119,.034,.733,.042,steel,'metal')
 }
 for(let j=0;j<3;j++)box(L+1.562,y+1.716-.115*j,B-.126,.461,.037,.016,'#eeeedd')
 box(L-.191,y+1.334,B+1.12,.064,2.673,2.24,pale,'cream')
 box(L-.24,y+1.562,B+1.14,.047,.952,1.24,'#42515c','glass')
 for(let k=-3;k<=3;k++)box(L-.276,y+1.562,B+1.14+k*.208,.042,.988,.032,rail,'metal')
}
export function diningInterior(b){
 const {left,right,N,F,n}=b,x=b.stairs[0].x
 W.part='食堂 · 西南角楼梯'
 // 一楼的全局平面寻路只到梯口，梯段的高度由楼层寻路接手。
 block(x,(B+F+.41)/2,R-L+.26,F-B-.41,b.y(n))
 for(let f=0;f<n;f++){
  const y=b.y(f),h=b.y(f+1)-y
  if(f)slabs(b,f)
  if(f<n-1)flights(b,f)
  box(R+.078,y+h/2,(B+F)/2,.156,h,F-B,f?'#b5b9ae':cream,'cream')
  box(R-.013,y+.56,(B+end)/2,.045,1.128,end-B,shade,'cream')
  // 走廊南端接西侧实墙，正面能看到折返梯及其深色扶手。
  box(L-.082,y+h/2,(B+F)/2,.196,h,F-B,cream,'cream')
  if(!f)underReturn(b)
  if(f===n-1){
   railAt(x+.055,y,B,x+2.13,y,B,12)
   barrier(b,f,x+1.052,B,2.064,.109)
  }
  at(R-.026,(T+B)/2,-PI/2,()=>{
   sign((f+1)+' F',0,y+2.594,0,.618,.54,'#a23d2c','#fffcef',0,'sans')
  })
  if(f<n-1)railAt(L+.04,y+h,B,L+.04,y+h/2,T,14)
  if(!f){
   block(R+.078,(B+F)/2,.156,F-B,h)
   block(x,F-.102,R-L,.205,h)
   continue
  }
  W.part='食堂 · '+('一二三四五'[f])+'层'
  // 北侧房间及南侧窗后，未确认用途的部分只保留外观。
  for(const [l,r,u,v]of [[R+.153,44.76,B,F-2.03],[f===1?shopEast:shopWest,44.76,N+.096,shopFront]]){
   const fill=(a,c,d,e)=>box((a+c)/2,y+h*.5,(d+e)/2,c-a,h,e-d,cream,'cream')
   if(f===b.n-1&&v===shopFront){
    const west=b.x+skywell.l,east=b.x+skywell.r,north=b.z+skywell.n,south=b.z+skywell.s
    fill(l,r,u,north)
    fill(l,r,south,v)
    fill(l,west,north,south)
    fill(east,r,north,south)
   }else fill(l,r,u,v)
   // 南窗外是不可进入的凹槽，落点不得落在窗外。
   const bound=u===B?F:v
   barrier(b,f,(l+r)/2,(u+bound)/2,r-l,bound-u)
   const side=u===B?-1:1
   box((l+r)/2,y+.59,(u===B?u:v)+side*.025,r-l,1.167,.071,shade,'cream')
  }
  for(const u of [left+.097,right-.097])barrier(b,f,u,b.z,.426,b.d)
  box(b.x,y+h/2,N+.128,b.width,h,.247,cream,'cream')
  barrier(b,f,b.x,N+.128,b.width,.304)
  barrier(b,f,b.x,F-.146,b.width,.398)
  barrier(b,f,shopWest,(shopFront+N)/2,.244,shopFront-N)
  barrier(b,f,R+.05,(B+F)/2,.202,F-B)
  if(f===1)barrier(b,f,shopEast,(shopBack+shopFront)/2,.205,shopFront-shopBack)
  // 长廊的灯、立柱和朝向楼梯的小标牌。
  for(const u of [3.12,8.61,14.24,20.15,26.41,32.68,38.95,45.78]){
   box(u,y+h-.322,approach,1.33,.069,.23,rim,'metal')
   box(u,y+h-.366,approach,1.202,.024,.151,'#fff3c8','light')
  }
  for(let side of [-1,1])for(let k=0;k<4;k++){
   const u=side<0?3.257:45.73,z=-73.88-k*6.25
   box(u,y+h-.34,z,.162,.07,1.267,'#fff6d9','light')
  }
  sign('←　楼梯',5.629,y+2.056,shopFront+.097,1.267,.344,'#fffbe5','#31675e',0,'sans')
  storeDoor(b,f)
  W.part='食堂 · 西南角楼梯'
 }
}
