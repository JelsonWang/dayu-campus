import {campus,house,getBoard,number} from './public.js'
import {activity,chart,distribution,scopes,stamp} from './charts.js'
import {gateArt,gateTime} from './gate.js'
import {skin} from './skin.js'

import {guestbook,sections,regions} from './album.js'
import {provinces} from './provinces.js'
const devices=[['android','安卓'],['harmony','鸿蒙'],['ios','iPhone / iPad'],['desktop','电脑'],['other','其他设备']]
const speeds=[['quick','3 秒以内'],['normal','3 至 10 秒'],['long','超过 10 秒'],['flat','平面地图']]
const features=[['photo','拍下照片','张'],['meet','参加同游','次'],['letter','信箱投稿','次'],['festival','走进庆典','次']]
const button=(name,text)=>'<button type="button" data-action="'+name+'">'+text+'</button>'
const tabs=(role,labels)=>'<div class="tabs">'+labels.map((text,i)=>button(role+i,text)).join('')+'</div>'
const tile=(label,id)=>'<div><dt>'+label+'</dt><dd data-count="'+id+'">—</dd></div>'
const arrow='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const book='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2 18V4c4-1 7-.6 10 1.4 3-2 6-2.4 10-1.4v14c-4-1-7-.6-10 1.4C9 17.4 6 17 2 18ZM12 5.4v14M6 9h2m8 0h2"/></svg>'
const refresh='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4v6h-6m5 6a8.5 8.5 0 1 1 .6-7"/></svg>'
const tick=t=>new Date((t+28800)*1000).toISOString().slice(11,16)
function safeCounters(x){
 return x&&typeof x==='object'&&!Array.isArray(x)&&Object.values(x).every(v=>Number.isInteger(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER)
}
function check(data){
 if(!Number.isSafeInteger(data.day)||data.day!==Math.floor((data.now+28800)/86400)||!Number.isSafeInteger(data.total))return false
 const rows=(value,n)=>Array.isArray(value)&&value.length<=n&&value.every(row=>Array.isArray(row)&&row.length===3&&row.every(v=>Number.isSafeInteger(v)&&v>=0))
 const natural=n=>Number.isSafeInteger(n)&&n>=0
 const territory=id=>natural(id)&&(id===0||Object.hasOwn(provinces,id))
 return rows(data.days,732)&&rows(data.hours,24)&&Array.isArray(data.periods)&&data.periods.length===5&&data.periods.every((p,i)=>{
  if(!p||![p.entries,p.exits,p.span,p.to,p.from].every(natural)||p.span!==p.to-p.from+1||p.span>366||p.to>data.day||
   (i<3&&p.span!==[1,7,30][i])||!(p.values===null||safeCounters(p.values)))return false
  const leader=p.longest
  return (p.minutes===null||Number.isFinite(p.minutes))&&(p.walkMinutes===null||natural(p.walkMinutes))&&
   (p.reach===null||natural(p.reach))&&rows(p.regions,35)&&p.regions.every(([id,n])=>territory(id)&&n>=5)&&
   Array.isArray(p.few)&&p.few.length<=35&&p.few.every(territory)&&
   (leader===null||leader&&natural(leader.minutes)&&natural(leader.place)&&leader.place<=31&&
    (leader.province===null||territory(leader.province)))
 })
}

function layout(game){
 return '<style>'+skin+'</style><div class="shell">'+
 '<header><div class="brand">'+book+'<span>大余中学</span><i></i>双校区漫游</div>'+
 (game?button('close','<span>返回漫游</span><b aria-hidden="true">×</b>'):'<a class="back" href="'+campus+'">进校园 '+arrow+'</a>')+'</header>'+
 '<main><section class="banner"><div class="title"><h1>校园值班室</h1><div class="live" role="status"><i></i><span data-live>正在连线</span></div></div>'+gateArt()+'</section>'+
 '<dl class="metrics">'+tile('今日入校人次','in')+tile('今日离校人次','out')+tile('平均停留 · 分钟','minutes')+tile('累计入校人次','total')+'</dl>'+
 '<div class="strip"><time>北京时间</time>'+button('reload',refresh+'<span>刷新</span>')+'</div>'+
 '<div class="warning" hidden role="status"></div>'+
 (game?'<div class="option"><span></span>'+button('privacy','统计设置')+'</div>':'')+
 sections(game)+'<div class="public"><div class="heading"><h2>校门进出</h2><span class="interval"></span></div>'+
 '<section class="card arrivals"><div class="barText"><div class="summary">等待值班记录</div><div class="sample" aria-live="polite"></div></div>'+
 '<div class="plot" role="group" aria-label="入校与离校人次。点选、横向滑动或按方向键查看明细"></div></section>'+
 '<div class="heading"><h2>停留分钟榜</h2>'+tabs('zone',['建桂街 · 老校区','庾岭大道 · 新校区'])+'</div>'+
 '<section class="card footprints"><div class="maparea"></div><div class="explain" data-more></div></section>'+
 '<div class="heading"><h2>校园日常</h2><span class="interval"></span></div>'+
 '<section class="card moments"><dl>'+features.map(([key,title,unit])=>'<div><dt>'+title+'</dt><dd><b data-count="'+key+'">—</b> '+unit+'</dd></div>').join('')+'</dl></section>'+
 regions(game)+'<div class="heading"><h2>进校体验</h2><span class="interval"></span></div>'+
 '<div class="columns"><section class="card"><h3>使用设备</h3><div class="device"></div><p class="explain">按浏览器提供的设备类型估计。部分鸿蒙设备会显示为安卓。</p></section>'+
 '<section class="card"><h3>进入漫游用时</h3><div class="speed"></div><p class="explain" data-count="performance">入校加载和运行情况</p></section></div>'+
 '</div><details class="help"><summary>值班记录怎么算？</summary>'+
 '<p>值班室只统计正式站里进入漫游的前台页面。单独打开这块看板、离线漫游和关闭统计的访问都不计入。入校按人次计算，同一个人再次进入可能重复计数。</p>'+
 '<p>前台每 30 秒报一次到。切到后台或离开时登记离校。网络中断后约 95 秒从在校人数里移出，按最后一次报到估算停留时间。平均停留按当天离校人次计算，含跨日访问。日期统一按北京时间划分。</p>'+
 '<p>每次前台漫游只用一张随机票，离开就清空临时分省用时。超时或离校满 95 秒后，下一次请求会清理票号。值班室不存 IP、昵称、班级、房号、坐标、行走路线、来信或照片内容。浏览器发出“请勿跟踪”或 GPC 信号时自动关闭登记。</p>'+
 '<p>临时报到时，接入服务估计的网络出口用于分配这一段的省级用时。地区和单次纪录按正常离校日期汇总。地区不一定等于本人所在地，切换网络最多会有一个报到间隔的误差。未知地区叫「外星球」。</p>'+
 '<p>同一浏览器开多个窗口时，尽量只登记一个。区间内至少有 5 次入校才公布活动与设备合计，至少有 3 次到访才列出区域的停留分钟数。5 次离校后展示平均时间。最长一次按正常报到并离校的时长评选，至少需要 5 次完整记录。地点指该次停留时间最长的校园区域。</p>'+
 '<p>本机手账保存今年和去年的每日合计。识别出的城市只在浏览器里按年去重，不记经过的日期和次序。年报只汇总城市个数的最大值，至少需要 5 次有效回报。换了浏览器或清空手账会重新计数。统计反映浏览器的访问情况，无法据此认定个人身份。</p>'+
 '<p>进出人次和停留时间按小时累计，其他匿名汇总保留今、上两个自然年。登记、手账均可在漫游内关闭。所有纪念图都在本机生成，明信片上的文字不会寄出或上传。</p>'+
 '</details><footer>大余中学双校区漫游　·　<span data-first>校园值班室</span></footer></main></div>'
}
// 同一块看板可独立打开，也可嵌入游戏。切换周期或校区只重绘局部，不发起额外请求。
export function mountBoard(host,options={}){
 const game=!!options.close,root=host.shadowRoot||host.attachShadow({mode:'open'})
 host.toggleAttribute('data-in-game',game)
 root.innerHTML=layout(game)
 const q=s=>root.querySelector(s)
 const buttonBy=k=>q('[data-action="'+k+'"]')
 let data=null,index=3,selected=null,site=options.site==='new'?1:0,busy=false,dead=false,timer=null,retry=0
 const districts=[null,null]
 const album=guestbook(root,options,node=>node.scrollIntoView({block:'start',behavior:'instant'}))
 gateTime(root,Math.floor(Date.now()/1000),0)
 const abort=new AbortController()
 const text=(s,value)=>{q(s).textContent=value}
 const put=(key,value)=>text('[data-count="'+key+'"]',number(value))
 const active=(name,i)=>{for(const el of root.querySelectorAll('[data-action^="'+name+'"]'))el.setAttribute('aria-pressed',String(el===buttonBy(name+i)))}
 function privacy(){
  if(!game)return
  const value=options.preference()
  const title=value==='on'?'匿名登记已开启':value==='off'?'匿名登记已关闭':value==='protected'?'浏览器已要求不跟踪':'当前入口不登记'
  text('.option span',title)
  const ctl=buttonBy('privacy')
  ctl.hidden=!['on','off'].includes(value)
  ctl.textContent=value==='on'?'关闭统计':'开启统计'
 }
 function areas(){
  active('zone',site)
  const group=data?.periods[index]
  activity(q('.maparea'),site?'new':'old',group?.values,districts[site],id=>{districts[site]=id})
  const label=scopes[index]
  text('[data-more]',label+' · '+(group&&!group.values?'入校不足 5 人次，暂不显示区域与活动明细。':!group?'等待汇总记录。':'圆点越大，合计停留越久。点选地点查看分钟数，未满 3 次到访的区域暂不显示时间。'))
 }
 function detail(){
  active('range',index)
  const group=data?.periods[index]
  if(data){
   const sums=chart(q('.plot'),data,index,selected,i=>{selected=i})
   text('.summary',scopes[index]+'入校 '+number(sums[0])+' · 离校 '+number(sums[1])+' 人次')
  }
  for(const label of root.querySelectorAll('.interval'))label.textContent=scopes[index]+' · 匿名汇总'
  const m=group?.values
  for(const [key] of features)put(key,m?m[key]||0:null)
  q('.device').innerHTML=distribution(m,devices)
  q('.speed').innerHTML=distribution(m,speeds)
  text('[data-count="performance"]',m?'加载异常 '+number(m.failed||0)+' 次，出现持续低帧率 '+number(m.slow||0)+' 次。':'入校达到 5 人次后展示。')
  areas();album.update(data,index)
 }
 function render(){
  gateTime(root,data.now,data.online)
  const today=data.periods[0]
  put('in',today.entries);put('out',today.exits);put('minutes',today.minutes);put('total',data.total)
  text('[data-live]','此刻有 '+number(data.online)+' 位校友正在校园里散步')
  q('.live').classList.add('connected')
  text('time',stamp(data.day,true)+'　'+tick(data.now)+' 更新 · 北京时间')
  if(Number.isSafeInteger(data.first))text('[data-first]','从 '+stamp(Math.floor(data.first/24),true)+' 起记录')
  detail()
 }
 async function refreshNow(){
  if(dead||busy||document.hidden)return
  busy=true
  clearTimeout(timer)
  buttonBy('reload').disabled=true
  q('.strip').setAttribute('aria-busy','true')
  try{
   if(navigator.onLine===false)throw new Error('已离线')
   const next=await getBoard('board',game?house:location.origin,abort.signal)
   if(dead)return
   if(!check(next))throw new Error('汇总格式不完整')
   if(data?.day!==next.day)selected=null
   const previous=root.activeElement
   const focus=previous?.dataset
   data=next
   q('.warning').hidden=true
   render()
   if(focus?.slot||focus?.area)q(focus.slot?'[data-slot="'+focus.slot+'"]':'.'+(previous.classList.contains('pin')?'pin':'zone')+'[data-area="'+focus.area+'"]')?.focus({preventScroll:true})
   retry=0
  }catch{
   if(dead)return
   retry=Math.min(retry+1,3)
   gateTime(root,Math.floor(Date.now()/1000),0)
   q('.live').classList.remove('connected')
   text('[data-live]','暂时没有实时人数')
   q('.warning').hidden=false
   text('.warning',data?'暂时未连上值班室。下方是上一次的记录，稍后自动重试。':'暂时未连上值班室，网络恢复后会再试。')
  }finally{
   busy=false
   if(!dead){
    q('.strip').setAttribute('aria-busy','false')
    buttonBy('reload').disabled=false
    timer=setTimeout(refreshNow,retry?[30000,15000,30000,60000][retry]:30000)
   }
  }
 }
 // 触屏刚横划过图表时，浏览器有时只发触摸事件。这里的按钮在 Shadow DOM 内，
 // 外层漫游只能看见宿主节点。仅补一次原地短按，移动、滚动和双指操作都留给浏览器。
 let tap=null
 const passive={signal:abort.signal,passive:true}
 root.addEventListener('touchstart',e=>{
  const button=e.target.closest?.('button,summary')
  const p=e.touches[0]
  tap=button&&!button.disabled&&e.touches.length===1?{button,x:p.clientX,y:p.clientY,at:performance.now()}:null
 },passive)
 root.addEventListener('touchmove',e=>{
  const p=e.touches[0]
  if(tap&&(e.touches.length!==1||Math.hypot(p.clientX-tap.x,p.clientY-tap.y)>=5))tap=null
 },passive)
 root.addEventListener('touchcancel',()=>{tap=null},passive)
 root.addEventListener('touchend',e=>{
  const last=tap;tap=null
  if(!last||e.touches.length||!e.cancelable||performance.now()-last.at>780)return
  const p=e.changedTouches[0]
  if(Math.hypot(p.clientX-last.x,p.clientY-last.y)>=5||root.elementFromPoint?.(p.clientX,p.clientY)?.closest('button,summary')!==last.button)return
  e.preventDefault()
  last.button.click()
 },{signal:abort.signal,passive:false})
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const action=btn.dataset.action
  album.act(action,btn)
  if(action==='close')options.close()
  if(action==='reload')refreshNow()
  if(action==='privacy')options.change(options.preference()!=='on')
  if(action?.startsWith('range')){index=+action.slice(5);selected=null;detail()}
  if(action?.startsWith('zone')){site=+action.slice(4);areas()}
 },{signal:abort.signal})
 const onVisibility=()=>{clearTimeout(timer);if(!document.hidden)refreshNow()}
 window.addEventListener('offline',onVisibility,{signal:abort.signal})
 document.addEventListener('visibilitychange',onVisibility,{signal:abort.signal})
 window.addEventListener('online',refreshNow,{signal:abort.signal})
 detail();privacy();refreshNow()
 return {privacy,book:album.book,focus:()=>buttonBy('close')?.focus({preventScroll:true}),
  unmount(){dead=true;album.dispose();abort.abort();clearTimeout(timer);root.replaceChildren()}}
}
