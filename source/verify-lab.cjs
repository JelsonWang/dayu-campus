'use strict'
const assert=require('node:assert/strict')
const {run}=require('./dev.cjs')
run(async({page,call,click,shot,wait})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const loc=()=>page.locator('#locationText').textContent()
 const pose=()=>call('pose')
 const go=async(key,finish)=>{
  await page.keyboard.down(key)
  try{await page.waitForFunction(finish,null,{timeout:19000})}
  finally{await page.keyboard.up(key)}
 }
 const arrive=async()=>{
  await page.waitForSelector('#travel[hidden]',{state:'attached',timeout:70000})
  await wait(150)
 }
 const sidewalk=async(x,z,angle,finish,base=0)=>{
  await call('view',x,z,angle,-.22)
  assert.equal((await pose()).level,base)
  await go('w',finish)
  assert.equal((await pose()).level,.3)
 }
 const entry=await pose()
 assert(Math.abs(entry.x-82.75)<.01&&Math.abs(entry.z-28.62)<.01)
 assert(Math.abs(entry.level-.611)<.001)
 await shot('lab-doorway')
 // 保留原有一实地点编号。检查桌面和窄屏俯瞰的点选、卡片、进入落点。
 await call('fly',14,-45,.43,.77,414)
 for(const [width,height] of [[390,844],[1024,670]]){
  await page.setViewportSize({width,height})
  await call('still')
  await page.locator('.pin[data-id="lab1"]').waitFor({state:'visible',timeout:6000})
 }
 await page.locator('.pin[data-id="lab1"]').click()
 assert.equal(await page.locator('#cardName').textContent(),'第一实验楼')
 await click('go')
 await page.waitForSelector('body.walking')
 await wait(1200)
 assert(Math.abs((await pose()).x-78.95)<.02)
 console.log('PASS 高空俯瞰点选第一实验楼，进入前坪')
 await sidewalk(53.13,30,-Math.PI/2,()=>art.session().foot.x>55.4,.3)
 await go('s',()=>art.session().foot.x<53.6)
 assert.equal((await pose()).level,.3)
 await call('view',52.5,70.43,-Math.PI/2+.171,-.22)
 await go('w',()=>art.session().foot.x>62.6)
 assert.equal((await pose()).level,0)
 await go('s',()=>art.session().foot.x<53.86)
 assert.equal((await pose()).level,.3)
 await sidewalk(114,31,Math.PI/2,()=>art.session().foot.x<110.3)
 await sidewalk(90,61.1,0,()=>art.session().foot.z<57.6)
 console.log('PASS 西侧平走，西南角双向走坡，东、南两侧跨上前坪')
 // 从主干道走进两侧铺砖之间的小路，中途不能踩上台基或被花坛卡住。
 await call('view',109.64,5.21,-Math.PI+Math.atan(3.21/27.75),-.24)
 await go('w',()=>art.session().foot.z>21)
 const lane=await pose()
 assert.equal(lane.level,0)
 assert(Math.abs(lane.x-109.64-(lane.z-5.21)*3.21/27.75)<.08)
 await shot('lab-path')
 await go('s',()=>art.session().foot.z<4.8)
 assert.equal((await pose()).level,0)
 console.log('PASS 从主干道沿旗台西侧窄路走到前坪，再原路返回')
 // 北侧花坛望向入口时，左侧是储藏室及上行梯，右侧整段穿廊仍畅通。
 await call('view',82.7,10.66,Math.PI,.17)
 await shot('lab-store-exterior')
 await call('view',83.08,14.54,Math.PI,-.11)
 await shot('lab-store-door')
 const storage=await page.evaluate(()=>{
  const {w,stepY}=art.session(),b=w.buildings.find(q=>q.id==='lab1'),s=b.stairs[0]
  const front=s.store.front,walk=(x,z)=>stepY(w,x,z,b.y(0),.25)!=null
  return [s.dir,walk(83.08,front-.42),walk(83.08,front-.06),walk(83.08,front+.55),walk(81.12,front+.55)]
 })
 assert.deepEqual(storage,[1,true,false,false,true])
 await call('view',81.12,27.91,0,-.04)
 await go('ArrowUp',()=>art.session().foot.z<20.4)
 assert.match(await loc(),/第一实验楼 · 一层 · 梯下穿廊/)
 assert(Math.abs((await pose()).level-.473)<.01)
 await shot('lab-passage')
 await go('w',()=>art.session().foot.z<11.5)
 await call('look',Math.PI)
 await go('w',()=>art.session().foot.z>27.5)
 console.log('PASS 南侧雨棚与北侧校道双向穿行，梯下保持一层高度')
 // 贴着西端门洞从小路进入，检查门洞和外墙的实际通行边界。
 await call('view',53,24.8,-Math.PI/2,0)
 await go('w',()=>art.session().foot.x>55.55)
 assert(Math.abs((await pose()).level-.473)<.01)
 await shot('lab-west-bars')
 await go('s',()=>art.session().foot.x<53.3)
 const limits=await page.evaluate(()=>{
  const {w,stepY}=art.session(),b=w.buildings.find(q=>q.id==='lab1')
  const pass=(x,z,f=0,r=.25)=>stepY(w,x,z,b.y(f),r)!=null
  const across=[]
  for(let d of [-.56,-.52,.52,.56])across.push(pass(b.left,b.hall+d,0,.01))
  const free=(l,r,z)=>{
   let y=w.height(l,z)
   for(let x=l;x<r;x+=.08){
    y=stepY(w,x,z,y,.25)
    if(y==null)return false
   }
   return y===b.y(0)
  }
  const closed=(l,r)=>{
   for(let x=l;x<r;x+=.08)if(pass(x,b.F-.17))return false
   return true
  }
  return [across,[1,2].map(f=>pass(b.left+.02,b.hall,f)),free(53,b.right-.36,b.hall),
   closed(b.left,77.1),closed(87.3,b.right),pass(82.84,b.F)]
 })
 assert.deepEqual(limits,[[false,true,true,false],[false,false],true,true,true,true])
 console.log('PASS 首层西端出入、约 1.1 米开口、上层封墙、铁栅及门廊右侧墙')
 await call('jump','lab1')
 await page.keyboard.press('b')
 await page.locator('[data-block="lab1"]').click()
 assert.equal(await page.locator('#floorList button').count(),4)
 await page.locator('[data-level="4"]').click()
 assert.match(await page.locator('#levelNote').textContent(),/东段/)
 await click('walkNow')
 await page.waitForSelector('#travel',{state:'visible'})
 await click('speed');await click('speed')
 await page.waitForFunction(()=>document.getElementById('locationText').textContent.includes('楼梯'),null,{timeout:18000})
 await arrive()
 const top=await pose()
 assert.equal(top.loc,'第一实验楼 · 四层 · 走廊')
 assert(Math.abs(top.level-11.993)<.01)
 assert(await page.locator('#upOne').isDisabled())
 await shot('lab-top')
 await click('downOne')
 await arrive()
 assert.equal(await loc(),'第一实验楼 · 三层 · 走廊')
 await click('upOne')
 await arrive()
 assert.equal(await loc(),top.loc)
 console.log('PASS 楼下自动走完三组折返梯，四层封顶，三四层上下往返')
 const walk=async dx=>page.evaluate(dx=>{
  const {moveBy,foot,markDirty}=art.session()
  moveBy(dx,0);markDirty()
  return [foot.x,foot.level]
 },dx)
 for(const f of [2,3,4]){
  await call('jump','lab1',f)
  const [east,h]=await walk(45)
  assert(east>103&&east<103.65)
  const [west,end]=await walk(-55)
  assert(f===4?west>80&&west<81:west<55&&west>53)
  assert.equal(h,end)
  assert(Math.abs(h-(.473+3.84*(f-1)))<.01)
 }
 assert.deepEqual(errors,[])
 console.log('PASS 二、三层连通西段，四层只通东段，可从西向宽门进入东端大教室')
},{width:1024,height:670,hash:'#old/lab1/entry'}).catch(e=>{console.error(e);process.exitCode=1})
