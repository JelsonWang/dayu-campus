import {localSlides} from '../people/album.js'
import figures from './figures.cjs'
import {bindPictures} from './photos.js'
import {bindHistory} from './history.js'

const {lessons,updates,places,walks,people,thanks,qq,through,gates}=__CAMPUS_BOARD__
const campus={O:'老校区',N:'新校区'}
const tabs={home:'公告栏',updates:'历次更新',play:'漫游玩法',places:'待补地点',guide:'拍摄指南',credits:'共建名录'}
const entries=Object.fromEntries(places.map(p=>[p.id,p]))
const html=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const version=updates[0].version
const options=(pairs,v)=>pairs.map(([k,t])=>'<option value="'+html(k)+'"'+(String(k)===String(v)?' selected':'')+'>'+html(t)+'</option>').join('')
const action=(key,text,style='')=>'<button type="button" class="nbAct '+style+'" data-nb="'+html(key)+'">'+text+'</button>'
const intro=(title,txt)=>'<div class="nbIntro"><h2>'+title+'</h2><p>'+txt+'</p></div>'
const locationText=p=>[campus[p.site],p.bld,p.floor].filter(Boolean).join(' · ')
function tile(key,number,name,detail){
 return action(key,'<small>'+number+'</small><span><strong>'+name+'</strong><em>'+detail+'</em></span><b aria-hidden="true">›</b>','nbTile')
}
function home(site){
 return '<div class="nbCover"><div><small>双校区漫游　 /　 第 '+version+' 期</small>'+
  '<h2>'+html(updates[0].title)+'</h2><p>今天，校门口贴了什么？</p>'+
  action('updates','翻开本期　→','nbRed')+'</div><figure><img alt="'+campus[site]+'校门画笺" src="'+gates[site]+'"><figcaption>'+
  (site==='O'?'建桂街 · 东大门':'庾岭大道 · 正大门')+'</figcaption></figure></div>'+
  '<div class="nbTiles">'+tile('play','01','第一次回来','认路、合影、寄信，挑一件想做的事')+
  tile('places','02','还差哪一张','两座校园的 '+places.length+' 个采影点，按地点找')+
  tile('guide','03','带上相机再出发','翻看《回家》，沿着路找好站位')+
  tile('credits','04','谁在搭建余中','翻翻贡献名录，留下一条自己的线索')+'</div>'+
  '<div class="nbFoot">'+action('duty','校园值班室','nbLink')+action('join','我也来补一笔','nbLink')+'</div>'
}
function playList(){
 const cards=lessons.map(({id,title,topic,tag,photos},i)=>{
  const {key,w,h}=photos[0]
  return action('lesson:'+id,
   '<img data-photo="'+key+'" loading="lazy" alt="" width="'+w+'" height="'+h+'">'+
   '<span><small>'+String(i+1).padStart(2,'0')+'　'+html(tag)+'</small><strong>'+html(title)+'</strong>'+
   '<span>'+html(topic)+'</span></span>','nbCard')
 })
 return '<div class="nbPlay">'+intro('下课了，去哪儿？','点开一张照片，照着试一回。读完按返回，还在刚才翻到的地方。')+
  '<div class="nbCards">'+cards.join('')+'</div></div>'
}
function lesson(page){
 return '<article class="nbLesson"><small>'+html(page.tag)+'　/　'+html(page.topic)+'</small><h2>'+html(page.title)+'</h2>'+
  figures([page.photos[0]])+'<ol>'+page.steps.map(([title,body],i)=>
   '<li><h3>'+html(title)+'</h3><p>'+html(body)+'</p>'+(i===0?figures([page.photos[1]]):'')+'</li>').join('')+'</ol>'+
  action('back','‹  回到漫游玩法','nbRed')+'</article>'
}
function recordList(){
 return '<div class="nbRecords"><div class="nbFine nbArchiveNote">点标题翻开当期，点图放大。旧版画面保留了当时的按钮。</div>'+updates.map(({title,version,body,photos},i)=>
  '<article><details'+(!i?' open':'')+'><summary><small>'+html(version)+'</small><strong>'+html(title)+'</strong></summary>'+
  figures(photos)+body.split('　').map(t=>'<p>'+html(t)+'</p>').join('')+'</details></article>').join('')+'</div>'
}
function appreciation({version,title,name,names,text,details,photos}){
 const authors=(names||[name]).map(html).join('、')
 const label=html(version)+' 特别致谢'
 if(!title)return '<div class="nbIntro"><h2>'+label+' · '+authors+'</h2>'+(text?'<p>'+html(text)+'</p>':'')+'</div>'
 return '<article class="nbSurvey"><small>'+label+'</small><h2>'+html(title)+'</h2><strong>'+authors+'</strong>'+
  '<p>'+html(text)+'</p>'+figures(photos)+(details||[]).map(([subject,note])=>
   '<h3>'+html(subject)+'</h3><p>'+html(note)+'</p>').join('')+'</article>'
}
function credits(){
 return '<div class="nbContribute"><div><h2>这座校园，有你一笔</h2><p>照片、视频、素材和灵感，请到 QQ 群 <strong>'+qq+'</strong> 用纯文字登记。</p></div>'+
  action('join','填写贡献说明','nbRed')+'</div>'+
  thanks.map(appreciation).join('')+
  intro('GitHub 贡献名录','GitHub 会自动记录提交，无需在群里重复登记。这里按发布时的主线整理，本期收录至 '+through+'。')+
  '<div class="nbPeople">'+people.map(({login,intro,count},i)=>action('work:'+i,'<strong>'+html(login)+'</strong><span>'+count+' 笔提交　›</span><p>'+html(intro)+'</p>','nbPerson')).join('')+'</div>'
}
function work(i){
 const p=people[i]
 return intro(html(p.login),html(p.intro))+'<div class="nbWork">'+p.work.map(w=>'<section><small>'+html(w.version)+(w.pr?'　/　PR #'+w.pr:'')+'</small><h3>'+html(w.title)+'</h3><p>'+html(w.body)+'</p><code>'+w.ids.join('　')+'</code></section>').join('')+'</div>'
}
function join(point,draft){
 const sample='我提供了（素材、灵感、照片、视频或一段记忆）\n校区和地点　'+(point?locationText(point)+'，'+point.name+'（'+point.id+'）':'')+
  '\n拍摄或就读年份　\n具体内容和能补上的细节　\n来源与允许使用的范围　\n希望署名（也可匿名）　'
 return intro('把你记得的余中写下来','加入 QQ 群，在群里先发一段纯文字，写清自己提供了什么，再附上对应的照片、视频或其他素材。只有一个想法也欢迎。')+
  '<div class="nbGroup"><b>QQ 群　'+qq+'</b>'+action('copyQQ','复制群号')+'</div>'+
  '<label class="nbMessage">贡献说明<textarea rows="7" id="nbDraft" spellcheck="false">'+html(draft??sample)+'</textarea></label>'+
  '<div class="nbFoot"><output role="status">内容只在这里编辑，复制后请自行发到群里。</output>'+action('copy','复制纯文字','nbRed')+'</div>'+
  '<p class="nbFine">请只分享有权提供的素材，避开学生面孔、姓名和联系方式。通过 GitHub 提交的内容会自动留下贡献记录。</p>'
}
function siteChoice(current){
 return '<select aria-label="选择校区" data-filter="site">'+options(Object.entries(campus),current)+'</select>'
}
function pointLink(p){
 return action('point:'+p.id,'<small>'+p.id+'</small><span><strong>'+html(p.name)+'</strong><em>'+html([p.bld,p.floor].filter(Boolean).join(' · '))+'</em><b class="rank'+p.priority+'">'+html(p.rank.split(' ')[1])+'</b>','nbPoint')
}
function missing(filters){
 return intro('还差哪一张','先选校区，搜地名、教室或手册编号。点开看站在哪里、朝哪里拍。')+
  '<div class="nbFilters">'+siteChoice(filters.site)+'<select aria-label="优先级" data-filter="priority">'+
  options([['','全部优先级'],['1','优先拍'],['2','顺路拍'],['3','补细节']],filters.priority)+'</select>'+
  '<input aria-label="搜索待补地点" type="search" data-filter="q" placeholder="试试楼名或编号" value="'+html(filters.q)+'"></div><div class="nbResults"></div>'
}
function results(filters){
 const {site,q,priority}=filters,term=q.trim().toLowerCase().replace(/^([on])([1-9])$/,'$10$2')
 const hits=places.filter(p=>p.site===site&&(!priority||p.priority===Number(priority))&&
  [p.name,p.bld,p.floor,p.area,p.id,p.note,p.why].join(' ').toLowerCase().includes(term))
 const pages=Math.ceil(hits.length/12),offset=filters.page*12
 return '<div class="nbCount" role="status">'+campus[site]+'　·　'+hits.length+' 个地点</div>'+
  (hits.length?'<div class="nbPoints">'+hits.slice(offset,offset+12).map(pointLink).join('')+'</div>'+
    (pages>1?'<div class="nbPaging">'+(offset?action('prev','上一页'):'<span></span>')+
    '<span>'+(filters.page+1)+' / '+pages+'</span>'+(filters.page+1<pages?action('next','下一页'):'<span></span>')+'</div>':''):
   '<p>换个地名，或到另一座校园找找。</p>'+action('clear','清空筛选'))
}
function guide(site,zone){
 const routes=Object.entries(walks).filter(([,r])=>entries[r.ids[0]].site===site)
 const route=routes.find(([id])=>id===zone)?.[1]||routes[0][1]
 return intro('《回家》采影指南','先取得入校和拍摄许可。只拍获准记录的场景，避开人脸、姓名、课表和车牌。')+
  '<div class="nbHow"><section><b>01　先拍全景</b><p>在安全的公共位置站稳，画面放平。拍进楼角、路口或相邻建筑，让人认得方向。</p></section>'+
  '<section><b>02　再拍细节</b><p>靠近拍一张门窗、台阶或材质。有参照物时，把 A4 标尺放在同一平面，别挡通道。</p></section>'+
  '<section><b>03　带上编号</b><p>按点位编号整理原图，写清时间和朝向。拍不到的部分，文字描述也有用。</p></section></div>'+
  '<h3>挑一条顺路的路线</h3><div class="nbFilters">'+siteChoice(site)+
  '<select aria-label="选择采影路线" data-filter="zone">'+options(routes.map(([id,r])=>[id,id+'　'+r.name]),zone)+'</select></div>'+
  '<p class="nbRoute">'+html(route.lead)+'</p><div class="nbPoints">'+route.ids.map(id=>pointLink(entries[id])).join('')+'</div>'
}
function detail(p){
 const route=walks[p.zone],index=route.ids.indexOf(p.id)
 const src=gates[p.site]&&p.id===p.site+'01'?gates[p.site]:localSlides()?.[p.id]
 const pairs=[['待补细节',p.why],['站位与方向',p.loc],['第一张',p.one],['第二张',p.two],['比例参照',p.scale],['顺手记下',p.note]]
 return '<div class="nbSpot"><div><small>'+p.id+'　/　'+html(p.rank)+'</small><h2>'+html(p.name)+'</h2><p>'+html(locationText(p))+'</p>'+
  '<p>《回家》'+campus[p.site]+'册 · 第 '+p.page+' 页</p></div>'+
  (src?'<figure><img src="'+html(src)+'" alt="'+html(p.name)+'参考画笺"><figcaption>取景示意 · 余中画笺</figcaption></figure>':'')+'</div>'+
  '<dl>'+pairs.filter(([,value])=>value).map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+html(value)+'</dd></div>').join('')+'</dl>'+
  '<p class="nbFine">请先取得许可，只在安全位置拍摄，避开人脸和个人信息。</p>'+
  '<div class="nbFoot">'+action('route:'+p.zone,'查看同一路线')+action('join:'+p.id,'我有这里的资料','nbRed')+'</div>'+
  '<div class="nbPaging">'+(index?action('flip:'+route.ids[index-1],'上一处'):'<span></span>')+
  '<span>本线 '+(index+1)+' / '+route.ids.length+'</span>'+(index+1<route.ids.length?action('flip:'+route.ids[index+1],'下一处'):'<span></span>')+'</div>'
}
async function copyText(text,target){
 try{await navigator.clipboard.writeText(text);return true}
 catch{
  const temp=target||document.createElement('textarea')
  if(!target){
   temp.value=text
   temp.style.cssText='position:absolute;inset:0;width:1px;height:1px'
   document.getElementById('campusBulletin').append(temp)
  }
  temp.focus({preventScroll:true});temp.select()
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  if(!target)temp.remove()
  return ok
 }
}

export function mountBulletin({start,finish,duty}){
 const desk=document.createElement('dialog')
 desk.id='campusBulletin'
 desk.setAttribute('aria-label','校园公告栏')
 desk.innerHTML='<div class="nbFrame"><div class="nbTop">'+action('back','‹ <span>返回</span>','nbBack')+
  '<strong>校园公告栏</strong><button type="button" aria-label="关闭公告栏" data-nb="close">×</button></div>'+
  '<div class="nbPaper"><nav aria-label="公告栏目">'+Object.entries(tabs).map(([key,label])=>action(key,label)).join('')+
  '</nav><div class="nbBody" tabindex="0"></div></div></div>'
 document.body.append(desk)
 const view=desk.querySelector('.nbBody'),name=desk.querySelector('.nbTop strong')
 let site,history=[],active,returnTo
 const drafts=new Map()
 function draw(restore=false){
  const {key,arg,filters}=active
  const tab=key==='lesson'?'play':key==='work'||key==='join'?'credits':key==='point'?(history[history.length-1]?.key||'places'):key
  for(const b of desk.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.nb===tab?'page':'false')
  name.textContent=(site==='O'?'老校区':'新校区')+' · 校园公告栏'
  const render={
   home:()=>home(site),play:playList,lesson:()=>lesson(lessons.find(p=>p.id===arg)),
   places:()=>missing(filters),guide:()=>guide(filters.site,filters.zone),point:()=>detail(entries[arg]),
   updates:recordList,credits,work:()=>work(arg),join:()=>join(entries[arg],drafts.get(arg))
  }
  view.innerHTML=render[key]()
  if(key==='places')view.querySelector('.nbResults').innerHTML=results(filters)
  if(key==='play'||key==='lesson')bindPictures(view.firstElementChild)
  if(key==='updates'){
   const root=view.querySelector('.nbRecords')
   bindHistory(root,updates,filters)
   if(filters.open)for(const [i,d] of [...root.querySelectorAll('details')].entries())d.open=filters.open[i]
   root.addEventListener('input',e=>{if(e.target.type==='search')view.scrollTop=0})
  }
  const img=view.querySelector('.nbSpot img')
  if(img)img.onerror=()=>img.parentNode.hidden=true
  view.scrollTop=restore?active.top:0
  const focus=restore&&active.last&&view.querySelector('[data-nb="'+active.last+'"]')
  ;(focus||view).focus({preventScroll:true})
 }
 function go(key,arg='',replace=false){
  if(active&&!replace){
   active.top=view.scrollTop
   if(active.key==='updates')active.filters.open=[...view.querySelectorAll('details')].map(d=>d.open)
   history.push(active)
  }
  active={key,arg,filters:{site:key==='guide'&&arg?arg[0]:site,zone:key==='guide'?arg:'',page:0,q:'',priority:''}}
  draw()
 }
 function close(silent=false){
  if(!desk.open)return
  document.querySelector('.dyLightbox[open]')?.close()
  document.querySelector('.dyBatch[open]')?.close()
  desk.close()
  view.replaceChildren()
  history=[];active=null
  const cb=returnTo
  returnTo=null
  if(!silent){finish();cb?.()}
 }
 function back(){
  if(!history.length){close();return}
  active=history.pop()
  draw(true)
 }
 desk.addEventListener('cancel',e=>{e.preventDefault();back()})
 desk.addEventListener('click',async e=>{
  if(e.target===desk){
   const r=desk.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
   return
  }
  const b=e.target.closest('[data-nb]')
  if(!b||!active)return
  const [key,arg]=b.dataset.nb.split(':')
  if(view.contains(b))active.last=b.dataset.nb
  const f=active.filters
  if(key==='duty'){duty();return}
  if(key==='back'||key==='play'&&active.key==='lesson')back()
  else if(key==='close')close()
  else if(key==='prev'||key==='next'||key==='clear'){
   if(key==='clear')Object.assign(f,{priority:'',q:'',page:0})
   else f.page+=key==='next'?1:-1
   draw()
  }else if(key==='copy'||key==='copyQQ'){
   const output=view.querySelector('output'),target=key==='copy'?view.querySelector('textarea'):null
   const ok=await copyText(target?target.value:qq,target)
   output.textContent=ok?(target?'已复制，粘贴到群聊即可。':'已复制 QQ 群号。'):
    (target?'已选中，请用系统菜单复制。':'请长按群号复制。')
  }else if(key==='route')go('guide',arg)
  else if(key==='flip')go('point',arg,true)
  else if(key!==active.key)go(key,arg)
 })
 view.addEventListener('input',e=>{
  const t=e.target,k=t.dataset.filter
  if(t.id==='nbDraft')drafts.set(active.arg,t.value)
  if(!k)return
  const f=active.filters
  f[k]=t.value;f.page=0
  if(k==='site')f.zone=''
  if(active.key==='places')view.querySelector('.nbResults').innerHTML=results(f)
  else if(active.key==='guide')draw()
 })
 function open(campusId,key='home',onReturn){
  if(desk.open||!Object.hasOwn(tabs,key))return false
  start()
  site=campusId==='new'?'N':'O'
  returnTo=onReturn
  desk.showModal()
  go(key)
  return true
 }
 return {open,active:()=>desk.open,dismiss:()=>close(true)}
}
