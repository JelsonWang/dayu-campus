import {oldHalls} from '../dimensions.js'
import {librarySign} from '../libraryPlan.js'
// 图书馆门牌朝内廊，综合楼仍在外墙定位。实验楼统一按分间定位。
export function southPosition(id){
 const {general:g}=oldHalls
 const library=librarySign(id)
 if(library)return library
 const f={
  G103:[g.x,3.53,g.z+g.depth/2+.19,g.x,g.z+14.86]
 }
 if(!Object.hasOwn(f,id))return null
 const [xx,yy,zz,vx,vz]=f[id]
 return {xx,yy,zz,vx,vz}
}
