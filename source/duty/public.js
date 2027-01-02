// 值班室在另一个域名，漫游不带 Cookie、网址或来源页。
export const house='https://dayu-duty.jelsonwang.chatgpt.site'
export const campus='https://dayucampus.github.io/dayu-campus/'
export async function getBoard(path,owner,signal){
 const abort=new AbortController()
 const cancel=()=>abort.abort()
 if(signal?.aborted)cancel()
 else signal?.addEventListener('abort',cancel,{once:true})
 const timer=setTimeout(cancel,9500)
 try{
  const response=await fetch(owner+'/api/'+path,{
   credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:abort.signal,redirect:'error'
  })
  if(!response.ok)throw new Error('暂未连上值班室')
  const data=await response.json()
  if(!Number.isSafeInteger(data?.online)||data.online<0||!Number.isSafeInteger(data.now))throw new Error('值班记录不完整')
  return data
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
}
export function number(value){
 return Number.isFinite(value)&&value>=0?value.toLocaleString('zh-CN',{maximumFractionDigits:1}):'—'
}
