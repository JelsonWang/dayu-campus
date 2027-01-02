// 回忆编号只定位空间。年级、班号、考试编号和后来的房号另存，避免因换班重排编号。
export const groups=[
 ['建桂街 · 教学楼','ABCD'.split('')],
 ['建桂街 · 主路南侧','EFGH'.split('')],
 ['建桂街 · 生活区及其他',['J','K','L','M','N','P']],
 ['新校区 · 教学楼',['XA','XB','XC','XD','XE','XF']],
 ['新校区 · 其他公共建筑',['XG','XH','XJ','XK','XL','XZ']],
 ['新校区 · 生活区',['XM','XN','XP','XQ','XR','XS','XT']]
]
const list=[]
const pad=n=>String(n).padStart(2,'0')
const seq=(n,first=1)=>Array.from({length:n},(_,i)=>first+i)
const floorText='一二三四五六七八九'
export function floorCN(f){return floorText[f-1]+'层'}
function add(code,name,F,count,where,note,opt={}){
 const site=code.startsWith('X')?'new':'old',known='ABCD'.includes(code)
 const b={code,name,site,where,note,levels:[],known,teaching:known||groups[3][1].includes(code),
   point:opt.point||'',wing:opt.wing||'',group:groups.findIndex(g=>g[1].includes(code))}
 for(let f=F;f>0;f--){
  const parts=typeof count==='function'?count(f):seq(count)
  let stairs=0
  const cells=parts.map(a=>{
   if(a==='s')return {stair:++stairs,label:stairs===1?'西梯':'东梯',weight:.42}
   if(a==='-')return {gap:true,weight:1}
   const {n,label='',weight=1,uncertain=false}=typeof a==='object'?a:{n:a}
   const code0=code+f+pad(n)
   const aux=code==='C'&&(n===0||n===7)
   const loose=!known||uncertain||(code==='C'&&f===6&&!aux)
   const slot='EH'.includes(code)?n:b.teaching&&!aux&&!(code==='C'&&f===1)?n:code==='C'&&f===1&&!aux?3:null
   const caption=label||(aux?'卫生间':code==='B'&&f===1&&n===3?'穿堂':code==='C'&&f===1?'阅览室':'')
   return {id:code0,b:code,f,n,weight,label:caption,loose,aux,slot}
  })
  b.levels.push({f,cells})
 }
 list.push(b)
}
// 楼梯仅标示相邻位置。2024 年春季公开示意图显示的分间从西端起算。
add('A','光华楼',5,()=>[1,'s',2,3,4,'s',5],'最西端 · 楼后是篮球场，东邻丽泽楼','从西侧数，楼梯之间有三个编号。请把当年的门牌、办公室或班级写在对应格。',{wing:'guang',point:'guang'})
add('B','丽泽楼',5,f=>[f===5?'-':1,2,'s',3,'s',4,f===5?'-':5],'西邻光华楼 · 穿堂北面是老樟树','一层正中是穿堂。五层只编中间三格，与楼下上下对齐，东西端不补房。',{wing:'li',point:'li'})
add('C','萤竹楼',6,f=>[{n:0,label:'卫',weight:.66},'s',...(f===1?[{n:1,weight:6}]:seq(6)),'s',{n:7,label:'卫',weight:.66}],'西邻丽泽楼 · 东侧走廊通往梅国楼','一层阅览室合编 C101，两端均为女厕。二至六层女厕靠外，男厕靠楼梯。六层分隔请大家补充。',{wing:'ying',point:'ying'})
add('D','梅国楼',5,()=>[1,'s',2,3,'s',4],'靠东大门 · 西侧与萤竹楼相连','靠金球一端在图的右侧。办公室、教室、储物间都可以填，记不清的空着。',{wing:'mei',point:'mei'})
add('E','第二实验楼',4,()=>[1,'s',2,3,'s',4],'主路南排最西侧 · 隔路对着光华楼','两处圆窗对应楼梯。各层分间据航拍门窗推测，欢迎补充仪器室和准备间的位置。',{point:'lab2',wing:'lab2'})
add('F','图书馆',4,f=>[5,4,'s',f===1?{n:3,label:'通道旁'}:3,'s',2,1],'从南门面向图书馆，左手是水池、右手是小亭','左边是 05、04 两列。首层三道拱门之间可以横穿，楼梯在靠丽泽楼的内侧。请注明房间靠主路或南门。',{point:'library'})
add('G','综合楼',5,5,'图书馆东侧 · 第一实验楼西侧','站在南侧广场，楼中间的宽长窗作参照。按大致位置填写，一间跨多格时请写出覆盖的编号。',{point:'general'})
add('H','第一实验楼',4,f=>[...(f===4?['-','-','-']:seq(3)),'s',{n:4,label:'办公室'},{n:5,label:f===1?'打印室':'大教室'}],'主路南排靠东 · 面朝北，右手是升旗台和东大门','一层西侧 H101 至 H103 已打通作食堂，东端为打印室。楼上大教室朝西开门。西段三层，旧图 H401 至 H403 仍可查。',{point:'lab1',wing:'lab1'})
add('J','食堂楼',4,4,'生活区东侧 · 楼后靠章水','按外观层次和方向分区。可补餐厅、窗口、楼梯、楼上用途，记得前后排时注明“靠河”或“靠教学楼”。',{point:'dining'})
for(let [code,label,location,n,f] of [['K','中排','与东侧短楼平齐',6,4],['L','南排','靠教学楼，有浅色遮阳板',6,4],['M','沿河排','在中排与章水之间',6,5],['N','东段','靠食堂的短楼',4,4]]){
 add(code,'宿舍 · '+label,f,n,'建桂街生活区 · '+location,code==='M'?'旧图把 M 放在南侧。对照卫星图后改在沿河一侧，北面航拍可数五层，房间分隔待核。请注明就读年份和相邻楼栋。':'航拍先按四层分区。楼名、房间数或层数都可以补充。请勿填写住户姓名。',{point:'dorm'})
}
add('P','校门和附属空间',1,()=>[{n:1,label:'东大门'},{n:2,label:'南大门'},{n:3,label:'球场边'},{n:4,label:'食堂东'},{n:5,label:'车棚边'},{n:6,label:'其他'}],'建桂街 · 按地标找位置','本页按地标分区，不按东西排列。请写靠哪一面、离哪个门或拐角最近。',{point:'east'})
for(let [code,n,id] of [['XA','萤竹楼 · 南楼','westclass'],['XB','萤竹楼 · 北楼','westclassN'],['XC','丽泽楼 · 南楼','eclass'],['XD','丽泽楼 · 北楼','eclassN'],['XE','梅国楼 · 南楼','emei'],['XF','梅国楼 · 北楼','emeiN']]){
 add(code,n,5,()=>{const row=[{n:5,label:'女厕'},{n:7,label:'无障碍卫生间'},{n:6,label:'男厕'},'s',3,2,1,{n:4,label:'办公室'},'s'];return id.startsWith('west')?row:row.reverse()},(code==='XA'||code==='XB'?'校前广场西侧教学区':code==='XC'||code==='XD'?'钟楼北面的教学区':'道源书院东侧教学区')+' · 先辨南北楼','每层三间教室，办公室靠近中轴，卫生间在外端。尺寸按手绘图估算，南楼指同组中较靠大门的一排。',{point:id.replace(/N$/,''),wing:id})
}
for(let [code,n,h,z,desc,point] of [['XG','光华楼',4,6,'校前广场西侧','west'],['XH','东风楼',4,6,'校前广场东侧，旁边是钟楼','eastwing'],['XJ','办公楼',6,6,'芷宾楼，正对大门和校训石','office'],['XK','道源书院',2,3,'正厅和东西厢房分别补记','academy'],['XL','食堂',3,4,'圆弧立面一端可作参照','food']]){
 add(code,n,h,code==='XK'?f=>f===2?['-',2,'-']:[{n:1,label:'西厢'},{n:2,label:'正厅'},{n:3,label:'东厢'}]:z,'新校区 · '+desc,'按建筑外观划段。前后有两排时请注明靠哪一面，楼层、楼名及隔墙均可修正。',{point})
}
for(let [i,k] of groups[5][1].entries())add(k,'生活区 · 第'+floorText[i]+'排',i===0?6:7,6,'新校区 · 从靠教学区的一端向山里数第 '+(i+1)+' 排','排次和楼层沿用漫游模型，请补真实叫法及房间数量。按东西分段，勿填个人名单。',{point:'res'})
add('XZ','其他公共空间',1,()=>['正大门','钟楼','看台','运动区','连廊','其他'].map((label,i)=>({n:i+1,label})),'新校区 · 按地标找位置','本页按地标分区，不按东西排列。可附具体楼层和参照物，补上遗漏的位置。',{point:'main'})
export const sections=groups.flatMap(([,ids])=>ids.map(id=>list.find(x=>x.code===id)))
export const roomIndex=new Map(sections.flatMap(b=>b.levels.flatMap(l=>l.cells.filter(c=>c.id).map(c=>[c.id,{...c,building:b}]))))
// 旧图中的区域继续可检索和回传，不自动套用到修正后的其他位置。
export const earlier=new Map()
for(const [b,f,n]of [['H',4,3],['J',5,4],['K',5,6],['L',5,6],['N',5,4]]){
 for(let i=1;i<=n;i++){
  const id=b+f+pad(i)
  earlier.set(id,{id,b,f,n:i,label:'旧图位置',legacy:true,loose:true,building:sections.find(v=>v.code===b)})
 }
}
export function byCode(id){
 const k=String(id||'').normalize('NFKC').trim().toUpperCase().replace(/[\s-]/g,'')
 return roomIndex.get(k)||earlier.get(k)
}
export function roomKey(wing,f,slot){
 const w=sections.find(b=>b.wing===wing)
 return w?w.code+(f+1)+pad(wing==='ying'&&f===0?1:slot+1):''
}
export function target(c){
 if(!c?.building)return ''
 const b=c.building,site=b.site
 if(b.code==='F')return site+'/code/'+c.id
 return b.wing&&c.slot?site+'/'+b.wing+'/'+c.f+'/'+c.slot:site+'/'+b.point
}
