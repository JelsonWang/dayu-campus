// 《云游余中》阅览室入口、校园主干道二。正门两侧是整面临街窗，首层没有教室外廊。
// 窗间距按模型已有的梯间和门厅边线分配。临街玻璃与门扇都能双向看通。
import {box,glassPanel,at} from './world.js'
import {barrier} from './storey.js'
const pale='#ebe9e2',base='#65696c',trim='#474e50'
export function readingFront(b){
 const {x,F:z,front,stairs}=b,y=b.y(0),h=b.y(1)-y
 const sill=1.02,top=3.105
 function solid(l,r,depth=.35){
  const u=(l+r)/2,w=r-l
  box(u,y+(h+sill)/2,z,w,h-sill,depth,pale,'cream')
  box(u,y+sill/2,z,w,sill,depth+.016,base,'stone')
  barrier(b,0,u,z,w,depth+.016)
 }
 function window(l,r,n,blind=false){
  const u=(l+r)/2,w=r-l,a=y+sill,v=y+top
  box(u,y+sill/2,z,w,sill,.347,base,'stone')
  box(u,y+(h+top)/2,z,w,h-top,.337,pale,'cream')
  box(u,a,z,w,.057,.391,'#c3c0b7','stone')
  for(const d of [a+.041,v-.01])box(u,d,z,w,.063,.134,trim,'metal')
  for(let i=0;i<=n;i++){
   const end=i===0||i===n
   box(l+w*i/n,(a+v)/2,z,end?.069:.016,top-sill,end?.137:.041,end?trim:'#b7c5c5','metal')
  }
  glassPanel(u,(a+v)/2,z,w,v-a,{tint:'#96b9be'})
  // 窗上方的竹帘。西端靠阳台的一幅放下，门旁保留视线。
  box(u,v-.065,z-.072,w,.131,.083,'#b78d58','wood')
  if(blind){
   box(u,(a+v)/2,z-.096,w-.14,top-sill-.113,.027,'#d8b37b','wood')
   for(let i=1;i<15;i++)box(u,a+i*.134,z-.074,w-.14,.016,.023,'#b88b57')
  }
  barrier(b,0,u,z,w,.35)
 }
 // 两扇门之间的门芯墙与外侧门垛齐平，框和雨篷由门厅生成。
 solid(x-.87,x+.87,.39)
 // 双扇门旁的窄固定玻璃与活动扇同高。
 for(const a of [-1,1])for(const s of [-1,1]){
  const u=x+a*2.149+s*1.044
  glassPanel(u,y+1.448,z,.442,2.716)
  box(u,y+.093,z,.453,.089,.118,trim,'metal')
  barrier(b,0,u,z,.46,.12)
 }
 for(const side of [-1,1]){
  const end=side<0?stairs[0].r:stairs[1].l
  const left=side<0?end:x+5.679,right=side<0?x-5.679:end-4.12 // 东端末跨的黄板窗由 yingEnd 生成
  const bays=side<0?3:2
  for(let i=0;i<bays;i++){
   const l=left+(right-left)*i/bays,r=left+(right-left)*(i+1)/bays
   const a=l+(i===0&&side>0?1.85:.47),c=r-.49
   solid(l,a);window(a,c,Math.round((c-a)/1.35),side<0&&i===0);solid(c,r)
   if(i>0)solidPier(l)
  }
  // 两端梯厅通向阅览室的是常锁的木纹铁门，通行只走中间玻璃门。
  const clear=1.94
  for(const sign of [-1,1]){
   const d=(z-front-clear)/2,p=b.hall+sign*(clear+d)/2
   box(end,y+h/2,p,.204,h,d,pale,'cream')
   box(end,y+sill/2,p,.216,sill,d,base)
   barrier(b,0,end,p,.216,d)
  }
  const head=2.55
  box(end,y+(h+head)/2,b.hall,.204,h-head,clear,pale,'cream')
  barrier(b,0,end,b.hall,.216,clear)
  at(end,b.hall,Math.PI/2,()=>lockedPair(clear,head),y)
 }
 function solidPier(u){
  box(u,y+h/2,z+.153,.316,h,.291,pale,'cream')
  box(u,y+sill/2,z+.156,.326,sill,.312,base,'stone')
 }
 // 西梯口在挑台正下方，阅览室临梯首跨下放竹帘。
 solid(stairs[0].r-.16,stairs[0].r+.16)
}

function lockedPair(width,height){
 const edge='#461c1d',lip='#662420',steel='#988775',half=width/2,h=height-.073
 box(0,height-.03,0,width,.074,.222,edge,'metal')
 box(0,h/2,0,.034,h,.08,'#251516','metal')
 for(const s of [-1,1]){
  const x=s*(half-.06)/2,w=half-.087
  box(s*(half-.031),height/2,0,.074,height,.222,edge,'metal')
  box(x,h/2,0,w,h,.092,s<0?'#842f29':'#7c2924','wood')
  for(const side of [-1,1]){
   // 金属包边、合页和把手两面都能看到，门板不设气窗。
   for(const a of [-1,1]){
    box(x+a*(w-.023)/2,h/2,side*.05,.025,h,.014,lip,'metal')
    box(x,h/2+a*(h-.031)/2,side*.05,w,.032,.014,lip,'metal')
    box(s*(half-.076),h/2+a*.836,side*.064,.025,.131,.033,steel,'metal')
   }
   const handle=s*.106
   box(handle,1.046,side*.054,.063,.25,.017,steel,'metal')
   box(handle,.983,side*.066,.015,.027,.01,'#35241d','metal')
   box(handle,1.106,side*.082,.035,.035,.068,steel,'metal')
   box(handle+s*.057,1.106,side*.113,.148,.025,.029,'#bfad94','metal')
  }
 }
}
