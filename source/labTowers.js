import {box,beam,face,seg,glassPanel,block,floorplan} from './world.js'
import {TAU} from './data.js'
import {barrier} from './storey.js'

const white='#eeede8',ledge='#c9c7bc',steel='#505e5b',glass='#5c9b7d'
function roundWindow(x,y,z,w,H){
 const r=.709,c=w/2,h=H/2
 // 四角落在矩形边线上，墙体在洞口处有厚度，内外均能看到细窗格。
 const p=(i,outer,d)=>{
  const a=i*TAU/32,u=Math.sin(a),v=Math.cos(a)
  const m=outer?Math.min(c/Math.abs(u),h/Math.abs(v)):r
  return [x+u*m,y+v*m,z+d]
 }
 for(let i=0;i<32;i++){
  for(const d of [-.116,.116])face([p(i,1,d),p(i+1,1,d),p(i+1,0,d),p(i,0,d)],white,'cream')
  face([p(i,0,-.116),p(i+1,0,-.116),p(i+1,0,.116),p(i,0,.116)],ledge)
  face([[x,y,z],p(i,0,0),p(i+1,0,0)],glass,'clearPane')
  beam(p(i,0,.124),p(i+1,0,.124),.044,'#e2e3dc','stone',6)
 }
 for(let i=-1;i<=1;i++)box(x+i*.347,y,z,.042,2*Math.sqrt(r*r-(i*.347)**2),.066,'#a3b2a8','metal')
}
function steps(b,s,f){
 const {start,knee,end,depth}=b.tower,k=s.dir,y=b.y(f),rise=b.H/2
 const x=u=>b.x+k*u,z=v=>b.F+v,n=b.steps,dx=(knee-start)/n
 const surface=(a,c,v,h)=>box(x((a+c)/2),h-.095,z(v),c-a,.19,depth/2-.12,'#c8c5b8','floor')
 for(const side of [0,1]){
  const dir=side?-1:1,u=side?knee:start,h=y+side*rise,t=depth*(side?.75:.25)
  const edge=depth/2-dir*.065,width=depth/2-.145
  for(let i=0;i<n;i++){
   const a=u+dir*dx*i,top=h+(i+1)*rise/n
   box(x(a+dir*dx/2),top-.154,z(t),dx+.008,.308,width,'#c2bfb5','stone')
   box(x(a+dir*.036),top-.012,z(t),.056,.025,width,'#777774')
  }
  const point=(i,v,H)=>[x(u+dir*dx*i),h+rise*i/n+H,z(v)]
  for(const v of [edge,t+dir*-.5*width]){
   face([point(0,v,-.21),point(n,v,-.21),point(n,v,0),point(0,v,0)],ledge)
  }
  face([point(0,t-width/2,-.21),point(n,t-width/2,-.21),point(n,t+width/2,-.21),point(0,t+width/2,-.21)],ledge)
  for(let i=0;i<=n;i++)beam(point(i,edge,.005),point(i,edge,1.049),.022,steel,'metal',6)
  for(const v of [.52,1.047])beam(point(0,edge,v),point(n,edge,v),v<1?.021:.047,v<1?steel:'#734b36','metal')
 }
 // 半层平台顺着绕角绿窗倒角，避免矩形板穿出立面。
 const outline=[[knee,0],[end,0],[end,depth-.85],[end-.85,depth],[knee,depth]]
 for(const offset of [0,-.19])face(outline.map(([a,v])=>[x(a),y+rise+offset,z(v)]),'#d4d2c8','floor')
 box(x(knee),y+rise-.096,z(depth/2),.066,.19,depth,ledge,'stone')
 beam([x(knee),y+rise+1.044,z(depth/2-.077)],[x(knee),y+rise+1.044,z(depth/2+.077)],.048,'#734b36','metal')
 // 底层回梯下封口，四层开口处加护栏。
 if(f===0){
  box(x(start+.04),y+.62,z(depth*.75),.138,1.24,depth/2,white,'cream')
  surface(start,end-.85,depth*.75,y)
 }
 if(f===b.n-2){
  for(let i=0;i<9;i++)box(x(start+.025),y+b.H+.51,z(.093+i*(depth/2-.18)/8),.039,1.035,.041,steel,'metal')
  box(x(start+.025),y+b.H+1.028,z(depth*.25),.095,.084,depth/2,steel,'metal')
 }
}
function cornerPane(a,c,y,h){
 seg(a,c,w=>{
  box(0,y+.47,0,w+.034,.94,.227,white,'cream')
  box(0,y+h-.22,0,w+.034,.44,.227,white,'cream')
  glassPanel(0,y+h/2+.25,0,w,h-1.37,{tint:glass})
  for(const v of [.93,h-1.31,h-.44])box(0,y+v,0,w+.042,.065,.147,'#9cafa3','metal')
  const n=Math.ceil(w/.78)
  for(let i=0;i<=n;i++)box((i/n-.5)*w,y+h/2+.25,0,.049,h-1.3,.13,'#628879','metal')
 })
}
export function labTowers(b){
 const {inner,start,knee,end,depth}=b.tower,F=b.F,H=b.H
 for(const s of b.stairs){
  const k=s.dir,x=u=>b.x+k*u,z=v=>F+v,span=end-inner,center=(end+inner)/2
  const corners=[[x(knee),z(depth)],[x(end-.85),z(depth)],[x(end),z(depth-.85)],[x(end),F]]
  floorplan(span,depth,x(center),z(depth/2),'#ad9e87')
  block(x((start+end)/2),z(depth/2+.16),end-start,depth-.32,H)
  block(x(inner),z(depth/2),.2,depth,H)
  block(x((inner+start)/2),z(depth),start-inner,.23,H)
  for(let f=0;f<b.n;f++){
   const y=b.y(f),h=H
   if(f<b.n-1)steps(b,s,f)
   // 连接正面走廊的短廊，靠中庭的一侧只有栏板。
   box(x((inner+start)/2),y-.095,z(depth/2),start-inner,.19,depth,'#d5d3ca','floor')
   box(x(inner),y+.464,z(depth/2),.205,.959,depth,white,'cream')
   box(x(inner),y+.958,z(depth/2),.23,.065,depth,'#93665b','stone')
   box(x((inner+start)/2),y+.397,z(depth),start-inner,.99,.221,white,'cream')
   if(f===2)for(let i=0;i<9;i++)box(x(inner+.14+i*.237),y+1.68,z(depth-.104),.037,1.58,.038,steel,'metal')
   if(f===2)box(x((inner+start)/2),y+2.463,z(depth-.104),start-inner,.063,.058,steel,'metal')
   if(f){
    roundWindow(x((start+knee)/2),y+h/2,z(depth),knee-start,h)
    for(let j=1;j<corners.length;j++)cornerPane(corners[j-1],corners[j],y,h)
   }else{
    box(x((start+knee)/2),y+h/2,z(depth),knee-start,h,.229,white,'cream')
    for(let j=1;j<corners.length;j++)seg(corners[j-1],corners[j],w=>box(0,y+h/2,0,w+.02,h,.21,white,'cream'))
   }
   // 外廊只在两座短廊口断开。梯段背后挡墙阻止直接从走廊跨到踏步中间。
   const wall=(a,c,v,t)=>{
    const u=x((a+c)/2)
    box(u,y+t/2,z(v),c-a,t,.218,white,'cream')
    barrier(b,f,u,z(v),c-a,.219)
    if(t<1.5)box(u,y+t,z(v),c-a,.051,.237,'#bebbb1','stone')
   }
   wall(start,end,0,H)
   if(f){
    wall(end,b.width/2,0,.943)
    wall(3.54,inner,0,.943)
    wall(0,3.24,.34,.943)
    seg([x(3.24),z(.34)],[x(3.54),F],w=>box(0,y+.472,0,w,.944,.206,white,'cream'))
    barrier(b,f,x(3.39),F,.37,.217)
    for(const u of [5.18,17.29,20.36,23.44])box(x(u),y+.506,z(.154),.27,.274,.121,ledge)
   }
   for(const u of [inner,start,end,b.width/2-.16]){
    box(x(u),y+h/2,F,.225,h,.271,white,'cream')
    barrier(b,f,x(u),F,.225,.271)
   }
   box(x(b.width/4),y-.084,F,b.width/2,.18,.256,white,'cream')
   box(x(center),y+H-.244,z(depth*.45),.78,.08,.237,'#f8f3e3','light')
  }
  const top=b.y(b.n)
  const roof=[[inner,0],[end,0],[end,depth-.85],[end-.85,depth],[inner,depth]]
  for(const dh of [-.21,.08])face(roof.map(([u,v])=>[x(u),top+dh,z(v)]),dh>0?'#7b7771':white,dh>0?'tar':'cream')
  for(let i=1;i<roof.length;i++){
   const [a,v]=roof[i-1],[c,t]=roof[i]
   seg([x(a),z(v)],[x(c),z(t)],w=>{
    box(0,top+.043,0,w+.032,.896,.237,white,'cream')
    box(0,top+.52,0,w+.058,.077,.283,ledge,'stone')
   })
  }
  // 首层两端走廊封至山墙，红瓦墙与楼体间的小口也收住。雨篷下的正门和梯口照常通行。
  const sideX=x(b.width/2-.115)
  box(sideX,1.445,z(.85),.23,2.89,1.7,white,'cream')
  barrier(b,0,sideX,z(.85),.23,1.7)
  for(let v=.07;v<1.6;v+=.154)beam([x(b.width/2+.09),2.93,z(v)],[x(b.width/2-.32),3.05,z(v)],.083,'#ae493a','flat',7,.067)
  // 观测场后红瓦压顶矮墙接到塔外侧，留出正中雨篷下的入口。
  const w=b.width/2-end
  box(x(end+w/2),1.445,z(1.7),w,2.89,.31,'#cfcec6','cream')
  block(x(end+w/2),z(1.7),w,.31,2.89)
  for(let j=0;j<57;j++){
   const u=x(end+(j+.5)*w/57)
   beam([u,2.93,z(1.93)],[u,3.059,z(1.47)],.083,j%3?'#ae493a':'#95382c','flat',7,.067)
  }
  for(const u of [end+.18,end+w/2,end+w-.17])box(x(u),1.419,z(1.856),.272,2.853,.172,'#e1dfd7','cream')
 }
}
