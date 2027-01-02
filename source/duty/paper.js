import {gateArt} from './gate.js'
import {number} from './public.js'
import {cards,exact,place,regionSheet} from './stories.js'
import {stamp as dateOf,timeAt} from './charts.js'

const ink='#133f37',jade='#0c6559',muted='#466c64',cinnabar='#ad4c37',paper='#fffcf1'
const song='"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif'
const sans='system-ui,"Microsoft YaHei",sans-serif'
function round(g,x,y,w,h,r,fill){
 g.beginPath()
 g.roundRect(x,y,w,h,r)
 g.fillStyle=fill;g.fill()
}
function type(g,line,x,y,size,color=ink,width=960,align='left',font=sans,weight=500){
 g.fillStyle=color;g.font=weight+' '+size+'px '+font;g.textAlign=align;g.textBaseline='middle'
 g.fillText(String(line),x,y,width)
}
function dated(day){return new Date(day*864e5).toISOString().slice(0,10).replaceAll('-','.')}
function stamp(g,x,y,date,tint=cinnabar){
 g.save();g.translate(x,y);g.rotate(-.218)
 g.strokeStyle=tint;g.lineWidth=3.6
 for(const radius of [82,74]){
  g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.stroke()
 }
 for(const y of [-19,19]){
  g.beginPath();g.moveTo(-71,y);g.lineTo(71,y);g.stroke()
 }
 type(g,'大 余',0,-43,25,tint,96,'center',song,700)
 type(g,date,0,0,21,tint,136,'center',sans,700)
 type(g,'回校纪念',0,42,20,tint,108,'center',song,700)
 for(const dy of [-16,0,16]){
  g.beginPath();g.moveTo(80,dy)
  for(let n=0;n<2;n++){const a=80+n*58;g.bezierCurveTo(a+15,dy-17,a+38,dy+17,a+58,dy)}
  g.stroke()
 }
 g.restore()
}
const full=1080
function stroke(g,x,y,x2,y2,color='#d8d8c6',width=2){
 g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
export function readImage(url){
 return new Promise(resolve=>{
  const image=new Image(),timer=setTimeout(()=>finish(null),6000)
  function finish(v){clearTimeout(timer);image.onload=image.onerror=null;resolve(v)}
  if(!url.startsWith('data:'))image.crossOrigin='anonymous'
  image.onload=()=>finish(image)
  image.onerror=()=>finish(null)
  image.src=url
 })
}
let drawing
async function gate(g,x,y,w){
 const svg=gateArt().replace('<svg ','<svg width="1580" height="464" ')
 drawing??=readImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 const picture=await drawing
 if(picture)g.drawImage(picture,x,y,w,w*232/790)
}
function sky(g,width,height){
 const gradient=g.createLinearGradient(0,0,width,height)
 gradient.addColorStop(0,'#fcf4dc');gradient.addColorStop(.55,'#f7e3be');gradient.addColorStop(1,'#aacfc3')
 g.fillStyle=gradient;g.fillRect(0,0,width,height)
}
function perforation(g,y){
 g.save()
 g.setLineDash([9,11]);stroke(g,0,y,1080,y,'#ceccb9')
 for(const x of [0,1080]){
  g.fillStyle='#dcdcca';g.beginPath();g.arc(x,y,16,0,7);g.fill()
 }
 g.restore()
}
function field(g,label,value,x,y,max=278){
 type(g,label,x,y,24,muted,max)
 type(g,value,x,y+54,39,ink,max,'left',sans,710)
}
function verse(g,words,x,y,max,size=32,align='left',color=ink){
 g.font='700 '+size+'px '+song
 const lines=[]
 for(const paragraph of words.split('\n')){
  let line=''
  for(const c of paragraph){
   if(line&&g.measureText(line+c).width>max&&!/[，、。；：！？）”]/.test(c)){lines.push(line);line=''}
   line+=c
  }
  lines.push(line)
 }
 lines.forEach((s,i)=>type(g,s,x,y+(i-(lines.length-1)/2)*size*1.55,size,color,max,align,song,700))
}
function photo(g,img,x,y,w,h){
 const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
 const sw=w/scale,sh=h/scale
 g.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h)
}
async function postcard(g,{day,card,message},source){
 const [key,street,sight,quote]=cards[card]
 const image=await readImage(source(key))
 if(!image)throw Error('这张校园风景暂时没加载完，连上网络后再试一次。')
 const old=card<3
 g.fillStyle=paper;g.fillRect(0,0,1440,1140)
 for(let x=0;x<1480;x+=60){
  g.fillStyle=x%120===0?cinnabar:jade
  g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+21,14);g.lineTo(x-11,14);g.fill()
 }
 g.save();g.beginPath();g.roundRect(46,54,1348,690,7);g.clip()
 photo(g,image,46,54,1348,690);g.restore()
 type(g,street+'  /  '+sight,54,801,35,ink,860,'left',song,800)
 type(g,'校园明信片    '+String(card+1).padStart(2,'0')+'  /  06',1380,800,24,muted,350,'right')
 stroke(g,54,844,1386,844)
 verse(g,message.trim()||quote,58,978,919,37)
 stroke(g,1023,886,1023,1070)
 for(let i=0;i<6;i++){
  const x=1063+i*51
  g.strokeStyle='#bd6a55';g.lineWidth=2;g.strokeRect(x,882,40,46)
  type(g,'大余中学留念'[i],x+20,906,28,cinnabar,34,'center',sans,650)
 }
 type(g,'江西 · 大余',1062,986,32,ink,308,'left',song,700)
 type(g,old?'寄自建桂街的树荫下':'寄自庾岭大道的红砖旁',1062,1041,23,muted,328)
 stamp(g,1180,660,dated(day),'#fffdf4')
}
function world(g,x,y,r){
 g.save();g.translate(x,y);g.rotate(-.35)
 g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#ffcf73';g.fill()
 g.lineWidth=5;g.strokeStyle='#f5f1c4'
 g.beginPath();g.ellipse(0,0,1.56*r,.38*r,0,0,Math.PI*2);g.stroke()
 for(const a of [-1,1]){
  stroke(g,a*r*.30,-r*.53,a*r*.30,-r*.27,ink,r*.10)
 }
 g.restore()
}
async function table(g,{story,order}){
 const rows=regionSheet(story.group,order),space=rows.pop()
 sky(g,full,366)
 type(g,'大 余 中 学    /    校 园 值 班 室',62,60,24,jade,620)
 type(g,'从哪里，回到大余',58,148,68,ink,936,'left',song,800)
 type(g,story.period,63,223,26,muted,850)
 await gate(g,535,210,542)
 type(g,'34 个省级行政区',64,302,31,ink,455,'left',song,700)
 const head=['省级行政区','回校次数','停留时间']
 round(g,0,366,full,79,0,ink)
 const positions=[68,598,1004]
 head.forEach((s,i)=>type(g,s,positions[i],406,29,paper,270,i?'right':'left',sans,660))
 rows.forEach((r,i)=>{
  const y=445+i*71
  if(i%2===0)round(g,0,y,full,71,0,'#f1f3e7')
  const z=y+36
  const bar=Math.min(1,r.s/Math.max(1,...rows.map(b=>b.s)))
  if(bar)round(g,68,y+63,326*bar,4,2,'#c88054')
  type(g,r.name,positions[0],z,30,ink,416,'left',sans,650)
  type(g,r.count,positions[1],z,29,r.n?jade:muted,178,'right')
  type(g,r.time,positions[2],z,30,r.n?jade:muted,341,'right',sans,r.n?650:450)
 })
 round(g,0,2859,1080,154,0,'#123c44')
 world(g,117,2937,43)
 type(g,'外星球',214,2910,31,paper,242,'left',song,700)
 type(g,space.count,598,2910,29,paper,180,'right')
 type(g,space.time,1004,2910,30,paper,336,'right')
 type(g,'信号有点远，回校的路倒是很熟。',214,2965,25,'#def0df',740)
 type(g,'按网络出口估计。跨省的同一趟路，各省各计一次，时长分段相加。',58,3068,25,muted,964)
 type(g,'0 表示没有记录。未满 5 次只作标记，无法归属的单列为「外星球」。',58,3115,25,muted,964)
}
async function report(g,{story}){
 const {when,title,day,period,pages,metrics,top,mine,group,popular}=story
 const topSpot=top[0],long=group.longest,reach=group.reach
 const main=pages[0],annual=story.index>=3
 sky(g,full,585)
 type(g,'大 余 中 学    /    双 校 区 漫 游',60,61,24,jade,645)
 type(g,when+' · '+title,55,153,66,ink,962,'left',song,800)
 type(g,period,60,233,26,muted,678)
 await gate(g,0,269,1080)
 stamp(g,803,326,dated(day))
 round(g,0,585,full,292,0,ink)
 type(g,mine?'把这些时间，留给母校':group.walkMinutes==null?'一起回到校园':'大家留在校园的时间',60,639,28,'#f4cf94',949,'left',song,700)
 type(g,main.large,53,732,88,paper,955,'left',sans,720)
 type(g,main.thought,60,823,29,'#d7eddd',950,'left',song,600)
 metrics.forEach(([key,value],i)=>field(g,key,value,60+i*322,933,292))
 perforation(g,1058)
 type(g,mine?'想再走一遍的路':'大家舍不得走的地方',62,1129,40,ink,952,'left',song,800)
 if(topSpot){
  top.slice(0,3).forEach(({n,id},i)=>{
   const y=1214+77*i
   round(g,60,y-27,962,54,10,'#f4efdf')
   round(g,60,y-27,Math.max(5,962*n/topSpot.n),54,10,i?'#e0eadc':'#f4dbaf')
   type(g,place(id),80,y,29,ink,480,'left',sans,660)
   type(g,mine?exact(n*1000):timeAt(n),993,y,28,ink,406,'right',sans,620)
  })
  if(top.length===1)type(g,'有些地方只要去过，就知道自己还认得路。',63,1342,30,muted,930,'left',song,650)
 }else{
  type(g,mine?'走到一栋教学楼前，再停一会儿吧。':'等更多脚步在同一个地方相遇。',62,1223,36,muted,946,'left',song,650)
  type(g,pages[2].thought,62,1328,27,muted,946)
 }
 perforation(g,1442)
 const source=long?.province
 const origin=regionSheet(group).find(r=>r.id===source)
 const a=mine?(popular?dateOf(popular[0])+'，我在校园待了 '+exact(popular[1])+'。':
  '老校区 '+exact(group.old)+'，新校区 '+exact(group.new)+'。'):
  long?('停留最久的一次，'+(origin&&![11,12,31,50,81,82].includes(source)?'从'+origin.name+'出发，':'')+'走了 '+pages[1].large+'。'):
  '从进校到离校，每次回来都算数。'
 const b=annual&&reach?((mine?'我从 ':'同一浏览器最多从 ')+number(reach)+' 座城市连回母校。'):
  !mine&&long?.place?'那一趟，停得最久的是'+place(long.place)+'。':
  mine?'同游 '+number(group.events[1])+' 次，寄出 '+number(group.events[2])+' 封信，走进庆典 '+number(group.events[3])+' 次。':
  popular?dateOf(popular[0])+'，校门口有 '+number(popular[1])+' 次入校。':'下次放学，一起走一段吧。'
 type(g,mine?'留给自己的两行字':'校门口的小事',62,1515,39,ink,935,'left',song,750)
 type(g,a,61,1595,31,ink,950)
 type(g,b,61,1655,31,ink,950)
 if(annual&&reach&&!mine&&long?.place)type(g,'最长的那一趟，停得最久的是'+place(long.place)+'。',61,1715,28,muted,956)
 round(g,54,1770,972,149,20,'#f4e4c6')
 verse(g,mine?'那年说好改天见，今天我回来了。':'再远的路，也有一扇熟悉的校门在等。',540,1846,891,39,'center',ink)
 type(g,mine?'仅本机记录  ·  回校手账保存在当前浏览器':'匿名汇总  ·  地区按网络出口估计，未达展示条件的明细不列出',58,1966,24,muted,966)
}
export async function makePaper(state,source,footer){
 const canvas=document.createElement('canvas')
 const card=state.kind==='card',regions=state.kind==='regions'
 const h=card?1130:regions?3168:2018,pad=card?176:146
 canvas.width=card?1440:full;canvas.height=h+pad
 const g=canvas.getContext('2d',{alpha:false})
 g.fillStyle=paper;g.fillRect(0,0,canvas.width,canvas.height)
 if(card)await postcard(g,state,source)
 else if(regions)await table(g,state)
 else await report(g,state)
 footer(g,canvas.width,h,pad,30,true)
 const date=dated(state.day)
 const name=(card?'大余中学·'+cards[state.card][2]+'明信片':regions?'大余中学·回校省级统计':'大余中学·'+state.story.title)+'-'+date+'.png'
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('暂时未能印出，稍后再试。')
 return {blob,name}
}
