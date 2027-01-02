import {W,at,loc,block,box,ell,cyl,beam,face,sign,seg,mark,pad,shadow,wall,zone} from './world.js'
import {PI,eastTablet,parkingGate} from './data.js'
import {glass} from './architecture.js'
import {noticeStand} from './bulletin/stand.js'
import {nameWall} from './gateDetails.js'

// 老校区影集 563uzcws 的正面照、百年校庆相册 4wzeleq9 的门前和塔下照片。
// 门轴和两条分流线以金球为基准，校庆门架仍沿用同一局部坐标。
// 0766、0767：网格顺两侧折墙扩到近半幅车道。逐条与梯形边求交。
function crosshatch(back,front,l,r,L,R,step){
 const edge=[[l,back],[r,back],[R,front],[L,front]]
 const paint=(a,b,y,w)=>seg(a,b,len=>box(0,y,0,len,.009,w,'#f1d17b','line'))
 for(let j=0;j<4;j++)paint(edge[j],edge[(j+1)%4],.137,.116)
 for(const s of [-1,1]){
  const t=edge.map(([x,z])=>x+s*(z-back))
  for(let k=Math.min(...t)+step;k<Math.max(...t);k+=step){
   const hits=[]
   for(let j=0;j<4;j++){
    const i=(j+1)%4
    if((t[j]>k)===(t[i]>k))continue
    const f=(k-t[j])/(t[i]-t[j])
    hits.push(edge[j].map((v,d)=>v+(edge[i][d]-v)*f))
   }
   if(hits.length===2)paint(...hits,s>0?.132:.128,.094)
  }
 }
}
function forecourt(){
 const yellow='#e0b55d',white='#f1ecda'
 pad(0,5.24,31.6,9.68,.111,'#8b8378','asphalt')
 crosshatch(2.27,12.29,-10.42,10.15,-12.37,13.79,1.84)
 at(-parkingGate.z-9,parkingGate.x-190,0,()=>crosshatch(1.18,11.99,-2.59,2.59,-6.94,4.74,2.01))
 // 门内朝城上路的车道箭头及减速带。两边检查棚之间留出人行通路。
 for(const x of [-.44,3.74])box(x,.137,-3.2,.108,.013,7.06,yellow,'line')
 for(let i=0;i<15;i++){
  const x=-.157+i*.258
  box(x,.135,-5.08,.249,.066,.337,i%2?'#383939':'#d8b34e','block')
  box(x,.17,-5.08,.249,.015,.119,i%2?'#454640':'#ffde75','trim')
 }
 box(1.64,.147,-3.91,.138,.015,1.43,white,'line')
 face([[1.337,.155,-3.33],[1.623,.155,-2.64],[1.951,.155,-3.33]],white,'paint')
}

function guardWindow(x,z,angle,width){
 at(x,z,angle,()=>{
  const trim='#c7c6b9'
  box(0,1.938,0,width+.19,1.92,.11,trim,'metal')
  glass(0,1.938,-.029,width,1.78,0,false,false)
  const n=Math.ceil(width/.86)
  for(let i=0;i<=n;i++)box((i/n-.5)*width,1.938,.107,.048,1.81,.05,trim,'metal')
  box(0,2.487,.114,width,.054,.048,trim,'metal')
  box(0,1.001,.061,width+.27,.094,.292,'#d9cebb','stone')
 })
}

// 从城上路看，左侧黑色读卡机伸出黄黑道闸，门房柱旁的另一根收在檐外。
function checkpoints(){
 const dark='#303639',amber='#e99f2c',silver='#bfc1bc'
 for(const [x,z,col] of [[-4.55,1.44,dark],[4.921,2.218,amber]]){
  box(x,.17,z,.56,.117,.565,'#938d86','stone')
  box(x,.692,z,.41,1.042,.425,col,'metal')
  box(x,1.22,z,.424,.054,.434,col,'metal')
  box(x,.971,z+.222,.293,.226,.022,dark,'metal')
  for(const j of [-1,0,1])box(x+j*.083,.983,z+.239,.049,.028,.014,j?'#7fc573':'#e77653','light')
  block(x,z,.518,.519,1.255)
  if(x<0){
   cyl(x,1.357,z,.037,.265,dark,'metal')
   box(x,1.532,z,.302,.115,.339,'#e3e3d9','metal')
   box(x,1.464,z+.151,.202,.086,.083,dark,'metal')
   W.eastBoom=loc(x,1.124,z+.244)
  }else{
   box(x-.069,2.289,z+.221,.097,2.357,.094,amber,'metal')
   for(let i=0;i<3;i++)box(x-.069,1.65+.695*i,z+.221,.101,.165,.099,dark,'metal')
   box(x,3.466,z+.221,.319,.11,.237,silver,'metal')
  }
 }
 // 门卫窗边的摄像头、蓝色值班栏与一张折椅。
 beam([5.44,2.781,2.262],[5.14,2.781,2.607],.024,silver,'metal')
 box(5.139,2.855,2.609,.196,.127,.337,'#ece8d9','metal',-.47)
 box(5.068,2.854,2.755,.152,.105,.032,dark,'metal',-.47)
 box(5.355,1.693,1.965,.067,.816,.48,'#2a73a6')
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  box(5.317,1.442+j*.241,1.874+k*.187,.019,.162,.143,'#eeeadd')
  box(5.301,1.461+j*.241,1.874+k*.187,.014,.09,.102,'#54779a')
 }
 box(6.905,.562,2.281,.46,.059,.439,'#b9ab8b','wood')
 box(6.905,.932,2.066,.459,.182,.069,'#c8b994','wood')
 for(const x of [6.711,7.096]){
  beam([x,.119,2.064],[x,.948,2.069],.019,silver,'metal')
  beam([x,.119,2.486],[x,.565,2.205],.017,silver,'metal')
 }
 block(6.905,2.277,.464,.424,1.028)
}

// 金球全景转向城上路，校内南侧墙脚随路缘折向门塔。青瓦、漏孔和嵌石
// 按画面比例推算，碑面只表示行列。校庆外侧的临时横匾仍由 centenary 单独绘制。
function innerWall(){
 W.part='东门内 · 青瓦墙'
 // 棚后转向楼前，沿凸窗下方留窄缝，西端短折段嵌入山墙角。
 const corners=[[189,-2.62],[185,.22],[184.16,5.92],[179.43,5.92],[175.8,5.49],[163.3,4.36],[159.4,3.91],[148.52,2.96],[148.42,4.12]]
 for(let i=1;i<corners.length;i++)seg(corners[i-1],corners[i],w=>{
  const n=Math.max(1,Math.round(w/3.8))
  wall(0,0,w+.055,.384,2.17,'#aba79b','stone')
  box(0,.295,0,w+.097,.42,.57,'#9e9081','stone')
  box(0,1.037,.206,w,1.019,.066,'#34383c','stone')
  for(const y of [.534,1.57,2.096])box(0,y,.189,w,.091,.172,'#9a9991','stone')
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   box(x,1.332,.241,Math.min(w*.51,.794),.059,.012,'#c8ad76')
   for(let k=0;k<7;k++)for(let r=0;r<4;r++){
    box(x+(k-3)*w/n*.126,1.157-r*.139,.241,Math.min(w/n*.1,.263-.027*((k+r+j)%4)),.023,.012,'#ac9369')
   }
  }
  for(let j=0,count=Math.ceil(w/.237);j<count;j++){
   const x=w*((j+.5)/count-.5)
   if(j%2)box(x,1.921,.201,.193,.148,.023,'#3c3936')
   beam([x,2.344,-.253],[x,2.155,.431],.065,j%3?'#616566':'#777775','stone',6)
  }
  box(0,2.231,.057,w+.088,.139,.709,'#555a59','slate')
  box(0,2.38,-.264,w+.091,.124,.126,'#61615b','stone')
  if(i>1){
   box(-w/2,1.064,0,.214,2.125,.526,'#96958a','stone')
   box(-w/2,2.277,.041,.293,.281,.846,'#515559','slate')
  }
  mark(0,0,w,.57,'#71675b',4)
 })
}
// 从“校园校训”回望传达室，北侧碑墙分两段，开口可见车棚。
// 依门卫室、棚檐和树列估计高度和折点。孔洞留空，未辨明的碑文只表示排版。
function northWall(){
 W.part='东门内 · 车棚前碑墙'
 const runs=[[[151.3,-26.54],[162.6,-19.7]],[[162.6,-19.7],[168.62,-19.48]],[[171.26,-19.48],[186.43,-19.48]]]
 for(const [a,b] of runs)seg(a,b,w=>{
  const bays=Math.round(w/5.4),span=w/bays
  wall(0,0,w+.05,.32,1.91,'#92988e','stone')
  box(0,.272,0,w+.08,.353,.453,'#837b72','stone')
  for(let j=0;j<bays;j++){
   const x=(j+.5)*span-w/2
   box(x,1.102,.166,span-.68,1.057,.052,'#33383a','stone')
   if(j===bays-1&&a[0]!==162.6)continue
   box(x,1.441,.197,.84,.043,.014,'#c6a373')
   for(let row=0;row<4;row++)for(let k=-2;k<=2;k++)
    box(x+k*span*.15,1.278-row*.138,.197,span*(.103+.009*((k+row+2)%4)),.021,.012,'#ab926b')
  }
  for(const y of [.483,1.789,2.116])box(0,y,0,w+.061,.084,.403,'#adb0a5','stone')
  const n=Math.ceil(w/.264)
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   box(x,1.983,0,.113,.195,.293,'#898e84','stone')
   beam([x,2.33,-.241],[x,2.153,.371],.066,'#535959','slate',6)
  }
  box(0,2.202,.059,w+.08,.103,.664,'#535a59','slate')
  box(0,2.366,-.25,w+.11,.091,.122,'#6c6f68','stone')
  mark(0,0,w,.42,'#767775',4)
 })
 // 门房旁检查棚有封闭侧板和一块斜靠的导览板。
 wall(178.22,-15.18,.094,4.72,2.95,'#65717b','metal')
 for(let j=-3;j<=3;j++)box(178.163,1.542,-15.18+j*.622,.02,2.711,.022,'#515e66','metal')
 noticeStand('old')
 // 箭头与排水箅在北侧行车带，箭头向西并有右转支线。
 pad(171,-11.39,2.28,.117,.135,'#f2efdf','line')
 face([[169.04,.139,-11.39],[170.08,.139,-11.65],[170.08,.139,-11.13]],'#f2efdf','paint')
 pad(171.46,-11.79,.113,.83,.135,'#f2efdf','line')
 face([[171.46,.139,-12.82],[171.19,.139,-12.07],[171.73,.139,-12.07]],'#f2efdf','paint')
 for(const x of [164.63,174.02]){
  pad(x,-13.31,.62,.38,.139,'#807d74','metal')
  for(let j=-3;j<=3;j++)pad(x+j*.074,-13.31,.037,.285,.146,'#414547','metal')
 }
}
export function eastGate(){
 northWall()
 innerWall()
 at(190,-9,PI/2,()=>{
  const c='#9d3d36',brick='#853735'
  W.part='东大门'
  zone('east',0,0,24,4,13)
  block(eastTablet.x,eastTablet.z+.13,eastTablet.width+.36,.94,3)
  mark(eastTablet.x,eastTablet.z,eastTablet.width,.94,'#877968',4)
  forecourt()
  nameWall()
  wall(-6.38,0,2.17,2.21,10.91,c,'brick')
  box(-6.38,12.67,0,2.28,2.14,2.28,c,'brick')
  for(let j of [-.8,.8])for(let i of [-.77,.77])box(-6.38+i,11.27,j,.391,.78,.38,c,'brick')
  for(let y of [10.91,11.61,13.76])box(-6.38,y,0,2.321,.065,2.327,'#74332e','metal')
  cyl(-6.38,14.022,0,.404,.57,'#cac4b9','metal',.372,16)
  for(const y of [6.43,7.38]){
   beam([-5.36,y,.61],[-5.014,y+.19,.61],.034,'#666760','metal')
   box(-5.014,y+.194,.61,.224,.172,.364,'#484a47','metal')
   box(-4.898,y+.194,.61,.013,.129,.292,'#dfd6bc','light')
  }
  for(let j of [-.82,.82])box(-6.38+j,14.06,0,.43,.93,1.99,c,'brick')
  ell(-6.38,14.575,0,.646,.646,.646,'#c6c9b8','metal','globe')
  cyl(-6.38,16.05,0,.289,2.39,'#d7d5bf','metal',.01,16)
  wall(8.52,-.88,5.94,5.46,3.33,brick,'brick')
  guardWindow(8.744,1.887,0,4.183)
  guardWindow(8.43,-3.643,PI,4.482)
  guardWindow(5.523,-1.023,-PI/2,4.033)
  box(8.1,3.296,-.95,7.42,.104,6.819,'#d7d1c4','metal')
  for(let i=0;i<3;i++)box(5.627+i*2.49,3.223,2.139,1.173,.049,.106,'#fff3d3','light')
  box(8.1,3.54,-.95,7.34,.46,6.78,brick,'brick')
  for(let j of [-1,1]){
   box(8.09+j*3.24,3.96,-.86,.817,.67,6.46,c,'brick')
   for(let k=0;k<9;k++){
    let t=k/9,u=(k+1)/9
    face([[8.1+j*t*3.2,3.687,2.474],[8.1+j*u*3.2,3.687,2.474],[8.1+j*u*3.2,3.74+u**3*.719,2.474],[8.1+j*t*3.2,3.74+t**3*.719,2.474]],c,'flat')
   }
  }
  box(5.938,1.709,1.958,1.09,3.14,.56,brick,'brick')
  block(5.938,1.958,1.09,.562,3.29)
  box(5.938,1.72,2.249,.956,2.387,.044,'#757270','metal')
  sign('江西省大余中学',5.709,1.719,2.281,.457,2.303,'#28201d','#c6c2b9',0,'kai',true)
  sign('中共大余中学委员会',6.168,1.719,2.281,.409,2.303,'#942d26','#d8cec0',0,'song',true)
  checkpoints()
  box(10.9,.741,1.903,.564,.422,.041,'#164b83','metal')
  sign('城上路',10.9,.854,1.931,.453,.125,'#ffffff','',0,'sans')
  sign('81',10.9,.665,1.931,.366,.192,'#ffffff','',0,'sans')
  for(let s of [-1,1]){
   let x=s*5.4
   for(let k=0;k<6;k++){
    let xx=x-s*k*.28
    box(xx,.93,-.51,.073,1.61,.155,'#87938f','metal')
    for(const z of [-.67,-.35]){
     box(xx,.91,z,.052,1.469,.053,'#bfbbb3','metal')
     box(xx,.176,z,.089,.181,.073,'#383c3e','metal')
    }
    box(xx,1.715,-.51,.075,.093,.407,'#c2c7c7','metal')
    if(k<5)for(let v of [-1,1])beam([xx,.91-.64*v,-.51],[xx-s*.28,.91+.64*v,-.51],.035,'#acb4ab','metal',6)
   }
   box(s*3.955,.9,-.51,.246,1.577,.536,'#68716f','metal')
   box(s*3.955,1.274,-.222,.176,.33,.052,'#914038','metal')
   block(s*4.664,-.51,1.596,.431,1.74)
  }
  // 从校内回望城上路，门口左右各有一座低矮的平顶遮棚。
  for(let side of [-1,1])at(side*6.18,-8.69,0,()=>{
   for(let s of [-1,1])for(let t of [-1,1]){
    wall(s*1.714,t*2.317,.092,.097,2.976,'#737970','metal')
    beam([s*1.71,2.57,t*2.32],[s*1.17,2.931,t*2.32],.037,'#afb0ac','metal',5)
   }
   box(0,3,0,4.745,.156,6.259,'#e9e9dc','metal')
   for(let k=-10;k<=10;k++)box(.219*k,3.089,0,.042,.04,6.211,'#cfcfc5','metal')
   for(let k of [-1,1]){
    box(k*2.381,2.914,0,.076,.228,6.316,'#d1d1c9','metal')
    box(0,2.885,k*2.324,4.476,.109,.084,'#999a96','metal')
   }
   box(side*.931,.808,.06,1.077,.099,2.78,'#948676','stone')
   for(let k of [-1,1])box(side*.931,.389,k*1.258,.963,.761,.131,'#777a76')
   block(side*.931,.06,1.077,2.78,.903)
   mark(0,0,4.745,6.259,'#c5c4be',4)
   shadow(0,0,7.61,7.19,.64,.21)
  })
  mark(-8.3,0,8,2.4,'#b05841',5)
  mark(8.35,-.61,6.66,6.4,'#b05841',5)
  shadow(0,0,35,10,.7,.12)
 })
}
