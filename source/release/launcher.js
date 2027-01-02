import {pointMeta,writeLocal} from '../returnPoint.js'
import {client} from './cache.js'
import {materials} from './materials.js'
import {segment} from './hydrate.cjs'
import {receivePersonal} from '../people/vault.js'
import {nextIndex,position as readingIndex} from '../people/leaf.js'
import {receiveMedia} from '../save-media.js'
import {receiveDraft} from '../community/draft.js'
const $=id=>document.getElementById(id)
const txt=(id,v)=>$(id).textContent=v
const hidden=(id,v)=>$(id).hidden=v
import {space} from '../storage.js'
const on=(id,f)=>$(id).onclick=f
const embedded=$('embedded')
const gate=window.dayuLoading
// 只导出空白的签收模板。外层控件和本机资料都不进入下载包。
const stream=/*<web>*/delivery||/*</web>*/null
const pkg=client(JSON.parse(embedded.textContent),!!stream)
let downloads,detected=null
embedded.textContent='<!--SIGNED_CONTENT-->'
const shell=/*<web>*/portableTemplate||/*</web>*/'<!doctype html>\n'+document.documentElement.outerHTML
 .replace(gate?.frame?.outerHTML||'','')
 .replace(/<div id="firstDesk"(?: hidden(?:="")?)? /,'<div id="firstDesk" hidden ')
embedded.remove()
const uncover=()=>$('firstDesk')?.remove()
const labels={scene:'双校区漫游',atlas:'老校区楼距图',role:'校园角色卡',guide:'影像对照'}
const decoder=new TextDecoder()
const controlsKey='dayu.control.v1'
let view='scene',pageToken=0,frames={},lastCheck=0,ready=false,pending=false
// 只有当前漫游页确认能从资料馆打开这些入口，才收起站点页签。老版本仍用原导航。
let phoneActive=false,boardFrame=null,boardReturn=null
function usePhone(on){
 phoneActive=on
 document.body.classList.toggle('phoneCampus',on&&view==='scene')
}
function sendBooks(){
 if(!ready||!phoneActive||!frames.scene)return
 const newer=$('versions').classList.contains('ready')
 const update=pkg.pin?'pin':!newer?'auto':pkg.latest.m.revision>pkg.current.m.revision?'idle':pending?'loading':'retry'
 frames.scene.contentWindow.postMessage({type:'dy:books',version:'v'+pkg.current.m.version,newer,update},'*')
}
function routeOf(raw){
 return typeof raw==='string'&&(/^[\w/-]{1,98}$/.test(raw)||/^(?:old|new)\/camera\/c1(?:\.-?[0-9a-z]{1,6}){20}$/.test(raw))?raw:''
}
function landing(){
 const key=routeOf(location.hash.slice(1))
 return key&&at(key)?[key,'']:['scene',key]
}
function at(k){return Object.prototype.hasOwnProperty.call(labels,k)}
function dataOf(v){
 const scheme=['touch','mouse','auto'].includes(v?.scheme)?v.scheme:'auto'
 const sensitivity=+v?.sensitivity,moveSpeed=+v?.moveSpeed
 return {...(['low','medium','high'].includes(v?.graphicsQuality)?{graphicsQuality:v.graphicsQuality}:{}),
  ...(['full','light','reduce'].includes(v?.sceneMotion)?{sceneMotion:v.sceneMotion}:{}),
  ...(['classic','full'].includes(v?.pocket)?{pocket:v.pocket}:{}),...(typeof v?.pocketMotion==='boolean'||v?.pocketMotion==='auto'?{pocketMotion:v.pocketMotion}:{}),...(v?.ambient===false?{ambient:false}:{}),scheme,moveSpeed:moveSpeed>=.5&&moveSpeed<=2.5?moveSpeed:1,viewMode:['still','classic'].includes(v?.viewMode)?v.viewMode:'stable',dragOnly:v?.dragOnly===true,sensitivity:sensitivity>=35&&sensitivity<=180?sensitivity:100}
}
function attributes(r){
 let controls
 try{controls=JSON.parse(localStorage.getItem(controlsKey))}catch{}
 const q=new URLSearchParams(location.search)
 const visit=q.get('walk')==='1'?'walk':q.get('still')==='1'||location.hash==='#still'?'still':''
 return '<meta name="dayu-host" content="launcher"><meta name="dayu-origin" content="'+location.origin+'"><meta name="dayu-media" content="3"><meta name="dayu-draw" content="1"><meta name="dayu-can-revise" content="1"><meta name="dayu-letter" content="'+(q.get('mail')==='1'?'1':'0')+'"><meta name="dayu-visit" content="'+visit+'"><meta name="campus-route" content="'+routeOf(r)+'"><meta name="dayu-controls" content="'+encodeURIComponent(JSON.stringify(dataOf(controls)))+'">'
}
// 保持漫游页的视角。外部出处由新窗口打开，不会在校牌所在的框内导航。
function links(){
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]')
  if(!a)return
  const href=a.getAttribute('href')
  if(!href)return
  if(href.startsWith('#')){
   const el=document.getElementById(href.slice(1))
   if(el){e.preventDefault();el.scrollIntoView({block:'start',behavior:'instant'})}
   return
  }
  if(/^(?:\.\/)?(?:scene|大余中学·双校区漫游[\d.]+)\.html(?:#|$)/i.test(href)){
   e.preventDefault()
   parent.postMessage({type:'dy:open',page:'scene',route:href.split('#')[1]||''},'*')
  }else if(href==='atlas.html'){
   e.preventDefault()
   parent.postMessage({type:'dy:open',page:'atlas'},'*')
  }else if(/^https:/.test(href)){a.target='_blank';a.rel='noopener noreferrer'}
 },true)
}
function put(k,source,r,resume){
 const f=document.createElement('iframe')
 f.title=labels[k];f.id='frame-'+k
 f.setAttribute('sandbox','allow-scripts allow-forms allow-downloads allow-pointer-lock allow-popups allow-popups-to-escape-sandbox')
 // srcdoc 的沙盒没有同源身份。让 allowfullscreen 单独授权，避免 Firefox 把裸 fullscreen 限在源站。
 f.setAttribute('allow','clipboard-write'+(k==='scene'?'; focus-without-user-activation':''))
 f.setAttribute('allowfullscreen','')
 f.referrerPolicy='no-referrer'
 const handoff=resume?.point?'<meta name="dayu-handoff" content="1"><meta name="dayu-clock" content="'+encodeURIComponent(JSON.stringify(resume.clock||{}))+'">':''
 const meta=attributes(r)+(k==='scene'?pointMeta(resume?.point)+handoff:'')
 const bridge='<script>('+links.toString()+')()</script>'
 let html=decoder.decode(source).replace(/<head\b[^>]*>/i,h=>h+meta)
 if(k==='scene'&&pkg.current.near)html=html.replace('<html ','<html data-near-campus ').replace('img-src data:', 'img-src https://dayucampus.github.io/dayu-campus/mobile/views/ data:')
 if(k!=='scene')html=html.replace(/<body\b[^>]*>/i,s=>s+bridge)
 if(k==='scene')f.addEventListener('load',()=>{
  if(!$('firstDesk')?.takeReceipt)uncover()
  else setTimeout(uncover,10500)
 },{once:true})
 f.srcdoc=html
 frames[k]=f
 $('pages').appendChild(f)
 return f
}
function wait(msg,again=false){
 hidden('standby',false)
 txt('message',msg);hidden('retry',!again);hidden('return',!again)
}
let savedBar=null
function storyMode(active){
 if(active){
  if(!savedBar)savedBar=[$('bar').hidden,$('expand').hidden]
  hidden('bar',true);hidden('expand',true)
 }else if(savedBar){
  hidden('bar',savedBar[0]);hidden('expand',savedBar[1]);savedBar=null
 }
}
async function openPage(k,r='',resume){
 if(!ready||!at(k))return
 storyMode(false)
 document.body.classList.remove('hudHidden')
 if(k!=='scene')uncover()
 view=k
 window.dayuAttendance?.(k==='scene')
 usePhone(phoneActive)
 const seq=++pageToken
 for(const btn of document.querySelectorAll('[data-page]'))btn.setAttribute('aria-pressed',String(btn.dataset.page===k))
 document.title='江西省大余中学 · '+labels[k]
 for(let f of Object.values(frames))f.hidden=true
 const pack=pkg.current
 let frame=frames[k]
 if(!frame){
  let data=pack.files[k]
  if(k==='guide'){
   wait('正在打开影像对照，约 '+(pack.m.files.guide.bytes/1048576).toFixed(1)+' MB')
   try{data=await pkg.guide(pack)}
   catch{
    if(seq===pageToken)wait('影像对照还没保存在本机。请联网重试，或先回校园。',true)
    return
   }
  }
  if(seq!==pageToken)return
  frame=put(k,data,r,resume)
 }else if(k==='scene'&&r){
  frame.contentWindow.postMessage({type:'dy:visit',route:routeOf(r)},'*')
 }
 hidden('standby',true);frame.hidden=false
 if(k==='scene'&&$('firstDesk')?.hidden!==false)frame.focus({preventScroll:true})
}
function receive(e){
 const k=Object.keys(frames).find(k=>frames[k]?.contentWindow===e.source)
 if(!k)return
 if(k==='scene'&&(e.origin==='null'||gate?.frame===frames.scene&&e.origin===location.origin)){
  if(view===k&&e.data?.type==='dy:save-media'){
   receiveMedia(e,frames.scene)
   return
  }
  if(e.data?.type==='dy:joined'){
   if(/^#(?:new|old)\/meet\/[a-f0-9]{48}$/.test(location.hash)){
    const url=new URL(location.href);url.hash=url.hash.split('/')[0]
    history.replaceState(history.state,'',url)
   }
   return
  }
  if(e.data?.type==='dy:pocket'&&typeof e.data.on==='boolean'){
   boardFrame=e.data.bulletin===true?e.source:null
   txt('historyLink',boardFrame?'历次更新':'历次更新 ↗')
   usePhone(e.data.on);sendBooks()
   return
  }
  if(view==='scene'&&e.data?.type==='dy:bulletin-back'&&boardReturn?.frame===e.source){
   const {top,link}=boardReturn
   boardReturn=null
   $('versions').click()
   link.focus({preventScroll:true})
   $('settings').scrollTop=top
   return
  }
  if(view==='scene'&&e.data?.type==='dy:book'&&phoneActive&&!$('settings').open){
   const page=e.data.page
   if(['atlas','role','guide'].includes(page))openPage(page)
   else if(page==='version')$('versions').click()
   return
  }
  if(view==='scene'&&e.data?.type==='dy:hud'){
   document.body.classList.toggle('hudHidden',e.data.hidden===true)
   return
  }
 }
 if(k==='scene'&&gate?.frame===frames.scene&&e.origin===location.origin){
  if(e.data?.type==='dy:story'&&view==='scene'&&gate.enabled)storyMode(e.data.active===true)
  return
 }
 if(e.origin!=='null')return
 const data=e.data
 if(k==='scene'&&data?.type==='dy:entered'){
  downloads?.enter()
 }else if(k==='scene'&&data?.type==='dy:want-gallery'&&pkg.baked===pkg.current&&!pkg.baked.near){
  sendGallery(data.group==='bulletin')
 }else if(k==='scene'&&view==='scene'&&data?.type==='dy:story'){
  storyMode(data.active===true);uncover()
 }else if(k==='scene'&&view==='scene'&&data?.type==='dy:request-light'&&gate&&!gate.chosen){
  const draft=data.draft
  boardFrame=boardReturn=null
  usePhone(false)
  frames.scene.remove()
  delete frames.scene
  storyMode(false);hidden('bar',true);hidden('expand',true)
  gate.startLight(draft)
  frames.scene=gate.frame
 }else if(k==='scene'&&data?.type==='dy:turn-leaf'&&e.ports[0]){
  e.ports[0].postMessage(data.advance===true?nextIndex(data.draw):readingIndex());e.ports[0].close()
 }else if(k==='scene'&&data?.type==='dy:letter-draft'){
  receiveDraft(e,frames.scene.contentWindow)
 }else if(k==='scene'&&data?.type==='dy:personal'){
  const scene=frames.scene
  receivePersonal(e,scene.contentWindow,async()=>{
   const receipt=await $('firstDesk')?.takeReceipt?.()
   // 在移去签收单之前把键盘交给已验证的场景，手机可继续输入。
   if(receipt?.focus&&view==='scene'&&!scene.hidden)scene.focus({preventScroll:true})
   return receipt
  })
 }else if(k==='scene'&&view==='scene'&&data?.type==='dy:return'){
  writeLocal(data.point)
 }else if(k==='scene'&&data?.type==='dy:controls'){
  try{localStorage.setItem(controlsKey,JSON.stringify(dataOf(data.data)))}catch{}
  if(data.changeView===true)try{
   const url=new URL(location.href)
   url.searchParams.delete('still');url.searchParams.delete('walk')
   if(url.hash==='#still')url.hash=''
   history.replaceState(history.state,'',url)
  }catch{}
 }else if(data?.type==='dy:open'&&at(data.page)){
  openPage(data.page,routeOf(data.route))
 }
}
function report(s){
 if(!ready)return
 const now=pkg.current.m,available=pkg.latest.m
 const next=detected?.revision>available.revision?detected:available
 const newer=next.revision>now.revision,saved=available.revision>=next.revision
 const day=new Date(now.date).toLocaleDateString('zh-CN')
 txt('banner',newer?'v'+next.version+' 可用':pkg.pin?'已保留旧版':'')
 for(const id of ['versions','expand'])$(id).classList.toggle('ready',newer)
 sendBooks()
 $('versions').setAttribute('aria-label',newer?'发现新版 '+next.version+'，查看更新与下载':'版本、自动更新与下载')
 $('expand').setAttribute('aria-label',newer?'显示导航栏和新版简介':'显示导航栏')
 txt('version',newer?'新版':'v'+now.version)
 txt('release','江西省大余中学　'+now.version)
 txt('build',day+' 发布　·　'+now.notes)
 txt('log',s+(!pkg.writable&&pkg.supported?' 此处无法长期保存更新，可另存 HTML。':''))
 hidden('changes',!newer)
 if(newer){
  txt('nextTitle','发现新版本　v'+next.version)
  txt('nextNotes',next.notes)
  txt('nextAction',pkg.pin?'已按你的选择保留旧版。':!saved?(pending?'正在自动更新，可以继续漫游。':'将自动重试，当前版本仍可使用。'):'无需刷新。回到漫游后，等你操作完成就会自动启用新版。')
 }
 hidden('switch',!newer||!!pkg.pin||!saved);hidden('follow',!pkg.pin)
 hidden('previous',!pkg.previous())
 $('check').disabled=pending||!pkg.supported
 $('previous').disabled=$('switch').disabled=$('follow').disabled=pending
}
let opening=true,probeTimer,noticeTimer,changing=false
function notice(line,done=false){
 clearTimeout(noticeTimer)
 txt('updating',line);hidden('updating',false)
 $('updating').classList.toggle('complete',done)
 noticeTimer=setTimeout(()=>hidden('updating',true),done?3100:4800)
}
const newerReady=()=>!pkg.pin&&pkg.latest.m.revision>pkg.current.m.revision
function automatic(){
 clearTimeout(probeTimer)
 if(!newerReady()||changing)return
 if(opening&&!gate?.chosen){
  if(pkg.activate()){
   downloads.changed()
   updated()
  }
  return
 }
 // 版本页、角色卡或漫游任务正使用旧场景时不抢焦点。超时等同于尚未就绪。
 const scene=frames.scene,token=pageToken
 const idle=()=>!pending&&!changing&&!document.hidden&&!document.fullscreenElement&&!document.webkitFullscreenElement&&view==='scene'&&scene&&scene===frames.scene&&
  token===pageToken&&!$('dayuSave')&&!$('settings').open&&(gate?.chosen||!$('firstDesk')?.takeReceipt)
 const later=()=>{probeTimer=setTimeout(automatic,1600)}
 if(!idle()){later();return}
 const pipe=new MessageChannel()
 const end=()=>{clearTimeout(alarm);pipe.port1.close()}
 const alarm=setTimeout(()=>{end();later()},2500)
 pipe.port1.onmessage=({data})=>{
  end()
  if(!newerReady())return
  if(!idle()||(!data?.point&&data?.entry!==true)){later();return}
  if(pkg.activate())replaceScene(false,data)
 }
 scene.contentWindow.postMessage({type:'dy:prepare-update'},'*',[pipe.port2])
}
function updated(){
 const line='已自动更新至 v'+pkg.current.m.version
 report(line);notice(line,true)
}
async function check(){
 if(!ready||pending||changing)return
 lastCheck=Date.now()
 pending=true
 report('正在检查更新…')
 let status
 try{
  const state=await pkg.find(m=>{
   detected=m
   report('正在下载和核验 v'+m.version+'…')
   if(!pkg.pin)notice('正在自动更新至 v'+m.version)
  })
  detected=null
  status=pkg.pin?'已保留你选择的版本。':newerReady()?'新版已核验，空闲时将自动启用。':
   state==='unsupported'?'当前浏览器未提供版本校验，已使用文件内置版。':'已是本机可用的最新版本。'
 }catch(e){
  status=(e.message==='未通过版本核验'?'更新内容未通过核验':'暂时无法完成更新')+'，继续使用已保存的校园。'
 }finally{pending=false;report(status)}
 automatic()
}
async function change(back){
 if(pending||changing)return
 changing=true
 try{
  await pkg.select(back)
  await replaceScene(back)
 }finally{changing=false}
}
async function replaceScene(back,resume){
 clearTimeout(probeTimer)
 downloads.changed()
 if(resume?.point)writeLocal(resume.point)
 if(gate?.chosen){gate.retire();uncover()}
 for(const f of Object.values(frames))f.remove()
 frames={}
 boardFrame=boardReturn=null
 usePhone(false)
 storyMode(false)
 if($('expand').hidden)hidden('bar',false)
 if($('settings').open)$('settings').close()
 if(resume){
  updated()
  if(resume.entry)await openPage(...landing())
  else await openPage('scene','',resume)
 }else{
  report(back?'已切回上一版。恢复自动更新后可继续更新。':'已启用本机最新版本。')
  await openPage(view)
 }
}
function download(name,body){
 const url=URL.createObjectURL(new Blob([body],{type:'text/html;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),45000)
}
function hideBar(fold){hidden('bar',fold);hidden('expand',!fold);if(view==='scene')frames.scene?.focus()}
function finishCampus(){
 registerOffline(true)
 if(pkg.current!==pkg.baked||!frames.scene)return
 frames.scene.contentWindow.postMessage({type:'dy:gallery-ready'},'*')
}
// 首次翻到视点时才解析完整相册，正常步行无需在两个页面间复制几兆的图片。
function locate(bytes,marker,from=0){
 // 固定的 ASCII 分隔符，按字节定位，翻阅公告时无须再解码整份校园和视点相册。
 next:for(let i=bytes.indexOf(60,from);i!==-1;i=bytes.indexOf(60,i+1)){
  for(let j=1;j<marker.length;j++)if(bytes[i+j]!==marker.charCodeAt(j))continue next
  return i
 }
 return -1
}
const tag=id=>'<script type="application/json" id="'+id+'">'
function gallery(bytes,id){
 const token=tag(id),start=locate(bytes,token)
 if(start<0)return
 const end=locate(bytes,'</script>',start+token.length)
 if(end>start)return decoder.decode(bytes.subarray(start+token.length,end))
}
function supplyModule(i){
 const scene=pkg.baked.files.scene
 const end=locate(scene,tag('campus-pictures'))
 return segment(decoder.decode(end<0?scene:scene.subarray(0,end)),i)
}
function sendGallery(bulletin){
 const data=gallery(pkg.baked.files.scene,(bulletin?'bulletin':'campus')+'-pictures')
 if(data){
  const images=JSON.parse(data)
  frames.scene.contentWindow.postMessage({type:bulletin?'dy:bulletin-pictures':'dy:gallery',images},'*')
 }
}
function enableStandard(){
 // 只取已校验场景里的视点数据，当前相机、操控和校牌都原地保留。
 const frame=gate.frame,doc=frame.contentDocument
 for(const id of ['campus-pictures','bulletin-pictures']){
  if(!doc||doc.getElementById(id))continue
  const data=gallery(pkg.current.files.scene,id)
  if(data){
   const script=doc.createElement('script')
   script.type='application/json';script.id=id
   script.textContent=data
   doc.body.append(script)
  }
 }
 frame.contentWindow.postMessage({type:'dy:gallery-ready'},'*')
 frame.title=labels.scene
 hidden('bar',false)
 document.title='江西省大余中学 · '+labels.scene
 performance.mark('standard-enabled')
}
async function restoreStandard(){
 const draft=await gate.resume(gate.frame.contentWindow)
 boardFrame=boardReturn=null
 usePhone(false)
 gate.frame.remove();gate.retire()
 delete frames.scene
 const desk=$('firstDesk')
 if(desk)desk.takeReceipt=async()=>{delete desk.takeReceipt;return draft}
 hidden('bar',false)
 await openPage(...landing())
}
async function boot(){
 $('annotate').href=pkg.site+'rooms.html'
 $('join').href=pkg.site+'join.html'
 $('repo').href=pkg.repo
 $('packages').href=pkg.repo+'/releases'
 $('direct').href=pkg.site+'scene.html'
 $('historyLink').href=pkg.site+'updates.html'
 $('creditsLink').href=pkg.site+'contributors.html'
 async function showSpace(request=false){
  const stats=await space()
  if(!stats)return
  const store=navigator.storage
  let kept=false
  try{kept=request?await store.persist():await store.persisted?.()}catch{}
  const mb=n=>(n/1048576).toFixed(1)+' MB'
  const hint=kept?'浏览器已允许长期保留数据。':request?'未获长期保留，重要照片记得另存。':'请将重要照片另存到设备。'
  txt('spaceHint','本站已用约 '+mb(stats.usage)+'，浏览器可用配额约 '+mb(Math.max(0,stats.quota-stats.usage))+'。'+hint)
  hidden('spaceHint',false)
  hidden('keepLocal',kept||!store.persist||location.protocol==='file:')
 }
 on('keepLocal',()=>showSpace(true))
 function settings(){
  if(!ready)return
  txt('saved','')
  downloads.display()
  $('settings').showModal()
  showSpace()
  $('settings').scrollTop=0
 }
 on('shrink',()=>hideBar(true))
 on('expand',()=>{hideBar(false);if($('versions').classList.contains('ready'))settings()})
 on('versions',settings)
 for(const [id,page] of [['historyLink','updates'],['creditsLink','credits']]){
  on(id,e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||view!=='scene'||!boardFrame||boardFrame!==frames.scene?.contentWindow)return
   e.preventDefault()
   boardReturn={frame:boardFrame,top:$('settings').scrollTop,link:$(id)}
   $('settings').close()
   boardFrame.postMessage({type:'dy:bulletin',page},'*')
  })
 }
 on('back',()=>{$('settings').close()})
 $('settings').onclose=()=>frames[view]?.focus()
 on('check',check);on('switch',()=>change(false));on('follow',()=>change(false));on('previous',()=>change(true))
 on('return',()=>openPage('scene'));on('retry',()=>openPage(view))
 on('save',async()=>{
  if(!ready)return
  $('save').disabled=true
  txt('saved','正在准备完整校园…')
  try{
   await downloads.beforeSave()
   const content=shell.replace('<!--SIGNED_CONTENT-->',()=>pkg.exportData())
   download('大余中学·自动更新版.html',content)
   txt('saved','已准备单文件，保存后用浏览器打开即可。')
  }catch{txt('saved','校园还没有收齐。请联网后重试。')}
  finally{$('save').disabled=false}
 })
 on('images',async()=>{
  $('images').disabled=true;txt('saved','正在准备影像对照…')
  try{download('光华楼与双校区影像对照3.0.html',await pkg.guide());txt('saved','影像对照已准备好。')}
  catch{txt('saved','本机还没有影像对照，请联网后重试。')}
  finally{$('images').disabled=false}
 })
 window.addEventListener('message',receive)
 for(let btn of document.querySelectorAll('[data-page]'))btn.onclick=()=>openPage(btn.dataset.page)
 try{await pkg.init()}
 catch{
  gate?.failed()
  uncover()
  wait('此文件未能通过版本核验。请从项目主页重新下载。')
  const a=$('repo').cloneNode(true);a.removeAttribute('id');a.textContent='前往项目主页';$('standby').appendChild(a)
  return
 }
 ready=true
 downloads=materials(pkg,stream,finishCampus,()=>view==='guide')
 // 快速核验可直接启动新版。慢网不阻塞签收，稍后在原位置自动接续。
 const inspection=check()
 if(navigator.onLine&&!gate?.chosen)await Promise.race([inspection,new Promise(done=>setTimeout(done,410))])
 opening=false
 gate?.complete(enableStandard,restoreStandard,supplyModule)
 if(gate?.chosen){
  frames.scene=gate.frame
  frames.scene.contentWindow.postMessage({type:'dy:pocket-query'},'*')
  hidden('standby',true)
 }else{
  hidden('bar',false)
  openPage(...landing())
 }
 window.addEventListener('online',check)
 window.addEventListener('hashchange',()=>openPage(...landing()))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>900000)check()})
 setInterval(()=>{if(!document.hidden&&Date.now()-lastCheck>900000)check()},960000)
 if(!pkg.baked.near){
  if(stream)stream.restore(()=>shell.replace('<!--SIGNED_CONTENT-->',()=>pkg.exportData(pkg.baked))).then(()=>registerOffline(true))
  else registerOffline()
 }
}
function registerOffline(filled=false){
 if(location.href.startsWith(pkg.site)&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async()=>{
   if(filled)(await navigator.serviceWorker.ready).active?.postMessage({type:'dy:offline-ready',revision:pkg.baked.m.revision})
  }).catch(()=>{})
 }
}
boot()
