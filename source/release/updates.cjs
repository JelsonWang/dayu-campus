// 仓库、网页和离线包共用同一份校友版更新记录。
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {archive,image}=require('../bulletin/pictures.cjs')
const figures=require('../bulletin/figures.cjs')
const root=path.resolve(__dirname,'../..')
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function parse(text){
 const groups=[],versions=new Set()
 for(const row of text.split(/\r?\n/)){
  if(!row.trim()||row.startsWith('# ')||row.startsWith('[进入校园]'))continue
  const section=row.match(/^## (\d+\.\d+|早期版本)　(.+)$/)
  if(section){
   const key=section[1]
   assert(!groups.some(group=>group.key===key),'系列重复 '+key)
   groups.push({key,heading:section[2],id:key==='早期版本'?'early':'series-'+key,items:[]})
   continue
  }
  const item=row.match(/^- \*\*(\d+\.\d+(?:\.\d+)?|初版)　(.+?)\*\*　(.+)$/)
  const group=groups.at(-1)
  assert(item&&group,'更新条目格式有误 '+row.slice(0,50))
  const [,version,title,body]=item
  assert(group.id==='early'||version.startsWith(group.key+'.'),'版本分组有误 '+version)
  assert(!versions.has(version),'版本重复 '+version)
  versions.add(version)
  const {photos=[],album}=archive[version]||{}
  if(album){
   let last=1
   for(const p of photos){
    assert(Number.isInteger(p.after)&&p.after>=last&&p.after<=body.split('　').length,'核对纪念册图文顺序 '+p.key)
    last=p.after
   }
   const frames=photos.filter(p=>p.frame)
   if(frames.length)assert(frames.length>1&&frames.every(p=>p.after===frames[0].after&&p.w===frames[0].w&&p.h===frames[0].h),'请用同机位相纸 '+version)
  }
  group.items.push({version,title,body,photos,album,id:version==='初版'?'first':'v'+version})
 }
 assert(groups.length&&groups.every(group=>group.items.length),'没有更新记录或分组为空')
 return groups
}
function render(groups){
 const nav=groups.map(({id,key})=>'<a href="#'+id+'">'+key+'</a>').join('')
 const content=groups.map(({id,key,heading,items})=>{
  const entries=items.map(item=>
   '<article id="'+item.id+'"><h3><a href="#'+item.id+'">'+item.version+'</a><span>'+escape(item.title)+'</span></h3>'+figures.issue(item,image)+'</article>'
  ).join('\n')
  return '<section id="'+id+'"><h2><small>'+key+'</small>'+escape(heading)+'</h2>\n'+entries+'\n</section>'
 }).join('\n')
 const template=fs.readFileSync(path.join(__dirname,'updates.html'),'utf8').replace(/\r\n/g,'\n')
 const css=fs.readFileSync(path.resolve(__dirname,'../bulletin/history.css'),'utf8')
 const js=require('esbuild').buildSync({entryPoints:[path.resolve(__dirname,'../bulletin/history-page.js')],
  bundle:true,minify:true,charset:'utf8',target:'es2020',write:false}).outputFiles[0].text
 return require('../art/brand.cjs')(template).replace('{{HISTORY_CSS}}',()=>css).replace('{{HISTORY_JS}}',()=>js.replace(/<\/script/gi,'<\\/script')).replace('{{LATEST}}',groups[0].items[0].version).replace('{{NAV}}',()=>nav).replace('{{SECTIONS}}',()=>content)
}
function write(){
 const groups=parse(fs.readFileSync(path.join(root,'UPDATES.md'),'utf8'))
 assert.equal(groups[0].items[0].version,require('../package.json').version,'请先在 UPDATES.md 补上本次更新')
 const html=render(groups)
 fs.writeFileSync(path.join(root,'docs','updates.html'),html)
 console.log('校园更新记录',groups.flatMap(g=>g.items).length,'条')
}
if(require.main===module)write()
module.exports={parse,render,write}
