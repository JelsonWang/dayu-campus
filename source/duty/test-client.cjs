// 真实浏览器的来源、沙箱、Cookie、前后台、隐私开关和断网重试。拦截所有网络，仅访问内存 SQLite。
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {local,duty}=require('./sqlite.cjs')
const esbuild=require('esbuild')
const site='https://dayucampus.github.io/dayu-campus/',desk='https://dayu-duty.jelsonwang.chatgpt.site'
const db=local(),writes=[],reads=[],errors=[]
let now=Math.floor(Date.now()/1000),breakRead=false,drop=false,passes=0
const compile=code=>esbuild.buildSync({stdin:{contents:code,resolveDir:__dirname},format:'iife',bundle:true,write:false,charset:'utf8'}).outputFiles[0].text
const source=compile(`
 import {countVisits} from './record.js'
 const frame=document.querySelector('iframe')
 const visit=countVisits(data=>frame.contentWindow.postMessage(data,'*'))
 addEventListener('message',e=>{if(e.source===frame.contentWindow && e.origin==='null')visit.receive(e.data)})
 visit.view(true)
 window.test=visit
`)
const embedded=compile(`
 import {campusDuty} from './game.js'
 import {recordEvent} from './pulse.js'
 const duty=campusDuty({site:()=>'new',start(){},finish(){}})
 document.querySelector('#pkDuty').onclick=duty.open
 window.enter=()=>{duty.prepared(false);duty.admit()}
 window.activity=()=>{
  for(let i=0;i<5;i++)recordEvent(i)
  const foot={x:0,z:-9}
  duty.observe(10000,true,'new',foot)
  duty.observe(14500,true,'new',foot)
 }
 window.failed=duty.failed
 window.done=true
`)
const html='<meta charset="utf-8"><iframe width=880 height=670 sandbox="allow-scripts" title="漫游"></iframe><script>'+source+'<\/script>'
const child='<meta charset="utf-8"><meta name="dayu-host" content="launcher"><meta name="dayu-origin" content="'+new URL(site).origin+'">'+
 '<style>dialog{width:90vw;height:94vh;padding:0;margin:auto;overflow:auto}</style><button id="pkDuty"><span></span><small></small></button><script>'+embedded+'<\/script>'
async function route(r){
 const req=r.request(),url=new URL(req.url()),pathname=url.pathname
 try{
  if(url.origin!==desk){
   if(url.href.endsWith('/dayu-campus/scene'))return r.fulfill({body:child,contentType:'text/html'})
   if(req.isNavigationRequest())return r.fulfill({body:html,contentType:'text/html'})
   return r.abort()
  }
  assert(!url.search&&!url.hash)
  const headers=await req.allHeaders()
  assert(!headers.cookie&&!headers.referer&&!headers.authorization)
  const data=req.postData()
  assert(!data||!/同学|secret|name|http|class|room|code|blob|nickname|location|\.jpg/i.test(data))
  if(pathname==='/api/visit'){
   assert.equal(headers.origin,new URL(site).origin)
   assert.equal(req.method(),'POST')
   writes.push(JSON.parse(data))
  }else{
   assert(['/api/board','/api/live'].includes(pathname))
   assert.equal(req.method(),'GET')
   reads.push(pathname)
   if(breakRead)return r.abort()
  }
  const response=await duty(new Request(req.url(),{headers,method:req.method(),body:data||undefined}),db,now)
  assert.equal(response.status,200)
  if(drop&&data){drop=false;return r.abort()}
  await r.fulfill({status:200,headers:Object.fromEntries(response.headers),body:await response.text()})
  passes++
 }catch(e){errors.push(e);await r.abort().catch(()=>{})}
}
const delay=ms=>new Promise(ok=>setTimeout(ok,ms))
async function until(check,title){
 for(let i=0;i<140;i++){
  if(errors.length)throw errors[0]
  if(await check())return
  await delay(50)
 }
 throw Error(title+' · 写入 '+writes.map(v=>v.op).join(',')+' 读 '+reads.length)
}
async function test(){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
 async function pageFor(ctx,url=site){
  const page=await ctx.newPage()
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>errors.push(e))
  await page.route('**/*',route)
  await page.goto(url+'?test=secret#old/meet/secret')
  await page.evaluate(()=>{document.querySelector('iframe').src='./scene'})
  await page.frameLocator('iframe').locator('#pkDuty').waitFor()
  const frame=page.frames()[1]
  await frame.waitForFunction(()=>window.done)
  return {page,frame}
 }
 const ctx=await browser.newContext({serviceWorkers:'block'})
 await ctx.addCookies([{name:'session',value:'secret',sameSite:'None',secure:true,url:desk}])
 const {page,frame}=await pageFor(ctx)
 await delay(90)
 assert.equal(writes.length,0)
 await frame.evaluate(()=>{failed();failed()})
 await until(()=>writes.length===1,'加载失败')
 assert.equal(writes[0].op,'failed')
 await frame.evaluate(()=>enter())
 await until(()=>writes.length===2,'实际入校')
 await frame.locator('#pkDuty.connected').waitFor()
 assert.equal(await frame.locator('#pkDuty span').innerText(),'此刻有 1 位校友正在校园里散步')
 const first=writes[1]
 assert.equal(first.op,'enter')
 assert.deepEqual(Object.keys(first).sort(),['device','load','op','seq','ticket'])
 assert.match(first.ticket,/^[0-9a-f]{32}$/)
 await frame.evaluate(()=>{enter();activity()})
 const second=await pageFor(ctx)
 await second.frame.evaluate(()=>enter())
 await until(()=>reads.includes('/api/live'),'多标签页去重')
 assert.equal(writes.length,2)
 await second.page.close()
 await delay(1250)
 now+=32
 drop=true
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await until(()=>writes.length===3&&!drop,'模拟丢失回执')
 await delay(150)
 assert.deepEqual(writes[2].events,[1,1,1,1,1])
 assert.equal(writes[2].stays[0][0],12)
 assert(writes[2].stays[0][1]>=1&&writes[2].stays[0][2]===1)
 now+=30
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await until(()=>writes.length===4,'断网重传')
 assert.deepEqual(writes[3],writes[2])
 await delay(100)
 await frame.locator('#pkDuty').click()
 const q=s=>frame.locator('#campusDuty '+s)
 await q('.live.connected').waitFor()
 assert.equal(await q('[data-count=in]').innerText(),'1')
 assert.equal(await q('[data-count=photo]').innerText(),'—')
 assert.equal(await q('button[data-action=zone1]').getAttribute('aria-pressed'),'true')
 for(const [i,n] of [24,7,30,12,12].entries()){
  await q('[data-action=range'+i+']').click()
  assert.equal(await q('.slot').count(),n)
 }
 await q('[data-action=zone0]').click()
 await q('.zone[data-area="30"]').evaluate(node=>node.click())
 await q('.slot').last().focus()
 await page.keyboard.press('ArrowLeft')
 await until(()=>q('[data-slot="10"]').getAttribute('aria-pressed').then(v=>v==='true'),'键盘选月份')
 breakRead=true
 await q('button[data-action=reload]').click()
 await q('.warning').waitFor()
 assert((await q('.warning').innerText()).includes('上一次'))
 breakRead=false
 await q('button[data-action=reload]').click()
 await q('.live.connected').waitFor()
 assert.equal(await q('[data-slot="10"]').getAttribute('aria-pressed'),'true')
 assert.equal(await q('.zone[data-area="30"]').getAttribute('aria-pressed'),'true')
 assert.match(await q('.sample').innerText(),/尚未开始记录/)
 await frame.evaluate(()=>activity())
 now+=15
 await q('button[data-action=privacy]').click()
 await until(()=>writes.length===5,'关闭统计')
 assert.deepEqual(writes[4],{op:'leave',ticket:first.ticket,seq:2,stays:[],events:[0,0,0,0,0]})
 await until(()=>q('.option span').innerText().then(v=>v==='匿名登记已关闭'),'已关闭')
 await page.evaluate(()=>{test.view(false);test.view(true)})
 await delay(160)
 assert.equal(writes.length,5)
 await q('button[data-action=privacy]').click()
 await until(()=>writes.length===6,'重新开启')
 assert.notEqual(first.ticket,writes[5].ticket)
 const storage=await page.evaluate(()=>({...localStorage}))
 assert.equal(storage['dy-anonymous-visits-1'],'yes')
 assert(Object.keys(storage).every(k=>['dy-anonymous-visits-1','dayu.walkbook.1'].includes(k)))
 await page.keyboard.press('Escape')
 await frame.locator('#campusDuty').waitFor({state:'hidden'})
 now+=18
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await until(()=>writes.length===7,'页面进入后台')
 assert.equal(writes.at(-1).op,'leave')
 await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
 await until(()=>writes.length===8,'页面回到前台')
 await page.evaluate(()=>test.view(false))
 await until(()=>writes.length===9,'切到影像对照')
 await delay(120)
 await ctx.close()
 // 两个可见窗口等候，先排队的窗口退到后台。另一个应在主窗口关闭后直接接班。
 const trio=await browser.newContext({serviceWorkers:'block'})
 const base=writes.length,readerCount=reads.length
 const owner=await pageFor(trio)
 await owner.frame.evaluate(()=>enter())
 await owner.frame.locator('#pkDuty.connected').waitFor()
 const away=await pageFor(trio)
 await away.frame.evaluate(()=>enter())
 await until(()=>reads.length===readerCount+1,'首个候补窗口')
 const next=await pageFor(trio)
 await next.frame.evaluate(()=>enter())
 await until(()=>reads.length===readerCount+2,'另一个候补窗口')
 assert.equal(writes.length,base+1)
 await away.page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 now+=30
 await owner.page.evaluate(()=>test.view(false))
 await until(()=>writes.length>=base+3,'主窗口退出自动接班')
 assert.deepEqual(writes.slice(base).map(e=>e.op).sort(),['enter','enter','leave'])
 const tickets=writes.slice(base).filter(e=>e.op==='enter').map(e=>e.ticket)
 assert.notEqual(tickets[0],tickets[1])
 now+=20
 await next.page.evaluate(()=>test.view(false))
 await until(()=>writes.length>=base+4,'在前台的窗口交票')
 await delay(250)
 assert.equal(writes.length,base+4)
 assert.equal(writes.at(-1).ticket,tickets[1])
 assert.equal(writes.at(-1).op,'leave')
 await trio.close()
 for(const setting of ['dnt','gpc','optout','mirror']){
  const n=writes.length
  const temp=await browser.newContext({serviceWorkers:'block'})
  await temp.addInitScript(s=>{
   if(s==='dnt')Object.defineProperty(navigator,'doNotTrack',{value:'1'})
   if(s==='gpc')Object.defineProperty(navigator,'globalPrivacyControl',{value:true})
   if(s==='optout'&&top===window)localStorage.setItem('dy-anonymous-visits-1','no')
  },setting)
  const tab=await pageFor(temp,setting==='mirror'?'https://mirror.invalid/dayu-campus/':site)
  const r=reads.length
  await tab.frame.evaluate(()=>{failed();enter();activity()})
  if(setting!=='mirror')await until(()=>reads.length>r,'仅获取在校数字')
  await delay(150)
  assert.equal(writes.length,n,setting+' 未写入')
  await temp.close()
 }
 assert(!errors.length,errors[0])
 console.log('PASS 值班室 · 沙箱消息、多窗口前台接班、全程无 Cookie 和来源页、丢包重发、隐私开关、断网、前后台与键盘读图，共 '+passes+' 次本地应答')
 }finally{await browser.close();db.sql.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
