import {W,at,block,curb,box,cyl,beam,face,sign,mark,seg,pad,shadow,wall,zone} from './world.js'
import {schoolAxis} from './dimensions.js'
import {PI,rng,southPortal} from './data.js'
import {tree} from './landscape.js'
import {arch} from './architecture.js'

// 校园影集第 1、7 幅与校庆相册第 68 幅。正面为两道浅拱，门窗上半部有放射状铁花。
// https://www.meipian.cn/563uzcws  https://www.meipian.cn/4wzeleq9
function southArch(clay){
 const radius=1.73,base=3.28,crown=1.11,metal='#59332c',edge='#a15c3d'
 const point=(t,rise,z)=>[radius*Math.cos(t),base+crown*Math.sin(t)+rise,z]
 for(let j=0;j<30;j++){
  const a=j*PI/30,b=(j+1)*PI/30
  const band=(lo,hi,z0,z1,c)=>face([point(a,lo,z0),point(b,lo,z0),point(b,hi,z1),point(a,hi,z1)],c)
  // 门楣内缩三层，拱券上沿接两行金字。
  band(0,0,-.57,.408,'#975639')
  band(0,.155,.408,.436,'#d69368')
  band(.155,.155,.436,.502,edge)
  band(.155,.382,.502,.502,'#f0b688')
  band(.382,.382,.502,.57,edge)
  for(const [z,lo] of [[.57,.382],[-.57,0]]){
   const p=point(a,lo,z),q=point(b,lo,z)
   face([p,q,[q[0],8.5,z],[p[0],8.5,z]],clay)
  }
  beam(point(a,0,.339),point(b,0,.339),.048,metal,'metal',6)
  face([[0,base,.224],point(a,0,.224),point(b,0,.224)],'#554842','glass')
  face([[0,base,.374],[.336*Math.cos(a),base+.32*Math.sin(a),.374],[.336*Math.cos(b),base+.32*Math.sin(b),.374]],metal,'metal')
 }
 for(let i=1;i<22;i++){
  const t=i*PI/22
  beam([0,base,.33],point(t,0,.33),i===11?.054:.017,metal,'metal',6)
 }
 box(0,base,.323,3.47,.111,.148,metal,'metal')
 // 典礼照片中开门时能望见图书馆。红门取向内打开的状态，保留上段窗格。
 for(const side of [-1,1]){
  const x=side*1.57,z=-.6,paint='#bc2923'
  box(x,1.217,z,.077,2.122,1.66,paint,'metal')
  for(let i=0;i<11;i++)box(x-side*.047,1.2,z-.739+.148*i,.019,2.08,.025,'#93231e')
  for(const y of [.246,1.201,2.247,3.153])box(x,y,z,.136,.107,1.685,'#8e251d','metal')
  for(const u of [-.792,.792])box(x,1.695,z+u,.158,3,.108,paint,'metal')
  for(let j=-3;j<=3;j++)box(x,2.689,z+j*.201,.043,.852,.029,'#693f36','metal')
  block(x,z,.16,1.69,3.25)
 }
}

function tiledHall(){
 // 屋脊、筒瓦、檐口和曲线封火墙分开绘制。
 let cap='#b33536',dark='#943639',tile='#d44345'
 for(let k of [-1,0,1]){
  const x=k*6.541,w=k?4.881:8.21,a=x-w*.5,b=x+w*.5,m=-4.91
  let ridge=u=>7.892-Math.max(0,Math.abs(u)-4.1)*.359-(k?.281:0),slope=(u,z)=>ridge(u)-Math.abs(z-m)*.245
  for(let side of [-1,1]){
    let e=side>0?.096:-9.985
    const p=(u,z)=>[u,slope(u,z),z]
    face([p(a,m),p(b,m),p(b,e),p(a,e)],tile,'brick')
    beam(p(a,e),p(b,e),.104,cap,'flat',7)
    let count=Math.ceil(w/.168)
    for(let j=0;j<=count;j++){
     let u=a+j*w/count
     beam(p(u,m),p(u,e),.04,j%3?cap:'#cd5145','flat',6)
    }
    for(let j=0;j<9;j++){
     let z=m+(e-m)*j/9
     beam(p(a,z),p(b,z),.02,dark,'flat',5)
    }
  }
  beam([a,ridge(a)+.051,m],[b,ridge(b)+.051,m],.129,cap,'flat',8)
  const h=slope(x,-9.833),clay='#d49c71'
  if(k){
    const jamb=k*4.105
    face([[a,0,-9.833],[b,0,-9.833],[b,slope(b,-9.833),-9.833],[a,slope(a,-9.833),-9.833]],clay,'block',[[0,0],[w,0],[w,slope(b,-9.833)],[0,slope(a,-9.833)]])
    // 在两段高低屋面间封檐，侧面与背面同宽。
    for(const e of [-9.985,.096]){
     const y=slope(jamb,e),r=ridge(jamb)
     face([[jamb,y,e],[jamb,r,m],[jamb,r+.292,m],[jamb,y+.292,e]],'#9c553e')
    }
    const end=k*8.9815
    face([[end,4.29,-9.833],[end,4.29,0],[end,slope(end,0),0],[end,ridge(end),m],[end,slope(end,-9.833),-9.833]],clay)
  }else{
    arch(0,-9.579,1.73,3.05,h,.509,clay,'block',0)
    for(const s of [-1,1])box(s*2.9175,h/2,-9.579,2.375,h,.509,clay,'block')
  }
  beam([a,slope(a,-9.858)-.112,-9.858],[b,slope(b,-9.858)-.112,-9.858],.088,dark,'wood',6)
 }
}

// 南门全景中，门楼两翼的实墙向街面折出。墙高按门洞拱脚和柱座比例估计。
function streetWing(s){
 const {jamb,spread,run}=southPortal,h=3.28
 seg([jamb*s,0],[spread*s,run],w=>{
  wall(0,0,w+.075,.411,h,'#d69060','flat')
  box(0,.202,0,w+.079,.24,.458,'#a16346','stone')
  for(const side of [-1,1]){
   for(let k=0;k<19;k++)box(0,.369+k*.151,side*.209,w,.009,.011,'#ad6f50')
   box(0,h-.233,side*.222,w,.066,.081,'#975439')
  }
  box(0,h+.018,0,w+.163,.143,.55,'#b57550','flat')
  box(0,h+.109,0,w+.23,.062,.588,'#9b5b41','stone')
  mark(0,0,w,.52,'#bd805f',4)
 })
 // 右侧墙垛旁可见落水管，一直贴墙到地面。
 if(s>0){
  cyl(9.29,2.46,.749,.067,4.658,'#67483d','metal')
  for(const y of [.674,2.38,4.353])cyl(9.29,y,.749,.086,.055,'#503e33','metal')
  beam([9.29,4.76,.749],[9.29,5.057,.519],.07,'#67483d','metal')
 }
}
export function southGate(){
 at(schoolAxis,southPortal.z,0,()=>{
  const oldRand=W.rand;W.rand=rng(67513)
  let c='#edb382',trim='#efbd91',deep='#a16546',stone='#453936'
  W.part='南大门'
  zone('south',0,-4.92,18.8,10.1,9)
  // 影像里两侧棚屋抵近校墙，门前为向街面略张开的灰色铺地。
  face([[-13.72,.135,-.48],[-14.6,.135,7.45],[14.6,.135,7.45],[13.72,.135,-.48]],'#626567','asphalt')
  pad(0,-12.53,25.23,8.87,.131,'#818381','asphalt')
  pad(0,-4.94,4.83,11.36,.139,'#978d7d','paving')
  for(const z of [.36,-9.88])pad(0,z,3.48,.34,.153,'#c3b4a2','stone')
  // 校门禁停线与建桂街平行，门洞正前方留出无桩通路。
  const gold='#d3ab54',width=21.6,depth=3.98
  at(0,9.58,0,()=>{
   for(const s of [-1,1]){
    box(0,.098,s*depth/2,width,.014,.085,gold,'line')
    box(s*width/2,.098,0,.085,.014,depth,gold,'line')
    for(let j=-11;j<=11;j++){
     const a=Math.max(-depth/2,-width/2-j),b=Math.min(depth/2,width/2-j)
     if(b<=a)continue
     box(j+(a+b)/2,.099,(a+b)*s/2,(b-a)*Math.SQRT2,.012,.064,gold,'line',-s*PI/4)
    }
   }
  })
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const x=s*(2.93+j*1.55)
   cyl(x,.47,6.81,.099,.69,'#616564','metal')
   for(const y of [.473,.69])cyl(x,y,6.81,.104,.068,'#e8c471','metal')
   block(x,6.81,.215,.215,.84)
  }
  tiledHall()
  for(let s of [-1,1]){
   wall(s*2.917,-4.63,2.385,10.0,6.41,c,'block')
   wall(s*3.132,0,2.808,1.14,8.49,c,'flat')
   wall(s*6.753,0,4.947,.978,5.34,c,'flat')
   wall(s*6.47,-4.9,4.746,9.03,4.457,'#aa5946','brick')
   wall(s*8.937,-4.89,.39,9.186,4.839,'#a54f3d','brick')
   // 0815 两侧红砖山墙上是带铁格的方窗。
   for(const v of [-2.37,-7.33]){
    box(s*9.158,2.04,v,.068,1.832,1.916,'#455659','glass')
    for(let i=-4;i<=4;i++)box(s*9.204,2.04,v+i*.224,.047,1.873,.034,'#85887d','metal')
    for(const h of [1.15,2.21,2.94])box(s*9.214,h,v,.056,.069,1.96,'#c2b8aa','metal')
    box(s*9.196,1.076,v,.347,.144,2.18,'#b5ac98','stone')
   }
   let f=t=>[s*(4.386+4.73*t),5.338+1.577*(1-t)**2.36]
   for(let j=0;j<18;j++){
    let [x,y]=f(j/18),[u,v]=f((j+1)/18)
    for(let e of [-1,1]){
     let z=e*.492
     face([[x,5.317,z],[u,5.317,z],[u,v,z],[x,y,z]],c)
     beam([x,y,z],[u,v,z],.106,trim,'flat',7)
     beam([x,y-.185,z],[u,v-.185,z],.041,deep,'flat',5)
    }
    face([[x,y,.51],[u,v,.51],[u,v,-.51],[x,y,-.51]],'#817066','flat')
   }
   for(let x of [4.98,8.754])box(s*x,3.23,.502,.092,4.087,.107,trim)
   box(s*6.765,1.235,.503,3.729,.107,.118,deep)
   wall(9.16*s,0,.61,1.27,5.437,c,'flat')
   box(s*9.16,5.433,0,.733,.199,1.355,deep)
   streetWing(s)
   // 窄面砖横缝沿拱券和两边的弧形墙收口。
   for(let j=1;j<=54;j++){
    const y=.123+j*.153
    const seam=(l,r,z)=>{if(r>l)box(s*(l+r)/2,y,z,r-l,.009,.009,'#c48d68')}
    const start=y<3.662?1.73:1.73*Math.sqrt(Math.max(0,1-((y-3.662)/1.11)**2))
    seam(start,4.461,.573)
    if(y<6.85)seam(4.461,y<5.338?8.93:8.93-4.544*((y-5.338)/1.577)**(1/2.36),.492)
   }
   let u=3.392*s
   for(let [y,r,h,R,col] of [[.601,1.576,.963,1.577,stone],[1.165,1.63,.175,1.485,'#584940'],[1.341,1.476,.197,1.279,'#4e423e'],[1.503,1.308,.206,1.024,stone],[1.632,1.053,.104,.982,'#816558'],[8.611,1.073,.224,1.111,stone],[8.776,1.148,.137,1.152,'#e9d5bd'],[8.869,1.114,.099,1.11,stone]])cyl(u,y,.497,r,h,col,'stone',R,28)
   cyl(u,5.12,.497,.973,7.007,'#d52228','metal',.926,36)
   sign(s===1?'戴月披星酬夙愿':'培桃育李铸师魂',u,5.093,1.487,.851,6.287,'#ffda80','',0,'kai',true)
   block(u,.5,3.14,3.16,8.9)
   if(s<0){
    const x=-5.74,z=-16.87
    cyl(x,.28,z,2,.36,'#dad3c2','stone',2,36)
    cyl(x,.467,z,1.813,.043,'#6c5d42','ground',1.801,36)
    tree(x,z,12.53,'camphor')
    curb(x,z,1.999,.511)
    mark(x,z,3.96,3.96,'#8ea362',4,1.957)
   }
   box(s*1.948,2.296,-4.959,.587,4.326,9.481,'#766259','block')
  }
  tree(-14.64,5.86,11.62,'camphor')
  southArch(c)
  box(0,5.807,-4.906,3.64,1.758,8.969,'#735143','block')
  box(0,8.517,0,9.207,.241,1.391,deep)
  box(0,8.736,0,7.86,.27,1.288,trim)
  box(0,8.921,0,5.627,.132,1.19,'#785f53')
  for(const [words,y,w,h] of [['江 西 省',7.287,3.33,.729],['大余中学',6.018,4.5,1.046]]){
   sign(words,.032,y-.053,.584,w,h,'#71422a')
   sign(words,0,y,.606,w,h,'#ffe39d')
  }
  shadow(0,-4.3,23,17,.772,.151)
  mark(0,-4.7,18.93,10.125,'#b9664d',5)
  W.rand=oldRand
 })
}
