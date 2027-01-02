import {cards,regionSheet,caption,exact,place,personalStory,publicStory} from './stories.js'
import {campus,number} from './public.js'
import {scopes,stamp} from './charts.js'
import {provinces} from './provinces.js'
const btn=(act,title)=>'<button type="button" data-action="'+act+'">'+title+'</button>'
const tabs=(role,labels)=>'<div class="tabs">'+labels.map((text,i)=>btn(role+i,text)).join('')+'</div>'
const planet='<svg viewBox="0 0 100 88" width="76" height="66" aria-hidden="true"><g transform="rotate(-18 50 45)"><circle fill="#f6c56a" cx="50" cy="45" r="28"/><ellipse cx="50" cy="46" rx="45" ry="9" stroke="#fff3d4" stroke-width="3" fill="none"/><path stroke="#263f43" stroke-linecap="round" stroke-width="3" d="M42 30v6m13-6v6"/><path d="M16 7v12m-6-6h12m58 57v12m-6-6h12" stroke="#fff2c5" stroke-width="2"/></g></svg>'
const storyBox='<section class="chapters" hidden><div class="chapter" aria-live="polite"><div class="leafName"></div><strong></strong><div class="line"></div><p></p></div>'+
 '<div class="leafActions">'+btn('prev','<span aria-label="上一页">‹</span>')+'<div class="leafNumber"></div>'+btn('next','<span aria-label="下一页">›</span>')+btn('print','导出手账')+'</div></section>'
export function sections(game){
 return '<nav class="switch" aria-label="值班室栏目">'+(game?tabs('panel',['校园总榜','我的漫游','明信片']):tabs('panel',['校园总榜','明信片']))+'</nav>'+
 '<div class="post" hidden><div class="heading"><h2>从大余寄出</h2><span class="intervalPost">校园明信片 · 6 款</span></div>'+
 '<div class="choices">'+cards.map((c,i)=>btn('view'+i,'<small>'+c[1]+'</small><span>'+c[2]+'</span>')).join('')+'</div>'+
 '<label for="words">留一句话</label><textarea id="words" maxlength="42" rows="2" placeholder="留空就用这张风景的题词"></textarea><small>最多 42 个字，只印在这张明信片上。保存后，可以自己寄给想念的人。</small></div>'+
 '<div class="paperView" hidden><div class="printBtns">'+btn('back','返回总榜')+btn('download','保存图片')+'</div>'+
 '<p role="status" class="progress"></p><img class="printPreview" alt="回校纪念图，长按图片也可以保存"></div>'+
 '<div class="review"><div class="heading"><h2 class="headingTitle">大家的回校年报</h2>'+tabs('range',scopes)+
 (game?'<div class="selfRanges" hidden>'+tabs('mine',['本次',...scopes])+'</div>':'')+'</div>'+storyBox+'</div>'+
 (game?'<section class="private" hidden><div class="heading"><h2>我的两处校园</h2><span class="localNote"></span></div>'+
 '<div class="card journal"><div class="divide"></div><div class="halves"></div><dl></dl><div class="calendar"></div></div>'+
 '<div class="heading"><h2>我停留过的地方</h2><span class="intervalMine"></span></div><div class="card personalStops"></div>'+
 '<div class="card settings"><h3>这本手账，自己留着</h3><p class="bookState"></p><p>只在这个浏览器保存今年和去年的每日合计。公开总榜拿不到这本手账。暂停后，这次漫游仍可以在本页查看。</p>'+
 '<div>'+btn('memory','暂停保存')+btn('clear','清除手账')+'</div><div class="confirm" hidden><p>清除两年的本机记录和城市计数，并暂停保存。已经汇总的匿名数字保持不变。</p>'+btn('cancelClear','保留')+btn('clearNow','确认清除')+'</div></div></section>':'')
}
export function regions(game){
 const url=(game?campus+'mobile/':'/')+'china-gs20191826.jpg'
 return '<div class="heading placesHead"><h2>从哪里回到大余</h2>'+tabs('order',['按分钟','按次数','按区划'])+'</div>'+
 '<section class="card atlas"><div class="provinceHero"><div><h3>回校的路，有多远？</h3><p class="globeSummary"></p></div>'+btn('atlasPrint','导出地区长图')+'</div>'+
 '<details class="national"><summary>中国地图　·　自然资源部标准地图</summary>'+
 '<figure><a href="'+url+'" target="_blank" rel="noopener noreferrer"><img referrerpolicy="no-referrer" data-url="'+url+'" width="1882" height="1415" alt="中国地图，含南海诸岛附图。点击查看完整原图"></a>'+
 '<figcaption><strong>审图号 GS(2019)1826号</strong>　<a href="https://bzdt.ch.mnr.gov.cn/" target="_blank" rel="noopener noreferrer">自然资源部标准地图服务</a>　<a href="'+url+'" target="_blank" rel="noopener noreferrer">查看原图 ↗</a></figcaption></figure>'+
 '<p>图上的颜色只区分省级行政区，统计数字见下表。</p></details>'+
 '<div class="regionTable"></div><div class="visitor">'+planet+'<div><h3>外星球</h3><p>信号有点远，回校的路倒是很熟。</p></div><b></b></div>'+
 '<p class="explain regionFoot">网络出口大致对应的地区，可能和所在位置不同。同一趟路经过多省，各省各计一次，时长分段计算。0 表示没有记录，未满 5 次暂不显示具体数值，无法归属的单列为「外星球」。</p></section>'
}
function row(r,peak){
 const percent=100*r.s/peak
 return '<tr><th scope="row">'+r.name+'</th><td>'+r.count+'</td><td style="--fill:'+percent+'%">'+r.time+'</td></tr>'
}
function table(rows,peak){
 return '<table><thead><tr><th scope="col">省级行政区</th><th scope="col">回校次数</th><th scope="col">停留时间</th></tr></thead><tbody>'+rows.map(r=>row(r,peak)).join('')+'</tbody></table>'
}
export function guestbook(root,options,jump){
 const game=!!options.close
 const q=selector=>root.querySelector(selector)
 const button=k=>q('[data-action="'+k+'"]')
 const visible=(s,on)=>{const v=q(s);if(v)v.hidden=!on}
 const txt=(s,t)=>{q(s).textContent=t}
 const select=(k,j)=>root.querySelectorAll('[data-action^="'+k+'"]').forEach(el=>el.setAttribute('aria-pressed',String(el===button(k+j))))
 let panel=0,personal=null,data=null,range=3,mine=-1,page=0,order=0,story=null,card=0,preview=false,serial=0,out=null,url=null,wait=null,clock=null
 const today=()=>Math.floor((Date.now()+28800000)/86400000)
 const orderKey=()=>['time','visits','code'][order]
 function drawRegions(){
  select('order',order)
  button('atlasPrint').disabled=!data
  if(!data){
   txt('.globeSummary','等值班室的记录送到，再来看看大家从哪里回来。')
   const rows=Object.keys(provinces).map(k=>({name:provinces[k],time:'—',count:'—',s:0}))
   q('.regionTable').innerHTML=table(rows.slice(0,17),1)+table(rows.slice(17),1)
   txt('.visitor b','—')
   return
  }
  const rows=regionSheet(data.periods[range],orderKey())
  const unknown=rows.pop(),peak=Math.max(1,...rows.map(r=>r.s))
  const n=rows.filter(r=>r.n||r.few).length
  txt('.globeSummary',caption(data.day,range)+' · 已有 '+n+' 个省级行政区留下脚步，以下列出全部 34 个。')
  q('.regionTable').innerHTML=table(rows.slice(0,17),peak)+table(rows.slice(17),peak)
  txt('.visitor b',unknown.count+' · '+unknown.time)
 }
 const map=q('.national')
 map.ontoggle=()=>{
  if(!map.open)return
  const img=q('.national img')
  if(!img.hasAttribute('src')||img.hidden){
   img.onerror=()=>{img.hidden=true}
   img.onload=()=>{img.hidden=false}
   img.src=img.dataset.url
  }
 }
 function drawLocal(){
  if(!personal)return
  const {group,top}=story
  const full=group.time||1
  const old=group.old/full*100,fresh=group.new/full*100
  const other=group.time-group.new-group.old
  q('.divide').innerHTML='<i style="width:'+old+'%"></i><i style="width:'+fresh+'%"></i>'
  q('.halves').innerHTML=['老校区','新校区','鸟瞰与其他'].map((s,i)=>'<span>'+s+'<b>'+exact([group.old,group.new,other][i])+'</b></span>').join('')
  q('.journal dl').innerHTML=['拍下照片','参加同游','寄出投稿','走进庆典'].map((s,i)=>'<div><dt>'+s+'</dt><dd>'+number(group.events[i])+(i===0?' 张':' 次')+'</dd></div>').join('')
  const n=group.days.filter(([,ms])=>ms>0).length
  txt('.localNote',mine<0?'仅自己可见':n+' 天回校'+(group.visits?' · '+number(group.visits)+' 次进入':''))
  txt('.intervalMine',top.length+' 处 · '+story.when)
  const months=Array(12).fill(0)
  for(const [day,ms] of group.days)months[new Date(day*864e5).getUTCMonth()]+=ms
  const high=Math.max(...months,1)
  q('.calendar').innerHTML=mine<3?'':'<h3>这一年，每月回来多久</h3><div class="months">'+months.map((ms,i)=>{
   const future=mine===3&&i>new Date(personal.today*864e5).getUTCMonth()
   const title=(i+1)+' 月 · '+(future?'还没到来':exact(ms))
   return '<button type="button" data-month="'+i+'" aria-label="'+title+'" '+(future?'disabled':'')+'><i style="height:'+Math.max(2,ms/high*75)+'%"></i>'+String(i+1)+'</button>'
  }).join('')+'</div><p class="monthly">点一个月份，翻翻那时的手账。</p>'
  q('.personalStops').innerHTML=top.length?top.map(r=>'<div style="--fill:'+(100*r.n/top[0].n)+'%"><span>'+place(r.id)+'</span><strong>'+exact(r.n*1000)+'</strong></div>').join(''):'<p>在校门或楼前稍作停留，这里就会写下地点和时间。</p>'
  txt('.bookState',personal.limited?'当前页面没有可用的本机存储。':personal.keep?'已在本机保存。':'本机保存已暂停。')
  button('memory').textContent=personal.keep?'暂停保存':'继续保存'
  button('memory').hidden=personal.limited
 }
 function leaf(){
  const index=panel===1?mine:range
  const day=personal?.today||data?.day||today()
  txt('.headingTitle',(panel===1?'我的':'大家的')+(index>=3?'回校年报':'回校手账'))
  if(!story){visible('.chapters',false);return}
  visible('.chapters',true)
  if(page>=story.pages.length)page=0
  const item=story.pages[page]
  q('.chapters').dataset.ink=String((page+(panel===1?1:0))%3)
  txt('.leafName',caption(day,index)+'　/　'+item.label)
  txt('.chapter strong',item.large)
  txt('.chapter .line',item.detail)
  txt('.chapter p',item.thought)
  txt('.leafNumber',String(page+1).padStart(2,'0')+'  /  '+String(story.pages.length).padStart(2,'0'))
  button('print').textContent=index>=3?'导出年报':'导出手账'
 }
 function show(){
  if(panel===2)return
  if(panel===1){
   select('mine',mine+1)
   story=personal&&personalStory(personal,mine)
   if(story)drawLocal()
  }else{
   story=data&&publicStory(data,range)
   drawRegions()
  }
  leaf()
 }
 function free(){
  serial++
  clearTimeout(wait)
  if(url)URL.revokeObjectURL(url)
  url=null;out=null
  q('.printPreview').removeAttribute('src')
 }
 function unprint(){
  free();preview=false
  visible('.paperView',false)
  visible('.review',panel!==2)
  visible('.private',panel===1)
  visible('.public',panel===0)
  if(panel!==2)show()
 }
 function print(kind,editing=false){
  free();preview=true
  const request=serial,isCard=kind==='card'
  visible('.review',false);visible('.private',false);visible('.public',false)
  visible('.paperView',true)
  button('back').hidden=isCard
  button('back').textContent=panel===1?'返回我的漫游':'返回总榜'
  button('download').disabled=true
  button('download').textContent=isCard?'保存明信片':'保存图片'
  const state={kind,day:panel===1?personal.today:data?.day||today(),card,
   message:q('#words').value.replace(/\s+/g,' ').trim(),story,order:orderKey()}
  const img=q('.printPreview')
  img.hidden=true
  txt('.progress',isCard?'正在盖回校纪念章…':'正在排版…')
  if(!isCard)jump(q('.paperView'))
  wait=setTimeout(async()=>{
   try{
    const result=await options.makeSouvenir(state)
    if(serial!==request)return
    out=result
    url=URL.createObjectURL(out.blob)
    img.alt=out.name+'，长按图片也可以保存'
    img.src=url;img.hidden=false
    if(!isCard)jump(q('.paperView'))
    button('download').disabled=false
    txt('.progress','图片已印好，手机也可以直接长按下方原图。')
   }catch{
    if(serial!==request)return
    txt('.progress','暂时没能印出来。请检查网络，再试一次。')
    button('download').disabled=false
    button('download').textContent='重新生成'
    button('download').dataset.retry=kind
   }
  },editing?390:0)
 }
 function pick(i){
  card=i;select('view',i)
  q('#words').placeholder=cards[i][3]
  print('card')
 }
 function switchTo(i){
  panel=i;page=0
  select('panel',game?i:i===2?1:0)
  visible('.post',i===2)
  visible('.review>.heading>.tabs',i===0)
  visible('.selfRanges',i===1)
  visible('.confirm',false)
  clearInterval(clock)
  unprint()
  if(i===1){
   options.requestBook('read')
   clock=setInterval(()=>{if(!document.hidden&&!preview&&q('.confirm').hidden)options.requestBook('read')},12000)
  }
  if(i===2)pick(card)
 }
 function act(action,node){
  if(node?.dataset.month){
   for(const btn of root.querySelectorAll('[data-month]'))btn.setAttribute('aria-pressed',String(btn===node))
   txt('.monthly',node.getAttribute('aria-label'))
  }
  if(!action)return
  if(action.startsWith('panel')){const n=+action.slice(5);switchTo(!game&&n===1?2:n);return}
  if(action.startsWith('mine')){mine=+action.slice(4)-1;page=0;show()}
  if(action.startsWith('view'))pick(+action.slice(4))
  if(action.startsWith('order')){order=+action.slice(5);drawRegions()}
  if(action==='memory')options.requestBook(personal.keep?'pause':'remember')
  if(action==='clear')visible('.confirm',true)
  if(action==='cancelClear')visible('.confirm',false)
  if(action==='clearNow'){visible('.confirm',false);options.requestBook('forget')}
  if(action==='prev'||action==='next'){
   page=(page+(action==='prev'?-1:1)+story.pages.length)%story.pages.length;leaf()
  }
  if(action==='atlasPrint')print('regions')
  if(action==='print')print('report')
  if(action==='back'){unprint();jump(q('.switch'))}
  if(action==='download'){
   if(out){
    try{out.save()}catch{txt('.progress','可以长按原图或右键另存。')}
   }else if(node.dataset.retry)print(node.dataset.retry)
  }
 }
 q('#words').oninput=()=>print('card',true)
 q('#words').onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()}
 q('.chapters').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act(e.key==='ArrowLeft'?'prev':'next')}
 }
 let start=null
 q('.chapter').onpointerdown=e=>{start=e.isPrimary?[e.clientX,e.clientY]:null}
 q('.chapter').onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.6)act(dx>0?'prev':'next')
  start=null
 }
 q('.chapter').onpointercancel=()=>{start=null}
 switchTo(0)
 return {act,book(value){personal=value;if(panel===1&&!preview)show()},
  update(next,index){if(range!==index)page=0;range=index;data=next;if(!preview&&panel===0)show()},
  dispose(){clearInterval(clock);free()}}
}
