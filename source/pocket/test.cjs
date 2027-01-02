'use strict'
// 走正式单文件入口，使用临时浏览器和虚构校牌。联网、投稿和外部分享均关闭。
const {chromium}=require('playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const school=pathToFileURL(path.resolve(__dirname,'../../outputs/大余中学·双校区漫游3.0.html')).href
const shots=path.resolve(__dirname,'../test-images')
const fixture=require('../people/fixture.cjs')
fs.mkdirSync(shots,{recursive:true})
async function visit(browser,phone){
 const name=phone?'touch':'mouse',errors=[]
 const ctx=await browser.newContext({offline:true,hasTouch:phone,isMobile:phone,viewport:phone?{width:390,height:844}:{width:1300,height:780}})
 await fixture(ctx,{classic:false})
 // 正式签收、联机与拍照都装载后，检查真正提交给 Three 的可见场景。
 await ctx.addInitScript(()=>{
  const hook=window.__THREE_DEVTOOLS__=new EventTarget()
  hook.addEventListener('observe',({detail:scene})=>{
   if(!scene.isScene)return
   const before=scene.onBeforeRender
   scene.onBeforeRender=function(renderer,world,cam,...args){
    if(cam.isPerspectiveCamera){
     const names=[]
     let campus=false
     for(const root of this.children)if(root.visible)for(const g of root.children){
      if(!/(百年校庆|田径运动会|高三成人礼)/.test(g.name))continue
      campus=true
      if(!g.visible)continue
      let count=0
      g.traverseVisible(o=>{if(o.isMesh)count++})
      if(count)names.push(g.name)
     }
     if(campus)window.activityGroups=names
    }
    return before.call(this,renderer,world,cam,...args)
   }
  })
 })
 const p=await ctx.newPage()
 await p.emulateMedia({reducedMotion:'no-preference'})
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>errors.push(e.message))
 const $=q=>p.locator(q)
 const wait=q=>$(q).waitFor({timeout:65000})
 const tap=q=>phone?$(q).tap():$(q).click()
 const save=tag=>p.screenshot({path:path.join(shots,'pocket-'+name+'-'+tag+'.jpg'),quality:92})
 const press=k=>p.keyboard.press(k)
 const launch=async id=>{
  await tap('#pkPhone')
  await wait('#pkScreen[open]:not([data-phase])')
  if(id)await tap('#pkApps [data-run="'+id+'"]')
 }
 const back=()=>tap('.pxNav [data-run=back]')
 const closed=()=>$('#pkScreen').waitFor({state:'hidden'})
 const returned=async app=>{
  await wait('#pkScreen[open]:not([data-phase])'+(app?'[data-app="'+app+'"]':':not([data-app]) #pkApps'))
  if(app)await back()
  await wait('#pkApps')
 }
 const ride=async()=>{
  await p.evaluate(()=>{
   const loading=document.getElementById('loading'),screen=document.getElementById('pkScreen')
   window.rideCheck={loader:!loading.hidden,covered:false}
   const watcher=new MutationObserver(()=>{
    if(!loading.hidden)rideCheck.loader=true
    if(screen.dataset.riding==='loading'&&screen.open&&!document.getElementById('pxRiding').hidden)rideCheck.covered=true
    if(!screen.open)watcher.disconnect()
   })
   watcher.observe(loading,{attributes:true,attributeFilter:['hidden']})
   watcher.observe(screen,{attributes:true,attributeFilter:['open','data-riding']})
  })
  await tap('#pxStart')
 }
 const site=async (where,gate)=>{
  await closed()
  await $('#'+where+'[aria-pressed=true]').waitFor({state:'attached'})
  await wait('body.walking #pkPhone')
  await p.waitForFunction(label=>document.getElementById('miniName').textContent.includes(label),gate)
  assert.equal(await $('.pxArrival').count(),0)
  assert.deepEqual(await p.evaluate(()=>rideCheck),{loader:false,covered:true})
 }
 const pref=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dayu.control.v1')))
 try{
  await p.goto(school+'?walk=1#old/east',{waitUntil:'domcontentloaded',timeout:75000})
  await wait('body[data-pk=quick] #pkPhone')
  await wait('#pkTime')
  await tap('#pkDuty')
  await wait('#campusDuty[open] .warning')
  await press('Escape')
  await wait('#pkPhone')
  const synchronized=async value=>p.waitForFunction(tag=>document.querySelector('#pkSync').textContent===tag,value)
  await synchronized('同步')
  if(phone)assert(!await $('#pkHints').isVisible())
  else{
   for(const width of [640,874,875,990,1300]){
    await p.setViewportSize({width,height:780})
    await wait('#pkHints')
    const hints=await p.evaluate(()=>{
     const el=document.getElementById('pkHints'),box=el.getBoundingClientRect()
     const line=Array.from(el.querySelectorAll('span')).filter(s=>s.offsetWidth)
     const dock=document.getElementById('pkDock').getBoundingClientRect()
     return {inside:box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&box.top>dock.bottom,
      transparent:getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)',
      rows:new Set(line.map(s=>Math.round(s.getBoundingClientRect().y))).size,
      keys:line.map(s=>s.firstElementChild.textContent)}
    })
    assert(hints.inside&&hints.rows===1&&hints.transparent&&hints.keys.includes('?'),JSON.stringify({width,hints}))
   }
  }
  if(phone)await tap('#pkTime')
  else await press('t')
  await wait('#clockLive')
  await tap('#clockPresets [data-phase="0"]')
  await synchronized('手动')
  await tap('#clockClose')
  await wait('#pkTime')
  await tap('#pkTime')
  await tap('#clockLive')
  await synchronized('同步')
  await tap('#clockClose')
  await wait('#pkTime')
  await save('walk')
  const theme=async (pattern,photo)=>{
   await launch('festival')
   await closed()
   await p.waitForFunction(regex=>Array.isArray(window.activityGroups)&&new RegExp(regex).test(window.activityGroups.join('|')),pattern)
   const groups=await p.evaluate(()=>activityGroups)
   assert.equal(groups.length,pattern==='^$'?0:1,groups.join('；'))
   if(photo)await save(photo)
  }
  await theme('^百年校庆$','centenary')
  await theme('^$')
  if(!phone){
   await $('#view').click({position:{x:462,y:455}})
   await wait('body.mouseLocked')
   await press('o')
   await wait('#pkScreen[data-shape=fold]:not([data-phase])')
   assert(!await $('body.mouseLocked').count())
   await press('o')
   await wait('body.mouseLocked')
   await press('Escape')
  }
  // Windows 减少动画也应默认播放。检查触摸、键盘和骑行，随后再模拟用户主动关掉。
  await p.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await $('#pocketMotion').inputValue(),'on')
  // 先核对真实播放中的中间帧，再静止抽看机身边缘。
  if(!phone){
   await p.evaluate(()=>{
    window.foldAngles=[]
    document.getElementById('pkPhone').click()
    const el=document.getElementById('pkScreen'),leaf=el.querySelector('.pkLeaf')
    function observe(){
     if(el.dataset.phase!=='in')return
     foldAngles.push(new DOMMatrix(getComputedStyle(leaf).transform).m11)
     requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
   })
   await wait('#pkScreen[open]:not([data-phase])')
   const values=await p.evaluate(()=>window.foldAngles)
   assert(values.some(v=>v<-.95)&&values.some(v=>Math.abs(v)<.9)&&values.some(v=>v>.95),'折叠屏需经过合拢、半开和展开')
   const overlaps=await $('#pkApps').evaluate(grid=>Array.from(grid.querySelectorAll('[data-key]')).filter(b=>{
    const key=getComputedStyle(b,'::before'),text=b.querySelector('span').getBoundingClientRect()
    return key.display!=='none'&&b.getBoundingClientRect().top+parseFloat(key.top)+parseFloat(key.height)+2>text.top
   }).map(b=>b.textContent))
   assert.deepEqual(overlaps,[],'键位提示不遮挡应用名')
   await tap('#pkClose');await closed()
  }
  // 在同一次浏览器任务中检查开合的关键角度，不依赖机器能否在某一毫秒截图。
  const body=await p.evaluate(portrait=>{
   document.getElementById('pkPhone').click()
   const el=document.getElementById('pkScreen')
   const anims=el.getAnimations({subtree:true})
   const frame=time=>anims.forEach(a=>{a.pause();a.currentTime=time})
   const rect=q=>el.querySelector(q).getBoundingClientRect()
   frame(portrait?112:222)
   const shell=portrait?'.pcphone':'.pcright'
   const side=rect(shell+' .pcRight'),key=rect(shell+' .pcLock')
   const edge=el.querySelector(shell+' .pcRight')
   const depth=Number.parseFloat(getComputedStyle(edge).width)
   const left=rect('.pcleft .pcLeft').width
   frame(portrait?280:376)
   const half=rect('.pkLeaf'),right=rect('.pkRight')
   const clipped=Math.min(half.top,right.top,innerHeight-half.bottom,innerHeight-right.bottom)
   for(const a of anims)a.finish()
   return {depth,side:side.width,button:key.height,left,clipped}
  },phone)
  assert(body.depth>=16&&body.side>4&&body.button>5,JSON.stringify(body))
  if(!phone)assert(body.left>4&&body.clipped>=0,JSON.stringify(body))
  await wait('#pkScreen[open]:not([data-phase])')
  assert.equal(await $('.pcCase:visible').count(),0)
  assert(await $('#pkSky svg').evaluate(n=>n.getBoundingClientRect().height>32))
  assert.equal(await $('#pkScreen').getAttribute('data-shape'),phone?'phone':'fold')
  assert.equal(await $('#pkApps button:visible').count(),12)
  await save('home')
  await tap('.pkShort [data-run=views]')
  await wait('#pkViews')
  await tap('#pkBack')
  await tap('#pkShelf')
  assert.equal(await $('.pxCollection button:visible').count(),9)
  await tap('#pkScreen [data-run=duty]')
  await wait('#campusDuty[open] .warning')
  assert(!await $('#campusDuty [data-action=privacy]').isVisible())
  await tap('#campusDuty [data-action=close]')
  await wait('#pkScreen[open][data-app=shelf]')
  await tap('#pkScreen [data-run=source]');await wait('#about[open] #sources')
  await press('Escape')
  await wait('#pkScreen[open][data-app=shelf]')
  await tap('#pkScreen [data-run=notices]')
  await wait('#campusBulletin[open]')
  await tap('#campusBulletin [data-nb=duty]')
  await wait('#campusDuty[open] .warning')
  await press('Escape')
  await wait('#campusBulletin[open]')
  await tap('#campusBulletin [data-nb=close]')
  await returned('shelf')
  await tap('#pkApps [data-run=places]')
  const favorite=$('#pxFavorite')
  assert.equal(await favorite.locator('b').innerText(),'新校区')
  await wait('#pxMap[width]')
  await tap('#pxFavorite')
  assert.equal((await $('.pxEstimate b').textContent()).replace(/\s/g,''),'预计22分钟')
  await save('plan')
  await tap('#pxStart');await wait('#pxRiding .pxHelmet')
  assert(await $('#pxRideLine').textContent().then(text=>text.includes('头盔')))
  await p.waitForTimeout(260)
  assert.match(await $('#pxRemaining').textContent(),/\d+ 分钟/)
  await back()
  await wait('#pxFavorite')
  assert(!await $('#pkScreen[data-riding]').count())
  await tap('#pxFavorite');await ride();await tap('#pxSkip')
  await site('new','正大门')
  await theme('高三成人礼$','ceremony')
  await theme('田径运动会$')
  await launch('places')
  await wait('#pkScreen:not([data-phase]) #pxFavorite')
  assert.equal(await favorite.locator('b').innerText(),'老校区')
  await tap('#pxFavorite')
  assert.equal((await $('.pxEstimate b').textContent()).replace(/\s/g,''),'预计24分钟')
  await save('return')
  await ride();await wait('#pkScreen[data-riding=loading] #pxRiding');await save('ride')
  await site('old','东大门')
  await theme('^百年校庆$')
  await theme('^$')
  console.log(name,'已从新校区回到东大门，校庆与成人礼可反复切换')
  await launch('friendsBtn')
  await wait('#club[open]');await tap('#clubClose')
  await returned();await tap('#pkApps [data-run=meet]')
  await wait('#meetHome');await tap('#meetClose')
  await returned();await tap('#pkApps [data-run=floors]')
  await wait('#levels[open]');await tap('#closeLevels')
  await returned();await tap('#pkApps [data-run=gallery]')
  await wait('#photoAlbum[open]')
  await press('Escape')
  await $('#photoAlbum').waitFor({state:'hidden'})
  await returned();await tap('#pkApps [data-run=shot]');await wait('#meetLens')
  await tap('#mlExit')
  await $('#meetLens').waitFor({state:'hidden'})
  await launch('campusBoard')
  await wait('#postOffice[open] .authorNote')
  assert.equal(await $('#deskLetters .pinnedLetter').count(),0)
  assert.equal(await $('#deskLetters .specialBy b').textContent(),'王怀信')
  await tap('#deskLetters .postscript')
  await wait('#deskLetters .chatLetter')
  await $('#deskLetters .chatBrand img').evaluate(img=>img.decode())
  await tap('#closeDesk')
  await wait('#pkScreen[open] [data-run=mail-write]')
  for(const [type,node] of [['write','#letterWrite'],['cards','#letterCards'],['read','#letterShelf'],['random','#letterRead']]){
   await wait('#pkScreen[open][data-app=campusBoard]')
   await tap('#pkScreen [data-run=mail-'+type+']')
   await wait('#postOffice[open] '+node)
   if(type==='write'){
    await $('#noteBodyInk').fill('临时校牌测试')
    await $('#noteBodyInk').press('o')
    await $('#noteBodyInk').press('p')
    await $('#noteBodyInk').press('Tab')
    assert(!await $('#pkScreen').isVisible())
    assert(!await $('#meetLens').isVisible())
   }
   await tap('#closeDesk')
   await $('#postOffice').waitFor({state:'hidden'})
  }
  console.log(name,'已测试四个信箱入口')
  await returned('campusBoard')
  await tap('#pkApps [data-run=places]')
  await tap('#pkScreen .pxFind [data-run=floors]')
  await wait('#levels[open]')
  await tap('#closeLevels')
  await wait('#pkScreen[open][data-app=places]')
  await tap('#pxPlan');await wait('#atlas[open] #query')
  await $('#query').fill('丽泽')
  await $('#query').press('o')
  assert(!await $('#pkScreen').isVisible())
  await press('Escape')
  await $('#atlas').waitFor({state:'hidden'})
  await returned('places')
  await tap('#pkApps [data-run=help]')
  await tap('#pkScreen .pxPersonal [data-run=time]')
  await wait('#clockClose');await tap('#clockClose')
  await wait('#pkScreen[open][data-app=help]')
  await tap('#pkScreen .pxPersonal [data-run=manual]')
  await wait('#about[open]')
  await tap('#chooseWeather')
  await wait('#clockClose');await tap('#clockClose')
  await wait('#about[open]')
  await tap('#closeHelp')
  await wait('#pkScreen[open][data-app=help]')
  await tap('#pkScreen .pxPersonal [data-run=page-version]')
  await wait('#campusBulletin[open]')
  await press('Escape')
  await wait('#pkScreen[open][data-app=help]')
  await save('settings')
  const control=k=>$('#pkScreen [data-link='+k+']')
  await tap('#pkScreen .pxPersonal [data-run=edit]')
  await wait('#issue[open][data-page="1"]')
  await tap('#idCancel')
  await wait('#pkScreen[data-app=help]:not([data-phase])')
  await control('speedLook').fill('85')
  await tap('#pkScreen [data-run=resetLook]')
  assert.equal(await control('speedLook').inputValue(),'100')
  await control('speedLook').fill('130')
  assert.equal(await $('#speedLook').inputValue(),'130')
  await control('pocketMotion').selectOption('off')
  await control('pocketScheme').selectOption('full')
  await tap('#pkScreen .pxClose:visible')
  await closed()
  assert.equal(await $('#pkDock button:visible').count(),1)
  assert(await $('#pkPhone').isVisible())
  assert(!await $('#pkMode').isVisible())
  assert(!await $('#pkInfo').isVisible())
  assert.equal((await pref()).pocket,'full')
  assert.equal((await pref()).pocketMotion,false)
  await p.reload({waitUntil:'domcontentloaded',timeout:75000})
  await wait('body[data-pk=full] #pkPhone')
  await tap('#pkPhone')
  assert(!await $('#pkScreen[data-phase]').count())
  await tap('#pkApps [data-run=help]')
  assert.equal(await control('speedLook').inputValue(),'130')
  await control('pocketScheme').selectOption('quick')
  await control('pocketMotion').selectOption('auto')
  assert.equal((await pref()).pocketMotion,'auto')
  await back()
  await p.reload({waitUntil:'domcontentloaded',timeout:75000})
  await wait('body[data-pk-motion=auto] #pkPhone')
  await tap('#pkPhone')
  await tap('#pkClose');await closed()
  await tap('#pkPhone')
  assert(!await $('#pkScreen[data-phase]').count())
  // 开了系统减少动画时，用户仍可只给校园手机开动画，重开后保留。
  await p.evaluate(()=>{
   window.opening=[]
   document.addEventListener('animationstart',e=>{
    if(e.target.closest('#pkScreen')&&/In$/.test(e.animationName))opening.push(e.animationName)
   },true)
  })
  if(phone){
   await tap('#pkApps [data-run=help]')
   await control('pocketMotion').selectOption('on')
   await back()
   await tap('#pkClose');await closed();await launch()
  }else{
   await wait('#pkMotionOffer')
   await save('motion-offer')
   await tap('#pkMotionOffer')
   await wait('#pkScreen[open]:not([data-phase])')
  }
  await p.waitForFunction(m=>m?opening.includes('pkPhoneIn'):opening.includes('pkTakeIn')&&opening.includes('pkFoldIn'),phone)
  assert.equal((await pref()).pocketMotion,true)
  await tap('#pkClose');await closed()
  await p.reload({waitUntil:'domcontentloaded',timeout:75000})
  await wait('body[data-pk-motion=on] #pkPhone')
  await launch()
  assert(!await $('#pkMotionOffer').isVisible())
  await tap('.pkShort [data-run=across]');await ride()
  await site('new','正大门')
  await launch('help')
  await control('pocketMotion').selectOption('off')
  await back()
  await tap('.pkShort [data-run=across]');await ride()
  await site('old','东大门')
  assert.deepEqual(errors,[])
  console.log('OK',name,'校门往返、取消、跳过、预计用时、教学楼、图库、相机、信箱、输入、布局记忆、减少动画')
 }catch(e){
  await save('failure').catch(()=>{})
  console.log(name,errors,await p.evaluate(()=>[document.body.className,document.body.dataset.pk,...Array.from(document.querySelectorAll('dialog[open]'),d=>d.id)]).catch(()=>[]))
  throw e
 }finally{await ctx.close()}
}
async function main(){
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  if(!process.argv.includes('--touch'))await visit(b,false)
  if(!process.argv.includes('--desk'))await visit(b,true)
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
