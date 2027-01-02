import {areas,campusOf} from './zones.js'
import {number} from './public.js'
import {scopes,ranking,stamp,timeAt} from './charts.js'
import {provinces} from './provinces.js'

// 明信片的题词和取景一一对应。自写的寄语只在本机画到纸上。
export const cards=[
 ['letter-east','建桂街','东大门','进校的时候，总盼着放学。\n后来经过这扇门，倒想再进去上半天课。'],
 ['letter-lize','建桂街','丽泽楼','你还记得坐在哪一排吗？\n我一抬头，就找到了那扇窗。'],
 ['letter-gold','建桂街','亭子里的秋天','树叶又黄了一回。\n要是刚好有空，我们还在老地方见。'],
 ['v-5-0-0-bend','庾岭大道','食堂前的弯道','下课铃一响，拐过这个弯就到食堂。\n这次，等你一起走。'],
 ['v-5-0-0-stand','庾岭大道','西看台','跑最后一圈时，听见看台上有人喊我的名字。\n那一声加油，隔了很久我还记得。'],
 ['v-5-0-0-yard','庾岭大道','月洞门','穿过圆门，刚好又是一院好天气。\n今天这一小片蓝，替你收好了。']
]
export const year=d=>new Date(d*864e5).getUTCFullYear()
export const caption=(day,i)=>i>=3?(year(day)+3-i)+' 年':i<0?'这一次':scopes[i]
export const place=id=>areas[id-1]?(campusOf(id)==='old'?'老校区':'新校区')+' · '+areas[id-1][0]:''
export function exact(ms){
 const t=Math.floor(ms/1000)
 return t<1?(ms?'不足 1 秒':'0 秒'):(t>=3600?Math.floor(t/3600)+' 小时 ':'')+(t>=60?Math.floor(t/60)%60+' 分 ':'')+(t%60)+' 秒'
}
const minutes=n=>n==null?'—':n===0?'不足 1 分钟':number(n)+' 分钟'
export function regionSheet(group,order='time'){
 const all=Object.keys(provinces).map(Number).concat(0).map(id=>{
  const row=group.regions?.find(r=>r[0]===id)
  const few=group.few?.includes(id)
  const n=row?.[1]||0,s=row?.[2]||0
  return {id,name:provinces[id]||'外星球',n,s,few,count:few?'未满 5 次':number(n)+' 次',
   time:few?'暂不公开':s?timeAt(s):'0 分钟'}
 })
 const last=all.pop()
 if(order!=='code')all.sort((a,b)=>(order==='visits'?b.n-a.n:b.s-a.s)||b.n-a.n||Number(!!b.few)-Number(!!a.few)||a.id-b.id)
 return [...all,last]
}
export function places(rows=[]){
 return rows.filter(([id])=>Object.hasOwn(provinces,id)).map(([id,n,s])=>({id,n,s,name:provinces[id]})).sort((a,b)=>b.s-a.s||b.n-a.n||a.id-b.id)
}
function list(days,from,to){
 return days.filter(([d,n])=>n>0&&d>=from&&d<=to).sort((a,b)=>b[1]-a[1]||a[0]-b[0])
}
function base(day,index,group,mine){
 const when=caption(day,index)
 return {day,index,when,mine,period:group.span>1?stamp(group.from,true)+' — '+stamp(group.to,true):stamp(day,true),
  title:index>=3?(mine?'我的回校年报':'我们的回校年报'):(mine?'我的回校手账':'大家的回校手账')}
}
const leaf=(label,large,detail,thought)=>({label,large,detail,thought})
export function publicStory(data,index){
 const group=data.periods[index]
 const {entries,exits,regions,longest,walkMinutes,values:m}=group
 const top=ranking(m).filter(x=>x.n>0)
 const arrivals=places(regions)
 const popular=list(data.days,group.from,group.to)[0]
 const parked=longest?.place?place(longest.place):''
 const province=longest?.province
 const from=province===0?'外星球':![11,12,31,50,81,82].includes(province)&&provinces[province]
 const pages=[
  leaf('校门开着',walkMinutes==null?number(entries)+' 人次':minutes(walkMinutes),
   '入校 '+number(entries)+' 人次，离校 '+number(exits)+' 人次。'+(walkMinutes==null?'满 5 次离校后，才合计停留时间。':'这些时间，来自每一趟已经结束的漫游。'),
   entries?'每走进来一次，校门口就多了一声“我回来了”。':'门已经开了，今天谁会第一个回来？'),
  longest?leaf('停留最久的一次',minutes(longest.minutes),
   (from?'这趟漫游从'+from+'连进来。':'')+(parked?'停得最久的地方是'+parked+'。':'这是一次从进校到离校的前台记录。'),
   '当年放学走得那么快，今天倒想慢一点。'):leaf('停留最久的一次','等一等',
    '有 5 次完整的离校记录后，这一页才会写上时间。','一趟路可以很短，也够你走回那间教室。'),
  top.length?leaf('大家最舍不得走的地方',top[0].name,place(top[0].id)+'，合计停留 '+timeAt(top[0].n)+'。',
   '有人匆匆路过，有人站了一会儿。加在一起，就是这里的课间。'):
   leaf('大家最舍不得走的地方','等脚步聚起来','相同区域攒够 3 次到访后，才会写下停留分钟数。','校园这么大，总有一处是你想先去的。'),
  arrivals.length?leaf('从远处回来的信',arrivals[0].name,'在可以展示的 '+arrivals.length+' 个省级行政区里，这里的回校时间最长，共 '+timeAt(arrivals[0].s)+'。',
   '地址换了很多次，收信的地方一直是大余。'):
   leaf('从远处回来的信','寄到大余','省级行政区满 5 次有效记录才会列出。认不出地区的这趟路，也会计入全校时间。','想起母校的时候，无论在哪儿，走进这扇门就到了。')
 ]
 if(index>=3)pages.splice(2,0,leaf('走过多少座城',group.reach?number(group.reach)+' 座城市':'等远方的信',
  group.reach?'这一年，同一浏览器最多从这么多座城市连回校园。只数城市，不列地名。':'等到 5 次有效的城市计数回报，再揭晓这一年的纪录。',
  '走过这么多座城，还是会回来看一眼。'))
 if(m?.photo)pages.push(leaf('大家的相册',number(m.photo)+' 张','这么多次快门，照片各自留在拍摄者手里。','那时候总有人眨眼，现在连那张也舍不得删。'))
 if(popular&&group.span>1)pages.push(leaf('最热闹的一天',stamp(popular[0]),'那天校门口有 '+number(popular[1])+' 次入校记录。','要是换回当年的校服，也许就能一眼认出彼此。'))
 return {...base(data.day,index,group,false),pages,top,arrivals,group,popular,
  metrics:[['入校人次',number(entries)],['回校天数',number(list(data.days,group.from,group.to).length)],['按下快门',m?number(m.photo||0)+' 张':'—']]}
}
export function personalStory(book,index){
 const group=index<0?book.session:book.periods[index]
 const places=Object.entries(group.places).filter(([,ms])=>ms>0)
 const top=places.map(([k,ms])=>({id:+k,name:areas[k-1][0],n:ms/1000})).sort((a,b)=>b.n-a.n)
 const n=group.days.filter(([,ms])=>ms>0).length
 const favorite=top[0]
 const photos=group.events[0]
 const pages=[
  leaf('我在校园的时间',exact(group.time),
   index<0?'从这次进门算起，在 '+top.length+' 处地方停过脚。':n?'有 '+n+' 天，我又回了一趟大余中学。':'这段日子的手账还没有写下脚步。',
   group.time?'那年总嫌课间太短。今天这一段时间，全都归我。':'哪天想回来了，校门一直都在。'),
  favorite?leaf('我停留最久的地方',favorite.name,place(favorite.id)+'，我在这里待了 '+exact(favorite.n*1000)+'。',
   [8,9,21,23].includes(favorite.id)?'跑道有终点，散场后一起走的那段路，倒是记了很长时间。':
    [11,22].includes(favorite.id)?'最熟的那条路，放学后闭着眼也能走。':'一眼就能认出那扇窗，哪怕窗边坐着的人早已换了几届。'):
   leaf('我停留最久的地方','先去走走','走到楼前、操场或校门边停一停，手账就会记下这个地方。','第一站，你会去哪儿？'),
  leaf('两处校址',group.old&&group.new?'两边都去过':group.old?'建桂街':group.new?'庾岭大道':'从校门出发',
    '老校区 '+exact(group.old)+'，新校区 '+exact(group.new)+'。','校址有两个，校服上绣的是同一个名字。'),
  leaf('留在手里的光',number(photos)+' 张',photos?'有 '+photos+' 次，我想把眼前的校园多留一会儿。':'还没按过快门。可以先寄一张校园明信片。','毕业照里的人站得整整齐齐。最想念的，倒是拍完散开的那一刻。')
 ]
 if(index>=3&&group.reach)pages.splice(2,0,leaf('换了城市，还记得路',number(group.reach)+' 座城市',
  '这一年，这个浏览器从这么多座能认出的城市连回校园。','世界很大，有人问我从哪里来，我总会说起大余。'))
 const popular=list(group.days,group.from,group.to)[0]
 if(popular)pages.push(leaf('我走得最久的那天',stamp(popular[0]),'那天我把 '+exact(popular[1])+' 留给了校园。','那天也许没什么特别，只是忽然很想回来看看。'))
 return {...base(book.today,index,group,true),pages,top,arrivals:[],group,popular,
  metrics:[index<0?['老校区',exact(group.old)]:['回校天数',number(n)+' 天'],['停过的地方',number(top.length)+' 处'],['按下快门',number(photos)+' 张']]}
}
