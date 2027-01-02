import {oldHalls,labCourt,scienceII} from './dimensions.js'

// 位置编号沿用共创图。一层西侧已经打通，H101 至 H103 都落在同一间食堂。
function room(b,f,index,l,r,label,doors,windows,endRoom=false){
 const x=(l+r)/2,cz=(b.N+(endRoom?b.F:b.front))/2
 const ref=(b.id==='lab1'?'H':'E')+(f+1)+'0'+(index+1)
 const slots=label==='食堂'?[0,1,2]:[index]
 return {key:'r',kind:'L',open:true,ref,index,slots,l,r,w:r-l,x,cx:x,cz,label,short:label,f,wing:b.id,
  doors,windows,endRoom,doorWidth:endRoom?1.78:1.06}
}
function level(b,f,left,cells){
 return {f,y:b.y(f),left,right:b.right,cells,rooms:cells.filter(c=>c.open)}
}
function stair(x,index,dir,label){
 return {x,w:4.36,l:x-2.18,r:x+2.18,index,key:'s',kind:'S',dir,label,short:label}
}
export function labWing(base){
 const {lab1w:a,lab1e:e}=oldHalls
 const {z,depth:d,H}=a,left=labCourt.west,right=e.x+e.width/2
 const x=82.18,F=z+d/2,front=F-2.14,corridorEnd=90.52
 const s={...stair(x,0,1,'楼梯'),rear:true}
 const b={id:'lab1',name:'第一实验楼',group:'lab1',lab:true,x,z,d,H,n:e.floors,width:right-left,
  left,right,corridorEnd,N:z-d/2,F,front,hall:(front+F)/2,B:z+1.55,T:z-2.41,steps:12,stairs:[s],y:f=>base+labCourt.rise+f*H}
 s.store={front:b.N+1.12,left:x+.018,right:s.r-.114}
 // 0269–0271、0805 的门窗列。西段二、三层相邻两扇门之间是分界，室内用途暂按实验室推演。
 const bays=[[56.85,1.04],[59.35,1.96],[61.72,1.09],[64.42,1.12],[67.03,1.92],[73.5,1.04],[75.58,1.85],[77.51,1.03]]
 const doors=[55.47,62.98,70.61,72.11,78.79]
 b.levels=Array.from({length:b.n},(_,f)=>{
  const west=f===3?[{l:left,r:s.l,x:(left+s.l)/2,w:s.l-left,kind:'-',label:'西段屋面'}]:f===0?
   [room(b,f,0,left,s.l,'食堂',doors,bays)]:[
    room(b,f,0,left,63.64,'实验室',doors.slice(0,2),bays.slice(0,3)),
    room(b,f,1,63.64,71.36,'实验室',[doors[2]],bays.slice(3,5)),
    room(b,f,2,71.36,s.l,'实验室',doors.slice(3),bays.slice(5))]
  return level(b,f,f===3?s.l:left,[...west,s,
   room(b,f,3,s.r,corridorEnd,'办公室',[86.38],[[88.826,1.95]]),
   room(b,f,4,corridorEnd,right,f?'大教室':'打印室',[b.hall],[[92.7,3.118],[97.03,3.118],[101.36,3.118]],true)])
 })
 return b
}
export function labIIWing(base){
 const {x,z,width,depth:d,H,floors:n}=scienceII
 const left=x-width/2,right=x+width/2,N=z-d/2,F=z+d/2,front=F-2.52
 const west=stair(x-13.125,0,-1,'西梯'),east=stair(x+13.125,1,1,'东梯')
 const b={id:'lab2',name:'第二实验楼',group:'lab2',lab:true,x,z,d,H,n,width,left,right,N,F,front,
  hall:(front+F)/2,B:front-2.12,T:N+3.41,steps:13,stairs:[west,east],y:f=>base+f*H}
 // 0003、0205。两座圆窗之间为两对门，梯间两侧房间沿用 E 区的四个编号。
 b.levels=Array.from({length:n},(_,f)=>{
  const lab=(i,l,r)=>{
   const mid=(l+r)/2
   return room(b,f,i,l,r,'实验室',[l+1.03,r-1.03],[[mid-2.59,1.29],[mid,2.58],[mid+2.59,1.29]])
  }
  return level(b,f,left,[lab(0,left,west.l),west,lab(1,west.r,x),lab(2,x,east.l),east,lab(3,east.r,right)])
 })
 return b
}
export function labPose(b,f,r,atDoor=false){
 const {endRoom,doors,x,cz:z,ref,label}=r
 const west=!atDoor&&endRoom&&label==='大教室'
 const vx=west?r.r-1.01:atDoor?(endRoom?r.l-1.16:doors[0]):r.l+1.1,vz=west?z-.465:atDoor?b.hall:z
 const tx=west?r.l+.2:atDoor&&!endRoom?vx:r.r-.34,tz=west?vz:atDoor?endRoom?vz:b.front-1:z
 return {id:'slot_'+b.id+'_'+f+'_'+r.index,name:b.name+' · '+ref+' '+label+(atDoor?'门口':''),rank:4,
  x,z,h:b.y(f)+2,vx,vz,tx,tz,fy:b.y(f),pitch:-.091,block:b.id,f,slot:r.index}
}
