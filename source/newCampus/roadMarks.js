import {W,at,beam,block,box,face,seg,sign} from '../world.js'
import {PI,mix} from '../data.js'
import {academyRoad,courtRoad} from '../academyRoad.js'
import {latticeLamp,silverBin} from './forms.js'
const cream='#f8f5ee',yellow='#edbd62'
export function arrow(x,z,a,y){
 at(x,z,a,()=>{
  box(0,y,.244,.195,.008,1.67,cream,'line')
  face([[-.416,y+.005,-.512],[.416,y+.005,-.512],[0,y+.005,-1.37]],cream,'line')
 })
}
export function giveWay(x,z,a,y){
 at(x,z,a,()=>{
  for(const [p,q] of [[[-1.203,-.316],[1.203,-.316]],[[-.67,.413],[.67,.413]],[[-.67,.413],[0,2.164]],[[.67,.413],[0,2.164]]]){
   seg(p,q,l=>box(0,y,0,l,.008,.106,cream,'line'))
  }
 })
}
// 从前后两端来都能读到字，黄框里的两列方向相反。
export function fireLane(x,z,a,y){
 at(x,z,a,()=>{
  for(const s of [-1,1]){
   box(1.087*s,y,0,.099,.006,3.359,yellow,'line')
   for(const t of [-1,1])box(.692*t,y,1.634*s,.832,.006,.095,yellow,'line')
   sign(s>0?'消防车道':'禁止占用',.552*s,y+.009,0,.667,2.849,yellow,'',s>0?0:PI,'sans',true,true)
  }
 })
}

export function roadSectionMark(a,b,half,paintBox=true){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),y=.131
 if(len<11)return
 at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dx,dz),()=>{
  for(const s of [-1,1])box(s*(half-.242),y,0,.089,.006,len-6.431,cream,'line')
  const fire=paintBox&&len>25,off=fire?4.36:0
  for(let j=off;j<len/2-4;j+=4.36){
   box(0,y,j,.121,.006,1.956,yellow,'line')
   if(j)box(0,y,-j,.121,.006,1.956,yellow,'line')
  }
  if(fire)fireLane(0,0,0,y)
  if(len>24){
   arrow(half*.526,len*.22,0,y)
   arrow(-half*.526,-len*.22,PI,y)
  }
  if(len>33)giveWay(-half*.515,len/2-4.36,PI,y)
  if(len>62)giveWay(half*.515,-len/2+4.36,0,y)
 })
}
function balustrade(){
 // 上层环路的红栏随坡起伏。过梯口前收住，留足步行转身范围。
 const edge=p=>[p.x-p.nx*(p.half-.045),p.h+.103,p.z-p.nz*(p.half-.045)]
 const wood='#9f4839'
 let last=null
 for(let i=1;i<academyRoad.length;i++){
  const a=academyRoad[i-1],b=academyRoad[i]
  if(b.z> -157||b.x> -60)continue
  const from=edge(a),to=edge(b)
  const n=Math.ceil(Math.hypot(to[0]-from[0],to[2]-from[2])/2.75)
  const p=(v,h)=>[mix(from[0],to[0],v),mix(from[1],to[1],v)+h,mix(from[2],to[2],v)]
  for(let j=0;j<=n;j++){
   const [x,y,z]=p(j/n,0)
   if(j||!last){
    box(x,y+.527,z,.139,1.097,.139,wood,'paint')
    box(x,y+1.102,z,.181,.071,.181,'#76342b')
   }
   last=true
   if(!j)continue
   const s=(j-1)/n,t=j/n
   const [u,,v]=p(s,0)
   for(const h of [.178,.85,1.014])beam(p(s,h),p(t,h),.053,wood,'paint',6)
   const k=Math.ceil(Math.hypot(x-u,z-v)/.21)
   for(let z=1;z<k;z++){
    const [px,py,pz]=p(mix(s,t,z/k),.507)
    box(px,py,pz,.056,.675,.056,wood)
   }
   seg([u,v],[x,z],l=>block(0,0,l,.143,y+1.168,y-.225))
  }
 }
}
export function westDrive(){
 W.part='书院环路与山下步道'
 const path=courtRoad,asPoint=p=>[p.x,p.z]
 roadSectionMark(asPoint(path[0]),asPoint(path[1]),path[0].half)
 roadSectionMark(asPoint(path.at(-2)),asPoint(path.at(-1)),3.6,false)
 for(let i=2;i<path.length-1;i++){
  const a=path[i-1],b=path[i],pt=(p,d)=>[p.x+p.nx*d,.128,p.z+p.nz*d]
  for(const s of [-1,1])face([pt(a,s*3.292),pt(a,s*3.386),pt(b,s*3.386),pt(b,s*3.292)],cream,'line')
  const m={x:mix(a.x,b.x,.53),z:mix(a.z,b.z,.53),nx:mix(a.nx,b.nx,.53),nz:mix(a.nz,b.nz,.53)}
  face([pt(a,.064),pt(a,-.064),pt(m,-.064),pt(m,.064)],yellow,'line')
 }
 for(const z of [-154,-169,-184,-199,-214,-229])latticeLamp(-128.655,z,PI,.111)
 for(let j=4;j<22;j+=4){
  const p=path[j]
  latticeLamp(p.x+3.34*p.nx,p.z+3.34*p.nz,Math.atan2(p.nz,p.nx)+PI,.111)
 }
 silverBin(-137.09,-163.74,PI/2,.039)
 silverBin(-136.742,-214.334,PI/2,.044)
 balustrade()
}