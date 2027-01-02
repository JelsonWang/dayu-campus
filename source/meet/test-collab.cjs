'use strict'
const assert=require('node:assert/strict'),fs=require('fs')

module.exports=async function({open,wait,visible,put,verify,press,code,shot,err,socks}){
 const chalk=process.argv.includes('--chalk')
 const room=chalk?'old/guang/1/2':'old/east'
 const sheet=p=>p.locator('#boardDesk[open]')
 const ink=(p,k)=>sheet(p).locator('[data-action="'+k+'"]').click()
 async function draw(p,text,x=.1,y=.27){
  const board=sheet(p)
  await board.locator('[data-tool=type]').click()
  await board.locator('textarea').fill(text)
  const r=await board.locator('.writingWork').boundingBox()
  await p.mouse.click(r.x+r.width*x,r.y+r.height*y)
  await p.waitForFunction(()=>!document.querySelector('#boardDesk textarea').value)
 }
 async function mark(p){
  return await sheet(p).locator('.writingWork').evaluate(c=>{
   const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let k=5
   for(let n=3;n<rgba.length;n+=4)k=(Math.imul(k,31)+rgba[n])|0
   return k
  })
 }
 async function equal(a,b){
  for(let i=0;i<18;i++){await wait(230);if(await mark(a)===await mark(b))return}
  throw Error('板书像素不一致')
 }
 async function enter(p){
  if(!await p.locator('#meetRoom[open]').count())await p.keyboard.press('u')
  await p.waitForSelector('#meetRoom[open]')
 }
 async function join(a,b,name,count){
  await enter(b)
  await b.fill('#meetName',name)
  await press(b,'Scan')
  await put(b,await code(a));await visible(b,'Invite')
  await press(b,'Accept')
  await put(a,await code(b))
  for(const p of [a,b])await p.waitForFunction(n=>document.querySelectorAll('#meetRoster strong').length===n,count)
  await wait(550)
 }
 const a=await open('desk-a',1140,790,room)
 let original,local
 if(chalk){
  await a.click('#inkTap');original=await mark(a)
  await draw(a,'留在本机',.02)
  await a.waitForFunction(()=>document.querySelector('#boardDesk [role=status]').textContent.includes('已存到本机'))
  local=await mark(a)
  assert.notEqual(local,original)
  await ink(a,'leave')
 }
 await enter(a);await a.fill('#meetName','青梅')
 await shot(a,'mainmenu');await press(a,'Local');await code(a)
 const b=await open('desk-b',390,844,'old/east')
 await join(a,b,'小橙子',2)
 if(chalk){
  await press(a,'Walk');await a.click('#inkTap');await sheet(a).waitFor()
  assert.equal(await mark(a),original)
  await enter(b)
  const together=async p=>p.locator('#meetRoster button').filter({hasText:'一起写'}).first().click()
  await together(b);await sheet(b).waitFor()
  assert.equal(await mark(b),original)
  await Promise.all([draw(a,'这一行我来写。',.31,.28),draw(b,'下课在东门见！',.57,.68)])
  await equal(a,b)
  const both=await mark(a)
  await ink(a,'undo');await equal(a,b)
  assert.notEqual(await mark(a),both);assert.notEqual(await mark(b),original)
  await ink(a,'redo');await equal(a,b);assert.equal(await mark(a),both)
  await shot(a,'classroom');await shot(b,'classphone')
  await ink(a,'bring')
  await a.waitForSelector('#inkShelf[open] [data-files=merge]:enabled')
  await shot(a,'bring')
  await a.click('[data-files=back]')
  await equal(a,b);assert.equal(await mark(b),both)
  await ink(b,'leave');await enter(b);await press(b,'Quit')
  await b.waitForSelector('#inkShelf[open] [data-files=keep]')
  await shot(b,'choose')
  await b.click('[data-files=keep]')
  await b.waitForFunction(()=>document.querySelector('#inkShelf [role=status]').textContent.includes('单独保留'))
  await b.click('[data-files=back]')
  await ink(a,'leave');await enter(a);await press(a,'Quit')
  await a.waitForSelector('#inkShelf[open] [data-files=merge]:enabled')
  await shot(a,'merge')
  const exportSave=a.waitForEvent('download')
  await a.click('[data-files=json]')
  const data=fs.readFileSync(await (await exportSave).path(),'utf8')
  assert.ok(!/留在本机|青梅|小橙子/.test(data)&&data.includes('这一行我来写')&&data.includes('下课在东门见'))
  assert.equal(JSON.parse(data).boards.length,1)
  await a.click('[data-files=merge]')
  await a.waitForFunction(()=>document.querySelector('#inkShelf [role=status]').textContent.includes('合并了 1 块'))
  await a.click('[data-files=back]')
  await press(a,'Close')
  await a.reload({waitUntil:'domcontentloaded'})
  await a.click('#inkTap',{timeout:60000})
  const merged=await mark(a)
  assert.ok(![both,local,original].includes(merged))
  await ink(a,'leave')
  await enter(a);await press(a,'Albums')
  await a.waitForSelector('#inkShelf[open] [data-files=merge]:disabled')
  await a.click('[data-files=back]')
  await press(a,'Local');await code(a)
  await join(a,b,'小橙子',2)
  await press(a,'Walk');await a.click('#inkTap')
  assert.equal(await mark(a),original)
  await enter(b);await together(b)
  await ink(a,'bring')
  await a.click('#inkShelf[open] [data-files=merge]')
  await equal(a,b)
  assert.equal(await mark(b),merged)
  assert.equal(await sheet(b).locator('[data-action=undo]').isDisabled(),true)
  await wait(420)
  assert.equal(await mark(a),merged)
  await ink(a,'leave');await ink(b,'leave')
  await a.evaluate(()=>{location.hash='old/inkstone'})
  await a.waitForFunction(()=>document.querySelector('#inkTap')?.textContent.includes('蘸水'))
  await a.click('#inkTap');await sheet(a).waitFor()
  await enter(b);await together(b);await sheet(b).waitFor()
  assert.equal(await sheet(b).getAttribute('data-surface'),'old/library/stone/3')
  assert.equal(await sheet(b).locator('.writingTabs button').count(),6)
  const dry=await mark(b)
  async function wet(p,y){
   const r=await sheet(p).locator('.writingWork').boundingBox()
   await p.mouse.move(r.x+r.width*.1,r.y+r.height*y);await p.mouse.down()
   await p.mouse.move(r.x+r.width*.55,r.y+r.height*(y+.12),{steps:6});await wait(170);await p.mouse.up()
  }
  await Promise.all([wet(a,.12),wet(b,.78)])
  await equal(a,b)
  assert.notEqual(await mark(a),dry)
  await shot(a,'wet')
  await sheet(b).locator('.writingTabs button').first().click()
  assert.equal(await mark(b),dry)
  await ink(a,'leave');await ink(b,'leave');await enter(b)
  await press(b,'Quit');await b.waitForSelector('#inkShelf[open] [data-files=json]')
  const saved=b.waitForEvent('download');await b.click('[data-files=json]')
  assert.doesNotMatch(fs.readFileSync(await (await saved).path(),'utf8'),/library|water|stone/)
  console.log('PASS six west-wall stones, shared wet marks and private archive without water')
  console.log('PASS simultaneous drawing, own undo, two private notebooks, exit and merge, reload, consent to share')
 }else{
  await require('./test-pass.cjs')({open,wait,visible,put,press,code,shot,enter,join,a,b})
 }
 assert.deepEqual(socks,[]);assert.deepEqual(err,[])
}
