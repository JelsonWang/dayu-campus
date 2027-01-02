const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const file=path.resolve(process.env.CAMPUS_HTML||'../outputs/大余中学·双校区漫游3.0.html')
const root=pathToFileURL(file).href
fs.mkdirSync('test-images',{recursive:true})
async function check(){
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome'})
 const problems=[]
 function log(p){
  p.on('pageerror',e=>problems.push(e.message))
  p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,310))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
  p.setDefaultTimeout(35000)
 }
 const wait=async p=>{
  await p.waitForSelector('#loading[hidden]',{state:'attached',timeout:50000})
  await p.waitForSelector('#idBtn:not([hidden])',{state:'attached'})
 }
 try{
 let p=await browser.newPage({offline:true,viewport:{width:1280,height:780},deviceScaleFactor:1})
 log(p)
 const c=s=>p.click('#'+s),menu=s=>p.locator(s).click(), text=s=>p.innerText('#'+s), key=k=>p.keyboard.press(k)
 const shot=async id=>{await p.waitForTimeout(358);await p.screenshot({path:'test-images/view_'+id+'.jpg',quality:91})}
 await require('./people/fixture.cjs')(p)
 await p.goto(root+'#old/view/north');await wait(p)
 assert.equal(await p.getAttribute('#old','aria-pressed'),'true')
 await p.waitForFunction(()=>document.querySelector('#miniName').textContent==='光华楼 · 球场上空')
 await shot('north')
 await key('j');await shot('gallery')
 let count=0
 for(let site of ['old','new']){
  const expected=site==='old'?126:34
  if(site==='new') await c('viewNew')
  let ids=await p.locator('#thumbnails [data-view]').evaluateAll(bs=>bs.map(b=>b.dataset.view))
  assert.equal(ids.length,expected)
  assert(!ids.some(id=>id==='coral'||id==='orange'),'彩蛋不应出现在影像视点')
  // 沿相册逐屏滑过，确保启用懒加载的缩略图实际进入可见区域后再检查解码。
  assert.equal(await p.locator('#thumbnails .picture').count(),expected)
  await p.locator('#thumbnails .picture').evaluateAll(async cells=>{
   for(const frame of cells){
    if(frame.querySelector('img'))continue
    frame.scrollIntoView({block:'center',behavior:'instant'})
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   }
   cells[0].scrollIntoView({block:'center',behavior:'instant'})
  })
  await p.waitForFunction(n=>{
   const loaded=document.querySelectorAll('#thumbnails img')
   return loaded.length===n&&Array.from(loaded).every(i=>i.naturalWidth>=250)
  },expected)
  assert.equal(await p.locator('#thumbnails img').count(),expected)
  assert.equal(await p.locator('#thumbnails a[href],#thumbnails .photoCredit:not([href])').count(),expected)
  for(let id of ids){
    await menu('#thumbnails [data-view="'+id+'"]')
    await wait(p)
    await p.waitForTimeout(284)
    assert.equal(await p.getAttribute('#'+site,'aria-pressed'),'true')
    assert(!await p.locator('body').evaluate(e=>e.classList.contains('no3d')))
    if(id==='courtsteps')assert.equal(await text('miniName'),'光华楼后 · 四级台阶')
    if(id==='libraryrocks')assert.equal(await text('miniName'),'图书馆北 · 树下景石')
    if(id==='brush')assert.equal(await text('miniName'),'图书馆 · 水写台')
    if(id==='librarybay')assert.equal(await text('miniName'),'图书馆 · 转角的窗')
    if(id==='libraryback')assert.equal(await text('miniName'),'图书馆 · 北侧三拱门')
    if(id==='comingofage'||id==='dragon'||id==='sportsday'){
     const active=id!=='sportsday'
     assert.equal(await p.getAttribute('#festival','aria-pressed'),String(active))
     assert.equal(await p.getAttribute('#festival','aria-label'),'成人礼')
     if(id==='comingofage'){
      await shot('ceremony')
      await key('c');assert.equal(await p.getAttribute('#festival','aria-pressed'),'false')
      await c('festival');assert.equal(await p.getAttribute('#festival','aria-pressed'),'true')
      assert((await text('subtitle')).includes('成人礼'))
     }
    }
    if(id==='arcade'){
      assert.equal(await p.getAttribute('#festival','aria-pressed'),'true')
      await key('c');assert.equal(await p.getAttribute('#festival','aria-pressed'),'false')
      await c('festival')
      await shot('anniversary')
    }
    if(id==='lesson'){
     assert((await text('locationText')).includes('303'))
     await key('e')
     await p.waitForFunction(()=>document.querySelector('#sit').textContent==='起身')
     await shot('sit')
     await p.keyboard.down('a');await p.waitForTimeout(243);await p.keyboard.up('a')
     await p.waitForFunction(()=>document.querySelector('#sit').textContent==='坐下')
     await c('sit');await key('Escape')
     await p.waitForFunction(()=>document.querySelector('#sit').textContent==='坐下')
    }
    if(id==='corridor')assert((await text('locationText')).includes('走廊'))
    if(id==='stage')await shot('rostrum')
    await c('openViews')
    count++
  }
 }
 console.log('PASS',count,'offline viewpoints and switch')
 await c('closeHelp')
 await p.goto(root+'#new/eclass/2/1')
 await p.waitForFunction(()=>document.querySelector('#locationText').textContent.includes('201'))
 await wait(p)
 const toNorth=async()=>{
   await c('floors');await menu('[data-block="eclassN"]');await menu('[data-level="2"]');await menu('[data-unit="201"]')
   await c('walkHere')
   await p.waitForSelector('#travel',{state:'visible'})
 }
 await toNorth()
 await c('speed');await c('speed')
 await p.waitForFunction(()=>document.querySelector('#locationText').textContent.includes('三层环廊'),null,{timeout:44000})
 await p.waitForTimeout(1958);await key('Escape')
 assert((await text('locationText')).includes('三层环廊'))
 await shot('bridge')
 await toNorth()
 await p.waitForSelector('#travel[hidden]',{state:'attached',timeout:80000})
 assert.equal(await text('locationText'),'丽泽楼北楼 · 二层 · 201')
 console.log('PASS walk via the third floor, stop and choose a classroom again')
 for(const [id,name] of [['westclassN','萤竹楼'],['eclassN','丽泽楼']]){
   await c('floors');await menu('[data-block="'+id+'"]');await menu('[data-level="3"]')
   await c('gallery-office');await c('visitNow')
   await p.waitForFunction(t=>document.querySelector('#locationText').textContent===t,name+'北楼 · 三层办公室')
   await c('floors');await menu('[data-block="'+id+'"]');await menu('[data-level="3"]')
   await c('gallery-passage');await c('visitNow')
   await p.waitForFunction(()=>document.querySelector('#locationText').textContent==='芷宾楼 · 三层内廊')
 }
 console.log('PASS both gallery offices and central passage')
 for(const [id,name,side] of [['westclass','萤竹楼','西'],['eclass','丽泽楼','东']]){
   for(const wing of [id,id+'N']){
    await c('floors');await menu('[data-block="'+wing+'"]');await menu('[data-level="1"]')
    assert.equal(await p.locator('#gallery-grades').count(),Number(wing!==id))
    await c('gallery-exit');await c('visitNow')
    await p.waitForFunction(t=>document.querySelector('#locationText').textContent===t,name+(wing===id?'南':'北')+'楼 · 一层 · 走廊')
   }
   for(const [key,label] of [['grades',name+'北楼 · 年级成绩单'],['door','芷宾楼 · '+side+'侧门']]){
    await c('floors');await menu('[data-block="'+id+'N"]');await menu('[data-level="1"]')
    await c('gallery-'+key);await c('visitNow')
    await p.waitForFunction(t=>document.querySelector('#miniName').textContent===t,label)
   }
 }
 console.log('PASS ground exits, grade boards and office side doors')
 await p.close()
 let m=await browser.newPage({offline:true,viewport:{width:375,height:800},deviceScaleFactor:1,hasTouch:true,isMobile:true})
 log(m)
 const tap=id=>m.tap('#'+id)
 await require('./people/fixture.cjs')(m)
 await m.goto(root+'#old/view/lesson');await wait(m)
 await tap('sit');await m.waitForFunction(()=>document.querySelector('#sit').textContent==='起身')
 await m.screenshot({path:'test-images/phone_seat.jpg',quality:86})
 await tap('sit');await m.waitForFunction(()=>document.querySelector('#sit').textContent==='坐下')
 await tap('openViews')
 for(let [width,height] of [[320,710],[393,835],[694,376],[812,375],[910,685]]){
   await m.setViewportSize({width,height})
   await m.waitForTimeout(205)
   let q=await m.evaluate(()=>Array.from(document.querySelectorAll('#about,#views,#thumbnails,#pages')).map(x=>[x.id,x.scrollWidth-x.clientWidth,x.getBoundingClientRect().width,innerWidth]))
   assert(!q.some(([,a,b,c])=>a>1||b>c),JSON.stringify(q))
   if(width===393||width===694)await m.screenshot({path:'test-images/gallery_'+width+'.jpg',quality:90})
 }
 await m.setViewportSize({width:375,height:812})
 await tap('viewNew');await m.tap('#thumbnails [data-view="tent"]')
 await m.waitForFunction(()=>document.querySelector('#new').getAttribute('aria-pressed')==='true')
 await wait(m)
 await tap('floors')
 await m.tap('[data-block="emeiN"]');await m.tap('[data-level="5"]');await m.tap('[data-unit="503"]')
 await m.screenshot({path:'test-images/new_selection.jpg',quality:89})
 await tap('visitNow');await m.waitForTimeout(749)
 assert.equal(await m.innerText('#locationText'),'梅国楼北楼 · 五层 · 503')
 await tap('sit')
 await m.waitForFunction(()=>document.querySelector('#sit').textContent==='起身')
 await tap('sit')
 console.log('PASS phone gallery, seating and north building')
 await m.close()
 assert.deepEqual(problems,[])
 console.log('PASS no unexpected requests, JS or shader errors')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
