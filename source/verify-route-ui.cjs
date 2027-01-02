const assert=require('node:assert/strict')
const {run}=require('./dev.cjs')
async function check(still){
 const issues=[]
 await run(async({page,call,click,shot,wait})=>{
  const $=sel=>page.locator(sel)
  page.on('pageerror',e=>issues.push(String(e)))
  const pose=()=>call('pose')
  const visible=async id=>assert(await $('#'+id).isVisible(),id+' visible')
  for(const name of ['axis','meal']){
   if(name==='meal'){
    await click('openViews');await visible('trailLinks')
    await $('[data-trail=meal]').click()
   }
   await visible('travel')
   assert.equal(await $('#travelNo').innerText(),'01 / 8')
   assert.equal(await $('#pause').isHidden(),still)
   assert(await $('#prev').isDisabled())
   const start=await pose()
   assert.equal(start.x,-42)
   assert.equal(start.z,name==='axis'?96:-79.9)
   if(still){
    await wait(260)
    assert.equal((await pose()).z,start.z)
    for(let i=2;i<=8;i++){
     await click('next')
     assert.equal(await $('#travelNo').innerText(),'0'+i+' / 8')
     const s=await pose()
     if(name==='axis')assert.equal(s.x,-42)
     if(i===4)await shot('route-mobile-'+name)
     assert(await $('#travel').evaluate(el=>{const r=el.getBoundingClientRect();return r.x>=-1&&r.right<=innerWidth+1&&r.bottom<innerHeight+1}))
    }
    assert(await $('#next').isDisabled())
    await click('prev');assert.equal(await $('#travelNo').innerText(),'07 / 8')
    await click('next')
   }else{
    await click('pause');assert.equal(await $('#pause').getAttribute('aria-label'),'继续')
    await click('pause')
    // Drive the actual guide at 60 Hz and check each physical step, including turns.
    const result=await page.evaluate(()=>{
     const {tickTrip,foot,stepY,w}=art.session()
     let maxTurn=0,maxStep=0,blocked=0,stations=[],i=0
     for(;i<60*300;i++){
      const g=art.session().guide
      if(!g)break
      if(!g.route&&stations.at(-1)!==g.p.id)stations.push(g.p.id)
      const {x,z,yaw,level}=foot
      tickTrip(1/60,1e7+i*1000/60)
      const da=foot.yaw-yaw
      maxStep=Math.max(maxStep,Math.hypot(foot.x-x,foot.z-z))
      maxTurn=Math.max(maxTurn,Math.abs(Math.atan2(Math.sin(da),Math.cos(da))))
      const k=stepY(w,foot.x,foot.z,level,.31)
      if(!Number.isFinite(k)||Math.abs(k-foot.level)>.05)blocked++
     }
     return {stations,blocked,maxTurn,maxStep,elapsed:i/60}
    })
    console.log(name,result)
    assert.deepEqual(result.stations,Array.from({length:8},(_,i)=>'walk-'+name+'-'+(i+1)))
    assert(result.maxTurn<.019&&result.maxStep<.05&&result.elapsed<300)
    assert.equal(result.blocked,0)
   }
   const end=await pose()
   assert.equal(end.x,name==='axis'?-42:52)
   assert(Math.abs(end.z-(name==='axis'?-105.75:-69.3434))<.001,'游线终点与门中线一致')
  }
  if(!still){
   // 连续上、下楼，在平台转弯时比较每一步的实际位移和眼睛朝向。
   for(const [from,to,dt] of [[1,4,.04],[4,1,1/60]]){
    const result=await page.evaluate(([from,to,dt])=>{
     art.jump('li',from,2)
     const {foot,routeTo,roomPose,buildings,tickTrip}=art.session()
     const b=buildings.find(b=>b.id==='li'),floor=b.levels[to-1]
     const dest=roomPose(b,to-1,floor.rooms.find(r=>r.index===1))
     routeTo(null,dest)
     let drift=0,climb=0,turns=0,steps=0
     for(;steps<300/dt&&art.session().guide;steps++){
      const {x,z,yaw,level}=foot
      tickTrip(dt,1e7+steps*dt*1000)
      const dist=Math.hypot(x-foot.x,z-foot.z)
      if(dist>.0001){
       const error=foot.yaw-Math.atan2(x-foot.x,z-foot.z)
       drift=Math.max(drift,Math.abs(Math.atan2(Math.sin(error),Math.cos(error))))
       climb+=Math.abs(foot.level-level)
      }else if(Math.abs(foot.yaw-yaw)>.002)turns++
     }
     return {steps,drift:drift*180/Math.PI,climb,turns,arrived:Math.hypot(foot.x-dest.vx,foot.z-dest.vz)<.04&&!art.session().guide}
    },[from,to,dt])
    console.log('丽泽楼',from,to,result)
    assert(result.arrived&&result.turns>0&&result.climb>8&&result.drift<10.1)
   }
  }
  assert.deepEqual(issues,[])
  console.log('PASS 两段八站',still?'移动端定点看景':'自动步行')
 },{hash:(still?'?still=1':'')+'#old/walk/axis',...(still?{width:375,height:760,settings:{hasTouch:true,isMobile:true}}:{})})
}
check(false).then(()=>check(true)).catch(e=>{console.error(e);process.exitCode=1})
