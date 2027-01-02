import {W,at,box,block,beam,sign,pad,shadow,mark,loc,cyl,face} from './world.js'
import {PI} from './data.js'
import {southCourt,libraryStairs} from './dimensions.js'
import {cooling} from './details.js'

// 图书馆西墙原有六块的中心、间距和笔迹坐标保持不变。
const {x,z,width,depth}=southCourt
export const desk={x:x-width/2,z,w:11.42,d:.764,top:.954}
const {d,top}=desk,red='#7a3338',edge='#873238'
const north=z-depth/2,turn=x-libraryStairs.west

// 红色衬框一面通长。字帖按窗间距拆进图集，接缝只留一道窄压条。
function panels(l,r,leaves){
 const w=r-l,u=(l+r)/2
 box(u,1.433,.047,w,.927,.095,'#fffef9')
 box(u,1.894,.061,w+.012,.046,.122,'#a6363c','metal')
 box(u,.983,.072,w,.019,.094,'#64746b','metal')
 for(let j=0;j<leaves.length;j++){
  const [text,caption]=leaves[j],span=w/leaves.length
  if(W.render){
   const s=sign(text,l+(j+.5)*span,1.433,.103,span,.876,'#22211e','',0,'copybook')
   s.caption=caption
  }
  if(j)box(l+j*span,1.433,.111,.022,.883,.024,'#8c857a','metal')
 }
 for(const a of [l,r])box(a,1.434,.092,.028,.938,.055,edge,'metal')
}

// 白色窗框外嵌老式铁花，横披在最上面，栏杆下脚藏在字帖后边。
function windowBars(u,w,n){
 const lo=1.905,hi=3.442,h=hi-lo,y=(hi+lo)/2
 box(u,y,.022,w+.097,h+.09,.054,'#dad9cd','stone')
 box(u,y,.058,w,h,.032,'#799192','glass')
 for(let i=0;i<=n;i++)box(u+w*(i/n-.5),y,.081,.048,h,.048,'#d7d9d2','metal')
 for(const v of [hi-.395,hi])box(u,v,.081,w,.042,.052,'#d7d9d2','metal')
 for(const v of [lo+.12,lo+.96,hi-.065])box(u,v,.123,w+.027,.019,.023,'#684d43','metal')
 for(let i=0;i<=2*n;i++){
  const a=u+w*(i/(2*n)-.5)
  if(!(i%2))box(a,y,.123,.022,h,.022,'#624639','metal')
  else{
   const mid=lo+.724
   for(const k of [-1,1]){
    const edge=k<0?lo:hi,stop=mid+k*.111
    box(a,(stop+edge)/2,.123,.017,Math.abs(stop-edge),.017,'#624639','metal')
    for(const dir of [-1,1])beam([a,stop,.123],[a+dir*.069,mid,.123],.01,'#624639','metal',5)
   }
  }
 }
}

// 墙垛上的扇形小牌。
function fan(u){
 const y=2.068
 for(const [size,z,color] of [[.312,.047,'#8b463e'],[.289,.051,'#f5efe3']]){
  const row=[[u-size*.44,y,z]]
  for(let i=-5;i<=5;i++){
   const a=i*.132
   row.push([u+size*1.26*Math.sin(a),y+size*(1.26*Math.cos(a)-.08),z])
  }
  row.push([u+size*.44,y,z])
  face(row.reverse(),color)
 }
 sign('書',u,y+.165,.059,.169,.175,'#684841')
}

// 回纹铁架是镂空的，底下能透出墙脚和背后的阴影。
function lattice(l,r,count){
 const pitch=(r-l)/count,f=d-.055
 const line=(u,y,w,h)=>box(u,y,f,w,h,.035,red,'metal')
 for(const v of [.153,.525,top-.089])line((l+r)/2,v,r-l,.033)
 for(let i=0;i<=count;i++){
  const a=l+i*pitch
  if(!(i%2)||i===count){
   line(a,.487,.046,.81)
   box(a,.104,f,.083,.045,.096,'#593338','metal')
   box(a,.842,d*.51,.048,.049,d-.042,red,'metal')
  }else line(a,.506,.028,.728)
  if(i===count)continue
  const u=a+pitch/2
  line(u,.506,.028,.728)
  for(const dy of [-1,1]){
   const h=.525+dy*.18
   line(u,h,pitch*.58,.028)
   for(const dx of [-1,1])line(u+dx*pitch*.29,h-dy*.09,.027,.18)
  }
 }
}
function slab(u,span){
 box(u,top-.043,d*.5,span-.005,.08,d,'#afa99d','stone')
 box(u,top-.012,d*.5,span-.004,.024,d,'#d1ccbe','stone')
 box(u,top-.045,d-.006,span-.005,.062,.023,'#c3bcab','stone')
}
function stones(l,r,section,...numbers){
 const span=(r-l)/numbers.length
 for(const [j,number] of numbers.entries()){
  const u=l+(j+.5)*span
  slab(u,span)
  const q=u-span*.5+.091
  cyl(q,top+.029,.19,.062,.058,'#627c78','stone',.049,16)
  cyl(q,top+.06,.19,.058,.008,'#b7c5b4','stone',.059,16)
  cyl(q,top+.065,.19,.052,.003,'#799b9b','flat',.052,16)
  for(const h of [.306,.447])box(q,top+.009,h,.062,.018,.021,'#745744','wood')
  beam([q,top+.026,.246],[q,top+.026,.481],.009,'#b67d41','wood',8)
  beam([q,top+.026,.481],[q,top+.026,.513],.011,'#38281e','flat',8)
  beam([q,top+.026,.513],[q,top+.023,.56],.012,'#3b3226','flat',8,.001)
  if(W.render)W.writing.push({key:'old/library/stone/'+number,name:'图书馆 · 第 '+number+' 块石板',
   slab:{section,span,depth:d},
   p:loc(u+.085,top+.003,d/2+.004),a:W.a,width:span-.216,height:d-.057,water:true,side:0,number})
 }
}
function bench(l,r,n){
 const u=(l+r)/2,w=r-l
 lattice(l+.022,r-.022,n)
 shadow(u,d*.45,w+.31,d*2.3,.86,.108)
 block(u,d/2,w,d+.04,top)
 mark(u,d/2,w,d,'#875752',4)
}

export function brushDesk(){
 const {x:left,z,w}=desk,{westRun:run}=libraryStairs
 const extra=z-w/2-north,end=extra+w,span=turn-left
 // 由光华楼一侧向北，原六块前面接一块，绕过图书馆的西北角。
 at(left,north,-PI/2,()=>{
  W.part='图书馆西墙 · 练字台'
  pad((end+.32)/2,1.225,end+.32,2.45,.092,'#d5d2c7','paving')
  for(const u of [1.96,5.07,8.18])windowBars(u,2.42,4)
  fan(11.26)
  cooling(10.291,4.553,.334)
  cyl(13.198,3.383,.087,.038,2.93,'#d2d1c7','metal')
  box(13.198,2.246,.109,.215,.248,.139,'#bfbeb3','metal')
  beam([10.745,4.414,.212],[13.198,4.414,.106],.04,'#dbd9cc','metal')
  panels(0,extra,[['山不在高有仙則名水不在深有龍則靈','陋室銘']])
  panels(extra,end,[
   ['天地玄黃宇宙洪荒日月盈昃辰宿列張寒來暑往秋收冬藏','千字文'],
   ['羅繡葉李復續將首爲照賢言書表文學智令美在筆墨紙硯','集字'],
   ['雲騰致雨露結為霜金生麗水玉出崑岡劍號巨闕珠稱夜光','千字文']
  ])
  bench(0,end,14)
  stones(extra,end,'西墙',1,2,3,4,5,6)
  stones(0,extra,'西北角',7)
 })
 // 北面窗下的长台，两头以整块方石收角，留出两人从不同方向蘸水的地方。
 at(left,north,PI,()=>{
  W.part='图书馆北窗 · 练字台'
  pad((2.45-span)/2,run/2,span+2.45,run,.092,'#d5d2c7','paving')
  windowBars(-7.36,4.577,6)
  windowBars(-3.465,2.366,3)
  fan(-1.373)
  panels(-span+.122,0,[
   ['如切如磋如琢如磨高山仰止景行行止他山之石可以攻玉桃之夭夭灼灼其華','詩經'],
   ['雲霞山川風雨江河竹林松柏春夏秋冬朝暮晨昏南北東西明月清風青山綠水','集字']
  ])
  bench(-span+d,d,12)
  stones(-span+d,0,'北窗下',12,11,10,9,8)
  for(const u of [-span+d/2,d/2])slab(u,d)
  at(0,0,PI/2,()=>lattice(-d+.021,-.022,1))
 })
 // 内角是北窗与西梯侧墙的交点，不另外立墙。回折段的石板从角石外沿起算。
 at(turn,north-run,-PI/2,()=>{
  W.part='图书馆西梯 · 练字台'
  for(const u of [1.01,2.761]){
   windowBars(u,.917,2)
   for(let i=1;i<4;i++){
    const y=2.177+southCourt.H*i
    box(u,y,.03,.917,2.218,.082,'#859ea2','glass')
    box(u,y+.692,.081,.917,.052,.054,'#e0dcd2')
    box(u,y-1.126,.072,1.008,.083,.241,'#dad7cf','stone')
   }
  }
  panels(.025,run-.112,[['學而不厭誨人不倦溫故知新見賢思齊敏而好學不恥下問','集字']])
  bench(0,run-d,4)
  block(run-d/2,d/2,d,d,top)
  mark(run-d/2,d/2,d,d,'#875752',4)
  stones(0,run-d,'西梯旁',14,13)
 })
}
