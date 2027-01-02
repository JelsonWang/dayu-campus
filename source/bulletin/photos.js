import {packed,urlOf} from '../art/photo-pack.cjs'
import {fromHost} from '../host.js'

const near=document.documentElement.hasAttribute('data-near-campus')
let embedded,ready=false,asked=false

// 只有翻到图才解析本机图包。轻量版升级到标准版后，下一次读图直接用已校验的本机文件。
export function source(photo){
 if(photo.src)return photo.src
 if(!embedded){
  const el=document.getElementById('bulletin-pictures')
  if(el)embedded=JSON.parse(el.textContent)
  else if(near&&ready&&!asked){
   asked=true
   parent.postMessage({type:'dy:want-gallery',group:'bulletin'},'*')
  }
 }
 const local=urlOf(embedded,photo.key)
 if(local)return local
 const base=near?'https://dayucampus.github.io/dayu-campus/mobile/views/':'./mobile/views/'
 return base+'nb-'+photo.key+'.webp'
}
function load(img){
 const url=source({key:img.dataset.photo})
 if(img.getAttribute('src')===url)return
 if(near&&!url.startsWith('data:'))img.crossOrigin='anonymous'
 img.src=url
}
function refresh(){
 for(const img of document.querySelectorAll('img[data-photo][src]'))load(img)
}
if(near||document.documentElement.hasAttribute('data-light-campus'))window.addEventListener('message',event=>{
 if(!fromHost(event)||embedded)return
 if(event.data?.type==='dy:gallery-ready'){
  ready=true
  refresh()
 }else if(near&&asked&&event.data?.type==='dy:bulletin-pictures'){
  const data=event.data.images
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length>512)return
  if(Object.values(data).some(v=>!packed(v)))return
  embedded=data
  refresh()
 }
})

function enlarge(img){
 const big=document.createElement('dialog')
 big.className='dyLightbox'
 big.setAttribute('aria-label','查看大图')
 big.innerHTML='<button type="button" aria-label="关闭大图" autofocus>×</button><div></div><p></p>'
 const picture=img.cloneNode()
 picture.loading='eager'
 big.querySelector('div').append(picture)
 big.querySelector('p').textContent=img.alt
 big.onclick=e=>{
  if(e.target===picture){
   const zoom=big.classList.toggle('dyZoom')
   if(zoom)picture.scrollIntoView({block:'center',inline:'center'})
  }else if(e.target===big||e.target.closest('button'))big.close()
 }
 big.onclose=()=>big.remove()
 document.body.append(big)
 big.showModal()
}

export function bindPictures(root){
 function attach(img){
  if(img.hasAttribute('src'))return
  img.onerror=()=>{
   img.closest('button')?.classList.add('dyMissing')
  }
  img.onload=()=>img.closest('button')?.classList.remove('dyMissing')
  load(img)
 }
 function shown(scope){
  for(const img of scope.querySelectorAll('img[data-photo]')){
   if(!img.closest('details:not([open])'))attach(img)
  }
 }
 // 折叠的几十期旧刊不发请求。浏览器按 loading=lazy 懒加载目录里的封面。
 shown(root)
 root.addEventListener('toggle',e=>{if(e.target.open)shown(e.target)},true)
 root.addEventListener('click',e=>{
  const btn=e.target.closest('.dyEnlarge')
  if(!btn)return
  const img=btn.querySelector('img')
  if(btn.classList.contains('dyMissing')){
   btn.classList.remove('dyMissing')
   img.removeAttribute('src')
   attach(img)
  }else enlarge(img)
 })
}
