import {at,box,face} from './world.js'
import {PI} from './data.js'

const tile='#f3f3f0',frame='#606d6e',aluminium='#bfc4bf',glass='#80a7b6'
function pane(w,lo,hi,z,n=3){
 const a=-w/2,b=w/2,y=(lo+hi)/2
 face([[a,lo,z],[a,hi,z],[b,hi,z],[b,lo,z]],glass,'clearPane')
 for(let i=0;i<=n;i++)box(a+i*w/n,y,z,.051,hi-lo+.04,.071,frame,'metal')
 for(const v of [lo,hi-.466,hi])box(0,v,z,w+.065,.054,.076,frame,'metal')
}
// 玻璃只占一层薄面。洞口周围的砌体、窗台和竖框分别成形，转台和校道之间可双向看通。
export function stairWindow(b,s,bottom,height){
 const bay=b.id==='li',wide=b.id==='guang'
 const w=s.w-.126,z=b.N,x=s.x
 const depth=bay?1.25:wide?.796:.22
 const width=bay?3.574:wide?2.129:s.w-.91
 const lo=bottom+.796,hi=Math.min(bottom+2.816,bottom+height-.225)
 const mid=(lo+hi)/2,t=bottom+height
 at(x,z,0,()=>{
  const v=.13-depth/2,q=.13-depth
  box(0,(bottom+lo)/2,v,w,lo-bottom+.008,depth,tile,'cream')
  box(0,(t+hi)/2,v,w,t-hi+.008,depth,tile,'cream')
  for(let j of [-1,1])box(j*(w+width)/4,mid,v,(w-width)/2,hi-lo,depth,tile,'cream')
  box(0,lo-.041,v-.04,width+.18,.089,depth+.136,'#d3d2c8','stone')
  box(0,hi+.024,q,width+.144,.092,.135,aluminium)
  // 图书馆的玻璃在外侧折窗。平台这一层只砌窗洞，保留临窗护栏。
  if(b.id==='library'){
   for(const k of [-1,1])box(k*width/2,mid,q,.049,hi-lo,.095,aluminium)
  }else if(bay){
   const a=1.166,d=.609,m=width/2-a
   pane(a*2,lo,hi,q,2)
   for(const k of [-1,1]){
    at(k*(a+m/2),q+d/2,-k*Math.atan2(d,m),()=>pane(Math.hypot(m,d),lo,hi,0,1))
    box(k*width/2,mid,q+d/2,.045,hi-lo,d,tile)
   }
  }else pane(width,lo,hi,q+.065,wide?3:4)
  for(const k of [-1,1])box(k*(width/2-.052),lo+.168,.185,.044,.357,.041,frame,'metal')
  box(0,lo+.336,.185,width,.058,.051,frame,'metal')
 })
}

// 丽泽楼二楼办公室上的三圆窗，内外共用一道窗洞和玻璃，砌体只填到圆边。
export function circleWindows(b,y){
 const z=b.lobby.porch.front-.494,mid=y+1.82,r=1.01,inner=.947,stucco='#eeede7'
 // 圆角和周围矩形用同一平面的抹灰面，避免每块墙脚单独变暗。
 const wall=(x,w,lo,hi)=>{
  const l=x-w/2,u=x+w/2
  for(const v of [z+.05,z+.494])face([[l,lo,v],[u,lo,v],[u,hi,v],[l,hi,v]],stucco)
 }
 const side=b.lobby.porch.shoulder
 for(const j of [-1,1])wall(b.x+j*(side+4.95)/2,side-4.95,y,y+b.H)
 for(const k of [-1,0,1]){
  const x=b.x+k*3.3
  wall(x,3.3,y,mid-r);wall(x,3.3,mid+r,y+b.H)
  for(const j of [-1,1])wall(x+j*(1.65+r)/2,1.65-r,mid-r,mid+r)
  const pt=(a,size,v)=>[x+size*Math.cos(a),mid+size*Math.sin(a),z+v]
  const edge=(a,v)=>pt(a,r/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),v)
  for(let i=0;i<40;i++){
   const a=i*PI/20,c=(i+1)*PI/20
   for(const v of [.05,.494]){
    face([pt(a,r,v),edge(a,v),edge(c,v),pt(c,r,v)],stucco)
    const t=v<.2?v-.019:v+.019
    face([pt(a,inner,t),pt(a,r,t),pt(c,r,t),pt(c,inner,t)],aluminium)
   }
   face([pt(a,inner,.03),pt(c,inner,.03),pt(c,inner,.514),pt(a,inner,.514)],'#838f8c')
   face([[x,mid,z+.33],pt(a,inner,.33),pt(c,inner,.33)],k===0?'#74b9ad':'#90b4c4','clearPane')
  }
  for(let j=-5;j<=5;j++){
   const p=j*.169,span=2*Math.sqrt(inner*inner-p*p)
   box(x,mid+p,z+.512,span,.016,.022,'#64554a','metal')
   if(j%2===0)box(x+p,mid,z+.529,.023,span,.032,'#736657','metal')
  }
  // 全景可见窗格分两层，内层铝框和外层铁网在侧视时有间隔。
  for(const side of [-1,1]){
   box(x+side*.577,mid,z+.352,.064,1.502,.067,aluminium,'metal')
   box(x,mid+side*.617,z+.352,1.441,.055,.067,aluminium,'metal')
  }
  box(x,mid-.041,z+.352,1.891,.078,.067,'#513e31','metal')
  box(x,mid,z+.352,.073,1.896,.067,'#574839','metal')
  // 圆窗下的雨痕以左窗最明显，收在墙面内，保留窗洞的通透性。
  for(const [i,dx] of [-.14,-.045,.035,.108].entries()){
   const top=mid-r+.009,len=[.25,.69,.54,.18][i]*(k===-1?1:.48)
   const u=x+dx,v=z+.498
   face([[u-.047,top,v],[u+.045,top,v],[u+.017,top-len,v],[u-.011,top-len*.87,v]],i===1?'#beb7a8':'#d7d1c4')
  }
 }
}
export function frontStairWindow(x,y,z,w,h){
 const a=w*.324,lo=y+.841,hi=y+h-.308
 const fill=(x,t,lo,hi)=>box(x,(lo+hi)/2,z+.134,t,hi-lo,.473,'#b3624e','brick')
 fill(x,w,y,lo);fill(x,w,hi,y+h)
 for(const k of [-1,1])fill(x+k*(w/2+a)/2,w/2-a,lo,hi)
 at(x,z,0,()=>pane(a*2,lo,hi,.329,3))
}
