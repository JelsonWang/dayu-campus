const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const root=pathToFileURL(path.resolve(process.env.CAMPUS_HTML||'../outputs/大余中学·双校区漫游3.0.html')).href
fs.mkdirSync('test-images',{recursive:true})
async function check(){
 let browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true}),messages=[]
 try{
 const make=async(touch=false,hash='')=>{
  let page=await browser.newPage({viewport:touch?{width:375,height:810}:{width:1240,height:778},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,offline:true})
  page.on('pageerror',e=>messages.push(e.message))
  page.on('console',m=>{if(m.type()==='error')messages.push(m.text().slice(0,260))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))messages.push(r.url())})
  page.setDefaultTimeout(24500)
  await require('./people/fixture.cjs')(page)
  await page.goto(root+hash)
  await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:60000})
  assert.equal(await page.locator('body.no3d').count(),0)
  await page.waitForSelector('#idBtn:not([hidden])',{state:'attached'})
  return page
 }
 if(!process.argv.includes('touch')){
  const page=await make()
  const shot=async name=>{await page.waitForTimeout(235);await page.screenshot({path:'test-images/stair_'+name+'.jpg',quality:90})}
  const click=id=>page.locator('#'+id).click(),key=k=>page.keyboard.press(k),loc=()=>page.locator('#locationText').textContent()
  const arrived=async(timeout=99000)=>{await page.waitForSelector('#travel[hidden]',{state:'attached',timeout});await page.waitForTimeout(120)}
  assert.equal(await page.locator('#old').getAttribute('aria-pressed'),'true')
  await key('b')
  assert.deepEqual(await page.locator('#wings button').evaluateAll(bs=>bs.map(b=>b.dataset.block)),
   ['guang','li','ying','mei','library','dining','lab1','lab2'])
  await shot('menu')
  for(let k of [1,16,36,55,74]){
   await page.fill('#exam',String(k));await click('examFind')
   assert.equal(await page.locator('#pickedExam').textContent(),'考场 '+String(k).padStart(2,'0'))
  }
  await page.fill('#exam','67');await key('Enter')
  assert.equal(await page.locator('#floorPlan button[aria-pressed=true]').getAttribute('data-unit'),'303')
  await click('walkNow');await page.waitForSelector('#travel',{state:'visible'})
  await click('speed');await click('speed')
  await page.waitForFunction(()=>document.querySelector('#locationText').innerText.includes('楼梯'),null,{timeout:26000})
  await click('pause');await shot('mid');await click('pause')
  await page.waitForFunction(()=>document.getElementById('locationText').textContent.includes('二层'),null,{timeout:25000})
  await arrived()
  assert.equal(await loc(),'光华楼 · 三层 · 303')
  await shot('start')
  console.log('PASS via gate side and return stairs to 光华楼 303')
  await page.keyboard.down('a')
  try{await page.waitForFunction(()=>document.querySelector('#locationText').textContent.includes('走廊'),null,{timeout:13500})}
  finally{await page.keyboard.up('a')}
  await shot('out')
  await page.keyboard.down('d')
  try{await page.waitForFunction(()=>document.querySelector('#locationText').textContent.includes('303'),null,{timeout:13500})}
  finally{await page.keyboard.up('d')}
  await shot('back')
  console.log('PASS manual keys cross rear doorway out and back')
  await click('upOne');await page.waitForSelector('#travel',{state:'visible'});await arrived()
  assert.equal(await loc(),'光华楼 · 四层 · 走廊')
  await click('downOne');await page.waitForSelector('#travel',{state:'visible'})
  await page.waitForFunction(()=>document.querySelector('#locationText').textContent.includes('楼梯'),null,{timeout:27500})
  await key('Escape');await arrived()
  assert.match(await loc(),/楼梯/)
  await click('downOne');await arrived();assert.equal(await loc(),'光华楼 · 三层 · 走廊')
  console.log('PASS up, down, stop on landing and resume')
  await key('b');await page.click('[data-block="mei"]');await page.click('[data-level="4"]')
  await page.click('[data-unit="401"]');await click('visitNow');await page.waitForTimeout(520)
  assert.equal(await loc(),'梅国楼 · 四层 · 401')
  await click('locationText');await page.click('[data-block="ying"]');await page.click('[data-unit="405"]')
  await click('walkHere');await page.waitForSelector('#travel',{state:'visible'});await arrived()
  assert.equal(await loc(),'萤竹楼 · 四层 · 405')
  await shot('merge')
  console.log('PASS continuous fourth-floor walk from 梅国楼 to 萤竹楼')
  for(let [camp,expected] of [['old',38],['new',30]]){
    if(camp==='new'){await click('new');await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:55000})}
    await click('floors')
    let floors=0
    let wings=await page.locator('#wings button').evaluateAll(es=>es.map(b=>b.dataset.block))
    for(let b of wings){
     await page.click('[data-block="'+b+'"]')
     let count=await page.locator('#floorList button').count()
     if(camp==='old'&&b==='dining')assert.equal(count,4,'老食堂屋顶不计层')
     for(let f=1;f<=count;f++){
      await page.click('[data-level="'+f+'"]')
      assert.equal(await page.locator('#floorPlan button[aria-pressed=true]').count(),1,b+' '+f)
      if(b==='library'&&f>=3)assert.equal(await page.locator('#walkway').getAttribute('aria-pressed'),'true')
      assert(await page.locator('#pickedLevel').textContent())
      await click('visitNow');await page.waitForTimeout(218)
      let name=await loc()
      if(camp==='old'&&b==='ying'&&f===7){
       assert.equal(name,'萤竹楼 · 屋面')
       assert(await page.locator('#upOne').isDisabled())
       assert(await page.locator('#downOne').isEnabled())
      }else assert(name.includes('一二三四五六'[f-1]+'层'),b+f+' '+name)
      if(f===count)await shot(b+'-top')
      await key('b');floors++
     }
    }
    assert.equal(floors,expected);console.log('PASS',camp,floors,'floors')
    await click('closeLevels')
  }
  await page.close()
 }
 const m=await make(true)
 const touch=s=>m.locator(s).tap()
 await touch('#floors')
 // 两栋实验楼逐层点选。食堂的三个旧图位置在首层合并为一个按钮。
 for(const [block,ref,names] of [['lab1','H',['打印室','大教室','大教室','大教室']],['lab2','E',Array(4).fill('实验室')]]){
  await touch('[data-block="'+block+'"]')
  for(let f=1;f<=4;f++){
   await touch('[data-level="'+f+'"]')
   const cells=m.locator('#floorPlan button[data-id]')
   assert.equal(await cells.count(),block==='lab2'?4:[3,5,5,2][f-1])
   const id=ref+f+(block==='lab1'?'05':'02')
   await touch('#floorPlan [data-id="'+id+'"]')
   assert((await m.innerText('#pickedLevel')).includes(names[f-1]))
   await touch('#visitNow')
   await m.waitForFunction(label=>document.getElementById('locationText').textContent.includes(label),names[f-1])
   await touch('#floors')
  }
 }
 console.log('PASS mobile lab entrances and all eight floors')
 await touch('[data-block="ying"]')
 for(let w of [320,360,375,414,486,715,835]){
  await m.setViewportSize({width:w,height:w<716?784:390})
  await m.waitForTimeout(202)
  let box=await m.locator('#levels').evaluate(e=>[e.scrollWidth-e.clientWidth,e.getBoundingClientRect().width,innerWidth])
  assert(box[0]<=1&&box[1]<=box[2],JSON.stringify(box))
  if([320,375,835].includes(w))await m.screenshot({path:'test-images/phone_'+w+'.png'})
 }
 await m.setViewportSize({width:390,height:844})
 await touch('[data-level="6"]');await touch('[data-unit="602"]');await touch('#visitNow')
 await m.waitForTimeout(660);assert.equal(await m.locator('#locationText').textContent(),'萤竹楼 · 六层 · 602')
 await m.screenshot({path:'test-images/phone_room.png'})
 assert(await m.locator('#upOne').isEnabled())
 await touch('#downOne');await m.waitForSelector('#travel',{state:'visible'})
 await touch('#speed');await touch('#speed')
 await m.waitForSelector('#travel[hidden]',{state:'attached',timeout:67000})
 assert.equal(await m.locator('#locationText').textContent(),'萤竹楼 · 五层 · 走廊')
 console.log('PASS phone layouts and touch descent')
 await m.close()
 assert.deepEqual(messages,[]);console.log('PASS no unexpected requests or JS errors')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
