// 保留旧楼的平屋顶与低女儿墙，只有东端梯井挖空，屋面和楼梯间共用一道落地门洞。
import {box,beam,at,sign} from './world.js'
const tile='#efeee8',trim='#dcdbd2',paint='#537066',steel='#b6bebe'
// 0828、0146：东梯通屋面，西侧主屋面只有低分隔墙和靠南的管道架。
export function roofEdge(b){
 const {left,right,N,F}=b,{top:y,split:x,partitionEnd:end}=b.roof
 box(x,y+.36,(end+N)/2,.204,.72,end-N,'#b0ada4','stone')
 box(x,y+.739,(end+N)/2,.236,.044,end-N,'#909087','stone')
 for(const u of [left,right])box(u,y+.481,b.z,.214,.97,b.d,'#b8b5ad','cream')
 box(b.x,y+.492,N,b.width,1.002,.239,'#b9b7b0','cream')
 for(const u of [left+.52,left+3.14,left+6.87,...Array.from({length:10},(_,i)=>left+10+i*4.17)]){
  box(u,y+.054,b.z,.033,.02,b.d-.14,'#666863','tar')
 }
 for(const v of [F-.33,F-.83]){
  box((left+3+x)/2,y+.661,v,x-left-3,.063,.079,'#b3b6b4','metal')
  for(let a=left+3;a<x;a+=4.1)box(a,y+.326,v,.055,.654,.069,steel,'metal')
 }
}
export function roofHouse(b){
 const {s,top:y,door,front,width,height}=b.roof
 const {l,r,x,w}=s
 const z=(front+b.N)/2,d=front-b.N,h=2.39
 const side=(u,v0,v1)=>box(u,y+h/2,(v0+v1)/2,.19,h,v1-v0,tile,'cream')
 side(l,b.N,front)
 for(const k of [-1,1]){
  const end=door+k*width/2
  side(r,k<0?b.N:end,k<0?end:front)
  box(r,y+height/2,end,.223,height,.058,paint,'metal')
 }
 box(r,y+(h+height)/2,door,.19,h-height,width,tile,'cream')
 box(r,y+height,door,.225,.065,width+.072,paint,'metal')
 box(x,y+h/2,front,w+.19,h,.19,tile,'cream')
 box(x,y+h+.064,z,w+.57,.195,d+.404,trim,'cream')
 box(x,y+h+.171,z,w+.24,.04,d+.095,'#787c78','tar')
 box(x,y+h-.078,z,w+.266,.068,d+.085,'#96998e','stone')
 box(x,y+h-.153,door,.91,.075,.18,'#fff8db','light')
 // 小门贴近侧墙前部，外开后仍能看见包边、合页和内外把手。
 at(r+.105,door+width/2,0,()=>{
  const dw=width-.063
  box(dw/2,1,0,dw,1.99,.051,paint,'metal')
  for(const k of [-1,1]){
   for(const u of [.054,dw-.054])box(u,1,k*.03,.067,1.96,.028,'#425c56','metal')
   for(const t of [.052,1.013,1.951])box(dw/2,t,k*.03,dw-.088,.076,.03,'#405b56','metal')
   box(dw-.103,.99,.046*k,.065,.209,.024,steel,'metal')
   box(dw-.151,1,.088*k,.14,.024,.035,'#e0e0d8','metal')
   box(dw-.1,1,.07*k,.028,.035,.055,steel,'metal')
  }
  for(const v of [.22,1.74])box(0,v,0,.047,.143,.06,steel,'metal')
 },y)
 // 屋面平台的短护栏挡住右手下方的梯井，左半侧保留下行口。
 for(let i=0;i<10;i++)box(x+.08+(w/2-.18)*i/9,y+.52,b.B+.039,.036,1.042,.046,'#64645e','metal')
 for(const t of [.53,1.03])beam([x+.036,y+t,b.B+.039],[r-.085,y+t,b.B+.039],t<1?.021:.045,t<1?'#60625d':'#554641','metal',8)
 sign('屋面',x-.96,y+1.65,front-.103,.65,.29,'#fffef5','#346557',Math.PI,'sans')
}
