'use strict'
// WebP 不重新采样。两个可打印字符存 13 位，避开 JSON 引号、转义符及 HTML 标签起始符。
// 只在实际打开一张图时解包，同时兼容旧版相册的 Base64 数据地址。
const base='data:image/webp;base64,'
const digits=Array.from({length:94},(_,i)=>33+i).filter(c=>![34,60,92].includes(c))
const lookup=new Int16Array(128).fill(-1)
digits.forEach((n,i)=>{lookup[n]=i})
function packed(value){
 return typeof value==='string'&&value.length<2000000&&
  (value.startsWith(base)||value.startsWith('w:')&&value.length>5&&value.length%2===1)
}
function expand(value){
 if(!packed(value))return null
 if(value.startsWith(base))return value
 const extra=value.charCodeAt(2)-65
 if(extra<0||extra>12)return null
 const bits=(value.length-3)/2*13-extra
 if(bits%8||bits<96)return null
 const bytes=new Uint8Array(bits/8)
 let word=0,left=0,j=0
 for(let i=3;i<value.length;i+=2){
  const a=lookup[value.charCodeAt(i)],b=lookup[value.charCodeAt(i+1)]
  if(!(a>=0&&b>=0)||a*91+b>=8192)return null
  word=word<<13|(a*91+b)
  left+=13
  while(left>=8){
   left-=8
   if(j<bytes.length)bytes[j++]=word>>>left
  }
 }
 let raw=''
 for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'?base+btoa(raw):null
}
function urlOf(images,id){
 const value=images?.[id]
 if(!value)return null
 const src=expand(value)
 if(src&&value!==src)images[id]=src
 return src
}
module.exports={digits,packed,expand,urlOf}
