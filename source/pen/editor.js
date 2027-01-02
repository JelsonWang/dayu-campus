import {blank,backing,paint,stroke,fresh,wet} from './paint.js'
import {validPage} from './store.js'

const template=`<div class="writingTop"><div><small></small><h2 id="boardName"></h2></div>
 <button type="button" data-action="leave" aria-label="完成书写，回到漫游">完成</button></div>
 <div class="writingTabs" role="group" aria-label="选择板面"></div>
 <div class="writingScroll"><div class="writingFrame">
  <canvas class="writingBase" aria-hidden="true"></canvas>
  <canvas class="writingWork" aria-label="用鼠标、触笔或手指书写"></canvas>
  <i class="writingCursor"></i><div class="writingHands" aria-hidden="true"></div>
 </div></div>
 <div class="writingText" hidden>
  <textarea maxlength="180" rows="2" placeholder="写下文字，再点黑板选择落笔处" aria-label="白色粉笔字"></textarea>
  <button data-action="center">写在中间</button>
 </div>
 <div class="writingTools" role="group" aria-label="书写工具">
  <div class="writingGroup">
   <button data-tool="draw">粉笔</button><button data-tool="type">打字</button><button data-tool="rub">板擦</button>
  </div>
  <div class="writingGroup writingSize">
   <button data-size="0" aria-label="细"><i></i></button><button data-size="1" aria-label="中"><i></i></button><button data-size="2" aria-label="粗"><i></i></button>
  </div>
  <div class="writingGroup">
   <button data-action="undo">撤销</button><button data-action="redo">重做</button>
   <button data-action="clean">整板擦除</button><button data-action="restore">还原板书</button>
  </div>
  <button data-action="zoom" aria-pressed="false">放大</button>
  <button data-action="picture">保存图片</button>
  <button data-action="bring" hidden>带本机板书进来</button>
 </div>
 <div class="writingFoot"><span role="status"></span>
  <details><summary>本机备份</summary>
   <p>黑板只存在此浏览器里。网站更新会保留笔迹。换设备或清理网站数据前，请导出备份。恢复只补空缺，不覆盖已有板书。</p>
   <button data-action="export">备份所有黑板</button><button data-action="import">从文件恢复</button><button data-action="shelf">同游板书</button>
   <input type="file" accept=".json,application/json" hidden>
  </details>
 </div>`
import {saveMedia as save} from '../save-media.js'
const scaled=a=>Math.round(Math.max(0,Math.min(1,a))*4095)
export function editor(book,leave,files){
 const dialog=document.createElement('dialog')
 dialog.id='boardDesk'
 dialog.setAttribute('aria-labelledby','boardName')
 dialog.innerHTML=template
 document.body.append(dialog)
 const shared=!!book.shared,guest=shared&&!book.host
 if(shared)dialog.classList.add('sharedBoard')
 const $=query=>dialog.querySelector(query),all=query=>dialog.querySelectorAll(query)
 const action=name=>$('[data-action="'+name+'"]')
 const work=$('.writingWork'),base=$('.writingBase'),frame=$('.writingFrame'),g=work.getContext('2d')
 const tabs=$('.writingTabs'),field=$('textarea'),spot=$('.writingCursor'),paper=$('.writingScroll')
 let board,ops=[],redo=[],strokeNow=null,id=null,point=null,tool='draw',size=1,preview,history=[],flip=0
 let wait=0,reading=false,timer,confirm,unlock=0,queue=0,lastWet=0
 const tip=t=>$('.writingFoot span').textContent=t
 const roomTip=()=>board.water?'同游共写 · 每笔约两分半后开始变淡，水迹不进存档。':'同游共写 · 撤销只退自己的笔，字迹与本机黑板分开。'
 const defaultTip=()=>guest?'同游共写 · 可撤销自己的笔，擦板和导入由房主操作。':shared?roomTip():board.water?'约两分半开始变淡，每笔独自晾干。':'白粉笔 · 只在这台设备显示，原板书可用板擦擦除。'
 function resetTip(){
  if(shared){tip(defaultTip());return}
  if(!book.canSave||book.pages.get(board.key)?.unsaved)tip(board.water?'只能保留到本页关闭，请先保存图片。':'只在本页保留，请先保存图片或导出备份。')
  else tip(defaultTip())
 }
 function updateButtons(){
  const state=shared?book.history(board.key):{undo:history.length,redo:redo.length}
  action('undo').disabled=!state.undo
  action('redo').disabled=!state.redo
  action('restore').disabled=!ops.length
  action('clean').disabled=board.water?!ops.length:ops.at(-1)?.[0]==='clean'
 }
 function repaint(){
  cancelAnimationFrame(queue);queue=0
  paint(preview,board,ops)
  g.clearRect(0,0,work.width,work.height);g.drawImage(preview,0,0)
  updateButtons()
  if(shared)sketch()
 }
 const hands=$('.writingHands')
 function sketch(){
  if(!board)return
  g.clearRect(0,0,work.width,work.height);g.drawImage(preview,0,0)
  const chips=[]
  for(const {op,id,name} of book.pencils(board.key)){
   stroke(g,op)
   const path=op[2],chip=document.createElement('span')
   const x=path[path.length-2]/40.95,y=path[path.length-1]/40.95
   chip.textContent=name
   chip.style.cssText='--swatch:'+((id*83+160)%360)+';left:'+x+'%;top:'+y+'%;--x:'+(x>65?'-100%':'0%')+';--y:'+(y<20?'5px':'calc(-100% - 5px)')
   chips.push(chip)
  }
  hands.replaceChildren(...chips)
  if(strokeNow)stroke(g,strokeNow)
 }
 function roomLabel(){
  const n=book.names(board.key).length+1
  $('.writingTop small').textContent='同游共写  ·  '+n+' 人在这块板上  ·  '+(board.water?'水写石板':'黑板')
 }
 function update(key,kind,message){
  if(!shared||!dialog.open||board?.key!==key)return
  if(kind==='live'){sketch();return}
  if(kind==='focus'){roomLabel();sketch();return}
  ops=book.read(key)
  repaint()
  if(kind==='error')tip(message)
  else if(kind==='local')tip('正在同步…')
  else if(!confirm&&tool!=='type')resetTip()
 }
 function resetConfirm(){
  clearTimeout(unlock);confirm=''
  action('clean').textContent=board.water?'擦干':'整板擦除'
  action('restore').textContent='还原板书'
 }
 function apply(next){
  const add=next.length===ops.length+1&&next.every((op,i)=>i===ops.length||op===ops[i])
  ops=next
  if(add&&!board.water){
   cancelAnimationFrame(queue);queue=0
   stroke(preview.getContext('2d'),ops.at(-1))
   g.clearRect(0,0,work.width,work.height);g.drawImage(preview,0,0)
   updateButtons()
  }else repaint()
  const n=++wait
  book.set(board.key,ops).then(r=>{
   if(n!==wait||!dialog.open)return
   tip(r.ok?(board.water?defaultTip():'已存到本机 · 更新后保留，不会上传。'):r.conflict?
    '另一页已改过这块板。这里的更改只在本页，请先保存图片或备份。':'本机存储不可用，请先保存图片或备份。')
  })
 }
 function change(next,cmd){
  resetConfirm()
  if(shared){
   const op=cmd?[cmd]:next.at(-1)
   if(!book.request('add',board.key,op)){repaint();tip('暂时没能同步，请稍后再写。')}
   return
  }
  if(!validPage({key:board.key,ops:next})){
   repaint();tip('这块板的笔画已满，请先保存图片，再清理板面。');return
  }
  history.push(ops)
  if(history.length>60)history.shift()
  redo=[];apply(next)
 }
 function tick(){
  if(!board?.water||!dialog.open||id!==null)return
  const time=Date.now(),t=ops.reduce((v,a)=>v+wet(time-a[3]),0)
  if(t!==lastWet){
   lastWet=t
   const alive=fresh(ops,time)
   if(alive.length!==ops.length&&!shared)apply(alive)
   else repaint()
  }
 }
 function weight(){return (board.water?[20,47,79]:tool==='type'?[67,119,180]:tool==='rub'?[55,118,215]:[6,12,22])[size]}
 function useTool(name){
  tool=name;spot.hidden=true;resetConfirm()
  for(const b of all('[data-tool]'))b.setAttribute('aria-pressed',String(b.dataset.tool===name))
  for(const b of all('[data-size]'))b.setAttribute('aria-pressed',String(+b.dataset.size===size))
  $('.writingText').hidden=name!=='type'
  work.style.cursor=name==='type'?'text':'crosshair'
  if(name!=='type')resetTip()
  if(name==='type'){
   tip('点黑板指定文字的开头。换行请按回车。')
   field.focus({preventScroll:true})
  }
 }
 function select(next,group){
  wait++;cancelStroke()
  board=next
  ops=book.read(board.key)
  history=[];redo=[];lastWet=0
  dialog.dataset.kind=board.water?'water':'chalk'
  dialog.dataset.surface=board.key
  $('#boardName').textContent=board.name
  const info=$('.writingTop small')
  if(board.water){
   const {section,span,depth}=board.slab
   info.textContent='水写台 · '+section+'　约 '+span.toFixed(2)+' × '+depth.toFixed(2)+' 米'
  }else info.textContent=(board.key.startsWith('old/')?'老校区':'新校区')+'　讲台黑板'
  for(const b of all('[data-tool]')){
   b.hidden=board.water&&b.dataset.tool!=='draw'||guest&&b.dataset.tool==='rub'
   if(b.dataset.tool==='draw')b.textContent=board.water?'毛笔蘸水':'粉笔'
  }
  $('details').hidden=!!board.water||shared
  action('restore').hidden=!!board.water||guest
  action('clean').hidden=guest
  action('bring').hidden=!!board.water||!shared||guest
  if(shared){hands.replaceChildren();book.focus(board.key);roomLabel()}
  $('details').open=false
  tabs.replaceChildren();tabs.hidden=!group.length
  for(const item of group){
   const b=document.createElement('button')
   b.textContent=item.water?item.number+' 号':(item.side>0?'左侧黑板':'右侧黑板')
   b.setAttribute('aria-pressed',String(item===board))
   b.onclick=()=>{if(item!==board)select(item,group)}
   tabs.append(b)
  }
  preview=blank(board)
  for(const canvas of [base,work]){canvas.width=preview.width;canvas.height=preview.height}
  frame.style.setProperty('--ratio',work.width/work.height)
  dialog.classList.toggle('squareBoard',!!board.side)
  dialog.classList.remove('zoomBoard')
  action('zoom').setAttribute('aria-pressed','false')
  action('zoom').textContent='放大'
  backing(base,board)
  repaint()
  field.value='';size=1;useTool('draw');resetTip()
  paper.scrollTop=paper.scrollLeft=0
 }
 function xy(e){
  const r=work.getBoundingClientRect()
  return [scaled((e.clientX-r.left)/r.width),scaled((e.clientY-r.top)/r.height)]
 }
 function cursor(e){
  const [x,y]=xy(e),radius=weight()/10
  spot.hidden=tool==='type'||(!board.water&&e.pointerType==='touch')
  spot.style.left=x/40.95+'%';spot.style.top=y/40.95+'%'
  spot.style.height=radius+'%'
 }
 function addText(at){
  const text=field.value.trim()
  if(!text){field.focus();tip('先输入文字，再点黑板。');return}
  if(text.split('\n').length>10){tip('请将一段粉笔字分成最多十行。');return}
  const s=weight()
  if(!at){
   g.font=s*work.height/1000+'px KaiTi, STKaiti, FangSong, "Kaiti SC", serif'
   const lines=text.split('\n'),w=Math.max(...lines.map(t=>g.measureText(t).width))
   at=[scaled(.5-w/work.width*.5),scaled(.5-(lines.length-1)*s/1000*.64)]
  }
  change([...ops,['type',s,at,text]])
  if(ops.at(-1)?.[3]===text)field.value=''
 }
 function draw(){
  queue=0
  if(!strokeNow)return
  if(shared){sketch();book.working(board.key,strokeNow);return}
  g.clearRect(0,0,work.width,work.height);g.drawImage(preview,0,0);stroke(g,strokeNow)
 }
 function cancelStroke(){
  if(id===null)return
  if(shared)book.working(board.key,null)
  const pointer=id;strokeNow=null;id=null
  if(work.hasPointerCapture(pointer))work.releasePointerCapture(pointer)
  repaint()
 }
 function append(e){
  const pos=xy(e),v=strokeNow[2]
  if(v.length>=16384||Math.abs(pos[0]-point[0])+Math.abs(pos[1]-point[1])<3)return
  v.push(...pos);point=pos
 }
 work.onpointerdown=e=>{
  if(id!==null||!e.isPrimary||e.button!==0||reading)return
  e.preventDefault()
  resetConfirm()
  if(tool==='type'){addText(xy(e));return}
  work.setPointerCapture(e.pointerId);id=e.pointerId
  point=xy(e)
  strokeNow=board.water?['water',weight(),point.slice(),Date.now()]:[tool,weight(),point.slice()]
  cursor(e);draw()
 }
 work.onpointermove=e=>{
  if(id===null){cursor(e);return}
  if(id!==e.pointerId)return
  for(const v of e.getCoalescedEvents?.()||[])append(v)
  append(e);cursor(e)
  if(!queue)queue=requestAnimationFrame(draw)
 }
 work.onpointerup=e=>{
  if(id!==e.pointerId)return
  append(e)
  const op=strokeNow
  id=null;strokeNow=null;spot.hidden=true
  change([...ops,op])
 }
 work.onpointercancel=work.onlostpointercapture=e=>{if(id===e.pointerId)cancelStroke()}
 work.onpointerleave=()=>spot.hidden=true
 work.oncontextmenu=e=>e.preventDefault()
 for(const b of all('[data-tool]'))b.onclick=()=>{if(id===null)useTool(b.dataset.tool)}
 for(const b of all('[data-size]'))b.onclick=()=>{if(id===null){size=+b.dataset.size;useTool(tool)}}
 action('center').onclick=()=>addText()
 for(const cmd of ['undo','redo'])action(cmd).onclick=()=>{
  if(id!==null)return
  resetConfirm()
  if(shared){book.request(cmd,board.key);return}
  const [from,to]=cmd==='undo'?[history,redo]:[redo,history]
  if(from.length){to.push(ops);apply(fresh(from.pop()))}
 }
 for(const name of ['clean','restore'])action(name).onclick=()=>{
  if(id!==null)return
  if(confirm!==name){
   resetConfirm();confirm=name;action(name).textContent=name==='clean'?'确认擦除':'确认还原'
   if(shared){action(name).textContent=name==='clean'?'为全房擦除？':'为全房还原？';tip('这会改变房间里所有人看到的这块板，点第二次确认。')}
   unlock=setTimeout(()=>{resetConfirm();resetTip()},3600);return
  }
  change(board.water||name==='restore'?[]:[['clean']],board.water?'restore':name)
 }
 action('zoom').onclick=()=>{
  const zoom=dialog.classList.toggle('zoomBoard')
  action('zoom').setAttribute('aria-pressed',String(zoom));action('zoom').textContent=zoom?'缩回':'放大'
  tip(zoom?'拖动画板外沿或滚动条移动视野。':defaultTip())
 }
 action('bring').onclick=()=>{if(shared&&!board.water)files.bring(board,book)}
 action('shelf').onclick=async()=>{
  if(shared||board.water)return
  $('details').open=false
  dialogPair()
  files.show()
 }
 function dialogPair(){
  document.getElementById('inkShelf').addEventListener('close',()=>{
   if(!dialog.open)return
   ops=book.read(board.key);history=[];redo=[];repaint();resetTip()
  },{once:true})
 }
 action('picture').onclick=()=>{
  const c=blank(board,work.height),ctx=c.getContext('2d')
  ctx.drawImage(base,0,0);ctx.drawImage(work,0,0)
  c.toBlob(blob=>save(blob,board.name.replace(/\s/g,'')+(board.side>0?'左板':board.side<0?'右板':'')+'.png'))
 }
 action('export').onclick=()=>{
  const data=book.backup()
  if(!data.boards.length){tip('本机还没有改动过的黑板。');return}
  save(new Blob([JSON.stringify(data)],{type:'application/json'}),'余中板书-'+new Date().toISOString().slice(0,10)+'.json')
  tip('已导出 '+data.boards.length+' 块黑板。水迹不写入备份。')
 }
 function lockImport(on){
  for(const el of all('.writingTools,.writingTabs,.writingText,details'))el.inert=on
  dialog.setAttribute('aria-busy',String(on))
 }
 const upload=$('input[type=file]')
 action('import').onclick=()=>upload.click()
 upload.onchange=async()=>{
  if(reading||!upload.files.length)return
  reading=true;lockImport(true);tip('正在读取本机备份…')
  const n=flip
  try{
   const {added,untouched,failed}=await book.merge(upload.files[0])
   if(!dialog.open)return
   ops=book.read(board.key);history=[];redo=[];repaint()
   if(n!==flip){resetTip();return}
   tip('恢复 '+added+' 块，保留原有 '+untouched+' 块。'+(failed?'有 '+failed+' 块未能存入本机。':''))
  }catch{if(dialog.open&&n===flip)tip('未能读取，请选择本工具导出的板书备份。')}
  finally{reading=false;upload.value='';lockImport(false)}
 }
 function close(){
  if(!dialog.open)return
  cancelStroke()
  clearInterval(timer);clearTimeout(unlock)
  flip++
  dialog.close()
  if(shared){book.focus('');hands.replaceChildren()}
  history=[];redo=[];ops=[];board=null;preview=null
  work.width=base.width=1
  leave()
 }
 action('leave').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=e=>{
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
 }
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
  if(reading||e.target===field)return
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();action(e.shiftKey?'redo':'undo').click()}
 })
 return {close,update,destroy(){close();dialog.remove()},get active(){return dialog.open},open(b,group){
  if(dialog.open)return
  select(b,group)
  if(reading)tip("正在读取本机备份…")
  dialog.showModal()
  if(b.water)timer=setInterval(tick,950)
 }}
}
