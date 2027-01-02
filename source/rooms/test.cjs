'use strict'
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {sections,roomIndex,get}=require('./build.cjs')
const {line,parse,unique,variants,readJSON,csv}=get('replies.js')
const rows=Array.from(roomIndex.values(),c=>({id:c.id,year:'2021秋',usage:'高一（1）班',detail:'靠窗',guess:c.f%2===1}))
const pasted=parse(rows.map(line).join('\n'))
assert.equal(pasted.missing.length,0)
assert.equal(pasted.rows.length,rows.length)
assert.deepEqual(pasted.rows,unique(rows))
assert.equal(parse('J501 原五层位置\nJ504 旧分区').rows.length,2)
assert.equal(parse('H401 2008年 旧图标注\nK501 2010年 旧图位置\nH404 实验室').rows.length,3)
assert.equal(parse('A303 2021秋 三班\nB502a | 2020 届 | 某办公室\nA303 3班').rows.length,3)
assert.equal(parse('A303，2021 年秋，高二（1）班').rows[0].year,'2021 年秋')
assert.equal(variants([rows[0],{...rows[0],usage:'楼梯'}]).size,1)
assert(csv([{...rows[0],usage:'=60+90'}]).includes("'=60+90"))
const base=process.env.CAMPUS_ROOMS||pathToFileURL(path.resolve('../../outputs/大余中学·房间回忆标注.html')).href
async function test(){
 fs.mkdirSync('../test-images',{recursive:true})
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
 const errors=[]
 for(let width of [390,320,1366]){
  const page=await browser.newPage({viewport:{width,height:width===1366?868:844},isMobile:width<600,hasTouch:width<600,offline:base.startsWith('file:')})
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'#C')
  const $=s=>page.locator(s)
  await $('.frontCell[data-id=C101]').waitFor()
  await page.screenshot({path:'../test-images/rooms-'+width+'.png'})
  const bad=await page.evaluate(()=>{
   let all=[]
   for(let site of ['old','new']){
    document.querySelector('button[data-site='+site+']').click()
    let select=document.querySelector('#which')
    for(let v of [...select.options].map(a=>a.value)){
     select.value=v;select.dispatchEvent(new Event('change'))
     const ns=[...document.querySelectorAll('#paper .frontCell')]
     const big=ns.filter(n=>{const t=n.querySelector('text').getBBox(),p=n.querySelector('.plaque').getBBox();return t.x<p.x-.1||t.x+t.width>p.x+p.width+.1})
     if(!ns.length)all.push([v,'空'])
     if(big.length||document.body.scrollWidth>innerWidth)all.push([v,...big.map(n=>n.innerText)])
    }
   }
   return all
  })
  console.log('width',width,'layout',bad.length?JSON.stringify(bad):'ok')
  if(bad.length)errors.push('overflow '+width)
  // 两份网页都能切校区。点页首校名应回到当前校区的第一栋楼。
  for (const [site,start] of [['old','A'],['new','XA']]){
   await $('button[data-site='+site+']').click()
   await $('#which').selectOption({index:1})
   assert.notEqual(await $('#which').inputValue(),start)
   assert.equal(await $('header .mark').getAttribute('href'),'#'+start)
   await $('header .mark').click()
   await page.waitForFunction(v=>document.getElementById('which').value===v,start)
   assert.equal(await $('#sites [aria-pressed=true]').getAttribute('data-site'),site)
  }
  if(width===320){await page.close();continue}
  await $('button[data-site=old]').click()
  await $('.positionMap a[href="#F"]').click();assert.equal(await $('#which').inputValue(),'F')
  await $('#styleToggle').click();await $('.unit[data-id=F101]').waitFor()
  await $('#styleToggle').click();await $('.frontCell[data-id=F101]').waitFor()
  await $('#hideNo').click();assert(await $('.numberPlate').first().isHidden());await $('#hideNo').click()
  await $('#lookup').fill('a303');await $('#lookup').press('Enter')
  await $('#editor [name=year]').fill('2021 秋')
  await $('#editor [name=usage]').fill('高二（1）班')
  await $('#editor .accent').click()
  assert((await $('.frontCell[data-id=A303]').textContent()).includes('高二'))
  await $('#saveView').click()
  await $('#preview').waitFor()
  await $('#preview').evaluate(im=>im.decode())
  await $('#picture .close').click()
  await $('.frontCell[data-id=A303]').click()
  await $('#editor [name=usage]').fill('另一种记忆')
  await $('#editor .accent').click()
  await $('#extra').click()
  await $('#editor [name=detail]').fill('西梯边还有一间')
  await $('#editor .accent').click()
  await page.reload()
  await $('#review').click()
  let reply=await $('#out').inputValue()
  assert(reply.includes('A303')&&reply.includes('西梯边还有一间'))
  assert.equal(parse(reply).rows.length,3)
  await $('#reply .close').click()
  const downloaded=page.waitForEvent('download');await $('#json').click();const file=await downloaded
  assert.equal(readJSON(fs.readFileSync(await file.path(),'utf8')).length,3)
  await $('#responses').click()
  await $('#paste').fill(reply+'\n其他信息')
  await $('#parse').click()
  assert.equal(await $('#merged .diff').count(),2)
  assert.equal(await $('#paste').inputValue(),'其他信息')
  await $('#batch').setInputFiles(await file.path())
  await $('#showBatch').click()
  assert(await $('#backMine').isVisible())
  await $('#backMine').click()
  await $('button[data-site=new]').click()
  await $('.frontCell[data-id=XA303]').click()
  await $('#editor [name=usage]').fill('高一（13）班')
  await $('#editor .accent').click()
  await $('#saveView').click()
  const pic=page.waitForEvent('download')
  await $('#savePic').click()
  if(width<600)await require('../check-media.cjs')(page)
  await (await pic).saveAs('../test-images/新校标注-'+width+'.png')
  await $('#picture .close').click()
  await $('#mine .record').first().click();await $('#remove').click();await $('#remove').click()
  assert.equal(await $('#mine .record').count(),3)
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('ROOMS OK',sections.length,rows.length)
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})