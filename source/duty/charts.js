import {areas,campusOf} from './zones.js'
import {number} from './public.js'
import floors from '../meet/floors.json'

export const scopes=['今日','近 7 天','近 30 天','今年','去年']
export const stamp=(day,wide=false)=>{
 const date=new Date(day*864e5)
 return (wide?date.getUTCFullYear()+' 年 ':'')+(date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日'
}
const month=d=>{const date=new Date(d*864e5);return date.getUTCFullYear()*12+date.getUTCMonth()}
const pad=h=>String(h).padStart(2,'0')
const short=d=>{const a=new Date(d*864e5);return a.getUTCMonth()+1+'/'+a.getUTCDate()}
// 所有日期以服务器给出的北京时间日序换算，校外读者切换时区不移动数据。
export function series(data,index){
 const n=[24,7,30,12,12][index]
 const first=Math.floor(month(data.day)/12)*12
 const start=[0,data.day-6,data.day-29,first,first-12][index]
 const list=Array.from({length:n},(_,j)=>{
  const i=start+j
  const label=index===0?pad(j)+'时':index>=3?(i%12+1)+'月':short(i)
  const name=index===0?pad(j)+':00 – '+pad(j)+':59':index>=3?Math.floor(i/12)+' 年 '+label:stamp(i)
  const unrecorded=Number.isInteger(data.first)&&(index>=3?month(Math.floor(data.first/24))>i:index===0?data.first>data.day*24+j:Math.floor(data.first/24)>i)
  return {label,name,enter:0,exit:0,unrecorded,future:index===0&&j>Math.floor(data.now/3600+8)%24||index>=3&&i>month(data.day)}
 })
 for(const [t,a,b] of (index===0?data.hours:data.days)){
  const bucket=list[(index>=3?month(t):t)-start]
  if(bucket){bucket.enter+=a;bucket.exit+=b}
 }
 return list
}
export function chart(host,data,index,selected,onSelect){
 const rows=series(data,index),n=rows.length
 const peak=Math.max(1,...rows.flatMap(v=>[v.enter,v.exit]))
 const scale=10**Math.floor(Math.log10(peak)),ymax=scale*[1,2,3,4,5,6,8,10].find(v=>v*scale>=peak)
 const max=ymax<=4?4:Math.ceil(ymax/4)*4
 const focus=Number.isInteger(selected)?selected:rows.filter(v=>!v.future).length-1
 const band=n===7?1:n===24?4:n===30?5:2
 host.innerHTML='<div class="axis">'+[0,1,2,3,4].map(k=>'<span style="bottom:'+k*25+'%"><b>'+number(k*max/4)+'</b></span>').join('')+'</div>'+
  '<div class="slots">'+rows.map((v,i)=>'<button type="button" class="slot" data-slot="'+i+'" tabindex="'+(i===focus?0:-1)+'" '+
   (v.future?'disabled ':'')+'aria-label="'+v.name+(v.future?' 尚未到达':v.unrecorded?' 尚未开始记录':' 入校 '+v.enter+' 离校 '+v.exit)+'" aria-pressed="'+(i===focus)+'">'+
   '<i style="height:'+v.enter/max*100+'%"></i><i style="height:'+v.exit/max*100+'%"></i>'+
   (!(i%band)?'<span>'+v.label+'</span>':'')+'</button>').join('')+'</div>'
 const summary=host.parentElement.querySelector('.sample')
 const items=[...host.querySelectorAll('[data-slot]')]
 let last=-1
 function choose(i,focus=false,keep=true){
  if(!items[i]||rows[i].future)return
  if(keep)onSelect?.(i)
  if(last===i&&!focus)return
  last=i
  const row=rows[i]
  items.forEach((node,j)=>{node.tabIndex=i===j?0:-1;node.setAttribute('aria-pressed',String(i===j))})
  if(focus)items[i].focus({preventScroll:true})
  summary.innerHTML=row.unrecorded?'<strong>'+row.name+'</strong><span>尚未开始记录</span>':'<strong>'+row.name+'</strong><span class="in">入校 '+number(row.enter)+'</span><span class="out">离校 '+number(row.exit)+'</span>'
 }
 for(const [i,node] of items.entries()){
  node.onclick=()=>choose(i)
  node.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}
  node.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   choose(e.key==='Home'?0:e.key==='End'?rows.filter(v=>!v.future).length-1:i+(e.key==='ArrowLeft'?-1:1),true)
  }
 }
 // 触屏沿横轴滑动即可读值。竖向滚动仍由浏览器处理，手指无需正好按中一根细柱。
 const slots=host.querySelector('.slots')
 let touch=null
 slots.onpointerdown=e=>{
  if(e.pointerType==='mouse'||!e.isPrimary)return
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
 }
 slots.onpointermove=e=>{
  if(touch?.id!==e.pointerId)return
  if(!touch.drag){
   const dx=Math.abs(e.clientX-touch.x),dy=Math.abs(e.clientY-touch.y)
   if(dx<5||dx<dy)return
   touch.drag=true
   slots.setPointerCapture(e.pointerId)
  }
  const box=slots.getBoundingClientRect()
  const i=Math.floor((e.clientX-box.left)*n/box.width)
  choose(Math.max(0,Math.min(rows.filter(v=>!v.future).length-1,i)))
 }
 slots.onpointerup=slots.onpointercancel=()=>{touch=null}
 choose(focus,false,false)
 const sums=[0,0]
 for(const row of rows){sums[0]+=row.enter;sums[1]+=row.exit}
 return sums
}

const bounds={old:[-167,-295,385,407],new:[-275,-576,463,648]}
function campusMap(site){
 const [left,top,width,height]=bounds[site]
 const items=[]
 for(const v of [...floors[site]].sort((a,b)=>a.layer-b.layer)){
  if(v.pts){
   items.push('<path d="M'+v.pts.join('L')+(v.w?'" fill="none" stroke="'+v.paint+'" stroke-width="'+v.w+'" stroke-linejoin="round"':'Z" fill="'+v.paint+'"')+'/>')
   continue
  }
  if(!v.x||!v.w||!v.d)continue
  const [x,y]=v.x
  if(x<left-v.w||y<top-v.d||x>left+width+v.w||y>top+height+v.d)continue
  items.push('<rect transform="translate('+x+' '+y+') rotate('+(-v.r*180/Math.PI)+')" x="'+(-v.w/2)+'" y="'+(-v.d/2)+'" width="'+v.w+'" height="'+v.d+'" rx="'+(v.round||0)+'" fill="'+v.paint+'" '+(v.layer>=4?'stroke="#695b4b" stroke-width=".75"':'')+'/>')
 }
 return '<svg viewBox="'+bounds[site].join(' ')+'" preserveAspectRatio="none" aria-hidden="true">'+items.join('')+'</svg>'
}
const diagrams={}
export const minuteLabel=n=>n>0?n<6?'不足 0.1':number(Math.round(n/6)/10):'—'
export const timeAt=n=>n>0?minuteLabel(n)+' 分钟':'暂无公开统计'
export function ranking(values,site){
 return areas.map(([name,x,z],i)=>({id:i+1,name,x,z,n:values?.['dwell'+(i+1)]||0})).filter(p=>!site||campusOf(p.id)===site).sort((a,b)=>b.n-a.n)
}
export function activity(host,site,values,selected,onSelect){
 const points=ranking(values,site)
 const [u,v,w,h]=bounds[site]
 const max=Math.max(3,...points.map(p=>p.n))
 const marks=points.map(p=>{
  const scale=Math.sqrt(p.n/max)
  return '<button class="pin '+(p.n?'':'dim')+'" data-area="'+p.id+'" aria-label="'+p.name+' '+timeAt(p.n)+'" style="--x:'+((p.x-u)/w*100)+'%;--y:'+((p.z-v)/h*100)+'%;--diam:'+(9+scale*12)+'px"></button>'
 }).join('')
 const names=points.map(p=>'<button type="button" class="zone" data-area="'+p.id+'" style="--portion:'+(100*p.n/max)+'%" aria-label="'+p.name+' '+timeAt(p.n)+'"><span>'+p.name+'</span><b>'+minuteLabel(p.n)+'</b></button>').join('')
 host.innerHTML='<div class="map" style="aspect-ratio:'+w+'/'+h+'">'+(diagrams[site]??=campusMap(site))+marks+'<output class="tip"></output></div><div><div class="rankKey">累计停留 <b>分钟</b></div><div class="zones">'+names+'</div></div>'
 const tip=host.querySelector('.tip')
 const choices=[...host.querySelectorAll('[data-area]')]
 function select(id,keep=true){
  if(keep)onSelect?.(id)
  for(const btn of choices)btn.setAttribute('aria-pressed',String(btn.dataset.area===id))
  const p=points.find(t=>String(t.id)===id)
  tip.textContent=p.name+' · '+timeAt(p.n)
 }
 for(const node of choices){
  node.onclick=node.onfocus=()=>select(node.dataset.area)
  node.onpointerenter=e=>{if(e.pointerType==='mouse')select(node.dataset.area)}
 }
 select(points.some(p=>String(p.id)===selected)?selected:String(points[0].id),false)
}

export function distribution(values,list){
 const count=list.reduce((n,[key])=>n+(values?.[key]||0),0)
 return list.map(([key,title])=>{
  const n=values?.[key]||0,percent=count?Math.round(n*100/count):0
  return '<div class="row"><span>'+title+'</span><i><b style="width:'+percent+'%"></b></i><strong>'+number(values?n:null)+'</strong></div>'
 }).join('')
}
