'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {load,keyName}=require('./key.cjs')
const {withRedirect,redirect,destination}=require('./move.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex')
const schema='dycampus.1'
const channel=c=>c.owner+'/'+c.repo+'/'+c.branch
const outputNames={
 scene:'大余中学·双校区漫游3.0.html',
 atlas:'建桂街·逐栋楼与高德对照3.0.html',
 role:'大余中学·校园角色卡.html',
 guide:'光华楼与双校区影像对照3.0.html'
}
const autoName='大余中学·自动更新版.html'
function serialize(x){return JSON.stringify(x).replace(/</g,'\\u003c')}
function createPackage({config,privateKey,version,revision,notes,files,date}){
 const manifest={schema,origin:channel(config),revision,version,date:date||new Date().toISOString(),notes,files:{}}
 const names=Object.keys(outputNames)
 for(const name of names){
  const data=files[name]
  if(!data?.length)throw Error('缺少网页 '+name)
  manifest.files[name]={bytes:data.length,sha256:sha256(data)}
 }
 // 不含视点相册的校园也必须独立通过本版签名和内容校验。
 const preview=require('./online.cjs').previewOf(files.scene)
 if(preview)manifest.preview={bytes:preview.length,sha256:sha256(preview)}
 const payload=Buffer.from(JSON.stringify(manifest))
 const signature=crypto.sign('sha256',payload,{key:privateKey,dsaEncoding:'ieee-p1363'})
 const ticket={payload:payload.toString('base64'),signature:signature.toString('base64')}
 return {config,manifest,ticket,files}
}
function launcher(pack,web){
 const {config,ticket,files}=pack
 // 网页专用的进度和重试逻辑不写进已发的单文件下载版。
 const input=name=>({contents:read(name).replace(/\/\*<web>\*\/([\s\S]*?)\/\*<\/web>\*\//g,web?'$1':''),sourcefile:name.replace(/\.js$/,'.cjs'),resolveDir:__dirname})
 const logic=require('esbuild').buildSync({absWorkingDir:__dirname,stdin:input('launcher.js'),bundle:true,minify:true,legalComments:'none',charset:'utf8',write:false,target:'es2020'}).outputFiles[0].text
 const embedded={config,ticket}
 if(!web)for(let k of ['scene','atlas','role'])embedded[k]=files[k].toString('base64')
 const css=require('esbuild').transformSync(read('arrival.css'),{loader:'css',minify:true}).code.trim()
 const early=require('esbuild').buildSync({absWorkingDir:__dirname,stdin:input('arrival.js'),bundle:true,minify:true,
  define:{__GATE_STYLE__:JSON.stringify(css)},legalComments:'none',charset:'utf8',write:false,target:'es2020'}).outputFiles[0].text
 // 优先发送可交互的签收桌和慢网选项。内嵌的校名图及离线图标不阻塞它们。
 let html=require('../art/brand.cjs')(require('../people/preface.cjs')(read('launcher.html'),true))
 const owner=config.siteOwner||config.owner
 html=html.replaceAll('__CAMPUS_SITE__','https://'+owner.toLowerCase()+'.github.io/'+config.repo+'/')
  .replaceAll('__CAMPUS_RAW__','https://raw.githubusercontent.com/'+[owner,config.repo,config.branch].join('/')+'/docs/')
 const art=html.slice(html.indexOf('</title>')+8,html.indexOf('<style>\n:root'))
 if(!art.includes('rel="icon"')||!art.includes('em.schoolInk'))throw Error('请核对校名样式')
 // 先让签收单和等待入口可用，再放置离线画笺。在线版这里只带小画地址。
 const slides=web?.slides||require('./previews.cjs').slides()
 html=html.replace(art,'').replace('<div id="standby"',()=>art+'<div id="standby"')
 html=require('../people/keepsakes.cjs').insertDeck(html.replace('</main>','</main><!--DAYU_WAIT-->'),slides,web?'web':'portable')
 if(web)html=require('./online.cjs').screen(html,logic,web)
 return html.replace('/*GATE*/',()=>early.replace(/<\/script/gi,'<\\/script')).replace('/*LAUNCH*/',()=>logic.replace(/<\/script/gi,'<\\/script')).replace('<!--EMBED-->',()=>serialize(embedded))
}
// 旧启动页继续读取原来的 payload 和 signature。单独签入口，避免把入口自身的散列嵌回同一个文件。
function entryProof(config,ticket,index,privateKey,prior){
 const bytes=Buffer.byteLength(index),hash=sha256(index)
 const data=Buffer.from(['dycampus.entry.1',ticket.payload,bytes,hash].join('\n'))
 const key=crypto.createPublicKey({key:Buffer.from(config.key,'base64'),format:'der',type:'spki'})
 const valid=e=>e?.bytes===bytes&&e.sha256===hash&&typeof e.signature==='string'&&
  crypto.verify('sha256',data,{key,dsaEncoding:'ieee-p1363'},Buffer.from(e.signature,'base64'))
 if(valid(prior))return prior
 if(!privateKey)throw Error('入口文件与签名不匹配')
 const proof={bytes,sha256:hash,signature:crypto.sign('sha256',data,{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64')}
 if(!valid(proof))throw Error('请核对入口发布公钥')
 return proof
}
function stage(pack,dir,local,privateKey,prior){
 const {config,ticket,files,manifest}=pack
 fs.mkdirSync(dir,{recursive:true})
 for(const name of Object.keys(outputNames))fs.writeFileSync(path.join(dir,name+'.html'),files[name])
 const decorate=html=>html.replace('<meta charset="utf-8">',s=>s+(destination(config)?redirect(config,'index.html'):''))
 const portable=decorate(launcher(pack)),id='dy-campus-'+keyName(config.key)+'-'+sha256(portable)
 // 测试用发行包和下载版保留自包含 HTML。网站先送签收单，随后分段收取同一个完整文件。
 const web=local&&require('./online.cjs').split(portable,dir,id,pack)
 const index=web?decorate(launcher(pack,web)):portable
 const entry=entryProof(config,ticket,index,privateKey,prior)
 const sw=read('worker.js').replace('/*CACHE_ID*/',()=>JSON.stringify(id)).replace('/*REVISION*/',String(manifest.revision))
  .replace('/*TRUST*/null',()=>JSON.stringify({origin:channel(config),key:config.key,hash:entry.sha256}))
  .replace('/*PARTS*/',()=>JSON.stringify(web?web.parts.map(p=>[p.name,p.hash]):[]))
 for(const [name,data]of [['.nojekyll',''],['index.html',index],['sw.js',sw],['channel.json',JSON.stringify({...ticket,entry})+'\n']])fs.writeFileSync(path.join(dir,name),data)
 if(local){
  const site='https://'+(config.siteOwner||config.owner).toLowerCase()+'.github.io/'+config.repo+'/'
  const pages=['','updates.html','contributors.html','rooms.html','atlas.html','join.html','guide.html','role.html','field/','resources/','postcards/','together/']
  const entries=pages.filter(p=>!p||fs.existsSync(path.join(dir,p.endsWith('/')?p+'index.html':p)))
   .map(p=>'  <url><loc>'+site+p+'</loc></url>')
  fs.writeFileSync(path.join(dir,'sitemap.xml'),['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...entries,'</urlset>',''].join('\n'))
  fs.writeFileSync(path.join(dir,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n')
  require('../photo-transfer/build.cjs').write(dir)
  fs.writeFileSync(path.join(local,autoName),portable)
  fs.writeFileSync(path.join(dir,'dayu-campus.html'),portable)
  // 保留自然资源部标准地图的原始 JPG。只在值班室展开省级统计时请求。
  const mapFile='china-gs20191826.jpg'
  const map=fs.readFileSync(path.join(__dirname,'../duty',mapFile))
  if(sha256(map)!=='7f2b972e62816ab5ea576d3683d0dd3e4c6d7913d49901640ccad1f96096dad4')throw Error('标准地图原文件不一致')
  fs.writeFileSync(path.join(dir,'mobile',mapFile),map)
  const light=require('./mobile.cjs').mobile(fs.readFileSync(path.join(local,outputNames.scene)),dir,manifest.version)
  // 重新压缩后可能少用几个分段。两份入口都写好后只移除本次未用的生成文件。
  const keep=new Set([...web.parts.map(part=>part.name),...light]),folder=path.join(dir,'mobile')
  for(const item of fs.readdirSync(folder,{withFileTypes:true})){
   if(item.isFile()&&/^(standard|studio|campus)-\d{2,}\.bin$/.test(item.name)&&!keep.has(item.name)){
    fs.unlinkSync(path.join(folder,item.name))
   }
  }
 }
 return manifest
}
function readManifest(dir,config){
 const p=path.join(dir,'channel.json')
 if(!fs.existsSync(p))return null
 const {payload,signature}=JSON.parse(fs.readFileSync(p,'utf8'))
 const bytes=Buffer.from(payload,'base64')
 const key=crypto.createPublicKey({key:Buffer.from(config.key,'base64'),format:'der',type:'spki'})
 if(!crypto.verify('sha256',bytes,{key,dsaEncoding:'ieee-p1363'},Buffer.from(signature,'base64')))throw Error('当前站点清单的签名与项目公钥不匹配')
 const manifest=JSON.parse(bytes)
 if(manifest.origin!==channel(config)||manifest.schema!==schema)throw Error('频道不一致')
 return manifest
}
function release(opts={}){
 const config=opts.config||require('./channel.json')
 const local=opts.local||path.resolve(__dirname,'../../outputs'),dir=opts.dir||path.resolve(__dirname,'../../docs')
 const version=opts.version||require('../package.json').version
 const notes=opts.notes||require('./notes.json').summary
 if(!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)||!notes?.length||notes.length>240)throw Error('请检查版本号及更新说明')
 const prev=readManifest(dir,config),files={}
 for(const [name,src]of Object.entries(outputNames)) files[name]=withRedirect(config,name+'.html',fs.readFileSync(path.join(local,src)))
 const prevSame=prev&&Object.keys(files).every(k=>sha256(files[k])===prev.files[k].sha256)&&prev.version===version&&prev.notes===notes
 const revision=prevSame?prev.revision:Math.max(Date.now(),(prev?.revision||0)+1)
 const signed={config,privateKey:load(config),version,revision,notes,files,date:prevSame?prev.date:null}
 if(prevSame){
  const {payload,signature,entry}=JSON.parse(fs.readFileSync(path.join(dir,'channel.json'),'utf8'))
  return stage({config,manifest:prev,files,ticket:{payload,signature}},dir,local,signed.privateKey,entry)
 }
 return stage(createPackage(signed),dir,local,signed.privateKey)
}
if(require.main===module){
 require('./updates.cjs').write()
 require('./credits.cjs').write(require('../../docs/contributions.json'))
 const manifest=release()
 fs.writeFileSync(path.resolve(__dirname,'../../docs/building-distances.csv'),read('../../outputs/建桂街·楼距表.csv').replace(/\r\n/g,'\n'))
 console.log(JSON.stringify(manifest,null,2))
}
module.exports={sha256,entryProof,createPackage,readManifest,release,launcher,stage,outputNames,autoName}
