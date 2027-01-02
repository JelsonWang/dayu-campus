import {W,at,box,cyl,face,beam,glassPanel} from './world.js'
import {PI} from './data.js'
import {cooling} from './details.js'
import {diningEastZ,diningPillars} from './dimensions.js'
import {foodBay,skywell} from './diningPlan.js'

const wall='#eeeee9',edge='#b2b4ae',trim='#a4b1a9',green='#39715e',roof='#756960'
// 局部正面朝 +z。白色窗框和上方气窗压在玻璃外侧，外廊的内墙只画封闭的门窗。
function panes(x,y,z,w,h,n,tint=green,open=false){
 if(open)glassPanel(x,y,z,w,h,{tint:'#73a494'})
 else box(x,y,z,w,h,.053,tint,'glass')
 for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,z+.043,.054,h,.091,trim,'metal')
 for(const t of [-.5,.23,.5])box(x,y+t*h,z+.053,w+.06,.059,.097,trim,'metal')
}
function south(b){
 const z=b.d/2,left=foodBay.east-b.x+.16,l=-12.15,r=15.36
 const top=b.y(b.n),base=b.y(1),fifth=b.y(4),mid=(l+r)/2,w=r-l
 W.part='食堂 · 南窗及外框'
 // 0101、0961。竖向窗带一直落至一层。东带的下端就是包子铺小窗。
 for(const [a,e] of [[left,-16.93],[-15.81,l],[r,18.64],[19.92,b.width/2]]){
  const floor=a===left?0:base
  box((a+e)/2,(top+floor)/2,z-.076,e-a,top-floor,.533,wall,'cream')
 }
 box(-16.37,top/2,z-.118,1.12,top,.33,wall,'cream')
 for(let j=0;j<16;j++){
  const y=.94+1.21*j
  box(-16.37,y,z+.127,1.12,1.184,.071,j%3?'#275647':green,'glass')
  box(-16.37,y-.603,z+.153,1.13,.052,.105,trim,'metal')
 }
 for(const x of [l,r])box(x,(top+base)/2,z-.91,.44,top-base,2.25,wall,'cream')
 box(mid,base+.101,z+.076,w+.46,1.203,.424,wall,'cream')
 box(mid,base+.715,z+.092,w+.5,.089,.503,edge,'stone')
 box(mid,fifth+.159,z-.86,w+.44,1.43,2.23,wall,'cream')
 box((left+b.width/2)/2,top-.163,z+.077,b.width/2-left,.994,.377,wall,'cream')
 // 二至四层嵌在同一凹面内，五层八个开间靠前，窗下各有一台外机。
 for(let f=1;f<b.n;f++){
  const y=b.y(f),outer=f===4,v=outer?z+.064:z-1.919,span=w/8
  if(outer)box(mid,y+1.935,z-.261,w,3.87,.399,wall,'cream')
  for(let i=0;i<8;i++){
   const x=l+(i+.5)*span
   panes(x,y+(outer?2.184:2.115),v,span-(outer?.536:.378),outer?1.995:2.37,4,(i+f)%3?green:'#2c574e')
   if(f===4||f===3||f===1&&i>4)cooling(x-.894,y+.607,v+.289)
   if(i&&!outer)box(x-span/2,y+1.902,v+.177,.296,3.962,.493,wall,'cream')
  }
  if(!outer)box(mid,y+.101,v+.043,w,.24,.211,'#d3d2c9','stone')
 }
 for(const [a,e] of [[-16.93,l],[r,19.92]])panes((a+e)/2,fifth+2.184,z+.252,e-a,1.995,5)
 for(let i=0;i<10;i++)box(-16.63+3.927*i,top+.34,z+.191,.249,.224,.048,edge,'metal')
}
// 0105，靠梯间的外廊向院内凸出。扇形楼板与弧形栏板共用端点，北段退回柱后。
function porchEnd(y,cap){
 const radius=2.48,u=2.85,end=11.29,front=radius+.14
 const color=cap?roof:'#b9b4a8',high=cap?.77:1.044
 box((u+end)/2,y-.142,front/2,end-u,.284,front,color,'floor')
 box((u+end)/2,y+high/2-.131,front-.076,end-u,high+.262,.182,wall,'cream')
 box((u+end)/2,y+high,front-.075,end-u,.069,.205,edge,'stone')
 const p=(t,h)=>[u-radius*Math.cos(t),y+h,.14+radius*Math.sin(t)]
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
function west(b){
 W.part='食堂 · 院侧弧廊'
 const z=b.d/2,end=foodBay.start-b.z,top=b.y(b.n)
 at(-b.width/2,0,-PI/2,()=>{
  for(let f=1;f<=b.n;f++){
   const y=b.y(f),cap=f===b.n
   porchEnd(y,cap)
   box((.37-z)/2,y+.373,.046,z+.37,1.346,.212,wall,'cream')
   box((.37-z)/2,y+1.062,.046,z+.37,.064,.249,edge,'stone')
   if(cap)continue
   for(const u of [-12.96,-6.1,.286])box(u,y+1.89,-.113,.372,3.8,.401,wall,'cream')
   // 门窗贴在已有内墙上，保留西侧纵廊与二层仓库。
   if(f===1){
    box(-4.92,y+1.94,-2.29,24.08,3.88,.129,wall,'cream')
    for(const u of [-13.6,-8.87,-2.124,3.63])panes(u,y+1.974,-2.207,3.6,2.073,4)
    continue
   }
   for(const u of [-14.6,-5.1,3.62]){
    box(u,y+1.169,-2.155,1.03,2.339,.105,'#594336','wood')
    box(u,y+1.053,-2.088,.174,.053,.077,trim,'metal')
   }
   for(const u of [-15.91,-9.72])panes(u,y+1.739,-2.141,1.3,1.241,2,'#48615d')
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
  box(-12.82,1.58,.086,5.18,3.16,.183,'#53816a','metal')
  for(let j=-2;j<=2;j++)box(-12.82+j*1.252,1.58,.191,.046,3.12,.062,'#436559','metal')
  for(const t of [.51,1.83,2.83])box(-12.82,t,.19,5.13,.043,.035,'#48645a','metal')
  for(const u of [-11.07,-4.87,1.1]){
   panes(u,2.258,.163,1.927,1.381,3,'#4e6661')
   for(let i=-6;i<=6;i++)box(u+i*.143,2.26,.296,.021,1.396,.039,'#808785','metal')
  }
  for(const [mid,len,d,col] of [[entrance,3.41,2.49,'#406fa1'],[9.89,6.18,3.73,'#356699']]){
   box(mid,3.482,d/2,len,.116,d,col,'metal')
   for(let j=0;j<22;j++)box(mid+len*(j/22-.5),3.546,d/2,.037,.043,d,'#728eac','metal')
   for(const k of [-1,1])beam([mid+k*len*.46,3.456,d-.2],[mid+k*len*.46,4.267,0],.037,edge,'metal')
  }
  for(let f=1;f<b.n;f++){
   const y=b.y(f),h=b.y(f+1)-y
   box(0,y+.448,0,b.d,1.073,.213,wall,'cream')
   box(0,y+.983,.005,b.d,.066,.274,edge,'stone')
   box(0,y+h-.218,0,b.d,.465,.267,wall,'cream')
   for(const [l,r] of [[-z,-12.15],[-5.31,-3.68],[3.12,4.01],[8.73,z]])
    box((l+r)/2,y+h/2,-.033,r-l,h,.25,wall,'cream')
   if(f===1){
    for(const [a,e] of [[-12.15,-5.31],[-3.68,3.12],[4.01,8.73]])
     panes((a+e)/2,y+2.234,.008,e-a,2.489,Math.round(e-a),green)
   }else{
    for(const u of [-8.32,-2.33,5.26])box(u,y+1.23,-2.214,1.302,2.46,.094,'#40514c','metal')
    panes(-14.28,y+1.864,.127,1.27,1.48,2)
   }
  }
  for(const u of [-15.88,-4.74,3.54,11.87,14.85]){
   cyl(u,top/2,.202,.074,top,'#babdb6','metal',.074,7)
   for(let f=1;f<=b.n;f++)cyl(u,b.y(f)-.317,.202,.096,.097,trim,'metal',.096,7)
  }
 })
 at(0,-z,PI,()=>{
  for(let k=0;k<4;k++){
   const u=(k-1.5)*10.09
   for(const f of [3,4]){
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
   panes(u,b.y(2)+1.972,.149,5.527,1.273,4)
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
 for(const [a,e,c,f] of [[-x,x,-z,n],[-x,x,s,z],[-x,l,n,s],[r,x,n,s]]){
  box((a+e)/2,y-.148,(c+f)/2,e-a,.296,f-c,wall,'cream')
  box((a+e)/2,y+.045,(c+f)/2,e-a,.09,f-c,roof,'floor')
 }
 for(const [u,v,t,q] of [[l,r,n,s],[-x,x,-z,z]]){
  for(const a of [u,v])box(a,y+.39,(t+q)/2,.217,.881,q-t,wall,'cream')
  for(const a of [t,q])box((u+v)/2,y+.391,a,v-u,.883,.227,wall,'cream')
 }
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
