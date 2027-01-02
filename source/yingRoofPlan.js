// 萤竹楼仍是六层。东梯单独通到屋面，出口开在靠梅国楼的侧墙。
export function roofPlan(b){
 const s=b.stairs[1]
 return {s,split:b.slots[3].r,projection:2.13,top:b.y(b.n),front:b.B+3.08,door:b.B+1.035,width:1.06,height:2.03,
  partitionEnd:b.F-2.27,west:b.stairs[0],westZ:b.z-2.84,westSpan:5.217}
}
export const lastLevel=b=>b.roof?b.n:b.n-1
export const stairTop=(b,s)=>s.roofExit?b.n:b.n-1
export function roofWalk(b,x,z,r=0){
 const {s,front,door,width,west,westZ,westSpan}=b.roof
 if(x<b.left+r+.12||x>b.right-r-.12||z<b.N+r+.12||z>b.F-r-.12)return false
 if(x>b.left+3-r&&x<b.roof.split+r&&z>b.F-.875-r)return false
 if(Math.abs(x-b.roof.split)<.102+r&&z<b.roof.partitionEnd+r)return false
 if(Math.abs(x-west.x)<west.w/2+.12+r&&Math.abs(z-westZ)<westSpan/2+r)return false
 // 门扇向东打开，门下无横槛。两侧墙和门后的短扶手均保留侧身距离。
 const gap=width/2,edge=r+.105
 if(x>s.r+.065-r&&x<s.r+width+.12+r&&Math.abs(z-door-gap)<r+.085)return false
 if(x<s.l-edge||x>s.r+edge||z>front+edge)return true
 if(x<s.l+edge||z>front-edge)return false
 if(x>s.r-edge)return Math.abs(z-door)<gap-r-.055
 if(z<b.B)return false
 return !(x>s.x-r-.11&&z<b.B+r+.13)
}
export function roofPose(b){
 const {s,top,door}=b.roof,x=s.r+2.47
 return {id:'ying-roof',name:b.name+' · 屋面侧门',rank:4,block:b.id,f:b.n,
   x,z:door,h:top+1.8,fy:top,vx:x,vz:door,tx:s.x,tz:door,pitch:-.123}
}
