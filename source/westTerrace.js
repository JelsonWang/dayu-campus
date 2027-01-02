import {at,box,face,zone,shadow,mark} from './world.js'
import {barrier} from './storey.js'
import {bearSpot} from './decks.js'
import {PI} from './data.js'

const steel='#a3a59d',tile='#e5ded0',wall='#f0efea'
function guard(x,z,w,y,a){
 at(x,z,a,()=>{
  const n=Math.ceil(w/1.26)
  box(0,.068,0,w,.136,.182,tile,'cream')
  for(const j of [.164,.921,1.098])box(0,j,0,w+.05,j>1?.072:.049,.066,steel,'metal')
  for(let i=0;i<=n;i++)box(w*(i/n-.5),.618,0,.048,.981,.064,steel,'metal')
  for(let i=0;i<n;i++){
   const l=w*(i/n-.5)+.027,r=w*((i+1)/n-.5)-.027
   face([[l,.198,0],[r,.198,0],[r,.888,0],[l,.888,0]],'#abc2c1','clearPane')
  }
 },y)
}

// 0144 至 0149，六层西段在挑台上方起挑，第四间教室以东退回廊柱线。
function upperGallery(b,f){
 const {split,projection}=b.roof,y=b.y(f),h=b.y(f+1)-y,z=b.F
 const left=b.terrace.left,right=b.stairs[1].l,w=split-left,c=(left+split)/2
 mark(c,z+projection/2,w,projection,'#c4c1b5',3.35)
 box(c,y-.159,z+projection/2,w,.318,projection,'#dedbd1','stone')
 box(c,y+h-.13,z+projection/2,w,.26,projection,wall,'cream')
 for(const u of [left,split]){
  box(u,y+h/2,z+projection/2,.226,h,projection,wall,'cream')
  barrier(b,f,u,z+projection/2,.226,projection)
 }
 for(const [a,e,d] of [[left,split,projection],[split,right,0]]){
  const v=z+d,span=e-a,mid=(a+e)/2
  for(const t of [y-.131,y+h-.125])box(mid,t,v,span+.19,.422,.361,wall,'cream')
  const count=Math.round(span/.645)
  for(let j=0;j<count;j++)
   box(a+(j+.5)*span/count,y+h/2-.124,v,.078,h-.33,.263,'#bdc3c4','metal')
  for(const t of [.124,.987])box(mid,y+t,v-.108,span,.044,.075,steel,'metal')
  barrier(b,f,mid,v,span,.303)
 }
 // 屋面护栏沿原檐线走，外挑部分不能从屋面走出去。
 for(const [a,e] of [[left,split],[split,right]]){
  const n=Math.ceil((e-a)/1.45)
  for(let j=0;j<=n;j++)box(a+(e-a)*j/n,y+h+.524,z,.046,.883,.048,'#676b69','metal')
  for(const v of [.41,.974])box((a+e)/2,y+h+v,z,e-a,.046,.051,'#616763','metal')
 }
}
export function westTerrace(b,f){
 if(f===b.n-1)return upperGallery(b,f)
 const t=b.terrace,{left:l,right:r,front,back}=t
 const w=r-l,d=front-back,x=(l+r)*.5,z=(front+back)*.5,y=b.y(f)
 if(f===0){
  shadow(x,z,w+.7,d+1.5,.58,.137)
  mark(x,z,w,d,'#beb8ac',3.45)
  box(x,b.y(1)-.53,front+.27,w+.06,.18,.79,'#918f86','stone')
  zone(b.id,x,z,w,d,b.y(t.last+1))
  return
 }
 if(f<t.first||f>t.last)return
 box(x,y-.17,z,w+.08,.318,d,'#e3ddd1','stone')
 box(x,y-.014,z,w,.028,d,'#dfddd1','floor')
 box(x,y-.263,front,w+.09,.36,.172,wall)
 for(const u of [l,r])box(u,y-.246,z,.16,.409,d,wall)
 if(f===t.viewFloor)barrier(b,f,bearSpot.x,bearSpot.z,.82,.89)
 box(x,y+.512,front,w,1.028,.185,tile,'cream')
 box(x,y+1.038,front,w+.043,.055,.234,'#d3c9b7','stone')
 barrier(b,f,x,front,w,.206)
 for(const s of [-1,1]){
  const u=s<0?l:r
  guard(u,z,d,y,s*PI/2)
  barrier(b,f,u,z,.184,d)
 }
 // 两根端柱之间与走廊齐平，整跨敞开。
 for(const u of [l,r]){
  box(u,y+b.H/2,back,.251,b.H,.293,wall)
  barrier(b,f,u,back,.251,.293)
 }
}
