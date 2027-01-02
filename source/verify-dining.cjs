const assert=require('node:assert/strict')
const {run}=require('./dev.cjs')
run(async({page:p,call,shot,wait,click})=>{
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 const key=k=>p.keyboard.press(k),see=selector=>p.waitForSelector(selector,{timeout:9000})
 const eatery='[data-block=dining]',select=f=>p.locator('[data-level="'+f+'"]').click()
 const same=(x,y)=>assert(Math.abs(x-y)<.05,x+' / '+y)
 const pose=async()=>{await call('still');return call('pose')}
 const finish=async()=>{
  const result=await p.evaluate(()=>{
   const s=art.session(),route=s.guide?.route
   if(!route)return null
   for(let i=0;i<7500&&art.session().guide;i++)s.tickTrip(.026,performance.now()+i*26)
   s.drawHUD()
   return {moving:!!art.session().guide,route}
  })
  assert(result&&!result.moving,JSON.stringify(result))
  return result.route
 }
 const trip=async(f,button)=>{
  await click(button)
  const route=await finish(),v=await pose()
  same(v.level,[0,.173,4.56,8.52,12.48][f])
  assert(v.loc.includes('食堂'),v.loc)
  return route
 }
 const viaShutter=route=>{
  const wall=6.558
  assert(route.some(([x,z,y],i)=>{
   if(!i||Math.abs(y-4.56)>.03)return false
   const [u,v]=route[i-1]
   return u!==x&&(u-wall)*(x-wall)<=0&&Math.abs(v+(z-v)*(wall-u)/(x-u)+71.8875)<1.59
  }),'进出二楼小卖部应经过西廊卷帘门')
 }
 const shop=async()=>{
  const v=await pose()
  same(v.x,9.24);same(v.z,-71.76);same(v.level,4.56)
  assert.match(v.loc,/食堂.*二层.*小卖部/)
 }
 for(const [width,height]of [[1280,720],[390,844],[320,645]]){
  await p.setViewportSize({width,height});await wait(380)
  await call('jump','east');await key('b');await see(eatery)
  await p.locator(eatery).click()
  await select(1)
  assert.deepEqual(await p.locator('#floorPlan .unit').allTextContents(),['西南梯','餐厅','打饭窗','档口'])
  assert.equal(await p.locator('#floorList button').count(),4)
  await select(2);await p.locator('#floorPlan .unit[title="小卖部"]').click()
  assert.match(await p.innerText('#pickedLevel'),/食堂.*二层.*小卖部/)
  const ok=await p.evaluate(()=>['levels','floorPlan','floorList','wings'].map(id=>{let n=document.getElementById(id);return [id,n.offsetWidth,n.scrollWidth,getComputedStyle(n).overflowX]}))
  for(const [id,w,sw,ox]of ok)assert(sw-w<3||['auto','scroll'].includes(ox),id+' '+JSON.stringify(ok))
  await shot('dining-picker-'+width)
  await click('visitNow');await wait(480);await shop()
  await shot('dining-view-'+width)
  viaShutter(await trip(1,'downOne'));assert(await p.isDisabled('#downOne'))
  for(let i=2;i<=4;i++)await trip(i,'upOne')
  assert(await p.isDisabled('#upOne'))
  for(let i=3;i>=1;i--)await trip(i,'downOne')
 }
 console.log('PASS dining floor plan, visit, all 4 floors both directions at three widths')
 await p.setViewportSize({width:1350,height:780});await wait(250)
 await call('view',.63,-71.87,0,0,8.52)
 assert.match((await pose()).loc,/食堂.*三层.*西侧弧廊/)
 await trip(4,'upOne')
 await call('view',45.72,-79.42,0,0,12.48)
 assert.match((await pose()).loc,/食堂.*四层.*东侧外廊/)
 await trip(3,'downOne')
 console.log('PASS from west porch upstairs and east gallery downstairs')
 assert(await call('position','eaststeps'));await pose()
 const upper=await trip(3,'upOne')
 assert(upper.every(([x])=>x>40),'东北角上楼不绕行西南梯')
 const lower=await trip(2,'downOne')
 assert(lower.every(([x])=>x>40),'东北角下楼不绕行西南梯')
 const first=await trip(1,'downOne')
 assert(first.some(([x])=>x<6),'底层铁门关闭，去一层应走西南梯')
 await call('position','mealstair');await pose()
 const walked=await p.evaluate(()=>{
   const {foot,moveBy,markDirty}=art.session()
   return [[3.27,-69.41],[3.27,-65],[3.27,-63.39],[5.39,-63.39],[5.39,-67.12],[5.39,-69.41],[3.18,-69.41],[3.18,-71.76],[9.24,-71.76]].map(([x,z])=>{
    moveBy(x-foot.x,z-foot.z);markDirty()
    return [x,z,foot.x,foot.z,foot.level]
   })
 })
 walked.forEach(([x,z,u,v])=>{same(u,x);same(v,z)})
 assert(walked[1][4]>1.7&&walked[1][4]<2.3)
 same(walked[2][4],2.3665);same(walked[3][4],2.3665)
 assert(walked[4][4]>3.4&&walked[4][4]<4.56)
 await shop()
 await key('b');await select(2);await p.locator('#floorPlan [title="小卖部"]').click()
 const path=await trip(2,'walkNow');viaShutter(path);await shop()
 assert(path.some(([x,z])=>x>4.5&&z>-64))
 assert(path.some(([x,z])=>x<4.1&&z>-64))
 for(const id of ['westmeal','mealshade','stallpath','northmeal']){
  await call('position',id);await pose();await key('b');await p.locator(eatery).click();await select(2)
  await p.locator('#floorPlan [title="小卖部"]').click();viaShutter(await trip(2,'walkHere'));await shop()
 }
 for(let id of ['stallpath','stallcook','mealstair','stockdoor','shop','checkout','labcourt','redcourt']){
  assert(await call('position',id),id)
  const pos=await pose()
  assert.equal(pos.shot.id,id)
  if(['stockdoor','shop','checkout'].includes(id))same(pos.level,4.56)
 }
 await call('position','stallpath')
 const end=await p.evaluate(()=>{const {foot,moveBy,markDirty}=art.session();moveBy(7.8,0);markDirty();return foot.x})
 assert(end>48.5)
 await key('m');await p.fill('#query','小超市')
 await see('#atlas [data-key=dining]');await click('gotoMap')
 await p.evaluate(()=>{location.hash='#old/dining/5'})
 await p.waitForFunction(()=>Math.abs(art.session().foot.level-12.48)<.04,null,{timeout:8000})
 assert.match((await pose()).loc,/食堂.*四层/)
 assert.deepEqual(issues,[])
 console.log('PASS northeast staircase, west stairs to ground, legacy fifth floor link')
 console.log('PASS food stall passage, manual ascent, shop from five origins, 8 views and map')
},{width:1280,height:720,hash:'?walk=1#old/view/mealstair'}).catch(e=>{console.error(e);process.exitCode=1})
