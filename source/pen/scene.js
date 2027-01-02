import * as T from 'three'
import {blank,paint,fresh,wet} from './paint.js'

// 同一张字形图集被很多教室共用。仅临时停用本块板的三角面，离开时逐一恢复。
function showPrints(board,show){
 for(const {source} of board.prints||[]){
  if(!source)continue
  const {index,offset,vertex:v}=source
  if(show)index.array.set([v,v+1,v+2,v,v+2,v+3],offset)
  else index.array.fill(v,offset,offset+6)
  index.addUpdateRange?.(offset,6)
  index.needsUpdate=true
 }
}
function layer(board,root){
 const canvas=blank(board,board.water?448:board.side?640:544)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.025,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=new T.Mesh(new T.PlaneGeometry(board.width,board.height),mat)
 mesh.position.fromArray(board.p)
 mesh.rotation.set(board.water?-Math.PI/2:0,board.a,0,'YXZ')
 mesh.name=board.water?'石板水迹':'本机板书'
 mesh.renderOrder=4
 root.add(mesh)
 showPrints(board,false)
 return {
  draw(ops,now){paint(canvas,board,ops,now);tex.needsUpdate=true},
  dispose(){
   showPrints(board,true)
   mesh.removeFromParent()
   mesh.geometry.dispose();tex.dispose();mat.dispose()
  }
 }
}
const ray=new T.Raycaster()
export function studioScene(w,viewer,book){
 const planes=w.writing.map(b=>({...b,s:Math.sin(b.a),c:Math.cos(b.a)}))
 const byKey=new Map(planes.map(p=>[p.key,p]))
 const drawn=new Map()
 // 每次只显示这一段长台的石板。转角接入北窗，西梯的两块另起一排。
 const stone=planes.filter(p=>p.water).sort((a,b)=>a.number-b.number)
 // 楼里多达 360 个板面，走出这一小片区域时才重新筛选。
 let centerX=Infinity,centerZ=Infinity,near=[]
 function around({x,z}){
  if(Math.abs(x-centerX)>4||Math.abs(z-centerZ)>4){
   centerX=x;centerZ=z
   near=planes.filter(({p})=>Math.abs(x-p[0])<=18&&Math.abs(z-p[2])<=12)
  }
  return near
 }
 // 先用玩家的实际位置排除墙背、相邻教室和不同楼层，再按屏幕射线选板。
 function pick(foot,xy=null){
  if(!foot)return null
  if(xy)ray.setFromCamera({x:xy[0]/innerWidth*2-1,y:1-xy[1]/innerHeight*2},viewer.cam)
  let best=null,dist=Infinity
  for(const b of around(foot)){
   const {p,s,c,water}=b
   const dx=foot.x-p[0],dz=foot.z-p[2],dy=foot.y-p[1]
   if(Math.abs(dy)>1.82||Math.abs(dx)>14||Math.abs(dz)>8)continue
   const nx=dx*s+dz*c,rx=dx*c-dz*s
   if(water?nx<.12||nx>3.2||Math.abs(rx)>3.8:nx<-.08||nx>b.depth||Math.abs(rx-b.side*2.175)>b.span)continue
   let score
   if(xy){
    const {origin:o,direction:d}=ray.ray
    const cos=water?d.y:d.x*s+d.z*c
    if(cos>=-.0001)continue
    score=(water?p[1]-o.y:(p[0]-o.x)*s+(p[2]-o.z)*c)/cos
    if(score<0||score>18)continue
    const x=o.x+d.x*score-p[0],z=o.z+d.z*score-p[2],y=o.y+d.y*score-p[1]
    if(Math.abs(x*c-z*s)>b.width*.5+(water?.09:.035)||Math.abs(water?x*s+z*c:y)>b.height*.5+.04)continue
   }else{
    if(water?(nx>2.45||Math.abs(rx)>1.12):Math.abs(rx)>Math.max(3.5,nx*.6))continue
    const toward=dx*Math.sin(foot.yaw)+dz*Math.cos(foot.yaw)
    if(toward<.08||toward*toward<(water?.21:.15)*(dx*dx+dz*dz))continue
    score=dx*dx+dz*dz-.66*toward
   }
   if(score<dist){dist=score;best=b}
  }
  return best
 }
 function siblings(b){
  if(b.water){
   const start=Math.floor((b.number-1)/6)*6
   return stone.slice(start,start+6)
  }
  if(!b.side)return []
  return ['left','right'].map(side=>byKey.get(b.key.replace(/[^/]+$/,side)))
 }
 let next=0,revision=-1,x=1e5,y=0,z=0
 function frame(view,now){
  if(view?.printOnly){dispose();revision=-1;return true}
  if(!view||!book.pages.size&&!drawn.size)return false
  if(now<next&&revision===book.revision&&Math.abs(view.x-x)+Math.abs(view.z-z)+Math.abs(view.y-y)<.75)return false
  x=view.x;y=view.y;z=view.z;next=now+650;revision=book.revision
  const time=Date.now()
  let changed=false
  for(const [key,d] of drawn){
   const b=byKey.get(key),p=b.p,row=book.pages.get(key)
   if(!row?.ops.length||Math.abs(y-p[1])>4||Math.hypot(x-p[0],z-p[2])>18||(b.water&&!fresh(row.ops,time).length)){
    d.dispose();drawn.delete(key);changed=true
   }
  }
  for(const [key,row] of book.pages){
   const b=byKey.get(key)
   if(!b||!row.ops.length||Math.abs(y-b.p[1])>4||Math.hypot(x-b.p[0],z-b.p[2])>17)continue
   if(b.water&&!fresh(row.ops,time).length)continue
   let d=drawn.get(key)
   if(!d){d=layer(b,viewer.model);drawn.set(key,d)}
   const step=b.water?row.ops.reduce((n,a)=>n+wet(time-a[3]),0):0
   if(d.ops!==row.ops||d.step!==step){
    d.draw(row.ops,time);d.ops=row.ops;d.step=step;changed=true
   }
  }
  return changed
 }
 function dispose(){for(const d of drawn.values())d.dispose();drawn.clear()}
 return {pick,frame,siblings,at:key=>byKey.get(key),dispose}
}
