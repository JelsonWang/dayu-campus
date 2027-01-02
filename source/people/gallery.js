// 相册按可见区域读图。整包到齐后，正在看的相片和卷动位置不变。
import {packed,urlOf} from '../art/photo-pack.cjs'
import {fromHost} from '../host.js'
const root=document.documentElement
const nearby=root.hasAttribute('data-near-campus')
const light=root.hasAttribute('data-light-campus')
const viewBase='https://dayucampus.github.io/dayu-campus/mobile/views/'
let images,observer,ready=false,asked=false
const pending=new Set()
export function resetGallery(){
 pending.clear()
 observer?.disconnect()
 observer=null
}
if(nearby)window.addEventListener('message',event=>{
 if(!fromHost(event)||images)return
 if(event.data?.type==='dy:gallery-ready'){
  ready=true
  for(const frame of document.querySelectorAll('#thumbnails .picture[data-missing]'))attach(frame)
  return
 }
 if(event.data?.type!=='dy:gallery'||!asked)return
 const src=event.data.images
 if(!src||typeof src!=='object'||Array.isArray(src)||Object.keys(src).length>512)return
 if(Object.values(src).some(v=>!packed(v)))return
 images=src
 for(const frame of pending)attach(frame)
 pending.clear()
 for(const frame of document.querySelectorAll('#thumbnails .picture[data-missing]'))attach(frame)
})
function attach(frame){
 if(!frame.isConnected||frame.querySelector('img'))return
 const id=frame.dataset.picture
 const data=document.getElementById('campus-pictures')
 if(data&&!images)images=JSON.parse(data.textContent)
 if(!images&&ready){
  pending.add(frame)
  if(!asked){
   asked=true
   parent.postMessage({type:'dy:want-gallery'},'*')
  }
  return
 }
 let src=urlOf(images,id)
 if(!src&&(nearby||light))src=(nearby?viewBase:'./mobile/views/')+id+'.webp'
 if(!src)return
 const img=new Image()
 delete frame.dataset.missing
 img.alt='';img.decoding='async'
 img.onerror=()=>{
  img.remove();frame.dataset.missing='1'
  if(!images&&ready||src!==images?.[id]&&packed(images?.[id]))attach(frame)
 }
 img.src=src;frame.prepend(img)
}
export function pictureOf(id,frame){
 if(!/^[a-zA-Z0-9_-]+$/.test(id))return
 frame.dataset.picture=id
 if('IntersectionObserver' in window){
  observer??=new IntersectionObserver(list=>{
   for(const entry of list)if(entry.isIntersecting){
    observer?.unobserve(entry.target)
    attach(entry.target)
   }
  },{rootMargin:'135px 0px'})
  observer.observe(frame)
 }else if(document.readyState==='loading'&&!light)
  document.addEventListener('DOMContentLoaded',()=>attach(frame),{once:true})
 else queueMicrotask(()=>attach(frame))
}
