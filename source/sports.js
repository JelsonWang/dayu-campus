import {lanes} from './newPlan.js'
import {steps} from './architecture.js'
import {pingPong} from './tableTennis.js'
import {W,random as R,choose,loc,pos,at,mark,polyMark,lineMark,block,stair,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,zone} from './world.js'
import {rostrum} from './arrival.js'
import {PI,TAU,rng,D,fieldBank,pingSite,oldCourt,courtWash,washFlights,courtEast,sportsFlag,trackSite,oldGoal,newTrack,newGoal} from './data.js'
import {lamp,smallTree,flag,bench,hedge} from './landscape.js'
const white='#fff6e1'
function courtLine(points,w=.093,y=.138,c=white){
 if(W.part==='老篮球场'){w*=.61;c='#cbd4c4'}
 for(let j=1;j<points.length;j++)seg(points[j-1],points[j],l=>box(0,y,0,l+.012,.008,w,c,'line'))
}
function rectLine(x,z,w,d,t,y){
 courtLine([[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]],t,y)
}
export function oldCourts(){
 const {west,east,north,south,run,drop,steps}=oldCourt
 W.part='老篮球场'
 const tread=run/steps,rise=drop/steps,low=.035-drop
 // 两条楼梯按同一圈线在东南角斜接。踏步、俯视图和脚底判定共用 courtEast。
 const outline=(t,y)=>[[east-t,y,north],[courtEast(south-t)-t,y,south-t],[west+t,y,south-t]]
 for(let j=0;j<steps;j++){
  const t=j*tread,y=.035-j*rise
  const a=outline(t,y),b=outline(t+tread,y),c=outline(t+tread,y-rise),edge=outline(t+tread-.055,y+.003)
  for(let i=0;i<2;i++){
   face([a[i],b[i],b[i+1],a[i+1]],'#bcb8ad','stone')
   face([b[i],c[i],c[i+1],b[i+1]],'#918e86','stone')
   face([edge[i],b[i],b[i+1],edge[i+1]],'#d9d4c9','trim')
  }
  lineMark(outline(t+tread/2,y).map(([x,,z])=>[x,z]),tread,j%2?'#aea99b':'#d5cfc1',3)
 }
 const [ne,se,sw]=outline(run,low),nw=[west+run,low,north]
 // 把两段石坡替换为短梯，避免在踏步上再叠一层斜面。
 let start=north
 const stop=south-run
 for(const center of washFlights){
  const span=courtWash.landing,a=center-span/2,b=center+span/2
  face([[west,.035,start],[west,.035,a],[west+run,low,a],[west+run,low,start]],'#a7a395','stone')
  for(let j=0;j<steps;j++){
   const x=west+tread*(j+.5),y=.035-j*rise
   box(x,y-rise/2,center,tread,rise,span,'#c0bfb9','stone')
   box(x+tread/2-.035,y+.006,center,.065,.011,span,'#f1ede3','trim')
   for(const z of [a,b]){
    face([[x-tread/2,y,z],[x+tread/2,y,z],[x+tread/2,y-rise,z]],'#aca99f','stone')
   }
   mark(x,center,tread,span,j%2?'#c9c6be':'#a7a49a',3)
  }
  start=b
 }
 face([[west,.035,start],[west,.035,south],sw,[west+run,low,start]],'#a7a395','stone')
 face([nw,sw,se,ne],'#9aac9c','worn')
 face([[east,.001,north],[east,.001,south],[courtEast(south),.001,south]],'#a7b97c','grass')
 at(0,0,0,()=>{
  // 北排与西排的长边方向不同，两个球架之间有独立的底座和背撑。
  for(let i=0;i<5;i++)basketball(-129.64,-49.7-i*17.78,PI/2,false)
  for(let i=0;i<3;i++)basketball(-104.92,-51.18-i*31.88,0,false)
  pad(-113.76,-82.8,.102,95.72,.126,'#b48673','worn')
  for(let i=0;i<3;i++)pad(-104.92,-67.023-31.879*i,17.533,.117,.126,'#bc9787','worn')
 },-drop)
 courtFlag()
}

function courtFlag(){
 const {x,z,angle,side}=sportsFlag
 at(x,z,angle,()=>{
  W.part='篮球场 · 方砖升旗台'
  const n=5,tile=side/n
  for(let i=0;i<3;i++){
   const d=side+(2-i)*.49,y=.052+(i+1)*.154
   box(0,y-.086,0,d,.168,d,'#6e3c2c','stone')
   box(0,y-.018,0,d+.032,.026,d+.032,i===2?'#4f3027':'#a66948','stone')
   stair(0,0,d,d,y,y)
   for(const k of [-1,1])for(let j=1;j<n;j++){
    const edge=k*(d/2+.004),u=(j/n-.5)*d
    box(u,y-.095,edge,.012,.13,.009,'#c39c79')
    box(edge,y-.095,u,.009,.13,.012,'#c39c79')
   }
  }
  // 大块棕色瓷砖，台上接缝与正面的分缝对齐。
  const palette=['#98593e','#9a593c','#915038','#a16144','#985334']
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   box(i*tile,.519,j*tile,tile-.014,.027,tile-.014,palette[(i*i+3*j+11)%5],'flat')
  }
  mark(0,0,side+.98,side+.98,'#94563a',6)
  mark(0,0,1.03,1.03,'#f6ece1',7)
  zone('courtflag',0,0,side+.98,side+.98,13.1)
  flag(0,0,12.34,'national',.533)
  for(const k of [-1,1])cyl(.206,.834,.071*k,.009,.56,'#c1b396','metal',.009,6)
  beam([.206,1.08,0],[.099,12.995,0],.009,'#e4d9c1','flat',5)
 })
}

function olderHoop(){
 let green='#2d8564',pale='#4d9a77'
 box(0,.337,15.236,1.117,.458,1.226,green)
 for(let dx of [-.554,.554])box(dx,.232,15.234,.049,.27,1.223,'#23654b')
 box(0,.186,15.862,.972,.072,.035,'#1c4539')
 box(0,2.228,15.348,.167,.126,.021,'#e0e7d7')
 for(let v of [-1,1])box(0,2.22+v*.028,15.361,.129,.015,.016,'#438360')
 box(0,.572,15.236,1.123,.062,1.252,pale)
 box(0,2.265,15.201,.185,3.461,.219,green)
 for(let s of [-1,1]){
  let x=s*.529,z=15.788
  box(x,.717,z,.049,.263,.06,green)
  beam([x,.761,z],[s*.093,1.417,15.303],.038,green,'flat',5)
  beam([x,.672,z],[x,.854,14.689],.033,green,'flat',5)
  beam([x,.854,14.689],[s*.089,1.387,15.114],.035,green,'flat',5)
  beam([s*.096,2.893,15.293],[s*.871,4.064,12.963],.036,pale)
  beam([s*.082,2.39,15.273],[s*.847,3.158,12.962],.033,green)
  box(s*.898,3.596,12.919,.055,1.084,.066,green)
  box(0,3.596+s*.53,12.919,1.839,.056,.068,green)
  box(0,3.596+s*.507,12.873,1.751,.023,.021,'#e3e8dc')
  box(s*.868,3.59,12.879,.026,1.029,.019,'#ddded4')
 }
 box(0,3.576,14.058,.153,.153,2.274,green)
 beam([0,3.761,15.21],[0,3.935,12.968],.071,green)
 beam([0,2.803,15.163],[0,3.251,12.966],.058,green)
 // 旧篮板为透明板，边框和方框单独建模。
 face([[-.886,3.073,12.903],[.886,3.073,12.903],[.886,4.117,12.903],[-.886,4.117,12.903]],'#89aeaa','backboard')
}
// 每片球场都朝本地正 z 端组装。中线两侧共用一只底箱，背靠背的斜撑在底箱中央落脚。
function blueRack(col,paired,drawBase){
 if(!paired||drawBase){
  const center=paired?16.49:15.23,length=paired?3.226:1.423
  box(0,.512,center,1.186,.774,length,col,'metal')
  box(0,.163,center,1.137,.114,length-.052,'#1f2e4a')
  box(0,.91,center,1.2,.061,length+.02,'#4560ac','metal')
  block(0,center,1.152,length,3.5)
  shadow(0,center,2.214,length+1.356,.56,.138)
 }
 for(const s of [-1,1]){
  const x=s*.31
  const v=paired?15.028:14.93
  beam([x,.887,v],[x,3.042,v],.082,col,'metal',5)
  beam([x,.887,paired?16.435:15.842],[x,2.532,v],.057,col,'metal',5)
  beam([x,3.02,v],[x,3.614,13.694],.059,col,'metal',5)
  beam([x,3.614,13.694],[x,3.614,12.947],.059,col,'metal',5)
  beam([x,2.803,v],[x,3.203,12.979],.047,col,'metal',5)
  beam([x,3.076,13.596],[x,3.614,13.694],.039,col,'metal',4)
  beam([x,3.579,13.636],[x,3.181,12.976],.04,col,'metal',4)
  beam([x,3.598,13.699],[x,2.967,14.238],.034,col,'metal',4)
 }
 for(const y of [1.65,2.74])box(0,y,paired?15.028:14.93,.644,.085,.081,col,'metal')
}
export function basketball(x,z,ang=0,modern=false,pairedEnd=0){
 at(x,z,ang,()=>{
  const main=modern?'#d47a77':'#96b5a5',end=modern?'#54a298':'#9cb6a5',surface=modern?'sport':'worn'
  pad(0,0,modern?18.25:17.61,modern?31.92:31.684,.108,modern?end:main,surface)
  if(modern)pad(0,0,15,28,.115,main,surface)
  mark(0,0,modern?18.25:17.61,modern?31.92:31.68,main,3,.4)
  rectLine(0,0,15,28)
  courtLine([[-7.5,0],[7.5,0]])
  courtLine(arc(0,0,1.8,0,TAU,32))
  for(let i=0;i<2;i++)at(0,0,i*PI,()=>{
   pad(0,11.1,4.91,5.8,.121,end,surface)
   mark(0,11.1,4.91,5.8,end,3.1)
   rectLine(0,11.1,4.91,5.8)
   courtLine(arc(0,8.2,1.8,0,TAU,28))
   courtLine([[6.64,14],[6.64,11.19],...arc(0,12.425,6.75,-.184,-PI+.184,31),[-6.64,14]])
   courtLine(arc(0,12.425,1.25,0,-PI,16))
   let col=modern?'#304e9a':'#266048'
   if(!modern)olderHoop()
   else{
   blueRack(col,pairedEnd===(i?-1:1),i===0)
   box(0,3.565,12.914,1.82,1.08,.063,'#c7e1e0','backboard')
   for(let s of [-1,1]){
    box(.921*s,3.565,12.915,.062,1.171,.091,col,'metal')
    box(0,3.565+s*.546,12.916,1.91,.058,.092,col,'metal')
    box(.817*s,3.565,12.869,.026,.952,.013,white)
    box(0,3.565+s*.462,12.869,1.66,.023,.016,white)
   }
   box(0,3.163,12.785,.16,.085,.223,'#d85533','metal')
   }
   for(let s of [-1,1]){
    box(s*.3,3.374,12.84,.043,.46,.023,white)
    box(0,3.374+s*.232,12.84,.64,.045,.023,white)
   }
   let rim=arc(0,12.516,.225,0,TAU,16)
   for(let j=0;j<16;j++){
    beam([rim[j][0],3.18,rim[j][1]],[rim[j+1][0],3.18,rim[j+1][1]],.022,'#da5127','flat',5)
    if(modern){
     if(j%2===0)for(let step of [-3,3]){
      const other=rim[(j+step+16)%16]
      beam([rim[j][0],3.165,rim[j][1]],[other[0]*.71,2.773,12.516+(other[1]-12.516)*.71],.008,'#faf0da','trim',4)
     }
    }else{
     const knot=(i,k)=>{let t=(i+(k%2)*.5)*TAU/16,r=.225-.062*Math.sin(k*.46);return [r*Math.cos(t),3.165-.088*k,12.516+r*Math.sin(t)]}
     for(let k=0;k<4;k++)for(let s of [0,k%2?1:-1])beam(knot(j,k),knot(j+s,k+1),.0067,k?'#ac4439':'#efe8d7','trim',3)
    }
   }
   if(!modern){block(0,15.23,1,1.33,3.5);shadow(0,15,2.27,2.6,.6,.139)}
  })
 })
}
function goals(){
 const {z,half,post,brace,bar}=newGoal,gw=2*half,h=bar-.15
 for(let i=0;i<2;i++)at(0,0,i*PI,()=>{
  for(let a of [-1,1]){
   box(a*gw/2,h/2+.15,z,2*post,h,2*post,white)
   beam([a*gw/2,h+.15,z],[a*gw/2,.15,z+brace],.054,white)
   block(a*gw/2,z,.14,.14,h)
  }
  for(let j=0;j<=10;j++){
   let r=j/10
   box(0,.15+h*(1-r),z+brace*r,gw,.024,.024,white,'trim')
  }
  for(let i=-gw/2;i<=gw/2;i+=.24)beam([i,h+.15,z],[i,.15,z+brace],.013,white,'trim',3)
  box(0,h+.15,z,gw,.127,.135,white);block(0,z+1.7,gw,.11,1.1)
 })
}
// 田径场东侧旗台。沿车道的一面有五扇石栏板，跑道一面留出入口。
function flagRailing(){
 const stone='#ddd7c6',shade='#b3aa9b',width=7.36,z=-.794
 function post(x,z){
  box(x,.848,z,.197,1.318,.201,stone,'stone')
  for(const y of [.269,1.365])box(x,y,z,.242,.107,.242,'#cec7b7','stone')
  cyl(x,1.539,z,.123,.107,stone,'stone',.097,8)
 }
 const step=width/5
 for(let j=0;j<=5;j++)post(step*(j-2.5),z)
 function panel(w){
  box(0,.683,0,w,.826,.118,stone,'stone')
  for(const h of [.304,.99,1.14])box(0,h,0,w,.078,.166,'#eee7d5','stone')
  box(0,.646,-.064,w-.36,.485,.026,shade,'stone')
  for(let i=-2;i<=2;i++){
   const dx=i*.16
   ell(dx,.645+.084*Math.cos(2.47*i),-.082,.153,.086,.033,stone,'stone','tiny')
  }
  block(0,0,w+.151,.219,1.46)
 }
 for(let j=-2;j<=2;j++)at(j*step,z,0,()=>panel(step))
 for(const k of [-1,1]){
  post(k*width/2,-z)
  at(k*width/2,0,k*PI/2,()=>panel(-2*z))
 }
}

// 新校区两端沿用跑道塑胶。尺寸按卫星图和球门宽度估算。
function fieldEnds(end){
 const rand=rng(731)
 for(const side of [-1,1]){
  // 从外侧水泥投掷台向中间展开，保留球门背后的通道。
  const tip=-end-3.6
  const cx=23.6*side,cz=tip-.35,r=1.07
  const sand=[[cx,cz],[5.6*side,tip],[8*side,tip-10]]
  if(side<0)sand.reverse()
  face(sand.map(([x,z])=>[x,.093,z]),'#d5bd8c','stone')
  polyMark(sand,'#d5bd8c',3.2)
  pad(cx,cz,2*r,2*r,.099,'#c4c3b9','stone',r)
  mark(cx,cz,2*r,2*r,'#c4c3b9',3.3,r)
  if(W.render)for(let i=0;i<320;i++){
   // 重心坐标采样，草簇不越过沙地边界。
   const u=Math.sqrt(rand()),v=rand()
   const x=side*(22-u*(15.6-2.1*v)),z=tip-.53+u*(.3-9*v)
   const color=rand()<.5?'#93964d':'#aaae68'
   for(let j=-1;j<=1;j++){
    const a=rand()*TAU,dx=.07*Math.cos(a),dz=.07*Math.sin(a),p=x+j*.072
    face([[p-dx,.096,z-dz],[p+dx,.096,z+dz],[p+j*.064,.15+rand()*.085,z+.07]],color,'grass')
   }
  }
 }
 // 南球网深约两米，留两米净距。蓝色压型钢板、平屋顶和朝南双扇门。
 at(0,end+6,0,()=>{
  block(0,0,4,4,4.07)
  mark(0,0,4,4,'#347cbb',4)
  shadow(0,0,5,5,.65,.09)
  box(0,2.07,0,4,4,4,'#2769ac','metal')
  box(0,4.11,0,4.16,.1,4.16,'#579ddd','metal')
  for(let i=-9;i<=9;i++){
   box(i*.21,4.17,0,.043,.04,4.1,'#85b6df','metal')
   for(let s of [-1,1]){
    box(s*2,2.06,i*.21,.044,3.95,.045,'#478aca','metal')
    if(s<0||Math.abs(i)>5)box(i*.21,2.06,s*2,.045,3.95,.044,'#478aca','metal')
   }
  }
  for(let s of [-1,1]){
   box(s*.55,1.39,2.033,1.07,2.6,.065,'#184e84','metal')
   box(s*.55,1.39,2.071,.99,2.51,.026,'#327cc0','metal')
   box(s*.1,1.22,2.11,.042,.28,.055,'#ced6d8','metal')
  }
 })
}

// 与球场线叠放，单独一层，避免和自行车棚、停车棚的屋面混在一起。
function markGoal({spot,z,half,brace}){
 mark(0,spot,1.54,1.54,'#fffef8',3.21,.77)
 mark(0,z+brace/2,half*2,brace,'#365f51',3.21)
}

// 以老校区门线为基准。两年俯拍均可见十六道深浅草带，北弯另有三道同心圆。
function oldPitch(){
 const {z,half,bar,brace,post,spot}=oldGoal
 const width=53,halfWidth=width/2,ink='#e5ead8'
 const stroke=points=>courtLine(points,.113,.131,ink)
 for(let i=0;i<16;i++){
  const v=(i-7.5)*z/8,c=i%2?'#6da67e':'#508c69'
  face([[-29,.104,v-z/16],[29,.104,v-z/16],[29,.104,v+z/16],[-29,.104,v+z/16]],c,'grass')
 }
 rectLine(0,0,width,2*z,.122,.131)
 stroke([[-halfWidth,0],[halfWidth,0]])
 stroke(arc(0,0,5.65,0,TAU,52))
 cyl(0,.135,0,.17,.012,ink,'line',.17,12)
 for(const r of [1.35,2.35,3.4])stroke(arc(6.8,-44,r,0,TAU,36))
 mark(0,0,width,z*2,'#73a881',3.14)
 const outline=points=>lineMark(points,.32,'#eef3da',3.19)
 outline([[-halfWidth,-z],[halfWidth,-z],[halfWidth,z],[-halfWidth,z],[-halfWidth,-z]])
 outline([[-halfWidth,0],[halfWidth,0]])
 outline(arc(0,0,5.65,0,TAU,36))
 // 0096 俯拍有两对训练小门，0046 近拍可见斜撑。它们不作为点球目标。
 for(const s of [-1,1])for(const v of [-16,16])at(s*halfWidth,v,s*PI/2,()=>{
  for(const i of [-1,1]){
   box(i*1.53,.897,0,.068,1.59,.068,ink,'metal')
   beam([i*1.53,1.69,0],[i*1.53,.14,1.16],.027,ink,'metal')
   box(i*1.53,.143,.58,.053,.059,1.16,ink,'metal')
   block(i*1.53,0,.07,.07,1.7)
  }
  box(0,1.69,0,3.13,.068,.068,ink,'metal')
  box(0,.142,1.16,3.12,.062,.065,ink,'metal')
  face([[-1.53,1.69,0],[1.53,1.69,0],[1.53,.14,1.16],[-1.53,.14,1.16]],ink,'cyclone',[[0,0],[6,0],[6,4],[0,4]])
  block(0,.58,3.06,1.16,1.7)
  mark(0,.58,3.06,1.16,'#e5ead8',3.2)
 })
 for(const angle of [0,PI])at(0,0,angle,()=>{
  for(const [x,d] of [[13,10],[6.6,4]]){
   const points=[[-x,z],[-x,z-d],[x,z-d],[x,z]]
   stroke(points);outline(points)
  }
  const delta=Math.asin((z-10-spot)/5.65)
  stroke(arc(0,spot,5.65,PI-delta,TAU+delta,26))
  for(const s of [-1,1]){
   stroke(arc(s*halfWidth,z,.87,s===1?PI:-PI/2,s===1?1.5*PI:0,8))
   box(s*half,bar/2+.06,z,2*post,bar-.12,2*post,ink,'metal')
   block(s*half,z,2*post,2*post,bar)
   beam([s*half,bar,z],[s*half,.124,z+brace],.041,ink,'metal',6)
   box(s*half,.14,z+brace/2,.065,.06,brace,ink,'metal')
  }
  box(0,bar,z,half*2+.13,.112,.125,ink,'metal')
  box(0,.14,z+brace,2*half,.06,.065,ink,'metal')
  for(let i=1;i<25;i++){
   const x=half*(i/12.5-1)
   beam([x,bar,z],[x,.14,z+brace],.012,ink,'trim',4)
  }
  for(let j=1;j<12;j++)box(0,bar-(bar-.14)*j/12,z+brace*j/12,half*2,.022,.022,ink,'trim')
  block(0,z+brace,half*2,.07,bar)
  markGoal(oldGoal)
  cyl(0,.13,spot,.148,.018,ink,'line',.148,24)
 })
}

export function stadium(x,z,angle,modern){
 at(x,z,angle,()=>{
  W.part=modern?'田径场与看台':'田径场与球门'
  let n=modern?8:6,r=modern?newTrack.r:trackSite.r,L=modern?newTrack.L:trackSite.L,w=modern?newTrack.width:45,d=modern?newTrack.length:83,wide=r+n*1.195+(modern?1.7:.94)
  let outer=wide*2
  pad(0,0,outer+5,L+outer+6,.04,'#b1b4a3','stone',wide+1)
  pad(0,0,outer,L+outer,.07,modern?'#c2594b':'#9b4640',modern?'sport':'worn',wide)
  mark(0,0,outer,L+outer,modern?'#d66f5d':'#ad5045',3,wide)
  if(modern){
   mark(0,0,w+.78,d,'#90b878',3.1)
   fieldEnds(d/2)
  }else{
   pad(0,0,2*r-.6,L+2*r-.6,.093,'#4f916f','grass',r-.3)
   mark(0,0,2*r,L+2*r,'#619f77',3.1,r)
  }
  let nStrip=modern?18:0
  for(let i=0;i<nStrip;i++)pad(0,-d/2+(i+.5)*d/nStrip,w+.78,d/nStrip+.007,.113,i%2?'#50844a':'#94bf42','grass')
  for(let j=0;j<=n;j++){
   let R=r+j*1.195
   for(let i=0;i<2;i++)at(0,0,i*PI,()=>{
     let curve=arc(0,L*.5,R,0,PI,52)
     for(let t=1;t<curve.length;t++){
      let u=(t-1)*PI/52,v=t*PI/52,b=(j===0||j===n)?.137:.085
      face([curve[t-1],curve[t],[(R+b)*Math.cos(v),L*.5+(R+b)*Math.sin(v)],[(R+b)*Math.cos(u),L*.5+(R+b)*Math.sin(u)]].map(([x,z])=>[x,.084,z]),'#ffedd7','line')
     }
     pad(R,0,.11,L,.087,white,'line')
     if(j>0){
      let ux=R-.585
      pad(ux,L/2,1.19,.148,.101,white,'line')
      pad(ux,L/2-9.7+1.2*j,1.19,.1,.099,'#ffe37b','line')
     }
   })
  }
  if(modern){
  // 草坪两端各留出两米球网和四十厘米余量。
  d=2*newGoal.z
  const outline=pts=>lineMark(pts,.52,'#f3f5dc',3.2)
  outline([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2],[-w/2,-d/2]])
  outline([[-w/2,0],[w/2,0]])
  outline(arc(0,0,9.15,0,TAU,42))
  rectLine(0,0,w,d,.156,.14)
  courtLine([[-w/2,0],[w/2,0]],.159,.14)
  let scale=w/66
  courtLine(arc(0,0,9.15*scale,0,TAU,55),.141,.14)
  cyl(0,.143,0,.255,.017,white,'line')
  for(let i=0;i<2;i++)at(0,0,i*PI,()=>{
    for(let [ww,dd] of [[40.32,16.5],[18.32,5.5]]){
     rectLine(0,d/2-dd*scale*.5,ww*scale,dd*scale,.15,.14)
     const u=ww*scale/2,v=d/2-dd*scale
     outline([[-u,d/2],[-u,v],[u,v],[u,d/2]])
    }
    markGoal(newGoal)
    courtLine(arc(0,newGoal.spot,9.15*scale,-2.495,-.646,22),.133,.14)
    cyl(0,.144,newGoal.spot,.195,.017,white,'line')
    for(let s of [-1,1]){
     cyl(w/2*s,.89,d/2,.039,1.5,'#f2f0e9','metal',.032,6)
     face([[w/2*s,1.64,d/2],[w/2*s+.46,1.47,d/2+.1],[w/2*s,1.32,d/2]],'#f5a82f','flat')
    }
  })
  goals()
  }else{
    // 河岸直道比西侧多两道。按 0426、0748 俯拍校准两头伸出弯道的长度。
    pad(r+4.78,8,9.56,L+54,.062,'#9b4640','worn')
    mark(r+4.78,8,9.56,L+54,'#ad5045',3)
    for(let i=0;i<=8;i++){
     const x=r+1.195*i
     if(i>6)pad(x,8,.065,L+54,.087,'#dcad9d','line')
     else for(const s of [-1,1]){
      const len=s<0?19:35
      pad(x,s*(L+len)/2,.065,len,.087,'#dcad9d','line')
     }
    }
    pad(-r-5.46,0,10.92,L+23,.058,'#98433f','worn')
    mark(-r-5.46,0,10.92,L+23,'#ad5045',3)
    for(let i=0;i<=6;i++)for(const s of [-1,1])pad(-r-1.195*i,s*(L/2+5.75),.065,11.5,.087,'#dcad9d','line')
    // 南弯红区与草皮交界向中间内收，留出球门后的整块绿色。
    const tip=arc(0,L/2,r,.56,PI-.56,34)
    face([[0,.105,L/2+9.9],...tip.map(([u,v])=>[u,.105,v])],'#a34941','worn')
    oldPitch()
    // 0874、0897：浅灰坪沿南弯包到台身，东边齐直道，末端接白框沙坑。
    face([[-25,55],[-2,42],[30,42],[30,64.55],[7,70.5],[-23,71.6]].map(([u,v])=>[u,.049,v]),'#cdc9bf','concrete')
    pad(34.38,70.1,9.56,11.1,.061,'#dedbd0','concrete')
    pad(34.38,70.1,8.29,9.82,.076,'#b2a385','ground')
    mark(34.38,70.1,9.56,11.1,'#d2cbb8',3)
    for(const u of [29.92,38.84])pad(u,70.1,.04,11,.081,'#99968e','stone')
    for(let i=0;i<16;i++)for(let s of [-1,1]){
     let x=s*(r+8.33),z=-L/2+i*3.88
     box(x,.092,z,.175,.103,3.845,'#babcab','stone')
    }
  }
  if(modern)for(let i of [-1,1])for(let j of [-1,1])at(i*(wide+1.8),j*(L*.5+9),i*.75,()=>{
    let h=modern?21:14
    cyl(0,h/2,0,.208,h,'#9da5a0','metal',.099)
    cyl(0,1.719,0,.231,3.47,'#1d4394','metal',.219,12)
    cyl(0,.163,0,.463,.157,'#2a4a9c','metal',.463,12)
    box(0,1.08,-.212,.28,1.128,.154,'#294497','metal')
    box(0,h,0,3.42,1.64,.24,'#818881')
    for(let u=-2;u<=2;u++)for(let v of [-.38,.38])
     box(u*.63,h+v,.15,.49,.54,.24,'#e4ebe7','light')
    block(0,0,.32,.32,h)
    W.flares.push([loc(0,h,.5),13])
  })
  if(modern){
   at(-54,0,PI/2,rostrum)
   // 成人礼照片里，正对中线的三根旗杆在跑道和教学区之间。
   // 旗台留在校道边，基座向下补到坡脚，不占成人礼中轴通道。
   at(51.72,0,-PI/2,()=>{
    box(0,-fieldBank.drop/2,0,7.638,fieldBank.drop+.12,1.89,'#a39f98','stone')
    block(0,0,7.638,1.89,.72,-fieldBank.drop)
    pad(0,0,7.638,1.89,.193,'#b2afab','stone',.139)
    for(const j of [-1,0,1])flag(j*2.32,0,j?12.89:13.86,!j&&'national',.167,2.72)
    flagRailing()
    zone('fieldstaff',0,0,7.638,1.89,13.86)
   },fieldBank.drop)
  }
  zone(modern?'sports':'track',0,0,outer,L+outer,.25)
 },modern?-fieldBank.drop:-oldCourt.drop)
 if(modern){
  const {toe,run,width,stairs,ramp,drop}=fieldBank
  const mid=toe+run/2
  at(mid,stairs,-PI/2,()=>steps(0,0,width,run,drop,4,.07-drop,'#b9b9b3'))
  // 塑胶穿过灰色环带，直接接到跑道。
  for(const [z,c,m] of [[stairs,'#b9b9b3','stone'],[ramp,'#c2594b','sport']]){
   // 沿教学区西路的斜边收口，铺面伸入路缘下方。
   const road=lanes[1],i=road.findIndex(p=>p[1]<z)
   const [x0,z0]=road[i-1],[x1,z1]=road[i],slope=(x1-x0)/(z1-z0)
   const edge=v=>x0+(v-z0)*slope-2.8*Math.hypot(1,slope)+.18
   const lo=z-width/2,hi=z+width/2
   const landing=[[toe+run,lo],[toe+run,hi],[edge(hi),hi],[edge(lo),lo]]
   face(landing.map(([u,v],j)=>[u,j<2?.07:.108,v]),c,m)
   polyMark(landing,c,3.1)
   const apron=2.52
   pad(toe-apron/2,z,apron,width,.071-drop,c,m)
   mark(mid-apron/2,z,run+apron,width,c,3.1)
  }
  const a=ramp-width/2,b=ramp+width/2
  for(const z of [a,b])face([[toe,.07-drop,z],[toe+run,.07,z],[toe+run,-.05,z],[toe,-.05-drop,z]],'#ae493d','sport')
  face([[toe,.07-drop,a],[toe,.07-drop,b],[toe+run,.07,b],[toe+run,.07,a]],'#c2594b','sport')
 }
}

export function ballFence(points){
 const col='#2b5548',h=4.15
 for(let i=1;i<points.length;i++)seg(points[i-1],points[i],len=>{
  const span=Math.ceil(len/3.18)
  for(let k=0;k<=span;k++)box((k/span-.5)*len,2.123,0,.065,h+.07,.065,col,'metal')
  for(let y of [.14,2.365,h])box(0,y,0,len,.045,.046,col,'metal')
  face([[-len/2,.14,0],[len/2,.14,0],[len/2,h,0],[-len/2,h,0]],col,'cyclone',[[0,0],[len*2,0],[len*2,8],[0,8]])
  block(0,0,len,.058,h)
 })
}

export function pingYard(){
 const {x,z,a,w,d,ramp,h}=pingSite
 at(x,z,a,()=>{
  W.part='看台北侧乒乓区'
  const red='#c76151'
  pad(0,0,w,d,h,red,'sport')
  mark(0,0,w,d,red,3.2)
  for(let i=0;i<4;i++)at(0,0,i*PI/2,()=>{
   const u=(i%2?d:w)/2,v=(i%2?w:d)/2
   // 沿原坡度延长到低坪以下，由周围草地截出实际坡脚。
   const bottom=-fieldBank.drop-.05,toe=ramp*(1-bottom/h)
   face([[-u,h,v],[-u-toe,bottom,v+toe],[u+toe,bottom,v+toe],[u,h,v]],'#86b955','grass')
  })
  at(0,0,0,()=>{
   for(const u of [-4.2,4.2])for(const v of [-5.3,0,5.3]){
    at(u,v,PI/2,()=>pingPong(0,0))
    mark(u,v,2.74,1.525,'#466194',3.3)
   }
  },h-.093)
 })
}

export function tennis(x,z){
 at(x,z,0,()=>{
  W.part='网球场'
  // 参考图内场约为篮球场宽度的 52%、长度的 61%。
  const w=7.8,d=17,singles=w*.75,service=d*.269
  pad(0,0,w,d,.115,'#da896b','sport')
  mark(0,0,w,d,'#da896b',3.1)
  rectLine(0,0,w,d,.075)
  rectLine(0,0,singles,2*service,.065)
  courtLine([[0,-service],[0,service]],.065)
  for(const s of [-1,1]){
   courtLine([[s*singles/2,-d/2],[s*singles/2,d/2]],.065)
   courtLine([[0,s*d/2],[0,s*(d/2-.15)]],.065)
   const end=s*(w/2+.75)
   box(end,.65,0,.085,1.1,.085,'#28534b','metal')
   face([[0,.14,0],[end,.14,0],[end,1.18,0],[0,1.025,0]],'#253b40','cyclone',[[0,0],[13,0],[13,2],[0,2]])
   beam([0,1.025,0],[end,1.18,0],.025,white,'line',6)
  }
  block(0,0,w+1.58,.09,1.18)
 })
}
