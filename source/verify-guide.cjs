const p=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const dir=p.resolve(process.env.PRODUCT_DIR||'../outputs')
const url=pathToFileURL(p.join(dir,'光华楼与双校区影像对照3.0.html')).href
fs.mkdirSync('test-images',{recursive:true})
;(async()=>{
 const b=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome'})
 const warnings=[]
 try{
  const c=await b.newContext({viewport:{width:1440,height:939},reducedMotion:'reduce',offline:true})
  c.on('request',r=>{if(/^https?:/.test(r.url()))warnings.push('external '+r.url())})
  c.on('page',pg=>{
   pg.on('pageerror',e=>warnings.push(e.message))
   pg.on('console',m=>{if(m.type()==='error')warnings.push(m.text().slice(0,240))})
  })
  await require('./people/fixture.cjs')(c)
  const a=await c.newPage()
  a.setDefaultTimeout(20000)
  const shot=async s=>{await a.waitForTimeout(165);await a.screenshot({path:p.join('test-images','compare_'+s+'.jpg'),quality:90})}
  const show=async s=>{await a.evaluate(s=>document.getElementById(s).scrollIntoView({block:'start'}),s);await shot(s)}
  await a.goto(url)
  await a.waitForSelector('#rooms a')
  assert.equal(await a.locator('#cards article').count(),152)
  await shot('home');await show('compare')
  assert.equal(await a.locator('#proof circle').count(),83)
  await a.click('.fieldcheck summary');await show('check')
  assert.match(await a.locator('#readout').textContent(),/3\.45.*5\.49.*1\.65.*9\.61/)
  await a.click('.fieldcheck summary')
  console.log('PASS alternate aerial frame with 83 window centres')
  for(let [view,n] of [['avenue',13],['court',39],['north',46]]){
   await a.click('#shotTabs [data-id='+view+']')
   assert.equal(await a.locator('#marks circle').count(),n)
   assert.equal(await a.locator('#marks path').count(),3*n)
  }
  await a.locator('#raw').uncheck();assert.equal(await a.locator('#marks circle').count(),0)
  await a.locator('#model').uncheck();assert.equal(await a.locator('#marks path').count(),0)
  await a.locator('#model').check();await a.locator('#raw').check()
  await show('scale');await show('classrooms')
  const urls=await a.locator('#rooms a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  assert.equal(urls.length,85)
  const digs=urls.map(s=>s.match(/exam\/(\d+)\/walk$/)).filter(Boolean).map(a=>Number(a[1]))
  assert.deepEqual(digs.sort((x,y)=>x-y),Array.from({length:74},(_,i)=>i+1))
  console.log('PASS 152 viewpoints with classroom links,',urls.length,'positions')
  await show('look')
  for(let [group,num] of [['guang',14],['new',26],['old',112],['party',12],['ceremony',2],['all',152]]){
   await a.click('#pickTabs [data-id='+group+']')
   assert.equal(await a.locator('#cards article').count(),num)
  }
  await a.locator('.pic').first().click();await a.keyboard.press('ArrowRight')
  assert((await a.locator('#photoTitle').textContent()).includes('主路上空'))
  await shot('dialog')
  await a.keyboard.press('Escape')
  const links=await a.locator('a').evaluateAll(b=>b.map(a=>a.getAttribute('href')))
  for(let link of links)if(!link.startsWith('https://')&&!link.startsWith('#'))assert(fs.existsSync(p.join(dir,decodeURIComponent(link.split(/[?#]/)[0]))),link)
  assert(!links.some(l=>!l||l.includes('undefined')))
  assert(!links.some(l=>/\b(?:key|token)=/i.test(l)))
  for(let width of [320,375,393,520,690,768,1024,1366]){
    await a.setViewportSize({width,height:824})
    const bad=await a.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.zone,.viewer,.info,.keys,.cards,.row,.figSide,header,nav')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.className||n.tagName)])
    assert.deepEqual(bad,[0],width+': '+bad.join(' '))
    if([375,768].includes(width)){
     await show('top');await a.evaluate(()=>document.getElementById('compare').scrollIntoView());await shot('phone'+width)
    }
  }
  console.log('PASS filters, zoom, links and responsive widths 320–1366')
  const follow=async selector=>{
    const [pg]=await Promise.all([a.waitForEvent('popup'),a.locator(selector).first().click()])
    await pg.waitForSelector('#loading[hidden]',{state:'attached',timeout:60000})
    assert.equal(await pg.locator('body.no3d').count(),0)
    await pg.waitForSelector('#idBtn:not([hidden])',{state:'attached'})
    return pg
  }
  const pg=await follow('.hero a.btn')
  assert.equal(await pg.locator('#travel').isVisible(),true)
  await pg.locator('#speed').click();await pg.locator('#speed').click()
  await pg.waitForSelector('#travel[hidden]',{state:'attached',timeout:103000})
  assert.equal(await pg.locator('#locationText').textContent(),'光华楼 · 三层 · 303')
  await pg.keyboard.press('e');await pg.waitForTimeout(370)
  assert.equal(await pg.locator('#sit').getAttribute('aria-pressed'),'true')
  await pg.screenshot({path:'test-images/via_guide.jpg',quality:91})
  await pg.close()
  await a.locator('#arriveTabs [data-id=jump]').click()
  const dest=await follow('#rooms a[href$="/exam/01"]')
  assert((await dest.locator('#locationText').textContent()).includes('梅国楼 · 五层'))
  await dest.close()
  assert.deepEqual(warnings,[])
  console.log('PASS guide page -> climb to 303 and sit, direct visit to room 01')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
