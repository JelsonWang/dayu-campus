'use strict'
const assert=require('node:assert/strict')
const {run}=require('./dev.cjs')
const src=require('esbuild').buildSync({stdin:{
 contents:"export * from './penalty.js';export {trackSite,oldGoal} from './data.js'",resolveDir:__dirname
},bundle:true,platform:'node',write:false,format:'cjs'}).outputFiles[0].text
const mod={exports:{}}
new Function('module',src)(mod)
const {trackSite,oldGoal:g,advanceBall,kick,kickoff,fieldPoint,localPlayer,powerFor,chargeTime,canKick,atSpot,kickAngle,kickGuide,spotPitch,maxLoft,guideCount,turf,radius}=mod.exports
const {stadiumField:stadium,schoolField,penaltyPose}=mod.exports
const angle=trackSite.angle+Math.PI
function attempt(power,aim=0,dt=1/60,loft){
 const b=kickoff()
 kick(b,Math.PI+aim,power,loft)
 let goals=0
 for(let i=0;i<12/dt;i++)if(advanceBall(b,dt,null))goals++
 return {...b,goals}
}
function physics(){
 // 纪念图和地图的每个点球点、球门都应对准三维场地，生成表精度为厘米。
 const plans=require('./meet/floors.json')
 for(const [site,field] of [['old',schoolField],['new',stadium]]){
  const marks=plans[site].filter(p=>p.layer===3.21)
  assert.equal(marks.length,field.ends.length*2)
  const {spot,z,brace}=field.goal
  for(const end of field.ends)for(const d of [spot,z+brace/2]){
   const p=fieldPoint(0,d*end,field)
   assert(marks.some(m=>Math.hypot(m.x[0]-p.x,m.x[1]-p.z)<.01),site+' 球场标记位置')
  }
 }
 for(const field of [schoolField,stadium])for(const end of field.ends){
  const pose=penaltyPose(field,end)
  assert.equal(pose.tz,fieldPoint(0,end*field.goal.z,field).z)
  for(const aim of [0,.6]){
   const b=kickoff(field,end)
   assert.equal(b.z,end*field.goal.spot)
   kick(b,(end>0?Math.PI:0)+aim,.8)
   let scores=0
   for(let i=0;i<160;i++)if(advanceBall(b,.04,null,null,field))scores++
   assert.equal(scores,aim?0:1)
  }
 }
 const p=localPlayer({...fieldPoint(1.2,21),yaw:angle})
 assert(Math.abs(p.x-1.2)<1e-8&&Math.abs(p.z-21)<1e-8&&Math.abs(p.yaw-Math.PI)<1e-8)
 assert.equal(powerFor(chargeTime/2),.5)
 assert.equal(powerFor(10),1)
 for(const d of [0,1.9,2.2]){
  const p={x:0,z:g.spot-d,jump:0}
  assert.equal(canKick(kickoff(),p),atSpot(p))
  assert.equal(atSpot(p),d<=2.05)
 }
 // 力度给初速度大小，方向和仰角独立。预览不得让球提前起飞或透露整段轨迹。
 assert.equal(kickAngle(-1),0);assert.equal(kickAngle(1.2),maxLoft)
 assert(kickAngle(spotPitch)<kickAngle(0))
 for(const power of [0,.3,.76,1]){
  const base=kickoff(),p=kickoff()
  kick(p,Math.PI,power)
  for(const loft of [0,.13,.36,maxLoft]){
   const q=kickoff(),yaw=Math.PI+.29
   kick(q,yaw,power,loft)
   assert(Math.abs(Math.hypot(q.vx,q.vy,q.vz)-Math.hypot(p.vx,p.vy,p.vz))<1e-9)
   assert(Math.abs(Math.atan2(q.vy,Math.hypot(q.vx,q.vz))-loft)<1e-9)
   const path=kickGuide(base,yaw,power,loft)
   assert(path.length>0&&path.length<=guideCount)
   assert.deepEqual(base,kickoff())
   const distance=([x,y,z])=>Math.hypot(x-base.x,y-base.y,z-base.z)
   assert(distance(path[0])<.28)
   for(const [x,y,z] of path)assert(x>0&&z>g.spot&&distance([x,y,z])<=2.75&&y>=turf(x,z)+radius-1e-8)
   const dt=(1.1+1.65*power)/Math.hypot(q.vx,q.vy,q.vz)/guideCount
   for(const dot of path){
    advanceBall(q,dt,null)
    assert.deepEqual([q.x,q.y,q.z],dot)
   }
  }
 }
 assert.equal(attempt(1,0,1/60,0).goals,1)
 assert.equal(attempt(1,0,1/60,.57).goals,0)
 assert.equal(attempt(1,Math.PI/2,1/60,.04).goals,0)
 const soft=attempt(0)
 assert.equal(soft.goals,0);assert(soft.z>g.spot&&soft.z<g.z&&soft.vz===0)
 const full=attempt(1)
 assert.equal(full.goals,1);assert(full.vz===0)
 for(const dt of [1/240,1/60,.04,.12]){
  const shot=attempt(1,0,dt)
  assert.equal(shot.goals,1)
  assert(Math.abs(shot.z-full.z)<.22)
  for(const side of [-1,1]){
   const miss=attempt(.94,side*.36,dt)
   assert.equal(miss.goals,0);assert(miss.x*side>g.half)
   const post=attempt(.94,side*Math.atan2(g.half,g.z-g.spot),dt)
   assert.equal(post.goals,0);assert(post.z<g.z)
  }
 }
 const cross=(x,y,z,vz,dt=.08)=>{
  const b={...kickoff(),x,y,z,vz}
  const result=advanceBall(b,dt,null)
  return [result,b.vz]
 }
 assert.equal(cross(0,.3,g.z+.5,-12)[0],false)
 assert.equal(cross(0,.3,g.z-.1,2)[0],false)
 assert.equal(cross(0,g.bar+.6,g.z-.5,12)[0],false)
 const [goal,reflected]=cross(0,g.bar,g.z-.5,12)
 assert(!goal&&reflected<0)
 const b=kickoff(),a={x:0,z:g.spot-.54,jump:0},d={...a,z:g.spot-.18}
 advanceBall(b,.08,{...d,jump:.7},a);assert.equal(b.z,g.spot)
 advanceBall(b,.08,d,a);assert(b.z>g.spot&&b.vz>0)
 const home=kickoff()
 advanceBall(home,.1,d,d);assert.equal(home.z,g.spot)
 console.log('PASS 独立仰角、短辅助线、贴地传球、高球、双侧门柱、横梁、偏出、全球越线、反向、脚下碰撞和时步')
}
physics()


async function game(touch){
 await run(async({page:p,call,wait,shot,ready})=>{
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const view=async(x,z,yaw=angle,pitch=-.407)=>{
   const pos=fieldPoint(x,z)
   await call('view',pos.x,pos.z,yaw,pitch)
   await wait(135)
  }
  const state=()=>p.evaluate(()=>{const game=art.session().viewer.football;return game?{...game.ball,charge:game.charging,goal:game.celebrating}:null})
  const press=k=>p.keyboard.press(k)
  const aim=()=>p.evaluate(()=>{
   const {viewer,foot}=art.session(),mesh=viewer.model.getObjectByName('足球 · 出脚方向')
   return {loft:viewer.football.angle,yaw:foot.yaw,x:foot.x,z:foot.z,dots:mesh.visible?mesh.count:0}
  })
  const show=id=>p.locator('#'+id).waitFor({timeout:8000})
  const goal=()=>p.waitForFunction(()=>art.session().viewer.football.celebrating,null,{timeout:12000})
  const reset=async()=>{
   if(touch)await p.tap('#returnBall')
   else await press('e')
   const b=await state()
   assert.equal(b.z,g.spot);assert.equal(b.vz,0);assert.equal(b.x,0)
   assert(!b.charge&&!b.goal)
  }
  const start=localPlayer(await call('pose'))
  assert(Math.abs(start.x)<.01&&Math.abs(start.z-(g.spot-1.94))<.01)
  await show('shootBall')
  assert.equal((await state()).z,g.spot)
  const label=touch?'mobile':'desktop'
  await shot('penalty-'+label)
  if(touch){
   assert(!await p.locator('#rail').isVisible())
   const cdp=await p.context().newCDPSession(p)
   const {x,y,width,height}=await p.locator('#shootBall').boundingBox()
   const tap=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x:x+width/2,y:y+height/2}]:[]})
   // 快速松手也只能触发一次踢球，不能被通用触摸补点覆盖成零蓄力。
   await p.evaluate(()=>{
    const game=art.session().viewer.football,release=game.release
    window.kickCount=0
    game.release=function(...args){window.kickCount++;return release.apply(this,args)}
   })
   await tap('touchStart');await wait(120);await tap('touchEnd');await wait(90)
   assert.equal(await p.evaluate(()=>window.kickCount),1)
   await reset()
   await tap('touchStart');await show('shotCharge')
   await wait(720);await shot('penalty-touch-held')
   await tap('touchEnd')
   await goal()
   const burst=await p.evaluate(()=>{
    const mesh=art.session().viewer.model.getObjectByName('足球 · 进球礼花')
    return [mesh.visible,mesh.count]
   })
   assert.deepEqual(burst,[true,48])
   await shot('penalty-mobile-goal');await reset()
   await tap('touchStart');await show('shotCharge');await tap('touchCancel')
   assert(!(await state()).charge)
   assert.equal((await state()).z,g.spot)
   await tap('touchStart');await show('shotAngle')
   const a=await aim()
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+width/2+55,y:y+height/2-79}]})
   await wait(380);await shot('penalty-mobile-loft')
   const tilted=await aim()
   assert(tilted.loft>a.loft+.15&&tilted.yaw<a.yaw-.1&&tilted.dots>0)
   assert.equal(a.x,tilted.x);assert.equal(a.z,tilted.z)
   await tap('touchEnd')
   assert.equal((await aim()).dots,0)
   assert.equal(await p.evaluate(()=>window.kickCount),3)
   assert((await state()).vx<0)
   await reset();await call('look',angle,spotPitch)
   for(const [width,height] of [[320,640],[500,320],[568,320],[667,375],[844,390]]){
    await p.setViewportSize({width,height})
    await wait(350)
    await shot('penalty-'+width)
    const rect=await p.locator('#penalty').boundingBox()
    assert(rect.x>=0&&rect.x+rect.width<=width&&rect.y>=0&&rect.y+rect.height<=height)
    const ball=await p.evaluate(([x,y,z])=>{
     const {cam}=art.session().viewer
     const pos=cam.position.clone().set(x,y,z).project(cam)
     return [(1+pos.x)*innerWidth/2,(1-pos.y)*innerHeight/2]
    },[fieldPoint(0,g.spot).x,kickoff().y,fieldPoint(0,g.spot).z])
    for(const id of ['shootBall','returnBall','bar']){
     const b=await p.locator('#'+id).boundingBox()
     if(b)assert(ball[0]<b.x||ball[0]>b.x+b.width||ball[1]<b.y||ball[1]>b.y+b.height,id+' 遮住足球 '+width+JSON.stringify([ball,b]))
    }
    for(const id of ['jumpBtn','stick','bar']){
     const b=await p.locator('#'+id).boundingBox()
     if(b)assert(b.x+b.width<=rect.x||b.x>=rect.x+rect.width||b.y+b.height<=rect.y||b.y>=rect.y+rect.height,id+' 挡住射门区 '+width+JSON.stringify([b,rect]))
    }
   }
  }else{
   await p.keyboard.down('f');await show('shotCharge')
   const first=await p.locator('#shotCharge').evaluate(e=>e.value)
   await wait(480);await shot('penalty-charge')
   await p.keyboard.down('f')
   const next=await p.locator('#shotCharge').evaluate(e=>e.value)
   assert(next>first&&next<=100)
   await p.keyboard.up('f')
   assert(!await p.evaluate(()=>!!document.fullscreenElement))
   await goal();await show('shotGoal');await wait(150)
   assert(await p.evaluate(()=>art.session().viewer.model.getObjectByName('足球 · 进球礼花')?.visible))
   await shot('penalty-score')
   await reset()
   await p.keyboard.down('f');await show('shotAngle')
   const a=await aim()
   await press('ArrowLeft');await press('ArrowUp')
   const tilt=await aim()
   assert(tilt.loft>a.loft&&tilt.yaw>a.yaw&&tilt.dots>0&&tilt.x===a.x&&tilt.z===a.z)
   await p.mouse.move(580,315);await p.mouse.down()
   await p.mouse.move(505,235,{steps:4});await p.mouse.up()
   await wait(230);await shot('penalty-desktop-loft')
   const free=await aim()
   assert(free.loft>tilt.loft+.05&&free.yaw>tilt.yaw+.05)
   await p.keyboard.up('f')
   assert.equal((await aim()).dots,0)
   assert((await state()).vx>0)
   await reset();await call('look',angle,spotPitch)
   await press('y');await wait(320);await shot('penalty-follow')
   await p.keyboard.down('f')
   await p.waitForFunction(()=>document.getElementById('shotCharge').value===100)
   assert((await aim()).dots>0)
   await shot('penalty-follow-aim')
   await p.keyboard.up('f');await goal();await reset()
   await p.keyboard.down('f');await show('shotCharge')
   await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await p.keyboard.up('f')
   assert.equal((await aim()).dots,0)
   assert.equal((await state()).z,g.spot)
   await p.keyboard.down('f');await show('shotCharge')
   await press('m');await p.keyboard.up('f')
   assert.equal((await state()).z,g.spot)
   await press('Escape');await wait(420)
   await view(0,g.spot-1.39)
   await p.keyboard.down('w')
   try{await p.waitForFunction(()=>art.session().viewer.football.ball.z>21.2,null,{timeout:8000})}
   finally{await p.keyboard.up('w')}
   await view(6,g.spot)
   await press('e')
   assert((await state()).z>g.spot+.1)
   await view(0,g.spot-1.55);await reset()
   await view(0,-g.spot+1.55,trackSite.angle,spotPitch)
   await show('shootBall')
   await p.keyboard.down('f');await wait(750);await p.keyboard.up('f')
   await goal();await press('e')
   assert.equal((await state()).z,-g.spot)
   await p.keyboard.down('f');await show('shotCharge')
   await call('site','new');await p.keyboard.up('f');await ready()
   assert(!(await state()).charge)
   assert(await p.locator('#penalty').isHidden())
   const positions=()=>p.evaluate(()=>['南端足球','北端足球'].map(name=>art.session().viewer.model.getObjectByName(name).position.z))
   const z=stadium.goal.spot
   assert.deepEqual(await positions(),[z,-z])
   for(const end of stadium.ends){
    const {vx,vz}=penaltyPose(stadium,end)
    await call('view',vx,vz,end>0?Math.PI:0,spotPitch)
    await show('shootBall')
    await p.keyboard.down('f');await show('shotCharge');await wait(680)
    await p.keyboard.up('f');await goal();await show('shotGoal')
    await wait(240)
    const confetti=await p.evaluate(()=>{
     const burst=art.session().viewer.model.getObjectByName('足球 · 进球礼花')
     return [burst.visible,burst.count,burst.instanceMatrix.array[14]]
    })
    assert(confetti[0]&&confetti[1]===104&&end*confetti[2]>46)
    await shot('new-score-'+(end>0?'south':'north'))
    assert((await positions())[end>0?0:1]*end>z)
    await press('e')
    assert.deepEqual(await positions(),[z,-z])
    assert(!(await state()).goal)
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS 足球 '+label)
 },{layout:'quick',hash:'#old/track/penalty',...touch?{width:390,height:844,settings:{hasTouch:true,isMobile:true,reducedMotion:'reduce'}}:{width:1152,height:720}})
}
if(!process.argv.includes('--physics'))game(false).then(()=>game(true)).catch(e=>{console.error(e);process.exitCode=1})
