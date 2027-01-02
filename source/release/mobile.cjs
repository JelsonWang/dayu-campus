'use strict'
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto')
const esbuild=require('esbuild')
const {segment}=require('./hydrate.cjs')

// 单文件版和轻量版共用构建产物。分段顺序固定，拆信不依赖三维引擎和视点相册。
function mobile(scene,dir,version){
 const root=path.join(dir,'mobile')
 fs.mkdirSync(path.join(root,'views'),{recursive:true})
 const write=(name,data)=>fs.writeFileSync(path.join(root,name),data)
 const assets=['school.webp','school-name.png','favicon.png']
 let html=scene.toString()
 function cut(open){
  const start=html.indexOf(open),end=html.indexOf('</script>',start)
  if(start<0||end<0)throw Error('缺少 '+open)
  const data=html.slice(start+open.length,end)
  html=html.slice(0,start)+html.slice(end+9)
  return data
 }
 const studio=segment(html,0),campus=segment(html,1)
 cut('<script id="dayu-studio">');cut('<script id="dayu-campus">')
 cut('<script id="album-slides" type="application/json">')
 const shots=JSON.parse(cut('<script type="application/json" id="campus-pictures">'))
 const news=JSON.parse(cut('<script type="application/json" id="bulletin-pictures">'))
 for(const [id,encoded] of [...Object.entries(shots),...Object.entries(news).map(([id,url])=>['nb-'+id,url])]){
  const url=require('../art/photo-pack.cjs').expand(encoded)
  if(!/^[\w-]+$/.test(id)||!url)throw Error('检查视点 '+id)
  const file='views/'+id+'.webp'
  write(file,Buffer.from(url.split(',')[1],'base64'))
 }
 for(const name of assets){
  const data=fs.readFileSync(path.join(__dirname,'../art',name))
  write(name,data)
  html=html.replaceAll('data:image/'+name.split('.')[1]+';base64,'+data.toString('base64'),'./mobile/'+name)
 }
 const pieces=(code,stem,label)=>{
  const zip=zlib.gzipSync(Buffer.from(code),{level:9}),items=[],step=40*1024
  for(let i=0;i<zip.length;i+=step){
   const chunk=zip.subarray(i,i+step),file=stem+'-'+String(items.length).padStart(2,'0')+'.bin'
   const digest=crypto.createHash('sha256').update(chunk).digest('hex')
   write(file,chunk)
   items.push({file,bytes:chunk.length,digest})
  }
  return {items,label,digest:crypto.createHash('sha256').update(code).digest('hex')}
 }
 // 先传签收桌和校牌所需的样式。地图、信箱、教学楼菜单跟校园一起抵达。
 const css=name=>fs.readFileSync(path.resolve(__dirname,'..',name+'.css'),'utf8')
 const critical=[css('style').split('\n').filter(x=>/^(:root|\*|html,body|body|canvas|\[hidden\]|svg|i|i svg|button[^{]*|h1,h2,h3,p|dialog[^{]*)\{/.test(x)).join('\n'),css('people/issue'),css('people/mail')].join('\n')
 const compact=esbuild.transformSync(critical,{loader:'css',minify:true,charset:'utf8',legalComments:'none',target:['chrome90','safari14','firefox90']}).code.trim()
 const start=html.indexOf('<main id="scene"'),stop=html.indexOf('<noscript>',start)
 const style=html.match(/<style>(:root\{[\s\S]*?)<\/style>/)
 if(!style||start<1||stop<start)throw Error('检查直达页结构')
 html=(html.slice(0,start)+html.slice(stop)).replace(style[0],()=>'<style id="admitStyle">'+compact+'</style>')
 const groups=[pieces(studio,'studio','人物'),pieces(campus,'campus','校园')]
 const boot=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['mobile-loader.js'],bundle:true,minify:true,
  define:{__DAYU_PARTS__:JSON.stringify(groups)},charset:'utf8',write:false,format:'iife',target:['es2020'],legalComments:'none'}).outputFiles[0].text
 const direct='<script>if(window===top&&/^https?:$/.test(location.protocol)){const u=new URL("./",location.href);u.search=location.search;u.hash=location.hash;u.searchParams.set("full","1");location.replace(u.href)}</script>'
 html=html.replace('<meta charset="utf-8">',s=>s+direct)
 html=html.replace('<html ', '<html data-light-campus="'+version+'" ')
  .replace('img-src data:',"img-src 'self' data:").replace('connect-src ',"connect-src 'self' https://raw.githubusercontent.com/DayuCampus/dayu-campus/main/docs/mobile/ ")
  .replace('</body>',()=>'<script>'+boot.replace(/<\/script/gi,'<\\/script')+'</script>\n</body>')
 const bytes=zlib.gzipSync(html).length
 if(bytes>59500||html.includes('__CAMPUS_PHOTO_')||!html.includes('data-light-campus='))throw Error('检查首屏 '+bytes)
 fs.writeFileSync(path.join(dir,'play.html'),html)
 console.log('直达页 gzip',bytes,'人物和校园',groups.map(g=>g.items.reduce((n,v)=>n+v.bytes,0)),'视点',Object.keys(shots).length)
 return groups.flatMap(g=>g.items.map(item=>item.file))
}
module.exports={mobile}
