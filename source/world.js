import {walkOutline,walkRise} from './academyRoad.js'
import {roadX} from './fitnessPlan.js'
import {wrongSide} from './washroomPlan.js'
import {ceremonyBlocked} from './ceremonyPlan.js'
import {PI,TAU,clamp,inside,ground,pingHeight,len,rng,oldWalkEdge} from './data.js'
import {oldHalls} from './dimensions.js'
export let W
export function use(name,prepared){W=prepared?.data===name?prepared:new World(name);return W}
// 骑行出发时先布置目的地。同步建模结束就交还原校园，途中返回无需重建当前场景。
export function prepareWorld(name,build){
 const previous=W
 try{
  const next=use(name)
  build(next)
  return next
 }finally{W=previous}
}
export function random(a=0,b=1){return a+W.rand()*(b-a)}
export const choose=a=>a[Math.floor(W.rand()*a.length)]
export const pos=(x,z)=>[W.ox+x*W.c+z*W.s,W.oz-x*W.s+z*W.c]
export const loc=(x,y,z)=>{let [X,Z]=pos(x,z);return [X,y+W.oy,Z]}
export const at=(x,z,a,fn,y=0)=>{
 let t=[W.ox,W.oz,W.a,W.c,W.s,W.oy,W.part]
 ;[W.ox,W.oz]=pos(x,z);W.a+=a; W.s=Math.sin(W.a); W.c=Math.cos(W.a);W.oy+=y
 fn()
 ;[W.ox,W.oz,W.a,W.c,W.s,W.oy,W.part]=t
}
export function mark(x,z,w,d,paint,layer=2,round=0){
 W.plan.push({x:pos(x,z),r:W.a,w,d,paint,layer,round})
}
export function polyMark(pts,paint,layer=0){W.plan.push({pts:pts.map(p=>pos(...p)),paint,layer})}
export function lineMark(pts,w,paint,layer=1){W.plan.push({pts:pts.map(p=>pos(...p)),w,paint,layer})}
export function block(x,z,w,d,h=24,b=0){
 if(w<=0||d<=0)return
 let [X,Z]=pos(x,z),c=W.c,s=W.s,dx=Math.abs(c*w/2)+Math.abs(s*d/2),dz=Math.abs(s*w/2)+Math.abs(c*d/2)
 let ob={x:X,z:Z,c,s,w:w/2,d:d/2,h:h+W.oy,b:b+W.oy}
 W.obs.push(ob)
 for(let ix=Math.floor((X-dx-1.25)/8);ix<=Math.floor((X+dx+1.25)/8);ix++)
  for(let iz=Math.floor((Z-dz-1.25)/8);iz<=Math.floor((Z+dz+1.25)/8);iz++){
   let k=ix*4096+iz
   ;(W.spatial[k]??=[]).push(ob)
  }
}
export function curb(x,z,r,h=2){for(let i=0;i<5;i++)at(x,z,i*PI/5,()=>block(0,0,r*1.89,r*.62,h))}
export function stair(x,z,w,d,low,high,axis=false) {
 W.steps.push({p:pos(x,z),w,d,low:low+W.oy,high:high+W.oy,c:W.c,s:W.s,axis})
}
export function within(pts,x,z){return inside(pts,x,z)}
export function item(g,m,col,p,scale,a=W.a,q=null) {
 if(!W.render)return
 const k=g+':'+m
 if(W.skipAsset)return
 ;(W.batches[k]??=[]).push(W.asset?[p,scale,col,a,q,W.asset]:W.collect?[p,scale,col,a,q,W.part]:[p,scale,col,a,q])
}
export function box(x,y,z,w,h,d,color,mat='flat',a=0) {
 if(!W.render||w<=0||h<=0||d<=0)return
 item('box',mat,color,loc(x,y,z),[w,h,d],W.a+a)
}
export function cyl(x,y,z,r,h,color,mat='flat',r2=r,n=12) {
 if(!W.render)return
 item('cyl'+n+'_'+(Math.round(r2/r*100)/100),mat,color,loc(x,y,z),[r,h,r])
}
export function ell(x,y,z,w,h,d,color,mat='flat',g='ball',a=0) {
 if(W.render)item(g,mat,color,loc(x,y,z),[w,h,d],W.a+a)
}
export function beam(p1,p2,r,c,m='flat',n=7,r2=r) {
 if(!W.render)return
 let a=loc(...p1),b=loc(...p2),dir=b.map((x,i)=>x-a[i]),dist=Math.hypot(...dir)
 if(dist<.0001)return
 let vec=dir.map(x=>x/dist)
 item('cyl'+n+'_'+(Math.round(10*r2/r)/10),m,c,a.map((x,i)=>(x+b[i])*.5),[r,dist,r],0,vec)
}
export function face(pts,col,mat='flat',uv=null) {
 if(!W.render)return
 const key=W.collect?mat+'|'+W.part:mat
 const batch=W.faces[key]??={p:[],co:[],i:[],u:[]},i=batch.p.length/3
 for(let j=0;j<pts.length;j++){
  let p=pts[j]
  batch.p.push(...loc(...p));batch.co.push(col)
  if(uv)batch.u.push(...uv[j]);else batch.u.push(p[0],p[2])
  if(j>=2)batch.i.push(i,i+j-1,i+j)
 }
}
// 可看穿的门窗用一片双面玻璃。side 表示门扇沿本地 Z 轴展开，框料只占四边。
export function glassPanel(x,y,z,w,h,{side=false,tint='#a3bfc1',frame,rail=.055,depth=.079}={}){
 const l=-w/2,r=w/2,lo=y-h/2,hi=y+h/2
 const point=(u,v)=>side?[x,v,z+u]:[x+u,v,z]
 face([point(l,lo),point(r,lo),point(r,hi),point(l,hi)],tint,'clearPane')
 if(!frame)return
 for(const u of [l,r])box(...point(u,y),side?depth:rail,h,side?rail:depth,frame,'metal')
 for(const v of [lo,hi])box(x,v,z,side?depth:w+rail,rail,side?w+rail:depth,frame,'metal')
}
export function dial(x,y,z,r,a=0){
 if(W.render&&!W.skipAsset)W.dials.push({p:loc(x,y,z),r,a:W.a+a,asset:W.asset})
}
export function sign(t,x,y,z,w,h,col='#e9c982',bg='',a=0,font='kai',vertical=false,horizontal=false) {
 if(!W.render)return
 const entry={t,p:loc(x,y,z),w,h,col,bg,a:a+W.a,font,vertical,horizontal,part:W.part}
 W.signs.push(entry)
 return entry
}
// 校徽与校旗共享图样，直径和旋转角按实物分别设置。
export function medallion(x,y,z,diameter,angle=0,gilt=false){
 if(W.render)W.badges.push({p:loc(x,y,z),diameter,a:angle+W.a,gilt,part:W.part})
}
export const seg=(a,b,fn)=>{
 let x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)
 if(l>.00001)at(a[0]+x/2,a[1]+z/2,-Math.atan2(z,x),()=>fn(l))
}
export function strip(pts,w,y,c,m='ground',fillEnds=true) {
 for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l=>box(0,y-.06,0,l,.12,w,c,m))
 if(fillEnds)for(let i=1;i<pts.length-1;i++)cyl(pts[i][0],y-.061,pts[i][1],w/2,.12,c,m,w/2,16)
}
export function arc(cx,cz,r,a,b,n=36) {return Array.from({length:n+1},(_,i)=>[cx+r*Math.cos(a+(b-a)*i/n),cz+r*Math.sin(a+(b-a)*i/n)])}
export function rounded(x,z,w,d,r,n=6) {
 r=Math.min(r,w/2,d/2)
 let p=[]
 ;[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([i,j],k)=>p.push(...arc(x+i*(w/2-r),z+j*(d/2-r),r,k*PI/2,(k+1)*PI/2,n)))
 return p
}
export function pad(x,z,w,d,y,c,m='paving',r=0){
 if(r)face(rounded(x,z,w,d,r).map(([u,v])=>[u,y,v]),c,m)
 else box(x,y-.075,z,w,.15,d,c,m)
}
export function shadow(x,z,w,d,amount=.6,y=.13) {
 if(W.render)W.shades.push([loc(x,y,z),w,d,W.a,amount])
}
export function floorplan(w,d,x=0,z=0,color='#ab9480'){mark(x,z,w,d,color,4,.6)}
export function wall(x,z,w,d,h,c,m='cream',b=0) {
 box(x,b+h/2,z,w,h,d,c,m)
 if(h+b>0.47&&b<2.2)block(x,z,w,d,h+b,b)
}
export function zone(id,x,z,w,d,h){
 W.zones.push({id,p:loc(x,h/2,z),w,d,h,a:W.a})
}
// 楼体范围包含后窗凸出部分。树干位置固定，只修到碰墙的一侧。
export function envelopes(w){
 const areas=(w.buildings||[]).filter(b=>!b.interior).map(b=>[b.left-.44,b.right+.44,b.N-(b.id==='li'?1.46:.43),b.F+.61,b.H*b.n+1])
 for(const b of w.buildings||[])if(b.tower)for(const k of [-1,1]){
  const {inner,end,depth}=b.tower
  areas.push([b.x+(k<0?-end:inner)-.25,b.x+(k<0?-inner:end)+.25,b.F,b.F+depth+.22,b.y(b.n)+.65])
 }
 for(const b of w.buildings||[])if(b.lobby){
  const p=b.lobby.porch
  areas.push([b.x-p.half-.32,b.x+p.half+.32,b.F,b.lobby.porch.front+.64,b.y(2)+1.5])
 }
 for(const b of w.buildings||[])if(b.terrace){
  const t=b.terrace
  areas.push([t.left-.3,t.right+.3,b.F,t.front+.3,b.y(t.last+1)+.1])
 }
 if(w.data.id==='old')for(const b of Object.values(oldHalls))areas.push([b.x-b.width/2-.44,b.x+b.width/2+.44,b.z-b.depth/2-.6,b.z+b.depth/2+.6,b.H*b.floors+1])
 // 东门长楼顺着院墙旋转，分段给凸窗留净空。
 if(w.data.id==='old')for(let j=0;j<6;j++)areas.push([146.5+j*6.34,153.05+j*6.34,2.32+j*.585,15.41+j*.585,16.6])
 if(w.data.id==='old')areas.push([149.82,183.88,33.01,44.96,8.31],[183.37,190.34,29.82,46.15,4.64])
 // 旗杆上方须留出净空。树冠可以遮住花坛，不能穿过旗面和旗绳。
 const flags=w.zones.find(z=>z.id==='flags')
 if(flags&&w.data.id==='old'){
  const [x,,z]=flags.p
  areas.push([x-2.1,x+2.1,z-2.38,z+2.38,flags.h])
 }
 return areas
}
function trimPlants(w){
 const areas=envelopes(w)
 let count=0
 for(let [tag,batch] of Object.entries(w.batches)){
  const [mesh,type]=tag.split(':')
  if(!['leaves','canopy','bark'].includes(type))continue
  const mult=mesh==='plane'?.5:mesh==='tiny'?1:mesh==='leaves'?1.415:mesh==='grove'?1.174:1.133
  const ratio=type==='bark'?Math.max(1,Number(mesh.split('_')[1])||1):0
  for(const o of batch){
   const [p,s,,,q]=o
   const radius=ratio?s[0]*ratio:mult*(mesh==='plane'?s[0]:Math.max(s[0],s[2]))
   let rx=radius+(q?Math.abs(q[0])*s[1]/2:0),rz=radius+(q?Math.abs(q[2])*s[1]/2:0)
   for(const [l,r,n,d,h] of areas){
    if(p[0]+rx<=l||p[0]-rx>=r||p[2]+rz<=n||p[2]-rz>=d||p[1]-s[1]*mult>=h)continue
    let shifts=[l-rx-p[0],r+rx-p[0],n-rz-p[2],d+rz-p[2]]
    let side=0
    for(let j=1;j<4;j++)if(Math.abs(shifts[j])<Math.abs(shifts[side]))side=j
    const k=side>1?2:0,dir=side%2?1:-1,delta=shifts[side]+.015*dir
    if(q){
      const a=p.map((v,i)=>v-q[i]*s[1]/2),b=p.map((v,i)=>v+q[i]*s[1]/2)
      const limit=[l,r,n,d][side]+dir*(radius+.015)
      for(let pt of [a,b])if((pt[k]-limit)*dir<0)pt[k]=limit
      const length=Math.max(.0001,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))
      for(let i=0;i<3;i++){p[i]=(a[i]+b[i])/2;q[i]=(b[i]-a[i])/length}
      s[1]=length;rx=radius+Math.abs(q[0])*length/2;rz=radius+Math.abs(q[2])*length/2
    }else p[k]+=delta
    count++
   }
  }
 }
 w.trimCount=count
}
class World {
 constructor(c) {
  this.data=c; this.rand=rng(c.id==='old'?821053:73928);this.batches={};this.faces={};this.plan=[];this.signs=[];this.zones=[];this.spatial={};this.obs=[];this.steps=[];this.shades=[];this.flags=[];this.badges=[];this.flares=[];this.dials=[];this.trees=[];this.benches=[];this.drawings=[];this.render=true
  this.a=this.ox=this.oy=this.oz=this.s=0;this.c=1;this.pool=null
  this.bounds=c.bounds.slice();this.edge=c.edge.map(p=>p.slice())
  if(c.id==='new'){
   // 校界不变，步行范围沿两条校外道路接到东侧丁字口。
   this.edge.splice(-1,0,[168,57],[roadX(57)-10,57],[roadX(-130)-10,-130],[roadX(-130)+10,-130],[roadX(57)+10,57],[394,57],[394,83],[-40,83],[-40,55])
   this.bounds[2]=395;this.bounds[3]=84
  }
  if(c.id==='old') {
   this.edge=oldWalkEdge.map(p=>p.slice())
   this.bounds[2]=217;this.bounds[3]=103
  }
  this.writing=[];this.repeats={};this.asset=null;this.skipAsset=false
  this.nav=null;this.part='场地';this.collect=false
 }
 // 检查接近人体高度的可见实体，给伸出主体墙面的门柱、窗框和台基补齐碰撞边界。
 seal(){
  performance.mark('blocks')
  trimPlants(this)
  const [x0,z0,x1,z1]=this.bounds
  for(let [tag,batch] of Object.entries(this.batches)){
   let box=tag.startsWith('box:'),cyl=tag.startsWith('cyl')
   if(!box&&!cyl)continue
   for(let [p,scale,color,angle,dir] of batch){
    if(dir)continue
    let [x,y,z]=p
    if(x<x0-6||x>x1+6||z<z0-6||z>z1+6)continue
    let [sx,sy,sz]=scale
    let b=this.height(x,z)
    if(y+sy*.5<b+1.03||y-sy*.5>b+2||!inside(this.edge,x,z))continue
    if(cyl){sx*=1.95;sz*=1.95}
    if(sx>154||sz>154)continue
    let co=Math.cos(angle),si=Math.sin(angle)
    if(this.solid(x,z,.014)&&[-1,1].every(i=>[-1,1].every(j=>this.solid(x+.5*(i*sx*co+j*sz*si),z+.5*(j*sz*co-i*sx*si),.016))))continue
    at(x,z,angle,()=>block(0,0,sx,sz,y+sy/2,y-sy/2))
   }
  }
 }
 height(x,z) {
  let h=ground(x,z,this.data.id)
  if(this.data.id==='new'&&x>=-129&&x<=38&&z<=-146&&z>=-279&&inside(walkOutline,x,z))h=Math.max(h,walkRise)
  if(this.data.id==='new'&&x< -229&&z< -107&&z> -152)h=pingHeight(x,z,h)
  for(let s of this.steps){
   let dx=x-s.p[0],dz=z-s.p[1],u=dx*s.c-dz*s.s,v=dx*s.s+dz*s.c
   if(Math.abs(u)<=s.w/2&&Math.abs(v)<=s.d/2)h=Math.max(h,s.low+(s.high-s.low)*(.5-(s.axis?u/s.w:v/s.d)))
  }return h
 }
 solid(x,z,r=.4,margin=0,landing=null) {
  if(this.celebration&&this.data.id==='new'&&ceremonyBlocked(x,z,r))return true
  if(this.celebration&&this.data.id==='old'&&x>=189){
    if(x>=191.78-r&&x<=192.47+r&&Math.abs(Math.abs(z+9)-4.58)<.83+r)return true
    if(x>=193.11-r&&x<=194.068+r&&Math.abs(z+18)<3.56+r)return true
  }
  let list=this.spatial[Math.floor(x/8)*4096+Math.floor(z/8)]
  if(!list)return false
  for(let o of list) {
   if(o===this.gatePair&&this.gateClear)continue
   let dx=x-o.x,dz=z-o.z,u=Math.abs(dx*o.c-dz*o.s)-o.w,v=Math.abs(dx*o.s+dz*o.c)-o.d
   if(u>=r||v>=r)continue
   if(u>0&&v>0&&u*u+v*v>=r*r)continue
   if(landing){
    if(o.h>landing.feet+.00001||o.h>landing.ground+.7)return true
    landing.top=Math.max(landing.top,o.h)
   }else if(!margin||o.h>margin)return true
  }return false
 }
 walk(x,z,r=.4,landing=null) {return !wrongSide(this,x,z)&&inside(this.edge,x,z)&&!this.solid(x,z,r,0,landing)}
 safe(x,z,limit=12,r=.43) {
  if(this.walk(x,z,r))return [x,z]
  for(let d=.4;d<=limit;d+=.35)for(let a=0;a<TAU;a+=.45/d){
   let u=x+d*Math.cos(a),v=z+d*Math.sin(a)
   if(this.walk(u,v,r))return [u,v]
  }
  return null
 }
 clear(a,b,r=.42) {
  const d=Math.ceil(len(a,b)/.27)
  for(let k=1;k<=d;k++)if(!this.walk(a[0]+(b[0]-a[0])*k/d,a[1]+(b[1]-a[1])*k/d,r))return false
  return true
 }
}
