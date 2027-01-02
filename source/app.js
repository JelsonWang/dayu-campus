import {savedHillLevel} from './newPlan.js'
import {mountBulletin} from './bulletin/desk.js'
import {stands} from './bulletin/stand.js'
import {fromHost} from './host.js'
import {campusDuty} from './duty/game.js'
import {recordEvent} from './duty/pulse.js'
import {mountPocket} from './pocket/phone.js'
import {postPhoto} from './community/deliver.js'
import {tracker,makePoint} from './returnPoint.js'
import {campuses, PI, TAU, D, len, mix, clamp, smooth, inside, ground} from './data.js'
import {use,prepareWorld} from './world.js'
import {groundBase} from './landscape.js'
import {oldSite} from './old.js'
import {diningPassage} from './diningPlan.js'
import {placementNote} from './rooms/homerooms.js'
import {newSite} from './new.js'
import {ceremonyTitle} from './ceremonyPlan.js'
import {beginTextures} from './materials.js'
import {Viewer} from './render.js'
import {effects,profiles} from './display.js'
import {cameraLight} from './camera/light.js'
import {campusClock} from './campusClock.js'
import {campusWalks,trailPath} from './walks.js'
import {Navigator, guidePath, BODY} from './nav.js'
import {icon,decorate} from './icons.js'
import {lastLevel,roofPose} from './yingRoofPlan.js'
import {roleAccess,wrongSide,washSide,washNames,washApproach,stallAt,stallSeat} from './washroomPlan.js'
import {galleryDestinations,galleryName,officePassage,skyFloor} from './skyway.js'
import {leafSteps} from './leafSound.js'
import {stairFlight,route3,inPassage,stepY,floorY,wingAt,inspectFloor,roomRay} from './storey.js'
import {seatNear,roomPose,hallPose,floorLabel,roomByExam} from './decks.js'
import {shots,reviewShots} from './viewpoints.js'
import {pictureOf,resetGallery} from './people/gallery.js'
import {Plan} from './map.js'
import {browseMap} from './map-controls.js'
import {controls,steady,still,locked,releaseMouse,mouseFollows,recentlyUnlocked,manualSpeed,speedFactor,isTouch} from './controls.js'
import * as studioViews from './people/studio.js'
import {holder as makeHolder} from './people/holder.js'
import {club} from './people/club.js'
import {codeOf,arrive,cellInfo} from './rooms/doors.js'
import {byCode} from './rooms/catalog.js'
import {landing,newYear} from './newYear.js'
import {fortSurface,atSummit,atStairFoot,summit,stairBase,FortVisit} from './fortPlan.js'
import {afterClass} from './afterClass/story.js'
import {fortEncounter} from './fortEncounter.js'
import {wallCamera,setupRamparts} from './rampartGuide.js'
let activeStory=null
const fortVisit=new FortVisit()
import {footballControls} from './football.js'
import {paperControls} from './paperGame.js'
import {canFly,flyBy,touchdown,flightCode} from './freeFlight.js'
import {coverSearch} from './coverSearch.js'
import {penaltyPose,schoolField,stadiumField} from './penalty.js'
import {letterDesk} from './community/desk.js'
import {pickPrint} from './postcards/rack.js'
import {mailboxes,approach as mailboxPose} from './community/letterboxes.js'
import {writingRoom} from './pen/room.js'
import {decode as decodeScene} from './camera/negative.cjs'
import {together} from './meet/desk.js'
import {inviteRoute,pack as packFriend} from './meet/wire.js'
let correspondence,footballUI,paperUI,coverUI,pen,meeting,temporaryVisitor=false
const throwing=()=>viewer?.paper?.round
function binPlayer(){
 if(airborne())return null
 if(!viewer?.paper||!shown||!walk()||!foot||foot.seat||guide||info||viewer.pass?.visible||busy||modal())return null
 return foot
}
function touchBin(x,y){
 if(!binPlayer()||el('binAction').hidden)return false
 return paperUI.open(viewer.paper.pick(viewer.cam,x,y))
}
function footballPlayer(){
 if(airborne())return null
 if(!viewer?.football||!walk()||!foot||foot.seat||guide||info||viewer.pass?.visible||busy||modal())return null
 return viewer.football.player(foot)
}
let companions
// 仅本地快速检查页跳过校牌，不读取或写入个人档案。
const usePersonal=!document.documentElement.hasAttribute('data-local-review')
const {opening:firstVisit,personal,startVisit,issueCard}=window.takeAdmission?.(studioViews)||{}
let student=null,userState=null,waiting=false
const el=id=>document.getElementById(id), body=document.body, canvas=el('view')
const on=(id,f)=>el(id).addEventListener('click',f), set=(id,s)=>el(id).textContent=s
const pressed=(id,b)=>el(id).setAttribute('aria-pressed',b?'true':'false')
const raf=()=>new Promise(ok=>requestAnimationFrame(ok))
let inputUI=null,pocket=null
const narrow=()=>innerWidth<716
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
let lowMotion=systemMotion.matches
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const eye=1.685
let celebration=false
let bPick=null,fPick=0,rPick=null
let viewer=null,w,c,plan,points,loaded=false,busy=false,
 mode='air',shown=true,tags=true,info=null,chosen=null,current=null,guide=null,
 speed=1,air,foot,view,focusMotion,dirty=true,repaintMap=true,pinData=[],lastRotate=0,lastRender=0,lastUI=0,
 lastTick=0,toastTimer=0,phase=0,autoClosing=false,holdMap=false
let pointers=new Map(),keys=new Set(),joy={x:0,z:0,run:false},stickId=null,jumpId=null,gesture=null
const keySteps={
 KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],
 KeyZ:[0,0,1],KeyX:[0,0,-1]
}
const sprinting=()=>joy.run||keys.has('ShiftLeft')||keys.has('ShiftRight')
const arrows={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'}
const walk=()=>mode==='walk'
const crunch=leafSteps(()=>loaded&&!!viewer?.context?.weather?.uniforms.autumn.value)
let flightReady=false,spaceAt=-1000,flightTap=null
const airborne=()=>walk()&&!!foot?.airborne
const flightInput=flightCode(()=>{
 // 在新校区，单按 C 会切到成人礼取景。连续输入时连同原来的视角一起恢复。
 const previous={celebration,air,foot,mode,info,current,guide,focusMotion,tags,override:clock.sceneTime()}
 return ()=>{
  ;({celebration,air,foot,mode,info,current,guide,focusMotion,tags}=previous)
  clock.special(previous.override)
  el('toast').classList.remove('active')
  resetInput();syncFestival();refresh()
 }
},()=>{
 flightReady=true
 resetInput();refresh()
 toast('本次漫游已解锁飞行　·　双击画面或连按两次空格起飞',4200)
})
function finishFlight(){
 if(!airborne())return
 const safe=touchdown(w,foot,eye)
 foot={...safe,yaw:foot.yaw,pitch:clamp(foot.pitch,-.48,.75),fov:68,ground:true}
 resetInput();gait=null;boom=null
}
function toggleFlight(pos){
 if(!flightReady||!viewer||isTouch()||viewer.pass?.visible||modal()||throwing()||viewer.football?.charging)return
 if(airborne()){
  finishFlight();refresh();toast('已落地');return
 }
 if(!walk()){
  let safe=pos&&w.safe(...pos,10,.4)
  if(!safe)safe=w.safe(air.x,air.z,12,.4)
  if(safe)land(safe)
  if(!walk())jump(c.points[0],false)
 }
 if(foot.seat)sit()
 const {x,z,level,yaw,pitch}=foot
 const y=level+eye
 if(!canFly(w,x,y,z)){
  toast('这里空间太小，往旁边走一点再起飞');return
 }
 info=null;current=null;guide=null;focusMotion=null
 foot={x,z,level,y,yaw,pitch:clamp(pitch,-.33,.8),ground:true,fov:68,airborne:true,launch:{x,z,level,y},lift:2.9}
 coverUI.exit();resetInput();gait=null;boom=null
 if(still()){flyBy(w,foot,0,foot.lift,0,eye);foot.lift=0}
 refresh();toast('空格上升　·　Q 下降　·　Shift 加速　·　双击落地',3300)
}
function flyStep(dt,x,z,turn,fast){
 const up=Number(keys.has('Space'))-Number(keys.has('KeyQ')||keys.has('ControlLeft')||keys.has('ControlRight'))
 if(!x&&!z&&!turn&&!up&&!foot.lift)return
 if(turn)foot.yaw+=turn*dt*(steady()?1.14:1.8)
 const {yaw,pitch}=foot,ca=Math.cos(yaw),sa=Math.sin(yaw)
 const k=(fast?33:10)*dt*manualSpeed()/Math.max(1,Math.hypot(x,z,up))
 const f=z*Math.cos(pitch)
 if(up)foot.lift=0
 const lift=Math.min(foot.lift,dt*7.5)
 foot.lift-=lift
 flyBy(w,foot,(x*ca+f*sa)*k,(up-z*Math.sin(pitch))*k+lift,(f*ca-x*sa)*k,eye)
 markDirty()
}
const clock=campusClock((sample,preview)=>{
 viewer?.setTime(sample,preview,loaded&&!busy&&!lowMotion&&!still())
 dirty=true
},()=>{releaseMouse();resetInput()},()=>{
 if(!loaded||busy)return
 const a=viewer.illumination
 const field=points.get(c.id==='old'?'track':'sports')
 // 地点导览的落脚点在场边的城墙旁。观星改在草坪中央，自动对准当晚较高的银河或亮星。
 jump({...field,vx:field.x,vz:field.z})
 const target=viewer.night.target(a.season)
 foot.yaw=Math.atan2(-target.x,-target.z)
 foot.pitch=clamp(Math.asin(target.y)*.8,30*D,37*D)
 foot.fov=78
 markDirty()
})
const ramparts=setupRamparts(id=>positionShot(id))
function wallOverview(){
 return c?.id==='old'&&!walk()&&['wallview','fieldwall'].includes(air?.shot)
}
function wallHUD(){
 let id
 if(c?.id==='old'&&!info&&!guide&&shown&&viewer){
  if(!walk())id=air?.shot
  else if(foot.shot&&Math.hypot(foot.x-foot.shot.x,foot.z-foot.shot.z)<3)id=foot.shot.id
  else if(current?.id==='fort'&&Math.hypot(foot.x-current.vx,foot.z-current.vz)<3)id='brickhouse'
 }
 ramparts.update(id,tags)
}
const duty=campusDuty({
 site:()=>c?.id,
 position:()=>loaded&&!busy&&walk()?foot:null,
 start(){releaseMouse();resetInput();clock.close();markDirty()},
 finish(){resetInput();lastTick=performance.now();markDirty();if(!modal()&&viewer)canvas.focus({preventScroll:true})}
})
const bulletin=mountBulletin({
 duty:duty.open,
 start(){releaseMouse();resetInput();clock.close();markDirty()},
 finish(){resetInput();lastTick=performance.now();markDirty();if(!pocket?.active())canvas.focus({preventScroll:true})}
})
const modal=()=>duty.active()||bulletin.active()||pocket?.active()||meeting?.gallery?.visible||!!activeStory||meeting?.modal()||pen?.active()||coverUI?.active()||waiting||el('issue').open||el('levels').open||el('atlas').open||el('about').open||el('club').open||el('postOffice').open
function toast(msg,delay=2450){
 if(meeting?.framing()){meeting.notice(msg);return}
 clearTimeout(toastTimer)
 let t=el('toast');t.textContent=msg;t.classList.add('active')
 toastTimer=setTimeout(()=>t.classList.remove('active'),delay)
}
function transition(){
 if(steady())return
 const f=el('fade')
 f.classList.add('jump')
 requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('jump')))
}
function defaultAir(){
 let [x,z,yaw,pitch,d]=c.home,aspect=innerWidth/innerHeight
 let landscape=aspect>1.12, isNew=c.id==='new'
 if(!landscape){
   yaw=isNew?.14:.24;pitch=aspect<.77?1.1:.91
   d=Math.min(810,d*Math.pow(1.12/aspect,.57))
   z=isNew?-124:-64;x=isNew?-29:5
 }
 return {x,z,yaw,pitch,d}
}
function pose(p){
 const level=p.fy??floorY(w,p.vx,p.vz)
 return {x:p.vx,z:p.vz,level,y:level+eye,yaw:Math.atan2(p.vx-p.tx,p.vz-p.tz),pitch:p.pitch,fov:68,ground:true}
}
// level 始终是地形或楼层标高，jump 记录脚底和支撑面相对该标高的高度。
// 平地腾空约 0.54 秒。脚底收起 0.73 米，其中约 0.33 米来自屈膝。
const jumpSpeed=5.4,jumpGravity=20,kneeBend=.45
function takeOff(){
 const j=foot.jump
 if(j?.flying)return
 const base=j?.base??0
 foot.jump={height:base,base,origin:base,speed:jumpSpeed,flying:true}
 markDirty()
}
function tickJump(dt){
 if(foot.crouch){
  foot.crouch=Math.max(0,foot.crouch-2*dt)
  markDirty()
 }
 const j=foot.jump
 if(!j?.flying)return
 j.height+=dt*(j.speed-jumpGravity*dt/2)
 j.speed-=jumpGravity*dt
 j.bend=Math.max(0,j.height-j.origin)*kneeBend
 if(j.height<=j.base&&j.speed<0){
  // 落在高处时逐渐伸直双腿，避免镜头突然抬升。
  foot.crouch=Math.max(0,j.base-j.origin)*kneeBend
  j.height=j.base;j.speed=0;j.bend=0;j.flying=false
  if(keys.has('Space')||jumpId!==null)takeOff()
  else if(!j.base)foot.jump=null
 }
 markDirty()
}
let thirdPerson=false,boom=null,gait=null
function togglePerspective(){
 if(airborne())return
 if(!walk()||foot.seat||viewer?.pass?.visible||viewer?.inStory)return
 thirdPerson=!thirdPerson
 gait=null
 boom=null
 body.classList.toggle('thirdPerson',thirdPerson)
 const button=el('perspective')
 button.setAttribute('aria-pressed',String(thirdPerson))
 button.textContent=thirdPerson?'第一人称':'第三人称'
 button.setAttribute('aria-label','切换到'+button.textContent)
 button.title='切换到'+button.textContent+'  Y'
 markDirty()
}
// 用实际位移计步，撞墙、暂停导览或切换地点时不原地跑动。
function advanceGait(dt,owner,x,z){
 if(!thirdPerson||!walk()||foot.seat||owner!==foot){gait=null;return}
 if(!dt)return
 const dx=foot.x-x,dz=foot.z-z,d=Math.hypot(dx,dz)
 if(d>1.5){gait=null;return}
 if(gait?.owner!==foot)gait={owner:foot,phase:0,weight:0,run:0,landing:0,turn:0,heading:foot.yaw+Math.PI,lean:0}
 const g=gait,j=foot.jump,speed=d/dt
 const moving=speed>.05
 const running=guide?speed>4.6:sprinting()
 const blend=1-Math.exp(-dt*18)
 g.weight=mix(g.weight,moving?Math.min(1,.45+speed*.32):0,blend)
 g.run=mix(g.run,running&&moving?1:0,blend)
 // 始终在世界坐标里跟进脚步方向。转动镜头、倒走或急停时，肩膀不会瞬间跟着反转。
 const face=foot.yaw+Math.PI
 const target=moving?Math.atan2(dx,dz):face
 const diff=delta(g.heading,target)
 const ease=1-Math.exp(-dt*(moving?14:10))
 g.heading+=clamp(diff*ease,-dt*12,dt*12)
 g.turn=delta(face,g.heading)
 const lean=moving&&!j?.flying&&!lowMotion?clamp(diff,-.52,.52)*(.094+g.run*.123):0
 g.lean=mix(g.lean,lean,1-Math.exp(-dt*9))
 if(moving&&!j?.flying)g.phase+=Math.min(d*mix(2.45,1.35,g.run),dt*11)
 if(g.landing)dirty=true
 g.landing=g.airborne&&!j?.flying ? .34 : Math.max(0,g.landing-dt)
 g.airborne=!!j?.flying
 if(!moving&&(g.weight||g.landing||Math.abs(g.turn)>.001||Math.abs(g.lean)>.001)){
  if(g.weight<.005)g.weight=0
  dirty=true
 }
}
function followCamera(v){
 if(!thirdPerson||viewer?.pass?.visible||viewer?.inStory){boom=null;return v}
 // 角色随步子起伏，跟随镜头保持平稳。
 if(!v.jump)v.y=foot.y-(foot.crouch||0)
 const indoor=wingAt(w,v.x,v.z)||inPassage(w,v.x,v.z,v.level)
 // 贴近足球时从肩后看脚下；从点球点瞄准时，镜头仍指向前方约 11 米。
 const ballView=viewer.football?.framing(v)||0
 const pitch=clamp(v.pitch-.16-ballView*clamp(.055+v.pitch*.64,-.23,.055),-1.25,1.15)
 const offset=guide?.route?0:.34*(viewer.hideNPCs?0:viewer.neighbors?.shoulder(v)||0)+.47*ballView
 const now=performance.now()
 const continuous=boom&&boom.owner===foot&&Math.hypot(v.x-boom.x,v.z-boom.z)<2
 const dt=continuous?clamp((now-boom.time)/1000,0,.1):0
 const eased=continuous&&!steady()&&!lowMotion
 const shoulder=eased&&!guide?.route?mix(boom.shoulder,offset,1-Math.exp(-dt*10)):offset
 const dx=Math.sin(v.yaw+shoulder)*Math.cos(pitch),dz=Math.cos(v.yaw+shoulder)*Math.cos(pitch),dy=-Math.sin(pitch)
 const limit=indoor?2.35:3.6
 let distance=0,level=v.level
 // 沿当前楼层和楼梯平台逐段探测。坡面要取镜头所在点的地面高度。
 function clear(d){
  const x=v.x+d*dx,z=v.z+d*dz,y=v.y+d*dy
  if(indoor||wingAt(w,x,z)){
   const h=stepY(w,x,z,level,.19)
   if(h==null||y<h+.25||y>h+2.95)return false
   level=h
   return true
  }
  return y>Math.max(v.level,w.height(x,z))+.25&&!w.solid(x,z,.19,y-.19)
 }
 while(distance<limit){
  let next=Math.min(limit,distance+.18)
  if(clear(next)){distance=next;continue}
  for(let i=0;i<5;i++){
   const mid=(distance+next)/2
   if(clear(mid))distance=mid
   else next=mid
  }
  break
 }
 // 遇阻立刻收近，离开门框后平滑恢复。
 const target=distance
 if(eased&&distance>boom.d+.012){
  const jump=distance-boom.d
  distance=boom.d+Math.min(jump,dt*4.25,jump*(1-Math.exp(-dt*8))+.003)
 }
 const show=distance>(continuous&&boom.show ? .45 : .62)
 boom={owner:foot,time:now,d:distance,x:v.x,z:v.z,show,shoulder,recovering:distance<target||Math.abs(shoulder-offset)>.001}
 if(distance<.01)return v
 const blend=clamp((distance-.28)/.6,0,1)
 const g=gait?.owner===foot?gait:null
 const flight=v.jump?.flying?clamp((jumpSpeed-v.jump.speed)/(2*jumpSpeed),0,1):0
 // 室外留出脚下的菜单空间。走近墙面时过渡回眼平视角。
 const framing=.13*clamp((distance-1.5)/2,0,1)
 v.follow={x:v.x+distance*dx,y:v.y+distance*dy,z:v.z+distance*dz,pitch:mix(v.pitch,pitch,blend)-framing,show,
  yaw:v.yaw+(ballView?Math.atan2(distance*Math.sin(shoulder)*Math.cos(pitch),11+distance*Math.cos(shoulder)*Math.cos(pitch)):shoulder*.65)*blend,
  feet:v.level+(v.jump?.height||0)-(v.jump?.bend||0)-(v.crouch||0),look:(student||userState?.student)?.look,phase:g?.phase||0,
  weight:g?.weight||0,run:g?.run||0,turn:g?.turn||0,lean:g?.lean||0,flight,quiet:lowMotion||steady(),
  landing:(g?.landing||0)/.34,bend:v.crouch||0}
 return v
}
function camera(){
 const v=campusCamera()
 if(meeting?.framing())return meeting.view(v,c.id,viewer)
 const hand=pocket?.hand()
 if(hand&&walk()&&!airborne())return {...v,hand,look:(student||userState?.student)?.look}
 return v
}
function campusCamera(){
 if(airborne())return {...foot,ground:false}
 if(throwing())return {...foot,fov:innerWidth/innerHeight<.84?70:59}
 if(!walk()||foot.seat)boom=null
 if(walk()&&foot.seat){
  const seat=foot.seat
  // 回头时逐渐抬起视线，仍能环顾四周，不会穿过自己的肩膀。
  const turn=clamp((Math.cos(foot.yaw-seat.direction)+.39)/.94,0,1)
  const pitch=Math.max(foot.pitch,(-76+72*turn*turn*(3-2*turn))*D)
  const nod=clamp((-pitch-.34)/.98,0,1)
  // 低头时眼睛沿颈部的弧线稍稍向前、向下，身体留在原座位。
  const lean=(seat.bench?.093:.035)*Math.sin(nod*1.35)
  return {...foot,pitch,x:seat.x-lean*Math.sin(foot.yaw),z:seat.z-lean*Math.cos(foot.yaw),
   y:seat.y-(seat.bench?.12:.066)*(1-Math.cos(nod*1.35)),look:(student||userState?.student)?.look,
   fov:steady()?foot.fov+(innerWidth/innerHeight<.84?12:0):foot.fov*(innerWidth/innerHeight<.84?1.08:.886)}
 }
 if(walk()){
  const v={...foot,y:foot.y+(foot.jump?foot.jump.height-(foot.jump.bend||0):(steady()?0:Math.sin(phase)*foot.bob||0))-(foot.crouch||0),fov:foot.fov+(innerWidth/innerHeight<.84?12:0)}
  if(stallAt(w,foot))return v
  return followCamera(viewer?.football?.frameKick(v,thirdPerson)??v)
 }
 let {x,z,yaw,pitch,d}=air
 let radius=d*Math.cos(pitch)
 return {x:x+radius*Math.sin(yaw),z:z+radius*Math.cos(yaw),y:Math.max(27.6,(air.pivot??w.height(x,z))+Math.sin(pitch)*d),yaw,pitch:-pitch,fov:air.fov?Math.min(80,air.fov*(innerWidth/innerHeight<1?1.55:1)):46,ground:false}
}
function liftCard(){
 const pass=viewer?.pass
 if(!pass||busy||modal())return
 const visible=pass.toggle()
 body.classList.toggle('holding',visible);body.classList.toggle('rightHand',pass.right)
 el('holding').hidden=!visible;pressed('idBtn',visible)
 if(!visible&&loaded&&student)duty.admit()
 if(!shown&&isTouch()&&!visible)shown=true
 if(visible&&info)closeCard()
 if(visible&&guide&&!guide.paused)pause()
 refresh();canvas.focus({preventScroll:true})
}
async function beginAdmission(){
 if(!usePersonal||student||waiting||body.classList.contains('no3d'))return null
 const admission=await firstVisit
 if(admission)userState=admission.state
 return admission
}
async function identity(opening,admission,resumed=false){
 waiting=true
 try{
  if(!admission)userState=await personal()
  const entry=await (admission?.ticket||startVisit(c.id,userState,false,Promise.resolve()))
  if(!entry)return
  userState.student=student=entry.person
  if(entry.temporary)userState.mode='memory'
  roleAccess(w,student.look)
  // 房号链接可以在首次办卡前就打开，此时先停在公用走廊，领卡后再对准这一侧。
  const startRoom=opening?.startsWith('code/')&&byCode(opening.slice(5))
  if(startRoom&&cellInfo(w,startRoom)?.r.kind==='W')jump(arrive(w,startRoom),false)
  else if(walk()&&wrongSide(w,foot.x,foot.z,foot.level)){
   const a=currentLevel()
   if(a?.r?.kind==='W')jump(washApproach(w,a.b,a.f,a.r),false)
  }
  temporaryVisitor=!!entry.guest
  if(!temporaryVisitor)viewer.pass=makeHolder(student,entry.paper)
  if(c.id==='new')syncFestival()
  companions.setup(userState)
  companions.world(w,viewer)
  el('friendsBtn').hidden=el('memoButton').hidden=false
  el('idBtn').hidden=el('personalSettings').hidden=temporaryVisitor
  el('meetHelp').hidden=false
  waiting=false
  if(entry.fresh){
   if(!opening&&!resumed){jump(points.get(c.id==='old'?'east':'main'),false);if(c.id==='old')viewer.pass.swap()}
   liftCard()
  }
  canvas.focus({preventScroll:true})
 }catch(err){
  console.warn('本地校牌未载入',err?.message)
  toast('校牌未能读取，已保留原来的存档',6000)
 }finally{waiting=false;lastTick=performance.now();markDirty()}
}
async function editProfile(replay=false,fromPhone=false){
 if(!student||!viewer||busy||waiting||(!fromPhone&&!el('about').open))return
 waiting=true;resetInput();releaseMouse()
 try{
  const entry=await issueCard(c.id,userState.mode,userState.student,replay)
  if(!entry)return
  const old=viewer.pass,holder=makeHolder(entry.person,entry.paper)
  if(old?.right)holder.swap()
  if(old?.big)holder.zoom()
  if(old?.visible)holder.toggle(true)
  viewer.pass=holder;old?.dispose()
  userState.student=student=entry.person
  if(entry.temporary)userState.mode='memory'
  roleAccess(w,student.look)
  if(c.id==='new')syncFestival()
  el('about').close()
  // 若换了角色，原来所在的卫生间或导航终点可能已不适合进入。
  let msg=userState.mode==='memory'?'已更新，本次打开有效':'个人信息已保存'
  if(walk()&&wrongSide(w,foot.x,foot.z,foot.level)){
   const a=currentLevel()
   if(a?.r?.kind==='W'){
    jump(washApproach(w,a.b,a.f,a.r),false)
    msg+='，已回到同层走廊'
   }
  }
  if(guide?.route?.slice(guide.cursor).some(([x,z,y])=>wrongSide(w,x,z,y)))endTrip()
  canvas.focus({preventScroll:true});refresh();toast(msg)
 }catch(e){
  console.warn('校牌修改未完成',e?.message)
  el('about').close()
  toast('未能打开校牌，请重新打开校园后再试',4500)
 }finally{
  waiting=false;lastTick=performance.now();markDirty()
  if(nextVisit){const path=nextVisit;nextVisit='';visitFromMenu(path)}
 }
}
let nextVisit=''
function visitFromMenu(path){
 bulletin.dismiss();pocket?.dismiss()
 leaveStory()
 if(busy||waiting){nextVisit=path;return}
 if(viewer?.pass?.visible)liftCard()
 let [site,kind,key]=path.split('/')
 if(site===c?.id&&kind==='view'&&viewer){
  for(let name of ['about','levels','atlas','club','postOffice'])el(name).close()
  positionShot(key)
 }else if(site===c?.id&&!kind&&viewer){
  for(let name of ['about','levels','atlas','club','postOffice'])el(name).close()
  overhead()
 }else start(path)
}
function start(path=location.hash.slice(1)||document.querySelector('meta[name="campus-route"]')?.content||''){
 const room=byCode(path)
 if(room){loadSite(room.building.site,'code/'+room.id);return}
 let hash=path.split('/'),site=['old','new'].includes(hash[0])?hash[0]:'old'
 loadSite(site,hash.slice(1).join('/'))
}
const record=tracker()
function remember(now){
 if(!usePersonal||!loaded||busy||waiting||!viewer||!student||temporaryVisitor||activeStory||throwing()||focusMotion)return
 if(walk()&&(airborne()||foot.jump||washSide(w,foot.x,foot.z,foot.level)!==-1))return
 record(student,c.id,mode,walk()?foot:air,thirdPerson,now)
}
function resumePosition(p){
 const [left,top,right,bottom]=w.bounds
 if(p.x<left||p.x>right||p.z<top||p.z>bottom)return false
 const {x,z,yaw,pitch,fov}=p
 if(p.mode==='air'){
  air={x,z,yaw,pitch,d:p.d,pivot:p.pivot,fov}
  refresh()
  return true
 }
 // 复用实际走路的地面、楼梯与碰撞判定。旧位置若已被家具占住，只在同一高度就近落脚。
 const saved=c.id==='new'?savedHillLevel(x,z,p.level,w.height(x,z)):p.level
 for(const radius of [0,.32,.68,1.06])for(let i=0;i<(radius?12:1);i++){
  const u=x+Math.sin(i*PI/6)*radius,v=z+Math.cos(i*PI/6)*radius
  const level=stepY(w,u,v,saved,BODY)
  if(level==null||!Number.isFinite(level)||Math.abs(level-saved)>.32||washSide(w,u,v,level)!==-1)continue
  mode='walk'
  foot={x:u,z:v,level,y:level+eye,yaw,pitch,fov,ground:true}
  if(thirdPerson!==p.third)togglePerspective()
  syncLevel();refresh()
  return true
 }
 return false
}
function layoutCampus(world){
 groundBase(world.data)
 if(world.data.id==='old')oldSite();else newSite()
 roleAccess(world,(student||userState?.student)?.look)
}
async function loadSite(id,opening=null,resume=null,ride=null){
 if(busy||!['old','new'].includes(id))return
 if(loaded&&c?.id===id&&!opening)return
 leaveStory()
 flightInput.reset()
 bulletin.dismiss();if(!ride)pocket?.dismiss()
 coverUI?.exit()
 paperUI?.exit(false)
 meeting?.cancelPhoto();meeting?.close()
 pen?.disconnect()
 performance.mark('site-start');releaseMouse();busy=true;resetInput();focusMotion=null;guide=null;current=null;info=null;chosen=null
 if(modal()){el('atlas').close();el('about').close();el('levels').close();el('club').close();el('postOffice').close()}
 el('toast').classList.remove('active')
 const loader=el('loading')
 let mapped=false
 el('retryCampus').hidden=true
 if(!ride)window.campusAlbum?.select(id)
 loader.hidden=!!ride
 loader.classList.toggle('quick',loaded);loader.classList.remove('ready')
 clock.close()
 if(id!==c?.id||id==='new'){
  clock.special(null)
  celebration=false
 }
 c=campuses[id]
 set('loadText','正在打开'+c.name+' · '+c.short)
 loader.classList.toggle('steady',lowMotion)
 function stage(step,title,part=0){
  if(ride){ride.progress(step,part);return}
  const ratio=[0,.08,.20,.34,.87,1][step]+(step===3?.53*part:0)
  if(el('loadText').textContent!==title)set('loadText',title)
  loader.style.setProperty('--load',ratio*100+'%')
  if(loaded||step>1)window.campusAlbum?.step(title,step,ratio)
 }
 stage(1,'正在打开'+c.name)
 const started=beginAdmission()
 const tilesReady=window.WebGL2RenderingContext&&beginTextures()
 await raf();await raf()
 try{
  const admission=await started
  if(admission){
   // 等用户收好信再创建 WebGL 上下文。下载与纹理解码在签收时照常进行。
   const entry=await admission.ticket
   if(entry?.person)userState.student=entry.person
   set('loadText','正在打开'+c.name+' · '+c.short)
   performance.mark('admission-finished')
   await raf();await raf()
  }
  if(!viewer&&!body.classList.contains('no3d')){
   stage(2,'正在准备校园画面')
   try{
    if(!window.WebGL2RenderingContext)throw Error('WebGL 2')
    viewer=new Viewer(canvas,el('graphicsQuality').value);syncEffects()
   }catch(e){console.warn('WebGL 2 unavailable',e);body.classList.add('no3d')}
  }
  stage(2,'正在布置道路和楼栋')
  performance.mark('renderer');w=use(c,ride?.world)
  if(admission?.ticket)await raf()
  if(!ride?.world)layoutCampus(w)
  await raf()
  performance.mark('layout');plan=new Plan(w);mapped=true
  points=new Map(c.points.map(p=>[p.id,p]))
  if(viewer){
   stage(3,'正在铺开'+c.name+'的地图')
   if(tilesReady)await Promise.race([tilesReady,new Promise(res=>setTimeout(res,55))])
   await viewer.load(w,clock.read(c.angle),false,part=>{
    const title=part<.54?'正在布置楼栋和校道':part<.68?'正在摆放书本':part<.91?'正在挂上门牌和校名':part<.96?'正在铺好材质':'正在迎接校友'
    stage(3,title,part)
   })
   pen.connect(w,viewer)
   viewer.roomActors=meeting?.actors
  }
  performance.mark('materials');if(usePersonal&&student&&viewer)companions.world(w,viewer)
  mode='air';air=defaultAir();foot=pose(c.points[0]);tags=true
  syncFestival()
  set('mapTitle',c.name+'　'+c.short)
  pressed('old',id==='old');pressed('new',id==='new')
  document.title='江西省大余中学 · '+c.name+'漫游'
  el('mini').classList.toggle('folded',innerHeight<490||innerWidth<390)
  buildPins();buildList();refresh()
  const resumed=!!(resume&&viewer&&resumePosition(resume))
  if(viewer&&!opening&&(admission?.first||resume&&!resumed))jump(points.get(c.id==='old'?'east':'main'),false)
  if(opening&&viewer){
   let [block,f,unit,arrival]=opening.split('/'),b=w.buildings.find(k=>k.id===block)
   if(b?.dining&&f==='5')f=String(b.n) // 旧版把屋顶计为第五层，旧直达链接落到最高可达层。
   const exam=id==='old'&&block==='exam'?roomByExam(+f):null
   if(exam){arrival=unit;b=exam.b;f=exam.f+1;unit=exam.r.index+1}
   const code=block==='code'&&byCode(f)
   if(code&&code.building.site===id){tags=false;jump(arrive(w,code),false)}
   else if(block==='post')jump(mailboxPose(c.id,f),false)
   else if(id==='old'&&block==='track'&&f==='penalty')jump({...points.get(block),...penaltyPose(schoolField,unit==='north'?-1:1)},false)
   else if(id==='new'&&block==='sports'&&f==='penalty')jump({...points.get(block),...penaltyPose(stadiumField,unit==='north'?-1:1)},false)
   else if(b?.id==='lab1'&&f==='entry')jump({...points.get(block),vx:b.x+.57,vz:b.F+2.75,tx:b.x-.24,tz:b.T,pitch:-.042},false)
   else if(block==='view')positionShot(f,false)
   else if(block==='walk'&&id==='old'&&Object.prototype.hasOwnProperty.call(campusWalks,f))startWalk(f,unit)
   else if(id==='new'&&block==='office'&&+f===skyFloor+1)jump(officePassage(w),false)
   else if(b&&b.levels[+f-1]){
    let r=b.levels[f-1].cells.find(o=>(o.open||b.modern&&o.kind==='W')&&(o.index+1===+unit||o.slots?.includes(+unit-1)))
    const east=b.id==='ying'&&+f===5&&unit==='east'
    const gallery=galleryDestinations(w,b,f-1).find(p=>p.key===unit)
    const dest=gallery||(r?.kind==='W'?washApproach(w,b,f-1,r):r?roomPose(b,f-1,r):hallPose(b,f-1,east?b.stairs[1].x:b.x))
    if(east){
     const x=b.stairs[1].x-.83
     Object.assign(dest,{vx:x,vz:b.F-.60,tx:x+7.26,tz:b.F+6.27,pitch:.021,fy:b.y(4)})
    }
    if(arrival==='walk'){
     tags=false
     walkFromEntry(b,dest,false)
    }else jump(dest,false)
   }else if(points.has(opening))jump(points.get(opening),false)
  }
  if(viewer){
    view=camera()
    stage(4,'正在调整光线和树影')
    await viewer.warm(view)
    performance.mark('pre-draw');viewer.frame(view,performance.now()/1000);performance.mark('draw')
    drawHUD()
  }else{render2d();openAtlas()}
  stage(5,'欢迎来到'+c.name)
  loaded=true;dirty=true;lastTick=performance.now()
  await raf();await raf()
  busy=false
  performance.mark('campus');loader.classList.add('ready')
  duty.prepared(!viewer)
  if(document.documentElement.hasAttribute('data-light-campus')&&window!==parent){
   try{parent.dayuLoading?.entered(window)}catch{}
  }
  if(window!==parent&&document.querySelector('meta[name="dayu-host"]'))parent.postMessage({type:'dy:entered'},'*')
  if(!ride)window.campusAlbum?.finish()
  setTimeout(()=>{if(!busy&&loader.classList.contains('ready'))loader.hidden=true},420)
  if(viewer&&usePersonal&&!student&&!waiting)await identity(opening,admission,resumed)
  if(!viewer||!usePersonal||student&&!viewer.pass?.visible)duty.admit()
  if(viewer&&student){
   if(resume&&!resumed)toast('上次的位置已不能落脚，回到了'+c.name+'校门。',4100)
   remember()
  }
  if(viewer&&meeting&&inviteRoute.test(id+'/'+opening))meeting.open(id+'/'+opening)
  else if(viewer&&meeting&&opening==='meet')meeting.open()
  else if(viewer&&meeting&&opening?.startsWith('camera/')){
   const frame=decodeScene(opening.slice(7))
   if(frame?.site===id)meeting.scenery(frame)
   else toast('随信风景的参数不完整。')
  }
  if(!viewer&&el('issue').open)el('issue').close()
  if(!viewer)toast('浏览器未启用 WebGL 2，已打开平面地图',5400)
 }catch(e){
  busy=false
  duty.failed()
  if(!ride)window.campusAlbum?.finish()
  if(el('issue').open)el('issue').close()
  console.error(e)
  if(mapped&&w.data===c&&c.points){
   body.classList.add('no3d');viewer=null
   points=new Map(c.points.map(p=>[p.id,p]));air=defaultAir()
   mode='air';foot=pose(c.points[0]);buildList();refresh()
   render2d();openAtlas();loader.hidden=true;loaded=true
   duty.prepared(true);duty.admit()
   toast('三维画面未能载入，已打开平面地图',5000)
  }else{
   loader.hidden=false;loader.classList.remove('ready')
   set('loadText','校园暂时没能打开，请重新加载。')
   const retry=el('retryCampus')
   retry.hidden=false
   retry.onclick=()=>location.reload()
   if(ride)throw e
  }
 }finally{
  if(nextVisit&&viewer&&!busy&&!waiting){
   const path=nextVisit;nextVisit=''
   visitFromMenu(path)
  }
 }
}
function render2d(){
 let flat=el('flat')
 if(!flat){
  flat=document.createElement('canvas');flat.id='flat'
  flat.style.cssText='position:fixed;inset:0;width:100%;height:100%'
  el('scene').append(flat);flat.addEventListener('click',openAtlas)
 }
 plan.draw(flat,mapState(),true)
}
const classTitle=()=>ceremonyTitle((student||userState?.student)?.year)
function syncFestival(){
 const available=!!viewer,modern=c.id==='new',label=modern?'成人礼':'百年校庆'
 const btn=el('festival')
 btn.querySelector('span').textContent=modern?label:'校庆'
 const title=modern?classTitle():'2023 年百年校庆'
 btn.title='切换 '+title+'布置  C'
 btn.setAttribute('aria-label',label)
 el('festival').hidden=!available
 el('openViews').hidden=!viewer;el('viewsTab').hidden=!viewer
 if(available)viewer.celebrate(celebration,title)
 pressed('festival',available&&celebration)
 set('subtitle',c.short+' · '+(available&&celebration?(modern?'高三成人礼':label):c.stamp))
 markDirty()
}
function celebrationTime(enabled,setting=2){
 clock.special(enabled?setting:null)
}
function toggleFestival(){
 if(!viewer||busy)return
 if(c.id==='new'&&!celebration){
  positionShot('comingofage')
  toast(classTitle()+'　·　沿中线回望双龙拱门',2350)
  return
 }
 celebration=!celebration
 if(celebration)recordEvent(3)
 celebrationTime(celebration)
 syncFestival();refresh()
 toast(celebration?'1923 — 2023　百年校庆':'已回到平日的校园',1750)
}
function markDirty(){dirty=true;repaintMap=true}
function syncEffects(){
 const level=viewer?.quality.level??1
 const motion=effects(el('sceneMotion').value,level,systemMotion.matches)
 lowMotion=motion==='reduce'
 if(viewer){
  viewer.stillFans=viewer.reducedMotion=lowMotion
  viewer.lightEffects=motion==='light'
  const current={full:'完整动效',light:'轻量动效',reduce:'减少动态'}[motion]
  el('graphicsStatus').textContent='当前为'+profiles[level].name+'画质、'+current+'。'+
   (viewer.quality.auto?'自动档会按漫游时的流畅度调整画质。':'画质已手动固定。')
 }
 markDirty()
}
let lastShown=true
function refresh(){
 if(lastShown!==shown){
  lastShown=shown
  if(parent!==window)parent.postMessage({type:'dy:hud',hidden:!shown},'*')
 }
 if(airborne()&&isTouch())finishFlight()
 let walking=walk(),touring=!!guide
 body.classList.toggle('walking',walking);body.classList.toggle('photoOnly',!shown)
 body.classList.toggle('travelling',touring)
 body.classList.toggle('detail',!!info)
 if(!walking||touring||info)releaseMouse()
 el('overlayHelp').hidden=shown||isTouch()||viewer?.pass?.visible||performance.now()>=hintUntil
 el('hideView').querySelector('span').textContent=shown?'隐藏界面':'恢复界面'
 el('ui').hidden=!shown;el('showui').hidden=shown
 el('showui').style.display=isTouch()?'inline-flex':'none'
 el('pins').hidden=!shown||!tags||touring||wallOverview()
 wallHUD()
 el('stick').hidden=!walking||!isTouch()||touring||!shown
 el('jumpBtn').hidden=el('stick').hidden||still()||!!foot?.seat||!!info
 if(el('stick').hidden)stopStick()
 if(el('jumpBtn').hidden)stopJump()
 el('tag').innerHTML=icon(tags?'tag':'tagOff');pressed('tag',tags)
 el('mode').innerHTML=icon(walking?'air':'walk')+'<span>'+(walking?'返回鸟瞰':'步行漫游')+'</span>'
 el('dock').hidden=touring;el('travel').hidden=!touring
 el('card').hidden=!info||touring
 el('tour').querySelector('span').textContent=still()?'逐站看景':'自动导览'
 el('tour').title=still()?'用上一站和下一站切换地点  G':'从校门出发，按路线自动步行  G'
 if(airborne())set('hint','飞行　·　WASD 移动　·　空格上升　·　Q 下降　·　Shift 加速　·　双击落地')
 else if(still()&&viewer)set('hint',isTouch()?'点地点直接到达　·　滑动松手换方向':'方向键走一步　·　Z / X 转身　·　M 看地图')
 else set('hint',!viewer?'三维漫游需要支持 WebGL 2 的浏览器，当前为平面地图':walking?
   (isTouch()?'摇杆圈内走，圈外跑　·　右手滑动转向　·　长按连跳':'WASD 或 ↑↓←→ 移动　·　'+(locked()?'Esc 放开鼠标':mouseFollows()?'点击画面跟随鼠标':'按住拖动转向')+'　·　空格跳跃　·　M 地图'):
   (isTouch()?'拖动旋转　·　双指缩放　·　点地标查看':'拖动旋转　·　滚轮缩放　·　双击地面步行'))
 if(flightReady&&!isTouch()&&!airborne())set('hint',walking?'双击画面或连按两次空格起飞　·　WASD 移动　·　M 地图':'拖动旋转　·　滚轮缩放　·　双击起飞')
 if(shown&&viewer&&!isTouch()&&innerWidth>=775&&!airborne()){
  const hint=el('hint')
  hint.textContent+='　·　H 隐藏界面'
 }
 inputUI?.walkButton()
 if(touring)transport()
 if(info)cardContent()
 pocket?.refresh()
 foldIcon()
 markDirty()
}
function foldIcon(){
 let folded=el('mini').classList.contains('folded')
 el('fold').innerHTML=icon(folded?'map':'down')
 let label=(folded?'展开':'折叠')+'小地图'
 el('fold').title=label;el('fold').setAttribute('aria-label',label)
}
function buildPins(){
 let holder=el('pins')
 holder.replaceChildren()
 pinData=c.points.slice().sort((a,b)=>a.rank-b.rank).map(p=>{
  let node=document.createElement('button'),special=['main','east','south'].includes(p.id)
  node.className='pin'+(special?' key':'')+(p.rank===4?' inside':'')
  let glyph=special?'arch':p.rank===4?'door':p.id==='sports'||p.id==='track'?'field':''
  node.innerHTML=(glyph?icon(glyph):'')+'<span>'+p.name+'</span>'
  node.title='查看'+p.name
  node.dataset.id=p.id
  node.addEventListener('click',()=>showCard(p))
  node.hidden=true;holder.append(node)
  return {p,node,glyph,anchor:[p.x,w.height(p.x,p.z)+p.h,p.z]}
 })
}
function drawPins(){
 if(!viewer||el('pins').hidden||modal())return
 const sw=innerWidth,sh=innerHeight,small=narrow(),walkMode=walk(),dist=air.d
 const cap=walkMode?(small?1:3):small?6:sw<1020?9:12
 if(walkMode&&currentLevel()){
  for(let {node} of pinData)node.hidden=true
  return
 }
 let obstacles=[]
 const cut=small&&sh>540?124:sh<541?59:89
 for(let id of ['brand','switcher','moments','boxTap','noticeTap','utilities','mini','rail','dock','card','stick','jumpBtn','npcToggle']){
  let u=el(id),r=u.getBoundingClientRect()
  if(!r.width||!r.height||getComputedStyle(u).visibility==='hidden')continue
  obstacles.push([r.left-5,r.top-6,r.right+5,r.bottom+7])
 }
 let count=0,boxes=[],byPriority=pinData
 if(info)byPriority=[...pinData].sort((a,b)=>(b.p===info)-(a.p===info))
 for(let {p,node,glyph,anchor} of byPriority){
   let active=p===info,entry=p.rank===4
   if(!active){
    let d=walkMode?Math.hypot(p.x-foot.x,p.z-foot.z):dist
    // 从东门外看校庆拱门时，金球雕塑的指示牌会盖住横幅。
    if(celebration&&c.id==='old'&&walkMode&&foot.x>188&&p.id==='sculpt'){node.hidden=true;continue}
    if(count>=cap||(walkMode?(d<6||d>(entry?24:95)||current===p):(entry?dist>124:p.rank>=(dist>535?2:dist>315?3:4)))){
     node.hidden=true;continue
    }
   }
   let [x,y,behind]=viewer.project(anchor)
   let bw=p.name.length*(small?12:13.45)+(small?24:28)+(glyph&&!small?22:0),bh=small?26:29
   const top=y-18-bh-4,bottom=y+3
   if(behind||top<Math.min(cut,sh*.135)||bottom>sh-8||x<7||x>sw-7){node.hidden=true;continue}
   // 窄屏双指放大时地名容易擦到工具条。只移动字牌，指引线仍落在建筑上。
   const span=bw*.5+5,side=small&&!walkMode?Math.round(bw*.29):0
   const occupied=b=>b[0]<right&&b[2]>left&&b[1]<bottom&&b[3]>top
   let shift=0,left,right,clear=false
   for(const offset of side?[0,-side,side]:[0]){
    left=x+offset-span;right=x+offset+span
    if(left>=7&&right<=sw-7&&!boxes.some(occupied)&&!obstacles.some(occupied)){
     shift=offset;clear=true;break
    }
   }
   if(!clear){node.hidden=true;continue}
   if(walkMode&&(!visibleLine(p,anchor)||entry&&current?.rank===4)){node.hidden=true;continue}
   boxes.push([left,top,right,bottom]);count++;node.hidden=false
   const tail=-shift+'px'
   if(node.style.getPropertyValue('--tail')!==tail)node.style.setProperty('--tail',tail)
   node.classList.toggle('selected',active)
   node.style.transform='translate3d('+Math.round(x+shift)+'px,'+Math.round(y-18)+'px,0) translate(-50%,-100%)'
 }
}
function visibleLine(p,target){
 let dx=p.x-foot.x,dz=p.z-foot.z,n=Math.ceil(Math.hypot(dx,dz)/1.15)
 for(let i=1;i<n*.76;i++){
  let x=foot.x+dx*i/n,z=foot.z+dz*i/n
  if(w.solid(x,z,.08,mix(foot.y,target[1],i/n)))return false
 }
 return true
}
function nearestPlace(){
 let d=Infinity,best=null
 let u=walk()?foot:air
 for(let p of c.points){
  let m=Math.min(Math.hypot(p.vx-u.x,p.vz-u.z),Math.hypot(p.x-u.x,p.z-u.z)+3)
  if(m<d){d=m;best=p}
 }
 return best
}
const campusMap=browseMap(()=>plan,mapState,mapTap)
function mapState(){
 let u=walk()?foot:air,route=guide?.route,path=route?[[u.x,u.z],...route.slice(guide.cursor)]:[]
 return {x:u.seat?.x??u.x,z:u.seat?.z??u.z,yaw:u.yaw,walk:walk(),active:el('atlas').open?chosen?.id:(guide?.p?.id||info?.id||current?.id),path}
}
function walkPlaceName(){
 if(current)return current.name
 // 取景点可能比实际拍摄的地标更靠近另一栋楼。
 const shot=foot.shot
 if(shot&&Math.hypot(foot.x-shot.x,foot.z-shot.z)<2)return shot.name
 return nearestPlace().name
}
function readyForStory(){
 if(airborne())return false
 return !!viewer&&walk()&&shown&&!viewer.pass?.visible&&!guide&&!info&&!modal()&&landing(w,foot)
}
function playStory(){
 if(!loaded||busy||!readyForStory())return
 resetInput();releaseMouse()
 el('nightPrompt').hidden=true
 activeStory=newYear(viewer,w)
}
function climbAvailable(){
 if(airborne())return false
 return walk()&&foot&&!guide&&!info&&!modal()&&!viewer?.pass?.visible&&
    (atStairFoot(w,foot.x,foot.z)||fortSurface(w,foot.x,foot.z)!=null)
}
function climb(){
 if(!climbAvailable())return
 resetInput();releaseMouse()
 routeTo(atSummit(w,foot)?stairBase:summit)
}
function startCarry(index){
 if(viewer.pass?.visible)liftCard()
 resetInput();releaseMouse()
 guide=null;info=null;focusMotion=null;current=null
 el('toast').classList.remove('active')
 activeStory=afterClass(viewer,index,(student||userState?.student)?.look,still()||lowMotion,leaveStory,camera())
}
function onSummit(){
 if(airborne())return false
 if(!walk()||!fortVisit.arrive(w,foot))return false
 if(viewer.pass?.visible)liftCard()
 resetInput();releaseMouse()
 guide=null;info=null;focusMotion=null;current=null
 el('toast').classList.remove('active')
 activeStory=fortEncounter(viewer,foot,steady()||lowMotion)
 return true
}
function leaveStory(){
 if(!activeStory)return
 const back=activeStory.backToGate
 activeStory.close();activeStory=null
 if(back){
  shown=true;phase=0
  jump(points.get('east'),false)
  viewer.frame(camera(),performance.now()/1000)
  if(!lowMotion&&!steady())el('fade').animate([{background:'#000',opacity:1},{background:'#000',opacity:0}],{duration:350})
 }
 resetInput();lastTick=performance.now()
 canvas.focus({preventScroll:true});refresh();markDirty()
}
function nearbyNotice(range=11){
 if(!viewer||!walk()||!foot||airborne()||guide||info||modal()||viewer.pass?.visible||!shown||meeting?.framing()||throwing())return
 const b=stands[c.id]
 if(b&&Math.hypot(foot.x-b.x,foot.z-b.z)<=range&&Math.abs(foot.level-b.y)<.65&&visibleLine(b,[b.x,b.y+1,b.z]))return b
}
// 用视线与牌面的交点判断点击。即使斜着看，也不会把旁边的空地算进来。
function noticeTarget(x,y){
 const b=nearbyNotice()
 if(!b)return false
 viewer.ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},viewer.cam)
 const {origin:o,direction:d}=viewer.ray.ray
 const s=Math.sin(b.a),c=Math.cos(b.a),nx=o.x-b.x,nz=o.z-b.z
 const dot=d.x*s+d.z*c
 if(Math.abs(dot)<.001)return false
 const t=-(nx*s+nz*c)/dot,h=o.y+t*d.y-b.y
 return t>0&&h>.15&&h<1.73&&Math.abs((nx+t*d.x)*c-(nz+t*d.z)*s)<1.33
}
function noticeKey(){
 if(noticeTarget(innerWidth/2,innerHeight/2))return true
 const n=nearbyNotice(5),m=nearbyBox()
 return n&&(!m||Math.hypot(n.x-foot.x,n.z-foot.z)<Math.hypot(m.x-foot.x,m.z-foot.z))
}
function nearbyBox(range=5){
 if(airborne())return
 if(!viewer||!walk()||!foot||guide||info||modal()||viewer.pass?.visible||!shown)return
 return mailboxes.find(b=>b.site===c.id&&Math.hypot(foot.x-b.x,foot.z-b.z)<=range&&
  Math.abs(foot.level-b.y)<.65&&visibleLine(b,[b.x,1.3+b.y,b.z]))
}
function mailboxTarget(x,y){
 const b=nearbyBox(8)
 if(!b)return null
 const [cx,cy,behind]=viewer.project([b.x,b.y+.94,b.z])
 const bottom=viewer.project([b.x,b.y,b.z])
 const h=Math.abs(cy-bottom[1])
 if(!behind&&Math.abs(cx-x)<Math.max(21,h*.51)&&y>cy-.91*h&&y<cy+1.08*h)return b
}
function mailHUD(){
 placeHint(el('boxTap'),nearbyBox(10),1.63)
 placeHint(el('noticeTap'),nearbyNotice(),1.7)
}
function placeHint(tag,b,dy){
 if(!b){tag.hidden=true;return}
 const [x,y,off]=viewer.project([b.x,b.y+dy,b.z])
 const minY=isTouch()&&innerWidth>innerHeight?Math.min(130,innerHeight*.3):Math.min(176,innerHeight*.38)
 if(off||x<64||x>innerWidth-64||y<minY||y>innerHeight-88){tag.hidden=true;return}
 if(tag.hidden)tag.hidden=false
 let bottom=Math.round(y-17)
 if(isTouch()){
  // 窄屏上工具栏在跳跃键上方，信箱提示随镜头避开这两排触控区。
  const half=tag.offsetWidth/2,h=tag.offsetHeight
  for(const id of ['dock','stick','jumpBtn','rail']){
   const r=el(id).getBoundingClientRect()
   if(r.width&&r.height&&x+half>r.left-4&&x-half<r.right+4&&bottom>r.top-5&&bottom-h<r.bottom+5)
    bottom=Math.floor(r.top-5)
  }
 }
 tag.style.transform='translate3d('+Math.round(x)+'px,'+bottom+'px,0) translate(-50%,-100%)'
}
function openMail(print,action){
 if(!loaded||busy||waiting||modal()||!shown)return
 if(viewer?.pass?.visible)liftCard()
 correspondence(print,action)
}
function drawHUD(){
 pen?.hud()
 coverUI?.sync()
 if(throwing())return
 el('perspective').hidden=!walk()||airborne()||!!foot.seat||!!viewer?.inStory
 mailHUD()
 el('nightPrompt').hidden=!readyForStory()
 if(!shown||viewer?.pass?.visible||!loaded&&!points)return
 el('needle').style.transform='rotate('+(c.angle+(walk()?foot.yaw:air.yaw))+'rad)'
 let loc=syncLevel()
 wallHUD()
 if(wallOverview())ramparts.paint(viewer,air.shot)
 else drawPins()
 if(repaintMap){
  if(!el('mini').classList.contains('folded')&&el('mini').offsetWidth>0)plan.draw(el('smallMap'),mapState(),false,walk()?{}:null)
  if(el('pkMap')?.offsetWidth)plan.draw(el('pkMap'),mapState(),false,{})
  if(el('atlas').open)campusMap.draw()
  let name=loc|| (walk()?walkPlaceName():air.title|| (air.d<185?nearestPlace().name+'附近':'全校鸟瞰'))
  if(el('miniName').textContent!==name)set('miniName',name)
  repaintMap=false
 }
 if(guide)travelLive()
}
function showCard(p){
 if(!p||guide||!viewer)return
 info=p;refresh()
}
function communityLink(tab,spot,room=''){
 const u=new URL('https://dayucampus.github.io/dayu-campus/join.html')
 u.searchParams.set('site',c.id)
 if(room)u.searchParams.set('room',room)
 else if(spot)u.searchParams.set('spot',spot)
 u.hash=tab
 return u.href
}
function letterPlace(){
 const a=currentLevel()
 const room=a?.r?codeOf(a.b,a.f,a.r):''
 const s=walk()&&foot.shot
 const view=s&&Math.hypot(foot.x-s.x,foot.z-s.z)<2?s.id:!walk()?air.shot:null
 const where=info?.id||guide?.p?.id||(view?'view-'+view:points.has(current?.id)?current.id:
  current?.id?.startsWith('walk-')?current.id:walk()||air.d<185?nearestPlace().id:'')
 return {site:c.id,spot:room?'':where,room}
}
function updateCommunity(){
 if(!viewer||!c)return
 const {spot:where,room}=letterPlace()
 el('postNote').href='https://dayucampus.github.io/dayu-campus/join.html#board'
 el('addSpot').href=communityLink('add',where,room)
}
function cardContent(){
 let p=info
 el('enterBlock').hidden=!buildingFor(p)
 set('cardType',c.name+'　/　'+(p.rank===4?'示意室内':c.short))
 set('cardName',p.name);set('cardText',p.desc)
 el('cardJoin').href=communityLink('add',p.id)
 el('second').innerHTML=walk()?icon('walk')+'步行前往':icon('focus')+(p.id==='fort'?'看墙线':'俯瞰')
}
function closeCard(){
 if(!info)return
 info=null;refresh()
}
function jump(p,flash=true){
 pocket?.forget()
 if(!viewer)return
 coverUI?.exit()
 paperUI?.exit(false)
 if(wrongSide(w,p.vx,p.vz,p.fy)){wrongWashNotice(p.fy);return}
 el('toast').classList.remove('active')
 if(flash)transition()
 focusMotion=null;guide=null;info=null;current=p;mode='walk'
 foot=pose(p)
 if(p===points.get('east')&&c.id==='old'&&innerWidth/innerHeight<.83){
  foot.yaw+=.426;foot.pitch=.012
 }
 // 显示楼层和落脚点一同切换，首帧较慢时也不残留上次的房号。
 resetInput();syncLevel();refresh();remember()
}
function land(pos){
 if(pos&&wrongSide(w,pos[0],pos[1])){wrongWashNotice();return}
 let safe=pos&&w.safe(...pos,6,.4)
 if(!safe){toast('请在校园内的空地上落脚');return}
 let yaw=air.yaw
 transition();guide=null;info=null;current=null;mode='walk';focusMotion=null
 const level=floorY(w,...safe)
 foot={x:safe[0],z:safe[1],level,yaw,pitch:0,y:level+eye,fov:68,ground:true}
 resetInput();refresh();remember()
}
function animateAir(target){
 if(!target.shot)delete air.shot
 focusMotion=steady()?null:{a:{...air},b:target,t:0,duration:.63}
 if(steady())air=target
 markDirty()
}
function overhead(p=null){
 pocket?.forget()
 if(!viewer)return
 coverUI?.exit()
 paperUI?.exit(false)
 if(c.id==='old'&&p?.id==='fort'){positionShot('wallview');return}
 let fromFoot=walk()
 if(fromFoot)transition()
 mode='air';guide=null;info=null;focusMotion=null;current=null
 let target=defaultAir()
 if(p){
  let d=p.id==='track'||p.id==='sports'?271:p.id==='res'?253:p.rank===4?111:159
  target={x:p.x,z:p.z,yaw:p.id==='east'?1.35:p.id==='library'?-2.83:.22,pitch:.8,d:d*(narrow()?1.22:1)}
 }
 if(fromFoot)air=target;else animateAir(target)
 resetInput();refresh();remember()
}
function toggle(){
 if(!viewer)return
 if(walk())overhead()
 else if(wallOverview()&&!info)positionShot('brickhouse')
 else jump(info||c.points[0])
}
function overviewReset(){
 if(!viewer)return
 if(walk())jump(c.points[0]);else overhead()
}
function syncTime(){
 clock.setPreset((viewer.time+1)%3)
}
function zoom(factor){
 if(throwing())return
 if(walk())foot.fov=clamp(foot.fov*factor,36,84)
 else{focusMotion=null;air.d=clamp(air.d*factor,56,970)}
 markDirty()
}
function orient(){
 if(walk()){lastRotate=performance.now();foot.yaw=-c.angle}
 else animateAir({...air,yaw:-c.angle})
 markDirty()
}
function pan(x,y,scale=manualSpeed()){
 let k=air.d*.85*scale/innerHeight,ca=Math.cos(air.yaw),sa=Math.sin(air.yaw)
 let a=x*k,b=y*k/Math.max(.33,Math.sin(air.pitch))
 air.title=null;air.x-=ca*a+sa*b;air.z-=ca*b-sa*a
 let [l,t,r,d]=w.bounds
 air.x=clamp(air.x,l,r);air.z=clamp(air.z,t,d)
 focusMotion=null;markDirty()
}
let turnStamp=-1,turnX=0,turnY=0,stepped=false
function rotate(dx,dy){
 let u=walk()?foot:air
 if(viewer?.football?.charging&&walk()){
  const k=(locked()?.0023:clamp(2.45/Math.min(innerWidth,innerHeight),.0028,.006))*speedFactor()
  foot.yaw-=dx*k*.64
  viewer.football.tilt(-dy*k*.79)
  lastRotate=performance.now();markDirty();return
 }
 if(throwing()){
  if(throwing().phase!=='ready')return
  dx*=.46;dy*=.46
 }else if(still())return
 let k=(locked()?.00325:clamp(3.24/Math.min(innerWidth,innerHeight),.0028,.007))*speedFactor()
 if(walk()){
  const now=performance.now()
  if(steady()){
   // 限制久未渲染时积压的输入，同一帧内不回放多余的转角。
   if(turnStamp!==lastRender){turnStamp=lastRender;turnX=turnY=0}
   const quota=clamp((now-lastRender)*.0033,.072,.148)
   const a=clamp(turnX+dx*k*.875,-quota,quota),b=clamp(turnY+dy*k*.577,-quota*.75,quota*.75)
   u.yaw-=a-turnX;u.pitch=clamp(u.pitch-(b-turnY),-76*D,76*D)
   turnX=a;turnY=b
  }else{u.yaw-=dx*k*.875;u.pitch=clamp(u.pitch-dy*k*.72,-76*D,76*D)}
  lastRotate=now
 }else{
  focusMotion=null;u.yaw-=dx*k;u.pitch=clamp(u.pitch+dy*k*.73,Math.max(16*D,Math.asin(28/air.d)),87.5*D)
 }
 markDirty()
}

function startWalk(key,station='1'){
 pocket?.forget()
 if(!viewer||c.id!=='old'||!Object.prototype.hasOwnProperty.call(campusWalks,key))return
 tags=false
 const list=campusWalks[key]
 const i=Number(station)-1
 makeTour(Number.isInteger(i)&&i>=0&&i<list.length?i:0,list)
}
const tourPoint=(list,i)=>typeof list[i]==='string'?points.get(list[i]):list[i]
function makeTour(index=0,list=c.tour){
 if(!viewer)return
 let p=tourPoint(list,index)
 jump(p)
 guide={tour:true,list,i:index,p,route:null,wait:5.9,age:0,paused:still(),cursor:1}
 lastRotate=0;refresh()
}
function nextLeg(){
 const list=guide.list
 if(guide.i===list.length-1){
  let p=guide.p;endTrip()
  current=p;toast('已到达最后一站，可以自由漫游')
  return
 }
 let index=guide.i+1,p=tourPoint(list,index)
 const from=[foot.x,foot.z]
 let route=list===c.tour?guidePath(w,from,p):trailPath(from,p)
 if(!route){makeTour(index,list);return}
 enterPath(route,p,index,list)
}
function enterPath(route,p,index=-1,list=c.tour){
 if(foot?.seat)foot.seat=null
 if(foot){foot.jump=null;foot.crouch=0}
 let length=0,dist=[0]
 for(let i=1;i<route.length;i++){length+=len(route[i-1],route[i]);dist.push(length)}
 guide={tour:index>=0,list,i:index,p,route,cursor:1,paused:false,dist,len:length,traveled:0,age:0}
 lastRotate=0;info=null;current=null
 resetInput();refresh()
}
function routeTo(target,p=null){
 pocket?.forget()
 if(!viewer)return
 if(airborne()){finishFlight();refresh()}
 let from=walk()?[foot.x,foot.z,foot.level]:[c.points[0].vx,c.points[0].vz]
 const goal=p?[p.vx,p.vz,p.fy]:target
 if(goal&&wrongSide(w,goal[0],goal[1],goal[2])){wrongWashNotice(goal[2]);return}
 let dest=p?(p.fy==null?[p.vx,p.vz]:[p.vx,p.vz,p.fy]):target?.length===3?target:w.safe(...target,3.8,.38)
 if(!dest){toast('请在校园内选择能到达的地面');return}
 if(still()&&p){jump(p,false);return}
 if(len(from,dest)<.52&&Math.abs((from[2]??floorY(w,...from))-(dest[2]??floorY(w,...dest)))<.32){
  if(p)jump(p)
  else toast('已在这里')
  return
 }
 let route=route3(w,from,dest)
 if(!route){toast('这里没有可通行的路线，请换个落点');return}
 if(!walk())jump(c.points[0])
 if(still()){
  const [x,z,h]=route.at(-1),level=h??floorY(w,x,z)
  foot={...foot,x,z,level,y:level+eye,jump:null,crouch:0,seat:null,bob:0};current=null;guide=null;info=null;resetInput();refresh()
  return
 }
 enterPath(route,p)
}
function endTrip(){
 if(!guide)return
 guide=null;refresh()
}
function pause(){
 if(!guide||still())return
 guide.paused=!guide.paused
 transport();markDirty()
}
function transport(){
 let g=guide
 if(!g)return
 let tour=g.tour,p=g.p
 el('pause').hidden=el('speed').hidden=still()
 set('travelNo',tour?String(g.i+1).padStart(2,'0')+' / '+g.list.length:'步行')
 set('travelName',(g.route&&p?'前往':'')+(p?.name||'选定位置'))
 el('travelText').hidden=!!g.route||!p
 set('travelText',p?.desc||'')
 for(let key of ['prev','next'])el(key).hidden=!tour
 el('prev').disabled=g.i===0
 el('next').disabled=tour&&g.i===g.list.length-1&&!g.route
 el('pause').innerHTML=icon(g.paused?'play':'pause')
 el('pause').setAttribute('aria-label',g.paused?'继续':'暂停')
 set('speed',speed+'×');travelLive()
}
function travelLive(){
 let g=guide
 if(!g)return
 let fraction=g.route?g.traveled/Math.max(.01,g.len):1
 if(g.tour)fraction=(g.i+fraction)/g.list.length
 let msg=still()?'定点看景':g.paused?'已暂停':g.route?'约 '+Math.ceil(Math.max(0,g.len-g.traveled))+' 米':g.i===g.list.length-1?'终点':'停留中'
 if(el('travelDist').textContent!==msg)set('travelDist',msg)
 el('travelTrack').firstElementChild.style.width=clamp(fraction*100,0,100)+'%'
}
function lookAt(yaw,pitch,k,dt){
 const max=steady()?dt*1.07:PI
 foot.yaw+=clamp(delta(foot.yaw,yaw)*k,-max,max)
 foot.pitch+=clamp((pitch-foot.pitch)*k,-max*.52,max*.52)
}
function tickTrip(dt,now){
 let g=guide
 if(!g||g.paused||still())return
 const canLook=lastRotate===0||now-lastRotate>(g.route?650:1300)
 if(g.arriving){
  const dest=pose(g.p)
  if(canLook)lookAt(dest.yaw,dest.pitch,1-Math.exp(-dt*4.2),dt)
  if(!canLook||Math.abs(delta(foot.yaw,dest.yaw))+.5*Math.abs(foot.pitch-dest.pitch)<.019){
   endTrip();toast('已到达'+g.p.name,1650)
  }
  markDirty();return
 }
 if(!g.route){
  g.wait-=dt*(speed>=2?1.33:1);g.age+=dt
  if(canLook){
   let aim=pose(g.p)
   lookAt(aim.yaw+(steady()?0:.067*Math.sin(.84*g.age)),aim.pitch,1-Math.exp(-dt*3.1),dt)
  }
  if(g.wait<=0)nextLeg()
  markDirty();return
 }
 let {route:r}=g,a=[foot.x,foot.z]
 const i=g.cursor,q=r[i],prev=r[i-1],near=g.dist[i]-g.traveled
 const inner=wingAt(w,...a,.36)||inPassage(w,...a,foot.level)||fortSurface(w,...a)!=null
 const heading=(b,e)=>Math.atan2(b[0]-e[0],b[1]-e[1])
 const facing=heading(prev,q)
 const slope=(b,e)=>Math.atan2((e[2]??floorY(w,...e))-(b[2]??floorY(w,...b)),Math.max(.03,len(b,e)))
 const incline=slope(prev,q)
 const pace=steady()?(g.tour?(inner?1.21:2.68):inner?Math.abs(incline)>.19?1.58:2.23:3.65):
  inner?(Math.abs(incline)>.19?1.67:2.31):g.tour?5.68:4.12
 const velocity=pace*speed
 let k=clamp(.24+(g.len-g.traveled)*.28,.3,1)
 if(canLook&&near>.0001){
  // 仅稍稍望向下一段。发夹弯在平台上转完再迈步，避免镜头横着穿过楼梯。
  const next=r[i+1]
  const bend=next?delta(facing,heading(q,next)):0
  const anticipate=next?smooth(1-near/clamp(velocity*.29,.4,inner?.95:2.4)):0
  const target=facing+clamp(bend*.45,-.123,.123)*anticipate
  const rise=next?mix(incline,slope(q,next),anticipate*.45):incline
  const pitch=clamp((inner?-.074:.012)+rise*(steady()?.24:.69),-.45,.32)
  const maxTurn=dt*(steady()?1.07:4.9)
  foot.yaw+=clamp(delta(foot.yaw,target)*(1-Math.exp(-dt*12)),-maxTurn,maxTurn)
  foot.pitch+=clamp((pitch-foot.pitch)*(1-Math.exp(-dt*8)),-maxTurn*.58,maxTurn*.58)
  const mismatch=Math.abs(delta(foot.yaw,facing))
  k*=1-.48*anticipate*smooth(Math.abs(bend)/1.3)
  k*=1-smooth((mismatch-.065)/.11)
 }
 // 一次积分最多走到当前折点，下一次先按新方向校准。终点观景朝向只在站定后接管。
 g.traveled=Math.min(g.dist[i],g.traveled+dt*velocity*k)
 while(g.cursor<r.length&&g.dist[g.cursor]<=g.traveled)g.cursor++
 if(g.cursor>=r.length){
  foot.x=r.at(-1)[0];foot.z=r.at(-1)[1]
  foot.level=r.at(-1)[2]??floorY(w,foot.x,foot.z)
  foot.y=foot.level+eye
  current=g.p
  if(g.tour){
   g.route=null;g.wait=5.7;g.age=0;transport()
  }else{
   if(g.p&&canLook){
    const dest=pose(g.p)
    if(Math.abs(delta(foot.yaw,dest.yaw))+Math.abs(foot.pitch-dest.pitch)>.03){
     g.arriving=true;g.traveled=g.len;markDirty();return
    }
   }
   endTrip();toast('已到达'+(g.p?.name||'选定位置'),1650)
  }
 }else{
  let b=r[g.cursor-1],e=r[g.cursor]
  let amount=(g.traveled-g.dist[g.cursor-1])/Math.max(.0001,g.dist[g.cursor]-g.dist[g.cursor-1])
  foot.x=mix(b[0],e[0],amount);foot.z=mix(b[1],e[1],amount)
  let corridor=b[2]!=null&&e[2]!=null&&inPassage(w,foot.x,foot.z,mix(b[2],e[2],amount))
  foot.level=fortSurface(w,foot.x,foot.z)??((corridor||wingAt(w,foot.x,foot.z,.2))&&b[2]!=null&&e[2]!=null?mix(b[2],e[2],amount):floorY(w,foot.x,foot.z))
  foot.y=mix(foot.y,foot.level+eye,1-Math.exp(-dt*22))
 }
 markDirty()
}
let lastWashNotice=-2000
function wrongWashNotice(y=0){
 const now=performance.now()
 if(now-lastWashNotice<1800)return
 lastWashNotice=now
 toast(w.washStyle===0&&y<w.washWing.y(1)-.05?'一楼都是女厕，男厕在二楼及以上':'请从旁边的'+washNames[w.washStyle]+'入口进入',1980)
}
function moveBy(u,v){
 if(foot.seat){foot.seat=null;foot.pitch=-.041;refresh()}
 let count=Math.max(1,Math.ceil(Math.hypot(u,v)/.09)),dx=u/count,dz=v/count
 const attempt=(x,z)=>{
  const j=foot.jump
  const landing=j?{feet:foot.level+j.height,top:-Infinity}:null
  let h=stepY(w,x,z,foot.level,BODY,landing)
  if(h==null){
   if(wrongSide(w,x,z,foot.level)&&foot.z>=w.washWing.front-.05&&foot.z<w.washWing.front+.4)wrongWashNotice(foot.level)
   return false
  }
  if(j){
   j.base=Math.max(0,landing.top-h)
   j.height=Math.max(j.base,landing.feet-h)
   if(j.height>j.base)j.flying=true
   else if(!j.base&&!j.flying)foot.jump=null
  }
  foot.x=x;foot.z=z;foot.level=h;return true
 }
 for(let i=0;i<count;i++){
  let x=foot.x+dx,z=foot.z+dz
  if(!attempt(x,z)&&!(dx&&attempt(x,foot.z))&&dz)attempt(foot.x,z)
 }
}
function takeStep(x,z,turn=0){
 if(guide)endTrip()
 if(info)closeCard()
 const u=walk()?foot:air
 if(turn){u.yaw+=turn*PI/6;lastRotate=performance.now()}
 else if(walk()){
  const a=Math.cos(u.yaw),b=Math.sin(u.yaw),k=.96/Math.max(.1,Math.hypot(x,z))
  moveBy((x*a+z*b)*k,(z*a-x*b)*k);foot.y=foot.level+eye;current=null
 }else pan(-x*innerHeight*.06,-z*innerHeight*.06)
 markDirty()
}
function tickManual(dt,now){
 if(still()&&!airborne()){if(walk())tickJump(dt);return}
 // 分别记录物理键。同向只计一次，松开其中一键时另一键仍然有效。
 const has=code=>keys.has(code)||keys.has(arrows[code])?1:0
 let x=has('ArrowRight')-has('ArrowLeft')+joy.x
 let z=has('ArrowDown')-has('ArrowUp')+joy.z
 let rotate=has('KeyZ')-has('KeyX')
 let moving=Math.hypot(x,z)
 const fast=sprinting()
 if(airborne()){flyStep(dt,x,z,rotate,fast);return}
 if(walk()){
  tickJump(dt)
  if(rotate){
   foot.yaw+=rotate*dt*(steady()?.86:1.61)
   lastRotate=now;markDirty()
  }
  if(moving>.07){
   if(guide)endTrip()
   if(info)closeCard()
   const inside=wingAt(w,foot.x,foot.z)||fortSurface(w,foot.x,foot.z)!=null
   // 室内和城墙上保留小步幅。两种操作共用同一档疾跑，转向和导览单独计速。
   const pace=(inside?2.8:c.id==='new'?5.25:4.4)*(fast?2:1)
   let k=pace*dt*manualSpeed()/Math.max(1,moving)
   let ca=Math.cos(foot.yaw),sa=Math.sin(foot.yaw),prev=[foot.x,foot.z]
   moveBy((x*ca+z*sa)*k,(z*ca-x*sa)*k)
   let traveled=len(prev,[foot.x,foot.z])
   phase+=traveled*3.5
   foot.bob=!steady()&&traveled>.002?.029:0
   if(current&&Math.hypot(current.vx-foot.x,current.vz-foot.z)>5)current=null
   markDirty()
  }else if(foot.bob){foot.bob=0;markDirty()}
  let h=foot.level+eye
  if(!guide&&Math.abs(h-foot.y)>.0005){foot.y=mix(foot.y,h,1-Math.exp(-dt*20));markDirty()}
 }else {
  if(rotate){air.yaw+=rotate*dt*(steady()?.74:1.21);focusMotion=null;markDirty()}
  if(moving>.07)pan(-x*dt*innerHeight*(fast?.82:.35),-z*dt*innerHeight*(fast?.82:.35))
 }
}
function step(now){
 requestAnimationFrame(step)
 const elapsed=clamp((now-lastTick)/1000,0,.12)
 let dt=Math.min(elapsed,steady()?.056:.083);lastTick=now
 if(coverUI?.active()){
  if(!document.hidden)coverUI.frame(now)
  return
 }
 if(activeStory){
  if(!document.hidden&&!activeStory.frame(now))leaveStory()
  return
 }
 if(!loaded||!viewer||busy||document.hidden||modal())return
 remember(now)
 if(meeting?.actors.moving(now))dirty=true
 if(meeting?.framing()){
  if(meeting.step(dt,now)===false)return
  if(now-lastRender>(dirty?14:viewer.software?420:80)){
   try{
    viewer.frame(camera(),now/1000)
    meeting.painted()
   }catch(e){
    console.warn('取景器画面',e)
    meeting.cancelPhoto()
    toast('取景中断，已回到漫游。点拍照可以重试。',4000)
    return
   }
   dirty=false;lastRender=now
  }
  return
 }
 if(pen.frame(walk()?foot:view,now))dirty=true
 clock.tick(now,viewer.localLight)
 if(focusMotion){
  let {a,b,duration}=focusMotion
  focusMotion.t+=dt
  let s=smooth(focusMotion.t/duration)
  for(let name of ['x','z','pitch','d'])air[name]=mix(a[name],b[name],s)
  air.yaw=a.yaw+delta(a.yaw,b.yaw)*s
  air.fov=mix(a.fov||46,b.fov||46,s)
  air.pivot=mix(a.pivot??w.height(a.x,a.z),b.pivot??w.height(b.x,b.z),s)
  if(s>=1){focusMotion=null;air.fov=b.fov;air.pivot=b.pivot;air.title=b.title}
  markDirty()
 }
 // 低帧率下按短步补足实际经过的时间，避免一帧跨墙或一次大角度转身。
 const parts=Math.max(1,Math.ceil(elapsed/.04))
 for(let i=0;i<parts;i++){
  const owner=foot,x=foot?.x,z=foot?.z
  if(!throwing())tickManual(elapsed/parts,now)
  if(guide)tickTrip(elapsed/parts,now)
  if(owner&&owner===foot&&walk()&&(foot.x!==x||foot.z!==z))crunch(viewer.context.weather,foot,foot.x-x,foot.z-z,now)
  if(thirdPerson&&!airborne())advanceGait(elapsed/parts,owner,x,z)
  if(viewer.football?.step(elapsed/parts,footballPlayer(),lowMotion))dirty=true
  if(onSummit())return
 }
 // 隔间只认本人脚下和这扇门的关闭状态。拍照、飞行、切校不会借用手持界面。
 const door=walk()&&!airborne()&&!guide&&shown&&w.cubicles?stallAt(w,foot):null
 pocket?.atDoor(door?.closed?door:null)
 if(pocket?.liftHand(elapsed)||viewer.doorsMoving)dirty=true
 paperUI.step(elapsed,now)
 if(viewer.football)footballUI.sync(shown)
 if(dirty&&now-lastRender<13.8)return
 const inRoom=walk()&&wingAt(w,foot.x,foot.z)&&!viewer.software
 const precipitation=!lowMotion&&(viewer.winter.flakes?.visible||viewer.winter.rain?.visible)
 const transition=!!viewer.lightTransition
 const renderCard=viewer.pass?.animate(now/1000)
 // 固定镜头下，风杯和附近角色自行活动，无须重排地点标记和小地图。
 const npcs=!lowMotion&&!viewer.hideNPCs&&(viewer.friends?.active(view)||viewer.neighbors?.active(view)||viewer.cats?.active(view))
 const actors=renderCard||npcs||(!lowMotion&&viewer.station?.active(view))
 const idleFigure=view.follow?.show&&!view.follow.quiet&&!viewer.software
 if(!dirty&&!transition&&!actors&&!precipitation&&idleFigure&&now-lastRender<(viewer.lite?110:76))return
 if(!dirty&&!transition&&(actors||precipitation)&&now-lastRender<(viewer.pass?.fast(now/1000)?16:viewer.software?250:viewer.lightEffects?90:viewer.lite?63:45))return
 if(!dirty&&!transition&&!actors&&!precipitation&&!idleFigure){
  const drift=!lowMotion&&!viewer.lightEffects&&!viewer.software&&viewer.illumination.day>.07
  if(now-lastRender<(lowMotion?8000:viewer.software?2500:inRoom?65:walk()?130:350))return
  if(!drift&&(!walk()||Math.abs(foot.x)>155))return
 }
 const moving=dirty&&!!(keys.size||pointers.size||joy.x||joy.z||now-lastRotate<160||guide&&!guide.paused||focusMotion)
 duty.observe(now,moving,c.id,walk()?foot:null)
 if(viewer.quality.observe(now,moving)){
  viewer.applyQuality()
  syncEffects()
 }
 view=camera()
 viewer.frame(view,now/1000)
 if((dirty||renderCard||guide||focusMotion)&&(now-lastUI>27||(!guide&&!focusMotion&&!pointers.size))){
  drawHUD();lastUI=now;dirty=!!(thirdPerson&&walk()&&boom?.recovering)
 }
 lastRender=now
}
function buildList(){
 let list=el('list')
 list.replaceChildren()
 c.points.forEach((p,i)=>{
  let b=document.createElement('button')
  b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+p.name+(p.rank===4?'<small>示意</small>':'')
  b.dataset.key=p.id
  b.addEventListener('click',()=>selectList(p))
  list.append(b)
 })
 let none=document.createElement('p')
 none.id='none';none.textContent='未找到这个地点，请试试楼名或地点编号。'
 none.hidden=true;list.append(none)
}
function selectList(p,scroll=false,locate=true){
 if(!p)return
 if(locate)campusMap.locate(p)
 chosen=p
 el('enterMap').hidden=!viewer||!buildingFor(p)
 set('chosen',p.name);set('chosenText',p.desc)
 set('lookMap',p.id==='fort'?'看墙线':'俯瞰')
 for(let b of el('list').querySelectorAll('button')){
  let yes=b.dataset.key===p.id
  b.setAttribute('aria-pressed',String(yes))
  if(yes&&scroll)b.scrollIntoView({block:'nearest'})
 }
 el('routeMap').title=walk()?'从当前位置步行前往':'从校门步行前往'
 campusMap.draw()
}
function filterList(){
 let query=el('query').value.trim().toLowerCase(),first=null,count=0
 let alias={inkstone:'毛笔蘸水水书石板练字台写字台书法图书馆',exercise:'器械健身区红白砖肋木爬架梯子平梯单杠双杠双杆单杆乒乓球台',fort:'城墙沿河烽火台河坝灰砖老城墙古城墙遗址水城砖梯禁止攀登楼梯',dining:'饭堂餐厅老食堂小卖部小超市便利店仓库打饭窗口零食档口',canteen:'饭堂餐厅售饭窗口',sports:'运动场操场足球场跑道',track:'运动场操场足球场跑道',east:'东门校门入口',south:'南门校门',main:'校门正门入口大门',academy:'书院道源',res:'宿舍学生公寓寝室',li:'丽泽楼过道拱门',class:'光华楼教室',reading:'图书馆阅览室',room:'萤竹楼教室',office:'行政楼办公楼芷宾楼芷賓樓',court:'球场',tree:'樟树香樟',sculpt:'水池雕像金球'}
 for(let [i,b] of [...el('list').querySelectorAll('button')].entries()){
  let p=points.get(b.dataset.key)
  let ok=!query||[p.name,alias[p.id]||'',String(i+1).padStart(2,'0'),p.rank===4?'室内':''].some(t=>t.includes(query))
  b.hidden=!ok
  if(ok){if(!first)first=p;count++}
 }
 el('none').hidden=count>0
 el('picked').hidden=!count
 if(first&&query)selectList(first)
}
function buildingFor(p){
 if(!p||!w?.buildings)return null
 let id=p.block||({class:'guang',room:'westclass',study:'ying'})[p.id]||p.id
 return w.buildings.find(b=>b.id===id)
}
function currentLevel(){
 if(airborne())return null
 return walk()&&foot?inspectFloor(w,foot.x,foot.z,foot.level):null
}
function benchSeat(){
 if(!walk()||!foot||guide)return null
 if(foot.seat)return foot.seat.bench?foot.seat:null
 let closest=1.52,best=null
 for(const b of w.benches){
  const x=foot.x-b.x,z=foot.z-b.z
  if(Math.abs(x)>2.42||Math.abs(z)>2.42||Math.abs(b.base-foot.level)>.56)continue
  const u=x*b.c-z*b.s,t=x*b.s+z*b.c
  const offset=Math.max(-.747,Math.min(.747,u)),distance=Math.hypot(u-offset,t)
  if(distance>=closest)continue
  const sx=b.x+offset*b.c,sz=b.z-offset*b.s
  // 不隔着灌木或围墙坐下。座前留一小段空地，原来的站位留给起身使用。
  if(!w.walk(sx+.61*b.s,sz+.61*b.c,.175))continue
  closest=distance
  best={x:sx+.044*b.s,z:sz+.044*b.c,y:b.base+1.385,yaw:b.angle+Math.PI,
   bench:true,floor:b.base,direction:b.angle}
 }
 return best
}
function sit(){
 if(foot?.jump)return
 if(!walk()||guide||!viewer||busy)return
 const a=currentLevel(),bench=!a&&benchSeat(),stall=stallAt(w,foot,true)
 if(!foot.seat&&!stall&&!bench&&!a?.r?.unit){toast('靠近长椅或走进教室，按 E 坐下');return}
 transition();resetInput()
 if(foot.seat){
  foot.seat=null;foot.pitch=-.035
 }else if(stall){
  foot.seat=stallSeat(stall)
  foot.pitch=-.48;foot.yaw=foot.seat.direction+Math.PI;foot.bob=0
 }else if(bench){
  const {yaw,...position}=bench
  foot.seat=position;foot.pitch=-.028;foot.yaw=yaw;foot.bob=0
 }else{
  const {b,r,f}=a
  let desk=seatNear(b,r,foot.x,foot.z)
  foot.seat={x:desk[0],z:desk[1],y:b.y(f)+1.211,floor:b.y(f),direction:-r.axis*Math.PI/2}
  foot.yaw=Math.atan2(desk[0]-r.boardX,desk[1]-r.cz)
  foot.pitch=Math.atan2(.538,Math.hypot(desk[0]-r.boardX,desk[1]-r.cz));foot.bob=0
 }
 syncLevel();refresh()
}
function syncLevel(){
 if(airborne()){
  el('localFloor').hidden=true
  return '飞行 · 离地 '+Math.max(0,Math.round(foot.y-w.height(foot.x,foot.z)))+' 米'
 }
 let a=currentLevel(),link=walk()&&foot&&inPassage(w,foot.x,foot.z,foot.level)
 const bench=!a&&!link&&!!benchSeat()
 const ascent=!!climbAvailable()
 el('climb').hidden=!ascent
 if(ascent){
  const down=atSummit(w,foot),text=down?'沿阶下行':'沿阶上行'
  if(el('climb').textContent!==text){
   set('climb',text)
   el('climb').title=down?'点击或按 E 沿砖阶回到台下':'点击或按 E 沿砖阶走到台顶'
  }
 }
 el('localFloor').classList.toggle('ascent',ascent)
 el('localFloor').hidden=(!a&&!link&&!bench&&!ascent)||!!info
 el('localFloor').classList.toggle('bench',bench)
 el('sit').hidden=(!a?.r?.unit&&!bench&&!(a?.r?.kind==='W'&&stallAt(w,foot,true)))||!!guide
 let seated=!!foot?.seat
 if(el('sit').textContent!==(seated?'起身':'坐下')){
   set('sit',seated?'起身':'坐下');pressed('sit',seated)
 }
 if(bench)return ''
 if(link){
  let label=c.id==='new'?galleryName(link,foot.x,foot.z):'萤竹楼 — 梅国楼小天桥'
  set('locationText',label);el('upOne').disabled=true;el('downOne').disabled=true
  return label
 }
 if(!a)return ''
 let room=a.under&&a.b.lab?'梯下穿廊':a.s?'楼梯':a.r?.kind==='W'?washNames[washSide(w,foot.x,foot.z,foot.level)]||a.r.label:a.r?.unit?a.r.unit:a.r?.kind==='S'?'楼梯口':a.r?.label||(a.b.dining?diningPassage(a.b,a.f,foot.x,foot.z):a.b.interior?'内廊':'走廊')
 const level=f=>f===a.b.n?'屋面':floorLabel(f)
 let name=a.b.name+' · '+level(a.f)+(a.s?'至'+level(a.f+1):'')+(a.roof?'':' · '+room)
 if(el('locationText').textContent!==name)set('locationText',name)
 el('upOne').disabled=a.f>=lastLevel(a.b)
 el('downOne').disabled=a.f===0&&!a.s
 return name
}
function adjacentLevel(dir){
 let a=currentLevel()
 if(!a||!viewer)return
 let {b,f,s}=a,n=s?(dir>0?f+1:f):f+dir
 if(n<0||n>lastLevel(b))return
 if(n===b.n)return routeTo(null,roofPose(b))
 if(a.roof)s=b.roof.s
 s=s||b.stairs.filter(s=>(s.minFloor??0)<=Math.min(f,n)).sort((p,q)=>Math.abs(p.x-foot.x)-Math.abs(q.x-foot.x))[0]
 routeTo(null,hallPose(b,n,s.x,s.x>=b.x?-1:1))
}
async function travelTo(site,position){
 pocket?.forget()
 if(busy||waiting||!viewer)return
 releaseMouse()
 if(viewer.pass?.visible)liftCard()
 if(c.id!==site)await loadSite(site)
 if(c.id!==site||busy)return
 const p=position()
 if(p){tags=false;jump(p)}
}
function findCode(){
 let code=byCode(el('roomCode').value)
 if(!code){set('roomResult','没有这个编号，请对照房间图填写，如 A303 或 XA303。');return}
 el('levels').close()
 travelTo(code.building.site,()=>{
  const info=cellInfo(w,code)
  const label=info?.r.kind==='W'?info.b.modern?info.r.label+'入口':(!info.f?'一楼均为女厕':(washNames[w.washStyle]||'卫生间')+'入口'):code.b==='F'?'馆内':info?.b.lab?info.r.label+'内':info?info.r.kind==='O'?'办公室内':info.r.open?'教室内':'门口':'附近地标'
  const name=companions?.usage(code.id)
  toast([code.id,code.building.name,name,label].filter(Boolean).join(' · '),3000)
  return arrive(w,code)
 })
}
function openLevels(b=null){
 releaseMouse()
 if(!viewer||busy||!w?.buildings||el('levels').open)return
 resetInput()
 let a=currentLevel()
 let link=walk()&&foot&&inPassage(w,foot.x,foot.z,foot.level)
 let near=link?w.buildings.slice().sort((a,b)=>Math.hypot(foot.x-a.x,foot.z-a.hall)-Math.hypot(foot.x-b.x,foot.z-b.hall))[0]:null
 bPick=b||near||a?.b||buildingFor(info)||buildingFor(current)||w.buildings[0]
 fPick=a?.b===bPick?Math.round(a.top??a.f):near===bPick?Math.round((foot.level-bPick.y(0))/bPick.H):2
 rPick=a?.b===bPick&&a?.r?.open?a.r:null
 el('examBox').hidden=c.id!=='old'
 el('exam').value='';el('roomCode').value='';set('roomResult','')
 set('examNote','')
 set('levelsTitle',c.name+'　/　楼层导览')
 el('walkHere').hidden=!walk()
 buildLevel()
 el('levels').showModal()
}
function findExam(){
 let a=roomByExam(+el('exam').value)
 if(!a){set('examNote','请输入 1 至 74');return}
 set('examNote','')
 bPick=a.b;fPick=a.f;rPick=a.r
 buildLevel()
}
function selectCell(r){
 rPick=r
 for(let e of el('floorPlan').querySelectorAll('button'))pressed(e.id,e._room===r)
 let goal=targetCell(),part=r?.kind==='S'?r.label+'口':r?.unit?r.unit+' '+r.label:r?.label||'走廊'
 const roof=fPick===bPick.n
 const key=roof||r?.gallery?'':codeOf(bPick,fPick,r),use=companions?.usage(key)
 set('pickedLevel',bPick.name+'　'+(roof?'屋面':floorLabel(fPick))+'　'+(key?key+' ':'')+(use||(r?.unit?r.label:part)))
 set('pickedExam',r?.exam?'考场 '+r.exam:'')
 set('walkNowLabel',fPick?'从楼下走起':'从楼前走起')
}
function targetCell(){
 let b=bPick,r=rPick
 if(fPick===b.n)return roofPose(b)
 if(r?.gallery)return r.gallery
 if(r?.kind==='W')return washApproach(w,b,fPick,r)
 if(!r||r.kind==='S'){
  let x=r?.x??b.x
  let q=hallPose(b,fPick,x,x>b.x?-1:1)
  if(r){
   q.name=b.name+' · '+floorLabel(fPick)+r.label+'口'
   if(b.tower){
    const path=stairFlight(b,r,Math.min(fPick,b.n-2))
    const down=fPick===b.n-1
    ;[q.vx,q.vz]=path[down?8:1]
    ;[q.tx,q.tz]=path[down?6:3]
    q.pitch=down?-.32:.24
   }else if(b.dining&&r===b.stairs[1]){
    q.vx=q.tx=r.x+(fPick===b.n-1?-1:1)*r.dir*r.w/4
   }else if(r.entry&&fPick===0){
    q.vx=r.entry.approach;q.tx=r.entry.knee;q.vz=q.tz=b.lobby.aisle;q.pitch=.12
   }else{
    const down=fPick===b.n-1&&!r.roofExit
    q.tx=r.x+r.dir*(down?-1.06:1.06);q.tz=b.B;q.vx=q.tx;q.pitch=down?-.32:.12
   }
  }
  return q
 }
 return roomPose(b,fPick,r)
}
function buildLevel(){
 const b=bPick,f=fPick,l=b.levels[f],old=!b.modern
 let list=el('wings'),floors=el('floorList'),plan=el('floorPlan')
 list.replaceChildren();floors.replaceChildren();plan.replaceChildren()
 for(let p of w.buildings){
  let e=document.createElement('button');e.textContent=p.name
  e.dataset.block=p.id;e.setAttribute('aria-pressed',p===b)
  e.onclick=()=>{bPick=p;fPick=Math.min(p.n-1,fPick);rPick=null;buildLevel()}
  list.append(e)
 }
 for(let k=0;k<=lastLevel(b);k++){
  let e=document.createElement('button');e.textContent=k===b.n?'屋面':floorLabel(k)
  e.dataset.level=k+1;e.setAttribute('aria-pressed',k===f)
  e.onclick=()=>{fPick=k;rPick=null;buildLevel()}
  floors.append(e)
 }
 let row=document.createElement('div');row.className='floorRow'
 if(f===b.n&&b.roof){
  const stop={label:'东梯侧门'},button=document.createElement('button')
  button.id='roofDoor';button.className='unit';button._room=stop
  const surface=document.createElement('span');surface.className='unit';surface.style.flexGrow='3';surface.textContent='屋面'
  row.append(surface)
  button.innerHTML=icon('stairs')+'<b>东梯侧门</b>'
  button.onclick=()=>selectCell(stop)
  row.append(button);plan.append(row)
  set('levelNote','从六层东梯再上一段，转过平台，从靠梅国楼的小门走到屋面。')
  selectCell(stop)
  return
 }
 let reading=l.rooms[0]?.kind==='R',main=reading?l.rooms[Math.floor(l.rooms.length/2)]:l.rooms[Math.floor((l.rooms.length-1)/2)]
 if(!rPick)rPick=b.lab?b.stairs[0]:b.dining?l.rooms[0]||b.stairs[0]:b.interior&&f===0?l.rooms.find(r=>r.slot===3):main
 if(rPick?.kind==='R')rPick=main
 for(let [i,r] of l.cells.entries()){
  if(r.kind==='R'&&r!==main)continue
  let stair=r.kind==='S',usable=r.open||stair||r.kind==='W'
  let e=document.createElement(usable?'button':'span')
  e.className='unit kind'+r.kind.replace('-','Void')
  e.style.flexGrow=(r.kind==='R'?l.rooms.length:1)*(r.w<6?.62:1)
  e.id='unit'+i;e.dataset.unit=r.unit;e._room=r
  let label=b.lab&&r.kind==='X'?r.label:r.kind==='R'?'公共阅览室':r.kind==='W'?b.modern?r.key==='a'?'无障碍':r.label:'卫':r.kind==='-'?'退台':r.kind==='X'?'—':r.short
  e.innerHTML=(stair?icon('stairs'):'')+'<b>'+label+'</b>'+(r.exam?'<small>考 '+r.exam+'</small>':r.unit?'<small>'+(r.kind==='B'?'备用':'教室')+'</small>':'')
  e.title=stair?r.label+'口':r.unit?r.unit+' '+r.label+(r.exam?' · 2024 年考场 '+r.exam:''):r.label
  const roomId=codeOf(b,f,r),name=companions?.usage(roomId)
  if(roomId){
   const em=document.createElement('em')
   em.textContent=e.dataset.id=roomId
   if(r.unit){const label=e.querySelector('b');label.textContent=roomId;label.classList.add('doorNumber')}
   else e.prepend(em)
   if(name){
    const desc=e.querySelector('small')||document.createElement('small')
    desc.className='houseName';desc.textContent=name;e.append(desc)
    e.title+=' · '+name
   }
  }
  if(usable){e.setAttribute('aria-label',e.title);e.onclick=()=>selectCell(r)}
  row.append(e)
 }
 plan.append(row)
 let hall=document.createElement('button');hall.id='walkway';hall._room=null
 hall.innerHTML='<i></i><b>'+(b.interior?'内廊':'外廊')+'</b><i></i>';hall.onclick=()=>selectCell(null);plan.append(hall)
 const extras=galleryDestinations(w,b,f)
 if(extras.length){
  const links=document.createElement('div')
  links.className='galleryStops'
  for(const gallery of extras){
   const e=document.createElement('button')
   e.id='gallery-'+gallery.key;e.textContent=gallery.label
   e._room={label:gallery.label,gallery}
   e.onclick=()=>selectCell(e._room)
   links.append(e)
  }
  plan.append(links)
 }
 const galleryNote=f===skyFloor?'办公室在环廊楼厅北侧。穿过芷宾楼三层内廊，可在萤竹楼和丽泽楼之间通行。':
  b.id===b.mapId?'一层走廊直通柱廊，沿柱廊向北可到北楼。':'一层走廊通往柱廊，出口旁挂有年级成绩单。穿过校道，正前方是芷宾楼侧门。'
 set('levelNote',extras.length?galleryNote:b.id==='lab2'?'雨棚正中进楼。从外廊两端转进圆窗梯塔，先往山墙方向上，再折回，实验室分间按航拍门窗推测。':b.lab?['西侧两间已打通作食堂，穿过梯下通道可到北面。东端是打印室。','外廊东端的宽门通往大教室，门旁是办公室。','西段到这一层为止。沿楼梯继续向上可到东段四层。','四层仅东段有外廊，向东依次是办公室和大教室。'][f]:b.dining?['西门通宿舍院。面向南，走右边的楼梯上楼，左边是梯下小间。','从西南梯上来，左转到西侧弧廊。浅绿色卷帘门里就是小卖部。'][f]||'西侧弧廊和东侧外廊由横廊相连。东北梯连通二至四层，前往一楼请走西南梯。':b.interior?'从南门向北看。打印室和仓库在左手，走廊对面是靠丽泽楼的内梯。灰色区域的具体用途待补充。':old?'三位室号按楼层和从西到东的位置编排，仅用于漫游。“考”对应 2024 年 3 月考场图。'+(b.id==='ying'?(f?' 两端女厕靠外墙，男厕靠楼梯。':' 一楼两端均为女厕，男厕在二楼及以上。')+(f===5?'东梯通屋面，六层分间据外观推演。':''):' 灰色区域只展示外观。'):placementNote)
 selectCell(rPick??null)
}
function goUnit(method){
 let b=bPick,d=targetCell()
 el('levels').close()
 if(method==='jump'){jump(d);return}
 if(method==='near')return walkFromEntry(b,d)
 routeTo(null,d)
}
function walkFromEntry(b,d,flash=true){
   let s=b.stairs.slice().sort((m,n)=>Math.abs(m.x-d.vx)-Math.abs(n.x-d.vx))[0]
  let x=s.entry||b.interior||b.id==='lab2'?b.x:s.x+s.dir*1.06,z=b.F+3.8,src=w.safe(x,z,4,.4)
  if(!src)src=[x,b.hall]
  jump({vx:src[0],vz:src[1],tx:x,tz:b.B,pitch:.04,id:'entry_'+b.id,block:b.id,name:b.name+'楼前'},flash)
   routeTo(null,d)
}
function openAtlas(){
 releaseMouse()
 focusMotion=null
 if(guide&&!guide.paused)pause()
 if(busy&&viewer||!plan||el('atlas').open)return
 resetInput()
 el('query').value='';filterList()
 el('atlas').showModal()
 let p=info||guide?.p||current||(walk()?nearestPlace():c.points[0])
 if(!points.has(p.id))p=points.get(p.block)||nearestPlace()
 campusMap.home()
 selectList(p,true,false)
 requestAnimationFrame(campusMap.draw)
}
function showHelp(page=0){
 updateCommunity();releaseMouse();inputUI?.update()
 if(el('about').open)return
 helpPage(typeof page==='number'?page:0)
 resetInput();el('about').showModal()
}
function showKeys(){
 showHelp()
 const guide=el('keyboardGuide')
 guide.open=true
 guide.scrollIntoView({block:'nearest'})
}
function helpPage(i){
 for(let [j,name] of ['manual','sources','views'].entries()){
   el(name).hidden=i!==j
   pressed(['manualTab','sourceTab','viewsTab'][j],i===j)
   if(j===i)el(name).scrollTop=0
 }
 el('about').classList.toggle('gallery',i===2)
 if(i===2)drawGallery(c?.id||'old')
}
function drawGallery(site){
 el('trailLinks').hidden=site!=='old'||!viewer
 el('viewTip').textContent=site==='old'?'全景若打不开，点下方图片直接进入校园':'点击画面进入模型'
 pressed('viewOld',site==='old');pressed('viewNew',site==='new')
 resetGallery()
 let wall=el('thumbnails')
 wall.replaceChildren()
 for(let q of shots.filter(o=>o.site===site)){
  let item=document.createElement('article'),b=document.createElement('button'),a=document.createElement('a')
  b.type='button'
  b.dataset.view=q.id
  b.innerHTML='<div class="picture"><small>'+(q.air?'鸟瞰':q.room?'楼内':q.ceremony?'成人礼':q.party?'校庆':'步行')+'</small></div><strong>'+q.name+'</strong><span>'+q.desc+'</span>'
  pictureOf(q.id,b.firstChild)
  b.addEventListener('click',()=>{
    el('about').close()
    if(q.site!==c.id)loadSite(q.site,'view/'+q.id)
    else positionShot(q.id,true)
  })
  if(q.link){a.href=q.link.replace(/^\.\/rooms\.html/,location.protocol==='file:'?'大余中学·房间回忆标注.html':'https://dayucampus.github.io/dayu-campus/rooms.html');a.target='_blank';a.rel='noopener noreferrer'}
  else a.className='photoCredit'
  a.textContent=q.source
  item.append(b,a)
  wall.appendChild(item)
 }
 el('views').scrollTop=0
}
function positionShot(key,flash=true){
 pocket?.forget()
 const matches=s=>s.site===c.id&&s.id===key
 const q=shots.find(matches)||(!usePersonal&&reviewShots.find(matches))
 if(!q||!viewer)return false
 el('toast').classList.remove('active')
 if(flash)transition()
 resetInput();focusMotion=null;guide=null;info=null;current=null;tags=false
 if(c.id==='old'){
  celebrationTime(!!(q.night||q.dusk),q.dusk?1:2)
  celebration=!!q.party
  syncFestival()
 }else{
  celebration=!!q.ceremony
  celebrationTime(celebration||!!(q.night||q.dusk),q.night?2:1)
  syncFestival()
 }
 if(celebration)recordEvent(3)
 if(q.wall){
  mode='air';tags=true
  air=wallCamera(q,innerWidth,innerHeight)
 }else if(q.air){
  let [vx,vz,yaw,down,h,fov]=q.air,pitch=-down
  let pivot=q.pivot||0,d=(h+eye-pivot)/Math.sin(pitch)
  let x=vx-d*Math.cos(pitch)*Math.sin(yaw),z=vz-d*Math.cos(pitch)*Math.cos(yaw)
  mode='air';air={x,z,yaw,pitch,d,fov,pivot,title:q.name,shot:q.id}
 }else if(q.walk){
  // 竖屏从更远的落脚点入景，以免把横排题字截断。
  let [x,z,yaw,pitch,fov]=q.portrait&&innerWidth/innerHeight<.84?q.portrait:q.walk
  let level=q.level??floorY(w,x,z)
  foot={x,z,level,y:level+eye,yaw,pitch,fov,ground:true,shot:{x,z,id:q.id,name:q.name}}
  mode='walk'
 }else if(q.room){
  let [block,f,unit,x,dir]=q.room,b=w.buildings.find(o=>o.id===block)
  let r=b.levels[f-1].rooms.find(o=>o.index+1===unit||o.slots?.includes(unit-1))
  jump(r?roomPose(b,f-1,r):hallPose(b,f-1,x,dir),false)
 }else jump(points.get(q.poi),false)
 refresh()
 if(flash&&!q.wall)toast(q.name+'　·　'+q.source,1950)
 return true
}
function mapTap(e){
 let box=el('bigMap').getBoundingClientRect()
 let hit=plan.pick(el('bigMap'),e.clientX-box.left,e.clientY-box.top)
 if(!hit.pos)return
 let p=hit.place||c.points.slice().sort((a,b)=>len(hit.pos,[a.x,a.z])-len(hit.pos,[b.x,b.z]))[0]
 el('query').value='';filterList();selectList(p,true,false)
}

function resetInput(){
 spaceAt=-1000;flightTap=null
 paperUI?.cancel()
 footballUI?.clear()
 keys.clear();pointers.clear();gesture=null;stepped=false;turnStamp=-1;turnX=turnY=0
 stopJump();stopStick()
}
function adoptGesture(){
 let v=[...pointers.values()]
 if(v.length<2){gesture=null;return}
 let [a,b]=v
 gesture={x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.hypot(a.x-b.x,a.y-b.y)}
 a.moved=b.moved=a.multi=b.multi=true
}
function pointerDown(e){
 if(!loaded||busy||!viewer||modal())return
 if(flightReady&&walk()&&!isTouch()&&e.pointerType==='mouse'&&e.button===0&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){
  const now=performance.now()
  if(flightTap&&now-flightTap.t<395&&(locked()||Math.hypot(flightTap.x-e.clientX,flightTap.y-e.clientY)<22)){
   flightTap=null;toggleFlight();e.preventDefault();return
  }
  flightTap={t:now,x:e.clientX,y:e.clientY}
 }
 if(locked()){
  if(e.button===2)releaseMouse()
  else if(e.button===0){
   if(throwing()){paperUI.press('mouse');return}
   if(touchBin(innerWidth/2,innerHeight/2)||pen.open([innerWidth/2,innerHeight/2]))return
   if(noticeTarget(innerWidth/2,innerHeight/2)){bulletin.open(c.id);return}
   const target=mailboxTarget(innerWidth/2,innerHeight/2)
   if(target)openMail(pickPrint(viewer,target,innerWidth/2,innerHeight/2))
  }
  return
 }
 canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,start:[e.clientX,e.clientY],moved:false,pan:e.button>0||e.shiftKey||e.ctrlKey,t:performance.now()})
 if(pointers.size>1)adoptGesture()
}
function pointerMove(e){
 let p=pointers.get(e.pointerId)
 if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(gesture){
  let last=gesture;adoptGesture()
  if(gesture&&last.d>0&&gesture.d>0){
   zoom(last.d/gesture.d)
   if(!walk())pan(gesture.x-last.x,gesture.y-last.y,1)
  }
  return
 }
 if(!p.moved&&len(p.start,[p.x,p.y])>4)p.moved=true
 if(!p.moved)return
 if(still()&&!throwing()&&!viewer?.football?.charging)return
 if(p.pan&&!walk())pan(dx,dy);else rotate(dx,dy)
}
let lastTap=null
function pointerUp(e){
 let p=pointers.get(e.pointerId)
 if(!p)return
 const multi=!!gesture
 pointers.delete(e.pointerId);adoptGesture()
 if(throwing()||viewer?.football?.charging)return
 if(still()&&e.type==='pointerup'&&p.moved&&!multi&&!p.multi){
  let dx=p.x-p.start[0],dy=p.y-p.start[1],u=walk()?foot:air
  if(Math.max(Math.abs(dx),Math.abs(dy))<18)return
  if(p.pan&&!walk())pan(dx,dy)
  else if(Math.abs(dx)>=Math.abs(dy))takeStep(0,0,-Math.sign(dx))
  else u.pitch=walk()?clamp(u.pitch-Math.sign(dy)*PI/12,-1.31,1.31):clamp(u.pitch+Math.sign(dy)*PI/12,.32,1.54)
  markDirty();return
 }
 if(e.type!=='pointerup'||p.moved||p.pan||performance.now()-p.t>670||locked())return
 if(guide){
  if(walk()&&e.pointerType==='mouse'&&!e.altKey&&mouseFollows())inputUI.freeWalk()
  return
 }
 if(touchBin(p.x,p.y)||pen.open([p.x,p.y]))return
 if(airborne()){
  if(e.pointerType==='mouse'&&!e.altKey&&mouseFollows())inputUI.capture()
  return
 }
 if(noticeTarget(p.x,p.y)){bulletin.open(c.id);return}
 const mailbox=mailboxTarget(p.x,p.y)
 if(mailbox){openMail(pickPrint(viewer,mailbox,p.x,p.y));return}
 if(walk()&&e.pointerType==='mouse'&&!e.altKey&&!e.shiftKey&&!info&&inputUI.capture())return
 if(viewer.pass?.visible||!shown)return
 let hit=viewer.pick(p.x,p.y),pos=hit.pos
 const now=performance.now()
 if(!walk()&&lastTap&&now-lastTap.t<400&&len(lastTap.p,[p.x,p.y])<24){
  lastTap=null
  if(flightReady&&!isTouch()&&e.pointerType==='mouse')toggleFlight(pos)
  else if(pos)land(pos)
  return
 }
 if(info){closeCard();return}
 const building=hit.id&&points.has(hit.id)?points.get(hit.id):null
 if(walk()){
   if(foot.seat){sit();return}
   let {origin,direction}=viewer.ray.ray
   let local=roomRay(w,origin,direction,foot.level)
   if(local){routeTo(local);return}
   if((currentLevel()||inPassage(w,foot.x,foot.z,foot.level))&&foot.level>.5)return
   let d=pos?len(pos,[foot.x,foot.z]):Infinity
   let onCourt=building&&['track','sports','court','main','east','south','academy'].includes(building.id)
   if(pos&&d<178&&(!building||onCourt||d<5||w.walk(...pos,.35)&&d<30)){
    routeTo(pos)
   }else if(building)showCard(building)
   else if(pos&&d<280)routeTo(pos)
   return
 }
 lastTap={p:[p.x,p.y],t:now}
 if(building)showCard(building)
}
function stopJump(e){
 if(jumpId===null||e&&e.pointerId!==jumpId)return
 jumpId=null;pressed('jumpBtn',false)
}
function stickMove(e){
 if(e.pointerId!==stickId)return
 const stick=el('stick'),b=stick.getBoundingClientRect()
 const x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.hypot(x,z)
 // 直接量内圈半径，横竖屏共用触发边界。按手指距离切换步行和疾跑，再限制摇杆帽行程。
 const r=el('paceRing').getBoundingClientRect().width/2
 if(!r)return stopStick()
 const h=Math.max(r,d)
 joy.x=x/h;joy.z=z/h
 joy.run=!still()&&d>r
 stick.classList.toggle('sprinting',joy.run)
 const k=Math.min(1,b.width*.4/Math.max(1,d))
 el('thumb').style.transform='translate('+x*k+'px,'+z*k+'px)'
 if(still()&&!stepped&&d>r*.42){stepped=true;takeStep(joy.x,joy.z)}
}
function stopStick(e){
 if(stickId===null||e&&stickId!==e.pointerId)return
 stepped=false;stickId=null;joy.x=joy.z=0;joy.run=false
 el('stick').classList.remove('sprinting')
 el('thumb').style.transform=''
}
let hintUntil=0,hintTimer
function toggleNPCs(){
 if(!viewer||busy||waiting||activeStory)return
 const hidden=viewer.hideNPCs=!viewer.hideNPCs
 for(const id of ['npcToggle','mlNpc']){
  const button=el(id)
  if(!button)continue
  pressed(id,hidden)
  button.querySelector('span').textContent=hidden?'显示 NPC':'隐藏 NPC'
  button.title=hidden?'显示所有 NPC':'隐藏所有 NPC，保留自己和联机同学'
 }
 markDirty()
}
function hideUI(){
 pocket?.forget()
 if(!viewer)return
 clock.close()
 shown=!shown
 hintUntil=shown?0:performance.now()+2450
 clearTimeout(hintTimer)
 refresh()
 if(!shown)hintTimer=setTimeout(()=>{el('overlayHelp').hidden=true},2460)
 canvas.focus({preventScroll:true})
}
function viewTools(open){
 el('viewMore').setAttribute('aria-expanded',String(open))
 el('viewMore').setAttribute('aria-label',open?'收起视图工具':'展开视图工具')
}
// 全屏状态由浏览器确认。Esc、手机返回键和按键退出都要同步到三个入口。
const isFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||document.webkitIsFullScreen)
let fullTimer=0
function syncFullscreen(){
 clearTimeout(fullTimer);fullTimer=0
 const active=isFullscreen(),button=el('full'),label=active?'退出全屏':'全屏'
 pressed('full',active)
 button.innerHTML=icon(active?'exit':'full')+'<span>'+(active?'退出':'全屏')+'</span>'
 button.setAttribute('aria-label',label)
 button.title=label+'  F'
 pocket?.syncFullscreen()
 markDirty()
}
function fullscreen(){
 if(fullTimer)return
 const doc=document,root=doc.documentElement,active=isFullscreen()
 const enter=root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen
 const leave=doc.exitFullscreen||doc.webkitExitFullscreen||doc.webkitCancelFullScreen
 function failed(){
  syncFullscreen()
  if(active!==isFullscreen())return
  if(active)return toast(isTouch()?'请用系统返回键退出全屏。':'请按 Esc 退出全屏。')
  const desktop=/Mac/.test(navigator.platform)?'Control + ⌘ + F':'F11'
  toast(isTouch()?'当前窗口无法隐藏顶栏。请点右上角「…」，选择在浏览器打开，再点全屏。':
   '当前窗口不允许网页全屏，可按 '+desktop+' 切换浏览器全屏。',5500)
 }
 if(active?!leave:!enter){failed();return}
 // 部分内置浏览器暴露接口却不返回 Promise，也不派发全屏事件。
 fullTimer=setTimeout(failed,2400)
 try{
  const result=active?leave.call(doc):enter===root.requestFullscreen?enter.call(root,{navigationUI:'hide'}):enter.call(root)
  result?.catch(failed)
 }catch{failed()}
}
function photo(){meeting?.shoot(!!viewer?.pass?.visible)}
function keydown(e){
 if(duty.active()||bulletin.active()||pocket?.active()||meeting?.gallery?.visible)return
 if(pen?.active()||meeting?.modal()||meeting?.key(e))return
 if(coverUI?.key(e))return
 const writing=e.isComposing||e.target.isContentEditable||e.target.matches?.('input,textarea,select')
 const active=viewer&&loaded&&!busy&&!waiting&&!modal()&&!isTouch()&&!writing&&!throwing()&&!viewer.pass?.visible&&!viewer.football?.charging
 if(!active||e.ctrlKey||e.altKey||e.metaKey)flightInput.reset()
 else if(!flightReady&&!e.repeat&&flightInput.push(e.code,performance.now())){
  e.preventDefault();return
 }
 if(active&&airborne()&&['ControlRight','ControlLeft'].includes(e.code)){keys.add(e.code);return}
 if(!loaded||busy||waiting||e.ctrlKey||e.altKey||e.metaKey)return
 if(active&&flightReady){
  if(e.code==='Space'&&!e.repeat&&!e.target.matches('button:focus-visible')){
   const now=performance.now()
   if(now-spaceAt<365){spaceAt=-1000;e.preventDefault();toggleFlight();return}
   spaceAt=now
  }else if(e.code!=='Space'&&!e.repeat)spaceAt=-1000
  if(airborne()&&['Space','KeyQ','KeyE','KeyK','KeyY','KeyF'].includes(e.code)){
   if(e.code==='Space'||e.code==='KeyQ')keys.add(e.code)
   e.preventDefault();return
  }
 }
 if(activeStory?.key){activeStory.key(e);return}
 if(clock.shortcut(e))return
 let code=e.code
 if(activeStory){
  e.preventDefault()
  if(!e.repeat&&['Escape','Enter','Space'].includes(code))leaveStory()
  else if(!e.repeat&&code==='KeyM')activeStory.mute?.()
  return
 }
 if(modal()){
  if(e.key==='Escape'){e.preventDefault();el('about').close();el('atlas').close();el('levels').close();el('club').close();el('postOffice').close()}
  else if(!e.repeat&&code==='KeyM'&&el('atlas').open&&e.target.tagName!=='INPUT')el('atlas').close()
  return
 }
 if(!e.isComposing&&!e.target.isContentEditable&&!e.target.matches?.('input,textarea,select')&&paperUI.key(e)){
  e.preventDefault();return
 }
 if(code==='Escape'){
  if(locked()){releaseMouse();return}
  if(recentlyUnlocked())return
  if(viewer?.pass?.visible)liftCard()
  else if(!shown)hideUI()
  else if(foot?.seat&&walk())sit()
  else if(info)closeCard()
  else if(guide)endTrip()
  else if(walk())overhead()
  return
 }
 if(!viewer&&!['Digit1','Digit2','KeyM','Slash'].includes(code))return
 if(e.isComposing||e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return
 if(viewer?.football?.charging&&arrows[code]){
  e.preventDefault()
  if(code==='ArrowLeft'||code==='ArrowRight')foot.yaw+=code==='ArrowLeft'?D:-D
  else viewer.football.tilt(code==='ArrowUp'?D:-D)
  markDirty();return
 }
 const step=keySteps[arrows[code]||code]
 if(step||code==='ShiftLeft'||code==='ShiftRight'){
  if(still()&&!airborne()){
   if(!e.repeat&&step)takeStep(...step)
   e.preventDefault();return
  }
  keys.add(code);e.preventDefault();return
 }
 if(e.repeat){if(code==='Space'&&keys.has(code))e.preventDefault();return}
 if((code==='KeyF'||code==='KeyE')&&footballUI.down(code)){e.preventDefault();return}
 const funcs={
  KeyQ:()=>inputUI.freeWalk(),KeyE:()=>{
   if(coverUI.start()||pen.open(null,!e.shiftKey))return
   if(walk()&&(foot?.seat||stallAt(w,foot,true)))sit()
   else if(noticeKey())bulletin.open(c.id)
   else if(nearbyBox())openMail()
   else if(climbAvailable())climb()
   else if(readyForStory())playStory()
   else if(viewer?.hideNPCs||!viewer?.friends?.talk())sit()
  },KeyJ:()=>showHelp(2),KeyB:()=>openLevels(),KeyC:toggleFestival,KeyV:toggle,KeyG:()=>guide?endTrip():makeTour(),KeyR:overviewReset,
  KeyU:()=>meeting?.open(),KeyN:()=>e.shiftKey?toggleNPCs():companions?.show(),KeyK:()=>readyForStory()?playStory():!viewer?.hideNPCs&&viewer?.friends?.talk(),
  KeyI:liftCard,KeyP:photo,KeyF:fullscreen,KeyH:hideUI,KeyT:()=>e.shiftKey?syncTime():el('time').click(),KeyM:openAtlas,KeyY:togglePerspective,
  KeyL:()=>{tags=!tags;refresh()},Slash:showKeys,Digit1:()=>loadSite('old'),Digit2:()=>loadSite('new'),
  Equal:()=>zoom(.83),Minus:()=>zoom(1.205),NumpadAdd:()=>zoom(.83),NumpadSubtract:()=>zoom(1.205)
 }
 if(code==='Space'&&!e.target.matches('button:focus-visible,select,input')){
  e.preventDefault()
  if(guide&&!still())pause()
  else if(walk()&&!still()&&!foot.seat){keys.add('Space');takeOff()}
  return
 }
 if(funcs[code]){e.preventDefault();funcs[code]()}
}
// 同游只使用造型，不把试穿中的外观写回本机校牌。
function useMeetLook(look){
 student=look?{...userState.student,look}:userState.student
 roleAccess(w,student.look)
 if(walk()&&wrongSide(w,foot.x,foot.z,foot.level)){
  const a=currentLevel()
  if(a?.r?.kind==='W')jump(washApproach(w,a.b,a.f,a.r),false)
 }
 if(guide?.route?.slice(guide.cursor).some(([x,z,y])=>wrongSide(w,x,z,y)))endTrip()
 refresh();markDirty()
}
async function changeMeetLook(reset){
 if(!student||!viewer||busy||waiting||el('issue').open)return false
 if(reset){useMeetLook(null);return true}
 waiting=true;resetInput();releaseMouse()
 try{
  const look=await issueCard(c.id,'meet',{look:student.look})
  if(!look)return false
  useMeetLook(look)
  return true
 }finally{
  waiting=false;lastTick=performance.now();markDirty()
  if(nextVisit){const path=nextVisit;nextVisit='';visitFromMenu(path)}
 }
}
function joinSchool(){
 const canPose=()=>walk()&&!airborne()&&!throwing()&&!viewer?.pass?.visible&&!busy&&!activeStory
 return together({
  site:()=>c.id,name:()=>student?.name,guest:()=>temporaryVisitor,canPose,
  albums:pen.files,roomInk:(book,prompt)=>pen.share(book,prompt),followInk:key=>pen.follow(key),
  returnToCampus:()=>pocket?.forget(),
  club:()=>companions.show(),toast,dirty:()=>{dirty=true},
  viewer:()=>viewer,sky:()=>clock.snapshot(),toggleNPCs,
  scenery(){pen.frame({printOnly:true},performance.now())},
  light(settings,preview=false){
   if(!viewer)return
   if(!settings){viewer.setTime(clock.read(c.angle));return}
   const light=cameraLight(settings,c.angle)
   viewer.setTime(light,preview)
   return light
  },
  render(){viewer.frame(camera(),performance.now()/1000,true)},
  turn(yaw){
   if(!canPose()||foot.seat)return
   foot.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))
   foot.pitch=0
   markDirty()
  },
  move(x,z,yaw,dt,handheld=false){
   if(!canPose())return
   tickJump(dt)
   if(!x&&!z)return
   const a=Math.cos(yaw),b=Math.sin(yaw),k=dt*2.9/Math.max(1,Math.hypot(x,z))
   const dx=(x*a+z*b)*k,dz=(z*a-x*b)*k
   const beforeX=foot.x,beforeZ=foot.z
   moveBy(dx,dz);foot.y=foot.level+eye;foot.yaw=handheld?yaw:Math.atan2(-dx,-dz)
   crunch(viewer.context.weather,foot,foot.x-beforeX,foot.z-beforeZ,performance.now())
   current=null;markDirty()
  },
  allowed:()=>!busy&&loaded&&!!viewer&&!waiting&&!activeStory&&!throwing()&&!pen?.active(),
  sample:name=>packFriend(name,student?.look,walk()&&!busy&&!activeStory&&foot&&washSide(w,foot.x,foot.z,foot.level)===-1?foot:null,c.id,eye,airborne()),
  prepare(photo=false){
   releaseMouse();resetInput();clock.close()
   if(!photo&&viewer?.pass?.visible)liftCard()
   if(guide&&!guide.paused)pause()
  },
  finish(){lastTick=performance.now();markDirty();if(!modal()&&!meeting?.framing())canvas.focus({preventScroll:true})},
  outfit:()=>({look:student?.look,changed:student!==userState?.student}),
  changeMeetLook,
  enter(){
   if(!walk()||airborne()||throwing()||wrongSide(w,foot.x,foot.z,foot.level))jump(points.get(c.id==='old'?'east':'main'),false)
  },
  visit:(q,others,mine)=>travelTo(q.site,()=>{
   const [x1,z1,x2,z2]=w.bounds
   if(q.x<x1||q.x>x2||q.z<z1||q.z>z2||q.mode===3||washSide(w,q.x,q.z,q.y)!==-1){
    toast('请让同学先到校园里的公共区域');return
   }
   for(const r of [1.5,1,.72,2.4])for(const offset of [1.34,-1.34,0,.77,-.77,2.25,-2.25,Math.PI]){
    const vx=q.x-r*Math.sin(q.yaw+offset),vz=q.z-r*Math.cos(q.yaw+offset)
    const fy=stepY(w,vx,vz,q.y,BODY)
    if(others.some(p=>p.id!==mine&&p.site===q.site&&Math.abs(p.y-fy)<1.5&&Math.hypot(p.x-vx,p.z-vz)<.77))continue
    if(fy!=null&&washSide(w,vx,vz,fy)===-1&&Math.abs(q.y-fy)<.34)
     return {name:q.name+'身旁',vx,vz,tx:q.x,tz:q.z,pitch:-.17,fy}
   }
   toast('同学身旁暂时没有空位。请让对方走到空地再碰面。')
  })
 })
}
function bind(){
 decorate()
 footballUI=footballControls(()=>viewer?.football,footballPlayer,markDirty,rotate)
 paperUI=paperControls({startCarry,scene:()=>viewer?.paper,player:binPlayer,reset:resetInput,dirty:markDirty,toast,rotate,instant:()=>lowMotion||still()})
 coverUI=coverSearch({world:()=>viewer,player:()=>viewer&&shown&&walk()&&foot&&!foot.seat&&!guide&&!info&&!viewer.pass?.visible&&!busy&&!modal()&&!throwing()?foot:null,
  reset:()=>{releaseMouse();resetInput();clock.close()},locked,capture:()=>inputUI.capture(),dirty:markDirty,reduce:()=>lowMotion})
 let lockedBeforeBoard=false
 pen=writingRoom({
  dirty:markDirty,
  player:()=>loaded&&viewer&&walk()&&foot&&!airborne()&&shown&&!foot.seat&&!guide&&!info&&!viewer.pass?.visible&&!busy&&!modal()&&!throwing()?foot:null,
  prepare(){lockedBeforeBoard=locked();releaseMouse();resetInput();clock.close()},
  leave(){
   lastTick=performance.now();resetInput();markDirty()
   canvas.focus({preventScroll:true})
   if(lockedBeforeBoard&&!busy&&!modal()&&document.hasFocus())inputUI.capture()
   lockedBeforeBoard=false
  }
 })
 correspondence=letterDesk({
  campus:()=>c?.id,
  onOpen(){resetInput();releaseMouse();if(guide&&!guide.paused)pause()},
  onClose(){lastTick=performance.now();markDirty()}
 })
 on('npcToggle',toggleNPCs)
 on('campusBoard',()=>openMail())
 on('mapMail',()=>{if(busy||!loaded)return;pocket.deeper('atlas',()=>openMail())})
 on('noticeTap',()=>{if(nearbyNotice())bulletin.open(c.id)})
 on('boxTap',()=>openMail())
 on('postOfficeLink',()=>{pocket.deeper('about',()=>openMail())})
 on('nightPrompt',playStory);on('nightScreen',leaveStory)
 if(usePersonal){
  companions=club({
   open:()=>{releaseMouse();resetInput();if(viewer?.pass?.visible)liftCard()},
   close:()=>el('club').close(),travel:travelTo,person:()=>student,
   viewHere:()=>({level:currentLevel(),nearest:nearestPlace(),x:foot?.x}),
   mark:markDirty,notify:toast
  })
  meeting=joinSchool()
  document.addEventListener('dayu-scenery',event=>{
   const frame=decodeScene(event.detail)
   if(!frame||!viewer||busy||waiting)return
   event.preventDefault()
   el('postOffice').close()
   travelTo(frame.site,()=>{meeting.scenery(frame)})
  })
  on('friendsBtn',()=>meeting.active()?meeting.open():companions.show())
  on('meetTab',()=>{pocket.deeper('club',()=>meeting.open())})
  on('meetHelp',()=>{pocket.deeper('about',()=>meeting.open())})
  on('memoButton',()=>{pocket.deeper('levels',()=>companions.show(true))})
 }
 inputUI=controls({beginWalk:()=>{
  if(busy||!loaded||!viewer||waiting||modal()||viewer.pass?.visible)return false
  if(!walk())jump(info||c.points[0],false)
  info=null;return true
 },onMotion:()=>{guide=null;focusMotion=null;speed=1;if(foot){foot.bob=0;foot.y=foot.level+eye}},bounceMap:openAtlas,walking:walk,reset:resetInput,canLock:()=>loaded&&!!viewer&&walk()&&!guide&&!info&&!busy&&!modal(),refresh:()=>{if(loaded&&!busy)refresh()},rotate,toast,help:()=>showHelp(0)})
 el('graphicsQuality').addEventListener('change',()=>{
  if(viewer){viewer.quality.set(el('graphicsQuality').value);viewer.applyQuality()}
  syncEffects()
 })
 el('sceneMotion').addEventListener('change',syncEffects)
 systemMotion.addEventListener?.('change',syncEffects)
 syncEffects()
 // 移动端在一次滑动后可能只派发触摸事件。仅接管单指短按，列表滚动和地图的多指手势仍交给原控件。
 let tapButton=null
 document.addEventListener('touchstart',e=>{
  tapButton=null
  let b=e.target.closest?.('button')
  // 这三个按钮已在 pointerup 结算，再补 click 会把蓄力短传覆盖成一次轻触。
  if(e.touches.length!==1||!b||b.disabled||['jumpBtn','paperHold','shootBall'].includes(b.id))return
  let f=e.touches[0]
  tapButton={b,x:f.clientX,y:f.clientY,t:performance.now()}
 },{passive:true,capture:true})
 document.addEventListener('touchmove',e=>{
  if(tapButton&&(e.touches.length!==1||Math.hypot(tapButton.x-e.touches[0].clientX,tapButton.y-e.touches[0].clientY)>9))tapButton=null
 },{passive:true,capture:true})
 document.addEventListener('touchcancel',()=>{tapButton=null},{passive:true,capture:true})
 document.addEventListener('touchend',e=>{
  let tap=tapButton;tapButton=null
  if(!tap||e.touches.length||!e.cancelable||performance.now()-tap.t>840)return
  let p=e.changedTouches[0]
  if(document.elementFromPoint(p.clientX,p.clientY)?.closest('button')!==tap.b)return
  e.preventDefault();tap.b.click()
 },{passive:false,capture:true})
 canvas.addEventListener('pointerdown',pointerDown)
 canvas.addEventListener('pointermove',pointerMove)
 for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,pointerUp)
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  if(loaded&&!busy&&viewer&&!modal())zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?18:1)*.0012,-.32,.32)))
 },{passive:false})
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();leaveStory();toast('画面正在恢复，请稍候',5500)})
 canvas.addEventListener('webglcontextrestored',()=>{if(viewer?.illumination){viewer.setTime(viewer.illumination);markDirty()}})
 const jumpBtn=el('jumpBtn')
 jumpBtn.addEventListener('pointerdown',e=>{
  if(e.button!==0||jumpId!==null||jumpBtn.hidden||busy)return
  e.preventDefault()
  jumpBtn.setPointerCapture(e.pointerId)
  jumpId=e.pointerId;pressed('jumpBtn',true);takeOff()
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])jumpBtn.addEventListener(event,stopJump)
 jumpBtn.addEventListener('contextmenu',e=>e.preventDefault())
 jumpBtn.addEventListener('click',e=>{if(!e.detail&&!jumpBtn.hidden&&!busy)takeOff()})
 el('stick').addEventListener('pointerdown',e=>{if(stickId!==null)return;stickId=e.pointerId;el('stick').setPointerCapture(e.pointerId);stickMove(e)})
 el('stick').addEventListener('pointermove',stickMove)
 for(let event of ['pointerup','pointercancel','lostpointercapture'])el('stick').addEventListener(event,stopStick)
 window.addEventListener('keydown',keydown)
 window.addEventListener('compositionstart',flightInput.reset)
 window.addEventListener('keyup',e=>{
  if(activeStory?.key){activeStory.key(e);return}
  keys.delete(e.code);footballUI.up(e.code)
  if(['KeyF','Enter','Space'].includes(e.code))paperUI.release(e.code)
 })
 window.addEventListener('blur',()=>{remember();flightInput.reset();activeStory?.pause(true);resetInput()})
 window.addEventListener('pagehide',()=>remember())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember();flightInput.reset();activeStory?.pause(document.hidden);resetInput();lastTick=performance.now()})
 window.addEventListener('resize',()=>{
  // 校牌出现后模型可能还在构建。转屏时及时更新取景比例和照片画布。
  if(viewer)viewer.resize()
  if(wallOverview())air=wallCamera(shots.find(q=>q.id===air.shot),innerWidth,innerHeight)
  if(!loaded||busy)return
  if(!viewer)render2d()
  if(el('atlas').open)campusMap.draw()
  if(pocket?.hand()&&modal())requestAnimationFrame(()=>{
   if(pocket?.hand()&&viewer&&loaded&&!busy)viewer.frame(camera(),performance.now()/1000)
  })
  refresh()
 })
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,syncFullscreen)
 syncFullscreen()
 for(let id of ['new','old'])on(id,()=>loadSite(id))
 on('idBtn',liftCard);on('putAway',liftCard);on('captureID',photo)
 on('changeHand',()=>{viewer.pass?.swap();body.classList.toggle('rightHand',viewer.pass?.right);markDirty()})
 on('enlargeID',()=>{set('enlargeID',viewer.pass?.zoom()?'拉远':'拉近');markDirty()})
 on('perspective',togglePerspective)
 on('festival',toggleFestival);on('full',fullscreen);on('shot',()=>meeting?.shoot());on('mode',()=>{toggle();if(walk())inputUI.capture()});on('home',overviewReset)
 on('zoomin',()=>zoom(.813));on('zoomout',()=>zoom(1/.813))
 for(const btn of document.querySelectorAll('[data-trail]'))btn.onclick=()=>{
  const route=btn.dataset.trail
  el('about').close()
  if(c.id!=='old')loadSite('old','walk/'+route)
  else startWalk(route)
 }
 on('viewMore',()=>viewTools(el('viewMore').getAttribute('aria-expanded')!=='true'))
 document.addEventListener('pointerdown',e=>{
  if(el('viewMore').getAttribute('aria-expanded')==='true'&&!el('rail').contains(e.target))viewTools(false)
 },true)
 on('hideView',()=>{el('about').close();hideUI()})
 on('chooseWeather',()=>{pocket.deeper('about',()=>clock.open('weatherPage'))})
 on('chooseStars',()=>{pocket.deeper('about',()=>clock.open('starPage'))})
 on('north',orient);on('tour',()=>makeTour());on('help',showHelp);on('showui',hideUI)
 on('tag',()=>{tags=!tags;refresh()})
 on('wallToggle',()=>{tags=!tags;refresh()})
 on('findWall',()=>{
  el('about').close()
  if(c.id!=='old')loadSite('old','view/wallview')
  else positionShot('wallview')
 })
 on('fold',()=>{el('mini').classList.toggle('folded');foldIcon();markDirty()})
 for(let key of ['miniOpen','places','openTourMap'])on(key,openAtlas)
 on('closeCard',closeCard);on('go',()=>jump(info))
 on('second',()=>walk()?routeTo(null,info):overhead(info))
 on('endTour',endTrip);on('pause',pause)
 on('next',()=>{if(guide?.tour)makeTour(Math.min(guide.i+(guide.route?0:1),guide.list.length-1),guide.list)})
 on('prev',()=>{if(guide?.tour)makeTour(Math.max(0,guide.i-1),guide.list)})
 on('speed',()=>{speed=speed===1?2:speed===2?3:speed===3?.5:1;transport()})
 on('openViews',()=>showHelp(2));on('viewsTab',()=>helpPage(2))
 on('viewOld',()=>drawGallery('old'));on('viewNew',()=>drawGallery('new'))
 on('manualTab',()=>helpPage(0));on('sourceTab',()=>helpPage(1))
 on('editProfile',()=>editProfile());on('reopenLetter',()=>editProfile(true))
 on('closeHelp',()=>el('about').close());on('closeMap',()=>el('atlas').close())
 on('floors',()=>openLevels());on('enterBlock',()=>openLevels(buildingFor(info)))
 on('enterMap',()=>{pocket.deeper('atlas',()=>openLevels(buildingFor(chosen)))})
 on('sit',sit);on('climb',climb);on('locationText',()=>openLevels())
 on('upOne',()=>adjacentLevel(1));on('downOne',()=>adjacentLevel(-1))
 on('closeLevels',()=>el('levels').close())
 on('visitNow',()=>goUnit('jump'));on('walkNow',()=>goUnit('near'))
 on('walkHere',()=>goUnit('here'))
 on('examFind',findExam);el('exam').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();findExam()}})
 on('roomFind',findCode)
 el('roomCode').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();findCode()}})
 for(let id of ['atlas','about','levels','club','postOffice']){
  let dialog=el(id)
  dialog.addEventListener('close',()=>{canvas.focus({preventScroll:true});lastTick=performance.now();markDirty()})
  dialog.addEventListener('click',e=>{
   let r=dialog.getBoundingClientRect()
   if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
  })
 }
 el('query').addEventListener('input',filterList)
 on('gotoMap',()=>{let p=chosen;el('atlas').close();jump(p)})
 on('lookMap',()=>{let p=chosen;el('atlas').close();overhead(p)})
 on('routeMap',()=>{let p=chosen;el('atlas').close();routeTo(null,p)})
}
bind()
// 手机与原工具栏共用同一张地图和游戏状态。任何跨校到达都经过正常的校门落脚与资源清理。
pocket=mountPocket({
 duty:duty.open,
 ready:()=>!!viewer&&loaded&&!busy&&!waiting&&(!usePersonal||!!student),
 blocked:()=>!shown||modal()||!!meeting?.framing()||!!viewer?.pass?.visible||!!guide||!!info||throwing()||!!viewer?.football?.charging,
 airborne,canFly:()=>flightReady,seated:()=>!!(walk()&&foot?.seat),follows:mouseFollows,shortcuts:showKeys,
 site:()=>c?.id,walk,touch:isTouch,moment:()=>clock.snapshot(),locked,still,toast,
 name:()=>student?.name,review:!usePersonal,
 begin(){releaseMouse();resetInput();clock.close();markDirty()},
 handTaken:()=>walk()&&stallAt(w,foot),
 finish(lock,walking){
  if(!walking)resetInput()
  lastTick=performance.now();markDirty()
  canvas.focus({preventScroll:true})
  if(lock&&walk()&&!modal()&&!meeting?.framing()&&document.hasFocus())inputUI.capture()
 },
 map:node=>plan?.draw(node,mapState(),false,node.id==='pkMap'?{}:null),
 guiding:()=>!!guide&&shown&&!busy&&!modal(),
 prepareRide:id=>prepareWorld(campuses[id],layoutCampus),
 travel:(id,ride)=>loadSite(id,id==='old'?'east':'main',null,ride),
 bulletin:(key,back)=>bulletin.open(c.id,key,back),
 welcomeMail:show=>correspondence.welcome(show),mail:action=>openMail(null,action),
 gallery:()=>meeting?.gallery.open({post:postPhoto}),
 help:page=>showHelp(page),meet:()=>meeting?.open(),friends:()=>companions?.show(),
 revise:replay=>editProfile(replay,true)
})
// 只在已有签收单未动过，或能安全接续当前漫游时，同意外层换版。
const hostedScene=document.querySelector('meta[name="dayu-host"]')?.content==='launcher'
const lightScene=document.documentElement.hasAttribute('data-light-campus')
if(usePersonal&&parent!==window&&(hostedScene||lightScene)){
 let lastAction=-Infinity,edited=false
 for(const type of ['pointerdown','keydown','wheel','input','compositionstart','pointermove']){
  window.addEventListener(type,e=>{
   if(type==='pointermove'&&!document.pointerLockElement&&!e.buttons)return
   lastAction=performance.now()
   if(!student)edited=true
  },{capture:true,passive:true})
 }
 function handoff(){
  if(duty.active()||el('dayuSave')||isFullscreen()||document.hidden||performance.now()-lastAction<3500)return
  const desk=el('issue')
  if(!student&&!edited&&desk.open&&desk.classList.contains('mailOpen')&&
    !desk.classList.contains('depart')&&!desk.querySelector('button#continueMail:disabled')&&
    !desk.querySelector('#mailName')?.value&&!desk.querySelector('#mailYearInput')?.value&&
    !document.activeElement?.matches('input,textarea,select'))return {entry:true}
  if(!loaded||busy||!viewer||!student||temporaryVisitor||userState?.mode==='memory'||!shown||
    modal()||meeting?.active()||meeting?.framing()||celebration||guide||info||focusMotion||
    viewer.pass?.visible||viewer.football?.charging||throwing()||clock.sceneTime()!=null||
    keys.size||pointers.size||stickId!==null||jumpId!==null||document.querySelector('dialog[open],#clockPanel:not([hidden])'))return
  if(walk()&&(airborne()||foot.jump||foot.seat||washSide(w,foot.x,foot.z,foot.level)!==-1))return
  const point=makePoint(student,c.id,mode,walk()?foot:air,thirdPerson)
  if(point)return {point,clock:clock.handoff()}
 }
 window.addEventListener('message',e=>{
  if(!fromHost(e)||e.data?.type!=='dy:prepare-update'||!e.ports[0])return
  if(!hostedScene&&(e.origin!==location.origin||parent.dayuLoading?.frame?.contentWindow!==window))return
  const port=e.ports[0]
  try{port.postMessage(handoff()||null)}finally{port.close()}
 })
}
// 只在自然回访时读取落脚点。直达门牌、风景、合影与联机邀请沿原来的路线进入。
if(usePersonal&&firstVisit)firstVisit.then(a=>{
 if(!busy&&!loaded){
  if(a?.resume)loadSite(a.resume.site,'',a.resume)
  else start()
 }
})
else start()
if(hostedScene&&parent!==window){
 window.addEventListener('message',e=>{
  if(!fromHost(e)||e.data?.type!=='dy:visit')return
  const route=e.data.route
  if(typeof route!=='string'||!route||!/^[\w/-]{1,98}$/.test(route)&&!/^(?:old|new)\/camera\/c1(?:\.-?[0-9a-z]{1,6}){20}$/.test(route))return
  visitFromMenu(route)
 })
}
window.addEventListener('hashchange',()=>{
 leaveStory()
 let [id,kind,key,unit]=location.hash.slice(1).split('/')
 if(busy||waiting)return
 if(byCode(id)){pocket?.dismiss();start();return}
 if(!campuses[id])return
 bulletin.dismiss();pocket?.dismiss()
 if(id===c.id&&kind==='view'&&viewer){
  for(let k of ['about','levels','atlas','club','postOffice'])el(k).close()
  positionShot(key)
 }else if(kind||id!==c.id)start()
 else overhead()
})
requestAnimationFrame(step)
