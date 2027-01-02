const fs=require('node:fs'), path=require('node:path');
process.chdir(__dirname)
const target=path.resolve(__dirname,'../outputs/大余中学·双校区漫游3.0.html');
fs.mkdirSync(path.dirname(target),{recursive:true});
// 纪念图展示双方所在的校区，包括当前未加载的另一张地图。
require('./meet/print-map.cjs')
const {studio,campus:js}=require('./release/parts.cjs').createParts()
const pictures=JSON.parse(fs.readFileSync('thumbs.js','utf8').split('export const thumbs=')[1])
const slides=require('./release/previews.cjs').slides()
// 信箱字体和作文纸纹理跟随漫游界面到达。签收桌需要的样式留在首屏。
const letters=['desk','reply','grid-latin','grid-fang','manuscript','leaflet'].map(k=>fs.readFileSync('community/'+k+'.css','utf8')).join('\n')
const campusControls=fs.readFileSync('bulletin/desk.css','utf8')+fs.readFileSync('bulletin/history.css','utf8')+fs.readFileSync('meet/style.css','utf8')+fs.readFileSync('camera/style.css','utf8')+fs.readFileSync('camera/album.css','utf8')+fs.readFileSync('meet/note.css','utf8')+fs.readFileSync('pen/editor.css','utf8')+fs.readFileSync('controls.css','utf8')+fs.readFileSync('afterClass/story.css','utf8')+fs.readFileSync('people/club.css','utf8')
const postcardStyles=fs.readFileSync('postcards/desk.css','utf8')+fs.readFileSync('people/reader.css','utf8')
// 手机壁纸只在漫游时使用，随场景样式分段加载，签收页不预取。
const pocketStyles=require('./pocket/styles.cjs')
const code=fs.readFileSync('index.html','utf8')
 .replace('<noscript>',()=>'<style>'+campusControls+'\n'+letters+'\n'+postcardStyles+'\n'+pocketStyles+'</style>\n<noscript>').replace('/*STYLE*/',()=>fs.readFileSync('style.css','utf8')+fs.readFileSync('floor.css','utf8')+fs.readFileSync('people/issue.css','utf8')+fs.readFileSync('people/fitting.css','utf8')+fs.readFileSync('people/mail.css','utf8')).replace('/*LICENSE*/',()=>fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n'+fs.readFileSync('node_modules/fflate/LICENSE','utf8')+'\n'+fs.readFileSync('../licenses/sky.txt','utf8')+'\n'+require('./meet/licenses.cjs').notices()).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script'));
const html=require('./art/brand.cjs')(require('./people/preface.cjs')(code))
 .replace('</head>',()=>'<style>'+fs.readFileSync('people/leaf.css','utf8')+fs.readFileSync('people/album.css','utf8')+'</style>\n</head>')
 .replace('<main id="scene"',()=>'<script id="dayu-studio">'+studio.replace(/<\/script/gi,'<\\/script')+'</script>\n<main id="scene"')
 .replace('</body>',()=>'<script type="application/json" id="campus-pictures">'+JSON.stringify(require('./art/pack-webp.cjs')(pictures)).replace(/</g,'\\u003c')+'</script>\n'+require('./bulletin/pictures.cjs').embed()+'\n</body>')
 .replace('<script id="dayu-studio">',()=>require('./people/keepsakes.cjs').insertDeck('<!--DAYU_WAIT-->',slides,'scene')+'\n<script id="dayu-studio">')
// 已下载的自动更新版仍会检查这一上限。构建阶段发现超限，避免发布无法自动接收的版本。
if(Buffer.byteLength(html)>16000000)throw Error('场景超过旧版自动更新的 16,000,000 字节上限')
fs.writeFileSync(target,html)
const review=html.replace('<html ', '<html data-local-review ').replace('<title>','<title>快速检查 · ')
fs.writeFileSync(path.join(path.dirname(target),'老校区·快速检查.html'),review)
console.log(target,(Buffer.byteLength(html)/1024).toFixed(1)+' KiB');
