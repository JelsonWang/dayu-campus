// 用本地模型逐帧渲染。node film.cjs check 预览每个镜头的两端，node film.cjs 输出 1080p 序列。
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {run}=require('./dev.cjs')
const fps=24,check=process.argv.includes('check'),dir=check?'film-check-3':'filmframes-3'
// 影像视点、秒、地点、字幕、摄影机横移与推进（米）、摇摄角（弧度）、时段
const chapters=[
 ['建桂街','old',[
  ['gateway',5.125,'从东大门进去','江西省大余中学',1.19,.42,.084],
  ['eastpost',3.5,'东门传达室','一封信，寄给下一个走进校门的人',.188,.24,.051],
  ['gold',3.625,'金球雕塑','沿着主路往西走',-1.51,1.18,-.068],
  ['flagcourt',3.625,'升旗台','金球对面，第一实验楼旁',1.09,.75,.067],
  ['avenue',4.125,'主干道','隔着一条路，教学楼和实验楼遥遥相望',6.21,4.81,.064],
  ['north',3.375,'光华楼','从篮球场上空望向北窗',-6.9,2.19,-.064],
  ['courtflag',3.625,'篮球场边','台阶上面，棕色方砖围成一座升旗台',-.31,.25,-.019],
  ['exercise',3.5,'球场边的红白砖','从矮到高的肋木，旁边是平梯和单杠',-.72,.453,-.065],
  ['stairway',3.125,'东梯','从这里上三楼',0,.37,.012],
  ['guangwindow',3.625,'转弯平台','透过楼梯间的窗，球场就在眼前',.16,.128,-.024],
  ['corridor',3.375,'三楼外廊','沿走廊往西，去 303 教室',0,1.97,.008],
  ['lesson',4.375,'光华楼 303','黑板、挂钟和木课桌',.225,.19,.029],
  ['axisentry',4.375,'南大门','从南门看进去，远处几重拱门连成一线',.1,2.05,.006],
  ['southcourt',3.625,'图书馆','从南门走来，左手是水池，右手是小亭',1.63,1.67,.051],
  ['pavilion',3.375,'图书馆小亭','树荫下的红柱和彩梁',-.83,.693,-.064],
  ['librarybay',3.125,'图书馆的转角','抬头，树叶间露出一排窗框',-0.42,0.06,-0.066],
  ['brush',3.625,'图书馆西墙','字板下面，有一条写毛笔字的长台',.48,.08,.032],
  ['stoneview',3.125,'卵石路边','绕到景石背后，隔着校道看光华楼',0.19,0.045,0.032],
  ['librarywest',3.5,'图书馆内廊','穿堂西边，曾经在这里领新课本',.51,.041,-.086],
  ['liinside',3.625,'丽泽楼的两座楼梯','穿堂两边，往东、往西都可以上楼',.29,.64,.039],
  ['lizeround',3.75,'丽泽楼二楼','从穿堂折返，转过四级就是二楼走廊',.256,.084,.024],
  ['generalnorth',3.125,'丽泽楼上','综合楼的白色斜撑露出树梢',-0.195,0.06,0.053],
  ['B202',3.875,'丽泽楼 202','2019 年秋，二楼的高一（2）班',-.28,.255,-.058],
  ['archway',3.625,'穿过丽泽楼','下楼，从 B103 望向宿舍院',.12,1.56,.008],
  ['stonebench',4.125,'老樟树下','卵石路上，石桌旁还有空位',-.85,.84,-.068],
  ['plane',3.625,'法国梧桐','长椅旁的小树，树干上挂着白色的牌子',.155,.163,-.015],
  ['dormgate',3.75,'宿舍院门','跨过林荫路，前面还有几道穿堂',.04,1.72,.004],
  ['axisback',4.25,'回望南门','在最北边回头，还能望见来时的路',0,1.16,0],
  ['bluehouse',3.625,'宿舍路口','经过蓝顶小屋，往东去食堂',-1.5,.59,-.065],
  ['westmeal',3.875,'老食堂西门','从宿舍过来，这里离售饭窗最近',.34,1.86,.042],
  ['northmeal',4.125,'北侧售饭窗','窗口排成一长列，旁边留着打饭的过道',.09,1.73,.016],
  ['lunchwish',4.625,'打饭窗','五元、六元、七元，还记得当年点的菜吗？',.14,.23,.005],
  ['diningaisle',3.625,'老食堂的蓝圆凳','吊扇底下的长桌，东边是卷帘门和档口',.23,1.46,.025],
  ['stallpath',3.5,'东门的过道','关东水煮在左，石磨肠粉在右',-.018,1.063,.01],
  ['shop',3.5,'食堂二楼','从西廊卷帘门进去，就是小卖部',.089,.61,.021],
  ['studyhall',3.5,'萤竹楼一楼','阅览室里的书架和长桌',-.21,.42,-.031],
  ['magnolia',3.125,'第一实验楼前','主路旁的玉兰，花开到了四楼窗外',0.42,0.067,0.053],
  ['rear',4.125,'自行车场','灰砖地上的树池，楼梯旁能穿过去的后门',1.25,1.07,.077],
  ['eveningyard',3.125,'梅国楼后窗','车棚上是夕照，弯道对面是两株老樟',0,0,-0.024,1],
  ['brickhouse',3.625,'烽火台','台旁长着树，老城墙从这里接到河坝',1.163,.541,.061],
  ['fortstair',3.5,'沿墙转过去','白墙和烽火台之间，一道窄窄的砖梯',-.16,.46,-.022],
  ['bend',4.375,'章水河湾','从跑道的弯道望向河岸',-7.6,4.27,-.073,1]
 ]],
 ['庾岭大道','new',[
  ['atgate',4.875,'走上新校门的台阶','江西省大余中学',0,2.93,0],
  ['newpost',3.5,'新校门边','两座校园的来信，在这里相遇',-.203,.217,-.052],
  ['seal',3.625,'回望校门','校徽两边各有一棵松树',2.5,2.02,.048],
  ['inscription',3.875,'校训石','广场正对着芷宾楼',-1.59,1.58,-.059],
  ['woodhall',3.625,'萤竹楼','木格吊顶下，沿外廊走向教室',0,1.73,.018],
  ['classplate',3.125,'高二（8）班','沿着木格吊顶向前，门边是竖排班牌',0.03,0.069,0.044],
  ['newlesson',3.875,'数学课','从课桌间望向讲台',.193,.21,.026],
  ['eastlane',3.375,'教学楼东侧','花箱排成一列，一直向北',1.27,1.81,.053],
  ['sportsday',3.625,'田径场','第六十二届田径运动会',-2.36,1.29,-.057],
  ['comingofage',3.125,'十八而志','2026 届高三成人礼，面向主席台',-0.638,0.375,0.051,1],
  ['dragon',3.125,'场地中央','红色拱门后，是连成一排的教学楼',0.016,0.45,0.023,1],
  ['courtline',3.375,'山脚下的篮球场','蓝色球架，红绿相间的球场',1.63,1.77,.05],
  ['academyflowers',3.125,'书院石阶旁','竹栏边，几种颜色的茶花开在一起',-0.137,0.088,-0.081,1],
  ['hillfront',4.125,'道源书院','再上一段石阶，就到山门了',.96,2.07,.049,1]
 ]],
 ['百年校庆','old',[
  ['arcade',3.875,'百年校庆那天','光华楼前，挂满了兄弟学校的贺幅',1.44,.86,.051],
  ['congratulations',3.125,'光华楼前','祝福从一所所学校送来，沿着长廊排开',0.62,0.101,0.067],
  ['reunion',4.75,'回到建桂街','大余中学建校一百周年',1.04,.68,.039,2],
  ['tablet',3.875,'樟雅书香　百年芳华','青瓦墙上方，树梢垂下灯串',-1.05,.56,-.066,2],
  ['book',3.875,'旗台下的纪念展台','红色书页翻开，旁边是金色的花',.95,.48,.047,2],
  ['kuixing',3.625,'四楼走廊','山顶上，魁星塔亮了',-.172,.29,-.017,2],
  ['fountain',4.75,'金球喷泉','水柱落下来，灯光照亮台阶',-.92,.55,-.051,2],
  ['wish',6,'欢迎校友回家','江西省大余中学　1923 — 2023',.56,.32,.058,2]
 ]]
]
const scenes=[]
let total=0
for(const [chapter,site,list] of chapters)for(const [id,duration,title,text,dx,dz,pan,time=0] of list){
 const n=Math.round(duration*fps)
 scenes.push({chapter,site,id,duration,title,text,dx,dz,pan,time,n,start:total})
 total+=n
}
function prepare(){
 const cv=document.createElement('canvas')
 cv.width=innerWidth;cv.height=innerHeight
 const g=cv.getContext('2d',{alpha:false})
 const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t)
 let base,sc,viewer
 window.filmSetup=spec=>{
  if(spec.id==='B202')art.jump('li',2,2)
  else if(!art.position(spec.id))throw Error('缺少取景 '+spec.id)
  sc=spec
  const api=art.session()
  if(api.c.id!==sc.site)throw Error(sc.id)
  if(api.viewer.time!==sc.time)art.time(sc.time)
  const dialog=document.getElementById('about')
  if(!dialog.open)dialog.showModal()
  viewer=api.viewer
  // 离线帧按目标画幅渲染，避免浏览器自动画质缩放改变输出清晰度。
  if(viewer.ratio!==1){viewer.ratio=1;viewer.resize()}
  base=api.camera()
  if(sc.id==='kuixing')base={...base,fov:56,pitch:.066}
  viewer.frame(base,0)
  if(viewer.r.domElement.width!==cv.width||viewer.r.domElement.height!==cv.height)throw Error('渲染分辨率与视口不符')
 }
 window.filmDraw=([k,t,first,last,preview])=>{
  let u=k/(sc.n-1),p=(.34*u+.66*smooth(u))-.5
  let v={...base},c=Math.cos(base.yaw),a=Math.sin(base.yaw)
  v.x+=p*(c*sc.dx-a*sc.dz);v.z+=p*(-a*sc.dx-c*sc.dz);v.yaw+=p*sc.pan
  if(!v.ground){v.y-=p*1.26;v.pitch+=p*.013}
  viewer.frame(v,t)
  g.drawImage(viewer.r.domElement,0,0,cv.width,cv.height)
  g.save();g.scale(cv.width/1920,cv.height/1080)
  const gradient=g.createLinearGradient(0,745,0,1080)
  gradient.addColorStop(0,'#03191400');gradient.addColorStop(.55,'#00191686');gradient.addColorStop(1,'#001611f5')
  g.fillStyle=gradient;g.fillRect(0,745,1920,335)
  g.fillStyle='#ecd08b';g.fillRect(82,896,4,112)
  g.fillStyle='#fffdf1';g.font='bold 52px STZhongsong,"Microsoft YaHei",SimSun,serif'
  g.fillText(sc.title,115,941)
  g.font='29px "Microsoft YaHei",sans-serif';g.fillStyle='#eef5ee';g.fillText(sc.text,115,1001)
  g.font='bold 32px STZhongsong,"Microsoft YaHei",SimSun,serif';g.textAlign='right';g.fillStyle='#fff5dc'
  g.fillText(sc.chapter,1834,957)
  g.font='23px "Microsoft YaHei",sans-serif';g.fillStyle='#ededdf'
  g.fillText('江西省大余中学   /   双校区三维漫游',1834,1001)
  g.restore()
  if(!preview){
   const alpha=first?1-smooth(k/19):last?1-smooth((sc.n-1-k)/29):0
   if(alpha>0){g.globalAlpha=alpha;g.fillStyle='#0c2d28';g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}
  }
  return cv.toDataURL('image/jpeg',.955).split(',')[1]
 }
}
run(async({page,call,ready})=>{
 await page.evaluate(prepare)
 const start=Date.now()
 // 在重开进程时，仅复用本次输入完全相同的帧。
 let digest=crypto.createHash('sha256')
 for(const source of [__filename,'captures/dev.html'])digest.update(fs.readFileSync(source))
 const manifest=JSON.stringify({hash:digest.digest('hex'),count:total,fps,scenes},null,2)
 fs.mkdirSync(dir,{recursive:true})
 let history=path.join(dir,'frames.json')
 if(!check&&fs.existsSync(history)&&fs.readFileSync(history,'utf8')!==manifest)throw Error('渲染输入已变，请先另存原有帧目录')
 fs.writeFileSync(history,manifest)
 let campus='old'
 for(const sc of scenes){
  if(campus!==sc.site){campus=sc.site;await call('site',campus);await ready()}
  await page.evaluate(o=>filmSetup(o),sc)
  for(let k=0;k<sc.n;k++){
   if(check&&k!==0&&k!==sc.n-1)continue
   const file=path.join(dir,String(sc.start+k).padStart(5,'0')+'.jpg')
   if(!check&&fs.existsSync(file)&&fs.statSync(file).size>5000){
    const img=fs.readFileSync(file)
    if(img.readUInt16BE(0)===0xffd8&&img.readUInt16BE(img.length-2)===0xffd9)continue
   }
   const img=await page.evaluate(q=>filmDraw(q),[k,(sc.start+k)/fps,sc.start===0,sc.start+sc.n===total,check])
   if(!img||img.length<5500)throw Error(file)
   fs.writeFileSync(file,Buffer.from(img,'base64'))
  }
  console.log(sc.id,sc.start+sc.n,'/',total,Math.round((Date.now()-start)/1000)+' s')
 }
 console.log('done',total/fps,'seconds',fps,'FPS')
},{width:check?928:1920,height:check?522:1080}).catch(e=>{console.error(e.stack);process.exitCode=1})
