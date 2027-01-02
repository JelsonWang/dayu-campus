import {recordEvent} from '../duty/pulse.js'
import {saveMedia} from '../save-media.js'
import {paperDesk} from './paper.js'
import {inviteRoute,inviteURL,nickname,randomKey,table,unpack,LIMIT} from './wire.js'
import {direct,quick,decode} from './link.js'
import {paintCard,copy,readCard,parseInvitation} from './cards.js'
import {portraits} from './portraits.js'
import {lens} from './lens.js'
import {badgePhoto} from '../camera/media.js'
import {wifi,localRoom,localOwner} from './wifi.js'

import {appearance,choices} from '../people/profile.js'
const lookText=x=>[choices.hair[x.hair],choices.shape[x.shape],choices.kit[x.kit].split(' · ')[1]].join(' · ')
const el=id=>document.getElementById(id)
const show=(id,yes)=>{el(id).hidden=!yes}
const text=(id,s)=>{el(id).textContent=s}
const click=(id,f)=>{el(id).onclick=f}
const siteName=site=>site==='old'?'老校区':site==='new'?'新校区':'鸟瞰中'
const html=`
<dialog id="meetRoom" aria-labelledby="meetTitle">
<header><div><small>大余中学　/　双校区漫游</small><h2 id="meetTitle">一起逛校园</h2></div>
<button aria-label="关闭联机面板" id="meetClose">×</button></header>
<div id="meetBody">
 <section id="meetHome">
  <label class="meetField">联机昵称<input id="meetName" maxlength="20" placeholder="给自己取一个名字" autocomplete="off" spellcheck="false"></label>
  <div id="meetLook">
   <div><b id="meetLookInfo"></b><small id="meetScope"></small></div>
   <button id="meetDress">捏脸与换装</button>
   <button id="meetUndoLook" class="mText" hidden>恢复默认</button>
  </div>
  <p class="meetIntro">同房可见昵称、造型、游戏位置、动作和房间板书。本机原笔迹、班级与证件照不会自动分享。</p>
  <button class="mText" id="meetAlbums">同游板书 →</button>
  <section id="meetAccess" hidden aria-labelledby="meetAccessTitle">
   <h3 id="meetAccessTitle">当前窗口没有开放 WebRTC</h3>
   <p>邀请链接和配对卡都需要 WebRTC 才能直连。可以用支持直连的浏览器重新打开校园。</p>
   <details id="meetFirefox" hidden><summary>在 Firefox 里怎么看？</summary>
    <p>桌面版 Firefox 也能当房主。在地址栏输入 <code>about:config</code>，查看 <code>media.peerconnection.enabled</code> 是否为 <code>false</code>。扩展也可能限制直连。</p>
    <p>这项设置影响当前配置里的所有网站。想保留原设置，可以单独建一个 Firefox 配置来逛校园。</p>
   </details>
   <h3>在同一个 Wi-Fi 下</h3>
   <p>Windows 电脑可以用 <b>DayuLAN.exe</b> 开房。同学扫码加入，无需开启 WebRTC。只在可信的家庭 Wi-Fi 或个人热点上使用。</p>
   <a href="https://dayucampus.github.io/dayu-campus/together/#wifi" target="_blank" rel="noopener noreferrer">查看同网开房步骤和下载入口 ↗</a>
  </section>
  <div id="meetInvite" hidden>
   <h3 id="meetAsk">同学邀你一起逛校园</h3>
   <div class="meetButtons"><button id="meetAccept" class="mPrimary">加入同学的房间</button><button id="meetDecline">其他方式</button></div>
  </div>
  <div id="meetChoice">
   <div class="meetButtons"><button id="meetCreate" class="mPrimary">发邀请链接</button><button id="meetReceive">我有链接或配对卡</button></div>
   <p>房主发链接，同学点开后选「加入」。同一 Wi-Fi 也能用，最多 6 人。</p>
   <hr>
   <h3>不用外网，面对面配对</h3>
   <p>先连同一个 Wi-Fi 或手机热点。房主出一张邀请卡，同学回一张，两个浏览器直接相连。</p>
   <div class="meetButtons"><button id="meetLocal">创建局域网邀请卡</button><button id="meetScan">接收邀请卡</button></div>
   <button class="mText" id="meetRemote">不在同一网络，试试跨网配对卡 →</button>
  </div>
 </section>
 <section id="meetLive" hidden>
  <div class="meetBar"><h3 id="meetCount"></h3><button id="meetQuit" class="mDanger">离开房间</button></div>
  <div id="meetInbox" aria-live="polite"></div>
  <div id="meetRoster"></div>
  <button id="meetNotes" class="mText">手里的纸条</button>
  <div class="meetButtons"><button id="meetLensBtn" class="mPrimary">一起合影</button><button id="meetWalk">回到校园</button></div>
  <label class="meetField">漫游时的昵称<select id="meetShowNames"><option value="all">显示全部</option><option value="self">只显示自己</option><option value="others">只显示同伴</option><option value="none">全部隐藏</option></select></label>
  <div class="meetButtons" id="meetExtend"><button id="meetLink">邀请链接</button><button id="meetMore">局域网卡</button><button id="meetAnother">跨网配对卡</button></div>
  <button class="mText" id="meetClub">打开校园同学录 →</button>
 </section>
 <p id="meetNote" role="status" aria-live="polite" hidden></p>
 <section id="meetCard" hidden>
  <h3 id="meetCaption"></h3><p id="meetHow"></p>
  <div class="meetPaper">
   <canvas id="meetQR" aria-label="配对二维码" role="img"></canvas>
   <div>
    <textarea id="meetCode" rows="2" spellcheck="false" readonly aria-label="发给同学的内容"></textarea>
    <div class="meetButtons"><button id="meetCopy" class="mPrimary">复制</button><button id="meetPng">保存图片</button></div>
    <button id="meetLarge" class="mText">放大二维码</button>
   </div>
  </div>
 </section>
 <section id="meetInput" hidden>
  <h3 id="meetInputTitle">粘贴同学的邀请</h3>
  <textarea id="meetPaste" rows="2" spellcheck="false" placeholder="粘贴完整链接或文字码，也可以直接粘贴截图" aria-label="收到的链接或文字码" maxlength="4100"></textarea>
  <div class="meetButtons">
   <button id="meetImage">识别截图</button>
   <button id="meetCamera">拍二维码</button>
   <button id="meetGo" class="mPrimary">继续</button>
  </div>
  <input type="file" id="meetFile" accept="image/*" hidden>
 </section>
 <div id="meetOptions" hidden>
  <h3>跨网配对卡</h3>
  <p>链接服务连不上时，仍可手动互发两张卡。两端都会联系 Cloudflare 的 STUN 服务找直连地址。严格的网络限制仍可能阻止连接。</p>
  <button class="mPrimary" id="meetRemoteOK">生成跨网邀请卡</button>
 </div>
 <button id="meetBack" hidden>返回</button>
 <p id="meetSafety">只邀请信任的同学。直连会交换网络地址，房主会中转纸条、位置和笔迹，请别写隐私。快捷链接用 PeerJS 公共信令和 Cloudflare STUN，局域网卡无需这两项服务。</p>
 <details id="meetTips"><summary>第一次用，怎么看、怎么连？</summary>
  <a href="https://dayucampus.github.io/dayu-campus/together/" target="_blank" rel="noopener noreferrer">看图文教程和电脑开房方法 ↗</a>
  <ol>
   <li>双方更新后再约。房主点「发邀请链接」，把复制的链接私发给同学。快捷链接每 15 分钟或移出同学后更换，已进房的人可以继续逛。</li>
   <li>同学点开链接，确认昵称后加入。链接打不开时，先打开离线漫游，再到「联机 → 我有链接或配对卡」粘贴。</li>
   <li>同一网络可直接用局域网卡。房主把 A 卡给一位同学，对方接收后回 B 卡，房主在原窗口接收 B 卡。每位同学单独配一次。</li>
   <li>两边都有名单就连好了。点「去找」到同学身旁，点「合影」换镜头和昵称显示。电脑按 U 重新打开联机。</li>
  </ol>
  <p>连不上时，两人都切回浏览器前台，换同一部手机的热点再试。访客 Wi-Fi 可能不允许设备互访。浏览器暂停或房主退出后需要重连。</p>
 </details>
</div></dialog>`
const messages={
 removed:'你已离开这个房间。',closed:'房主已结束本次同游。',full:'房间已满，请让房主腾一个位置。',invalid:'邀请不匹配，请换房主最新发来的链接或卡片。',
 expired:'卡片已过期。请重新生成一张，配对时让两边的浏览器都留在前台。',lost:'与同学的连接断开。请重新配对。',
 timeout:'卡片没有连通。请确认两端都在前台，检查 Wi-Fi 是否允许设备互访，或改用手机热点。',
 blocked:'暂时连不上快捷邀请。请确认房主仍在线，或改用下面的配对卡。',
 unavailable:'浏览器未能启动 WebRTC 直连。请检查当前窗口和扩展是否允许直连，或用局域网版开房。',
 signal:'未能连上邀请服务。可重试，或直接用配对卡。同一 Wi-Fi 下可选「创建局域网邀请卡」。',
 paused:'快捷邀请暂时不可用。可以用配对卡继续邀请，已经直连的同学可继续漫游。'
}

export function together(app){
 document.body.insertAdjacentHTML('beforeend',html)
 const room=el('meetRoom'),actors=portraits(app.dirty,()=>unpack(localPlayer()))
 let lanKey='',lanAddress=''
 if(localRoom){
  text('meetSafety','房间由电脑临时提供，局域网通信为明文。请只用可信的家庭 Wi-Fi 或个人热点。需要保存的作品请在离开前导出。')
  text('meetAsk',localOwner?'局域网 · 邀同一网络的同学':'同学邀你一起逛校园')
  text('meetAccept',localOwner?'打开房间':'加入同学的房间')
  show('meetMore',false);show('meetAnother',false);show('meetDecline',false)
 }
 let host=false,session,local,broker,token='',invitation,active=false,myId=-1,ready=false
 let lastRoster='',page='home',alias='',type='link',pending=0,removeId=-1,firstJoin=true
 const localPlayer=()=>app.sample(session?alias:app.name())
 const participants=()=>Array.from(session?.people||[],([id,q])=>({id,...unpack(q)}))
 const paper=paperDesk({me:()=>myId,list:participants,student:id=>id>=0&&session?.people.has(id)?{...unpack(session.people.get(id)),id}:null,post:(to,msg)=>session?.post(to,msg),app})
 const camera=lens(app,actors,{
  me:()=>unpack(localPlayer()),names:()=>el('meetShowNames').value,
  sample:localPlayer,active:()=>active,players:()=>participants().filter(q=>q.id!==myId),
  supports:id=>session?.cameraMember(id),send:(...args)=>session?.photo(...args),close
 })
 const note=(s='')=>{
  text('meetNote',s);show('meetNote',!!s)
  el('meetNote').toggleAttribute('data-loading',page==='waiting'||s.startsWith('正在'))
 }
 // 局域网版走房主电脑的 WebSocket，关闭 WebRTC 的浏览器也能开房和加入。
 const canConnect=()=>localRoom||typeof RTCPeerConnection==='function'
 const gate=()=>{
  if(!canConnect()){screen('home');return false}
  const name=nickname(el('meetName').value)
  if(!name){note('取个 1 到 10 字的联机昵称。');el('meetName').focus();return false}
  alias=el('meetName').value=name
  app.enter()
  return true
 }
 function roster(force=false){
  const list=participants(),count=list.length
  const state=JSON.stringify(list.map(q=>[q.id,q.name,q.site,q.mode===3,q.look,session?.book.desks.get(q.id)]))
  if(lastRoster===state&&!force)return
  const before=lastRoster?JSON.parse(lastRoster):[]
  lastRoster=state
  if(!room.open&&active&&!force){
   const incoming=list.find(q=>q.id!==myId&&!before.some(row=>row[0]===q.id))
   const leaving=before.find(row=>row[0]!==myId&&!list.some(q=>q.id===row[0]))
   if(incoming)app.toast(incoming.name+' 加入了同游')
   else if(leaving)app.toast(leaving[1]+' 离开了校园')
  }
  el('friendsBtn').classList.toggle('meetOn',active)
  el('friendsBtn').dataset.count=String(count)
  el('friendsBtn').setAttribute('aria-label',active?'同游中，'+count+' 人，打开联机面板':'校园同学录与联机')
  el('friendsBtn').querySelector('span').textContent=active?'联机':'同学'
  el('shot').querySelector('span').textContent=active?'合影':'拍照'
  el('shot').setAttribute('aria-label',active?'打开合影取景':'打开校园相机')
  text('meetCount',(host?'我的房间':'同游中')+'　'+count+' / '+LIMIT)
  text('meetQuit',host?'结束同游':'离开房间')
  show('meetExtend',host&&count<LIMIT&&page!=='link')
  text('meetLink',ready?'邀请链接':broker?'重试链接':'发邀请链接')
  const root=el('meetRoster')
  root.replaceChildren()
  for(const p of list){
   const self=p.id===myId
   const row=document.createElement('div'),name=document.createElement('strong'),campus=document.createElement('small')
   name.textContent=p.name+(!p.id?' · 房主':' · '+(p.id+1)+' 号')+(self?'（我）':'')
   campus.textContent=siteName(p.site)
   campus.title=lookText(p.look)
   row.append(name,campus)
   if(!self){
    const walk=document.createElement('button')
    walk.textContent='去找';walk.disabled=!p.site||p.mode===3
    walk.onclick=()=>{
     const now=participants().find(q=>q.id===p.id)
     if(now?.site){close();app.visit(now,participants(),myId)}
    }
    const board=session.book.desks.get(p.id)
    if(board){
     const ink=document.createElement('button')
     ink.textContent='一起写';ink.className='mPrimary'
     ink.onclick=async()=>{
      const at=session
      const target=participants().find(q=>q.id===p.id)
      if(!target?.site||!at?.book.desks.has(p.id))return
      close()
      await app.visit(target,participants(),myId)
      if(session!==at)return
      const key=at.book.desks.get(p.id)
      if(!key||!app.followInk(key))app.toast('同学刚离开了板面。可以走近黑板或水写台自己写。')
     }
     row.append(ink)
    }
    const pass=document.createElement('button')
    pass.textContent='传纸条';pass.className='passTo'
    pass.onclick=()=>paper.startTo(p.id)
    row.append(walk,pass)
    if(host){
     const evict=document.createElement('button')
     evict.className='mDanger';evict.textContent=removeId===p.id?'确认':'移出'
     evict.onclick=()=>{
      if(removeId===p.id){
       removeId=-1
       session?.kick(p.id)
       if(broker?.rotate){broker.rotate();note('已移出，旧邀请链接已失效。')}
      }
      else{removeId=p.id;roster(true);setTimeout(()=>{if(removeId===p.id){removeId=-1;roster(true)}},3600)}
     }
     row.append(evict)
    }
   }
   root.append(row)
  }
  paper.redraw()
 }
 function card(body,title,how){
  text('meetCaption',title);text('meetHow',how)
  const target=el('meetQR')
  target.hidden=false
  el('meetCode').value=body
  text('meetCopy',type==='link'?'复制链接':'复制文字码')
  paintCard(target,body).catch(()=>{target.hidden=true;note('这张卡较长，请点复制文字码发给同学。')})
 }
 function screen(next,message=''){
  page=next
  room.classList.toggle('meetSharing',next==='link')
  if(next==='link')el('meetBody').prepend(el('meetCard'),el('meetNote'))
  else el('meetInput').before(el('meetNote'),el('meetCard'))
  const share=next==='link',a=next==='a',b=next==='b',home=next==='home',input=next==='input'
  if(!share&&!a&&!b){el('meetCode').value='';el('meetQR').width=1}
  show('meetHome',home||input||(!active&&next==='options'))
  const available=canConnect()
  show('meetAccess',home&&!available)
  show('meetFirefox',!available&&/Firefox\//i.test(navigator.userAgent))
  show('meetChoice',home&&available&&!invitation&&!localRoom)
  show('meetInvite',home&&available&&!!(localRoom||invitation))
  show('meetLive',next==='live'||(share&&active))
  show('meetCard',share||a||b)
  show('meetInput',input||a)
  show('meetOptions',next==='options')
  show('meetBack',!home&&next!=='live')
  show('meetTips',available&&!localRoom&&next!=='waiting')
  show('meetSafety',available&&next!=='live')
  const dressing=el('meetLook')
  show('meetLook',home||input||next==='live')
  el(next==='live'?'meetInbox':'meetAlbums').before(dressing)
  outfit()
  if(a||input){el('meetPaste').value='';text('meetGo',a?'接收回卡':'继续')}
  text('meetInputTitle',a?'② 收到 B 卡？在这里接收':'粘贴同学的邀请')
  text('meetBack',active?'返回同游名单':next==='waiting'||a||b?'取消配对':'返回')
  text('meetTitle',active?'校园同游':a?'等待同学回卡':b?'回卡给房主':next==='waiting'?'正在连接':'一起逛校园')
  if(localRoom)text('meetTitle',active?'局域网同游':'同一 Wi-Fi 逛校园')
  room.classList.remove('largeQR');text('meetLarge','放大二维码')
  if(share&&localRoom)card('http://'+lanAddress+'/#'+app.site()+'/meet/'+token,'连同一 Wi-Fi，扫码进房间','请用手机相机或系统浏览器打开。保持房主程序运行，网址栏里的房主链接请勿转发。')
  else if(share)card(inviteURL(app.site(),token),'邀请同学','私发给信任的同学，链接每 15 分钟更换一次。已进房的同学可以继续逛。')
  if(active)roster(true)
  note(message)
  if(room.open)room.scrollTop=0
 }
 function outfit(){
  const data=app.outfit(),x=appearance(data.look)
  text('meetLookInfo',lookText(x))
  text('meetScope',data.changed?'本次漫游使用，不改校牌':app.guest()?'访客可直接加入，进房后也能改':'沿用校牌造型，不分享照片')
  text('meetUndoLook',app.guest()?'恢复默认':'用回校牌')
  show('meetUndoLook',data.changed)
 }
 async function dress(reset){
  if(!app.allowed())return
  try{
   if(await app.changeMeetLook(reset)){
    outfit()
    if(active)session?.refreshLook()
    note(reset?'已恢复原来的造型。':active?'已换好，同游的同学也能看到。':'造型已选好，加入时会用这套形象。')
   }
  }catch(e){note('试衣间暂时打不开，当前造型还在。请重新点一次「捏脸与换装」。')}
 }
 click('meetDress',()=>dress(false))
 click('meetUndoLook',()=>dress(true))
 function showRoom(route){
  if(!app.allowed())return
  if(!active)app.albums.refresh()
  const replace=typeof route==='string'&&inviteRoute.exec(route)
  if(replace&&localRoom)lanKey=replace[2]
  else if(replace&&!active)invitation={key:replace[2],site:replace[1]}
  if(!el('meetName').value)el('meetName').value=nickname(app.name())||'同学'+(10+parseInt(randomKey(1),16)%90)
  if(invitation)text('meetAsk',invitation.offer?'收到一张'+(invitation.offer.online?'跨网':'局域网')+'邀请卡':'同学邀你去'+siteName(invitation.site))
  if(!room.open){
   camera.end();app.prepare();room.showModal()
  }
  if(replace&&active)note('你正在同游。请先离开这个房间，再使用新邀请。')
  else if(page==='home'||page==='live')screen(active?'live':'home')
  else if(active)roster(true)
 }
 function close(){
  if(!room.open)return
  room.close()
 }
 function cancelCard(){
  ++pending;const old=local;local=null;old?.stop()
 }
 function leave(message=''){
  camera.clear()
  const old=session
  session=null;active=ready=false;firstJoin=true;removeId=myId=-1;host=false
  paper.clear()
  if(old)app.roomInk(null,room.open)
  cancelCard()
  old?.close()
  broker?.stop();broker=null;token=''
  invitation=null
  el('meetPaste').value=''
  actors.clear();roster(true)
  screen('home',message)
  if(message&&!room.open)app.toast(message,4400)
 }
 function begin(owner){
  if(session)return
  host=owner;myId=host?0:-1
  const instance=session=table(host,localPlayer,{
   photo:(...args)=>{if(session===instance&&active)camera.receive(...args)},
   letter:(from,packet)=>{if(session===instance)paper.receive(from,packet)},
   activity:()=>{if(session===instance&&active)roster()},
   change(people,id){
    if(instance!==session)return
    myId=id
    actors.update(people,id)
    if(!host&&id===-1){active=false;camera.clear();paper.clear()}
    else if(!host&&id>=0&&!active)paper.begin()
    roster()
   }
  })
  paper.begin()
  if(host)actors.update(instance.people,myId)
  app.roomInk(instance.book)
 }
 function clearRoute(){
  if(window.parent!==window)parent.postMessage({type:'dy:joined'},'*')
  try{
   const url=new URL(location.href)
   if(!inviteRoute.test(url.hash.slice(1)))return
   url.hash=url.hash.split('/')[0]
   history.replaceState(history.state,'',url)
  }catch{}
 }
 function joined(instance,auto){
  if(session!==instance)return
  if(firstJoin)recordEvent(1)
  active=true;invitation=null
  clearRoute();el('meetPaste').value=''
  screen('live')
  roster(true)
  if(!host&&auto){
   const target=participants().find(q=>q.id===0)
   close()
   if(target?.site&&target.mode!==3)app.visit(target,participants(),myId)
   else app.toast('已加入同游。等房主落地，点「联机 → 去找」碰面。',4200)
  }else if(!room.open)app.toast('连接成功，点「联机」找同学')
  firstJoin=false
 }
 function localJoin(){
  if(!lanKey)return note(localOwner?'请用开房程序给出的完整链接打开。':'请重新扫描本次房间二维码。')
  if(!gate())return
  begin(localOwner)
  const instance=session
  screen('waiting','正在连接房主电脑…')
  try{
   broker=wifi(host,lanKey,session,{
    rotate(key){
     if(session!==instance||!host)return
     token=key
     if(page==='link')screen('link','二维码已更新。')
    },
    ready(address,key){
     if(session!==instance)return
     ready=true
     if(host){lanAddress=address;token=key;active=true;type='link';clearRoute();screen('link')}
     else joined(instance,firstJoin)
    },
    end(kind){
     if(session!==instance)return
     leave(['invalid','lost'].includes(kind)?'未能连接房主电脑。请确认还是同一网络，并重新扫描最新的二维码。':messages[kind]||messages.closed)
    }
   })
  }catch{leave('请用系统浏览器打开这次邀请。')}
 }
 function online(key){
  // 只有快捷邀请需要浏览器提供的双向验证，不能把无法验证的连接当成已入房。
  if(!globalThis.crypto?.subtle||typeof WebSocket!=='function'){
   note('当前窗口不能使用快捷邀请。请通过 HTTPS 打开校园，或与同学互发配对卡。')
   return
  }
  if(!session){
   if(!gate())return
   begin(!key)
  }
  if(ready&&host){broker?.refresh?.();type='link';screen('link');return}
  screen('waiting',host?'正在准备邀请链接…':'正在找房主，第一次连接可能要等几秒…')
  if(broker){broker.resume();return}
  token=key||randomKey(24)
  const instance=session
  const signal=broker=quick(host,token,session,{
   rotate(key){
    if(session!==instance||signal!==broker||!host)return
    token=key
    if(page==='link')screen('link','链接已换新，已进房的同学不受影响。')
   },
   ready(){
    if(session!==instance||signal!==broker)return
    ready=true
    if(host){
     active=true;roster(true)
     if(!local){type='link';screen('link')}
    }else joined(instance,firstJoin)
   },
   wait(n){
    if(session!==instance||signal!==broker)return
    ready=false
    if(!local)note('正在重连，第 '+n+' 次尝试。也可以返回，用配对卡连接。')
   },
   end(kind){
    if(session!==instance||signal!==broker)return
    ready=false
    if(host&&active){if(!local)screen('live',messages[kind]);return}
    leave(host&&kind==='paused'?messages.signal:messages[kind]||messages.lost)
   }
  })
 }
 async function offline(online,offer){
  if(!session){
   if(!gate())return
   begin(!offer)
  }
  if(session.people.size>=LIMIT){screen('live',messages.full);return}
  cancelCard()
  const instance=session,n=pending
  screen('waiting','正在准备'+(online?'跨网':'局域网')+'配对卡…')
  try{
   const current=local=direct(instance,online,{
    ready(){
     if(session!==instance||n!==pending)return
     local=null
     joined(instance,!host&&firstJoin)
    },
    end(kind,connected){
     if(session!==instance||(host&&connected)||(!connected&&n!==pending))return
     const message=messages[kind]||messages.lost
     if(host&&active){cancelCard();screen('live',message)}
     else leave(message)
    }
   },offer)
   const body=await current.card()
   if(n!==pending||current!==local)return
   type=host?'a':'b';screen(type)
   if(host)card(body,'① 把邀请卡 A 给一位同学','发文字码或二维码。让同学点「接收邀请卡」，把生成的 B 卡回给你。请留在这一页。')
   else card(body,'② 把回卡 B 交给房主','请把这张卡的文字码或图片回发给房主。留在这里，连上后会自动进入校园。')
  }catch(e){
   if(n===pending)back(e.name==='Error'?e.message:messages.unavailable)
  }
 }
 function back(message=''){
  invitation=null
  if(active){cancelCard();screen('live',message)}
  else leave(message)
 }
 async function receive(value){
  if(!value.trim())return note('请粘贴链接或文字码，也可以选择一张二维码图片。')
  const n=pending
  try{
   const route=parseInvitation(value)
   if(route&&page==='input'){showRoom(route[0]);screen('home');return}
   const offer=await decode(value)
   if(n!==pending)return
   if(page==='a'&&local){
    await local.answer(offer)
    if(n===pending&&local)screen('waiting','已收到回卡，正在建立直连…')
   }else if(page==='input'){
    if(offer.type!=='offer')return note('这是同学给房主的 B 卡。请向房主要 A 卡。')
    invitation={offer}
    text('meetAsk',offer.online?'跨网邀请 · 将使用 Cloudflare STUN':'局域网邀请 · 无需外网')
    screen('home','点「加入同学的房间」生成 B 卡，回发给房主。')
   }
  }catch(e){
   note(e.name==='Error'?e.message:'没有读出这张卡，请换一份完整的文字码。')
  }
 }
 async function image(file){
  if(!file)return
  const n=pending
  note('正在本机识别二维码…')
  try{
   const code=await readCard(file)
   if(n===pending&&(page==='input'||page==='a'))await receive(code)
  }catch(e){if(n===pending)note(e.message)}
 }
 click('meetAlbums',()=>app.albums.show())
 click('meetClose',close)
 room.addEventListener('cancel',e=>{e.preventDefault();close()})
 room.addEventListener('close',()=>{
  if(!room.open){
   if(!active&&session)leave()
   else if(active&&page==='link')screen('live')
   app.finish()
  }
 })
 click('meetCreate',()=>online())
 click('meetLocal',()=>offline(false))
 click('meetRemote',()=>screen('options'))
 click('meetRemoteOK',()=>offline(true))
 click('meetReceive',()=>screen('input'))
 click('meetScan',()=>screen('input'))
 click('meetAccept',()=>{
  if(localRoom)localJoin()
  else if(invitation?.key)online(invitation.key)
  else if(invitation?.offer)offline(invitation.offer.online,invitation.offer)
 })
 click('meetDecline',()=>back())
 click('meetBack',()=>back())
 click('meetQuit',()=>leave('已退出同游。'))
 click('meetWalk',()=>{app.returnToCampus();close()})
 click('meetLink',()=>online())
 click('meetMore',()=>offline(false))
 click('meetAnother',()=>screen('options'))
 click('meetGo',()=>receive(el('meetPaste').value))
 click('meetCopy',async()=>{
  const ok=await copy(el('meetCode'))
  note(ok?'已复制，请私发给同学。':'内容已选中。按 Ctrl+C 或长按复制，也可以保存二维码。')
 })
 click('meetLarge',()=>{
  text('meetLarge',room.classList.toggle('largeQR')?'收起二维码':'放大二维码')
  el('meetQR').scrollIntoView({block:'nearest'})
 })
 click('meetPng',()=>{
  const name='余中同游·'+(type==='link'?'房间邀请':type==='a'?'邀请卡A':'回卡B')+'.png'
  el('meetQR').toBlob(blob=>{if(blob)saveMedia(blob,name)})
 })
 click('meetClub',()=>{close();app.club()})
 click('meetLensBtn',()=>{close();shoot()})
 click('meetImage',()=>{el('meetFile').removeAttribute('capture');el('meetFile').click()})
 click('meetCamera',()=>{el('meetFile').setAttribute('capture','environment');el('meetFile').click()})
 el('meetFile').onchange=e=>{image(e.target.files[0]);e.target.value=''}
 el('meetPaste').onpaste=e=>{
  if(e.clipboardData?.files.length){e.preventDefault();image(e.clipboardData.files[0])}
 }
 el('meetShowNames').onchange=e=>actors.setNames(e.target.value)
 window.addEventListener('pagehide',()=>{if(session)leave()})
 let printing=false
 function shoot(withBadge=false){
  if(!app.allowed()||printing)return
  if(!withBadge||!app.viewer().pass?.visible)return camera.start()
  printing=true
  el('captureID').setAttribute('aria-busy','true')
  badgePhoto(app).catch(()=>app.toast('校牌合影未能保存，请再试一次。')).finally(()=>{printing=false;el('captureID').removeAttribute('aria-busy')})
 }
 return {open:showRoom,close,active:()=>active,modal:()=>room.open,shoot,gallery:camera.gallery,
  view:camera.view,scenery:camera.scenery,step:camera.step,painted:camera.painted,
  framing:camera.active,key:camera.key,notice:camera.notice,actors,cancelPhoto:camera.end}
}
