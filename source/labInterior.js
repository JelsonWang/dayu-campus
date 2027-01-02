import {box,glassPanel,sign,cyl,at} from './world.js'
import {PI,rng} from './data.js'
import {barrier} from './storey.js'
import {desk as schoolDesk,lampRow,repeat} from './interior.js'
import {cooling} from './details.js'

const paint='#edece5',trim='#a5b4ae',frame='#667873',steel='#536861',oak='#bf9968',chalk='#2e5952'
// 洞口、玻璃和碰撞都取自同一列。横墙沿 X 展开，侧墙沿 Z 展开。
function partition(b,f,side,line,left,right,doors=[],windows=[],width=1.06,high=false){
 const y=b.y(f),h=b.H-.19
 const xy=u=>side?[line,u]:[u,line]
 const panel=(u,v,w,t,c=paint,m='cream',d=.179)=>{
  if(w<=0)return
  const [x,z]=xy(u)
  // 外墙的浅绿墙裙只朝室内，避免窗下印出另一条色带。
  if(c===trim&&!side&&line===b.N)box(x,y+v,z+.092,w,t,.018,c,m)
  else box(x,y+v,z,side?d:w,t,side?w:d,c,m)
 }
 const block=(l,r)=>{
  if(r<=l)return
  const [x,z]=xy((l+r)/2)
  barrier(b,f,x,z,side?.19:r-l,side?r-l:.19)
 }
 const solid=(l,r)=>{
  panel((l+r)/2,h/2,r-l,h)
  panel((l+r)/2,.518,r-l,1.036,trim,'cream',.193)
 }
 let start=left
 const holes=[...doors.map(u=>[u,width,true]),...windows].sort((a,b)=>a[0]-b[0])
 for(const [u,w,open] of holes){
  const l=u-w/2,r=u+w/2,[x,z]=xy(u)
  solid(start,l)
  if(open){
   block(start,l)
   const dh=2.51
   panel(u,(h+dh)/2,w,h-dh)
   for(const edge of [l,r])panel(edge,dh/2,.075,dh,steel,'metal',.213)
   panel(u,dh,w+.085,.098,steel,'metal',.213)
   // 绿门扇朝室内敞开，宽门两叶共用一个洞口。
   for(const k of side?[-1,1]:[1]){
    const d=side?w/2-.054:w-.083
    const ax=side?x+d/2:x+w/2-.033,az=side?z+k*(w/2-.031):z-d/2
    box(ax,y+1.235,az,side?d:.057,2.45,side?.057:d,'#648d7c','metal')
    for(const v of [.17,1.04,2.34])box(ax,y+v,az,side?d:.082,.056,side?.082:d,'#4a7164','metal')
    box(side?ax+d*.34:ax,y+1.01,side?az:az-d*.34,.125,.059,.131,'#cbb989','metal')
    barrier(b,f,ax,az,side?d:.084,side?.084:d)
   }
  }else{
   block(start,r)
   const lo=high?1.29:.94,hi=high?2.73:3.01
   panel(u,lo/2,w,lo)
   panel(u,.46,w,.92,trim,'cream',.193)
   panel(u,(hi+h)/2,w,h-hi)
   panel(u,lo,w+.06,.063,'#c8c6b9','stone',.27)
   glassPanel(x,y+(lo+hi)/2,z,w,hi-lo,{side,tint:'#a1bdb5',frame,rail:.044})
   const n=Math.ceil(w/.73)
   for(let j=1;j<n;j++)panel(l+j*w/n,(lo+hi)/2,.035,hi-lo,frame,'metal',.059)
   panel(u,hi-.48,w,.044,frame,'metal',.064)
  }
  start=r
 }
 solid(start,right)
 block(start,right)
}
function bench(){
 box(0,.768,0,.74,.065,1.99,'#344749','stone')
 box(0,.629,0,.674,.217,1.92,'#b4d0c2')
 for(const t of [-.78,0,.78])box(0,.304,t,.625,.598,.084,'#7c9790','metal')
 for(const t of [-.49,.49]){
  cyl(-.546,.422,t,.187,.052,'#ad8154','wood',.19,10)
  cyl(-.546,.211,t,.044,.41,steel,'metal',.065,7)
  cyl(-.546,.046,t,.142,.083,steel,'metal',.153,8)
 }
 box(.24,.847,0,.128,.094,1.95,'#d5ddd6')
 for(const t of [-.55,.55])box(.169,.848,t,.023,.069,.147,'#506d70','metal')
}
function table(){
 box(0,.759,0,1.58,.068,.79,'#d1b588','wood')
 for(const k of [-1,1]){
  box(0,.46,k*.695,1.53,.069,.323,'#a68054','wood')
  box(k*.556,.391,0,.068,.74,.072,steel,'metal')
  box(k*.556,.13,0,.075,.076,1.492,steel,'metal')
  for(const a of [-1,1])box(k*.556,.259,a*.694,.065,.355,.064,steel,'metal')
 }
}
function copier(){
 box(0,.433,0,.82,.84,.735,'#c5cbca')
 for(let j=0;j<3;j++){
  box(0,.16+j*.201,.371,.793,.184,.035,'#e8e6df')
  box(0,.202+j*.201,.397,.331,.03,.021,'#454f53')
 }
 box(0,.896,.138,.74,.184,.476,'#3f4549')
 box(0,1.036,0,.868,.148,.79,'#dfded6')
 box(.208,1.12,.304,.295,.037,.141,'#4d797f')
 box(-.069,1.147,-.073,.57,.101,.442,'#f7f5e9')
}
function desk(){
 box(0,.737,0,1.53,.072,.79,oak,'wood')
 for(const k of [-1,1])box(k*.68,.376,0,.072,.733,.748,'#7d715a')
 box(-.402,.437,.016,.48,.543,.711,'#9e7b54','wood')
 box(.16,.921,-.15,.06,.32,.07,steel)
 box(.16,1.13,-.15,.649,.385,.064,'#313e42')
 box(.16,1.13,-.112,.59,.328,.017,'#789b9d')
 box(.149,.791,.173,.495,.034,.172,steel)
 box(-.46,.833,.063,.337,.124,.427,'#f4f1e2')
 box(.21,.47,.61,.416,.059,.406,oak)
 box(.21,.73,.8,.416,.428,.049,oak)
 for(const k of [-1,1])for(const a of [-1,1])box(.21+.18*k,.231,.61+.18*a,.032,.458,.034,steel,'metal')
}
function equipment(b,f,r){
 const {l,r:end,x,cz:z,label,w}=r,y=b.y(f),deep=(r.endRoom?b.F:b.front)-b.N
 // 成组复制同一开间的桌椅，仅渲染邻近楼层。碰撞按单件登记在世界坐标。
 const group=[]
 const add=(u,v,width,depth,make)=>{
  group.push([u-x,v-z,make])
  barrier(b,f,u,v,width,depth)
 }
 const cabinet=(u,v)=>{
  box(u,y+.84,v,.531,1.68,1.91,'#8d9996')
  for(const k of [-1,1]){
   box(u-.27,y+.87,v+k*.467,.027,1.56,.902,'#c0cbc6')
   box(u-.295,y+1.177,v+k*.467,.031,.826,.781,'#688284','glass')
   box(u-.323,y+.826,v+k*.118,.045,.175,.036,steel)
  }
  barrier(b,f,u,v,.65,1.91)
 }
 const lamps=Math.ceil(w/4.4)
 for(let j=0;j<lamps;j++)for(const k of [-1,1])lampRow(l+(j+.5)*w/lamps,y+b.H-.208,z+k*deep*.235)
 if(label==='食堂'){
  // 长向贯通，不在旧图分格线上留墙或柜台。
  for(let j=0;j<9;j++)for(const k of [-1,1])add(l+2.56+2.45*j,z+k*1.79,1.58,1.72,table)
  for(const k of [-1,1])cabinet(end-.46,z+k*1.81)
  box(end-.482,y+.48,z,.733,.96,1.72,'#8d9c9e','metal')
  box(end-.482,y+.96,z,.81,.065,1.76,'#c9d5d3','metal')
  barrier(b,f,end-.482,z,.81,1.76)
 }else if(label==='打印室'||label==='办公室'){
  const print=label==='打印室'
  for(let j=0;j<(print?3:2);j++)add(l+1.61+j*2.08,b.N+1.46,1.56,1.86,desk)
  if(print){
   for(let j=0;j<3;j++)add(end-4.96+j*1.55,b.N+1.42,.87,.91,copier)
   for(let j=0;j<3;j++)cabinet(end-.51,b.N+1.43+j*2.15)
   box(x,y+.49,z+1.89,5.9,.98,.833,'#af9168','wood')
   box(x,y+.996,z+1.89,6.06,.077,.917,'#e1d1b3')
   for(let j=-3;j<=3;j++)box(x+j*.77,y+1.096,z+1.88,.349,.12,.482,'#f7f4eb')
   barrier(b,f,x,z+1.89,6.06,.917)
  }else cabinet(end-.49,z+1.34)
 }else if(r.endRoom&&label==='大教室'){
  // 复用老校区原尺寸课桌和椅子。桌板 652 × 485 mm，椅子在东侧。
  // 以桌板中心定位，碰撞从桌板西沿到椅脚东沿。四对纵列间留三条过道。
  const mid=z-.465,seed=rng(205)
  const columns=[-3.52,-2.844,-1.488,-.812,.812,1.488,2.844,3.52]
  for(let i=0;i<10;i++)for(const [j,dz] of columns.entries()){
   const u=l+2.36+i*(w-4.6)/9
   group.push([u-x,mid+dz-z,()=>schoolDesk(0,0,false,seed,i+j,-1)])
   barrier(b,f,u+.158,mid+dz,.802,.652)
  }
  // 长教室的板面按普通教室约 5.7 米取宽。两端离门扇与北墙留空。
  box(l+.139,y+1.794,mid,.087,1.58,5.71,'#99856a','wood')
  for(let i=0;i<4;i++){
   box(l+.191,y+1.794,mid+(i-1.5)*1.391,.038,1.46,1.374,chalk)
   if(i<3)box(l+.212,y+1.794,mid+(i-1)*1.391,.044,1.47,.023,'#ae9b78','metal')
  }
  box(l+.243,y+1.041,mid,.157,.046,5.72,'#bebcb2','metal')
  box(l+1.14,y+.461,mid,.657,.922,1.75,'#ad8c67','wood')
  box(l+1.14,y+.952,mid,.731,.06,1.85,'#715d49','wood')
  barrier(b,f,l+1.14,mid,.74,1.86)
 }else{
  // 其余实验室保留双人实验台和东墙黑板。
  const rows=Math.max(2,Math.floor((w-3.6)/1.62))
  for(let j=0;j<rows;j++)for(const k of [-1,1]){
   const u=l+2.31+(w-5.02)*j/(rows-1)
   add(u,z+k*(deep*.225),1.51,2.01,bench)
  }
  box(end-.133,y+1.794,z,.086,1.55,4.16,'#99856a','wood')
  box(end-.186,y+1.794,z,.037,1.43,4.04,chalk)
  box(end-.235,y+1.052,z,.14,.046,4.07,'#bebcb2','metal')
  box(end-1.17,y+.455,z,.684,.91,1.951,'#a08864','wood')
  box(end-1.17,y+.936,z,.778,.059,2.04,'#635448','wood')
  barrier(b,f,end-1.17,z,.8,2.04)
 }
 const key=['lab',label,w.toFixed(3),deep.toFixed(3)].join('-')
 repeat(key,x,y,z,()=>{for(const [u,v,make] of group)at(u,v,0,make)})
}
export function labInterior(b){
 const first=b.id==='lab1'
 for(const {f,rooms,y} of b.levels){
  for(const r of rooms){
   const {l,r:end,w,x,endRoom,windows,doors}=r,front=endRoom?b.F:b.front
   const bottom=b.N
   box(x,y-.095,b.z,w,.19,b.d,'#d6d4ca','floor')
   partition(b,f,false,front,l,end,endRoom?[]:doors,windows,r.doorWidth,first&&!endRoom)
   if(endRoom){
    partition(b,f,true,l,b.front,b.F,doors,[],r.doorWidth)
    for(const [u] of windows)box(u-2.09,y+1.82,b.F+.105,.349,b.H,.321,paint,'cream')
   }
   if(l===b.left)partition(b,f,true,l,bottom,b.F-(first?b.F-b.front:0))
   else if(rooms.some(q=>q.r===l))partition(b,f,true,l,bottom,b.front)
   if(end===b.right)partition(b,f,true,end,bottom,b.F)
   if(r.label==='办公室'||r.label==='打印室'||r.label==='食堂'){
    const u=endRoom?l-.128:doors[0],v=endRoom?b.hall:b.front+.132
    sign(r.label,u,y+2.816,v,.95,.271,'#fffbed','#346359',endRoom?-PI/2:0,'sans')
   }
   equipment(b,f,r)
  }
  // 二实原内梯位的后凸格窗与教室同高。隔间用途待考，保留走廊一侧的窗和完整楼板。
  if(!first)for(const s of b.stairs){
   box(s.x,y-.095,b.z,s.w,.19,b.d,'#d6d4ca','floor')
   for(const u of [s.l,s.r])partition(b,f,true,u,b.N,b.front)
   partition(b,f,false,b.front,s.l,s.r,[],[[s.x,2.89]])
   barrier(b,f,s.x,(b.N+b.front)/2,s.w,b.front-b.N)
  }
  // 北面连续竖垛。西段三组各三窗，中组凸缘伸向校道。
  for(const {l,r,n} of first?[...(f<3?[{l:b.left,r:b.stairs[0].l,n:9}]:[]),
   {l:b.stairs[0].r,r:b.right,n:6}]:[
   {l:b.left,r:b.stairs[0].l,n:3},{l:b.stairs[0].r,r:b.stairs[1].l,n:6},{l:b.stairs[1].r,r:b.right,n:3}]){
   const pitch=(r-l)/n,center=i=>l+pitch*(i+.5)
   // 0955–0958 二实北面下层为封板与通风口，楼上两翼各三窗，中央六窗。
   const windows=!first&&!f?[]:Array.from({length:n},(_,i)=>[center(i),pitch*(first?.728:.855)])
   partition(b,f,false,b.N,l,r,[],windows,1.06,!first)
   if(!first&&!f)box((l+r)/2,y+2.61,b.N-.114,r-l,1.628,.052,'#b8b7ad','concrete')
   for(let i=0;i<=n;i++){
    const u=l+i*pitch,project=first&&n===9&&i>=3&&i<=6
    box(u,y+1.78,b.N-.094,.185,b.H,project?.68:.32,'#e3e1dc','cream')
    if(i===n)continue
    if(!first){
     const x=center(i),ac=n===6&&(f===1?i%2===0:i===3||i===5)
     if(!f)box(x,y+3.649,b.N-.128,.41,.289,.069,'#494a46','metal')
     else{
      for(let j=-3;j<=3;j++)box(x+j*pitch*.11,y+2.01,b.N-.167,.023,1.46,.029,frame,'metal')
      for(const v of [1.64,1.98,2.34])box(x,y+v,b.N-.17,pitch*.877,.024,.03,frame,'metal')
     }
     if(ac)cooling(x,y+.632,b.N-.402,PI)
    }
    if(first&&n===9&&i>=3&&i<6)box(center(i),y+3.372,b.N-.172,pitch,.419,.529,paint,'cream')
    if(first&&!f)for(let j=-4;j<=4;j++)box(center(i)+j*pitch*.076,y+1.961,b.N-.131,.024,2.09,.028,frame,'metal')
   }
  }
 }
}
