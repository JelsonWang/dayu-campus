// 为离线视点和对照册生成同一组模型画面，无外部图像与数据请求。
const fs=require('node:fs'),{run}=require('./dev.cjs')
run(async({page,call,ready,wait})=>{
 const list=await call('viewset'),choice=new Set(process.argv.slice(3))
 const pics=choice.size?JSON.parse(fs.readFileSync('thumbs.js','utf8').split('export const thumbs=')[1]):{}
 if(choice.size&&(!list.every(s=>pics[s.id])||[...choice].some(id=>!list.some(s=>s.id===id))))throw Error('需要先完整生成一轮视点，或提供有效视点编号')
 let logged='old'
 await page.keyboard.press('h')
 for(let {site,id} of list){
  if(choice.size&&!choice.has(id))continue
  if(site!==logged){await call('site',site);await ready();logged=site}
  const ok=await call('position',id)
  if(!ok)throw Error('view '+id)
  const jpg=await page.evaluate(()=>{
   const {viewer,foot,w,camera,stepY}=art.session()
   // 连拍时直接取机位指定的时段，避免把上一张的天色留在下一张缩略图里。
   if(viewer.lightTransition)viewer.setTime(viewer.illumination)
   viewer.frame(camera(),3.5)
   let cv=viewer.r.domElement
   let resized=document.createElement('canvas')
   resized.width=400;resized.height=225
   let g=resized.getContext('2d')
   g.imageSmoothingQuality='high'
   g.drawImage(cv,0,0,400,225)
   // 仅压缩菜单里的 400 × 225 小图，给单文件的公告照片留出空间。对照册仍用原尺寸画面。
   return [cv.toDataURL('image/jpeg',.928),resized.toDataURL('image/webp',.72),camera().ground&&stepY(w,foot.x,foot.z,foot.level,.305)==null,cv.toDataURL('image/webp',.858)]
  })
  fs.writeFileSync('captures/vp_'+id+'.jpg',Buffer.from(jpg[0].split(',')[1],'base64'))
  fs.writeFileSync('captures/vp_'+id+'.webp',Buffer.from(jpg[3].split(',')[1],'base64'))
  pics[id]=jpg[1]
  console.log(id,jpg[2]?'check walk':'')
  if(jpg[2])throw Error('视点不可步行 '+id)
 }
 if(Object.values(pics).some(s=>s.length<1400))throw Error('empty rendering')
 fs.writeFileSync('thumbs.js','// 本地模型渲染图，由 thumbnails.cjs 生成。\nexport const thumbs='+JSON.stringify(pics,null,1)+'\n')
},{width:+process.argv[2]||1440,height:Math.round((+process.argv[2]||1440)*9/16)}).catch(e=>{console.error(e);process.exitCode=1})
