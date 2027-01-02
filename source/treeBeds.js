import {W,arc,rounded,face} from './world.js'
import {TAU} from './data.js'

// 老校区石砌池沿。外壁落到铺装以下，内壁落在土面，压顶中间留空。
// 底标高从各处铺装取值，所有尺寸以米计。是否可跨过仍按各处原有通行规则。
function bed(outer,inner,base,top,{rim='#d9d4c7',wall='#aba79e',soil='#845b43',mat='stone',recess=.065}){
 const fill=top-recess,lip=Math.max(base,top-.095)
 const line=(ring,h)=>ring.map(([x,z])=>[x,h,z])
 const foot=line(outer,base-.035),edge=line(outer,lip),cap=line(outer,top)
 const mouth=line(inner,top),earth=line(inner,fill)
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length
  const side=(a,b,color)=>{
   const w=Math.hypot(a[i][0]-a[j][0],a[i][2]-a[j][2])
   face([a[i],b[i],b[j],a[j]],color,'stone',[[0,a[i][1]],[0,b[i][1]],[w,b[i][1]],[w,a[i][1]]])
  }
  if(lip>base)side(foot,edge,wall)
  side(lip>base?edge:foot,cap,rim)
  face([cap[i],mouth[i],mouth[j],cap[j]],rim,'stone')
  side(mouth,earth,wall)
 }
 face(earth,soil,mat)
}

export function roundBed(x,z,r,base,top,options={}){
 if(!W.render)return
 const ring=radius=>arc(x,z,radius,0,TAU,options.segments??32).slice(0,-1)
 bed(ring(r),ring(r-(options.width??.18)),base,top,options)
}
export function squareBed(x,z,w,d,base,top,options={}){
 if(!W.render)return
 const {radius=0,width=.15}=options
 const ring=t=>radius?rounded(x,z,w-2*t,d-2*t,Math.max(.015,radius-t),4):
  [[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>[x+u*(w/2-t),z+v*(d/2-t)])
 bed(ring(0),ring(width),base,top,options)
}
