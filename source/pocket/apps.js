import {pi,markArt} from './icons.js'
import {journey} from './ride.js'

const by=id=>document.getElementById(id)
const names={old:'老校区',new:'新校区'}
const addresses={old:'建桂街 · 东大门',new:'庾岭大道 · 校门'}
const school={old:'大余中学初中部',new:'江西省大余中学'}

// 应用只接管两片内屏，不再创建第二个漫游、信箱或存档。
export function mountApps({scr,api,button,minimal,leave,shelf}){
 function panel(selector){
  const node=document.createElement('div')
  node.className='pxPane'
  scr.querySelector(selector+' .pkInside').append(node)
  return node
 }
 const left=panel('.pkLeaf'),right=panel('.pkRight')
 const route=journey({api,scr,leave,minimal})
 const title={places:'地图出行',path:'骑行路线',campusBoard:'校友信箱',help:'设置',shelf:'资料馆'}
 const close=button('close',pi('close'),'收起手机','class="pxClose"')
 const nav=id=>'<header class="pxNav">'+button('back',pi('back'),id==='path'?'返回地图':'返回手机桌面')+
  '<h3 id="pxName">'+title[id]+'</h3>'+close+'</header>'
 const heading=text=>'<div class="pxHeading"><h4>'+text+'</h4>'+close+'</div>'
 const item=(id,icon,label,note='',disabled=false)=>button(id,
  pi(icon)+'<span>'+label+(note?'<small>'+note+'</small>':'')+'</span>'+pi('arrow'),'','class="pxItem"'+(disabled?' disabled':''))
 let shown='',draw=0,previous
 const campusName=()=>names[api.site()]
 const next=()=>api.site()==='old'?'new':'old'
 function resize(){
  if(draw)cancelAnimationFrame(draw)
  if(shown==='places'){
   draw=requestAnimationFrame(()=>{draw=0;const node=by('pxMap');if(node&&scr.open)api.map(node)})
  }
 }
 function map(){
  const site=api.site(),other=next()
  left.innerHTML=nav('places')+
   '<button type="button" id="pxPlan" data-run="atlas" aria-label="展开校内地图，查找地点"><canvas id="pxMap"></canvas><span>'+pi('full')+'展开校内地图</span></button>'+
   '<div class="pxHere">'+pi('pin')+'<div><small>'+campusName()+' · '+(api.walk()?'当前位置':'当前视野')+'</small><strong></strong></div></div>'
  left.querySelector('strong').textContent=by('pkHere').textContent
  right.innerHTML=heading('校内找路')+
   '<div class="pxList pxFind">'+item('atlas','search','搜索校园地点','选一个地点，查看路线或直接到达')+
   item('floors','home','楼层与房间','查门牌、找教室')+'</div>'+
   '<div class="pxFav"><h4>'+pi('heart')+'收藏地点</h4>'+
   button('path','<span class="pxGate" data-campus="'+other+'"></span><span class="pxDest"><b>'+names[other]+'</b><small>'+addresses[other]+'</small></span>'+
   '<span class="pxCycle">'+pi('bike')+'骑行</span>','骑行去'+names[other],'id="pxFavorite"')+'</div>'
  resize()
 }
 function path(){
  const site=api.site(),target=next()
  left.innerHTML=nav('path')+route.map(site==='old')
  right.innerHTML=heading('小电驴 · 跨校骑行')+
   '<div class="pxStations"><div><em>起</em><span>'+school[site]+'<small>'+names[site]+'</small></span></div>'+
   '<div><em>终</em><span>'+school[target]+'<small>'+names[target]+'</small></span></div></div>'+
   '<div class="pxTripInfo"><div class="pxEstimate">'+pi('bike')+'<b><small>预计</small>'+route.minutes(target)+'<small>分钟</small></b><span>约 4.9 公里</span></div>'+
   '<div class="pxRoads">'+(site==='old'?'胜利路　→　庾岭大道':'庾岭大道　→　胜利路')+'</div>'+
   '<p>游戏里只用几秒，骑到'+(target==='old'?'东大门':'新校门')+'就能接着逛。</p></div>'+
   '<div id="pxRiding" hidden>'+route.scooter()+'<b id="pxRideLine" role="status">骑车记得戴好头盔哟</b><div class="pxMeter"><i></i></div></div>'+
   '<div class="pxGo"><div><b id="pxRemaining"></b><small id="pxTrack">小电驴 · 漫游示意</small></div>'+
   button('ride',pi('bike')+'开始骑行','','id="pxStart"')+button('skip','直接到达'+pi('arrow'),'','id="pxSkip" hidden')+'</div>'
 }
 function mail(){
  left.innerHTML=nav('campusBoard')+
   '<div class="pxStation pkArt"><div class="pxLetter"><div><b>见字如面</b><span>给回到余中的你</span></div>'+
   '<span class="pxPostmark"><svg aria-hidden="true"><use href="#badge"/></svg></span></div></div>'+
   '<p class="pxByline">'+campusName()+' · 余中邮局</p>'
  right.innerHTML=heading('收信与寄信')+
   '<div class="pxList pxMail">'+item('mail-read','book','校友来信','读一封信，也翻翻大家的便签')+
   item('mail-random','letter','随机抽一封','让一段回忆自己找来')+
   item('mail-write','pen','写信或便签','拿一张答题卡，或撕下一页彩纸')+
   item('mail-cards','stack','余中明信片','翻看手绘校园，挑一张留作纪念')+
   '</div><p class="pxPrivacy">署名自由填写，未经身份核实。投稿经审核后公开。</p>'
 }
 function library(){
  left.innerHTML=nav('shelf')+
   '<div class="pxList pxCollection">'+item('page-atlas','map','老校楼距','对照老校区各栋楼之间的距离')+
   item('page-guide','stack','影像对照','把实景与两座校园放在一起看')+
   item('page-role','user','角色卡','看看校园里有哪些熟悉的身影')+
   item('source','book','资料来源','了解校园的还原依据')+'</div>'
  right.innerHTML=heading('一起共建')+
   '<div class="pxList pxCollection">'+item('page-rooms','tag','标房间','在楼层图上补充教室和房间')+
   item('page-join','pen','共建留言','告诉我们哪里还可以改得更像')+
   item('duty','clock','校园值班室','回校年报、我的漫游和明信片')+
   item('notices','book','校园公告栏','玩法、历次更新和拍摄指南')+
   item('page-version','down','版本与下载',shelf.caption())+'</div>'
 }
 function settings(){
  const select=(id,name)=>'<label><span>'+name+'</span><select data-link="'+id+'">'+Array.from(by(id).options,o=>'<option value="'+o.value+'">'+o.textContent+'</option>').join('')+'</select></label>'
  const check=(id,name)=>'<label><span>'+name+'</span><input type="checkbox" data-link="'+id+'"></label>'
  const slider=(id,name)=>'<label class="pxRange"><span>'+name+'</span><input type="range" data-link="'+id+'" min="'+by(id).min+'" max="'+by(id).max+'" step="'+by(id).step+'"><output></output></label>'
  left.innerHTML=nav('help')+
   '<div class="pxOwner">'+markArt('idBtn','owner')+'<div><b></b><small>'+campusName()+'</small></div></div>'+
   '<div class="pxList pxPersonal">'+item('edit','user','人物与校牌','昵称、班级、形象和照片',by('personalSettings').hidden)+
   item('time','sun','时间与天气','季节、晚霞和星空')+
   item('page-version','down','版本与更新',shelf.caption())+
   item('duty','clock','校园值班室','在校人数和匿名统计设置')+
   item('manual','book','操作指南','键位、共建和资料来源')+'</div>'
  right.innerHTML=heading('漫游设置')+
   '<div class="pxScroll"><section class="pxGraphics">'+select('graphicsQuality','画质')+select('sceneMotion','场景动效')+
   '<p id="pxGraphicsStatus" aria-live="polite"></p></section>'+select('pocketScheme','界面布局')+select('pocketMotion','手机与骑行动画')+
   select('motion','漫游方式')+select('inputScheme','操作方式')+
   select('turnStyle','鼠标视角')+slider('speedMove','移动速度')+slider('speedLook','转向灵敏度')+
   check('natureSound','环境音效')+
   '<div class="pxTools">'+button('resetLook','恢复默认操控')+button('startMouse','开始鼠标跟随')+
   (by('personalSettings').hidden?'':button('replay','重看录取通知书'))+'</div><p class="pxHint"></p></div>'
  syncSettings()
 }
 function syncSettings(){
  const el=right.querySelector('[data-link="turnStyle"]')
  if(!el)return
  left.querySelector('.pxOwner b').textContent=api.name()||'余中访客'
  for(const field of right.querySelectorAll('[data-link]')){
   const k=field.dataset.link
   if(field.type==='checkbox')field.checked=by(k).checked
   else field.value=by(k).value
   if(field.type==='range')field.nextElementSibling.value=k==='speedLook'?field.value+'%':(+field.value).toFixed(1)+'×'
   if(k==='turnStyle')field.parentNode.hidden=api.touch()||api.still()
   if(k==='speedMove')field.parentNode.hidden=api.still()
  }
  right.querySelector('[data-run=startMouse]').hidden=api.touch()
  right.querySelector('#pxGraphicsStatus').textContent=by('graphicsStatus').textContent
  const choice=by('pocketScheme').value,motion=by('pocketMotion').value
  const info=motion==='off'?'已关闭手机与骑行动画。':motion==='on'?'掏手机和骑行时播放动画，骑行可以跳过。':
   minimal()?(api.still()?'跟随系统时，定点看景不播放动画。':'系统正减少动态效果。')+'选「开启动画」可单独开启。':''
  right.querySelector('[data-link=pocketMotion] option[value=auto]').textContent='跟随系统'+(motion==='auto'?(minimal()?' · 关':' · 开'):'')
  right.querySelector('.pxHint').textContent=info||(choice==='classic'?'收起手机后恢复原界面。按 Tab 或 O 仍可打开。':
   choice==='full'?'收起手机后只保留手机入口和现场操作。':'点左上角小地图或按 M 看附近，点地点名或按 B 快速步行。')
 }
 const change=e=>{
  const field=e.target
  const k=field.dataset.link
  if(!k||e.type!==(field.type==='range'?'input':'change'))return
  const control=by(k)
  if(field.type==='checkbox')control.checked=field.checked
  else control.value=field.value
  control.dispatchEvent(new Event(e.type,{bubbles:true}))
  syncSettings()
 }
 right.addEventListener('input',change)
 right.addEventListener('change',change)
 function show(id){
  if(!Object.prototype.hasOwnProperty.call(title,id))return
  if(!shown)previous=document.activeElement
  route.cancel()
  shown=id
  scr.dataset.app=id
  scr.setAttribute('aria-labelledby','pxName')
  if(id==='help')settings()
  else if(id==='campusBoard')mail()
  else if(id==='shelf')library()
  else if(id==='path')path()
  else map()
  left.scrollTop=right.scrollTop=0
  left.querySelector('[data-run=back]').focus({preventScroll:true})
 }
 function reset(){
  if(!shown)return
  pause()
  left.replaceChildren();right.replaceChildren()
  delete scr.dataset.app
  scr.setAttribute('aria-labelledby','pkTitle')
  shown=''
  if(scr.open){
   const target=previous&&scr.contains(previous)&&previous.offsetWidth?previous:by('pkClose')
   target.focus({preventScroll:true})
  }
  previous=null
 }
 function pause(){
  if(draw)cancelAnimationFrame(draw)
  draw=0;route.cancel()
 }
 function back(){
  if(!shown)return false
  if(shown==='path'){
   show('places')
   by('pxFavorite').focus({preventScroll:true})
  }else reset()
  return true
 }
 function handle(id){
  // 版本窗口在启动页上层打开，关闭后继续留在手机设置。
  if(id==='notices'){api.bulletin('home');return true}
  if(id==='page-version'){shelf.open('version');return true}
  if(id==='resetLook'&&shown==='help'){by('resetLook').click();syncSettings();return true}
  if(id==='path'&&shown==='places'){show('path');return true}
  if(id==='ride'&&shown==='path'){route.start(next());return true}
  if(id==='skip'&&shown==='path'){route.finish();return true}
  return false
 }
 return {show,handle,back,reset,pause,resize,reduce:route.finish,refreshSettings:()=>{if(shown==='help')syncSettings()}}
}
