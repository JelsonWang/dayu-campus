import {W,at,box,cyl,beam,block,sign,face} from './world.js'
import {barrier} from './storey.js'
import {foodBay as a,skywell,porch,eastNotch,northPlate} from './diningPlan.js'
import {warehouse} from './warehouse.js'
import {diningPillars} from './dimensions.js'
import {PI} from './data.js'

const cream='#f0eee4',rail='#424c50',hand='#794f39',steel='#798582',shade='#b9c1b6'
const {west:L,east:R,start:B,knee:T,end,upperWest,shopWest,shopEast,shopFront,shopBack,doorN,doorS}=a
// 只给梯段和转台留洞。楼层横廊从梯口北边经过，不与上一层的折返梯相交。
function slabs(b,f){
 const y=b.y(f),{left,right,N,F}=b
 const plate=(l,r,u,v)=>{
  box((l+r)*.5,y-.139,(u+v)*.5,r-l,.221,v-u,cream,'cream')
  box((l+r)*.5,y-.021,(u+v)*.5,r-l,.021,v-u,'#cbc8bd','floor')
 }
 northPlate(b,left,right,N,B,plate)
 plate(left,L,B,F)
 if(f===2){
  plate(R,right,B,F-2.03)
  plate(R,b.x-12.15,F-2.03,F)
  plate(b.x+15.36,right,F-2.03,F)
 }else plate(R,right,B,F)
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
  const dir=side*b.stairs[0].dir
  const width=(R-L)/2-.054,x=m+dir*(width*.5+.049)
  const start=side===1?B:T,y=side===1?bottom:half
  for(let j=0;j<count;j++){
   const z=start+side*(j+.5)*run,t=y+dy*(j+1)
   box(x,t-.197,z,width,.343,run+.004,cream,'stone')
   box(x,t-.026,z-side*.009,width,.052,run+.022,'#babfb7','stone')
   box(x,t+.002,z-side*(run/2-.03),width-.056,.006,.022,'#656c68')
   box(x,t+.003,z-side*(run/2-.062),width-.056,.006,.014,'#e6d6a3')
  }
  railAt(m+dir*.082,y+.073,start,x-dir*(width*.5-.033),y+count*dy+.019,start+side*(T-B),count*2)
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
// 上楼先转到西廊，横廊只见小卖部的背墙。
function shopBackWall(b,f){
 const y=b.y(f),h=b.y(f+1)-y,l=f===1?shopWest:upperWest,x=(l+shopEast)/2,w=shopEast-l
 box(x,y+h/2,shopFront,w,h,.168,cream,'cream')
 box(x,y+.574,shopFront,w,1.189,.186,shade,'cream')
 box(x,y+.092,shopFront,w,.184,.207,steel,'stone')
 barrier(b,f,x,shopFront,w,.196)
 if(f===1)warehouse(b,y)
}
const rim='#d9dfd9'
// 面朝南，右侧西跑起步，左侧小间封到东跑踏步底。
function underReturn(b){
 const x=(L+R)/2,z=B+.08,y=b.y(0),dy=(b.y(1)-y)/24,step=(T-B)/12
 const pale='#d6dfe0'
 for(let j=0;j<12;j++){
  const h=b.y(1)-dy*j-y-.292
  box(x+.113,y+h/2,B+(j+.5)*step,.112,h,step+.001,pale,'cream')
 }
 box((R+x)/2,y+1.99,z,R-x-.062,3.98,.156,pale,'cream')
 block((R+x)/2,z,R-x-.062,.156,4.14)
 box(x+.602,y+1.11,B-.019,.936,2.22,.057,'#aababd','metal')
 box(x+.602,y+1.09,B-.056,.821,2.11,.037,'#d7e2e0')
 box(x+.953,y+.998,B-.088,.05,.24,.042,rail,'metal')
 for(const u of [x+1.562,x+.602]){
  box(u,y+1.583,B-.093,.676,.693,.033,u>x+1?'#3a617b':'#45575f','glass')
  for(const s of [-1,1])box(u+s*.349,y+1.583,B-.119,.034,.733,.042,steel,'metal')
 }
 for(let j=0;j<3;j++)box(x+1.562,y+1.716-.115*j,B-.126,.461,.037,.016,'#eeeedd')
}
// 廊内梁柱、墙裙和高窗沿南窗开间布置，朝向和间距为推测，不赋予房号。
function crossHall(y,h,south,east){
 const l=R+.156,w=east-l,mid=(south+shopFront)/2
 for(const side of [-1,1]){
  const z=side<0?south:shopFront
  for(const [a,e] of (side>0?[[shopEast,east]]:[[l,east]])){
   box((a+e)/2,y+.553,z+side*.064,e-a,1.105,.091,shade,'cream')
   box((a+e)/2,y+.095,z+side*.117,e-a,.19,.062,'#765044','stone')
  }
 }
 for(let i=0;i<6;i++){
  const x=l+(i+.5)*w/6
  if(i){
   const col=x-w/12
   box(col,y+h-.475,mid,.272,.455,south-shopFront,cream,'cream')
   for(const z of [shopFront+.092,south-.071])box(col,y+h/2,z,.342,h,.249,'#deddd3','cream')
  }
  at(x,south,PI,()=>{
   box(-.64,y+2.112,.048,2.74,1.328,.104,'#476660','glass')
   for(const s of [-1,0,1])box(-.64+s*1.37,y+2.112,.114,.061,1.386,.08,steel,'metal')
   for(const v of [1.448,2.451,2.78])box(-.64,y+v,.118,2.805,.057,.089,rim,'metal')
   box(-.64,y+1.41,.108,2.912,.079,.225,'#b3aea3','stone')
   if(i%2===0){
    box(1.666,y+1.252,.094,1.294,2.521,.169,rail,'metal')
    box(1.666,y+1.185,.187,1.14,2.354,.047,'#67513d','wood')
    box(1.296,y+1.019,.236,.181,.048,.079,rim,'metal')
   }
  })
 }
}
// 东北外梯。内跑向南升，到圆柱处折回向北，白色斜栏板连到挑廊圆柱。
// 底层铁门后只能从院内看见下段，二至四层从内折廊道进入。
function eastFlights(b,f){
 const s=b.stairs[1],{l,r,x,w,start,knee,end}=s
 const y=b.y(f),next=b.y(f+1),half=(y+next)/2,north=b.z-eastNotch.end
 const slab=(a,c,h)=>box(x,h-.128,(a+c)/2,w,.256,c-a,'#c6c4b9','floor')
 const curb=(u,a,c,h,t,thick=.136)=>{
  const point=(k,v,d)=>[u+d,(k?t:h)+v,k?c:a]
  for(const d of [-thick/2,thick/2])face([point(0,-.22,d),point(1,-.22,d),point(1,.99,d),point(0,.99,d)],cream,'cream')
  for(const v of [-.22,.99])face([point(0,v,-thick/2),point(1,v,-thick/2),point(1,v,thick/2),point(0,v,thick/2)],shade,'stone')
  beam([u,h+1.02,a],[u,t+1.02,c],.045,hand,'wood',8)
 }
 if(f){
  slab(north,start,y)
  curb(r-.038,north,start,y,y)
  // 进梯的小平台在窗墙外，内廊可横向进出。
  barrier(b,f,x,end,w,.189)
  barrier(b,f,l,(start+end)/2,.201,end-start)
  if(f===b.n-1)railAt(x,y,start,l+.07,y,start,8)
  if(f===s.minFloor)railAt(x,y,start,r-.07,y,start,8)
 }
 if(f===b.n-1)return
 slab(knee,end,half)
 curb(r-.038,end,knee,half,half)
 for(const dir of [1,-1]){
  const a=dir===1?start:knee,c=dir===1?knee:start,h=dir===1?y:half,t=dir===1?half:next
  const n=f?12:13,run=(c-a)/n,rise=(t-h)/n,u=x-dir*w/4
  for(let i=0;i<n;i++){
   const v=a+(i+.5)*run,top=h+(i+1)*rise
   box(u,top-.155,v,w/2-.066,.31,Math.abs(run)+.004,'#bbbcb2','stone')
   box(u,top-.019,v-run*.424,w/2-.08,.038,.061,'#7d817b','stone')
  }
  railAt(x-dir*.072,h+.057,a,x-dir*.072,t,c,n*2)
  if(dir===-1)curb(r-.038,a,c,h,t)
  else railAt(l+.074,h+.063,a,l+.074,t,c,n)
 }
}
export function diningInterior(b){
 const {left,right,N,F,n}=b,x=b.stairs[0].x
 W.part='食堂 · 西南角楼梯'
 // 一楼的全局平面寻路只到梯口，梯段的高度由楼层寻路接手。
 block(x,(B+F+.41)/2,R-L+.26,F-B-.41,b.y(n))
 for(let f=0;f<n;f++){
  const y=b.y(f),h=b.y(f+1)-y
  eastFlights(b,f)
  if(f)slabs(b,f)
  if(f<n-1)flights(b,f)
  box(shopWest,y+h/2,(B+F)/2,.156,h,F-B,f?'#b5b9ae':cream,'cream')
  box(R-.013,y+.56,(B+end)/2,.045,1.128,end-B,shade,'cream')
  // 走廊南端接西侧实墙，正面能看到折返梯及其深色扶手。
  box(L-.082,y+h/2,(B+F)/2,.196,h,F-B,cream,'cream')
  if(!f)underReturn(b)
  if(f===n-1){
   railAt(x-.055,y,B,x-2.13,y,B,12)
   barrier(b,f,x-1.052,B,2.064,.109)
  }
  at(R-.026,(T+B)/2,-PI/2,()=>{
   sign((f+1)+' F',0,y+2.594,0,.618,.54,'#a23d2c','#fffcef',0,'sans')
  })
  if(f<n-1)railAt(R-.04,y+h,B,R-.04,y+h/2,T,14)
  if(!f){
   block(R+.078,(B+F)/2,.156,F-B,h)
   block(x,F-.102,R-L,.205,h)
   continue
  }
  W.part='食堂 · '+('一二三四'[f])+'层'
  // 横廊南墙退到梯井口以南，留出约 2.4 米。航拍看不清房间分隔，仅复原廊侧。
  const south=B+1.14,east=44.76,{start, end:stop,inset}=eastNotch
  const fill=(l,r,u,v)=>box((l+r)/2,y+h/2,(u+v)/2,r-l,h-.04,v-u,cream,'cream')
  const room=(l,r,u,v)=>{
   fill(l,r,u,v)
   barrier(b,f,(l+r)/2,(u+v)/2,r-l,v-u)
  }
  room(R+.156,east,south,F-2.03)
  barrier(b,f,(R+east)/2,F-1.015,east-R,2.03)
  // 西廊三、四层两跨退到柱后，二楼在小卖部门口断开。
  const west=f===1?shopEast:5.98
  if(f>1){
   for(const [u,v] of [[N+.096,b.z-11.1],[b.z-3.78,shopFront]])room(upperWest,west,u,v)
   for(const u of [-10.96,-7.44,-3.92])barrier(b,f,left+2.38,b.z+u,.461,.367)
  }
  const north=b.z-stop,corner=b.z-start
  // 东廊在蓝雨棚上方向内折，与北端山墙相接；靠内侧也要让出转角。
  room(west,east,N+.096,north)
  const inner=east-inset
  if(f===b.n-1){
   const l=b.x+skywell.l,r=b.x+skywell.r,u=b.z+skywell.n,v=b.z+skywell.s
   fill(west,inner,north,u)
   fill(west,l,u,v)
   fill(r,inner,u,v)
   fill(west,inner,v,corner+2.24)
   barrier(b,f,(west+inner)/2,(north+corner+2.24)/2,inner-west,corner+2.24-north)
  }else room(west,inner,north,corner+2.24)
  room(west,east,corner+2.24,shopFront)
  barrier(b,f,right-.097,b.z,.426,b.d)
  barrier(b,f,right-inset/2,north,inset,.254)
  barrier(b,f,left+.097,(N+b.z+porch.u-porch.radius)/2,.426,b.z+porch.u-porch.radius-N)
  barrier(b,f,left-1.31,b.z+porch.end,2.87,.247)
  for(const u of diningPillars)barrier(b,f,left-2.13,b.z+u,.606,.606)
  crossHall(y,h,south,east)
  box(b.x,y+h/2,N+.128,b.width,h,.247,cream,'cream')
  barrier(b,f,b.x,N+.128,b.width,.304)
  barrier(b,f,b.x,F-.146,b.width,.398)
  if(f===1)for(const [u,v] of [[N,doorN],[doorS,shopFront]])
   barrier(b,f,shopWest,(u+v)/2,.244,v-u)
  barrier(b,f,L-.082,(B+F)/2,.196,F-B)
  barrier(b,f,shopWest,(B+F)/2,.202,F-B)
  if(f===1)barrier(b,f,shopEast,(shopBack+shopFront)/2,.205,shopFront-shopBack)
  // 长廊的灯、立柱和朝向楼梯的小标牌。
  for(const u of [3.12,8.61,14.24,20.15,26.41,32.68,38.95,45.78]){
   box(u,y+h-.322,(shopFront+south)/2,1.33,.069,.23,rim,'metal')
   box(u,y+h-.366,(shopFront+south)/2,1.202,.024,.151,'#fff3c8','light')
  }
  for(let side of [-1,1])for(let k=0;k<4;k++){
   const u=side<0?3.257:45.73,z=-73.88-k*6.25
   box(u,y+h-.34,z,.162,.07,1.267,'#fff6d9','light')
  }
  sign('←　楼梯',5.629,y+2.056,shopFront+.097,1.267,.344,'#fffbe5','#31675e',0,'sans')
  shopBackWall(b,f)
  W.part='食堂 · 西南角楼梯'
 }
}
