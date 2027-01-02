// 随身手机只组织入口。地图、相机、联机和寄语继续使用校园本身的功能。
import {chassis} from './case.js'
import {pi,markArt,weatherArt} from './icons.js'
import {mountApps} from './apps.js'
import {campusShelf} from './shelf.js'

export function mountPocket(api){
 const by=id=>document.getElementById(id)
 const apps=[
  ['places','地图出行'],['floors','进教学楼','B'],['shot','相机','P'],['gallery','图库'],
  ['friendsBtn','同学录','N'],['meet','联机','U'],['campusBoard','校友信箱'],['idBtn','校牌','I'],
  ['openViews','校园影像','J'],['tour','自动导览','G'],['festival','百年校庆','C'],['help','设置','?']
 ]
 const views=[
  ['mode','walk','步行漫游'],['perspective','user','切换人称'],['time','sun','天气时间'],
  ['zoomin','zoomin','放大'],['zoomout','zoomout','缩小'],['north','north','朝北'],
  ['home','home','回到校门'],['tag','tag','地点标注'],['hideView','hide','隐藏界面'],
  ['full','full','全屏'],['edit','user','我的形象'],['help','gear','设置']
 ]
 const keys={KeyM:'atlas',KeyV:'mode',KeyY:'perspective',KeyH:'hideView',KeyL:'tag',KeyF:'full',KeyR:'home',KeyT:'time',Digit1:'old',Digit2:'new',Slash:'help',Equal:'zoomin',Minus:'zoomout'}
 for(const [id,,key] of apps)if(key&&key!=='?')keys['Key'+key]=id
 const crest='<svg class="pkSeal" aria-hidden="true"><use href="#badge"/></svg>'
 const button=(id,content,desc='',attr='')=>'<button type="button" data-run="'+id+'" '+(desc?'title="'+desc+'" aria-label="'+desc+'" ':'')+attr+'>'+content+'</button>'
 const badges={places:'M',mode:'V',perspective:'Y',time:'T',zoomin:'+',zoomout:'−',home:'R',tag:'L',hideView:'H',full:'F'}
 for(const [id,,key] of apps)if(key)badges[id]=key
 const cap=k=>'<kbd aria-hidden="true">'+k+'</kbd>'
 const aboutKey=id=>badges[id]?'data-key="'+badges[id]+'" aria-keyshortcuts="'+({zoomout:'-',zoomin:'=',help:'/'}[id]||badges[id])+'"':''
 const held=document.createElement('nav')
 held.id='pkDock'
 held.setAttribute('aria-label','随身工具')
 held.innerHTML=button('phone',pi('phone')+'<span>手机</span><kbd>Tab</kbd>','打开校园手机  Tab / O','id="pkPhone" aria-haspopup="dialog" aria-controls="pkScreen" aria-keyshortcuts="Tab O" aria-expanded="false"')+button('shot',pi('camera')+'<span>拍照</span>'+cap('P'),'校园相机  P',aboutKey('shot'))
 by('bar').after(held)
 const status=document.createElement('div')
 status.id='pkInfo'
 const floor=by('localFloor'),origin=document.createComment('楼层操作')
 floor.before(origin)
 status.innerHTML='<div class="pkLocation">'+
  button('atlas','<canvas id="pkMap" aria-hidden="true"></canvas><span>'+pi('map')+'<span>展开地图</span>'+cap('M')+'</span>','展开地图，查看位置和朝向  M','id="pkOpenMap" '+aboutKey('places')+' aria-haspopup="dialog" aria-controls="atlas"')+
  button('floors','<b id="pkPlace"></b><small>'+crest+'<span id="pkSite"></span><span class="pkFast">'+pi('walk')+'快速步行</span>'+cap('B')+'</small>','快速步行，选楼层和房间  B','id="pkWalk" '+aboutKey('floors')+' aria-haspopup="dialog" aria-controls="levels"')+'</div>'+
  button('duty','<i aria-hidden="true"></i><span>校园值班室</span><small>校园值班室</small>','校园值班室，查看进出记录','id="pkDuty" aria-haspopup="dialog" aria-controls="campusDuty"')
 const tools=document.createElement('div')
 tools.id='pkTools'
 tools.innerHTML=button('time','<i id="pkTimeIcon"></i><span id="pkClock"></span><small id="pkSync"></small>'+cap('T'),'校园天气与时间','id="pkTime" aria-controls="clockPanel" aria-expanded="false" '+aboutKey('time'))+
  '<i></i>'+button('mode','','','id="pkMode" '+aboutKey('mode'))+
  '<i></i>'+button('full','','全屏','id="pkFull" '+aboutKey('full'))
 const quickTime=tools.querySelector('#pkTime'),mode=tools.querySelector('#pkMode')
 const hints=document.createElement('button')
 hints.id='pkHints';hints.type='button';hints.dataset.run='keys'
 hints.setAttribute('aria-label','查看全部键盘快捷键')
 hints.setAttribute('aria-keyshortcuts','/')
 by('ui').append(status,tools,hints)
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
  if(tools.offsetWidth)status.style.setProperty('--tools-space',(tools.offsetWidth+10)+'px')
 }).observe(tools)
 const scr=document.createElement('dialog')
 scr.id='pkScreen'
 scr.setAttribute('aria-labelledby','pkTitle')
 const cover='<div class="pkBack" aria-hidden="true"><div class="pkLens"><i></i><i></i><i></i><em></em></div><div class="pkOuter pkArt">'+crest+'<b class="pkWhen"></b><span class="pkDate"></span></div></div>'
 const picture='<div class="pkPicture pkArt"><div class="pkWord">'+crest+'<em class="schoolInk">江西省大余中学</em></div>'+
  button('time','<b class="pkWhen"></b><span class="pkDate"></span><i id="pkSky" aria-hidden="true"></i><small id="pkWeather"></small>','天气、季节与时间')+
  button('places',pi('loc')+'<span id="pkHere"></span>'+pi('arrow'),'查看所在位置')+'</div>'
 const left='<section class="pkLeaf" aria-label="现在的校园">'+chassis('left')+'<div class="pkInside">'+picture+
  '<div class="pkShort">'+button('across',pi('bike')+'<span id="pkAcross"></span>'+pi('arrow'),'在地图里查看跨校路线')+
  button('views',pi('view')+'视图')+'</div></div>'+cover+'</section>'
 const right='<section class="pkRight">'+chassis('right')+'<div class="pkInside"><div class="pkHead">'+
  button('back',pi('back'),'返回校园应用','id="pkBack" hidden')+
  '<h2 id="pkTitle">校园应用</h2>'+button('showMotion','开启动画','系统正减少动态效果。单独开启校园手机与骑行动画，并重播展开过程','id="pkMotionOffer" hidden')+button('shelf',pi('book')+'资料馆','打开资料馆','id="pkShelf"')+button('close',pi('close'),'收起手机  Esc','id="pkClose" autofocus')+'</div>'+
  '<div id="pkApps" class="pkGrid">'+apps.map(([id,name,key])=>button(id,markArt(id)+'<span>'+name+'</span>',name+(key?'  '+key:''),aboutKey(id))).join('')+'</div>'+
  '<div id="pkViews" class="pkGrid" hidden>'+views.map(([id,icon,name])=>button(id,pi(icon)+'<span>'+name+'</span>',name,aboutKey(id))).join('')+'</div>'+
  '<div class="pkFoot">'+button('mode',pi('walk')+'<span></span>'+cap('V'))+'<i></i>'+button('perspective',pi('user')+'<span></span>'+cap('Y'))+'</div></div></section>'
 scr.innerHTML='<div class="pkLift"><div class="pkHinge">'+chassis('phone')+right+left+'</div></div>'
 document.body.append(scr)
 let previousLock=false,page='apps',lastFrame=0,layout='classic'
 const lift=scr.querySelector('.pkLift')
 const flip=(on)=>{by('pkPhone').setAttribute('aria-expanded',String(on))}
 const systemReduce=matchMedia('(prefers-reduced-motion: reduce)')
 // 没有偏好时默认开启。沿用旧存档的 false 表示主动关闭，只有 auto 才跟随系统。
 const motion=by('pocketMotion')
 const minimal=()=>motion.value==='off'||(motion.value==='auto'&&(systemReduce.matches||api.still()))
 function syncMotion(){
  document.body.dataset.pkMotion=motion.value
  by('pkMotionOffer').hidden=page!=='apps'||motion.value!=='auto'||!systemReduce.matches||api.still()
 }
 // 屏幕使用同一份竖屏应用。手、屏幕和触摸落点共用一组以 CSS 像素计的尺寸。
 let spot=null,grip=null,raised=1
 function inPalm(on){
  scr.classList.toggle('pkPalm',on)
  if(!on){
   grip=null;raised=1
   document.body.classList.remove('pkHolding','pkSeated')
   for(const key of ['x','y','size','tilt'])document.body.style.removeProperty('--grip-'+key)
   return
  }
  const w=innerWidth,h=innerHeight,portrait=h>w
  const width=Math.min(340,w*.64,h*(portrait?.302:w<1024?.342:.30))
  const x=w*(portrait?.515:.59),y=h*(portrait?.49:.50),tilt=.056
  grip={x,y,width,tilt}
  document.body.classList.toggle('pkSeated',api.seated())
  Object.entries({x:x+'px',y:y+'px',size:String(width/366),tilt:tilt+'rad'}).forEach(([key,value])=>document.body.style.setProperty('--grip-'+key,value))
 }
 // 与漫游共用一帧，手臂和屏幕按同一条弧线抬起，慢帧也不脱开。
 function liftHand(dt){
  if(!grip||raised>=1)return false
  raised=minimal()||api.still()?1:Math.min(1,raised+dt/.30)
  const rest=(1-raised)**3
  grip.y=innerHeight*((innerHeight>innerWidth?.49:.50)+.73*rest)
  grip.tilt=.056-.16*rest
  document.body.style.setProperty('--grip-y',grip.y+'px')
  document.body.style.setProperty('--grip-tilt',grip.tilt+'rad')
  return true
 }
 function atDoor(door){
  if(door===spot)return
  spot=door
  if(grip){forget();done(false,true);inPalm(false)}
  if(door)open()
 }
 const layoutForViewport=()=>{
  if(grip)inPalm(true)
  const tall=innerHeight>innerWidth*1.09
  const small=innerWidth<610&&innerHeight>=innerWidth*.9
  const screen=grip||tall||small?'phone':api.touch()?'wide':'fold'
  if(screen!==scr.dataset.shape){scr.dataset.shape=screen;settle()}
 }
 function setLayout(value){
  layout=['full','quick'].includes(value)?value:'classic'
  // 共用同一组上下楼和座位控件，切回经典布局时放回原处。
  if(layout==='quick')status.append(floor)
  else if(status.contains(floor))origin.after(floor)
  document.body.dataset.pk=layout
  by('pocketScheme').value=layout
  update()
 }
 by('pocketScheme').addEventListener('change',e=>setLayout(e.target.value))
 motion.addEventListener('change',()=>{syncMotion();if(minimal())settle()})
 const replace=(node,s)=>{if(node&&node.textContent!==s)node.textContent=s}
 const shelf=campusShelf({scr,api})
 const inside=mountApps({scr,api,button,minimal,shelf,leave:()=>done(false)})
 const online=by('friendsBtn'),phone=by('pkPhone')
 const meeting=scr.querySelector('#pkApps [data-run=meet]')
 const quickShot=held.querySelector('[data-run=shot]')
 let peers=''
 function updateRoom(){
  const count=online.classList.contains('meetOn')?online.dataset.count||'1':''
  if(count===peers)return
  peers=count
  for(const b of [phone,meeting]){
   if(count)b.dataset.count=count
   else delete b.dataset.count
   const text=(b===phone?'打开校园手机  Tab / O':'联机  U')+(count?'，同游中，'+count+' 人':'')
   b.title=text;b.setAttribute('aria-label',text)
  }
  replace(quickShot.querySelector('span'),'拍照')
  quickShot.setAttribute('aria-label',quickShot.title=(count?'校园相机，可同游合影':'校园相机')+'  P')
 }
 const runButtons=id=>scr.querySelectorAll('button[data-run="'+id+'"]')
 function syncFullscreen(){
  const pressed=by('full').getAttribute('aria-pressed')==='true',label=pressed?'退出全屏':'全屏'
  for(const b of [by('pkFull'),...runButtons('full')]){
   if(b.getAttribute('aria-pressed')===String(pressed))continue
   b.setAttribute('aria-pressed',String(pressed))
   b.setAttribute('aria-label',label);b.title=label+'  F'
   b.innerHTML=pi(pressed?'shrink':'full')+'<span>'+label+'</span>'+(b===by('pkFull')?cap('F'):'')
  }
 }
 syncFullscreen()
 // 保持提示和当前可用操作一致。尚未发现的彩蛋不在这里提前揭晓。
 function updateHints(){
  const fly=api.airborne(),walk=api.walk(),turn=api.locked()?['Esc','释放鼠标']:api.follows()?['单击','跟随鼠标']:['拖动','转向']
  const move=['WASD','移动'],fast=['Shift','加速']
  const rows=fly?[move,fast,['空格','上升'],['Q','下降'],['双击','落地'],turn]
   :api.seated()?[['E','起身'],['拖动','转向']]
   :api.still()?[['方向键','走一步'],['Z / X','转身'],['B','选楼层'],['E','互动']]
   :walk?[move,fast,['空格','跳跃'],['E','互动'],['Y','切换人称'],turn]
   :[['拖动','旋转'],['滚轮','缩放'],['双击',api.canFly()?'起飞':'步行'],['R','回到校门'],['B','选楼层'],['L','地点标注']]
  if(!fly&&walk&&api.canFly()&&!api.seated()&&!api.still())rows.push(['双击','起飞'],['B','选楼层'])
  rows.push(['H','隐藏界面'],['?','全部按键'])
  const html=rows.map(([k,txt])=>'<span>'+cap(k)+txt+'</span>').join('')
  if(hints.dataset.keys!==html){hints.innerHTML=html;hints.dataset.keys=html}
 }
 function update(){
  const ok=api.ready(),site=api.site(),old=site==='old'
  shelf.sync()
  const interactive=ok&&!api.blocked()
  held.hidden=tools.hidden=!interactive
  status.hidden=!interactive&&!api.guiding()
  if(!status.hidden&&layout==='quick'&&by('pkMap').offsetWidth)api.map(by('pkMap'))
  hints.hidden=!interactive||api.touch()||!by('clockPanel').hidden
  if(!ok||layout==='classic'&&!scr.open)return
  updateRoom()
  const current=by('miniName').textContent.trim()||(old?'建桂街':'庾岭大道')
  const title=by('time').dataset.clock||''
  const time=by('time').querySelector('small')?.textContent||''
  const label=old?'老校区':'新校区'
  if(by('pkPlace').textContent!==current||by('pkSite').textContent!==label){
   replace(by('pkPlace'),current);replace(by('pkSite'),label)
   const desc=label+' · '+current+'，快速步行，选择楼层和房间  B'
   by('pkWalk').setAttribute('aria-label',desc);by('pkWalk').title=desc
  }
  replace(by('pkClock'),time)
  const name=by('time').dataset.glyph||'sun',art=by('pkTimeIcon')
  if(art.dataset.glyph!==name){
   art.innerHTML=weatherArt(name).replace(/pkOrb|pkVapor/g,k=>k+'HUD')
   art.dataset.glyph=name
  }
  const synced=by('time').dataset.live==='true',tag=synced?'同步':'手动'
  replace(by('pkSync'),tag)
  const text='校园时间 '+title+(synced?'，同步现实时间':'，自定时间')+'，按 T 调整'
  quickTime.title=text;quickTime.setAttribute('aria-label',text)
  quickTime.setAttribute('aria-expanded',String(!by('clockPanel').hidden))
  if(!hints.hidden)updateHints()
  const walk=api.walk(),labelMode=walk?'返回鸟瞰':'步行漫游'
  if(mode.dataset.label!==labelMode){
   mode.dataset.label=labelMode
   scr.querySelector('.pkFoot [data-run=mode] svg').outerHTML=pi(walk?'air':'walk')
   mode.innerHTML=pi(walk?'air':'walk')+'<span>'+labelMode+'</span>'+cap('V')
  }
  if(!scr.open)return
  scr.dataset.site=site
  replace(by('pkApps').querySelector('[data-run=tour] span'),api.still()?'逐站看景':'自动导览')
  replace(by('pkAcross'),old?'骑行去新校区':'骑行去老校区')
  const [year,month,day]=api.moment().date.split('-').map(Number)
  const stamp=month+'月'+day+'日　星期'+'日一二三四五六'[new Date(year,month-1,day).getDay()]
  scr.querySelectorAll('.pkWhen').forEach(t=>replace(t,time))
  scr.querySelectorAll('.pkDate').forEach(t=>replace(t,stamp))
  const glyph=by('time').dataset.glyph||'sun',sky=by('pkSky')
  if(sky.dataset.glyph!==glyph){sky.innerHTML=weatherArt(glyph);sky.dataset.glyph=glyph}
  replace(by('pkWeather'),title.replace(time,'').trim().replace(/ +/g,' · '))
  replace(by('pkHere'),label+' · '+current)
  for(const b of runButtons('mode'))replace(b.querySelector('span'),labelMode)
  for(const b of runButtons('perspective')){
   b.hidden=!walk||by('perspective').hidden
   replace(b.querySelector('span'),by('perspective').textContent.trim())
  }
  for(const b of runButtons('tag'))replace(b.querySelector('span'),by('tag').getAttribute('aria-pressed')==='true'?'隐藏标注':'显示标注')
  for(const id of ['idBtn','friendsBtn','festival','meet','edit']){
   const disabled=by(id==='edit'?'personalSettings':id==='meet'?'friendsBtn':id)?.hidden
   for(const b of runButtons(id)){
    b.disabled=!!disabled
    if(id==='festival'){
     b.setAttribute('aria-pressed',by('festival').getAttribute('aria-pressed')||'false')
     const name=old?'百年校庆':'成人礼'
     replace(b.querySelector('span'),b.getAttribute('aria-pressed')==='true'?old?'结束校庆':'结束典礼':name)
     b.title=by('festival').title
     b.setAttribute('aria-label',name+'  C')
    }
   }
  }
 }
 function refresh(){
  if(!lastFrame)lastFrame=requestAnimationFrame(()=>{lastFrame=0;update()})
 }
 function show(name,focus){
  page=name
  syncMotion()
  by('pkApps').hidden=name!=='apps';by('pkViews').hidden=name!=='views'
  by('pkBack').hidden=name==='apps'
  replace(by('pkTitle'),name==='apps'?'校园应用':'视图与操作')
  if(focus)(name==='apps'?runButtons('views')[0]:by('pkBack')).focus({preventScroll:true})
 }
 let fallback=0,playback=0
 function stopMotion(){
  clearTimeout(fallback)
  cancelAnimationFrame(playback)
  playback=0
 }
 function done(resume=true,walking=false){
  stopMotion()
  scr.removeAttribute('data-phase')
  if(!scr.open)return
  tabStart=null
  scr.close();inside.reset();flip(false)
  document.body.classList.remove('pkInHand','pkHolding')
  inPalm(false)
  const lock=previousLock
  previousLock=false
  api.finish(resume&&lock,walking)
  refresh()
 }
 function settle(){
  stopMotion()
  if(scr.dataset.phase==='out')done()
  else scr.removeAttribute('data-phase')
 }
 function play(which){
  if(grip)return
  stopMotion()
  if(minimal()){if(which==='out')done();else settle();return}
  scr.dataset.phase=which
  // 刚进校时，首帧上传模型可能耗掉整段动画。按实际绘制的帧推进同一组关键帧，
  // 每帧最多前进 48 ms，让慢机器也能看到外屏、翻折和展开。收起仍可立即打断。
  if(which==='in'&&scr.getAnimations){
   const tracks=scr.getAnimations({subtree:true}).filter(a=>/^(pk|pc).*In$/.test(a.animationName))
   const main=tracks.find(a=>a.effect?.target===lift)
   if(main){
    const end=main.effect.getComputedTiming().endTime
    for(const a of tracks){a.pause();a.currentTime=0}
    let prev=null,t=0
    const advance=now=>{
     if(!scr.open||scr.dataset.phase!=='in')return
     if(prev!==null)t+=Math.max(0,Math.min(48,now-prev))
     prev=now
     if(t>=end||main.playState==='finished'||main.playState==='idle'){settle();return}
     for(const a of tracks)if(a.playState!=='idle'&&a.playState!=='finished')a.currentTime=t
     playback=requestAnimationFrame(advance)
    }
    playback=requestAnimationFrame(advance)
    fallback=setTimeout(settle,4800)
    return
   }
  }
  fallback=setTimeout(settle,which==='out'?430:1000)
 }
 // 打开独立窗口时暂时收起手机，保留应用、焦点和滚动位置。真正出发时清空返回路径。
 const trail=[]
 let restoring=0,revising=false
 function remember(dialog){
  const focus=document.activeElement
  const offsets=[dialog,...dialog.querySelectorAll('*')].filter(n=>n.scrollTop||n.scrollLeft)
   .map(n=>[n,n.scrollTop,n.scrollLeft])
  trail.push({dialog,focus,offsets})
  dialog.close()
 }
 function forget(){
  if(!trail.length)return
  trail.length=0;previousLock=false;inside.reset()
  if(grip&&!scr.open)inPalm(false)
 }
 function deeper(id,action){
  const dialog=by(id)
  if(trail.length&&dialog.open)remember(dialog)
  else dialog.close()
  action()
 }
 function resume(){
  restoring=0
  if(revising||!trail.length||!by('clockPanel').hidden||document.querySelector('dialog[open]'))return
  if(!api.ready()||api.blocked()){forget();return}
  const {dialog,focus,offsets}=trail.pop()
  if(dialog===scr){
   api.begin();layoutForViewport()
   document.body.classList.add(grip?'pkHolding':'pkInHand')
   flip(true)
  }
  if(dialog===scr&&grip)dialog.show()
  else dialog.showModal()
  if(dialog===scr){update();inside.refreshSettings();inside.resize()}
  if(dialog.contains(focus)&&focus.offsetWidth)focus.focus({preventScroll:true})
  for(const [node,y,x] of offsets){node.scrollTop=y;node.scrollLeft=x}
 }
 function afterChild(){
  if(trail.length&&!restoring)restoring=requestAnimationFrame(resume)
 }
 function suspend(){
  settle()
  inside.pause();remember(scr);flip(false)
  document.body.classList.remove('pkInHand')
  api.finish(false)
 }
 document.addEventListener('close',afterChild,true)
 new MutationObserver(afterChild).observe(by('clockPanel'),{attributes:true,attributeFilter:['hidden']})
 function open(){
  if(scr.open||!api.ready()||api.blocked())return
  forget()
  const insideDoor=api.handTaken?.()
  inPalm(!!insideDoor?.closed)
  if(grip){spot=insideDoor;raised=0}
  previousLock=api.locked()
  scr.classList.toggle('pkKeyboard',!api.touch())
  api.begin()
  layoutForViewport()
  show('apps')
  if(grip){liftHand(0);scr.show();by('view').focus({preventScroll:true})}
  else scr.showModal()
  document.body.classList.add(grip?'pkHolding':'pkInHand')
  flip(true)
  update()
  play('in')
 }
 function close(){
  if(!scr.open)return
  if(scr.dataset.riding==='loading'){inside.reduce();return}
  if(grip||scr.dataset.phase==='in'||scr.dataset.phase==='out'||previousLock){done();return}
  inside.pause()
  play('out')
 }
 lift.addEventListener('animationend',e=>{
  if(e.target===lift&&scr.dataset.phase&&e.animationName.endsWith(scr.dataset.phase==='in'?'In':'Out'))settle()
 })
 function back(){
  if(scr.dataset.riding==='loading'){inside.reduce();return}
  if(inside.back())return
  if(page!=='apps')show('apps',true)
  else close()
 }
 scr.addEventListener('cancel',e=>{e.preventDefault();back()})
 scr.addEventListener('click',e=>{if(e.target===scr)close()})
 function act(id){
  if(scr.dataset.riding==='loading'&&id!=='skip')return
  if(id==='keys'){api.shortcuts();return}
  if(id==='duty'){api.duty();return}
  if(id==='phone'){open();return}
  if(id==='showMotion'){
   motion.value='on'
   motion.dispatchEvent(new Event('change',{bubbles:true}))
   by('pkClose').focus({preventScroll:true})
   play('in')
   return
  }
  if(id==='close'){close();return}
  if(id==='back'){back();return}
  if(scr.dataset.phase==='out')return
  if(id==='views'){settle();if(scr.open)show('views',true);return}
  if(['places','across','campusBoard','help','shelf'].includes(id)){
   const wasOpen=scr.open
   if(!wasOpen)open()
   if(!scr.open)return
   if(wasOpen)settle()
   inside.show(id==='across'?'path':id)
   if(id==='campusBoard')api.welcomeMail?.(()=>{
    if(!scr.open||scr.dataset.app!==id||scr.dataset.phase==='out')return
    act('mail-welcome')
   })
   return
  }
  if(id==='old'||id==='new'){
   if(id!==api.site())inside.show('path')
   return
  }
  if(inside.handle(id))return
  if(id.startsWith('page-')){settle();shelf.open(id.slice(5));return}
  const child=id.startsWith('mail-')||['meet','friendsBtn','edit','replay','manual','source','gallery','atlas','floors','openViews','time'].includes(id)
  if(scr.open){if(child)suspend();else done(false)}
  if(id==='meet')api.meet()
  else if(id==='friendsBtn')api.friends()
  else if(id==='edit'||id==='replay'){
   // 有证件照时要先解码再打开签收页，期间手机的 close 事件不能提前消费返回路径。
   revising=true
   api.revise(id==='replay').finally(()=>{revising=false;afterChild()})
  }
  else if(id==='manual')api.help()
  else if(id==='source')api.help(1)
  else if(id==='gallery')api.gallery()
  else if(id.startsWith('mail-'))api.mail(id.slice(5))
  else by(id==='atlas'?'places':id)?.click()
  afterChild();refresh()
 }
 const handle=e=>{
  const b=e.target.closest('button[data-run]')
  if(!b||b.disabled)return
  e.preventDefault();e.stopPropagation()
  act(b.dataset.run)
 }
 for(const n of [held,status,tools,hints,scr])n.addEventListener('click',handle)
 // 只在漫游画面接管 Tab。用 Tab 打开后可原键收起，一旦操作手机就恢复焦点导航。
 let tabStart=null
 scr.addEventListener('pointerdown',()=>{tabStart=null},true)
 function keyboard(e){
  if(scr.open&&!scr.contains(e.target)&&document.querySelector('dialog[open]:not(#pkScreen)'))return
  if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return
  const code=e.code
  const tab=code==='Tab'&&!e.shiftKey
  const toggle=code==='KeyO'||(tab&&(api.locked()||e.target===document.body||e.target===by('view')))
  const putAway=tab&&e.target===tabStart
  if(!e.repeat)tabStart=null
  if(!scr.open){
   if(!toggle||!api.ready()||api.blocked()||!by('clockPanel').hidden)return
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){open();if(tab&&scr.open)tabStart=document.activeElement}
   return
  }
  if(grip&&['KeyW','KeyA','KeyS','KeyD','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(code))return
  // Tab 留给焦点导航，其他漫游热键不透传。应用快捷键可跳过展开动作。
  e.stopImmediatePropagation()
  if(code==='Tab'){
   if(putAway||grip&&toggle){e.preventDefault();if(!e.repeat)close()}
   else scr.classList.add('pkKeyboard')
   return
  }
  const skip=scr.dataset.phase==='in'&&(code==='Space'||code==='Enter')
  if(!toggle&&!skip&&code!=='Escape'&&!keys[code])return
  e.preventDefault()
  if(e.repeat)return
  if(skip){settle();return}
  if(toggle){close();return}
  if(code==='Escape'){back();return}
  const id=keys[code]
  if(by(id)?.hidden&&['festival','idBtn','friendsBtn','perspective'].includes(id))return
  act(id)
 }
 window.addEventListener('keydown',keyboard,true)
 document.addEventListener('close',refresh,true)
 window.addEventListener('resize',()=>{layoutForViewport();inside.resize();refresh()})
 systemReduce.addEventListener?.('change',()=>{
  syncMotion();inside.refreshSettings()
  if(minimal()){settle();inside.reduce()}
 })
 window.addEventListener('pagehide',()=>{forget();if(scr.open)done(false)})
 const observer=new MutationObserver(refresh)
 observer.observe(by('time'),{attributes:true,attributeFilter:['data-live'],childList:true,subtree:true,characterData:true})
 for(const id of ['miniName','perspective','mode'])observer.observe(by(id),{childList:true,subtree:true,characterData:true})
 for(const id of ['loading','issue','clockPanel','levels','atlas','about','club','postOffice','idBtn','festival','friendsBtn','mlStage','photoAlbum','pkScreen']){
  const el=by(id);if(el)observer.observe(el,{attributes:true,attributeFilter:['open','hidden','aria-pressed','data-count','class']})
 }
 observer.observe(document.body,{attributes:true,attributeFilter:['class']})
 layoutForViewport()
 syncMotion()
 setLayout(api.review?'classic':by('pocketScheme').value)
 return {dismiss:()=>{spot=null;forget();done(false);inPalm(false)},atDoor,liftHand,hand:()=>grip,active:()=>scr.open&&!grip,forget,deeper,refresh,syncFullscreen}
}
