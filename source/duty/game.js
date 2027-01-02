import {fromHost} from '../host.js'
import {mountBoard} from './desk.js'
import {areaNumber} from './zones.js'
import {number} from './public.js'
import {tellDesk,inCampus,recordEvent,rememberHere} from './pulse.js'
import {notebook,walkClock} from './notebook.js'
import {makeSouvenir} from './souvenir.js'

export function campusDuty(api){
 const dialog=document.createElement('dialog'),holder=document.createElement('div')
 dialog.id='campusDuty'
 dialog.setAttribute('aria-label','校园值班室')
 dialog.append(holder)
 document.body.append(dialog)
 let mode='unknown',board=null,reply=false,entered=false,startup=null,stamp=0,stale=0
 const hosted=inCampus()
 const local=hosted?null:notebook(navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl)
 const clock=local&&walkClock(local)
 // 独立文件与离线场景仅在当前设备计时。沙箱内没有存储权限时仍可查看这次漫游。
 if(local){
  rememberHere(id=>{if(entered&&!document.hidden)local.event(Date.now(),id)})
  addEventListener('storage',e=>local.storage(e))
  addEventListener('pagehide',()=>clock(false))
  document.addEventListener('visibilitychange',()=>clock(entered&&!document.hidden))
 }
 function requestBook(op='read'){
  if(local){
   clock(entered&&!document.hidden)
   local.option(op)
   board?.book(local.snapshot(Date.now()))
  }else tellDesk('journal',op)
 }
 let lastPlace=null
 function position(site,foot){
  if(!entered||document.hidden)return
  const place=foot?areaNumber(site,foot.x,foot.z)||(site==='old'?-1:-2):0
  if(local)clock(true,place)
  else if(place!==lastPlace){tellDesk('area',place);lastPlace=place}
 }
 function badge(n){
  const button=document.getElementById('pkDuty')
  if(!button)return
  const available=Number.isSafeInteger(n)&&n>=0
  const title=available?'此刻有 '+number(n)+' 位校友正在校园里散步':'校园值班室'
  button.querySelector('span').textContent=title
  button.querySelector('small').textContent=available?number(n)+' 人在校':title
  button.classList.toggle('connected',available)
  button.title=available?title+'，打开校园值班室':title+'，查看进出记录'
  button.setAttribute('aria-label',button.title)
 }
 if(hosted){
  window.addEventListener('message',e=>{
   if(!fromHost(e))return
   if(e.data?.type==='dy:walkbook')return board?.book(e.data.book)
   if(e.data?.type!=='dy:duty-info')return
   if(!['on','off','protected'].includes(e.data.mode))return
   reply=e.data.admitted===true
   mode=e.data.mode
   board?.privacy()
   badge(e.data.online)
   clearTimeout(stale)
   stale=setTimeout(()=>badge(null),93000)
  })
  tellDesk('status')
 }
 function close(){
  if(!dialog.open)return
  dialog.close()
  clean()
 }
 function clean(){
  if(!board||dialog.open)return
  board.unmount()
  board=null
  api.finish()
 }
 function open(){
  if(dialog.open)return
  api.start()
  board=mountBoard(holder,{site:api.site(),close,requestBook,makeSouvenir,preference:()=>mode,change:on=>tellDesk('preference',on)})
  dialog.showModal()
  dialog.scrollTop=0
  board.focus()
  if(hosted)tellDesk('status')
 }
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('close',clean)
 // 主场景加载与校牌签收分开计时，阅读来信、选择造型的时间不计入渲染用时。
 function prepared(flat){
  if(startup!==null)return
  const now=performance.now()-(performance.getEntriesByName('admission-finished')[0]?.startTime||0)
  startup=flat?3:now<=3000?0:now<=10000?1:2
 }
 function admit(){
  if(startup===null)return
  if(entered)return
  entered=true
  const locate=()=>position(api.site(),api.position?.())
  if(local)clock(!document.hidden)
  if(api.position)setInterval(locate,350)
  if(local){locate();return}
  reply=false
  function notify(left){
   if(reply)return
   tellDesk('ready',startup)
   lastPlace=null
   if(api.position)locate()
   if(left)setTimeout(()=>notify(left-1),6000)
  }
  notify(3)
 }
 let previous=0,total=0,frames=0,measured=false
 function observe(now,moving,site,foot){
  if(!hosted||!entered||mode!=='on')return
  // 只有主动移动时累计连续渲染间隔，排除静止省电、看菜单和后台暂停。
  if(!measured){
   const dt=now-previous
   if(moving&&previous&&dt>0&&dt<=750){frames++;total+=dt}
   previous=moving?now:0
   if(total>=5000){if(frames*1000<18*total)recordEvent(4);measured=true}
  }
  if(!api.position&&now>=stamp){stamp=now+350;position(site,foot)}
 }
 return {open,active:()=>dialog.open,prepared,admit,observe,failed:()=>tellDesk('failed')}
}
