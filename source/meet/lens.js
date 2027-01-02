import {recordEvent} from '../duty/pulse.js'
import {postPhoto} from '../community/deliver.js'
import {panel} from '../camera/panel.js'
import {album} from '../camera/album.js'
import {holdPhoto} from '../camera/hold.js'
import {handheld} from '../save-media.js'
import {guideDial,sampleShutter} from '../camera/finder.js'
import {glass} from '../camera/optics.js'
import {film,listPhotos,takeFiles,video} from '../camera/media.js'
import {readyPrint} from '../camera/print.js'
import {controls,drawer} from '../camera/adjust.js'
import {groups} from '../camera/group.js'
import {limit,neutral,frame,pack,encode,types} from '../camera/negative.cjs'
import {timeText} from '../sunlight.js'
const $=k=>document.getElementById('ml'+k)
const box=()=>document.getElementById('meetLens')
const angle=p=>limit(p,-1.56,1.56)
const pad=m=>String(m).padStart(2,'0')
export function lens(app,actors,room){
 document.body.insertAdjacentHTML('beforeend',panel)
 const me=room.me,players=room.players,stage=$('Stage')
 const down=new Set(),gallery=album()
 const defaults=neutral()
 let s,people='',pointer,notice='',messageUntil=0,toastUntil=0,latest,thumb,stick=null
 const current=()=>s
 const adjust=controls(app,current)
 const group=groups(app,room,players,current,lock,adopt,inform,sync)
 const permitted=()=>app.canPose()&&me().site===app.site()
 const movable=()=>s.trip&&(!!s.fixed||s.model!=='slr'&&s.mode!=='peer')
 function progress(message){
  const line=$('WaitText')
  if(line.textContent===message&&stage.hasAttribute('aria-busy'))return
  line.textContent=message
  $('Wait').hidden=!message
  $('Stage').setAttribute('aria-busy',String(!!message))
 }
 function info(){
  if(!s)return
  const list=players().filter(p=>p.site===app.site()&&p.mode!==3)
  const key=JSON.stringify(list.map(p=>[p.id,p.name]))
  if(people!==key){
   people=key
   const select=$('Peer')
   select.replaceChildren()
   for(const p of list)select.add(new Option(p.name,String(p.id)))
   if(!list.some(p=>p.id===s.peer)){
    s.peer=list[0]?.id
    if(!list.length&&s.mode==='peer')s.mode=$('Mode').value='walk'
   }
   select.value=String(s.peer)
   $('Mode').querySelector('[value=peer]').disabled=!list.length
   sync()
  }
  const here=me()
  const near=list.filter(p=>Math.hypot(p.x-here.x,p.z-here.z)<6&&Math.abs(p.y-here.y)<1.9)
  const t=performance.now()
  const how=$('Stick').offsetWidth?'摇杆':'WASD'
  const detail=s.printOnly?'随信风景　·　可调整机位再拍':s.fixed?(s.trip?how+' 走位，箭头是你':'机位已固定')+(group.count?'　·　'+group.count+' 位同学已加入':''):
   s.mode==='peer'?'从同伴眼前取景':!s.trip?'拖动换角度':s.model==='slr'?'拖动取景 · 固定后可走位':
   (s.mode==='front'&&near.length?'附近 '+(near.length+1)+' 人 · ':'')+how+' 移动 · 拖动取景'
  const msg=t<messageUntil?notice:detail+(s.pro&&!s.locked?'　·　点画面对焦':'')
  $('Hint').textContent=msg
  $('Hint').classList.toggle('fcMessage',t<messageUntil)
  const r=s.film.recording,n=r?Math.floor((t-r.start)/1000):0
  $('Status').textContent=r?r.ending?'保存中':'● REC　'+pad(Math.floor(n/60))+':'+pad(n%60):
   timeText(s.sky.minute)+(s.pro?'　'+(s.edit.stop?(s.edit.focus>=160?'∞':s.edit.focus.toFixed(1)+' m'):'全景'):'')
  $('Status').classList.toggle('fcRec',!!r)
  $('Movie').setAttribute('aria-pressed',String(!!r))
  $('Movie').querySelector('span').textContent=r?'停止':'录像'
  const working=s.opening||s.film.busy
  progress(s.opening?'正在取景':r?.ending?(r.ready?'正在保存录像':'正在等待录像首帧'):s.film.busy&&!r?s.processing||'正在准备录像':'')
  $('Ratio').disabled=working||!!s.guest
  for(const b of $('Cameras').children)b.disabled=working
  $('Snap').disabled=$('Shelf').disabled=working
  $('Movie').disabled=!s.film.available||working&&(!r||r.ending)
  $('Tripod').disabled=!!s.opening
  if(t>=toastUntil)$('Saved').hidden=true
 }
 function inform(msg){
  if(!s){app.toast(msg);return}
  notice=msg;messageUntil=performance.now()+3300;info()
 }
 function bounds(){
  const w=innerWidth,h=innerHeight,a=s.aspect
  const width=Math.min(w,h*a),height=Math.min(h,w/a)
  Object.assign($('Bounds').style,{width:width+'px',height:height+'px'})
 }
 function sync(){
  const fixed=!!s.fixed,guest=!!s.guest
  const mobile=s.model==='phone'&&!fixed&&s.trip,selfie=s.mode==='front'
  $('Person').hidden=$('Peer').hidden=!mobile||s.mode!=='peer'
  $('Position').hidden=$('Mode').hidden=$('Flip').hidden=!mobile
  $('Mode').value=s.mode
  $('Flip').setAttribute('aria-pressed',String(selfie))
  $('Flip').querySelector('span').textContent=selfie?'后置':'自拍'
  $('Flip').title=selfie?'翻转到后置镜头':'翻转到自拍'
  $('Flip').setAttribute('aria-label',$('Flip').title)
  $('Npc').hidden=!!s.printOnly
  $('Names').hidden=s.printOnly||!s.trip&&!room.active()
  $('Invite').hidden=guest||!room.active()||!s.trip
  $('Tripod').hidden=guest||!s.trip
  $('Tripod').setAttribute('aria-pressed',String(fixed))
  $('Tripod').querySelector('span').textContent=fixed?'跟随':'固定'
  $('Adjust').hidden=guest||!fixed&&s.mode==='peer'
  $('Center').hidden=!fixed||guest||!s.trip
  $('Break').hidden=!guest
  $('Pose').hidden=$('Map').hidden=!fixed||!s.trip
  $('Stick').hidden=!movable()
  $('Ratio').disabled=s.opening||s.film.busy||guest
  const ratio=$('Ratio')
  ratio.querySelector('[data-scene]')?.remove()
  const preset=Array.from(ratio.options).find(o=>Math.abs(+o.value-s.ratio)<.0001)
  if(preset||!s.ratio)ratio.value=preset?.value||'auto'
  else{
   const extra=new Option('随照片',String(s.ratio))
   extra.dataset.scene='1';ratio.add(extra);ratio.value=extra.value
  }
  $('Reset').textContent=Number((1/s.zoom).toFixed(2))+'×'
  for(const b of $('Cameras').children)b.setAttribute('aria-pressed',String(b.dataset.camera===s.model))
  $('Spec').textContent=types[s.model]+'　'+({
   ccd:'暖色颗粒，走动时有拖影，停稳更清楚。照片长边 1152 像素。',
   phone:'轻触翻转切换自拍和后置，两面都能边走边拍。照片长边最高 2448 像素。',
   slr:'站稳取景，拖动或变焦。想入镜就先固定机位，再走到镜头前。照片长边最高 3600 像素。'
  })[s.model]
  bounds()
  actors.setPhoto(s)
 }
 function image(p){
  latest=p
  if(thumb)URL.revokeObjectURL(thumb)
  thumb=p?URL.createObjectURL(p.thumb):null
  $('Shelf').firstElementChild.style.backgroundImage=thumb?'url("'+thumb+'")':''
  $('Shelf').classList.toggle('hasPhoto',!!thumb)
 }
 function saved(p,session){
  if(!video(p))recordEvent(0)
  if(!s||session!==s){app.toast(p.temporary?'保存空间不足，关网页前请从图库下载。':'已存进网页图库');return}
  image(p)
  const text=p.temporary?'空间不足，请先下载':(video(p)?'录像':'照片')+'已存入网页图库'
  $('SavedText').textContent=text
  $('Saved').hidden=false
  toastUntil=performance.now()+(p.temporary?90000:6500)
  info()
  if($('Direct').checked&&!video(p))$('Download').click()
 }
 function reset(){
  Object.assign(s,{angle:0,zoom:1,elevation:0,start:null,bearing:null,shutter:null,previousShot:null})
  if(s.fixed&&!s.guest)Object.assign(s.fixed,s.tripod)
  sync()
 }
 function view(v,site,world){
  if(!s)return v
  let result
  if(s.fixed)result={...s.fixed,meetShot:s.trip,printOnly:s.printOnly}
  else if(s.mode!=='walk')result=actors.camera(v,site,world)
  else{
   // 第三人称漫游的跟拍镜头在背后。打开后置镜头要从眼前看出去。
   if(!s.bearing)s.bearing={yaw:v.yaw,pitch:v.pitch}
   result={...v,follow:null,fov:limit(v.fov*s.zoom,12,112),
    yaw:s.bearing.yaw+s.angle,pitch:angle(s.bearing.pitch+s.elevation)}
  }
  sampleShutter(s,result,performance.now())
  s.last=result
  return result
 }
 function code(state){
  return state.last?encode(pack(app.site(),state.fixed||state.last,state.aspect,state.sky,state.model,state.pro?state.edit:defaults)):''
 }
 function lock(on){
  if(s.guest)return
  relax();pointer=null
  if(on){
   if(!s.trip||!permitted()){inform('先在校园公共区域落地，再固定机位。');return}
   // 从刚刚对准的画面固定，包含点击前最后一次拖动或翻转。
   app.render()
   s.fixed=frame(s.last);s.tripod={...s.fixed}
  }else{
   group.clear(s)
   s.fixed=null
   if(s.model!=='phone')s.mode='walk'
  }
  messageUntil=0;drawer();reset();info()
 }
 function start(){
  if(s||!app.viewer())return
  try{open()}catch(e){
   console.warn('打开取景器',e)
   if(s?.film)end()
   else{s=null;app.finish()}
   app.toast('未能打开取景器，请再点一次拍照。')
  }
 }
 function open(){
  const viewer=app.viewer()
  app.prepare(true)
  const trip=permitted(),origin=app.sky(),optics=glass(viewer),active=room.active()
  const state=s={mode:'walk',me,trip,model:'phone',names:active?room.names():'none',
   origin,sky:{...origin},pro:false,locked:false,edit:neutral(),glass:optics,dirty:app.dirty,
   opening:true,motion:false,ended:false,ratio:0,ring:0,clock:0,sent:0,count:0,code:()=>code(state),
   get aspect(){return this.motion?this.frozen:limit(this.ratio||innerWidth/innerHeight,.2,5)}}
  state.film=film(app,optics,inform,p=>saved(p,state),text=>{
   if(s!==state)return
   state.processing=text
   info()
  })
  if(!active&&trip)actors.update(new Map([[0,room.sample()]]),0)
  viewer.finder={
   get aspect(){return state.aspect},
   draw(scene){
    try{optics.draw(scene,state,state.pro?state.edit:defaults)}
    catch(e){
     console.warn('相机特效',e)
     inform('这台设备暂时只能用普通画面拍照。')
    }
   }
  }
  people='';messageUntil=toastUntil=0
  $('Names').value=s.names;$('Mode').value=s.mode
  $('Movie').disabled=!s.film.available
  $('Movie').title=s.film.available?'录制无声视频':'当前浏览器不支持录像'
  $('Saved').hidden=$('Focus').hidden=$('Count').hidden=true
  $('Grid').hidden=!$('Thirds').checked
  $('Ratio').value='auto'
  box().hidden=false;document.body.classList.add('meetFraming')
  reset();drawer();adjust.tune();adjust.sky();info()
  readyPrint()
  $('Exit').focus({preventScroll:true})
  // 先让浏览器画出取景提示和返回按钮。下一帧才准备画面，不用固定秒数拦住快设备。
  requestAnimationFrame(()=>{if(s===state){state.first=true;app.dirty()}})
 }
 function adopt(q,guest){
  if(!s)start()
  if(!s||s.motion||s.film.busy)return null
  s.printOnly=!guest
  if(s.printOnly){
   app.scenery()
   s.trip=false
   s.names=$('Names').value='none'
  }
  Object.assign(s,{mode:'walk',fixed:{...q.view},tripod:{...q.view},guest,model:q.model,edit:q.edit,ratio:q.aspect,sky:q.sky,
   pro:Object.keys(q.edit).some(k=>k!=='focus'&&q.edit[k]!==defaults[k]),zoom:1})
  s.count=0;$('Count').hidden=true
  relax()
  drawer();adjust.tune();adjust.sky();sync();info()
  return s
 }
 function end(){
  if(!s)return
  s.film.stop()
  progress('')
  s.ended=true
  relax();group.clear(s);pointer=null
  const viewer=app.viewer()
  if(viewer)viewer.finder=null
  s.glass.dispose()
  s=null
  actors.setPhoto(null)
  if(!room.active())actors.clear()
  box().hidden=true;document.body.classList.remove('meetFraming')
  if(gallery.visible)gallery.close()
  app.light(null)
  app.finish()
 }
 function zoom(scale){
  if(s.guest||s.mode==='peer'&&!s.fixed)return
  s.zoom=limit(s.zoom*scale,.34,2.6)
  if(s.fixed)s.fixed.fov=limit(s.tripod.fov*s.zoom,12,112)
  sync()
 }
 stage.onpointerdown=e=>{
  if(!s||pointer||e.button!==0)return
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,angle:s.fixed?.yaw??s.angle,h:s.fixed?.pitch??s.elevation}
  stage.setPointerCapture(e.pointerId)
 }
 stage.onpointermove=e=>{
  if(!pointer||pointer.id!==e.pointerId||!s||s.guest||!s.fixed&&s.mode==='peer')return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  if(!pointer.drag&&Math.hypot(dx,dy)<5)return
  pointer.drag=true
  if(s.fixed||s.mode==='walk'){
   const k=(s.fixed||s.last)?.fov*Math.PI/180/$('Bounds').offsetHeight||.002
   if(s.fixed){
    s.fixed.yaw=pointer.angle+dx*k;s.fixed.pitch=angle(pointer.h+dy*k)
   }else{
    s.angle=pointer.angle+dx*k;s.elevation=angle(pointer.h+dy*k)
   }
  }else{
   s.angle=pointer.angle-dx*Math.PI*2/innerWidth
   s.elevation=limit(pointer.h+dy*3/innerHeight,-.95,1.3)
  }
  app.dirty()
 }
 stage.onpointerup=e=>{
  if(!pointer||pointer.id!==e.pointerId||!s||pointer.drag)return
  const r=$('Bounds').getBoundingClientRect()
  const x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height
  if(x>=0&&x<=1&&y>=0&&y<=1)adjust.focus(x,y)
  drawer()
 }
 stage.onlostpointercapture=e=>{if(pointer?.id===e.pointerId)pointer=null}
 stage.onwheel=e=>{if(s){e.preventDefault();zoom(Math.exp(e.deltaY*.001))}}
 $('Exit').onclick=end
 function position(mode){
  if(!s||s.fixed||!s.trip||s.model!=='phone')return
  relax();pointer=null
  messageUntil=0;s.mode=mode
  reset();info();app.dirty()
 }
 $('Flip').onclick=()=>position(s.mode==='front'?'walk':'front')
 $('Mode').onchange=e=>position(e.target.value)
 $('Peer').onchange=e=>{s.peer=Number(e.target.value);sync();info()}
 $('Npc').onclick=app.toggleNPCs
 $('Names').onchange=e=>{s.names=e.target.value;sync()}
 $('Timer').onchange=()=>{s.count=0;$('Count').hidden=true}
 $('Reset').onclick=reset
 $('Near').onclick=()=>zoom(.85);$('Far').onclick=()=>zoom(1/.85)
 $('Ratio').onchange=e=>{s.ratio=Number(e.target.value)||0;sync()}
 $('Thirds').onchange=e=>{$('Grid').hidden=!e.target.checked}
 for(const b of $('Cameras').children)b.onclick=()=>{
  if(s.model===b.dataset.camera)return
  relax();pointer=null
  messageUntil=0;s.model=b.dataset.camera
  s.shutter=s.previousShot=null
  if(s.model!=='phone'&&s.mode!=='walk'){
   s.mode='walk'
   if(!s.fixed)reset()
  }
  sync();info();app.dirty()
 }
 $('Tripod').onclick=()=>lock(!s.fixed)
 // 固定机位后只调整自己的朝向，房主与入镜同学各自控制。取景方向由相机独立保存。
 function turn(side){
  if(!s?.fixed||!s.trip)return
  const p=me(),v=s.fixed
  if(!p?.site)return
  if(p.mode===1||p.mode===2){inform('先走一步起身，再转身。');return}
  if(!side&&Math.hypot(p.x-v.x,p.z-v.z)<.15){inform('先往前走几步，站进画面里。');return}
  app.turn(side?p.yaw+side*Math.PI/12:Math.atan2(p.x-v.x,p.z-v.z))
  if(!room.active())actors.update(new Map([[0,room.sample()]]),0)
 }
 $('TurnLeft').onclick=()=>turn(1)
 $('TurnRight').onclick=()=>turn(-1)
 $('Face').onclick=()=>turn(0)
 $('Center').onclick=()=>{
  const p=me(),v=s.fixed
  if(!v||!p?.site)return
  const dx=v.x-p.x,dz=v.z-p.z
  v.yaw=Math.atan2(dx,dz);v.pitch=angle(Math.atan2(p.y+1.03-v.y,Math.hypot(dx,dz)))
  s.tripod={...v};reset();drawer()
 }
 function saveLatest(){
  if(latest)takeFiles([latest],inform).catch(e=>inform(e.message))
 }
 $('Download').onclick=saveLatest
 if(handheld())holdPhoto($('Shelf'),()=>{
  const item=latest
  if(!s||s.motion||!item||video(item))return
  return ()=>{if(s&&!s.motion&&item===latest&&!gallery.visible)saveLatest()}
 })
 $('Shelf').onclick=()=>{
  if(s.motion)return
  relax();s.count=0;$('Count').hidden=true;$('Saved').hidden=true
  gallery.open({post:postPhoto,change:image})
 }
 $('Snap').onclick=()=>{
  const n=+$('Timer').value
  if(s.film.busy)return
  $('Saved').hidden=true
  if(!n)s.film.snap(s)
  else if(s.count){s.count=0;$('Count').hidden=true}
  else{s.count=performance.now()+n*1000;$('Count').hidden=false;$('Count').textContent=n;drawer()}
 }
 $('Movie').onclick=async()=>{
  const old=s
  s.count=0;$('Count').hidden=true
  $('Saved').hidden=true
  if(!s.motion)s.frozen=s.aspect
  await s.film.record(s)
  if(s===old){info();sync()}
 }
 function relax(){
  down.clear();stick=null
  $('Stick').firstElementChild.style.transform=''
 }
 function hold(e){
  if(stick?.id!==e.pointerId)return
  const b=$('Stick').getBoundingClientRect()
  const dx=e.clientX-b.x-b.width/2,dz=e.clientY-b.y-b.height/2,m=Math.max(b.width*.32,Math.hypot(dx,dz))
  stick.x=dx/m;stick.z=dz/m
  $('Stick').firstElementChild.style.transform='translate('+stick.x*b.width*.32+'px,'+stick.z*b.height*.32+'px)'
 }
 $('Stick').onpointerdown=e=>{
  if(!s||stick||!movable()||e.button!==0)return
  $('Stick').setPointerCapture(e.pointerId)
  stick={id:e.pointerId};hold(e)
 }
 $('Stick').onpointermove=hold
 $('Stick').onlostpointercapture=e=>{if(stick?.id===e.pointerId)relax()}
 addEventListener('blur',relax)
 addEventListener('resize',()=>{if(s){bounds();app.dirty()}})
 function painted(){
  if(!s)return
  if(s.opening){
   const state=s
   state.opening=false
   info()
   // 先显示取景画面。翻过一次的相册已有封面，不必为每次按相机重新读全本缩略图。
   if(!latest)listPhotos().then(list=>{if(s===state&&!latest)image(list[0])}).catch(()=>{})
  }
  if(s.fixed&&s.trip)guideDial($('Map'),s.fixed,me(),s.aspect)
  s.film.paint()
 }
 function step(dt,now){
  if(gallery.visible||!s.first)return false
  if(s.count){
   const n=Math.ceil((s.count-now)/1000)
   if(n<=0){s.count=0;$('Count').hidden=true;s.film.snap(s)}
   else $('Count').textContent=n
  }
  if(movable()){
   const press=(a,b)=>Number(down.has('Key'+a)||down.has('Arrow'+b))
   const x=press('D','Right')-press('A','Left')+(stick?.x||0)
   const z=press('S','Down')-press('W','Up')+(stick?.z||0)
   const yaw=s.fixed?.yaw??(s.last?s.last.yaw+(s.mode==='front'?Math.PI:0):me().yaw)
   app.move(x,z,yaw,dt,!s.fixed)
   if((x||z)&&!room.active())actors.update(new Map([[0,room.sample()]]),0)
  }
  if(s.motion||s.shutter)app.dirty()
  if(now>s.ring)$('Focus').hidden=true
  if(now>s.clock+190){info();s.clock=now}
  group.tick(s,now)
 }
 function key(e){
  if(!s)return false
  if(gallery.visible||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return true
  // 切换倒计时或昵称后焦点仍在下拉框。保留方向键选项导航，字母键继续走位。
  const toolbar=e.target===$('Timer')||e.target===$('Names')
  const nav=!e.target.isContentEditable&&!e.target.matches?.('input,textarea,select')
  if(!e.repeat&&e.code==='Escape'){
   e.preventDefault()
   if(box().querySelector('.fcPanel:not([hidden])'))drawer()
   else if(s.count){s.count=0;$('Count').hidden=true}
   else if(s.motion)s.film.stop()
   else end()
  }else if(!e.repeat&&e.shiftKey&&e.code==='KeyN'&&!s.printOnly&&(nav||toolbar)){
   e.preventDefault();app.toggleNPCs()
  }else if(!e.repeat&&e.code==='KeyP'){e.preventDefault();$('Snap').click()}
  else if(s.fixed&&s.trip&&(nav||toolbar)&&['KeyZ','KeyX','KeyY'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat)turn(e.code==='KeyY'?0:e.code==='KeyZ'?1:-1)
  }
  else if(((nav||toolbar)&&/^Key[WASD]$/.test(e.code))||(nav&&/^Arrow(Up|Down|Left|Right)$/.test(e.code))){
   if(movable()){
    e.preventDefault();down.add(e.code)
   }else if(!s.fixed&&s.model==='slr'&&s.trip&&!e.repeat&&/^Key[WASD]/.test(e.code)){
    inform('单反先点固定，再走进画面。')
   }else if(!s.fixed&&s.mode!=='peer'&&e.code.startsWith('Arrow')){
    e.preventDefault()
    if(e.code==='ArrowLeft'||e.code==='ArrowRight')s.angle+=e.code==='ArrowLeft'?.12:-.12
    else zoom(e.code==='ArrowUp'?.94:1.06)
    app.dirty()
   }
  }
  return true
 }
 addEventListener('keyup',e=>down.delete(e.code))
 function scenery(q){
  if(s||!app.allowed()||q.site!==app.site())return
  if(adopt(q,null))inform('已重绘随信风景。按快门可保存到本机。')
 }
 return {start,end,key,scenery,active:()=>!!s,view,step,painted,gallery,
  receive:group.receive,clear:()=>{end();group.cancel()},notice:inform}
}
