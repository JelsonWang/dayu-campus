const {run}=require('./dev.cjs')
const assert=require('node:assert/strict')
run(async({page,call,wait,shot,click})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const p=await page.evaluate(()=>{
  const {w,route3,stepY,moveBy,inspectFloor}=art.session(),b=w.washWing
  const {top,s,door,front,west}=b.roof
  const up=[s.x+1.06,b.hall,b.y(5)],out=[s.r+2.47,door,top],landing=[s.x-1.06,door,top],far=[b.left+1,b.F-1,top]
  const need=(ok,msg)=>{if(!ok)throw Error(msg)}
  const check=(a,d,manual=false)=>{
   const path=route3(w,a,d)
   need(path,'missing path '+[a,d])
   if(manual)art.view(a[0],a[1],0,0,a[2])
   const {foot}=art.session()
   let count=0
   for(let i=1;i<path.length;i++){
    const q=path[i-1],t=path[i],n=Math.ceil(Math.hypot(q[0]-t[0],q[1]-t[1])/.052)
    for(let j=1;j<=n;j++){
     let [x,z,y]=q.map((v,k)=>v+(t[k]-v)*j/n)
     const h=stepY(w,x,z,y,.218)
     need(h!=null&&Math.abs(h-y)<.055,'blocked '+[q,t,'at',x,z,y,h])
     if(manual){
      moveBy(x-foot.x,z-foot.z)
      need(Math.hypot(foot.x-x,foot.z-z,foot.level-y)<.06,'walk '+[q,t,'stuck',foot.x,foot.z,foot.level,'target',x,z,y])
     }
     count++
    }
   }
   return count
  }
  let total=0
  for(const style of [0,1,null]){
   art.access(style)
   for(const [a,d] of [[up,out],[out,up],[landing,far],[far,out],[out,far],[out,[s.x,b.hall,b.y(0)]]]){
    total+=check(a,d,true)
   }
   for(const [x,z] of [[s.r,door+1],[s.l,door],[s.x,b.B+.1],[s.x+.7,b.B+.05],[s.x+1,b.T-.74],[s.x,front],[b.left+.02,door],[west.x,b.z-2.84]]){
    need(stepY(w,x,z,top,.22)==null,'leak at '+[x,z])
   }
   need(stepY(w,west.x+1,b.B-.24,b.y(5),.22)==null,'west stair gained a flight')
   need(stepY(w,b.roof.split,b.z,top,.22)==null,'partition collision')
   need(stepY(w,b.roof.split,b.F-1.5,top,.22)===top,'partition bypass')
   need(inspectFloor(w,...far).roof,'roof not identified')
  }
  return {up,out,top,x:s.x,side:s.r,turn:b.T-1.14,B:b.B,N:b.N,door,total}
 })
 console.log('manual & navigation',p)
 const aim=async(q,yaw,pitch=0,angle=73)=>{
  await call('view',q[0],q[1],yaw,pitch,q[2],angle)
  await call('still');await wait(180)
 }
 await aim(p.up,0,.13)
 await shot('ying-roof-six')
 await click('upOne')
 await page.waitForFunction(()=>art.session().guide!==null,null,{timeout:3000})
 await page.waitForFunction(()=>!art.session().guide,null,{timeout:26000})
 assert.match(await page.innerText('#locationText'),/萤竹楼 · 屋面/)
 await shot('ying-roof-door')
 await click('locationText')
 assert.equal(await page.innerText('#roofDoor'),'东梯侧门')
 await page.setViewportSize({width:360,height:740})
 await shot('ying-roof-mobile',300)
 assert(await page.locator('#roofDoor').evaluate(e=>e.getBoundingClientRect().width>=72&&e.scrollHeight<=e.clientHeight+1))
 assert(await page.evaluate(()=>document.querySelector('#floorList').scrollWidth<=document.querySelector('#floorList').clientWidth+1))
 await click('visitNow')
 await click('downOne')
 await page.waitForFunction(()=>!art.session().guide&&art.session().foot.level<20,null,{timeout:26000})
 assert.match(await page.innerText('#locationText'),/六层/)
 await page.setViewportSize({width:1120,height:700})
 await wait(1800)
 await page.keyboard.press('h')
 await aim([p.x-1.06,p.turn,p.up[2]+1.89],-2.94,.223)
 await shot('ying-roof-stairs')
 await aim([p.x-1.45,p.door,p.top],-Math.PI/2,-.05)
 await shot('ying-roof-out')
 await aim([p.side+8.35,p.door-2.57,p.top+.61],Math.PI/2,-.092,63)
 await shot('ying-roof-side')
 await aim([p.x,1.47,p.up[2]+1.15],0,.064,69)
 await shot('ying-roof-front')
 assert.deepEqual(errors,[])
 console.log('PASS 萤竹楼东梯、屋面侧门、走回六楼、手机导览')
},{width:1120,height:700}).catch(e=>{console.error(e);process.exitCode=1})
