'use strict'
// 同一浏览器离线保留上版，然后从分段入口进入下版。仅在本地验证相册跨版本复用。
const {chromium}=require('playwright-core')
const {launcher,createPackage,outputNames}=require('./stage.cjs')
const {split}=require('./online.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {privateKey,publicKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const config={owner:'TestSchool',repo:'walk-test',branch:'main',key:publicKey.export({type:'spki',format:'der'}).toString('base64')}
const site='https://testschool.github.io/walk-test/'
const folder=path.resolve(__dirname,'../tmp/reuse')
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
const data=fs.readFileSync(path.resolve(__dirname,'../../outputs',outputNames.scene))
const album=data.subarray(data.indexOf('<script type="application/json" id="campus-pictures">'))
const page=Buffer.from('<!doctype html><html><body>校园</body></html>')
function make(revision,align,changed=false){
 let header='<!doctype html><html><head><meta charset="utf-8"></head><body><p id="v">scene'+revision+'</p>'
 while(Buffer.byteLength(header)%3!==align)header+=' '
 const tail=Buffer.from(album)
 // 保持文件大小相同但内容有变化，不能只根据长度判定相册可用。
 if(changed){
  const at=tail.indexOf('"w:')
  assert(at>0,'相册里需要一张打包的 WebP 图片')
  const byte=at+5 // 跳过编码头，改动第一对字符的低位
  tail[byte]=tail[byte]===65?66:65
 }
 const files={scene:Buffer.concat([Buffer.from(header),tail]),role:page,atlas:page,guide:page}
 return createPackage({config,privateKey,files,revision,version:'3.0.'+revision,notes:'校园'})
}
async function run(browser,align,changed){
 const old=make(1,(align+1)%3),pack=make(2,align,changed),portable=launcher(pack)
 const web=split(portable,folder,'dy-campus-test-'+digest(portable),pack)
 const later=new Map(web.parts.filter(p=>p.at>=web.preview.end&&p.at<web.preview.tail).map(p=>[p.name,p.bytes]))
 assert(later.size>2)
 const p=await browser.newPage({serviceWorkers:'block'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let count=0,bytes=0
 // 同时覆盖未实现原生 toBase64 的浏览器。
 if(changed)await p.addInitScript(()=>Object.defineProperty(Uint8Array.prototype,'toBase64',{value:undefined}))
 let body=launcher(old)
 await p.addInitScript(()=>top===window&&localStorage.setItem('dayu.materials.v1','near'))
 await p.route('**/*',async r=>{
  const url=r.request().url()
  if(!url.startsWith(site))return r.abort()
  const file=new URL(url).pathname.split('/').pop()
  if(!file)return r.fulfill({contentType:'text/html',body})
  if(!web.parts.some(p=>p.name===file))return r.abort()
  if(later.has(file)){count++;bytes+=later.get(file)}
  return r.fulfill({path:path.join(folder,'mobile',file)})
 })
 await p.goto(site)
 const selector=p.frameLocator('#frame-scene').locator('#v')
 assert.equal(await selector.innerText(),'scene1')
 body=launcher(pack,web)
 await p.reload()
 assert.equal(await selector.innerText(),'scene2')
 await p.click('#versions')
 assert.equal(count,0)
 const [save]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
 const output=fs.readFileSync(await save.path())
 assert.equal(digest(output),digest(portable))
 assert.equal(count,changed?later.size:0)
 assert.equal(await p.evaluate(()=>performance.getEntriesByName('campus-album-reused').length),changed?0:1)
 assert.deepEqual(errors,[])
 await p.context().close()
 console.log('PASS 边界',align,changed?'同尺寸不同内容':'复用本机相册','下载',count,'段',bytes,'字节，完整包逐字节相同')
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{for(const align of [0,1,2])await run(b,align,false);await run(b,0,true)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
