import {readyPrint,footer} from '../camera/print.js'
import {source} from './photos.js'
// 把每一版当作一张独立的校刊剪页。先测字排完，再按整页高度决定输出倍率。
const width=1080,margin=68,ink='#203f38',green='#115448',seal='#a2392c'
const song='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
const sans='system-ui,"Microsoft YaHei",sans-serif'
function lines(ctx,text,max){
 const result=[],terms=text.match(/[\da-zA-Z]+(?:\.[\da-zA-Z]+)*|./gu)||[]
 let row='',len=0
 for(const token of terms){
  const w=ctx.measureText(token).width
  if(row&&len+w>max&&row.length>1){
   const keep=/[“「《（]$/u.test(row)||/^[。，！；、？：”」》）]/u.test(token)
   // 把标点前面的字一起带到下一行，避免一行开头只剩句号。
   const tail=keep?Array.from(row).pop():''
   result.push(row.slice(0,row.length-tail.length).trimEnd())
   row=tail;len=ctx.measureText(row).width
  }
  if(!row&&!token.trim())continue
  row+=token;len+=w
 }
 if(row)result.push(row.trimEnd())
 return result
}
function compose(ctx,items){
 const compact=items.length>=8
 const size=compact?34:39,step=compact?53:65,col=width-2*margin
 const titleStep=compact?57:69,head='bold '+(compact?43:49)+'px '+song
 const gap=compact?62:84,capFont=(compact?27:30)+'px '+sans,capStep=compact?39:45
 // 每一期先独立排版。图、图注和正文永远放在同一栏。
 const blocks=items.map(item=>{
  ctx.font=head
  const titles=lines(ctx,item.title,col-184)
  let y=titles.length*titleStep+17
  const pictures=[],byline=y
  if(item.album)y+=capStep+16
  function place(after){
   ctx.font=capFont
   for(const photo of item.photos){
    if((photo.after||0)!==after)continue
    const w=Math.round(Math.min(col,photo.w/photo.h*(compact?565:792)))
    const h=Math.round(w*photo.h/photo.w),top=y
    const caption=lines(ctx,photo.caption,col-32)
    y+=h+16+caption.length*capStep+24
    pictures.push({photo,w,h,top,caption})
   }
  }
  place(0)
  const paragraphs=item.body.split('　').map((t,i)=>{
   ctx.font=size+'px '+sans
   const rows=lines(ctx,t,col-3),top=y
   y+=rows.length*step+18
   place(i+1)
   return {rows,top}
  })
  return {item,titles,pictures,paragraphs,byline,height:y+gap-18}
 })
 const total=blocks.reduce((n,b)=>n+b.height,0)
 const columns=[blocks]
 // 跨多年的合订本按左栏读完再读右栏。分界只选期与期之间，保留字号和完整图片。
 if(total>19000&&blocks.length>1){
  let split=1,diff=Infinity,used=0
  for(let i=0;i<blocks.length-1;i++){
   used+=blocks[i].height
   if(Math.abs(2*used-total)<diff){diff=Math.abs(2*used-total);split=i+1}
  }
  columns.splice(0,1,blocks.slice(0,split),blocks.slice(split))
 }
 const span=width*columns.length,foot=Math.round(span*.131)
 const top=columns.length===2?219:189
 const height=top+Math.max(...columns.map(items=>items.reduce((n,b)=>n+b.height,0)))+foot
 return {columns,span,height,foot,top,head,titleStep,capStep,capFont,size,step,gap}
}
async function drawPhoto(ctx,p,x,y){
 const image=new Image(),url=source(p.photo)
 if(url.startsWith('https:'))image.crossOrigin='anonymous'
 image.src=url
 try{
  await image.decode()
  if(image.naturalWidth!==p.photo.w||image.naturalHeight!==p.photo.h)throw Error()
  ctx.drawImage(image,x+(width-p.w)/2,y+p.top,p.w,p.h)
 }catch{
  throw Error('这期配图还没加载好。请联网重试，或打开完整离线版。')
 }finally{image.removeAttribute('src')}
}
async function paint(ctx,layout,items){
 const {columns,span,height,foot,top,size,step,gap,head,titleStep,capStep,capFont}=layout
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const write=(t,x,y,font,c,align='left')=>{
  ctx.fillStyle=c;ctx.font=font;ctx.textAlign=align
  ctx.fillText(t,x,y)
 }
 ctx.textBaseline='middle'
 ctx.imageSmoothingQuality='high'
 rect(0,0,span,height,'#fffdf4')
 rect(0,0,span,16,green)
 rect(0,16,span,5,'#d3b076')
 const right=span-margin,mid=columns.length===2?107:89
 write('大余中学',margin,mid,'bold 52px '+song,green)
 rect(margin+238,mid-20,2,40,'#a69474')
 write('双校区漫游  ·  校园公告栏',margin+266,mid,'bold 31px '+sans,green)
 if(columns.length===2){
  write('历次更新　 /　先读左栏，再读右栏',span/2,mid,'bold 34px '+song,green)
  rect(width,top,2,height-foot-top-48,'#d8d0bb')
 }
 ctx.save();ctx.translate(right-105,mid);ctx.rotate(-.044)
 ctx.lineWidth=3;ctx.strokeStyle=seal;ctx.strokeRect(-103,-33,206,66);ctx.strokeRect(-97,-27,194,54)
 write(items.length===1?(items[0].album?'联 机 留 念':'更 新 留 念'):'合 订 · '+items.length+' 期',0,0,'bold 31px '+song,seal,'center')
 ctx.restore()
 rect(margin,mid+57,span-2*margin,3,green)
 for(const [index,blocks] of columns.entries()){
  let y=top
  const x=width*index,left=x+margin
  for(const b of blocks){
   if(y!==top)for(let k=left;k<x+width-margin-6;k+=18)rect(k,y-gap/2,9,2,'#c5bca8')
   write(b.item.version,left,y+28,'bold 38px '+sans,seal)
   b.titles.forEach((t,i)=>write(t,left+178,y+28+i*titleStep,head,green))
   if(b.item.album){
    const mid=y+b.byline+capStep/2
    rect(left,mid,width-2*margin,2,'#d3b076')
    ctx.font=capFont
    const label=ctx.measureText(b.item.album).width+46
    rect(x+(width-label)/2,mid-3,label,8,'#fffdf4')
    write(b.item.album,x+width/2,mid,capFont,seal,'center')
   }
   for(const p of b.pictures){
    await drawPhoto(ctx,p,x,y)
    const caption=y+p.top+p.h+16
    rect(left,caption+6,5,p.caption.length*capStep-12,'#b07b4e')
    p.caption.forEach((t,i)=>write(t,left+26,caption+(i+.5)*capStep,capFont,'#70624e'))
   }
   for(const {rows,top} of b.paragraphs){
    rows.forEach((t,i)=>write(t,left,y+top+(i+.5)*step,size+'px '+sans,ink))
   }
   y+=b.height
  }
 }
 rect(margin,height-foot-18,span-2*margin,2,green)
 // 在最终像素网格印校徽、校名手迹、网址和二维码，避免长图的缩放模糊二维码。
 const w=ctx.canvas.width,h=ctx.canvas.height,f=Math.round(w*foot/span)
 ctx.resetTransform()
 footer(ctx,w,h-f,f,Math.round(w*.032),true)
}
export async function printHistory(items){
 if(!items.length)throw Error('请先选一条更新')
 await readyPrint()
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 if(!ctx)throw Error('请换浏览器保存图片')
 const layout=compose(ctx,items)
 const scale=Math.min(1,15700/layout.height,Math.sqrt(14500000/(layout.height*layout.span)))
 try{
  for(const ratio of [scale,scale*.72,scale*.5]){
   try{
    canvas.width=Math.ceil(layout.span*ratio);canvas.height=Math.ceil(layout.height*ratio)
    ctx.setTransform(canvas.width/layout.span,0,0,canvas.height/layout.height,0,0)
    await paint(ctx,layout,items)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if(blob?.size)return blob
   }catch(error){
    if(!(error instanceof DOMException))throw error
    // 部分手机会直接拒绝大画布，减小倍率重新印同一份版面。
   }
  }
  throw Error('图片太长了，可以分两次选取，或选择逐张保存')
 }finally{canvas.width=canvas.height=1}
}
