import {hostOrigin} from '../host.js'
import {campus} from './public.js'

// 漫游只向所属的正式启动页传递固定枚举。单文件、测试和第三方嵌入不参与登记。
const origin=new URL(campus).origin
let supported=false
export function inCampus(){
 if(typeof window==='undefined'||parent===window)return false
 if(!supported)supported=hostOrigin()===origin&&(document.documentElement.hasAttribute('data-light-campus')||
  document.querySelector('meta[name="dayu-host"]')?.content==='launcher')
 return supported
}
export function tellDesk(op,value){
 if(inCampus())parent.postMessage({type:'dy:duty',op,value},origin)
}
let local
export function rememberHere(callback){local=callback}
export function recordEvent(kind){if(inCampus())tellDesk('event',kind);else local?.(kind)}
