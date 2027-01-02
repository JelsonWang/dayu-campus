// 用待发布的分段和正式签收流程验证。浏览器断开外网，值班请求只在测试进程的 SQLite 处理。
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {local,duty}=require('./sqlite.cjs')
const folder=path.resolve(__dirname,process.env.DAYU_TEST_DOCS||'../../docs')
const output=path.join(__dirname,'../test-images')
const site='https://dayucampus.github.io/dayu-campus/'
const service='https://dayu-duty.jelsonwang.chatgpt.site'
fs.mkdirSync(output,{recursive:true})
async function visit(browser,kind,width,height,touch){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block',reducedMotion:'reduce'})
 const db=local(),writes=[],issues=[]
 const page=await ctx.newPage()
 page.setDefaultTimeout(47000)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))console.log('浏览器',m.text().slice(0,200))})
 await ctx.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  try{
   if(url.origin===service){
    const data=req.postData(),headers=await req.allHeaders()
    if(data){
     assert.equal(headers.origin,new URL(site).origin)
     assert(!data.includes('青禾')&&!data.replace(/[a-f0-9]{32}/g,'').includes('2019'))
     writes.push(JSON.parse(data))
    }
    assert(!headers.cookie&&!headers.referer)
    const res=await duty(new Request(url.href,{headers,method:req.method(),body:data||undefined}),db)
    assert.equal(res.status,200)
    return await route.fulfill({status:200,headers:Object.fromEntries(res.headers),body:await res.text()})
   }
   if(!url.href.startsWith(site)&&!url.href.startsWith('https://raw.githubusercontent.com/DayuCampus/dayu-campus/main/docs/'))return route.abort()
   const name=url.pathname.split('/dayu-campus/').pop().replace(/^main\/docs\//,'')||'index.html'
   if(!/^(?:(?:index|play|guide|scene|role|atlas)\.html|channel\.json|mobile\/(?:[\w.-]+|(?:views|album)\/[\w.-]+))$/.test(name))return route.abort()
   return route.fulfill({path:path.join(folder,name),headers:{'Access-Control-Allow-Origin':'*'}}).catch(()=>{})
  }catch(e){issues.push(e.message);await route.abort().catch(()=>{})}
 })
 const frame=page.frameLocator('#frame-scene'),q=s=>frame.locator(s)
 const press=sel=>q(sel)[touch?'tap':'click']()
 const snap=tag=>page.screenshot({path:path.join(output,'duty-'+kind+'-'+tag+'.jpg'),quality:94,timeout:18000})
 try{
  await page.goto(site+(kind==='near'?'':'?'+kind+'=1')+'#new/main',{waitUntil:'domcontentloaded'})
  await q('#issue[open]').waitFor()
  assert.equal(writes.length,0)
  await require('../people/sign.cjs')(frame,'青禾',2019,touch)
  await press('#idNext')
  await q('[name=group]').fill('3')
  await press('#idNext');await press('#idNext')
  await q('#holding').waitFor()
  assert.equal(writes.length,0)
  await press('#putAway')
  await q('#loading').waitFor({state:'hidden'})
  await q('#pkDuty.connected').waitFor({timeout:22000})
  assert.equal(writes[0].op,'enter')
  assert.equal(writes.filter(v=>v.op==='enter').length,1)
  await page.waitForTimeout(480)
  const badge=await q('#pkDuty').boundingBox()
  const info=await q('#pkInfo').boundingBox()
  assert(badge.y>=info.y+info.height&&badge.x>=0&&badge.x+badge.width<=width)
  await snap('main')
  await press('#pkDuty')
  await q('#campusDuty[open] .live.connected').waitFor()
  assert.equal(await q('.option span').innerText(),'匿名登记已开启')
  assert.equal(await q('[data-action=zone1]').getAttribute('aria-pressed'),'true')
  for(const [w,h] of touch?[[390,844],[844,390],[320,687]]:[[width,height]]){
   await page.setViewportSize({width:w,height:h})
   await page.waitForTimeout(200)
   assert(await q('#campusDuty').evaluate(d=>d.clientWidth+1>=d.scrollWidth))
   await snap('desk'+w)
  }
  if(touch){
   await page.setViewportSize({width:390,height:844})
   await press('#campusDuty [data-action=range2]')
   const bars=q('#campusDuty .slots')
   await bars.scrollIntoViewIfNeeded()
   const {x,y,width:w,height:h}=await bars.boundingBox()
   const cdp=await ctx.newCDPSession(page)
   const gesture=(type,i)=>cdp.send('Input.dispatchTouchEvent',{type,
    touchPoints:i===null?[]:[{x:x+w*(i+.5)/30,y:y+h/2}]})
   await gesture('touchStart',4)
   for(let i=5;i<=19;i++)await gesture('touchMove',i)
   await gesture('touchEnd',null)
   await cdp.detach()
   await q('#campusDuty [data-slot="19"][aria-pressed=true]').waitFor({timeout:4000})
   assert.match(await q('#campusDuty .sample').innerText(),/尚未开始记录/)
  }
  await press('#campusDuty .national summary')
  assert.equal(await q('#campusDuty .national img[src]').evaluate(async el=>{await el.decode();return el.naturalWidth}),1882)
  assert.equal(await q('#campusDuty tbody tr').count(),34)
  const checkImage=async(width,height,tag)=>{
   const image=q('#campusDuty .printPreview[src]')
   await image.waitFor({timeout:17000})
   const dims=await image.evaluate(async img=>{
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=240;canvas.height=202
    const g=canvas.getContext('2d')
    g.drawImage(img,240-img.naturalWidth,202-img.naturalHeight)
    const rgba=g.getImageData(0,0,240,202).data
    return [img.naturalWidth,img.naturalHeight,Array.from(rgba.filter((_,i)=>i%4===0)).filter(b=>b<55).length]
   })
   assert.deepEqual(dims.slice(0,2),[width,height])
   assert(dims[2]>1300,'回校二维码')
   await snap(tag)
  }
  await press('#campusDuty [data-action=panel1]')
  await q('#campusDuty .private .halves b').first().waitFor()
  await press('#campusDuty [data-action=mine4]')
  await press('#campusDuty [data-action=print]')
  await checkImage(1080,2164,'annual')
  await press('#campusDuty [data-action=back]')
  await press('#campusDuty [data-action=panel2]')
  await press('#campusDuty [data-action=view3]')
  await checkImage(1440,1306,'postcard')
  if(touch){
   await press('#campusDuty [data-action=download]')
   await page.locator('#dayuSave dialog[open]').waitFor({timeout:9500})
   await page.locator('#dayuSave #saveClose').tap()
  }
  await press('#campusDuty [data-action=panel0]')
  await press('#campusDuty [data-action=privacy]')
  await q('#campusDuty .option span').filter({hasText:'匿名登记已关闭'}).waitFor()
  await press('#campusDuty [data-action=close]')
  await q('#campusDuty').waitFor({state:'hidden'})
  await q('#pkPhone').waitFor()
  assert.equal(writes.at(-1).op,'leave')
  assert.equal(writes.at(-1).ticket,writes[0].ticket)
  assert.deepEqual(issues,[])
  console.log('PASS 校园值班室',kind,width,writes.map(v=>v.op).join(' / '))
 }catch(e){
  await snap('failure').catch(()=>{})
  console.error('入口',kind,issues,writes.map(v=>v.op))
  throw e
 }finally{await ctx.close();db.sql.close()}
}
async function test(){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  await visit(browser,'near',1290,780,false)
  await visit(browser,'lite',390,844,true)
  await visit(browser,'full',940,688,false)
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
