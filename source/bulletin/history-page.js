import {bindHistory} from './history.js'
const root=document.querySelector('main')
const entries=[...root.querySelectorAll('article')].map(a=>({
 id:a.id,version:a.querySelector('h3 a').textContent,title:a.querySelector('h3 span').textContent,
 album:a.querySelector('.dyByline')?.textContent,
 photos:[...a.querySelectorAll('img[data-photo]')].map(img=>({
  key:img.dataset.photo,src:img.src,w:+img.getAttribute('width'),h:+img.getAttribute('height'),caption:img.alt,
  after:Number(img.dataset.after)||0,frame:img.dataset.frame
 })),
 body:[...a.querySelectorAll('p')].map(p=>p.textContent).join('　')
}))
bindHistory(root,entries)
function reveal(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target||!root.contains(target))return
 const q=root.querySelector('input[type=search]')
 if(q.value){q.value='';q.dispatchEvent(new Event('input'))}
 target.scrollIntoView()
}
window.addEventListener('hashchange',reveal)
reveal()
