import {bindPictures} from './photos.js'
import {printHistory} from './print.js'
import {saveMedia,handheld} from '../save-media.js'

function fileName(items){
 const id=items.length>1?items[0].version+'至'+items[items.length-1].version+'_'+items.length+'条':items[0].version
 return '余中_更新留念_'+id+'.png'
}
function separate(items){
 const sheet=document.createElement('dialog')
 sheet.className='dyBatch'
 sheet.setAttribute('aria-label','逐张保存更新')
 sheet.innerHTML='<div><strong>逐张保存 · '+items.length+' 张</strong><button type="button" data-finish>完成</button></div>'+
  '<p>手机上点每一张的「保存」，长按成图或用系统分享。电脑可允许连续下载，也能在下面单独补存。</p>'+
  '<button type="button" class="dyAllFiles">全部下载</button><output role="status"></output><div class="dyFiles"></div>'
 document.body.append(sheet)
 const all=sheet.querySelector('.dyAllFiles'),status=sheet.querySelector('output')
 const list=sheet.querySelector('.dyFiles')
 all.hidden=handheld()
 sheet.querySelector('[data-finish]').onclick=()=>sheet.close()
 sheet.onclose=()=>sheet.remove()
 let busy=false
 async function send(indices){
  if(busy)return
  busy=true
  all.disabled=true
  let count=0
  try{
   for(const i of indices){
    if(!sheet.open)return
    const item=items[i]
    status.textContent='正在排印 '+item.version+' …'
    const blob=await printHistory([item])
    if(!sheet.open)return
    saveMedia(blob,fileName([item]))
    count++
    list.children[i].querySelector('button').textContent='再保存'
    if(indices.length>1)await new Promise(resolve=>setTimeout(resolve,390))
   }
   status.textContent=handheld()?'保存后可继续选下一张。':'已请求下载 '+count+' 张，请在浏览器下载记录中核对。'
  }catch(e){status.textContent=e.message}
  finally{all.disabled=busy=false}
 }
 items.forEach((item,i)=>{
  const row=document.createElement('div')
  row.innerHTML='<span></span><button type="button">保存</button>'
  row.firstChild.textContent=item.version+'　'+item.title
  row.lastChild.onclick=()=>send([i])
  list.append(row)
 })
 all.onclick=()=>send(items.map((_,i)=>i))
 sheet.showModal()
}
// 同机位底片留在文档里，切换只影响屏幕。打印或保存时两张都收录。
function bindFrames(root,state){
 const selected=state.frames??=new Map()
 for(const row of root.querySelectorAll('.dyAlbum .dyPhotos')){
  const frames=[...row.querySelectorAll('img[data-frame]')]
  if(frames.length<2)continue
  const id=frames[0].dataset.photo
  const tabs=document.createElement('div')
  tabs.className='dyTimes'
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','同一机位切换时段')
  const label=document.createElement('span')
  label.textContent='同一机位'
  tabs.append(label)
  const actions=frames.map((img,i)=>{
   const b=document.createElement('button')
   b.type='button'
   b.textContent=img.dataset.frame
   b.onclick=()=>show(i)
   tabs.append(b)
   return b
  })
  function show(index){
   selected.set(id,index)
   actions.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(i===index))
    frames[i].closest('figure').classList.toggle('dyUnshown',i!==index)
   })
  }
  row.before(tabs)
  show(selected.get(id)??0)
 }
}
// 漫游弹窗和独立的历次更新共用筛选、选择顺序和成图逻辑。独立页没脚本也可阅读全文。
export function bindHistory(root,items,state={}){
 bindFrames(root,state)
 bindPictures(root)
 const selected=state.selected??=new Set()
 const tools=document.createElement('div')
 tools.className='dyHistoryBar'
 tools.innerHTML='<div><input type="search" aria-label="搜索历次更新" placeholder="搜版本、地点或故事"><button type="button" data-pick>全选</button>'+
  '<button type="button" data-reset>清空</button></div><div><output aria-live="polite"></output>'+
  '<button type="button" data-each>逐张保存</button><button type="button" data-long>存长图</button></div>'
 root.prepend(tools)
 const get=s=>tools.querySelector(s)
 const search=get('input'),pick=get('[data-pick]'),reset=get('[data-reset]'),each=get('[data-each]'),long=get('[data-long]'),status=get('output')
 search.value=state.query||''
 const articles=[...root.querySelectorAll('article')],inputs=[],chapters=[...root.querySelectorAll('section')]
 let busy=false,visible=[]
 function sync(){
  status.textContent=selected.size?'已选 '+selected.size+' 条':visible.length?'共 '+visible.length+' 条 · 可多选':'没有匹配的版本'
  each.disabled=long.disabled=busy||!selected.size
  reset.disabled=!selected.size
  pick.disabled=!visible.length
  pick.textContent=visible.length&&visible.every(i=>selected.has(i))?'取消全选':'全选'
 }
 function filter(){
  const q=(state.query=search.value).toLowerCase().trim()
  const exact=items.find(it=>it.version===q||'v'+it.version===q)
  visible=[]
  for(const [i,{version,title,body,id,photos,album}] of items.entries()){
   const hit=exact?version===exact.version:!q||[version,title,body,id,album,...photos.map(p=>p.caption)].join(' ').toLowerCase().includes(q)
   articles[i].hidden=!hit
   if(hit)visible.push(i)
  }
  for(const group of chapters)group.hidden=!group.querySelector('article:not([hidden])')
  sync()
 }
 async function save(chosen){
  if(busy||!chosen.length)return
  busy=true;sync()
  status.textContent='正在排印…'
  try{
   const image=await printHistory(chosen)
   if(tools.isConnected){
    const preview=saveMedia(image,fileName(chosen))
    status.textContent=preview?'请在预览中保存':'已请求下载'
   }
  }catch(e){status.textContent=e.message}
  finally{busy=false;each.disabled=long.disabled=!selected.size}
 }
 for(const [i,article] of articles.entries()){
  const handles=document.createElement('div')
  handles.className='dyHistoryItem'
  handles.innerHTML='<label><input type="checkbox"><span>选择</span></label><button type="button">存图</button>'
  const input=handles.querySelector('input'),button=handles.querySelector('button')
  input.setAttribute('aria-label','选择 '+items[i].version)
  button.setAttribute('aria-label','保存 '+items[i].version+' 图片')
  input.checked=selected.has(i)
  input.onchange=()=>{if(input.checked)selected.add(i);else selected.delete(i);sync()}
  button.onclick=()=>save([items[i]])
  article.prepend(handles)
  inputs.push(input)
 }
 pick.onclick=()=>{
  const check=!visible.every(i=>selected.has(i))
  for(const i of visible){
   inputs[i].checked=check
   if(check)selected.add(i);else selected.delete(i)
  }
  sync()
 }
 reset.onclick=()=>{for(const i of selected)inputs[i].checked=false;selected.clear();sync()}
 const chosen=()=>items.filter((_,i)=>selected.has(i))
 each.onclick=()=>selected.size===1?save(chosen()):separate(chosen())
 long.onclick=()=>save(chosen())
 search.oninput=filter
 filter()
}
