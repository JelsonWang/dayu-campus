import * as T from 'three'
import {washApproach} from '../washroomPlan.js'
import {libraryPose} from '../libraryPlan.js'
import {southPosition} from './wings.js'
import {roomKey,byCode} from './catalog.js'
import {locationOf} from './replies.js'
import {labPose} from '../labPlan.js'
import {roomPose,hallPose} from '../decks.js'
export function codeOf(b,f,r){
 if(!r||r.round||r.kind==='-'||r.kind==='S')return ''
 if(b.interior||b.lab)return r.ref||''
 if(!b.modern&&r.kind==='W')return 'C'+(f+1)+(r.x<b.x?'00':'07')
 return roomKey(b.id,f,r.index)
}
export function cellInfo(w,c){
 if(!c?.building||w.data.id!==c.building.site)return null
 const b=w.buildings.find(x=>x.id===c.building.wing)
 if(!b)return null
 const f=c.f-1,l=b.levels[f]
 if(!l)return null
 const room=b.lab?l.rooms.find(v=>v.slots.includes(c.n-1)):l.cells.find(v=>(v.key==='r'||b.modern&&v.kind==='W')&&v.index===c.slot-1)||l.cells.find(v=>v.key==='w'&&(v.x<b.x?0:7)===c.n)
 if(!room||room.kind==='-')return null
 return {b,f,l,r:room}
}
export function byDoor(b,f,r){
 if(b.lab)return labPose(b,f,r,true)
 if(r.kind==='R'){
  const x=b.x+(r.x<b.x?-2.149:2.149)
  return {...hallPose(b,f,x),vx:x,vz:b.F+1.55,tx:x,tz:b.hall,pitch:.07,name:b.name+' · 阅览室入口'}
 }
 const x=r.kind==='W'||r.kind==='P'?r.x:r.open?r.x-(r.w*.5-1.061):r.x-r.w*.344
 const pos=hallPose(b,f,x,x>b.x?-1:1)
 const z=b.lobby&&f===1&&r.index===2?b.lobby.exit:b.F-.54
 return {...pos,vz:z,vx:x,tx:x,tz:(b.lobby&&f===1&&r.index===2?b.lobby.office:b.front)-.5,pitch:.36,name:b.name+' · '+codeOf(b,f,r)+' 门口'}
}
export function arrive(w,c,prefer=false){
 const a=cellInfo(w,c)
 if(a){
  const {b,f,r}=a
  if(r.kind==='W')return washApproach(w,b,f,r)
  if(r.open&&!prefer)return roomPose(b,f,r)
  return byDoor(b,f,r)
 }
 const b=c.building
 if(b.code==='F'&&w.data.id==='old'){
  const library=w.buildings.find(k=>k.interior)
  const level=library?.levels[c.f-1],cell=level?.cells.find(r=>r.ref===c.id)
  if(cell?.open)return libraryPose(library,c.f-1,cell,prefer)
  if(level)return hallPose(library,c.f-1,cell?.x??library.x,c.n>3?1:-1)
 }
 const entry=w.data.id==='old'&&southPosition(c.id)
 if(entry){
  const {xx:x,yy:h,zz:z,vx,vz}=entry
  const safe=w.safe(vx,vz,4,.38)
  if(safe)return {id:'south_'+c.id,name:b.name+' · '+c.id+' 附近',x,z,h,vx:safe[0],vz:safe[1],tx:x,tz:z,pitch:Math.atan2(h-1.63,Math.hypot(x-safe[0],z-safe[1]))*.86,rank:4}
 }
 let id=b.point
 if(b.code==='P')id=['east','south','court','dining','bikes','east'][c.n-1]
 if(b.code==='XZ')id=['main','clock','stand','sports','office','main'][c.n-1]
 return w.data.points.find(x=>x.id===id)
}
export function groupNames(rows,year){
 const sets=new Map()
 for(let q of rows){
  if(year&&year!==q.year)continue
  let c=locationOf(q.id)
  if(!c||(!c.building.wing&&!southPosition(c.id))||!q.usage)continue
  const key=c.part?q.id.slice(0,-1):q.id
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(q)
 }
 return new Map([...sets].map(([k,l])=>{
  let variants=new Set(l.map(q=>q.usage))
  if(k==='B202'&&l.length===2&&l.some(r=>r.year==='2019 年入学')&&l.some(r=>r.year==='2019 级 · 分班图'))return [k,'高一2班 / 理科2班']
  return [k,variants.size===1?[...variants][0]+(l.every(q=>q.guess)?'？':''):'有 '+variants.size+' 种记录']
 }))
}
export function hangDoorNames(w,scene,names){
 const group=new T.Group()
 group.name='校友标注'
 const positions=[]
 for(let [key,label]of names){
  const a=cellInfo(w,byCode(key))
  if(!a){
   const south=w.data.id==='old'&&southPosition(key)
   if(south)positions.push({key,label,...south,wide:true})
   continue
  }
  const {b,f,r}=a
  if(b.lab){
   const u=r.doors[r.slots.indexOf(byCode(key).n-1)]
   positions.push({label,key,xx:r.endRoom?r.l-.14:u,yy:b.y(f)+3.15,zz:r.endRoom?b.hall:b.front+.135,side:r.endRoom})
   continue
  }
  if(b.modern)continue // 新校区在原三棱牌上直接换字
  if(r.kind==='R'){
    positions.push({label,key,xx:r.x,yy:b.y(f)+3.51,zz:b.F-.18,flip:true})
    continue
  }
  if(r.kind==='P'){
    positions.push({label,key,xx:r.x,yy:b.y(f)+b.H-.228,zz:(b.lobby?b.F:b.front)+.355})
    continue
  }
  let xx=r.kind==='P'||r.kind==='W'?r.x:r.open?r.x-r.w*.5+1.061:r.x-r.w*.344
  positions.push({label,key,xx,yy:b.y(f)+(r.open?2.70:2.79),zz:(b.lobby&&f===1&&r.index===2?b.lobby.office:b.front)+(r.open?.178:.256)})
 }
 // 一张图集分别排版各门牌，合并为一次绘制。动态文字不改变原有建筑和导出的公共模型。
 if(!positions.length)return ()=>{}
 const cv=document.createElement('canvas'),cols=5,cw=392,ch=104
 cv.width=cols*cw;cv.height=ch*Math.ceil(positions.length/cols)
 const ctx=cv.getContext('2d')
 let coords=[],uv=[],faces=[]
 positions.forEach(({label,key,xx:x,yy:y,zz:z,wide,flip,side},i)=>{
  let p=i%cols*cw,v=Math.floor(i/cols)*ch,e=wide?1.72:1.064,h=wide?.416:.289
  ctx.fillStyle='#154f45';ctx.fillRect(p,v,cw,ch)
  ctx.strokeStyle='#f1dea2';ctx.lineWidth=3;ctx.strokeRect(p+6,v+6,cw-12,ch-12)
  ctx.fillStyle='#ffefc9';ctx.font='700 31px Arial';ctx.textAlign='left';ctx.fillText(key,p+15,v+63,106)
  ctx.fillRect(p+125,v+26,2,54)
  ctx.font='650 43px "Microsoft YaHei",sans-serif';ctx.fillStyle='#fffdf0';ctx.textAlign='center'
  const short=Array.from(label).length>10?Array.from(label).slice(0,9).join('')+'…':label
  ctx.fillText(short,p+254,v+66,239)
  const u=(p+1)/cv.width,u1=(p+cw-1)/cv.width,t=1-(v+1)/cv.height,t1=1-(v+ch-1)/cv.height
  uv.push(u,t1,u1,t1,u1,t,u,t)
  const dx=flip?-e/2:e/2
  if(side)coords.push(x,y-h/2,z-dx,x,y-h/2,z+dx,x,y+h/2,z+dx,x,y+h/2,z-dx)
  else coords.push(x-dx,y-h/2,z,x+dx,y-h/2,z,x+dx,y+h/2,z,x-dx,y+h/2,z)
  let k=i*4;faces.push(k,k+1,k+2,k,k+2,k+3)
 })
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshBasicMaterial({map:tex})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces)
 group.add(new T.Mesh(g,mat));scene.add(group)
 return ()=>{scene.remove(group);tex.dispose();mat.dispose();g.dispose()}
}
