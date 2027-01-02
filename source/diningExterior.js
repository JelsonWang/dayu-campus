import {W,at,block,box,cyl,face,beam,glassPanel,sign,item,loc} from './world.js'
import {PI} from './data.js'
import {cooling} from './details.js'
import {diningEastZ,diningPillars} from './dimensions.js'
import {foodBay,skywell,porch,eastNotch,northPlate} from './diningPlan.js'

const wall='#eeeee9',edge='#b2b4ae',trim='#a4b1a9',green='#39715e',roof='#756960'
// 局部正面朝 +z。白色窗框和上方气窗压在玻璃外侧，外廊的内墙只画封闭的门窗。
function panes(x,y,z,w,h,n,tint=green,open=false){
 if(open){
  glassPanel(x,y,z,w,h,{tint})
  box(x,y+h*.365,z-.029,w,h*.264,.024,tint,'glass')
 }
 else box(x,y,z,w,h,.053,tint,'glass')
 for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,z+.043,.054,h,.091,trim,'metal')
 for(const t of [-.5,.23,.5])box(x,y+t*h,z+.053,w+.06,.059,.097,trim,'metal')
}
function south(b){
 const z=b.d/2,left=foodBay.east-b.x+.16,l=-12.15,r=15.36
 const top=b.y(b.n),base=b.y(1),last=b.y(b.n-1),mid=(l+r)/2,w=r-l
 W.part='食堂 · 南窗及外框'
 // 0101、0961。竖向窗带一直落至一层。东带的下端就是包子铺小窗。
 for(const [a,e] of [[left,-16.93],[-15.81,l],[r,18.64],[19.92,b.width/2]]){
  const floor=a===left?0:base
  box((a+e)/2,(top+floor)/2,z-.076,e-a,top-floor,.533,wall,'cream')
 }
 box(-16.37,top/2,z-.118,1.12,top,.33,wall,'cream')
 for(let j=0;j<13;j++){
  const y=.94+1.21*j
  box(-16.37,y,z+.127,1.12,1.184,.071,j%3?'#275647':green,'glass')
  box(-16.37,y-.603,z+.153,1.13,.052,.105,trim,'metal')
 }
 for(const x of [l,r])box(x,(top+base)/2,z-.91,.44,top-base,2.25,wall,'cream')
 box(mid,base+.101,z+.076,w+.46,1.203,.424,wall,'cream')
 box(mid,base+.715,z+.092,w+.5,.089,.503,edge,'stone')
 box(mid,last+.159,z-.86,w+.44,1.43,2.23,wall,'cream')
 box((left+b.width/2)/2,top-.163,z+.077,b.width/2-left,.994,.377,wall,'cream')
 // 二、三层嵌在同一凹面内，四层八个开间靠前，窗下各有一台外机。
 for(let f=1;f<b.n;f++){
  const y=b.y(f),outer=f===b.n-1,v=outer?z+.064:z-1.919,span=w/8
  if(outer)box(mid,y+1.935,z-.261,w,3.87,.399,wall,'cream')
  for(let i=0;i<8;i++){
   const x=l+(i+.5)*span
   panes(x,y+(outer?2.184:2.115),v,span-(outer?.536:.378),outer?1.995:2.37,4,(i+f)%3?green:'#2c574e')
   if(outer||f===1&&i>4)cooling(x-.894,y+.607,v+.289)
   if(i&&!outer)box(x-span/2,y+1.902,v+.177,.296,3.962,.493,wall,'cream')
  }
  if(!outer)box(mid,y+.101,v+.043,w,.24,.211,'#d3d2c9','stone')
 }
 for(const [a,e] of [[-16.93,l],[r,19.92]])panes((a+e)/2,last+2.184,z+.252,e-a,1.995,5)
 for(let i=0;i<10;i++)box(-16.63+3.927*i,top+.34,z+.191,.249,.224,.048,edge,'metal')
}
// 0105，靠梯间的外廊向院内凸出。扇形楼板与弧形栏板共用端点，北段退回柱后。
function porchEnd(y,cap){
 const {radius,u,end,lip}=porch,front=radius+lip
 const color=cap?roof:'#b9b4a8',high=cap?.77:1.044
 box((u+end)/2,y-.142,front/2,end-u,.284,front,color,'floor')
 box((u+end)/2,y+high/2-.131,front-.076,end-u,high+.262,.182,wall,'cream')
 box((u+end)/2,y+high,front-.075,end-u,.069,.205,edge,'stone')
 box((u-radius+u)/2,y-.14,lip/2,radius,.28,lip,color,'floor')
 box(end,y+high/2-.14,front/2,.184,high+.28,front,wall,'cream')
 box(end,y+high,front/2,.211,.065,front,edge,'stone')
 const p=(t,h)=>[u-radius*Math.cos(t),y+h,lip+radius*Math.sin(t)]
 for(let i=0;i<12;i++){
  const a=i*PI/24,b=(i+1)*PI/24
  face([[u,y,.14],p(a,0),p(b,0)],color)
  face([[u,y-.28,.14],p(b,-.28),p(a,-.28)],wall)
  const [x,,z]=p((a+b)/2,0),angle=(a+b)/2-PI/2
  const length=2*radius*Math.tan((b-a)/2)
  box(x,y+high/2-.14,z,length+.014,high+.28,.174,wall,'cream',angle)
  box(x,y+high,z,length+.021,.067,.205,edge,'stone',angle)
 }
}
// 宿舍院全景里一层玻璃门上方的浅绿双联卷帘。两扇均提起，中央滑轨收入门楣。
function shopShutter(b,y){
 const l=foodBay.doorN-b.z,r=foodBay.doorS-b.z,u=(l+r)/2,d=b.left-foodBay.shopWest
 for(const [a,c] of [[-16.9,l],[r,foodBay.shopFront-b.z]])
  box((a+c)/2,y+1.94,d,c-a,3.88,.129,wall,'cream')
 const h=2.21
 box(u,y+3.489,d,r-l,.782,.139,wall,'cream')
 box(u,y+3.046,d+.012,r-l+.19,.334,.292,'#769773','metal')
 for(const s of [-1,1]){
  const x=u+s*(r-l)/4
  box(x,y+h+.379,d,(r-l)/2,.758,.078,'#91af83','metal')
  for(let j=0;j<9;j++)box(x,y+h+.078*j+.043,d+.048,(r-l)/2,.016,.032,'#627e5e','metal')
  box(x,y+h,d,(r-l)/2,.079,.124,'#50705c','metal')
  box(u+s*(r-l)/2,y+1.553,d,.098,3.106,.195,trim,'metal')
 }
 box(u,y+h+.36,d+.061,.101,.792,.156,trim,'metal')
 box(u,y+.004,d,r-l,.014,.201,'#93938c','metal')
 // 圆牌悬在南侧短墙的转角处，外挑栏板上有一盏小方灯。
 item('cyl26_1','flat','#972e3b',loc(r+.109,y+1.946,d+.074),[.128,.042,.128],0,[W.s,0,W.c])
 sign('2',r+.109,y+1.942,d+.104,.129,.179,'#fff5dc','',0,'sans')
 const lip=porch.radius+porch.lip
 box(u+.48,y+.391,lip+.041,.041,1.052,.058,'#c2c5b7','metal')
 box(u+.48,y+.874,lip+.09,.361,.295,.155,'#414949','metal')
 box(u+.48,y+.876,lip+.17,.251,.184,.03,'#fff8cf','light')
}
function west(b){
 W.part='食堂 · 院侧弧廊'
 const z=b.d/2,end=foodBay.start-b.z,top=b.y(b.n)
 at(-b.width/2,0,-PI/2,()=>{
  for(let f=1;f<=b.n;f++){
   const y=b.y(f),cap=f===b.n,shift=foodBay.shopWest-foodBay.upperWest
   porchEnd(y,cap)
   box((.37-z)/2,y+.373,.046,z+.37,1.346,.212,wall,'cream')
   box((.37-z)/2,y+1.062,.046,z+.37,.064,.249,edge,'stone')
   if(cap)continue
   for(const u of [-12.96,-6.1,.286])box(u,y+1.89,-.113,.372,3.8,.401,wall,'cream')
   // 0105 可见底层木门、窄窗和格栅，上层中段退进柱后。
   const door=(u,d)=>{
    box(u,y+1.217,d,1.132,2.434,.137,'#493b34','wood')
    box(u,y+1.168,d+.069,.962,2.32,.052,f===1?'#926239':'#634734','wood')
    box(u+.324,y+1.053,d+.123,.174,.053,.077,trim,'metal')
   }
   if(f===1){
    shopShutter(b,y)
    box(-9.64,y+1.347,-2.198-shift,3.26,2.694,.063,'#303834')
    for(let k=-9;k<=9;k++)box(-9.64+k*.169,y+1.342,-2.139-shift,.032,2.696,.047,'#95988f','metal')
    for(const v of [.24,1.96,2.688])box(-9.64,y+v,-2.116-shift,3.29,.041,.061,trim,'metal')
    panes(-6.47,y+1.841,-2.185-shift,.913,1.133,2,'#3e4744')
    door(-12.53,-2.146-shift)
    door(-.482,-2.146-shift)
   }else{
    box(-7.44,y+1.86,-3.957,7.34,3.72,.156,wall,'cream')
    for(const u of [-10.96,-7.44,-3.92])box(u,y+1.896,-2.38,.367,3.792,.461,wall,'cream')
    panes(-15.39,y+1.765,-2.167,1.62,1.413,2,'#48615d')
    panes(-5.76,y+1.929,-3.814,2.24,1.741,3,'#47645e')
    door(-13.65,-2.2)
    door(-9.13,-3.758)
    door(6.07,-2.2)
   }
   for(const [l,r,d] of f===1?[[-16.9,-13.1,2.189],[-7.96,-1.04,2.189],[.08,foodBay.doorN-b.z,2.189]]:[[-16.9,-14.24,2.238],[-13.06,-11.1,2.238],[-3.74,5.47,2.238],[6.67,9,2.238]])
    box((l+r)/2,y+.098,-d-(f===1?shift:0),r-l,.196,.093,'#925f53','stone')
  }
  // 两根圆柱在院子一侧延伸到圆头顶檐。
  for(const u of diningPillars){
   cyl(u,(top+4.48)/2,2.13,.303,top-4.48,wall,'cream',.303,20)
  }
  box((end+z)/2,top-.03,-.052,z-end,.54,.332,wall,'cream')
  box(7.47,top+1.186,.801,3.65,2.372,3.363,wall,'cream')
  box(7.47,top+2.423,.807,3.87,.163,3.601,'#92958e','stone')
 })
}
function otherSides(b){
 const x=b.width/2,z=b.d/2,top=b.y(b.n),base=b.y(1)
 W.part='食堂 · 东廊与河堤侧'
 at(x,0,PI/2,()=>{
  // 0107、0113 和相机 5373。东端有旧绿门、带网小窗和转角蓝雨棚。
  const entrance=b.z-diningEastZ
  const southGate=(-15.41+entrance-1.35)/2,gateSpan=entrance-1.35+15.41
  box(southGate,1.58,.086,gateSpan,3.16,.183,'#53816a','metal')
  for(let j=-2;j<=2;j++)box(southGate+j*(gateSpan-.12)/4,1.58,.191,.046,3.12,.062,'#436559','metal')
  for(const t of [.51,1.83,2.83])box(southGate,t,.19,gateSpan-.05,.043,.035,'#48645a','metal')
  // 5373：绿门和小扇，窗外分别有一窄一宽的铁网。
  panes(southGate-.43,1.64,.207,.48,.59,1,'#253f37')
  for(const [u,w] of [[entrance+2.19,1.54],[-1.22,3.62]]){
   panes(u,2.258,.163,w,1.381,Math.round(w),'#455552')
   const count=Math.round(w/.145)
   for(let i=0;i<=count;i++)box(u+w*(i/count-.5),2.26,.296,.022,1.396,.039,'#686d67','metal')
   for(const h of [1.62,2.124,2.87])box(u,h,.31,w+.13,.034,.055,'#686d67','metal')
  }
  // 北侧附房和门禁雨棚的长边在同一面墙下。两扇绿卷帘都闭合。
  const shed=(l,r,d,y,drop,color,rib)=>{
   const p=(u,v)=>[u,y-drop*v/d,v]
   face([p(l,0),p(l,d),p(r,d),p(r,0)],color,'metal')
   box((l+r)/2,y-drop-.052,d,r-l,.144,.104,color,'metal')
   const count=Math.ceil((r-l)/.184)
   for(let j=0;j<=count;j++){
    const u=l+(r-l)*j/count
    beam(p(u,0),p(u,d),.023,rib,'metal',5)
   }
  }
  const {start,end,inset}=eastNotch
  box(11.45,1.49,1.37,11.02,2.98,2.74,'#bfc1bc','cream')
  block(11.45,1.37,11.02,2.74,2.98)
  box(11.45,.234,2.769,11.02,.413,.089,'#7a7d78','stone')
  for(const u of [7.21,15.47]){
   box(u,1.382,2.834,2.235,2.671,.127,'#366149','metal')
   for(let j=0;j<26;j++)box(u,.175+j*.097,2.908,2.172,.016,.027,'#587665','metal')
   for(const side of [-1,1])box(u+side*1.114,1.409,2.883,.06,2.773,.079,edge,'metal')
  }
  panes(9.91,1.732,2.78,1.55,.756,3,'#283d39')
  shed(5.76,17.16,3.29,3.481,.512,'#415163','#768798')
  box(14.41,3.886,.439,3.577,.428,.525,'#9f9d89','metal')
  box(12.694,4.791,.439,.429,2.124,.521,'#bab9ab','metal')
  box(12.694,5.918,.439,.597,.165,.66,'#4c4841','metal')
  for(let j=0;j<7;j++)box(12.694+j*.543,3.88,.44,.057,.486,.572,'#757467','metal')
  for(const u of [12.42,14.68,16.74])box(u,(top+3.45)/2,.178,.492,top-3.45,.49,'#dbdad3','cream')
  const door=3.93,width=3.904
  shed(1.74,6.145,3.08,3.661,.564,'#2061ab','#518dc9')
  for(const side of [-1,1])cyl(door+side*width/2,1.624,2.632,.057,3.127,edge,'metal')
  for(let i=0;i<=23;i++)box(door+width*(i/23-.5),1.22,2.602,.038,2.263,.042,'#868c84','metal')
  for(const h of [.412,1.944,2.141])box(door,h,2.607,width,.057,.078,trim,'metal')
  block(4.015,1.321,4.162,2.706,3.08)
  box(door,1.25,.165,2.15,2.47,.094,'#5b6861','metal')
  panes(door,2.164,.225,2.07,.543,4)
  cyl(start+.25,top/2,.023,.265,top,wall,'cream',.265,18)
  box((start+end)/2,top-.115,-inset/2,end-start,.408,inset,roof,'floor')
  box((start+end)/2,top+.167,.018,end-start,.852,.24,wall,'cream')
  // 实拍中下方窗户位于梯段里侧，外侧两根落水管沿白墙下到灰棚。
  at(end,-inset/2,-PI/2,()=>panes(0,5.823,.158,inset-.21,1.69,4,'#30473f'))
  for(const u of [1.33,1.56,10.86,11.08,16.35]){
   cyl(u,top/2+.16,.254,.058,top-.32,'#abafa8','metal',.058,8)
   for(let f=1;f<=b.n;f++)cyl(u,b.y(f)-.64,.254,.079,.077,'#767f79','metal')
  }
  for(let f=1;f<b.n;f++){
   const y=b.y(f),h=b.y(f+1)-y
   const {start:a,end:e,inset:d}=eastNotch
   const ledge=w=>{
    box(0,y+.448,0,w,1.073,.213,wall,'cream')
    box(0,y+.983,.005,w,.066,.274,edge,'stone')
    box(0,y+h-.218,0,w,.465,.267,wall,'cream')
   }
   at((a-z)/2,0,0,()=>ledge(a+z))
   box(-4.52,y+h/2,.036,.47,h,.427,wall,'cream')
   box(.48,y+.427,.256,1.74,.092,.096,'#a2a59e','metal')
   const k=b.z-b.stairs[1].start
   at((k+a)/2,-d,0,()=>ledge(k-a))
   if(f===1)at(a,-d/2,PI/2,()=>ledge(d))
   else{
    box(a,y+h/2,-d/2,.188,h,d,wall,'cream')
    // 挑廊顶下的悬吊晾架和外沿管线。
    for(const u of [-1.62,.31,2.26]){
     for(const v of [-1.69,-.437])cyl(u,y+h-.62,v,.019,.692,edge,'metal')
     box(u,y+h-.967,-1.058,.043,.051,1.58,'#646b66','metal')
    }
    for(let i=0;i<5;i++)box(.32,y+h-.94,-.42-i*.312,4.658,.033,.035,'#58625e','metal')
    for(const [u,v] of [[-9.84,-1.955],[-6.32,-1.955]])cooling(u,y+2.457,v)
   }
   box(e,y+h/2,-d/2,.249,h,d,wall,'cream')
   box(a,y+h/2,-d,.283,h,.281,wall,'cream')
   for(const [l,r] of [[-z,-12.15],[-5.31,-3.68],[3.12,a],[e,z]])
    box((l+r)/2,y+h/2,-.033,r-l,h,.25,wall,'cream')
   if(f===1){
    for(const [l,r] of [[-12.15,-5.31],[-3.68,3.12]])panes((l+r)/2,y+2.234,.008,r-l,2.489,6,'#34584b',true)
    at(a,-d/2,PI/2,()=>panes(0,y+2.234,.012,d,2.489,4,green,true))
   }else{
    for(const [u,v] of [[-10.75,0],[-2.33,0],[6.56,d]]){
     box(u,y+1.23,-2.214-v,1.302,2.46,.094,'#40514c','metal')
     box(u,y+1.753,-2.155-v,.939,.774,.046,'#68827c','glass')
     box(u+.386,y+1.06,-2.112-v,.163,.054,.066,edge,'metal')
    }
    panes(-14.28,y+1.864,.127,1.27,1.48,2)
   }
   for(const [l,r,v] of [[-14.67,-10,0],[-3.49,1.3,0],[1.31,e,d]])
    box((l+r)/2,y+.102,-2.198-v,r-l,.204,.118,'#895d50','stone')
  }
  for(const u of [-15.88,-6.51,3.23]){
   cyl(u,top/2,.202,.074,top,'#babdb6','metal',.074,7)
   for(let f=1;f<=b.n;f++)cyl(u,b.y(f)-.317,.202,.096,.097,trim,'metal',.096,7)
  }
 })
 at(0,-z,PI,()=>{
  for(let k=0;k<4;k++){
   const u=(k-1.5)*10.09
   for(const f of [2,3]){
    const y=b.y(f)
    panes(u-3.26,y+2.263,.059,1.189,1.101,2,'#475e58')
    panes(u+2.96,y+2.235,.059,1.373,1.205,2,'#475e58')
    for(const s of [-1,1]){
     box(u+s*1.04,y+2.229,.017,1.624,2.45,.106,'#555e58')
     box(u+s*1.04,y+1.106,.295,1.647,.235,.697,edge,'stone')
     box(u+s*1.94,y+2.265,.26,.166,2.561,.693,wall,'cream')
    }
    box(u,y+2.26,.261,.408,2.553,.695,wall,'cream')
   }
   panes(u,b.y(1)+2.234,.163,4.942,1.376,5)
   if(k===1||k===2)panes(u,2.331,.122,4.589,1.281,5,'#51665f')
   for(const s of [-1,1])cyl(u-4.569+s*.121,(top+base)/2,.18,.071,top-base,edge,'metal',.071,7)
  }
 })
}
function courtyardRoof(b){
 W.part='食堂 · 屋面天井'
 const x=b.width/2,z=b.d/2,y=b.y(b.n)
 // 俯拍 0965 和河侧 0109。天井位置、进深估算，只还原可见的围壁，不延伸至已开放的二楼。
 const {l,r,n,s}=skywell,w=r-l,d=s-n,mid=(l+r)/2
 const plate=(a,e,c,f)=>{
  box((a+e)/2,y-.148,(c+f)/2,e-a,.296,f-c,wall,'cream')
  box((a+e)/2,y+.045,(c+f)/2,e-a,.09,f-c,roof,'floor')
 }
 for(const [a,e,c,f] of [[-x,x,-z,n],[-x,x,s,z],[-x,l,n,s],[r,x,n,s]])
  northPlate({right:x,z:0},a,e,c,f,plate)
 const {start:A,end:E,inset:D}=eastNotch
 for(const [a,c,f] of [[l,n,s],[r,n,s],[-x,-z,z],[x,-z,-E],[x,-A,z],[x-D,-E,-A]])
  box(a,y+.39,(c+f)/2,.217,.881,f-c,wall,'cream')
 for(const [u,v,t] of [[l,r,n],[l,r,s],[-x,x,-z],[-x,x,z],[x-D,x,-A],[x-D,x,-E]])
  box((u+v)/2,y+.391,t,v-u,.883,.227,wall,'cream')
 // 下方是封闭房间。凹槽的四周和底面遮住内部的未开放楼层。
 box(mid,y-3.32,(n+s)/2,w,.154,d,'#403d39','tar')
 for(const a of [l,r])box(a,y-1.707,(n+s)/2,.187,3.441,d,'#b0ada3','cream')
 for(const a of [n,s]){
  box(mid,y-1.707,a,w,3.441,.187,'#b0ada3','cream')
  for(let j=0;j<9;j++)box(l+(j+.5)*w/9,y-1.64,a+(a===n?.104:-.104),2.953,1.636,.063,'#4e5753','glass')
 }
 const tank=-20.43
 cyl(tank,y+1.34,-10.11,1.092,2.32,'#d8d8d3','metal',1.092,24)
 for(let i=0;i<7;i++)cyl(tank,y+.213+i*.375,-10.11,1.117,.052,'#a5a7a6','metal',1.117,24)
 cyl(tank,y+2.548,-10.11,.311,.124,edge,'metal',.311,16)
 cooling(tank,y+.556,-8.09,-PI/2)
 for(const v of [5.4,5.9]){
  beam([-x+.28,y+.286,v],[x-.28,y+.286,v],.058,trim,'metal')
  for(let k=0;k<6;k++)cyl(-17+k*6.62,y+1.059,v,.054,1.935,wall,'metal',.054,7)
 }
 beam([tank,y+.32,-10.11],[tank,y+.32,5.9],.063,edge,'metal')
}
export function diningExterior(b){
 at(b.x,b.z,0,()=>{
  south(b)
  west(b)
  otherSides(b)
  courtyardRoof(b)
 })
}
