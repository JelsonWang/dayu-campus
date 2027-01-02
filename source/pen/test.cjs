// 两校全部模型的键、笔迹边界和真实浏览器中换版本、跨教室、双标签与本机备份。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const file=pathToFileURL(path.resolve(__dirname,'../../outputs/大余中学·双校区漫游3.0.html')).href
const {outputFiles}=require('esbuild').buildSync({bundle:true,platform:'node',format:'cjs',write:false,stdin:{
 resolveDir:__dirname,contents:`
 import {campuses} from '../data.js';import {use} from '../world.js'
 import {groundBase} from '../landscape.js';import {oldSite} from '../old.js';import {newSite} from '../new.js'
 import {validPage,waterKey} from './store.js';import {wet} from './paint.js'
 import {studioScene} from './scene.js'
 import {PerspectiveCamera} from 'three'
 import assert from 'node:assert/strict'
 const keys=new Set()
 for(const site of ['old','new']){
  const w=use(campuses[site]);groundBase(campuses[site]);(site==='old'?oldSite:newSite)()
  const boards=w.writing.filter(b=>!b.water)
  assert.equal(w.writing.length-boards.length,site==='old'?14:0)
  for(const n of ['0','01','15','101'])assert(!validPage({key:'old/library/stone/'+n,ops:[]}))
  if(site==='old'){
   assert.equal(boards.length,83)
   // 到每块石板正前方，比较快捷键与对准板心点按的结果，特别检查转角相邻的板。
   const cam=new PerspectiveCamera(62,1,.1,12),scene=studioScene(w,{cam})
   globalThis.innerWidth=globalThis.innerHeight=600
   for(const {p,key,a,number} of w.writing.filter(s=>s.water)){
    const x=p[0]+1.36*Math.sin(a),z=p[2]+1.36*Math.cos(a),foot={x,z,y:1.685,yaw:a}
    cam.position.set(x,foot.y,z);cam.lookAt(...p);cam.updateMatrixWorld()
    const board=scene.pick(foot)
    assert.equal(board?.key,key)
    assert.equal(board.slab.section,number<=6?'西墙':number===7?'西北角':number<=12?'北窗下':'西梯旁')
    assert.equal(board.slab.span.toFixed(2),number<=6?'1.90':number===7?'1.99':number<=12?'1.90':'1.48')
    assert.equal(scene.pick(foot,[300,300])?.key,key)
    const tabs=scene.siblings(board)
    assert.deepEqual(tabs.map(t=>t.number),number<=6?[1,2,3,4,5,6]:number<=12?[7,8,9,10,11,12]:[13,14])
   }
   console.log('PASS 水写台 14 块石板的快捷键、点按与分段切换')
   // 萤竹楼的推拉板打开后，旧笔迹仍跨两侧绿板和中央屏使用同一个坐标系。
   const screen=boards.find(b=>b.key==='old/ying/403/front')
   assert(screen&&screen.side===0&&screen.width===5.545&&screen.height===1.591)
   assert.equal(screen.prints.length,2)
   for(const {s,x} of screen.prints)assert((Math.abs(x*screen.width+s.w/2-screen.width/2)+s.w/2)<1.065)
  }
  else{
   const rooms=w.buildings.flatMap(b=>b.levels.flatMap(l=>l.rooms.filter(r=>r.open&&r.kind==='C').map(r=>({b,l,r}))))
   assert.equal(rooms.length,6*5*3)
   const byKey=new Map(boards.map(board=>[board.key,board]))
   assert.equal(boards.length,rooms.length*2)
   for(const {b,l,r} of rooms)for(const [part,side] of [['left',1],['right',-1]]){
    const key=[site,b.id,r.unit,part].join('/'),board=byKey.get(key)
    assert(board,key)
    assert.equal(Math.sign(board.side),side,key)
    const [x,y,z]=board.p
    assert(x>r.l&&x<r.r&&y>l.y&&y<l.y+b.H&&z>b.N&&z<b.front,key)
   }
  }
  for(const b of w.writing){
   assert(!keys.has(b.key));keys.add(b.key)
   assert.equal(waterKey(b.key),!!b.water)
   assert(validPage({key:b.key,ops:[]}),b.key)
   assert(!validPage({key:b.key,ops:[['draw',18,[-1,22]]]}))
   assert(!validPage({key:b.key,ops:[['type',18,[111,122],'x'.repeat(200)]]}))
  }
  console.log(site,boards.length,'面教室黑板，其中',boards.filter(b=>b.prints.length).length,'面带原板书')
 }
 assert.deepEqual([0,149999,150000,210000,270000,330000,390000].map(wet),[0,0,1,2,3,4,5])
`}})
new Function('require',outputFiles[0].text)(require)
fs.mkdirSync('test-images',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.env.DAYU_CHROME||'chrome'})
 const errors=[],requests=[]
 async function setup(options={}){
  const ctx=await browser.newContext({viewport:{width:1250,height:780},...options})
  await require('../people/fixture.cjs')(ctx)
  await ctx.route(/^https?:/,r=>{
   if(r.request().method()!=='GET')requests.push(r.request().method())
   return r.abort()
  })
  await ctx.addInitScript(()=>{
   const time=Date.now.bind(Date);window.extra=0;Date.now=()=>time()+window.extra
   const native=window.fetch
   window.fetch=(...args)=>{if(args[1]?.body)window.triedSending=true;return native(...args)}
  })
  ctx.on('page',p=>{p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))})
  return ctx
 }
 async function visit(p,spot,t,click=true){
  await p.goto(file+'?walk=1&t='+t+'#'+spot,{waitUntil:'domcontentloaded'})
  const tap=p.locator('#inkTap')
  await tap.waitFor({timeout:45000})
  if(click)await tap.click()
  else {
   assert.equal(await tap.locator('kbd').textContent(),spot==='old/inkstone'?'E':'Shift + E')
   await p.keyboard.press(spot==='old/inkstone'?'e':'Shift+e')
  }
  await p.waitForSelector('#boardDesk[open]')
  await p.evaluate(()=>document.fonts.ready)
  return p.getAttribute('#boardDesk','data-surface')
 }
 function controls(p){
  const desk=p.locator('#boardDesk')
  const doIt=k=>desk.locator('[data-action="'+k+'"]').click()
  const tool=k=>desk.locator('[data-tool="'+k+'"]').click()
  const size=i=>desk.locator('[data-size="'+i+'"]').click()
  const board=desk.locator('.writingWork')
  const tab=i=>desk.locator('.writingTabs button').nth(i).click()
  const status=()=>desk.locator('[role="status"]').textContent()
  const stored=()=>p.waitForFunction(()=>document.querySelector('#boardDesk [role=status]')?.textContent.startsWith('已存到本机'))
  const signature=()=>board.evaluate(c=>{
   let hash=7,ink=0;const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   for(let i=3;i<a.length;i+=4)if(a[i]){hash=(Math.imul(hash,31)+i+a[i])|0;ink+=a[i]}
   return [hash,ink]
  })
  const line=async(x0=.08,y0=.25,x1=.7,y1=.67)=>{
   const r=await board.boundingBox()
   await p.mouse.move(r.x+r.width*x0,r.y+r.height*y0)
   await p.mouse.down()
   await p.mouse.move(r.x+r.width*x1,r.y+r.height*y1,{steps:7})
   await p.mouse.up()
  }
  const close=async()=>{await doIt('leave');await desk.waitFor({state:'hidden'})}
  const add=async t=>{await tool('type');await desk.locator('textarea').fill(t);await doIt('center');await stored()}
  const snap=async k=>{await p.waitForTimeout(420);await p.screenshot({path:'test-images/ink-'+k+'.jpg',quality:92})}
  const restore=async obj=>{
   await desk.locator('input[type=file]').setInputFiles({name:'board.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
   await p.waitForFunction(()=>!document.querySelector('#boardDesk[aria-busy=true]'))
   return status()
  }
  return {desk,board,doIt,tool,tab,size,line,signature,stored,close,add,snap,status,restore}
 }
 try{
  const ctx=await setup(),p=await ctx.newPage()
  const room='old/guang/1/2',key='old/guang/102/front',second='new/westclass/1/1'
  const {doIt,tool,size,line,stored,signature,desk,tab,close,add,snap,status,restore}=controls(p)
  assert.equal(await visit(p,room,1,false),key)
  const first=await signature()
  assert(first[1]>100000)
  await tool('rub');await size(2);await line(.01,.18,.215,.18);await stored()
  const partly=await signature()
  assert(partly[1]<first[1]&&partly[1]>first[1]*.65)
  await doIt('undo');assert.deepEqual(await signature(),first)
  await doIt('redo');assert.deepEqual(await signature(),partly)
  await doIt('clean');assert.deepEqual(await signature(),partly)
  await doIt('clean');assert.equal((await signature())[1],0)
  await doIt('restore');await doIt('restore')
  assert.deepEqual(await signature(),first);await doIt('undo')
  assert.equal((await signature())[1],0);await doIt('undo')
  await tool('draw');await size(1);await line(.1,.9,.8,.9)
  assert((await signature())[1]>partly[1])
  await add('回家')
  const marked=await signature()
  await snap('room-edit')
  const picture=p.waitForEvent('download')
  await doIt('picture')
  assert(fs.statSync(await (await picture).path()).size>2000)
  await close();await snap('room-scene')
  assert.equal(await visit(p,room,'update'),key)
  assert.deepEqual(await signature(),marked)
  await desk.locator('summary').click()
  const fileOut=p.waitForEvent('download')
  await doIt('export')
  const saved=JSON.parse(fs.readFileSync(await (await fileOut).path(),'utf8'))
  assert.equal(saved.schema,'dayu.blackboards.1')
  assert.equal(saved.boards.length,1)
  assert.equal(saved.boards[0].key,key)
  assert.deepEqual(saved.boards[0].ops.map(o=>o[0]),['rub','draw','type'])
  assert.equal(saved.boards[0].ops[2][3],'回家')
  assert.match(await restore(saved),/保留原有 1 块/)
  assert.match(await restore({schema:saved.schema,boards:[{key:'old/library/stone/1',ops:[]}]}),/未能读取/)
  // 4.1.1 每层六间教室。即使现在走不到后面三间，恢复与再次备份也要保留其原编号及笔迹。
  const legacy=[]
  for(const id of ['westclass','westclassN','eclass','eclassN','emei','emeiN']){
   for(let f=1;f<=5;f++)for(const n of ['04','05','06'])for(const side of ['left','right']){
    legacy.push({key:['new',id,f+n,side].join('/'),ops:[['draw',12,[23,41,53+legacy.length,42]]]})
   }
  }
  assert.match(await restore({schema:saved.schema,boards:legacy}),/恢复 180 块，保留原有 0 块/)
  assert.deepEqual(await signature(),marked)
  await close()
  console.log('PASS 原板书可局部擦除，整板擦除需确认，可还原、撤销和重做。换版本后像素一致，备份防覆盖')
  const other=await ctx.newPage(),alt=controls(other)
  assert.equal(await visit(other,room,'two'),key)
  assert.equal(await visit(p,room,'another'),key)
  await desk.locator('summary').click()
  const again=p.waitForEvent('download')
  await doIt('export')
  const archive=JSON.parse(fs.readFileSync(await (await again).path(),'utf8'))
  assert.equal(archive.schema,saved.schema)
  assert.equal(archive.boards.length,legacy.length+1)
  const keyed=rows=>new Map(rows.map(b=>[b.key,b.ops]))
  assert.deepEqual(keyed(archive.boards),keyed([...saved.boards,...legacy]))
  await desk.locator('summary').click()
  console.log('PASS 旧版 180 面板书可恢复并在重开后完整备份，当前黑板不变')
  await add('第一张网页')
  const main=await signature()
  await alt.tool('draw');await alt.line()
  await other.waitForFunction(()=>document.querySelector('#boardDesk [role=status]')?.textContent.includes('另一页已改过'))
  await other.close()
  assert.equal(await visit(p,room,'three'),key);assert.deepEqual(await signature(),main)
  await close()
  assert.equal(await visit(p,second,4),'new/westclass/101/left')
  const left=await signature()
  assert(left[1]>0)
  await tab(1);assert.equal(await desk.getAttribute('data-surface'),'new/westclass/101/right')
  await doIt('clean');await doIt('clean')
  await add('另一块黑板')
  const right=await signature()
  await tab(0);assert.deepEqual(await signature(),left);await close()
  await snap('two-boards')
  await visit(p,second,'updated');await tab(1);assert.deepEqual(await signature(),right)
  await close()
  console.log('PASS 两个标签编辑同一块板时保留先写的记录，两块板互不影响')
  const stone='old/inkstone'
  assert.equal(await visit(p,stone,5,false),'old/library/stone/3')
  assert.equal(await desk.locator('.writingTabs button').count(),6)
  await size(2);await line(.15,.14,.15,.78)
  const initial=(await signature())[1];assert(initial>1000)
  await tab(0);assert.equal((await signature())[1],0)
  await tab(2);assert.equal((await signature())[1],initial)
  await close();await snap('stone-scene')
  await visit(p,stone,'event')
  assert.equal((await signature())[1],initial)
  const levels=[initial]
  for(const t of [155,215,275,335,395]){
   await p.evaluate(v=>window.extra=v*1000,t)
   await p.waitForTimeout(1310)
   const now=(await signature())[1]
   assert(now<levels.at(-1),[t,...levels,now].join(' '))
   levels.push(now)
  }
  assert.equal(levels.at(-1),0)
  await p.evaluate(()=>window.extra=0)
  await line();await p.evaluate(()=>window.extra=185000)
  await line(.4,.32,.52,.82)
  await snap('stone-deep');await p.evaluate(()=>window.extra=410000)
  await p.waitForTimeout(1310)
  assert((await signature())[1]>0)
  await p.evaluate(()=>window.extra=595000)
  await p.waitForTimeout(1310)
  assert.equal((await signature())[1],0)
  await close()
  assert(!await p.evaluate(()=>window.triedSending))
  console.log('PASS 西墙石板相互独立，每笔按落笔时间变浅并消失',levels)
  await ctx.close()
  const phone=await setup({viewport:{width:360,height:740},hasTouch:true,isMobile:true}),m=await phone.newPage(),a=controls(m)
  await visit(m,room,6)
  assert.deepEqual(await a.signature(),first)
  await a.desk.locator('summary').tap()
  assert.match(await a.restore(saved),/恢复 1 块/)
  assert.deepEqual(await a.signature(),marked)
  await a.desk.locator('summary').tap()
  const box=await a.board.boundingBox()
  await m.touchscreen.tap(box.x+box.width*.2,box.y+box.height*.5)
  await a.stored()
  assert.notDeepEqual(await a.signature(),marked)
  await a.doIt('zoom');await a.snap('zoom-phone')
  assert(await a.desk.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await a.close()
  assert.equal(await visit(m,stone,7),'old/library/stone/3')
  assert.match(await a.desk.locator('.writingTop small').textContent(),/西墙.*1\.90 × 0\.76 米/)
  assert(await a.desk.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  const stoneBox=await a.board.boundingBox()
  await m.touchscreen.tap(stoneBox.x+stoneBox.width*.47,stoneBox.y+stoneBox.height*.5)
  const touched=await a.signature()
  assert(touched[1]>0)
  await a.tab(5)
  assert.equal((await a.signature())[1],0)
  await a.tab(2)
  assert.deepEqual(await a.signature(),touched)
  await a.snap('water-phone')
  await a.close()
  await phone.close()
  const classroom=await setup(),yp=await classroom.newPage(),yc=controls(yp)
  const target='old/ying/4/3',surface='old/ying/403/front'
  assert.equal(await visit(yp,target,'screen'),surface)
  const before=await yc.signature()
  await yc.tool('draw');await yc.line(.04,.55,.96,.55);await yc.stored()
  const after=await yc.signature()
  assert(after[1]>before[1]);await yc.close();await yc.snap('ying-screen')
  assert.equal(await visit(yp,target,'screen2'),surface)
  assert.deepEqual(await yc.signature(),after)
  await classroom.close()
  console.log('PASS 萤竹楼中央屏和两侧推拉绿板共用整面，重开保留跨屏笔迹')
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('PASS 新设备导入和触屏粉笔，全程无网络写入')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
