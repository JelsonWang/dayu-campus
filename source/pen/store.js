// 浏览器私有的矢量笔迹。库名、教室编号与网站版本、学年、校牌均无关。
// 站点的沙盒页仅能通过已经核对过来源的专用端口读写这些记录。
import {roomFor} from '../storage.js'
const database='dayu-campus-writing',table='surfaces',prefix='dayu.local-ink/'
const keyPattern=/^(?:old\/(?:guang|li|mei|ying)\/[1-6]0[1-6]\/front|new\/(?:westclass|eclass|emei)N?\/[1-5]0[1-6]\/(?:left|right)|old\/library\/stone\/(?:[1-9]|1[0-4]))$/
export const waterKey=k=>k.startsWith('old/library/stone/')
export function validPage({key,ops}={}){
 if(typeof key!=='string'||!keyPattern.test(key)||!Array.isArray(ops)||ops.length>2048)return false
 let count=0
 const water=waterKey(key)
 for(const a of ops){
  if(!Array.isArray(a))return false
  const [tool,size,line,at]=a
  if(tool==='clean'&&a.length===1&&!water)continue
  if(!Number.isInteger(size)||size<1||size>250||!Array.isArray(line)||line.length<2||line.length%2||line.length>16384)return false
  if((count+=line.length)>160000)return false
  if(!line.every(n=>Number.isInteger(n)&&n>=0&&n<=4095))return false
  if(water){
   if(tool!=='water'||a.length!==4||!Number.isSafeInteger(at)||at<0||at>Date.now()+60000)return false
  }else if(tool==='type'){
   if(a.length!==4||line.length!==2||typeof at!=='string'||!at.trim()||at.length>192)return false
  }else if((tool!=='draw'&&tool!=='rub')||a.length!==3)return false
 }
 return true
}
let pending
function open(){
 if(!pending)pending=new Promise((resolve,reject)=>{
  const req=indexedDB.open(database,1)
  req.onupgradeneeded=()=>req.result.createObjectStore(table,{keyPath:'key'})
  req.onerror=req.onblocked=()=>reject(Error('blocked'))
  req.onsuccess=()=>{
   req.result.onversionchange=()=>{req.result.close();pending=null}
   resolve(req.result)
  }
 })
 return pending
}
const stamp=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
const alive=r=>!waterKey(r.key)||r.ops.some(a=>a[3]+390000>Date.now())
function next(value,existing,put,remove){
 const prior=existing&&alive(existing)?existing:null
 if((prior?.stamp||'')!==value.stamp&&!(waterKey(value.key)&&!prior))return {ok:false,conflict:true}
 if(!value.ops.length){remove();return {ok:true,stamp:''}}
 const row={key:value.key,ops:value.ops,stamp:stamp()}
 put(row)
 return {ok:true,stamp:row.stamp}
}
function entries(rows,remove){
 const values=[]
 for(const r of rows){
  if(!validPage(r)||typeof r.stamp!=='string')continue
  if(alive(r))values.push({key:r.key,ops:r.ops,stamp:r.stamp})
  else remove(r.key)
 }
 return {ok:true,values}
}
function archived(db,write,value){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(table,'readwrite'),store=tx.objectStore(table)
  let response
  tx.oncomplete=()=>resolve(response)
  tx.onabort=tx.onerror=()=>reject(Error('write'))
  const req=write?store.get(value.key):store.getAll()
  req.onsuccess=()=>{
   response=write?next(value,req.result,r=>store.put(r),()=>store.delete(value.key)):
    entries(req.result,key=>store.delete(key))
  }
 })
}
function fallback(write,value){
 const storage=window.localStorage
 if(write){
  const k=prefix+value.key
  return next(value,JSON.parse(storage.getItem(k)),r=>storage.setItem(k,JSON.stringify(r)),()=>storage.removeItem(k))
 }
 const rows=[]
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i)
  if(k?.startsWith(prefix))try{rows.push(JSON.parse(storage.getItem(k)))}catch{}
 }
 return entries(rows,k=>storage.removeItem(prefix+k))
}
export async function localInk(action,value){
 const write=action==='inkWrite'
 try{
  if(write&&(!validPage(value)||typeof value.stamp!=='string'))return {ok:false}
  if(write&&value.ops.length&&!await roomFor(JSON.stringify(value).length*2,true))return {ok:false,full:true}
  const db=await open().catch(()=>null)
  return db?await archived(db,write,value):fallback(write,value)
 }catch{return {ok:false}}
}
