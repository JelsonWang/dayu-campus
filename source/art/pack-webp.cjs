'use strict'
const {digits,expand}=require('./photo-pack.cjs')
module.exports=function pack(images){
 const out={}
 for(const [name,url] of Object.entries(images)){
  if(!url.startsWith('data:image/webp;base64,'))throw Error('检查相册文件 '+name)
  const bytes=Buffer.from(url.split(',')[1],'base64')
  const data=Buffer.alloc(3+2*Math.ceil(bytes.length*8/13))
  let word=0,left=0,index=3
  function write(n){
   data[index++]=digits[Math.floor(n/91)]
   data[index++]=digits[n%91]
  }
  for(const byte of bytes){
   word=word<<8|byte
   left+=8
   if(left>=13){
    left-=13
    write(word>>>left&8191)
   }
  }
  if(left)write(word<<(13-left)&8191)
  data.write('w:'+String.fromCharCode(65+(left?13-left:0)),0,'ascii')
  const encoded=data.toString('ascii')
  if(index!==data.length||expand(encoded)!==url)throw Error('图像还原不一致 '+name)
  out[name]=encoded
 }
 return out
}
