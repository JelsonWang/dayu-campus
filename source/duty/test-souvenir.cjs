// 两年回校手账、城市计数、34 行地区表和 PNG 输出。所有输入均为本机测试数据。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright-core')
const esbuild=require('esbuild')
const output=path.join(__dirname,'../test-images')
fs.mkdirSync(output,{recursive:true})
const origin='https://dayucampus.github.io/dayu-campus/'
const content=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 import {mountBoard} from './desk.js'
 import {makeSouvenir} from './souvenir.js'
 import {notebook} from './notebook.js'
 const journal=notebook()
 const now=Date.now()
 const day0=Date.UTC(new Date(now+28800000).getUTCFullYear(),0,1)
 const start=day0-28800000
 journal.enter(start-5000)
 journal.stay(start+4000,7000,4)
 journal.town(start-8000,3101)
 journal.town(start+1000,3607)
 journal.town(start+2000,3607)
 journal.town(start+3000,4402)
 for(const [id,ms] of [[1,69452],[24,4510],[12,21200],[11,60009]]){
  journal.stay(day0+3600000,ms,id)
 }
 journal.event(now,0)
 window.snapshot=()=>journal.snapshot(now)
 const host=document.querySelector('#shell')
 const board=mountBoard(host,{close:()=>{},preference:()=>'on',change:()=>{},site:'new',makeSouvenir,
  requestBook(action){journal.option(action);board.book(window.snapshot())}})
 window.board=board
`},bundle:true,format:'iife',charset:'utf8',write:false}).outputFiles[0].text
const html='<meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{margin:0}</style>'+
 '<img alt="大余中学校徽" src="./crest.png" hidden><em class="schoolInk" style="background-image:url(./ink.png)" hidden></em>'+
 '<div id="shell"></div><script>'+content+'</script>'
function sample(){
 const now=Math.floor(Date.now()/1000),day=Math.floor((now+28800)/86400),year=new Date(day*864e5).getUTCFullYear()
 const first=Date.UTC(year,0,1)/864e5,prior=Date.UTC(year-1,0,1)/864e5
 const periods=[[day,day],[day-6,day],[day-29,day],[first,day],[prior,first-1]].map(([from,to])=>({
  from,to,span:to-from+1,entries:1283,exits:1275,minutes:18.8,walkMinutes:23970,reach:12,
  values:{dwell4:97120,dwell6:3602,dwell11:90420,dwell22:61004,dwell25:4212,dwell12:17160,photo:639,meet:138,letter:12,festival:86,ios:645,desktop:318,android:320,quick:645,normal:393,long:245},
  regions:[[36,711,911200],[44,319,315122],[11,34,78110],[81,20,4212],[0,13,4103]],few:[45],
  longest:{minutes:93,province:36,place:11}
 }))
 return {now,day,periods,online:8,total:25896,first:prior*24,days:[[first,1283,1275]],hours:[[3,1283,1275]]}
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const pg=await browser.newPage({viewport:{width:1280,height:860},reducedMotion:'reduce'})
 const errors=[]
 pg.setDefaultTimeout(10000)
 pg.on('pageerror',e=>errors.push(e.message))
 await pg.route('**/*',route=>{
  const u=route.request().url()
  if(u===origin)return route.fulfill({body:html,contentType:'text/html'})
  if(u.endsWith('/api/board'))return route.fulfill({json:sample(),headers:{'Access-Control-Allow-Origin':'*'}})
  if(!u.startsWith(origin))return route.abort()
  const key=u.slice(origin.length)
  const name=key==='crest.png'?'art/favicon.png':key==='ink.png'?'art/school-name.png':key.startsWith('mobile/views/nb-')?'bulletin/photos/'+key.split('nb-')[1]:key==='mobile/china-gs20191826.jpg'?'duty/china-gs20191826.jpg':null
  return name?route.fulfill({path:path.join(__dirname,'..',name)}):route.abort()
 })
 await pg.goto(origin)
 const el=s=>pg.locator(s)
 const click=act=>el('[data-action="'+act+'"]').click()
 const fit=async()=>assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'内容不能横向溢出')
 const shot=async tag=>{await fit();await pg.screenshot({path:path.join(output,'duty-'+tag+'.jpg'),quality:93,fullPage:true})}
 const png=async(name,w,h)=>{
  await el('.printPreview[src]').waitFor()
  const image=await el('.printPreview').evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight,e.src]})
  assert.deepEqual(image.slice(0,2),[w,h])
  const [download]=await Promise.all([pg.waitForEvent('download'),click('download')])
  assert.match(download.suggestedFilename(),/大余中学.*\.png$/)
  await download.saveAs(path.join(output,'duty-'+name+'.png'))
  await fit()
 }
 await el('.live.connected').waitFor()
 const book=await pg.evaluate(()=>window.snapshot())
 assert.equal(book.periods[3].reach,2);assert.equal(book.periods[4].reach,1)
 assert.equal(book.periods[3].places[4],4000);assert.equal(book.periods[4].places[4],3000)
 assert(!JSON.stringify(book).includes('3607'))
 await el('.national summary').click()
 assert.equal(await el('.national img[src]').evaluate(async e=>{await e.decode();return e.naturalWidth}),1882)
 assert.equal(await el('.regionTable tbody tr').count(),34)
 for(const [where,what] of [['中国台湾','0 分钟'],['中国澳门','0 分钟'],['中国香港','20 次'],['广西壮族自治区','未满 5 次']]){
  assert((await el('.regionTable tbody tr').filter({hasText:where}).innerText()).includes(what))
 }
 await click('order2');await click('order1');await click('order0')
 await click('next');assert((await el('.chapter').innerText()).includes('93 分钟'))
 await click('next');assert((await el('.chapter').innerText()).includes('12 座城市'))
 await click('prev')
 await shot('report-desktop')
 await click('print');await png('annual',1080,2164);await click('back')
 await click('atlasPrint');await png('regions',1080,3314);await click('back')
 for(const width of [320,390,844]){
  await pg.setViewportSize({width,height:width>600?390:844})
  await shot('report-'+width)
  await click('panel1');await click('mine4')
  assert((await el('.personalStops').innerText()).includes('1 分'))
  assert.equal(await el('.months button').count(),12)
  await el('.months button').first().click()
  await shot('mine-'+width)
  if(width===390){await click('print');await png('personal',1080,2164);await click('back')}
  await click('panel2')
  await el('.printPreview[src]').waitFor()
  if(width===390){
   for(let i=0;i<6;i++){await click('view'+i);await png('card'+i,1440,1306)}
   await el('textarea').fill('明年回来的时候，记得给我留个靠窗的位置。')
   await png('writing',1440,1306)
  }
  await shot('post-'+width);await click('panel0')
 }
 await click('panel1');await click('memory');assert(!(await pg.evaluate(()=>window.snapshot())).keep)
 await click('memory');await click('clear');await click('cancelClear')
 await click('clear');await click('clearNow')
 const empty=await pg.evaluate(()=>window.snapshot())
 assert.equal(empty.keep,false);assert.equal(empty.periods[3].reach,0);assert.equal(empty.session.time,0)
 assert.deepEqual(errors,[])
 console.log('PASS 本机手账两年分界 · 城市去重 · 34 个省级行政区与外星球 · 年报和长图 · 两校六景 · 三种小屏 · 暂停与清除')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
