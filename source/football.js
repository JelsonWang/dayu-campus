import * as T from 'three'
import {fieldBank,oldCourt,clamp,mix,smooth} from './data.js'
import {advanceBall,atSpot,canKick,kick,kickoff,localPlayer,powerFor,radius,turf,kickAngle,kickGuide,guideCount,maxLoft,spotPitch,fieldPoint,schoolField,stadiumField} from './penalty.js'

// 截角二十面体。把每条边三等分，每个顶点成为一个黑五边形，原来的三角面成为白六边形。
function makeBall(){
 const ico=new T.IcosahedronGeometry(1,0)
 const attr=ico.getAttribute('position'),verts=[],neighbors=[],hex=[]
 function vertex(i){
  const p=new T.Vector3().fromBufferAttribute(attr,i)
  const found=verts.findIndex(q=>q.equals(p))
  if(found>=0)return found
  neighbors.push(new Set())
  return verts.push(p)-1
 }
 const cut=(a,b)=>verts[a].clone().lerp(verts[b],1/3).normalize()
 for(let i=0;i<attr.count;i+=3){
  const tri=[vertex(i),vertex(i+1),vertex(i+2)],loop=[]
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3]
   neighbors[a].add(b);neighbors[b].add(a)
   loop.push(cut(a,b),cut(b,a))
  }
  hex.push(loop)
 }
 ico.dispose()
 const xyz=[],normals=[],colors=[]
 function panel(loop,paint){
  const col=new T.Color(paint)
  const center=loop.reduce((s,v)=>s.add(v),new T.Vector3()).normalize()
  function point(v,r=1,shade=1){
   xyz.push(radius*v.x*r,radius*v.y*r,radius*v.z*r)
   normals.push(v.x,v.y,v.z)
   colors.push(col.r*shade,col.g*shade,col.b*shade)
  }
  const mid=p=>p.clone().lerp(center,.5).normalize()
  for(let i=0;i<loop.length;i++){
   const a=loop[i],b=loop[(i+1)%loop.length]
   const c=mid(a),d=mid(b),e=a.clone().add(b).normalize()
   point(center);point(c);point(d)
   // 缝边稍凹，黑白皮片和接缝合在一个网格里。
   for(const [u,v,w] of [[a,e,c],[e,b,d]]){
    const p=u.clone().lerp(center,.035).normalize(),q=v.clone().lerp(center,.035).normalize()
    point(p);point(q);point(w)
    point(u,.984,.48);point(v,.984,.48);point(p)
    point(p);point(v,.984,.48);point(q)
   }
   point(c);point(e.clone().lerp(center,.035).normalize());point(d)
  }
 }
 hex.forEach(loop=>panel(loop,'#fffdf3'))
 for(const [i,p] of verts.entries()){
  const ring=Array.from(neighbors[i],j=>cut(i,j))
  const u=ring[0].clone().projectOnPlane(p).normalize(),v=p.clone().cross(u)
  const angle=q=>Math.atan2(q.dot(v),q.dot(u))
  panel(ring.sort((a,b)=>angle(a)-angle(b)),'#151922')
 }
 const g=new T.BufferGeometry()
 for(const [name,list] of [['position',xyz],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(list,3))
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}))
}

// 礼花在门内爆开。只有进球时才建立实例，随后复用。
function confetti(group){
 const n=104,gravity=9.81,particle=new T.Object3D()
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false
 }),n)
 mesh.name='足球 · 进球礼花'
 const colors=['#ffcc36','#fffcef','#fe4943','#2bf9d1','#518aff','#ff7eb8']
 const bursts=Array.from({length:n},(_,i)=>{
  mesh.setColorAt(i,new T.Color(colors[i%colors.length]))
  const theta=i*2.4,r=1.9+Math.random()*2.7
  return {x:r*Math.cos(theta),z:.68*r*Math.sin(theta),y:2.9+Math.random()*4.25,s:Math.random()+.75}
 })
 mesh.frustumCulled=false
 mesh.visible=false
 group.add(mesh)
 return function draw(t,x,z,quiet){
  mesh.visible=t>=0&&t<1.65
  if(!mesh.visible)return
  mesh.count=quiet?48:n
  mesh.material.opacity=Math.min(1,(1.65-t)*2.3)
  // 减少动态时让一簇彩纸停在展开的瞬间再淡出，仍能看出球进了哪一扇门。
  const age=quiet?.47:t
  bursts.forEach((b,i)=>{
   if(i>=mesh.count)return
   const drift=(1-Math.exp(-age*1.2))/.97
   particle.position.set(x+b.x*drift,1.1+age*b.y-gravity*age*age/2,z+b.z*drift)
   particle.scale.set(.105*b.s,particle.position.y<.145?0:.19*b.s,1)
   particle.rotation.set(i+age*5,b.s*age*9,2*i+age*6)
   particle.updateMatrix()
   mesh.setMatrixAt(i,particle.matrix)
  })
  mesh.instanceMatrix.needsUpdate=true
 }
}


// 只在蓄力时展示脚边几米，跟随球的实际位置，不吸附球门。
function makeGuide(root){
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({toneMapped:false}),guideCount)
 dots.name='足球 · 出脚方向'
 dots.visible=false;dots.frustumCulled=false
 const dot=new T.Object3D()
 for(let i=0;i<guideCount;i++)dots.setColorAt(i,new T.Color('#fffde3').lerp(new T.Color('#ffaf28'),i/(guideCount-1)))
 root.add(dots)
 return points=>{
  dots.visible=!!points?.length
  if(!dots.visible)return
  dots.count=points.length
  points.forEach((p,i)=>{
   dot.position.set(...p)
   dot.scale.setScalar(.034-.00085*i)
   dot.updateMatrix()
   dots.setMatrixAt(i,dot.matrix)
  })
  dots.instanceMatrix.needsUpdate=true
 }
}

function createBall(root,field,end){
 const shell=makeBall(),axis=new T.Vector3()
 const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({
  color:0x102b15,transparent:true,depthWrite:false,opacity:.33
 }))
 shell.name=end===1?'南端足球':'北端足球'
 shadow.rotation.x=-Math.PI/2
 root.add(shell,shadow)
 const ball=kickoff(field,end)
 function paint(dx=0,dz=0){
  const {x,y,z}=ball,ground=turf(x,z,field),lift=Math.max(0,y-ground-radius)
  if(dx||dz)shell.rotateOnWorldAxis(axis.set(dz,0,-dx).normalize(),Math.hypot(dx,dz)/radius)
  shell.position.set(x,y,z)
  shadow.position.set(x,ground+.012,z)
  shadow.scale.setScalar(.147+.08*lift)
  shadow.material.opacity=.38/(1+lift*3)
 }
 function reset(){
  Object.assign(ball,kickoff(field,end))
  shell.rotation.set(.26,.43,.09)
  paint()
 }
 reset()
 return {end,ball,paint,reset}
}
export function football(parent,modern=false){
 const field=modern?stadiumField:schoolField,{track,goal}=field
 const root=new T.Group()
 root.name=(modern?'新':'老')+'校区 · 点球点'
 root.position.set(track.x,modern?-fieldBank.drop:-oldCourt.drop,track.z)
 root.rotation.y=track.angle
 parent.add(root)
 const balls=field.ends.map(end=>createBall(root,field,end)),guide=makeGuide(root)
 let active=balls[0],previous=null,charge=null,flash=-1,hit=0,line=0,burst=null
 let focus=0,anchor=null
 const spot=p=>balls.find(b=>atSpot(p,field,b.end))
 const distance=(b,p)=>Math.hypot(b.ball.x-p.x,b.ball.z-p.z)
 const nearest=p=>balls.length===1||distance(balls[0],p)<=distance(balls[1],p)?balls[0]:balls[1]
 function cancel(){charge=null;guide(null)}
 return {
  get ball(){return active.ball},
  atSpot:p=>!!spot(p),
  player(foot){
   const p=localPlayer(foot,field)
   return Math.abs(p.x)<track.r+11&&Math.abs(p.z)<track.L/2+track.r+11?p:null
  },
  get charging(){return charge!=null},
  get celebrating(){return flash>=0},
  framing(foot){
   const p=localPlayer(foot,field),d=Math.min(distance(nearest(p),p),Math.hypot(p.x,Math.abs(p.z)-goal.spot))
   return T.MathUtils.smoothstep(5.8-d,0,4)
  },
  // 脚下的球也要看得见。第一人称取景短暂退到球后，第三人称保留原来的越肩镜头。
  // 只移动取景位置，松开后平滑返回，球和人物都不被重置。
  frameKick(v,third){
   if(!anchor||!focus)return v
   const t=smooth(focus)
   if(!third){
    v.x=mix(v.x,anchor.x,t);v.z=mix(v.z,anchor.z,t)
    v.yaw-=anchor.offset*t
    v.fov=mix(v.fov,innerWidth/innerHeight<.84?78:68,t)
   }
   v.pitch=mix(v.pitch,spotPitch,t)
   return v
  },
  power(){return charge?powerFor((performance.now()-charge.start)/1000):0},
  get angle(){return charge?.angle??0},
  tilt(delta){
   if(charge)charge.angle=clamp(charge.angle+delta,0,maxLoft)
  },
  begin(p){
   if(!p||!canKick(nearest(p).ball,p))return false
   if(!charge)active=nearest(p)
   charge??={start:performance.now(),angle:kickAngle(p.pitch),heading:p.yaw}
   return true
  },
  cancel,
  release(p){
   if(!charge)return
   if(canKick(active.ball,p))kick(active.ball,p.yaw,this.power(),charge.angle)
   cancel()
  },
  reset(p){
   const home=spot(p)
   if(!home)return false
   active=home;home.reset()
   cancel();focus=0;anchor=null;flash=-1;previous=null
   burst?.(-1)
   return true
  },
  step(dt,p,reduced){
   if(!p){focus=0;anchor=null}
   let moved=false
   for(const item of balls){
    const b=item.ball,{x,y,z}=b
    if(advanceBall(b,dt,p,previous,field)){
     flash=0;hit=b.x;line=goal.z*Math.sign(b.z)
     burst??=confetti(root)
    }
    if(x!==b.x||z!==b.z||y!==b.y){item.paint(b.x-x,b.z-z);moved=true}
   }
   previous=p
   if(p&&!charge)active=nearest(p)
   const {ball}=active
   if(charge&&!canKick(ball,p))cancel()
   const last=focus
   let changed=false
   if(charge){
    focus=reduced?1:Math.min(1,focus+dt/.17)
    const power=this.power(),lastAim=charge.last
    // 小幅瞄准时让虚线在画面上转动，大幅转身才跟随镜头。
    if(moved||!lastAim||power!==lastAim.power||p.yaw!==lastAim.yaw||charge.angle!==lastAim.angle){
     const offset=clamp(p.yaw-charge.heading,-.32,.32)
     charge.heading=p.yaw-offset
     anchor=fieldPoint(ball.x+1.94*Math.sin(charge.heading),ball.z+1.94*Math.cos(charge.heading),field)
     anchor.offset=offset
     guide(kickGuide(ball,p.yaw,power,charge.angle,field))
     charge.last={power,yaw:p.yaw,angle:charge.angle}
     changed=true
    }
   }else if(focus)focus=reduced?0:Math.max(0,focus-dt/.2)
   if(flash>=0){
    flash+=dt
    if(flash>1.65)flash=-1
    burst(flash,hit,line,reduced)
    return true
   }
   return moved||changed||focus!==last
  }
 }
}

// 控件只绑定一次，切校区后从当前场景取得足球，按下和释放必须属于同一次交互。
export function footballControls(getGame,player,redraw,rotate){
 const el=id=>document.getElementById(id)
 const tray=el('penalty'),shoot=el('shootBall'),reset=el('returnBall')
 const meter=el('shotCharge'),amount=el('shotPercent'),goal=el('shotGoal')
 const angle=el('shotAngle')
 let pointer=null,key=false,x=0,y=0
 function start(){
  return !!getGame()?.begin(player())
 }
 function finish(){
  getGame()?.release(player())
  pointer=null;key=false
 }
 function cancel(){
  getGame()?.cancel()
  pointer=null;key=false
 }
 function home(){
  if(!getGame()?.reset(player()))return false
  cancel();redraw()
  return true
 }
 shoot.addEventListener('pointerdown',e=>{
  if(e.button!==0||key||pointer!=null||!start())return
  e.preventDefault()
  pointer=e.pointerId;x=e.clientX;y=e.clientY
  shoot.setPointerCapture(pointer)
 })
 // 一根手指按住按钮直接滑动，或用另一根手指在场景里调整。
 shoot.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer||!getGame()?.charging)return
  rotate(e.clientX-x,e.clientY-y)
  x=e.clientX;y=e.clientY
 })
 shoot.addEventListener('pointerup',e=>{if(e.pointerId===pointer)finish()})
 for(const type of ['pointercancel','lostpointercapture'])shoot.addEventListener(type,e=>{if(e.pointerId===pointer)cancel()})
 shoot.addEventListener('contextmenu',e=>e.preventDefault())
 reset.addEventListener('click',home)
 shoot.addEventListener('click',e=>{if(!e.detail&&pointer==null&&!key&&start())finish()})
 return {
  down(code){
   if(code==='KeyE')return home()
   if(code!=='KeyF')return false
   if(pointer!=null||key)return true
   key=start()
   return key
  },
  up(code){if(code==='KeyF'&&key)finish()},
  clear(){cancel();tray.hidden=true},
  sync(visible){
   const game=getGame(),p=visible&&game?player():null
   if(!p){
    if(key||pointer!=null)cancel()
    if(!tray.hidden)tray.hidden=true
    return
   }
   const near=canKick(game.ball,p),spot=game.atSpot(p),celebrating=game.celebrating
   if(!near&&(key||pointer!=null))cancel()
   if(!near&&!spot&&!celebrating){if(!tray.hidden)tray.hidden=true;return}
   if(tray.hidden)tray.hidden=false
   if(shoot.hidden===near)shoot.hidden=!near
   if(reset.hidden===spot)reset.hidden=!spot
   if(goal.hidden===celebrating)goal.hidden=!celebrating
   if(meter.hidden===game.charging){
    angle.hidden=amount.hidden=meter.hidden=!game.charging
    shoot.setAttribute('aria-pressed',String(game.charging))
   }
   if(game.charging){
    const percent=Math.round(100*game.power()),label='仰角 '+Math.round(game.angle*180/Math.PI+1e-8)+'°'
    if(angle.textContent!==label)angle.textContent=label
    if(meter.value!==percent)meter.value=percent
    if(amount.textContent!==percent+'%')amount.textContent=percent+'%'
   }
  }
 }
}
