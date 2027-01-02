import {W,at,pad,mark,zone,box,block,stair,beam,wall,sign,shadow} from '../world.js'
import {PI,rng} from '../data.js'
import {arch,steps} from '../architecture.js'
import {tree} from '../landscape.js'
import {publicBoard} from '../campusDetails.js'
import {petalLamp} from '../fitness.js'
import {dormRows} from '../newPlan.js'
import {milk,terra,granite,brass,iron,pane,sheet,grille,glazedDoor,whiteEaves,roundPillar,shrubBorder,overhead} from './forms.js'
import {dutyCorner} from './hall.js'

const base=4.21,rise=3.53,top=base+5*rise,d=6.928
const shade=['#95adba','#b8c4ce','#a5b6c0','#8ca2af','#abb7be','#c1c7c6']
// 原来的排次只用于平面和旧落脚点。两块实拍楼号按相邻道路、坡下车场和食堂方向估位。
export const towerLabels=[{row:0,end:-1,label:'6栋'},{row:3,end:1,label:'学生宿舍③'}]
function wing(w,front,rnd,open){
 const n=Math.floor((w-2)/3.735),pitch=(w-1.4)/n
 box(0,base-.116,d+.132,w+.46,.319,.424,'#837971')
 for(const s of [-1,1])box(s*(w+(open?10:0))*.25,.434,d+.062,(w-(open?10:0))*.5,.298,.154,'#635d57','stone')
 for(let i=0;i<n;i++){
  const x=(i+.5-n*.5)*pitch
  const vent=(i%3===0&&i!==0&&i!==n-1)
  if(!open||Math.abs(x)>6.37){
   const wide=vent?1.514:2.414
   if(vent)grille(x,2.3,d+.16,wide,2.292)
   else pane(x,2.252,d+.068,wide,2.214,{color:'#8c9993',frame:'#89817a',grill:true})
   box(x,.923,d+.178,wide+.397,.139,.348,granite,'stone')
  }
  const offset=vent?-.453:0
  const edge=2.521
  if(i)box(x-pitch*.5+offset,base+rise*2,d+.046,.109,rise*4-.093,.187,milk)
  for(let f=0;f<5;f++){
   const y=base+f*rise
   if(vent){
    const u=x-.381
    sheet(u,y+rise/2,d+.04,1.697,rise,milk)
    grille(u,y+1.94,d+.072,1.482,2.74)
    if(f<4)box(u+.841,y+1.765,d+.098,.089,3.541,.157,milk)
   }else{
    const color=shade[Math.floor(rnd()*shade.length)]
    pane(x,y+1.938,d+.027,f===4?2.3:edge,f===4?1.958:2.159,{frame:milk,open:rnd()<.049,lit:rnd()<.113,color})
   }
  }
 }
 if(front){
  const h=base-.274
  pad(0,d+1.1,12.6,4.646,.102,'#cbc9c1','terrazzo')
  box(0,base-.249,d+1.42,12.219,.568,3.117,granite)
  box(0,base+.024,d+1.401,12.462,.18,3.242,'#92867b')
  if(open){
   pad(0,d-3.25,10.021,6.69,.089,'#d2cfc9','terrazzo')
   at(0,d,0,dutyCorner)
  }else{
   glazedDoor(0,d+.148,4.603,3.371,4)
   for(const s of [-1,1])pane(s*4.172,2.218,d+.082,1.461,2.535,{grill:true,frame:'#85817d'})
  }
  for(const s of [-1,1])roundPillar(4.727*s,d+2.412,h-.103,.274)
  shadow(0,d+1.42,14.8,6.851,.576,.111)
 }
}
function tower(hall,label,tight){
 const half=hall?2.724:2.298,brickSide='#a55040'
 box(0,base+(top-base)*.5,.018,half*2+1.724,top-base,.136,terra,'brick')
 box(0,top-.627,.068,half*2+1.568,1.266,.227,milk,'cream')
 for(const s of [-1,1]){
  box(s*half,base+(top-base)*.5+.247,1.104,.825,top-base+.497,2.488,brickSide,'brick')
  box(s*half,top+.374,1.067,1.146,.462,2.59,milk)
 }
 for(let f=0;f<5;f++){
  const y=base+rise*f
  box(0,y+.084,1.139,2*half+.28,.414,2.218,milk)
  pane(0,y+1.557,.143,1.064,2.49,{color:'#8ba0ac',lit:f===1})
  const color='#b7b1a8'
  {
   const z=2.062
   box(0,y+1.32,z,half*2-.512,.082,.074,color,'stainless')
   box(0,y+.365,z,half*2-.512,.052,.054,color,'stainless')
   const m=Math.ceil((2*half-.682)/.169)
   for(let i=1;i<m;i++)box((2*half-.754)*(i/m-.5),y+.839,z,.029,.976,.029,color,'metal')
  }
 }
 box(0,top+.81,.382,2*half+1.387,1.016,4.066,milk,'cream')
 box(0,top+1.357,.376,2*half+1.78,.197,4.474,milk)
 for(const s of [-1,1])box(half*.791*s,top+1.965,.459,.457,1.086,2.968,milk)
 box(0,top+2.596,.408,half*2+2.733,.42,5.424,milk)
 box(0,top+2.842,.408,half*2+2.577,.086,5.326,'#a9a8a4')
 if(label==='学生宿舍③'){
  box(3.871,(base+top)/2,1.06,2.236,top-base,2.522,brickSide,'brick')
  for(const [j,ch] of [...label].entries())sign(ch,3.849,17.55-j*2.474,2.351,1.247,1.209,brass,'',0,'sans')
 }
 if(hall){
  const recess=tight?1.32:2.35,w=6.296
  box(0,3.82,recess/2,w,1.319,recess+.154,granite)
  for(const s of [-1,1])wall(s*2.691,recess/2,.94,recess,3.228,granite)
  const raised=label==='学生宿舍③',step=raised?.671:0
  if(raised){
   box(0,step*.5,recess/2,4.456,step+.086,recess+.041,'#b5b2ac','stone')
   stair(0,recess/2,4.421,recess,step,step)
   steps(0,recess+.808,4.434,1.622,step,5,0,'#b1aea7')
   for(const s of [-1,1]){
    const u=s*2.236
    beam([u,.144,recess+1.612],[u,step+.171,recess],.12,granite,'stone',4)
    block(u,recess+.81,.164,1.62,.978)
   }
  }
  glazedDoor(0,.211,1.983,2.462,2,raised?'#9a9e9d':'#99434b',step+.076)
  if(raised)for(let i=-6;i<=6;i++)sheet(i*.143,step+1.722,.385,.026,1.594,'#c9cfc9')
  if(label==='6栋'){
   sign(label,0,3.858,recess+.108,1.187,.872,milk,'#923456',0,'sans')
  }
 }else{
  glazedDoor(0,.19,1.963,2.811,2,'#8e655c')
  overhead(0,1.031,0,3.78,3.285)
 }
}
export function residences(){
 const keep=W.rand
 W.rand=rng(12311)
 for(const [row,[x,z,width]] of dormRows.entries())at(x,z,0,()=>{
  W.part='学生宿舍 · '+(row===6?'第六排西楼':'第'+(row===7?7:row+1)+'排')
  const w=width-3.842,open=row===1
  zone('res',0,0,width,d*2,top)
  mark(0,0,width,d*2,'#c27d6b',4,.5)
  box(0,base+rise*2,0,w,rise*4,2*d,terra,'brick')
  box(0,top-rise*.5,0,w,rise,2*d,milk,'cream')
  box(0,top-rise,0,w+.5,.198,2*d+.485,milk)
  whiteEaves(w,2*d,top)
  if(open){
   // 正面敞开公共门厅，左边留出值班窗的进深，后侧只接一段短廊。
   const infill=(l,r,front=d,back=-d)=>wall((l+r)/2,(front+back)/2,r-l,front-back,base,granite)
   infill(-w/2,-8.112)
   infill(-8.112,-5,d,d-.237)
   infill(-8.112,-5,.358)
   infill(-5,1.081,d-6.528)
   infill(1.081,3.856,d-12.613)
   infill(3.856,5,d-6.528)
   infill(5,w/2)
  }else wall(0,0,w,d*2,base,granite)
  for(const s of [-1,1]){
   at(s*w/2,0,s*PI/2,()=>{
    const label=towerLabels.find(p=>p.row===row&&p.end===s)?.label
    tower(!!label||row%3!==1,label,row===6||row===7)
   })
   at(0,0,s>0?0:PI,()=>wing(w,s>0,W.rand,s>0))
  }
  for(const s of [-1,1]){
   const n=(w-17)/2
   shrubBorder(s*(n/2+7.4),d+1.361,n,1.308,.552,row%2?'#657938':'#715942')
  }
  for(let u=-w/2+6;u<w/2-1;u+=12.687){
   if(Math.abs(u)<7)continue
   tree(u,d+3.923,5.814)
   if(Math.abs(u-2.411)>6)petalLamp(u-2.411,d+3.202,4.178)
  }
 })
 W.rand=keep
 // 6 栋端墙和长楼之间的低门厅。从食堂望向生活区，拱形玻璃门朝向广场。
 at(-33.7,-321.221,-PI/2,()=>{
  W.part='生活区公共门厅'
  wall(0,-6.485,18.356,12.971,6.971,terra,'brick')
  box(0,8.282,-6.485,18.356,2.622,12.971,milk,'cream')
  mark(0,-6.485,18.356,12.971,'#c17a65',4,.45)
  at(0,-6.485,0,()=>whiteEaves(18.36,12.97,9.576))
  for(const x of [-8.317,8.317])box(x,3.534,.362,1.646,7.012,.939,terra,'brick')
  glazedDoor(0,.24,5.731,4.205,6)
  sheet(0,4.644,.35,5.684,1.08,'#384d5c')
  arch(0,.427,2.863,4.158,5.432,.105,terra,'trim',.11,.982)
  for(const x of [-5.925,5.925])pane(x,3.372,.04,1.027,5.438,{grill:true})
  for(let i=-3;i<=3;i++)pane(1.991*i,8.254,.033,1.245,1.698)
  for(const s of [-1,1])at(s*9.178,-6.485,s*PI/2,()=>{
   for(const x of [-4.554,-1.518,1.518,4.554]){
    for(const y of [1.956,4.969])pane(x,y,.027,1.864,2.382,{grill:y<2})
    pane(x,8.27,.056,1.759,1.598)
   }
  })
  at(0,-12.975,PI,()=>{
   for(const x of [-7,-3.5,0,3.5,7]){
    for(const y of [2.123,5.182,8.206])pane(x,y,.034,2.209,y>7?1.39:2.216,{grill:y<3})
   }
  })
  for(const s of [-1,1])shrubBorder(s*6.792,1.879,4.717,1.59,.529)
 })
 for(const [x,z,a] of [[-33.773,-294.506,-1.65],[-54.091,-331.23,0],[-18,-290.737,0]])at(x,z,a,publicBoard,.087)
}
