import * as T from 'three'
import {sculpt} from '../people/sculpt.js'
import {stations} from '../stationSites.js'
import {weathers} from '../atmosphere.js'
import {timeText} from '../sunlight.js'

export function stationReadings(a){
 const weather=weathers[a.weather]||weathers.sunny
 const season='春夏秋冬'[a.season??0]
 return [season+'季   '+weather,'校园时间 '+timeText(a.minute),'日出 '+timeText(a.rise),'日落 '+timeText(a.set)]
}

function board(root,x,h,w,wide){
 const cv=document.createElement('canvas')
 cv.width=wide?448:294;cv.height=240
 const ctx=cv.getContext('2d')
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false})
 mat.userData.free=true
 const display=new T.Mesh(new T.PlaneGeometry(w-.062,h-.06),mat)
 display.position.set(x,1.35,.1505)
 root.add(display)
 let minute,weather,season,rise,set
 function paint(a){
  if(minute===a.minute&&weather===a.weather&&season===a.season&&rise===a.rise&&set===a.set)return
  ;({minute,weather,season,rise,set}=a)
  const lines=stationReadings(a)
  ctx.fillStyle='#201c20';ctx.fillRect(0,0,cv.width,240)
  ctx.textBaseline='middle';ctx.textAlign='center'
  for(let i=0;i<4;i++){
   ctx.fillStyle=i<2?'#ff5c4a':'#f03a2c'
   ctx.font=(i===0?'bold 47':'600 41')+'px "Microsoft YaHei",sans-serif'
   ctx.fillText(lines[i],cv.width/2,32+i*59,cv.width-22)
  }
  ctx.fillStyle='rgba(15,8,6,.67)'
  for(let j=0;j<cv.width;j+=4)ctx.fillRect(j,0,1,240)
  for(let j=0;j<240;j+=4)ctx.fillRect(0,j,cv.width,1)
  tex.needsUpdate=true
 }
 paint({minute:1014,rise:367,set:1102})
 return paint
}

export function observatory(site='old'){
 const {root,joint,mesh,curve,finish}=sculpt(),wide=site==='old'
 const white='#eeefea',edge='#d8dcd9',dark='#556064',gray='#aeb7b9',base='#838e92'
 const x=stations[site].displaySide*stations[site].span/2,b=-x
 const box=(u,y,z,w,h,d,c,rx=0,ry=0,rz=0,p=root)=>mesh(p,new T.BoxGeometry(w,h,d),c,u,y,z,rx,ry,rz)
 const cyl=(u,y,z,r,h,c,n=16,p=root)=>mesh(p,new T.CylinderGeometry(r,r,h,n),c,u,y,z)
 const bar=(a,v,r,c,n=6)=>curve(root,c,r,[a,v],n)
 // 两校实拍都采用立柱，双层百叶箱下是四根斜撑。
 cyl(b,.448,0,.115,.896,white)
 cyl(b,.891,0,.147,.034,gray)
 for(let i of [-1,1])for(let s of [-1,1])
  bar([b+i*.075,.893,s*.078],[b+i*.246,1.142,s*.216],.019,base,2)
 box(b,1.14,0,.682,.058,.637,edge)
 box(b,1.495,0,.552,.68,.521,'#4a504e')
 for(let t of [-1,1]){
  for(let s of [-1,1])box(b+.306*t,1.478,s*.284,.05,.649,.051,edge)
  for(let i=0;i<13;i++){
   let y=1.185+i*.047
   box(b,y,.3*t,.58,.02,.083,white,t*.53)
   box(b+.32*t,y,0,.083,.02,.536,white,0,0,-t*.53)
  }
 }
 for(const y of [1.23,1.64])box(b-.303,y,.322,.026,.071,.023,gray)
 box(b+.304,1.442,.316,.034,.088,.029,base)
 box(b,1.793,0,.673,.045,.637,edge)
 for(let u of [-.283,.283])for(let z of [-.26,.26])cyl(b+u,1.85,z,.012,.102,dark,8)
 box(b,1.907,0,.8,.024,.763,white)
 box(b,1.889,0,.76,.012,.726,gray)
 // 显示屏背后单杆、盘线、承雨筒上口和抱箍。
 const w=wide?1.155:.741,h=.608
 cyl(x,1.747,0,.043,3.494,edge)
 cyl(x,.052,0,.078,.092,gray)
 box(x,1.35,.083,w,h,.132,edge)
 box(x,1.35,.149,w-.051,h-.049,.002,'#2b2729')
 for(let j=0;j<3;j++)curve(root,'#373d42',.006,[[x-.076,1.103,.022],[x-.05,.981-j*.019,.071],[x+.017,.98-j*.017,.08],[x+.061,1.11,.033]],10)
 for(let y of [1.128,1.572,1.77,3.394])cyl(x,y,0,.056,.041,base)
 const u=x+.406
 box(x+.229,1.789,0,.509,.036,.109,gray)
 bar([x,1.68,0],[u,1.786,0],.011,gray)
 cyl(u,2.055,0,.116,.498,'#cdd4d6',32)
 for(let y of [1.822,1.85,2.26,2.292])cyl(u,y,0,.124,.014,base,32)
 cyl(u,2.305,0,.105,.002,'#4e595b',32)
 for(let i=0;i<8;i++)box(u+.116*Math.sin(i*Math.PI/4),2.056,.116*Math.cos(i*Math.PI/4),.006,.38,.005,i%2?white:gray)
 // 老站视频顶部出画，按另一处校园站补全风向标与风杯。
 box(x,3.34,0,1.34,.045,.068,gray)
 for(const s of [-1,1]){
  const t=x+s*.588
  cyl(t,3.397,0,.034,.096,dark)
  cyl(t,3.483,0,.011,.12,base)
  curve(root,dark,.004,[[x,3.326,0],[x+s*.23,3.277,0],[t,3.348,0]],8)
 }
 const rotor=joint(root,x+.588,3.541,0),vane=joint(root,x-.588,3.54,0)
 cyl(0,0,0,.019,.042,dark,12,rotor)
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3
  box(.074*Math.cos(a),0,-.074*Math.sin(a),.15,.012,.009,dark,0,a,0,rotor)
  const cup=new T.SphereGeometry(.043,10,8,0,Math.PI)
  mesh(rotor,cup,dark,.139*Math.cos(a),0,-.139*Math.sin(a),0,a,0)
  mesh(rotor,new T.CircleGeometry(.043,10),'#313b41',.139*Math.cos(a),0,-.139*Math.sin(a),0,a+Math.PI,0)
 }
 box(0,0,0,.384,.012,.014,dark,0,0,0,vane)
 box(-.148,.025,0,.126,.078,.009,dark,0,0,-.25,vane)
 box(.172,0,0,.056,.022,.02,base,0,0,0,vane)
 finish()
 root.name=wide?'校园气象站 · 双层百叶箱与宽屏':'校园气象站 · 双层百叶箱与窄屏'
 rotor.name='风速杯';vane.name='风向标'
 const paint=typeof document==='undefined'?()=>{}:board(root,x,h,w,wide)
 let turn=0,last
 function update(a,t,still){
  paint(a)
  if(!still){
   const speed=1.15+2.5*(a.overcast||0)+3*(a.rain||0)
   if(last!=null)turn+=Math.min(.25,Math.max(0,t-last))*speed*(1+.2*Math.sin(t*.57))
   rotor.rotation.y=turn
   vane.rotation.y=.49+.3*Math.sin(.33*t)+.093*Math.cos(t*1.7)
  }
  last=t
 }
 return {root,rotor,vane,update}
}

export function localStation(scene,site){
 const {x,z,y,yaw}=stations[site]
 let model
 const range=p=>(p.x-x)**2+(p.z-z)**2
 return {
  active:p=>p.ground&&range(p)<26**2&&Math.abs(p.y-y)<21,
  frame(p,t,a,still){
   let d=range(p)
   if(d>112**2){if(model)model.root.visible=false;return}
   if(!model){
    model=observatory(site)
    model.root.position.set(x,y,z);model.root.rotation.y=yaw
    scene.add(model.root)
   }
   model.root.visible=true
   if(d<34**2)model.update(a,t,still)
  }
 }
}
