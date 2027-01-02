import {countVisits} from '../duty/record.js'

// 轻量版可以早于标准包进入校园。共用这一次登记，补完下载时不再开票。
if(window===top){
 const scene=()=>document.getElementById('frame-scene')
 const visits=countVisits(data=>scene()?.contentWindow?.postMessage(data,'*'))
 window.dayuAttendance=visible=>visits.view(visible)
 window.addEventListener('message',event=>{
  if(event.data?.type!=='dy:duty')return
  const frame=scene()
  if(!frame||event.source!==frame.contentWindow)return
  if(frame===window.dayuLoading?.frame?event.origin!==location.origin:event.origin!=='null')return
  visits.receive(event.data)
 })
}

// 第一批字节先送切换按钮。只有用户选择了轻量版，才会创建分段漫游页。
// 标准包在父页面继续下载，核验后复用已在走动的场景，不再创建第二个 WebGL 上下文。
const host=document.getElementById('streamGate')
const online=/^https?:$/.test(location.protocol)
if(online&&window===top&&host?.attachShadow&&!/^#(guide|atlas|role)$/.test(location.hash)){
 const root=host.attachShadow({mode:'open'})
 const find=id=>root.getElementById(id)
 root.innerHTML='<style>'+__GATE_STYLE__+'</style>'+
  '<div class="start" id="start"><span>江西省大余中学</span><i></i><small role="status">正在准备签收单</small><span class="count" aria-hidden="true"></span></div>'+
  '<aside id="prompt" hidden aria-label="选择校园版本">'+
  '<div id="message" role="status" aria-live="polite"><strong id="title"></strong><small id="copy"></small></div>'+
  '<div class="buttons"><button id="later"></button><button id="choose"></button></div></aside>'
 const prompt=find('prompt'),later=find('later'),choose=find('choose'),start=find('start')
 function fitPrompt(){
  const desk=document.getElementById('firstDesk')
  if(!desk)return
  const room=!prompt.hidden&&!chosen?Math.ceil(innerHeight-prompt.getBoundingClientRect().top+14):0
  desk.toggleAttribute('data-offer',!!room)
  desk.style.setProperty('--offer-height',room+'px')
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitPrompt).observe(prompt)
 window.addEventListener('resize',fitPrompt)
 let alarm,watch,light,receipt,settled=false,inCampus=false,available=false,enable,openFull
 let chosen=false,active=false,supply
 const verified=new Promise(resolve=>{supply=resolve})
 function dismiss(){
  clearTimeout(alarm);prompt.hidden=true;fitPrompt()
 }
 function offer(title,copy,cancel,ok,fn){
  find('title').textContent=title;find('copy').textContent=copy
  later.textContent=cancel;choose.textContent=ok
  prompt.className='';prompt.hidden=false;fitPrompt()
  choose.onclick=fn
  later.onclick=()=>{prompt.classList.add('fold');choose.textContent=ok;fitPrompt()}
 }
 function slow(){
  if(chosen||settled)return
  dismiss()
  alarm=setTimeout(()=>{
   if(chosen||settled)return
   offer('标准版还在加载','要先用轻量版吗？标准版会在后台继续加载。','继续等待','切换轻量版',()=>useLight())
  },8000)
 }
 function ready(){
  if(!available||!inCampus||active)return
  active=true;dismiss();enable()
 }
 function recover(){
  if(inCampus||active)return
  if(openFull){
   // 轻量版超过等待时间仍未显示签收单，直接把原来的输入交给已就绪的标准版。
   dismiss();start.hidden=true;openFull()
  }else{
   offer('轻量版仍在连接','可以继续等待，或者重新连接轻量版。','继续等待','重新连接',()=>{
    dismiss();light.src=light.src;watch=setTimeout(recover,22000)
   })
  }
 }
 function useLight(draft){
  if(chosen)return
  chosen=true;dismiss()
/*<web>*/  window.dispatchEvent(new Event('dy:light'))
/*</web>*/  const desk=document.getElementById('firstDesk')
  // 仅在此页的两个同源窗口间交接签收单。姓名、年份和照片均不写入地址。
  receipt=Promise.resolve(draft??desk?.takeReceipt?.()).catch(()=>null)
  if(desk)desk.hidden=true
  start.classList.remove('counted')
  start.querySelector('.count').textContent=''
  start.hidden=false
  start.querySelector('small').textContent='正在打开轻量版'
  const url=new URL('./play.html',location.href)
  url.search=location.search;url.hash=location.hash
  url.searchParams.delete('lite');url.searchParams.delete('full')
  light=document.createElement('iframe')
  light.id='frame-scene';light.title='双校区漫游 · 轻量版'
  light.dataset.dayuMedia='3'
  light.allow='clipboard-write; focus-without-user-activation'
  light.allowFullscreen=true
  light.referrerPolicy='no-referrer';light.src=url.href
  light.style.zIndex='1'
  host.after(light)
  window.dayuAttendance?.(true)
  watch=setTimeout(recover,22000)
 }
 window.dayuLoading={
  get frame(){return light},
  get enabled(){return active},
  get chosen(){return chosen},
  desk(){
   if(!chosen){start.hidden=true;dismiss()}
  },
  slow,
  startLight:useLight,
  retire(){
   clearTimeout(watch);dismiss();start.hidden=true
   light=receipt=null;chosen=inCampus=active=false
  },
  resume(win){
   if(light?.contentWindow!==win)return
   return receipt
  },
  visible(win){
   if(light?.contentWindow!==win)return
   start.hidden=true;clearTimeout(watch);dismiss()
  },
  entered(win){
   if(light?.contentWindow!==win||inCampus)return
   inCampus=true;clearTimeout(watch);start.hidden=true
   ready()
  },
  async code(win,index){
   if(win!==light?.contentWindow||(index!==0&&index!==1))return
   const provide=await verified
   if(win===light?.contentWindow)return provide(index)
  },
  complete(accept,restore,provide){
   supply(provide)
   enable=accept;openFull=restore;settled=true;available=true
   if(!chosen){dismiss();start.hidden=true}
   else if(!start.hidden&&!prompt.hidden)recover()
   else ready()
  },
  failed(){
   if(chosen){
    offer('标准版暂时未能完成校验','可以继续用轻量版漫游。','稍后','知道了',dismiss)
   }else{start.hidden=true;dismiss()}
  }
 }
/*<web>*/ {
  Object.defineProperty(window.dayuLoading,'playing',{get:()=>inCampus})
  window.dayuLoading.progress=(name,n,total)=>{
   if(chosen||start.hidden||!total)return
   start.classList.add('counted')
   const pc=Math.min(100,n/total*100)
   start.style.setProperty('--received',pc.toFixed(1)+'%')
   const label=n===total?'正在核对校园文件':'正在接收'+name
   const title=start.querySelector('small')
   if(title.textContent!==label)title.textContent=label
   start.querySelector('.count').textContent=Math.floor(pc)+'%'
  }
  window.dayuLoading.retry=fn=>{
   if(settled)return
   dismiss()
   offer('标准版下载中断',chosen?'可以继续用轻量版，已下载的部分会保留。':'已下载的部分会保留，也可以先用轻量版。',chosen?'稍后':'切换轻量版','重试标准版',()=>{dismiss();fn();if(!chosen)slow()})
   if(!chosen)later.onclick=()=>{useLight();fn()}
  }
 }
/*</web>*/ const q=new URLSearchParams(location.search)
 if(q.get('lite')==='1'){
  let draft
  try{
   const raw=sessionStorage.getItem('dayu-transfer')
   if(raw){
    sessionStorage.removeItem('dayu-transfer')
    const item=JSON.parse(raw)
    if(Date.now()-item.time<90000&&Date.now()>=item.time)draft=item.draft
   }
  }catch{}
  useLight(draft)
  // 重开、刷新和分享仍默认进标准版。
  const url=new URL(location.href);url.searchParams.delete('lite');url.searchParams.delete('full')
  history.replaceState(history.state,'',url)
 }else slow()
}
