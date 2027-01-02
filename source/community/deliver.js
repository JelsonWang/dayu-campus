import {recordEvent} from '../duty/pulse.js'
import {origin} from './service.json'
import {deviceRequest} from './draft.js'
import {originalTools,saveSeal,sealedFile} from './pocket.js'
import {canForward,forwardSeal} from './forward.js'
import {readContent,photoTitle,checkSeal,issueText} from './mail.cjs'
import {sealWithId} from './seal.js'
import {classify,extract} from './guard.cjs'

const contact='jelson@qq.com'
const mail=(subject,body='')=>'mailto:'+contact+'?subject='+encodeURIComponent(subject)+(body?'&body='+encodeURIComponent(body):'')
async function receive(envelope,note){
 const id=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(checkSeal(envelope))))
 const expected='DY-'+Array.from(id.slice(0,8),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000)
 try{
  const body=note?JSON.stringify({schema:'dayu.auto.1',allow:true,note,envelope}):envelope
  const response=await fetch(origin+(note?'/api/submit':'/api/deliver'),{
   method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body,mode:'cors',
   signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'
  })
  if(response.status===403)return {problem:'当前网络未能接通收信站，请改用下方的备用方式。'}
  if(response.status===429){
   const wait=Math.min(3600,Math.max(1,Math.ceil(Number(response.headers.get('Retry-After'))||60)))
   return {limited:true,problem:'来信较多，请在 '+wait+' 秒后重试。'}
  }
  if(!response.ok)throw Error()
  const ack=await response.json()
  if(ack?.schema!=='dayu.received.1'||ack.receipt!==expected||!Number.isSafeInteger(ack.received)||ack.received<=0)throw Error()
  recordEvent(2)
  return {receipt:expected,published:!!note&&ack.published===true}
 }catch{
  return {problem:navigator.onLine===false?'目前处于离线状态。联网后再试。':'未收到有效回执，可重试或换一种方式寄出。'}
 }finally{clearTimeout(timer)}
}

// 上传前将原密封件写入本机。页面刷新后，原稿未改就沿用它的编号和回执。
async function fingerprint(text,length=32){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(hash,0,length),n=>n.toString(16).padStart(2,'0')).join('')
}
async function packet(content,key){
 if(content.type!=='note')return {envelope:(await sealWithId(content)).envelope}
 const digest=await fingerprint(key)
 const saved=await deviceRequest('copies')
 const pending=saved.records?.find(r=>r.packet?.digest===digest)
 if(pending)return {...pending.packet,forwarded:pending.state==='forwarded'}
 const {id,envelope}=await sealWithId(content)
 const publicId=await fingerprint('dayu.public.1\n'+envelope,16)
 return {envelope,refs:[id,publicId],digest}
}
// 传笺的作者、交接和配图只在房间内或本机。主动投稿时，仅投本页的匿名密封便签。
export async function postSlip(copy){
 const {envelope}=copy
 const r=await receive(envelope,null)
 if(r.receipt)return '已收稿 · 等待审核　'+r.receipt
 if(r.limited)throw Error(r.problem)
 if(canForward&&await forwardSeal(envelope))return '备用站已接收密封稿 · 等待审核'
 throw Error('未收到回执。请联网重试，或先下载这一张。')
}
// 无文字的公开底片。永远不从图库读取二进制图像送往信箱。
export async function postPhoto(code){
 const content=readContent({schema:'dayu.mail.1',type:'note',allow:true,body:photoTitle,shot:code,alias:'',year:'',guess:false})
 if(!content.shot)throw Error('请选择在漫游里拍摄的照片。')
 const sealed=await packet(content,JSON.stringify(content))
 const copy=localCopy(sealed,content)
 await keep(copy,'pending')
 const r=await receive(sealed.envelope,extract(content))
 if(r.receipt){
  await keep(copy,r.published?'public':'received',r.receipt)
  return (r.published?'已收录到校友信箱':'已收稿，重复或集中投稿会留待复核')+'　'+r.receipt
 }
 if(r.limited)throw Error(r.problem)
 if(canForward&&await forwardSeal(sealed.envelope)){
  await keep(copy,'forwarded')
  return '备用站已接收密封稿 · 等待补录'
 }
 throw Error('这次没有收到回执，照片还在本机，请稍后重试。')
}
export function stationery(){
 let snapshot='',saved
 return content=>{
  const key=JSON.stringify(content)
  if(key!==snapshot||!saved){
   snapshot=key
   saved=packet(content,key).catch(e=>{if(snapshot===key)saved=null;throw e})
  }
  return saved
 }
}
function localCopy(packet,content){
 const {title='',body,alias='',year='',writtenOn=''}=content
 return {id:packet.refs[1],state:'pending',at:Date.now(),packet,value:{title,body,alias,year,writtenOn,...(content.shot?{shot:content.shot}:{})}}
}
async function keep(copy,state,receipt){
 if(!copy)return false
 const result=await deviceRequest('keep',{...copy,state,receipt,at:Date.now()})
 return result.ok
}
export function outbox(el,{backId,onBack,onSent,onRecord,desk=false}){
 const main=desk?'primary':'solid',plain=desk?'':'outline'
 el.innerHTML=`<div class="postReply" role="status" aria-live="polite">
   <h3 data-field="headline"></h3>
   <p data-field="summary"></p>
   <div data-field="success" hidden>
    <p>回执号　<strong data-field="receipt" class="postReceipt"></strong></p>
    <p><a data-field="chase" target="_blank" rel="noopener noreferrer">联系 ${contact} 催审</a></p>
   </div>
  </div>
   <div data-field="options" class="postOptions" hidden>
    <div class="postRoutes">
     <button type="button" data-field="relay" class="${main}" hidden>备用投递</button>
     <button type="button" data-field="share" hidden>分享密封文件</button>
     <a data-field="quick" target="_blank" rel="noopener noreferrer">用邮件寄出 ↗</a>
    </div>
    <p data-field="tip"></p>
    <p role="status" data-field="relayStatus"></p>
   </div>
   <div data-field="original" hidden></div>
  <div class="postActions actions">
   <button type="button" data-field="retry" class="${main}" hidden>重新投递</button>
   <button type="button" id="${backId}" data-field="back" class="${plain}">返回修改</button>
  </div>
  <details data-field="backup" class="postBackup" hidden>
   <summary>下载密封信或复制密文</summary>
   <p>把密封文件作为附件寄到 <a data-field="email" target="_blank" rel="noopener noreferrer">${contact}</a>，长信请使用附件，聊天软件可能截短长段文字。</p>
   <div class="postActions actions">
    <button type="button" class="text" id="${desk?'saveLetter':'download'}" data-field="save">下载密封信</button>
    <button type="button" class="text" id="${desk?'copyLetter':'copy'}" data-field="copy">复制密文</button>
   </div>
   <textarea readonly rows="2" data-field="manual" hidden aria-label="待复制的密文"></textarea>
   <p role="status" data-field="status"></p>
  </details>`
 const $=field=>el.querySelector('[data-field="'+field+'"]')
 let token='',refs=null,candidate=null,sending=false,done=false,relay=false,number=0
 let local=null
 const original=originalTools(()=>local?.value)
 $('original').append(original)
 $('email').href=mail('余中校友来信')
 function paint(heading,description,stage){
  const before=el.getBoundingClientRect()
  const win=window.visualViewport
  const follow=stage==='busy'||stage==='ready'||(before.bottom>0&&before.top<(win?.height||innerHeight))
  sending=stage==='busy'
  done=stage==='ok'
  el.dataset.phase=stage
  $('headline').textContent=heading;$('summary').textContent=description
  $('back').hidden=sending
  $('back').textContent=done&&!relay?'再写一封':relay?'返回表单':'返回修改'
  $('back').className=done?main:plain
  $('retry').hidden=sending||done
  $('retry').textContent=stage==='ready'?'确认投递':'重新投递'
  $('success').hidden=!done
  $('original').hidden=true
  $('options').hidden=stage!=='fail'
  $('backup').hidden=stage!=='fail'
  $('backup').open=false
  // 收起答题卡、展开回执时浏览器会尝试保持下方列表的位置，须等新高度生效。
  if(follow)requestAnimationFrame(()=>{
   if(!el.isConnected||!el.offsetHeight||el.dataset.phase!==stage)return
   const desk=el.closest('#postOffice')
   if(desk)desk.scrollTop=0
   else el.closest('#composer')?.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 function reset(){
  number++;token='';refs=null;candidate=null;done=false;sending=false
  $('receipt').textContent='';$('chase').removeAttribute('href')
  $('manual').hidden=true;$('manual').value='';$('status').textContent=''
  local=null;original.reset()
  $('quick').removeAttribute('href')
  $('quick').hidden=$('tip').hidden=$('retry').disabled=$('back').disabled=false
  $('quick').onclick=null
  $('options').hidden=$('original').hidden=true
  el.removeAttribute('data-phase')
 }
 function fallback(){
  $('relay').textContent='备用投递'
  $('relay').hidden=!canForward
  $('relay').disabled=false
  $('relayStatus').textContent=''
  $('share').hidden=true
  try{
   if(navigator.share&&navigator.canShare?.({files:[sealedFile(token)]}))$('share').hidden=false
  }catch{}
  const email=mail('余中校友来信',issueText(token))
  const long=email.length>1850
  $('quick').href=long?mail('余中校友来信'):email
  $('quick').textContent=long?'下载密封信并打开邮件 ↗':'用邮件寄出 ↗'
  $('quick').onclick=()=>{if(long&&token)saveSeal(token)}
  $('tip').textContent=(canForward?'「备用投递」通过 Formspree 转寄密文，成功后不用再发邮件。':'')+
   (long?'若改用邮件，请将下载的 .sealed.json 作为附件寄给 '+contact+'。':
    '若改用邮件，请在邮件应用里点发送，或把密封文件寄给 '+contact+'。')
 }
 $('share').onclick=async()=>{
  if(!token||sending)return
  const n=number
  try{
   await navigator.share({files:[sealedFile(token)],title:'余中校友来信'})
   if(n===number)$('relayStatus').textContent='请确认文件已发给收件人。分享操作不会生成本站回执。'
  }catch(e){
   if(n===number&&e.name!=='AbortError')$('relayStatus').textContent='无法调用分享，请下载密封信后作为附件寄出。'
  }
 }
 $('relay').onclick=()=>sendSpare()
 async function sendSpare(mode='retry',saved=''){
  const auto=mode==='auto',direct=mode==='direct'
  if(!canForward||!token||done||(sending&&!auto))return
  const n=number,copy=local,record=refs,value=token
  if(auto){
   paint('主站未确认，正在备用投递…','正在通过 Formspree 转寄同一份密封信，无需再点投信。','busy')
  }else if(direct){
   paint('正在备用投递…','密封信正由 Formspree 转寄，不用再点投信。','busy')
   await keep(copy,'pending')
   if(n!==number)return
  }
  sending=true
  $('relay').disabled=$('retry').disabled=$('back').disabled=true
  $('relayStatus').textContent='正在转交密封信…'
  let stored=false
  const accepted=copy?.packet.forwarded||await forwardSeal(value)
  if(accepted){
   if(copy)copy.packet.forwarded=true
   stored=await keep(copy,'forwarded')
   if(record)onRecord?.(record)
  }
  if(n!==number)return
  sending=false
  $('retry').disabled=$('back').disabled=false
  if(accepted){
   $('options').hidden=$('backup').hidden=true
   $('original').hidden=!copy
   $('relay').hidden=$('retry').hidden=true
   $('headline').textContent='备用站已接收密封信'
   $('summary').textContent='已交由 Formspree 转寄，等待维护者查收和审核。无需重复投递。'+(stored?' 可在「本机信夹」查看副本。':copy?' 本机未能保存副本，请另存原文。':'')
   $('relayStatus').textContent=''
   $('quick').hidden=$('share').hidden=$('tip').hidden=true
   $('back').hidden=false
   $('back').textContent=relay?'返回表单':'查看原稿'
   el.dataset.phase='forwarded'
   const desk=el.closest('#postOffice')
   if(desk)desk.scrollTop=0
   else el.closest('#composer')?.scrollIntoView({block:'start',behavior:'instant'})
  }else if(auto){
   paint('两种投递都未收到确认','请检查网络后重试。'+saved,'fail')
   $('original').hidden=!copy
   fallback()
   $('relay').textContent='重试备用投递'
  }else if(direct){
   paint('备用站没有确认收信','请重试备用投递，或改用主站。原文可在下方复制或保存。','fail')
   $('original').hidden=!copy
   fallback()
   $('retry').textContent='改用主站投递'
   $('relay').textContent='重试备用投递'
  }else{
   $('relay').disabled=false
   $('relayStatus').textContent='备用站也没有确认。请保存密封文件，通过邮件寄出。'
  }
 }
 async function send(){
  if(!token||sending||done)return
  const n=number,record=refs,copy=local,value=token,note=candidate
  paint('正在投递…',note?'正在核对拟公开的寄语，联系方式已密封。':'信已在本机密封，正在等候回执。','busy')
  const safe=await keep(copy,'pending')
  if(n!==number)return
  const {receipt,problem,limited,published}=await receive(value,note)
  let kept=false
  if(receipt){
   if(record)onRecord?.(record)
   kept=await keep(copy,published?'public':'received',receipt)
  }
  if(n!==number)return
  if(receipt){
   $('receipt').textContent=receipt
   $('chase').href=mail('校友寄语催审 '+receipt,'请帮忙查收来信，回执号为 '+receipt+'。')
   if(published)paint('已收信 · 已公开','这封信已通过审核，在「全部来信」和校友留言板都能读到。','ok')
   else paint('已收信 · 等待审核','信已交给维护者。审核通过后会出现在共建簿里。','ok')
   if(kept)$('summary').textContent+=' 原文和回执可在「写寄语 → 本机信夹」查看。'
   if(copy&&!kept){
    $('summary').textContent+=' 本机信夹保存失败，请复制原文并记下回执。'
    $('original').hidden=false
   }
   $('chase').textContent=published?'联系维护者更正或撤下':'联系 '+contact+' 催审'
   if(published)$('chase').href=mail('校友寄语更正或撤下 '+receipt,'回执号 '+receipt+'，请帮我处理这封寄语。')
   token='';candidate=null
   $('manual').value=''
   onSent(relay,published)
  }else{
   const saved=safe?' 原文已存入「本机信夹」，可随时找回。':copy?' 本机信夹未能保存，请先复制原文或保存到文件。':' 请保存密封文件后再离开。'
   // 只转交本次投递已经密封的原件，候选公开字段仅供主站审核。
   if(limited){
    paint('请稍候再寄',problem+saved,'wait')
    $('original').hidden=!copy
    return
   }
   if(canForward)return sendSpare('auto',saved)
   paint('还没确认收信',problem+saved,'fail')
   $('original').hidden=!copy
   fallback()
  }
 }
 $('back').onclick=()=>{if(!sending)onBack(done,relay)}
 $('retry').onclick=send
 $('save').onclick=()=>{
  if(!token)return
  saveSeal(token)
  $('status').textContent='密封文件已生成，请附在邮件里寄出。'
 }
 $('copy').onclick=async()=>{
  if(!token)return
  const n=number,value=issueText(token)
  try{
   await navigator.clipboard.writeText(value)
   if(n===number)$('status').textContent='密文已复制，可粘贴到邮件正文中。'
  }catch{
   if(n!==number)return
   const area=$('manual');area.hidden=false;area.value=value;area.select()
   $('status').textContent='请手动复制选中的密文。'
  }
 }
 return {reset,start(value,forward=false,content=null,backup=false){
  reset()
  token=checkSeal(forward?value:value.envelope);relay=forward
  refs=forward?null:value.refs
  local=refs?localCopy(value,content):null
  if(!relay&&classify(content)==='auto')candidate=extract(content)
  if(forward)paint('确认投递密封信','只能由收件人打开正文。请确认你已得到写信人同意。主站未回执时，Formspree 会自动转寄密文。','ready')
  else if(backup||value.forwarded)sendSpare('direct')
  else send()
 }}
}
