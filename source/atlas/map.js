import {Plan} from '../map.js'
import {measure} from './scale.js'

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const ink='#174d41', rust='#aa492a'
function box(g,x,y,w,h,r,color){
 g.beginPath()
 if(g.roundRect)g.roundRect(x,y,w,h,r)
 else g.rect(x,y,w,h)
 g.fillStyle=color;g.fill()
}
function line(g,x,y,u,v,color,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
 g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function dot(g,x,y,d,fill='#fffefa',color=ink){
 g.beginPath();g.arc(x,y,d,0,2*Math.PI)
 g.fillStyle=fill;g.fill()
 g.strokeStyle=color;g.lineWidth=2;g.stroke()
}
const unit=(v)=>v.toFixed(1)+' m'
const face='"Microsoft YaHei", "PingFang SC", sans-serif'
export function survey({world,data,reference},canvas,choose){
 const byId=id=>document.getElementById(id),g=canvas.getContext('2d')
 const plan=new Plan(world),[x0,z0,x1,z1]=world.bounds
 let w,h,scale=1,cx=0,cz=0,sel=[],mode='reset',hits=[],base,minimum
 const X=x=>w/2+(x-cx)*scale,Z=z=>h/2+(z-cz)*scale
 const U=x=>cx+(x-w/2)/scale,V=z=>cz+(z-h/2)/scale
 const a=reference.angle*180/Math.PI
 byId('compass').style.transform='rotate('+a+'deg)'
 const label=(s,x,z,color,back,size=12,bold=650,pad=5)=>{
  g.font=bold+' '+size+'px '+face
  let m=g.measureText(s).width
  box(g,x-m/2-pad,z-size/2-3,m+2*pad,size+6,5,back)
  g.fillStyle=color;g.fillText(s,x,z+.5)
  return m+2*pad
 }
 function draw(){
  if(!w||!h||sel.length!==2)return
  cx=clamp(cx,x0,x1);cz=clamp(cz,z0,z1)
  const d=canvas.width/w,small=w<490,mini=scale<1.26,all=scale<1.65
  g.setTransform(d,0,0,canvas.height/h,0,0)
  g.fillStyle='#eef0e8';g.fillRect(0,0,w,h)
  g.drawImage(plan.image,X(plan.fx),Z(plan.fz),plan.dx*scale,plan.dz*scale)
  g.fillStyle='#f3f4e8aa';g.fillRect(0,0,w,h)
  g.textAlign='center';g.textBaseline='middle';g.lineCap='round'
  const note=(name,x,z,width=12)=>label(name,X(x),Z(z),'#597664','#f5f5e3b0',width,500,3)
  if(!mini||mode==='whole'){
   note('田径场',reference.trackSite.x,reference.trackSite.z)
   note('章　水',61,-144)
   if(!all||mode!=='whole'){
    note('篮球场',-118,-65)
    note('烽火台',reference.brickHouse.x,reference.brickHouse.z,11)
    note('乒乓球区',-119,-157,11)
    note('舞台',-120,-196,11)
    note('老城墙',-39,-128,11)
    note('南门',-42,74)
    note('东门',176,-10)
   }
  }
  if(scale>1.85){
   const ft=reference.flagCourt
   note('升旗台',ft.x,ft.z+3,11)
   if(scale>3.4)note('小升旗台',reference.labFlag[0],reference.labFlag[1]+2.8,10)
   if(scale>2.55)note('球场升旗台',reference.sportsFlag.x,reference.sportsFlag.z+3.6,11)
   note('金球',140,-11,11)
   note('古樟',-40,-34,11)
   note('大榕树',reference.courtBanyan.x,reference.courtBanyan.z,11)
   note('小亭',reference.pavilion.x,reference.pavilion.z+3.7,11)
   note('怀朴大道',-105,0,11)
  }
  hits=[]
  const m=measure(...sel),x=X(m.from[0]),z=Z(m.from[1]),u=X(m.to[0]),v=Z(m.to[1])
  for(let b of data){
   const k=sel.indexOf(b),color=k===0?ink:k===1?rust:'#577564'
   const bw=b.width*scale,bh=b.depth*scale,left=X(b.x)-bw/2,top=Z(b.z)-bh/2
   box(g,left+1,top+2,bw,bh,1,'#102b2826')
   box(g,left,top,bw,bh,1,k<0?b.uncertain?'#fcf8e7':'#e0e9d9':color)
   g.lineWidth=k<0?1.2:1.7;g.strokeStyle=color
   if(b.uncertain)g.setLineDash([3,3])
   g.stroke();g.setLineDash([])
   hits.push({b,cx:X(b.x),cz:Z(b.z),hw:Math.max(bw/2,9),hh:Math.max(bh/2,7)})
   if(b.porch){
    const p=b.porch,h=p.depth*scale,w=p.width*scale,l=X(p.x)-w/2,t=top+bh
    g.fillStyle=k<0?'#e0e9d9':color
    g.fillRect(l,t-1,w,h+1)
    g.beginPath();g.moveTo(l,t);g.lineTo(l,t+h);g.lineTo(l+w,t+h);g.lineTo(l+w,t);g.stroke()
    hits.push({b,cx:X(p.x),cz:Z(p.z),hw:w/2,hh:h/2})
   }
  }
  const visible=m.edge*scale
  if(visible>.1){
   line(g,x,z,u,v,'#fffcf1',6.3)
   line(g,x,z,u,v,'#ac502d',2.8)
  }
  const dotSize=small?2.4:3.25
  if(visible>4)dot(g,x,z,dotSize,'#fffcf4',ink)
  dot(g,u,v,dotSize,'#fffcf4',rust)
  const reserved=[]
  for(const b of [...sel,...data.filter(b=>!sel.includes(b))]){
   const k=sel.indexOf(b),key=b.key
   let size=mini?10:all?11:12.5,bw=b.width*scale,bh=b.depth*scale
   let name=b.code==='H'?key:key+' '+b.name
   let len=num=>{g.font='650 '+size+'px '+face;return g.measureText(num).width}
   if(len(name)+10>bw)name=len(b.name)+8<bw?b.name:key
   if(len(name)>bw-2)size=Math.max(9,size-1)
   const mw=len(name),mx=X(b.x),mz=Z(b.z)
   const rect=[mx-mw/2-1,mz-size/2-.8,mx+mw/2+1,mz+size/2+.8]
   if(k<0&&(reserved.some(([l,t,r,p])=>l<rect[2]&&r>rect[0]&&t<rect[3]&&p>rect[1])||scale<.98&&mode==='whole'))continue
   reserved.push(rect)
   if(k!==-1&&(bh<size+4||mw>bw-4)){
    label(name,mx,mz,'#fffef5',k===0?ink:rust,size,700,3)
   }else{
    g.fillStyle=k<0?'#244d42':'#fffdf7'
    g.font='650 '+size+'px '+face
    g.fillText(name,mx,mz+.5)
   }
  }
  // 标签沿测线移开楼名。共墙、窄缝和缩小到全图时，将标签放到两楼外侧。
  let xM=(x+u)/2,zM=(z+v)/2,tx=xM,tz=zM
  let text=m.edge<1e-6?'相接':unit(m.edge),size=small?11:13
  g.font='750 '+size+'px '+face
  const half=g.measureText(text).width/2+7
  const test=(l,t)=>l>half+3&&l<w-half-3&&t>15&&t<h-15&&!reserved.some(([a,b,c,d])=>a<l+half&&c>l-half&&b<t+12&&d>t-12)
  if(!test(tx,tz)||visible<19){
   let found=false
   for(let radius of [20,31,42,54,66]){
    for(let [dx,dz] of [[0,-1],[0,1],[1,0],[-1,0],[.9,-1],[-.9,-1],[.9,1],[-.9,1]]){
     let a=xM+dx*radius,b=zM+dz*radius
     if(!test(a,b))continue
     tx=a;tz=b;found=true;break
    }
    if(found)break
   }
  }
  if(Math.abs(tx-xM)+Math.abs(tz-zM)>11)line(g,xM,zM,tx,tz,'#873417',1.2)
  label(text,tx,tz,'#fffbed','#993e24',size,750,6)
  const step=[.5,1,2,5,10,20,25,50,100,200].filter(n=>n*scale<=Math.min(99,w*.23)).pop()||.5
  const left=18,end=left+step*scale,y=h-14
  box(g,left-7,y-22,Math.max(49,end-left+14),30,6,'#fffefaeb')
  g.font='600 11px '+face;g.fillStyle=ink;g.textAlign='left';g.fillText(step+' m',left,y-12)
  line(g,left,y,end,y,ink,2);line(g,left,y-4,left,y+1,ink,1.6);line(g,end,y-4,end,y+1,ink,1.6)
 }
 function reset(key){
  if(!w||!h||sel.length!==2)return
  mode=key
  if(key==='whole'){
   scale=minimum;cx=(x0+x1)*.5;cz=(z0+z1)*.5
  }else if(key==='fit'){
   let left=Math.min(...sel.map(b=>b.x-b.width/2)),right=Math.max(...sel.map(b=>b.x+b.width/2))
   let top=Math.min(...sel.map(b=>b.z-b.depth/2)),bottom=Math.max(...sel.map(b=>b.z+b.depth/2))
   cx=(left+right)/2;cz=(top+bottom)/2
   scale=Math.min((w-32)/(right-left+16),(h-50)/(bottom-top+22),13)
  }else{
   cx=-6;cz=-21;scale=base
  }
  draw()
 }
 function resize(){
  const d=Math.min(window.devicePixelRatio||1,2.5)
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  let initial=base
  base=Math.min((w-23)/298,(h-25)/176)
  minimum=Math.min((w-32)/(x1-x0),(h-28)/(z1-z0))
  if(mode==='free'&&initial){scale=clamp(scale*base/initial,minimum,24);draw()}else reset(mode)
 }
 function zoom(factor,x=w/2,z=h/2,dx=0,dz=0){
  mode='free';let q=clamp(scale*factor,minimum,24)
  cx=U(x)-(x+dx-w/2)/q;cz=V(z)-(z+dz-h/2)/q
  scale=q;draw()
 }
 function xy(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function pick(e){
  const [x,z]=xy(e)
  const score=b=>Math.hypot(Math.max(0,Math.abs(x-b.cx)-b.hw),Math.max(0,Math.abs(z-b.cz)-b.hh))+.09*Math.abs(b.cz-z)+.02*Math.abs(b.cx-x)
  const h=hits.slice().sort((a,b)=>score(a)-score(b))[0]
  if(h&&score(h)<13)choose(h.b)
 }
 const pointers=new Map()
 let start=null
 function touch(){
  const [a,b]=pointers.values()
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1]
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,xy(e))
  start=pointers.size===1?xy(e):null
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const [a,b,c]=touch()
  pointers.set(e.pointerId,xy(e))
  const [x,z,d]=touch()
  if(start&&Math.hypot(start[0]-x,start[1]-z)<=4)return
  start=null;canvas.classList.add('drag')
  zoom(d/c,a,b,x-a,z-b)
 }
 function end(e){
  if(!pointers.delete(e.pointerId))return
  if(e.type==='pointerup'&&start)pick(e)
  start=null
  if(!pointers.size)canvas.classList.remove('drag')
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?.04:.0016),-.64,.64)),...xy(e))
 },{passive:false})
 byId('plus').onclick=()=>zoom(1.4);byId('minus').onclick=()=>zoom(1/1.4)
 for(let key of ['fit','whole','reset'])byId(key).onclick=()=>reset(key)
 new ResizeObserver(resize).observe(canvas)
 resize()
 return (s,keep=false)=>{
  sel=s
  if(!keep&&(mode==='fit'||mode==='free'&&s.some(b=>X(b.x)<9||X(b.x)>w-9||Z(b.z)<9||Z(b.z)>h-9)))reset('fit')
  else draw()
 }
}
