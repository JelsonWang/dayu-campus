const {run}=require('./dev.cjs')
const assert=require('node:assert/strict')
const cast=[
 {id:'coral',name:'小珊瑚',lines:['zzz','zzZ','zZZ','我不要吃酸甜的鸡…'],view:[-91.176,-18.784,.609,-.409,4.073,52]},
 {id:'frog',name:'王怀信',lines:['你说人类为什么要学材料学呢…','位错是晶体中的…','晶界是相邻晶粒…','过冷度是理论结…','固溶强化是指溶质…','再结晶是变形金属…'],view:[-56.97,-11.705,-1.847,-.187,3.793,57]},
 {id:'bear',name:'蒋KY',lines:['旺仔水饺！','余中地方','80分对60分，优势在我','数学分析…','高等代数…','数论…'],view:[13.8,-8.13,2.083,-.315,8.033,54]},
 {id:'orange',name:'小橙子',lines:['泥嚎哇','想吃黄氏鸭脖'],view:[-45.6,-213.22,-2.107,-.305,16.122,54]}
]
run(async({page,call,ready,wait,shot})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const views=await call('viewset')
 for(const {id,name} of cast)assert(!views.some(q=>q.id===id||JSON.stringify(q).includes(name)),'彩蛋不能有专属视点')
 for(const who of cast){
  const {id,name,lines}=who
  if(id==='orange'){
   await call('site','new');await ready()
   assert(await page.isHidden('#npcLine'))
  }
  const result=await page.evaluate(({id,name,lines,view})=>{
   art.view(...view);art.still()
   const {viewer,camera}=art.session(),n=viewer.neighbors
   const person=viewer.model.getObjectByName(name),tag=person.getObjectByName('名牌 · '+name)
   const {x,y,z}=person.position,here=camera(),line=document.getElementById('npcLine')
   const v=(dx,dz,h=0)=>({...here,x:x+dx,z:z+dz,y:y+1.685+h,level:y+h})
   function probe(view,allow=true){
    n.frame(view,performance.now()/1000,allow,false)
    person.updateMatrixWorld(true)
    person.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('bad transform '+name)})
    return [person.visible&&tag.visible,line.hidden?'':line.textContent,person.visible]
   }
   // 西梯外的挑台缩窄后，从对角靠近。先进入名牌范围，再靠近触发对白。
   const move=d=>id==='orange'?v(-.85*d,-.527*d):id==='frog'?v(-d,-.42):id==='bear'?v(d,-1.17):v(0,d)
   if(id==='bear'){
    if(!person.getObjectByName('小熊虫')||!person.getObjectByName('学不通'))throw Error('缺少玩偶或学士帽')
    if(!art.session().buildings.find(b=>b.id==='ying'&&b.y(2)===y&&x>b.terrace.left&&x<b.terrace.right&&z>b.F&&z<b.terrace.front))throw Error('合影阳台位置不符')
    for(const other of [v(1,0,-3.78),v(1,0,3.78),v(1,-4.9),v(-1.5,0)]){
     if(probe(other)[0]||!line.hidden||n.shoulder(other))throw Error('不能隔墙或隔层触发蒋KY')
    }
   }
   if(id==='frog'){
    const below=probe(v(-3,8,-y))
    if(JSON.stringify(below)!=='[false,"",true]')throw Error('楼下只应看到奶蛙')
    if(probe(v(0,-2.3))[0]||!line.hidden)throw Error('隔着 B202 教室墙触发')
   }
   if(id==='orange'){
    if(n.shoulder(here)<.99)throw Error('正对角色时应让出视线')
    for(const hidden of [move(8),v(0,3.05),v(0,1,3.95),{...here,ground:false},{...here,yaw:here.yaw+Math.PI}]){
     if(n.shoulder(hidden)!==0)throw Error('不可通过镜头偏移提前发现彩蛋')
    }
   }
   const far=probe(move(8)),near=probe(id==='bear'?v(3.11,-1.74):move(4.35)),behind=probe(id==='orange'?v(0,3.05):v(0,id==='frog'?-2.3:id==='bear'?-4.9:-1.5))
   const upper=probe(v(0,1,3.95)),aerial=probe({...here,ground:false}),paused=probe(here,false)
   const seq=[]
   for(let i=0;i<lines.length;i++){
    probe(move(9))
    const old=Math.random
    try{
     Math.random=()=>(i+.5)/lines.length
     seq.push(probe(here))
     Math.random=()=>((i+1)%lines.length+.5)/lines.length
     if(probe(here)[1]!==seq.at(-1)[1])throw Error('rerolled')
    }finally{Math.random=old}
   }
   const reset=probe(move(9))
   const objects=[]
   viewer.model.traverse(o=>{if(o.name===name||id==='coral'&&o.name==='折好的黑框眼镜')objects.push(o.name)})
   return {far,near,behind,upper,aerial,paused,seq,reset,objects,point:[x,y,z],site:art.ensure().c}
  },who)
  console.log(name,result)
  for(const k of ['far','behind','upper','aerial','paused','reset'])assert.deepEqual(result[k].slice(0,2),[false,''],k)
  assert(result.far[2]&&result.near[2]);assert.deepEqual(result.near.slice(0,2),[true,''])
  assert.deepEqual(result.objects,id==='coral'?[name,'折好的黑框眼镜']:[name])
  assert.deepEqual(result.seq,lines.map(s=>[true,name+'：'+s,true]))
  if(id==='bear'){
   const dialogue=await page.evaluate(async()=>{
    const {viewer,camera}=art.session(),view=camera()
    const npc=viewer.neighbors,line=document.getElementById('npcLine'),words=[]
    npc.frame({...view,ground:false},0,true,false)
    let observe
    const finished=new Promise(resolve=>{
     observe=new MutationObserver(()=>{if(!line.hidden)words.push(line.textContent);else resolve()})
    })
    observe.observe(line,{childList:true})
    const enter=()=>{
     const random=Math.random
     try{Math.random=()=>.25;npc.frame(view,performance.now()/1000,true,false)}finally{Math.random=random}
    }
    enter()
    await Promise.race([finished,new Promise(resolve=>setTimeout(resolve,8800))])
    if(!line.hidden)throw Error('连句结束后没有收起字幕')
    observe.disconnect()
    npc.frame({...view,level:view.level-3.78},0,true,false)
    enter()
    if(line.textContent!=='蒋KY：余中地方')throw Error('再次靠近时应从第一句开始')
    // 实际切层，避免下一次绘制仍使用原地的相机重新触发。
    art.view(view.x,view.z,view.yaw,view.pitch,view.level-3.78)
    art.still()
    await new Promise(resolve=>setTimeout(resolve,1650))
    if(!line.hidden||line.textContent)throw Error('离开后仍有下一句')
    return words
   })
   assert.deepEqual(dialogue,['蒋KY：余中地方','蒋KY：自古以来','蒋KY：大小考试不断'])
  }
  for(const [width,height] of [[1240,756],[390,844],[320,620],[748,370]]){
   await page.setViewportSize({width,height})
   await page.evaluate(({view})=>{
    const scheme=document.getElementById('inputScheme')
    scheme.value=innerWidth<800?'touch':'mouse';scheme.dispatchEvent(new Event('change'))
    art.view(...view)
    const {viewer,camera}=art.session(),v=camera()
    viewer.neighbors.frame({...v,ground:false},0,true,true)
    const save=Math.random
    try{Math.random=()=>.999;viewer.neighbors.frame(v,performance.now()/1000,true,false)}finally{Math.random=save}
   },who)
   await shot(id+'-'+width,150)
   assert.equal(await page.textContent('#npcLine'),name+'：'+lines.at(-1))
   const box=await page.locator('#npcLine').boundingBox()
   assert(box&&box.x>=0&&box.y>0&&box.x+box.width<=width+.1&&box.y+box.height<height,JSON.stringify(box))
  }
  await page.waitForSelector('#npcLine[hidden]',{state:'attached',timeout:5200})
  await call('still');await wait(160)
  assert(await page.isHidden('#npcLine'),'两段对白之间应有停顿')
  await page.waitForSelector('#npcLine:not([hidden])',{timeout:6100})
  const again=await page.textContent('#npcLine')
  assert(again.startsWith(name+'：')&&again!==name+'：'+lines.at(-1),'站在原地应自动换一段台词')
  if(id==='coral'){
   const [x,y,z]=result.point
   await call('view',x-.365,z,0,0,y)
   await page.keyboard.press('e')
   const seat=(await call('pose')).seat
   assert(seat&&Math.hypot(seat.x-x+.365,seat.z-z)>.55,'E 不可坐到占用的座位上')
   await page.keyboard.press('e')
  }
  await call('jump',id==='orange'?'academy':'east')
  await call('still')
  assert(await page.isHidden('#npcLine'))
 }
 assert.deepEqual(errors,[])
 console.log('PASS 两校区、名牌、隔墙、楼层、字幕去重与全部台词、起身、桌上眼镜、横竖屏')
}).catch(e=>{console.error(e);process.exitCode=1})
