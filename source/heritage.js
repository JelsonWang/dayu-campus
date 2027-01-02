import {W,random as R,choose,loc,pos,at,mark,polyMark,lineMark,block,curb,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,wall,zone,floorplan,stair} from './world.js'
import {TAU,PI,D,clamp,mix,rng} from './data.js'
import {tree,smallTree,planter,hedge,bench,flowerbed,lamp} from './landscape.js'
import {glass,windowRow,paneDoor,pitched,centreArch,centreArchRadius,archWindow,ivory,white,red,brick,blue,tile,gold,roof,iron,footing} from './architecture.js'
import {oldHalls,labCourt,scienceII,schoolAxis,diningFront,gateHouse} from './dimensions.js'
import {cooling} from './details.js'
import {inscription} from './art/inscription.js'
import {labScript} from './art/oldPlaques.js'
import {labInterior} from './labInterior.js'
import {landing} from './school.js'
import {firstRise} from './decks.js'
import {barrier} from './storey.js'
const shade='#99998d',emboss='#a2a09c',edge='#696b69',full='#f3f2ed',deep='#5d605a',warm='#d9cbbd'
function roundOpening(x,y,z,r){
 item('cyl26_1','flat',shade,loc(x,y,z),[r+.081,.061,r+.081],0,[W.s,0,W.c])
 item('cyl26_1','flat','#497a73',loc(x,y,z+.029),[r,.058,r],0,[W.s,0,W.c])
 for(let j=-1;j<=1;j++)box(x+j*r*.54,y,z+.075,.048,2*r*(j?.84:1),.052,ivory)
}
function rail(x,y,z,w,round=false){
 let h=round?.367:.954
 box(x,y+h/2,z,w,h,.204,full,'cream')
 box(x,y+h,z,w,.068,.24,'#c7c6bb')
 if(round){
  for(let j=0;j<3;j++)box(x,y+.543+j*.245,z,w,.05,.092,'#969a94','metal')
  const count=Math.ceil(w/1.86)
  for(let j=0;j<=count;j++)box(x+(j/count-.5)*(w-.13),y+.694,z,.058,.731,.06,iron,'metal')
 }
}
export function labII(){
 const b=W.buildings.find(q=>q.id==='lab2')
 W.part=b.name
 labInterior(b)
 for(const s of b.stairs)for(let f=0;f<b.n;f++)landing(b,s,f)
 for(let f=0;f<b.n;f++){
  for(const k of [-1,1])for(const dx of [10.94,15.951,25.245])barrier(b,f,b.x+k*dx,b.z+6.927,.302,.342)
  if(f)barrier(b,f,b.x,b.F-.074,b.width,.25)
 }
 const {x,z,width:w,depth:d,H,floors:n}=scienceII,h=n*H
 at(x,z,0,()=>{
  W.part='第二实验楼'
  zone('lab2',0,0,w,d,h+.73)
  floorplan(w,d,0,0,'#ad9e87');footing(w,d)
  for(let j=0;j<n;j++){
   let y=H*j
   if(j){
    for(let k of [-1,1]){
      rail(k*20.471,y,6.927,10.18)
      for(let q=0;q<3;q++)box(k*(16.262+q*3.162),y+.528,7.04,.271,.388,.127,'#babdb3')
    }
    rail(0,y,6.917,21.818)
   }
   box(0,y-.061,7.061,w,.197,.164,full,'cream')
   box(0,y-.113,6.969,w,.072,.212,shade)
   for(let k of [-1,1])for(let dx of [10.94,15.951,25.245])box(k*dx,y+H/2,6.927,.302,H,.342,white,'cream')
  }
  for(let k of [-1,1]){
   let u=k*13.125
   wall(u,8.529,3.697,.273,h+.36,'#edece5')
   for(const s of [-1,1])wall(u+s*1.765,7.712,.163,1.691,h+.355,'#edece5')
   for(let j=1;j<n;j++)box(u,H*j+.067,7.744,4.83,.205,1.54,full)
   wall(u-k*2.17,8.29,1.136,.746,h+.348,full)
   box(u,h+.51,7.638,5.015,.305,4.095,full)
   box(u,h+.688,7.628,4.783,.094,4.011,shade)
   for(let j=1;j<4;j++){
     let y=H*j
     roundOpening(u,y+1.997,8.705,.672)
     // 第二实验楼全景的梯间绕角绿窗。从圆窗旁边沿外墙折回走廊。
     const corners=[[1.83,8.77],[2.92,8.49],[3.64,7.83],[3.88,6.89]]
     for(let t=1;t<corners.length;t++){
      const [a,b]=corners[t-1],[c,d]=corners[t]
      seg([u+k*a,b],[u+k*c,d],w=>{
       box(0,y+2.002,0,w+.02,2.539,.096,'#449378','glass')
       for(const v of [-.5,0,.5])box(v*w,y+2.002,0,.047,2.59,.15,'#407566','metal')
       for(const v of [.736,2.58,3.27])box(0,y+v,0,w,.058,.147,'#8fb8a7','metal')
       for(const v of [.626,3.377])box(0,y+v,0,w+.08,.174,.28,white,'cream')
      })
     }
     box(u-k*2.074,y+.217,7.876,2.96,.419,1.907,full)
     box(u-k*2.549,y+H*.485,8.517,1.421,H*.623,.233,'#728483','glass')
   }
   wall(k*17.68,8.597,15.925,.31,2.88,'#cfcfc6','cream')
   // 压顶和砖缝随东侧矮墙定位，观测场移动时不另叠一堵墙。
   box(k*17.68,2.982,8.612,15.972,.208,.438,k>0?'#973c33':'#876052')
   if(k>0){
    for(let i=0;i<25;i++)box(9.94+i*.646,1.51,8.757,.012,2.74,.012,'#b7bab4')
    for(let i=0;i<102;i++){
     const a=9.8+i*.156
     beam([a,3.004,8.87],[a,3.16,8.482],.061,i%3?'#b6483b':'#a74034','flat',7,.055)
    }
   }
   for(let i=0;i<4;i++)box(k*(10.054+i*4.179),1.425,8.828,.287,2.85,.28,'#dfded5')
   for(let p of [3.196,6.906]){
    let xx=k*p
    wall(xx,9.181,.58,.548,3.743,'#d1dcdf','cream')
    for(let i=0;i<3;i++)box(xx,.897+i*.975,9.19,.605,.074,.578,iron)
   }
   if(k>0)box(k*13.254,1.648,8.86,1.8,.986,.135,'#708584')
   cyl(k*12.321,7.38,8.744,.053,14.682,'#caccc5','metal',.053,8)
  }
  box(0,3.842,7.313,14.379,.303,4.886,'#9caeb8','metal')
  for(let i=-6;i<=6;i++)box(i*1.155,4.018,7.313,.065,.083,4.897,'#d9dedf','metal')
  for(const s of [-1,1])box(s*7.114,3.855,7.313,.148,.332,4.902,'#d2d5d0','metal')
  box(0,4.109,9.617,14.498,.223,.407,'#e8e5db')
  box(0,8.007,7.058,10.81,1.421,.249,full)
  sign('第二实验楼',0,8.129,7.211,6.896,1.183,'#392b28')
  box(0,h+.007,0,w+.799,.465,d+.794,full,'cream')
  box(0,h+.273,0,w-.22,.102,d-.196,'#6c6a68','tar')
  for(let k of [-1,1]){
   box(k*(w/2-.036),h+.399,0,.175,.459,d+.05,'#797671')
   box(0,h+.399,.5*d*k,w,.395,.187,'#777471')
   box(0,h+.608,.5*d*k,w+.12,.047,.251,'#aaa9a0')
   // 0955–0958。两处凸出的梯间各有三层成对格窗，底层留浅色封板。
   const u=k*13.183
   wall(u,-7.949,5.181,2.17,h-.096,full,'cream')
   wall(u+k*2.733,-7.965,.383,2.411,h+.386,full,'cream')
   box(u,2.711,-9.066,4.91,1.581,.096,'#bfbcb4','concrete')
   for(const side of [-1,1]){
    const cx=u+side*1.279
    box(cx,3.865,-9.07,.356,.244,.081,'#46423f','metal')
    for(let j=1;j<n;j++){
     const v=H*j+1.673
     box(cx,v,-9.073,2.113,1.597,.096,'#556a67','glass')
     for(let i=-2;i<=2;i++)box(cx+i*.367,v,-9.139,.029,1.605,.047,'#c0c0b6','metal')
     for(let i=-2;i<=2;i++)box(cx,v+i*.387,-9.14,2.153,.032,.048,'#c0c0b6','metal')
    }
   }
   for(let j=1;j<n;j++)box(u,H*j+.846,-9.14,4.94,.104,.3,'#c4c1b9','stone')
   box(u,h+.036,-8.103,5.981,.426,2.655,full)
   box(u,h+.312,-8.106,5.913,.081,2.563,'#62625d','tar')
   box(u,h+.396,-9.42,5.937,.416,.143,edge)
  }
  // 立管从屋顶越过女儿墙，下口转向外墙。
  for(const px of [-1.84,-21.52]){
   cyl(px,h*.789,-7.49,.118,h*.506,'#e2e1da','metal')
   for(const [y,v] of [[h*.536,-7.09],[h*1.042,-5.89]])
    beam([px,y,-7.49],[px,y,v],.118,'#e2e1da','metal')
  }
  // 楼后整条钢灰色雨棚，头尾均缩进山墙。底下留出连续的水泥通道。
  const span=w-5.18
  pad(0,-10.5,w,7,.087,'#b7b4ac','concrete')
  box(0,3.026,-10.315,span,.132,2.495,'#5e6d78','metal')
  for(let i=-64;i<=64;i++)box(i*span/129,3.111,-10.315,.044,.046,2.51,'#87929a','metal')
  for(let i=-5;i<=5;i++){
   const u=i*4.355
   const anchor=Math.abs(i)===3?-9.02:-7.06
   beam([u,3.003,-11.37],[u,3.799,anchor],.039,iron)
   box(u,3.022,(-11.37+anchor)/2,.091,.112,11.37+anchor,iron,'metal')
  }
  for(let k of [-1,1])box(k*18.966,h+.38,6.946,11.625,.166,.371,'#606660')
  for(let i=0;i<3;i++)box(0,.12-i*.044,9.778+i*.506,13.727,.221,.697,'#aba59b','stone')
 })
}
// 第一实验楼的挑檐朝南。西段开敞外廊三层，第四层从楼梯间向东延伸。
export function labI(){
 const b=W.buildings.find(q=>q.id==='lab1'),s=b.stairs[0]
 W.part='第一实验楼'
 // 外墙与门廊沿台基抬起。梯井由楼层的绝对标高生成，避免把台阶高度加两遍。
 at(0,0,0,()=>labExterior(b,s),labCourt.rise)
 labInterior(b)
 for(let i=0;i<b.n;i++)landing(b,s,i)
 labStore(b,s)
 const tread=(x,z,w,d,h)=>{
  box(x,h/2,z,w,h,d,'#c4c5bd','stone')
  stair(x,z,w,d,h,h)
 }
 // 西山墙小门与北侧穿廊都接回未抬高的楼间路。
 tread(b.left-.211,b.hall,.422,1.15,.266)
 const passage=b.N-11.96,walk=.064
 pad(s.x,b.N-passage/2,s.w-.227,passage,walk,'#c6c4b9','paving')
 mark(s.x,b.N-passage/2,s.w-.227,passage,'#e6e1d7',2)
 for(let i=0;i<2;i++)tread(s.x,b.N-.18-i*.36,s.w-.227,.36,walk+(b.y(0)-walk)*(2-i)/3)
}
// 从花坛一侧看见的梯下杂物间。门、把手和小挂锁都是固定件。
function labStore(b,s){
 const {front:z,left:l,right:r}=s.store,y=b.y(0),h=firstRise(b,s,0)-.2
 const plaster='#e6e6dc',base='#a3afa9',steel='#313839',trim='#575d5c'
 const w=r-l,x=(l+r)/2,d=b.T-z,door=x-.23,dh=1.816,dw=.856
 box(x,y+h/2,z+.082,w,h,.164,plaster,'cream')
 box(x,y+.653,z+.074,w,1.306,.172,base)
 box(l+.072,y+h/2,z+d/2,.144,h,d,plaster,'cream')
 box(l+.065,y+.653,z+d/2,.155,1.306,d,base)
 // 梯段的斜底沿着第一跑收口。
 const t=b.T,end=b.B-.29
 face([[l,y,t],[l,y,end],[l,y+h-.042,t]],base)
 box(door,y+dh/2,z-.031,dw+.114,dh+.066,.084,steel,'metal')
 box(door,y+dh/2,z-.081,dw,dh,.031,'#424a49','metal')
 for(const a of [-1,1]){
  box(door+a*(dw/2-.022),y+dh/2,z-.102,.044,dh,.025,trim,'metal')
  box(door,y+dh/2+a*(dh/2-.04),z-.102,dw,.053,.024,trim,'metal')
  cyl(door+dw/2,y+dh/2+a*.59,z-.12,.015,.144,trim,'metal',.015,8)
 }
 const latch=door-dw/2+.091
 box(latch-.045,y+.882,z-.136,.244,.051,.036,'#939085','metal')
 for(const a of [-1,1])box(latch+a*.021,y+.854,z-.172,.012,.061,.012,'#aaaa99','metal')
 box(latch,y+.885,z-.172,.052,.012,.012,'#aaaa99','metal')
 box(latch,y+.808,z-.171,.086,.069,.048,'#aa8752','metal')
}
function labExterior(b,s){
 const A=oldHalls.lab1w,B=oldHalls.lab1e,F=b.F,N=b.N,H=b.H,deck=i=>b.y(i)-labCourt.rise
 const x0=b.left,x1=B.x+B.width/2
 const tiled='#e9e6e0',metal='#767c77'
 const mid=82.19,post=5.014,west=mid-post,east=mid+post
 zone('lab1',(x0+x1)/2,A.z,x1-x0,A.depth,4*H)
 // 西段屋顶止于梯井西侧，四层东段整块盖住梯井和东侧楼体。
 for(let [hall,l,r] of [[A,x0,s.l],[B,s.l,x1]]){
  const u={...hall,width:r-l,x:(l+r)/2},h=u.H*u.floors
  floorplan(u.width,u.depth,u.x,u.z,'#b6a490')
  shadow(u.x,F,u.width,5.3,.82,.134)
  if(hall===B)shadow(x1,u.z,6,u.depth,.86,.132)
  box(u.x,h+.07,u.z,u.width+.37,.446,u.depth+.39,tiled,'cream')
  box(u.x,h+.311,u.z,u.width-.13,.065,u.depth-.15,'#62615d','tar')
  for(let k of [-1,1]){
   box(u.x,h+.436,u.z+k*u.depth*.5,u.width+.22,.54,.205,white,'cream')
   box(u.x+k*u.width*.5,h+.436,u.z,.217,.54,u.depth,tiled,'cream')
  }
  at(hall===A?x0:x1,u.z,hall===A?-PI/2:PI/2,()=>{
   if(hall===A){
    // 西端首层与综合楼旁的小路相通，二、三层的廊端为实墙。
    const span=F-b.front,center=b.hall-u.z,gap=1.1,jamb=(span-gap)/2
    for(const sign of [-1,1]){
     const t=center+sign*(gap+jamb)/2
     wall(t,0,jamb,.26,H,tiled)
     box(t,.548,0,jamb,.817,.284,'#878783','stone')
    }
    box(center,(h+H)/2,0,span,h-H,.26,tiled,'cream')
    box(center,H-.23,0,gap,.46,.26,tiled,'cream')
   }
  })
 }
 mark(s.x,A.z,s.w-.33,A.depth+.1,'#ece7dd',4)
 const end=b.corridorEnd
 for(let i=0;i<4;i++){
  const a=b.levels[i].left
  if(i===0){
   // 西段门窗退到内墙。外侧灰色墙裙上为通透的铁栅，横梁接到柱子和楼板。
   const line=F-.174,base=deck(0),sill=1.034,top=deck(1)-.232
   const pitch=(west-x0)/5,pillar=.352
   for(let j=0;j<=5;j++){
    const x=j===0?x0+pillar/2:x0+j*pitch
    box(x,H/2,line,pillar,H,.354,full,'cream')
    box(x,.544,line,pillar+.014,.836,.371,'#888987','stone')
   }
   for(let j=0;j<5;j++){
    const left=x0+j*pitch+(j?pillar/2:pillar),right=x0+(j+1)*pitch-pillar/2
    const x=(left+right)/2,w=right-left
    const bar=choose(['#707672','#747876','#797f7c']),stone=choose(['#898983','#83837f','#868681'])
    box(x,(base+sill)/2,line,w,sill-base,.231,'#cfcec7','cream')
    box(x,.549,line,w,.828,.261,stone,'stone')
    box(x,sill-.026,line,w,.081,.325,'#dad9d1','trim')
    const count=Math.round(w/.146)
    for(let k=0;k<count;k++)box(left+w*(k+.5)/count,(sill+top)/2,line,.024,top-sill,.034,bar,'metal')
    for(let h of [sill+.046,1.83,2.994,top-.044])box(x,h,line,w,.037,.046,'#626964','metal')
   }
   block((x0+west)/2,line,west+pillar/2-x0,.354,H)
   // 雨棚右边一直封到东段的第一根立柱，房门仍朝向内廊。
   const span=end-east-.064
   wall(east+span/2,line,span,.285,H,tiled)
   box(east+span/2,.558,line,span,.844,.309,'#868581','stone')
   box(east+span/2,1.004,line,span,.05,.327,'#c6c6be')
   for(let x of [west,east])wall(x,F+.217,pillar,.485,H,full)
  }
  const y0=deck(i)
  if(i){
   rail((a+end)/2,y0,F+.025,end-a,true)
   barrier(b,i,(a+end)/2,F-.04,end-a,.183)
   barrier(b,i,a+.057,b.hall,.136,F-b.front)
   if(i===3){
    box(a+.071,y0+.525,b.hall,.158,1.05,F-b.front,full,'cream')
    box(a+.071,y0+1.06,b.hall,.186,.046,F-b.front,'#c7c6bb')
   }
  }
 }
 // 白色平挑檐，檐顶立字。
 // 门楣上两组墨绿格栅，开敞的两跨分别通向走廊与梯下。
 const grille='#36584f',gate=F+3.97
 for(const side of [-1,1]){
  const u=mid+side*1.529
  for(const y of [2.726,3.598])box(u,y,gate,2.85,.073,.114,grille,'metal')
  for(let m=-6;m<=6;m++)box(u+m*.228,3.161,gate,.027,.87,.058,grille,'metal')
  for(const m of [-1,1])box(u+m*1.383,1.524,gate,.049,2.409,.061,grille,'metal')
  // 两扇铁门沿柱边打开，空出正中。
  for(let m=0;m<7;m++)box(u+side*1.35,1.53,gate-.186*m,.031,2.41,.027,grille,'metal')
  for(const y of [.359,1.337,2.702])box(u+side*1.35,y,gate-.56,.051,.042,1.16,grille,'metal')
 }
 for(const [u,width] of [[mid,.247],[mid-3.943,1.986],[mid+3.943,1.986]]){
  wall(u,gate,width,.286,3.67,full,'cream')
  box(u,.704,gate,width+.016,.812,.34,'#747572','stone')
 }
 box(mid+3.998,2.233,gate+.154,1.02,.838,.084,'#506660','glass')
 for(const u of [-.482,0,.482])box(mid+3.998+u,2.233,gate+.236,.04,.85,.079,metal,'metal')
 box(mid+3.998,2.233,gate+.236,1.023,.046,.079,metal,'metal')
 box(mid+3.212,2.479,gate+.163,.39,.228,.055,'#f4c52b')
 for(let k=0;k<3;k++)box(mid+3.212,2.538-k*.052,gate+.194,.255,.018,.009,'#574733')
 for(let k=-3;k<=3;k++)box(mid+3.998+k*.132,2.233,gate+.292,.017,.798,.036,'#a2a399','metal')
 for(const v of [1.72,3.57])box(mid,3.65,F+v,2.02,.054,.149,'#edeadd','light')
 box(mid,.16,F+2.62,9.74,.302,5.26,'#c9c8c0','stone')
 stair(mid,F+2.62,9.74,5.26,.311,.311)
 for(let s of [-1,1]){
  wall(mid+s*post,F+4.134,.477,.468,3.81,full)
  box(mid+s*post,.46,F+4.134,.493,.714,.502,'#737b7c','stone')
  box(mid+s*5.073,4.034,F+2.406,.269,.585,4.512,'#cac9c0')
  for(let j=0;j<13;j++)box(mid+s*5.03,1.971,F+.805+j*.238,.053,3.457,.064,'#506863','metal')
  for(const h of [.46,1.057,2.873,3.604])box(mid+s*5.03,h,F+2.25,.082,.071,3.346,'#475855','metal')
  block(mid+s*post,F+2.25,.237,3.346,3.643)
 }
 box(mid,3.864,F+2.49,11.42,.387,5.31,full,'cream')
 box(mid,4.147,F+5.06,11.53,.25,.26,tiled,'cream')
 // 檐口上五块独立字板，背后以斜撑固定。
 for(const [i,letter] of labScript.entries()){
  const u=mid+(i-2)*2.208
  box(u,5.147,F+4.78,1.456,1.639,.122,'#b8b4a9','stone')
  for(const dx of [-.512,.512]){
   box(u+dx,4.253,F+4.76,.062,.401,.072,metal)
   beam([u+dx,5.761,F+4.708],[u+dx,4.058,F+3.33],.029,'#434a49','metal')
  }
  inscription(u,5.147,F+4.85,1.38,1.566,.102,0,letter,['#29232a','#1c1e22','#40393c'])
  box(u+.517,4.357,F+5.084,.245,.196,.127,iron,'metal')
  box(u+.517,4.361,F+5.157,.209,.147,.025,'#dfded1')
 }
 for(let j=0;j<3;j++){
  const z=F+5+j*.319,y=.314-j*.068
  box(mid,y-.054,z,9.68,.108,.361,'#bdb7af','stone')
  stair(mid,z,9.68,.361,y,y)
 }
}
// 从丽泽东端看到的是综合楼北面。中段五个开间，翼楼收在挑出的白柱之后。
function generalNorth(H,h){
 const trim='#828888',stone='#e6e6e0',light='#f9f8f3',edge='#c4c4bd'
 const pane=(x,y,z,d,t,j)=>{
  box(x,y,z,d+.13,t+.121,.102,trim,'metal')
  box(x,y,z+.062,d,t,.072,j%3?'#d4dbdf':'#b2bfca',j%6===0?'lampglass':'glass')
  const k=Math.max(2,Math.round(d/.65))
  for(let i=1;i<k;i++)box(x+d*(i/k-.5),y,z+.112,.044,t,.041,trim,'metal')
  box(x,y+t*.282,z+.12,d,.052,.046,trim,'metal')
  box(x,y-t*.5-.053,z+.058,d+.238,.109,.312,edge,'stone')
  if(j%2===0){
   for(const s of [-1,1])for(let i=0;i<3;i++)box(x+s*(d*.5-.066-.075*i),y-t*.112,z+.094,.071,t*.744,.036,i%2?'#c2bdb3':'#c9c8ce')
  }
 }
 for(let j=0;j<5;j++){
  const y=H*j
  for(let k=-2;k<=2;k++)pane(k*3.2,y+2.207,.136,2.843,2.087,k+4*j+7)
  for(let s of [-1,1]){
   // 0250 由北向南。西翼只有顶层三列高窗，下面四层是整面墙垛。
   if(s<0||j===4)for(let i=0;i<3;i++)pane((13.924+i*4.355)*s,y+(s>0?2.44:2.138),.07,3.579,s>0?1.46:2.066,2*j+i+s+1)
   pane(9.833*s,y+2.131,1.394,1.974,1.326,9)
  }
 }
 for(let j=-2.5;j<3;j++)box(3.2*j,h/2,.325,.278,h+.14,.69,light,'cream')
 box(0,h-.292,.249,16.371,.978,.586,stone)
 for(const s of [-1,1]){
  box(s*9.829,h*.554,.664,3.676,h*1.11,1.339,stone,'cream')
  for(const u of [8.119,11.608])box(u*s,h*.566,.964,.349,h*1.132,1.594,light,'cream')
  for(let k=0;k<4;k++)box(s*9.839,h-.373+.849*k,1.547,3.452,.193,.508,light)
  box(s*9.849,h+2.528,.807,3.989,.19,2.091,light)
  cyl(11.937*s,h/2,.579,.078,h,'#d4d2cd','metal')
  for(let i=0;i<=3;i++){
   const t=11.851+i*4.35
   box(t*s,h*.494,.284,.273,h*.991,.622,light,'cream')
  }
  for(let v of [4.643,8.527,12.45])cooling(s*10.045,v,1.584)
  if(s<0)for(let j=0;j<3;j++)cooling(s*(13.76+j*4.342),j===1?8.453:4.72,.37)
  else for(const x of [13.32,22.68])cooling(x,1.18,.38)
 }
 for(const k of [-2,-1,0,1,2])cooling(k*3.21,8.355,.415)
 // 天台挑高段的一排白色斜撑，背衬向里退。
 box(0,h+1.166,.043,15.982,1.758,.137,'#999e9e')
 for(let j=0;j<8;j++){
  let a=-7.997+j*2
  box(a,h+1.192,.534,.126,1.786,.306,light)
  for(const s of [-1,1])beam([a+1+s*.953,h+1.942,.609],[a+1,h+.466,.609],.131,light,'flat',4)
 }
 for(let y of [.185,2.139])box(0,h+y,.492,16.156,.32,.581,light)
}
export function comprehensive(){
 const {width:w,depth:d,H,x,z}=oldHalls.general,h=5*H
 at(x,z,0,()=>{
  W.part='综合楼'
  floorplan(w,d,0,0,'#aa9c87');footing(w,d);zone('general',0,0,w,d,h+3.96)
  wall(0,0,w,d,h,'#f0f1ee','cream')
  for(let s of [-1,1]){
   at(0,s*d/2,s===1?0:PI,()=>{
    if(s===-1)return generalNorth(H,h)
    for(let j=0;j<5;j++){
     let y=j*H
     for(let k=-17;k<=17;k++){
       if(j===0&&Math.abs(k)<5)continue
       let u=k*1.446
       const curtain=(j*9+k+34)%7
       box(u,y+2.167,.118,1.391,2.019,.139,curtain<2?'#b7bfc0':'#8f9da2','glass')
       if(j&&curtain<2)for(let t=-3;t<=3;t++)box(u+t*.19,y+2.149,.199,.168,1.948,.018,t%2?'#aeb5b6':'#c6c9c5','cream')
       box(u-.715,y+2.13,.241,.048,2.15,.047,iron)
       box(u,y+2.686,.221,1.43,.055,.048,'#a4aaad')
     }
     box(0,y+1.095,.135,w-.8,.117,.258,'#ebeee6')
    }
    for(let a of [-1,1]){
     let u=a*9.514
     box(u,h*.531,.639,3.417,h*1.061,1.319,full,'cream')
     box(u,h*.49,1.316,1.216,h*.964,.114,'#8d9b9a','glass')
     for(let k of [-1,1])box(u+k*1.354,h*.558,1.496,.895,h*1.115,.804,white,'cream')
     for(let j=0;j<4;j++)box(u,19.084+.76*j,1.628,3.94,.196,.592,white)
     for(let j=1;j<5;j++)box(u,j*H,1.412,1.286,.208,.226,full)
    }
    for(let i=0;i<12;i++){
     let x=-7.38+i*1.214
     // 全景仰视可见浅灰三角撑，斜撑下的短竖杆与窗带对齐。
     beam([x,21.582,.628],[x+.613,20.116,.629],.104,'#d9d7ca')
     beam([x+.613,20.116,.629],[x+1.202,21.582,.628],.104,'#c7c5bb')
     box(x+.608,20.84,.663,.122,1.441,.194,full,'cream')
    }
    box(0,21.7,.619,15.502,.26,.331,white)
    box(0,19.967,.518,15.635,.568,.62,white)
    for(let j=-2;j<=2;j++)paneDoor(j*1.76,.187,.279,1.617,3.044)
    for(let k of [-1,1])wall(k*5.974,1.525,.897,.76,6.969,full)
    box(0,6.077,1.058,12.885,1.816,1.938,full)
    sign('综合教学楼',0,6.14,2.043,8.845,1.346,'#782d25')
    for(const a of [-1,1]){
     box(a*5.974,.694,1.525,.942,1.157,.822,'#777977','stone')
     for(let j=1;j<=3;j++)cooling(a*(j===2?4.85:2.77),H*j+.597,.579)
    }
    box(0,5.044,1.225,12.16,.136,1.92,'#807975','metal')
    box(0,4.558,1.765,11.176,.82,.108,'#5a1716','metal')
    for(let j=0;j<7;j++)box(0,4.27+j*.091,1.826,11.15,.018,.014,'#85342c')
    box(0,3.73,1.011,9.061,.618,.087,'#c5b7a6','stone')
    sign('综合教学楼',0,3.73,1.074,3.19,.425,'#722d2b','',0,'kai')
    for(let j=-1;j<=1;j++)box(0,.157+j*.045,1.436-j*.379,9.49-j*.25,.092,.409,'#925e50','stone')
    for(let i=-2;i<=2;i++)box(i*2.275,4.963,1.944,.896,.047,.172,'#efeacf','light')
   })
   at(s*w/2,0,s*PI/2,()=>{
    for(let k of [-1,1]){
     box(1.837*k,h*.492,.188,.218,h*.984,.437,white,'cream')
     cyl((d*.5-.266)*k,h*.5,.176,.075,h,edge,'metal')
    }
    for(let j=0;j<5;j++){
     const y=j*H
     for(let k of [-1,0,1]){
      if(j===4&&k)continue
      let wide=k?5.445:2.019
      glass(k*5.703,y+2.121,.019,wide,2.027,0,false,false)
      if(k)for(let i=-2;i<=2;i++)box(k*5.703+i*1.091,y+2.102,.167,.042,2.028,.073,'#929fa2')
     }
    }
   })
   // 0143 从图书馆一侧能看清西山墙底层的三段白格和两台外机。
   if(s<0)at(-w/2,0,-PI/2,()=>{
    box(0,.53,.042,d-.08,1.04,.119,'#777b7d','stone')
    for(const k of [-1,0,1]){
     const u=k*5.703,span=k?5.445:2.019
     box(u,2.12,.211,span,2.03,.033,'#434849','metal')
     for(let j=-4;j<=4;j++)box(u,2.12+.246*j,.247,span,.045,.036,'#cdccc4','metal')
     const n=k?21:8
     for(let j=0;j<=n;j++)box(u+span*(j/n-.5),2.12,.249,.033,2.03,.043,'#b6b7ad','metal')
    }
    for(const u of [-2.64,8.36])cooling(u,2.083,.487)
    cyl(-1.69,8.09,.237,.043,15.97,'#d6d6ce','metal')
   })
   box(s*8.907,h+1.234,0,1.032,2.479,d+.41,white)
  }
  box(0,h+.05,0,w+.483,.376,d+.382,white)
  box(0,h+.251,0,w-.154,.133,d-.16,'#797672','stone')
  box(0,h+1.357,0,16.968,2.45,d-.638,white,'cream')
  // 0250 中段浅银色屋面有三道横梁，锈迹沿板缝断续分布。
  box(0,h+2.65,0,17.217,.218,d-.497,'#c4c2bb','metal')
  const patina=rng(250),bay=(d-.51)/4
  for(let i=0;i<30;i++){
   const u=-8.264+.563*i
   box(u,h+2.777,0,.044,.05,d-.445,'#dedcd4','metal')
   for(let j=0;j<4;j++){
    const v=bay*(j-1.5)
    if(patina()<.79)box(u+.081,h+2.769,v,.064+patina()*.106,.014,bay*(.22+.67*patina()),'#a97d60','metal')
   }
  }
  for(let j=-2;j<=2;j++)box(0,h+2.85,j*bay,17.24,.198,.236,'#dadad5','metal')
  for(let k of [-1,1]){
   planter(13.883*k,13.49,12.663,5.231,.792)
   hedge(13.786*k,14.843,13.675,.837,.858)
  }
 })
}
// 3567 的右端可见钢梯和带编号的平台。按南廊朝向推演为南排东端，仅还原外观。
function dormFireEscape(H,n){
 const steel='#959fa3',tread='#666b6b',top=(n-1)*H+1.1
 // 0864：最上一跑和折返平台共用一道窄金属雨棚。
 const cover=top+1.85
 for(const x of [.12,2.74])for(const z of [-4.84,1.12])
  box(x,(cover+top)/2,z,.082,cover-top,.082,steel,'metal')
 box(1.43,cover,-1.85,3.09,.107,6.44,'#8498a7','metal')
 for(let i=-6;i<=6;i++)box(1.43+i*.24,cover+.064,-1.85,.035,.034,6.45,'#adbbc0','metal')
 block(1.43,-1.85,2.86,6.1,cover)
 for(const x of [.12,1.43,2.74])for(const z of [-4.84,1.12])
  box(x,top/2,z,.115,top,.115,steel,'metal')
 function rail(a,b){
  for(const h of [.11,.85,1.02])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.031,steel,'metal',6)
  const count=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.19)
  for(let i=0;i<=count;i++)box(mix(a[0],b[0],i/count),mix(a[1],b[1],i/count)+.51,mix(a[2],b[2],i/count),.029,1.02,.029,steel,'metal')
 }
 for(let j=1;j<n;j++){
  const y=j*H+.1
  for(const [z,h] of [[.5,y],[-4.22,y-H/2]]){
   box(1.43,h-.084,z,2.74,.163,1.31,tread,'metal')
   const edge=z+(z>0?.62:-.62)
   rail([.12,h,edge],[2.74,h,edge])
   rail([2.74,h,z-.62],[2.74,h,z+.62])
  }
  for(let k=0;k<2;k++){
   const x=k?.775:2.085,z=k?-3.56:-.14,dz=k?3.42:-3.42,h=y-H+k*H/2
   for(let t=0;t<10;t++)box(x,h+(t+1)*H/20-.041,z+dz*(t+.5)/10,1.29,.082,.353,tread,'metal')
   for(const side of [-1,1]){
    const u=x+side*.622
    beam([u,h,z],[u,h+H/2,z+dz],.093,steel,'metal')
    rail([u,h,z],[u,h+H/2,z+dz])
   }
  }
  for(const u of [1.43,2.74])beam([u,y-H,1.12],[4.17-u,y,1.12],.034,steel,'metal')
  sign(String(j+1),.415,y+2.1,.967,.291,.313,white,'#943332',0,'sans')
 }
}
// 两期影像的屋顶不同，河侧这一排有浅色女儿墙、东端横向凸起和两组屋面设备。
function riversideRoof(w,d,h,H){
 const side=w/2-8.5
 // 0971、0972。屋顶凸出段下方可见一列深色竖窗，避开西边的中轴门洞。
 const front=d/2+.62
 box(side,(h+1.33)/2,front-.35,2.82,h+1.33,.8,'#424d52','metal')
 block(side,front-.35,2.82,.8,h+1.33)
 for(let j=0;j<5;j++){
  box(side,j*H+H/2,front+.084,2.61,H-.17,.091,'#64787c','glass')
  for(const dz of [.05,H*.61])box(side,j*H+dz,front+.147,2.68,.06,.077,'#c1c4bf','metal')
 }
 for(let j=-2;j<=2;j++)box(side+j*.669,(h+1.33)/2,front+.156,.063,h+1.33,.082,'#d6d6ce','metal')
 box(side,h+1.615,front-.298,2.97,.152,1.01,'#a6a59d','stone')
 box(side,h+.909,0,2.69,1.36,d-.54,'#dfded6','cream')
 box(side,h+1.612,0,2.97,.157,d-.32,'#a6a59d','stone')
 box(-w/2+3.52,h+.831,-d/2+1.74,6.45,1.148,2.89,'#dedacf','cream')
 // 0989、0055。西端方形拼装箱，东段一座圆罐和矮机组。
 const tank=-w/2+8.36
 box(tank,h+.598,.11,4.25,.538,3.57,'#a19786','stone')
 box(tank,h+1.76,.11,3.92,1.96,3.12,'#b3b9b8','metal')
 for(const k of [-1,1]){
  for(let i=-2;i<=2;i++)box(tank+i*.97,h+1.76,.11+k*1.57,.048,1.985,.049,'#767e7f','metal')
  for(let i=-1;i<=1;i++)box(tank,h+1.76+i*.953,.11+k*1.57,3.95,.049,.055,'#e6e9e6','metal')
 }
 for(let i=-2;i<=2;i++)box(tank+i*.977,h+2.749,.11,.055,.044,3.132,'#f4f5f2','metal')
 cyl(8.28,h+1.302,-1.644,1.085,1.93,'#cecfca','metal',1.085,18)
 for(let y of [.523,1.745,2.253])cyl(8.28,h+y,-1.644,1.115,.074,'#f6f4e8','metal',1.115,18)
 for(let i=0;i<2;i++)cooling(5.18+i*1.233,h+.789,-1.81,PI)
 for(const s of [-1,1]){
  const v=s*d/2
  face([[-w/2,h+.98,v], [w/2,h+.98,v],[w/2,h+.42,v+s*.89],[-w/2,h+.42,v+s*.89]],'#717e89','metal')
  box(0,h+.424,v+s*.89,w+.16,.116,.164,'#526577','metal')
  for(let j=0;j<=90;j++)beam([j*.5-w/2,h+.986,v],[j*.5-w/2,h+.44,v+s*.89],.018,'#a1aab3','metal',5)
 }
}
// 北侧按窗组分别排。外机、落水管、护网由各自窗心定位，不改变楼下穿堂。
function dormBack(name,w,d,y,H,axis,opening){
 const z=-d/2,river=name==='dormM',short=name==='dormN',count=river?12:short?7:11,pitch=w/count
 for(let i=0;i<count;i++){
  const s=i%2?1:-1,x=-w/2+pitch*(i+.5)
  if(!y&&!river&&!short&&Math.abs(x-axis)<opening/2+pitch*.46)continue
  const u=x-s*.65,v=x+s*1.064
  if(river){
   if(i%2===0)box(x-pitch/2,y+H/2,z-.157,.259,H,.376,'#dfded8','cream')
   glass(u,y+1.886,z-.057,1.894,1.68,PI,false,false)
   glass(v,y+1.811,z-.064,.89,.926,PI,false,false)
   const a=y?u:v,t=y+.53+(y?0:2.091)
   cooling(a,t,z-.345,PI)
   beam([a,t,z-.346],[a+s*.99,t+.093,z-.302],.031,'#d8d9d4','metal')
   beam([a+s*.99,t+.093,z-.302],[a+s*.99,y+1.568,z-.198],.031,'#dededb','metal')
   if(!y){
    for(let j=-5;j<=5;j++)box(u+j*.179,1.847,z-.223,.023,1.74,.031,iron,'metal')
    for(let j=-3;j<=3;j++)box(u,1.847+j*.247,z-.227,1.93,.024,.04,iron,'metal')
    box(x,.381,z-.028,pitch,.76,.139,'#817f7b','stone')
   }
  }else if(short){
   glass(u,y+1.782,z-.058,1.743,1.77,PI,false,false)
   glass(v,y+1.96,z-.056,.86,.762,PI,false,false)
   box(u,y+.562,z-.253,2.061,1.12,.486,'#e1e0dc','cream')
   for(const k of [-1,1])box(u+k*.976,y+1.684,z-.194,.149,H,.412,full,'cream')
   for(const t of [1.199,1.4])box(u,y+t,z-.486,1.922,.041,.056,iron,'metal')
   if(y)cooling(v,y+.786,z-.352,PI)
  }else{
   glass(x,y+1.959,z-.081,pitch-.633,1.748,PI,false,false)
   if(y||name==='dormL')for(const a of [-1,1])cooling(x+a*.733,y+.568,z-.327,PI)
   box(x-pitch/2,y+H/2,z-.112,.197,H,.271,full,'cream')
  }
 }
}
// 南门、图书馆穿堂和丽泽楼北院通往末排宿舍。具体洞宽与墙距按校友描述估算。
export const dormAxis=schoolAxis
export const dormFront=diningFront-.245/2
// 0809、0810 临街面只有靠门柱一扇铁格窗，东边两格是瓦檐下的展板。
function dormGateHouse(front){
 const {west,east,depth:d}=gateHouse,w=east-west
 at((west+east)/2,front-d/2,0,()=>{
  W.part='宿舍 · 蓝顶小屋'
  const plaster='#eeeae0',base='#a19c91',frame='#e2e6e3',metal='#506269',blue='#3c81b4'
  const h=2.94,head=2.355,sill=1.045
  floorplan(w,d,0,0,'#518ab3')
  pad(0,0,w,d,.136,'#c7bfb0','floor')
  shadow(0,0,w+1.7,d+1.44,.75,.126)
  function panel(length,openings=[]){
   function solid(a,b){
    wall((a+b)/2,0,b-a,.2,h,plaster)
    box((a+b)/2,.257,.008,b-a,.514,.218,base,'stone')
   }
   let end=-length/2
   for(const [u,width,door] of openings){
    const l=u-width/2,r=u+width/2
    solid(end,l)
    box(u,(h+head)/2,0,width,h-head,.2,plaster,'cream')
    if(door){
     // 门扇向室内打开，门槛与院内地面平接。
     for(const x of [l,r])box(x,1.2,0,.08,2.37,.23,metal,'metal')
     box(u,head,0,width,.078,.23,metal,'metal')
     box(r-.067,1.21,-width/2,.064,2.144,width-.12,'#738787','metal')
     box(r-.117,1.132,.18-width,.106,.186,.042,frame,'metal')
     pad(u,.1,width,.63,.14,base,'stone')
    }else{
     wall(u,0,width,.2,sill,plaster)
     box(u,.257,.008,width,.514,.218,base,'stone')
     box(u,sill,.052,width+.14,.086,.356,frame,'stone')
     box(u,(sill+head)/2,0,width,head-sill,.04,'#90adb6','glass')
     for(const x of [l,u,r])box(x,(sill+head)/2,0,.056,head-sill,.104,frame,'metal')
     for(const y of [sill+.064,head-.332,head])box(u,y,0,width,.05,.105,frame,'metal')
    }
    end=r
   }
   solid(end,length/2)
  }
  const split=-w/2+5.28,win=-w/2+3
  at(0,d/2-.1,0,()=>{
   panel(w,[[win,2.19]])
   for(let k=-6;k<=6;k++)box(win+.166*k,1.7,.15,.027,1.31,.036,metal,'metal')
   for(const y of [1.26,1.74,2.14])box(win,y,.156,2.19,.036,.035,metal,'metal')
   for(const u of [split,(split+w/2)/2,w/2-.14])
    box(u,1.48,.149,.293,2.82,.156,'#e2dfd5','cream')
   // 两幅展板和院墙用同样的瓦檐，灰脚贴合房屋外墙。
   at(0,.022,0,()=>noticeWall(split,w/2,0))
  })
  at(-w/2+.1,0,-PI/2,()=>panel(d-.4,[[-.79,1.12],[.76,1.11,true]]))
  at(w/2-.1,0,PI/2,()=>panel(d-.4))
  at(0,-d/2+.1,PI,()=>{
   panel(w,[[-4.28,2.66],[.36,1.17,true],[4.42,2.49]])
   for(const x of [-4.28,4.42]){
    for(let j=-6;j<=6;j++)box(x+j*.18,1.71,.122,.023,1.32,.028,metal,'metal')
    for(let j=-1;j<=1;j++)box(x,1.71+j*.38,.123,2.39,.025,.028,metal,'metal')
   }
  })
  // 折边、压型板肋和屋脊沿同一对坡面收口。
  const a=w/2+.15,b=d/2+.26,rise=.24
  box(0,h-.052,0,w,.096,d,plaster,'cream')
  for(const s of [-1,1]){
   face([[s*w/2,h,-d/2],[s*w/2,h+rise,0],[s*w/2,h,d/2]],plaster)
   box(0,h-.056,b*s,2*a,.132,.062,s>0?'#874838':blue,'metal')
   // 临路坡面从门柱一端的蓝漆渐变到东端的旧镀锌板，保留局部锈痕。
   for(let k=0;k<=54;k++){
    const x=a*(k/27-1)
    if(k<54){
     const v=x+2*a/54
     const c=k<14?'#5796bd':k<22?'#84aec2':'#b9c5c9'
     face([[x,h+.012,b*s],[v,h+.012,b*s],[v,h+rise+.012,0],[x,h+rise+.012,0]],c,'metal')
    }
    beam([x,h+.032,b*s],[x,h+rise+.032,0],k%54?.022:.05,k<17?'#407da3':'#929da1','metal',5)
    if(k%5===2||k===16||k===18){
     const t=.22+(k*13%17)/26
     beam([x,h+.035,b*s],[x,h+rise*t+.035,b*s*(1-t)],.03,'#925c43','metal',5)
    }
   }
  }
  box(0,h+rise+.038,0,2*a+.05,.084,.176,'#76acd1','metal')
 })
}
// 宿舍楼 1 全景：正面白墙分段，灰色勒脚，红瓦双坡压顶。展板内容只示意图文分栏。
function noticeWall(a,b,z){
 const length=b-a,n=Math.round(length/4.1),bay=length/n
 at((a+b)/2,z,0,()=>{
  const edge=length/2
  for(const s of [-1,1]){
   face([[-edge,2.085,0],[edge,2.085,0],[edge,1.961,.301*s],[-edge,1.961,.301*s]],'#a34334')
   box(0,1.944,s*.286,length,.065,.054,'#803029')
  }
  box(0,2.088,0,length,.071,.089,'#9c3c33')
  for(let i=0,count=Math.ceil(length/.21);i<=count;i++){
   const x=-edge+length*i/count
   for(const s of [-1,1])beam([x,2.081,0],[x,1.952,s*.316],.031,'#bc5545','flat',5)
  }
  for(let i=0;i<=n;i++){
   const p=-edge+bay*i
   box(p,.996,0,.164,1.923,.353,'#d1cabc','stone')
   if(i===n)break
   const x=p+bay*.5,w=bay-.72
   box(x,1.218,.16,w,1.081,.095,'#756f69','metal')
   box(x,1.22,.213,w-.077,.994,.024,'#e9e4c9')
   box(x,1.641,.23,w-.08,.15,.014,i%2?'#177990':'#a5403c')
   for(let k=0;k<4;k++){
    const u=x+(k-1.5)*w*.23
    box(u,1.339,.23,w*.201,.301,.014,['#91b5b0','#7b98ac','#9dae71','#bf9267'][(k+i)%4])
    for(let j=0;j<4;j++)box(u,1.104-j*.079,.23,w*(j===3?.132:.201),.024,.014,'#827e75')
   }
  }
 })
}

function dormCourt(){
 W.part='宿舍 · 院墙与门柱'
 const K=oldHalls.dormK,L=oldHalls.dormL
 const north=K.z+K.depth/2,south=L.z-L.depth/2
 pad(L.x,(north+south)/2,49,south-north+.28,.099,'#797c7a','asphalt')
 const back=K.z-K.depth/2,bank=oldHalls.dormM.z+oldHalls.dormM.depth/2
 pad(K.x,(back+bank)/2,51,back-bank+.24,.068,'#c4c0b6','paving')
 const stone='#696964',pale='#d5d4cb'
 function pier(x,z){
  wall(x,z,.584,.584,2.124,stone,'stone')
  box(x,2.148,z,.757,.14,.757,'#74746f','stone')
  for(let i=0;i<4;i++)at(x,z,i*PI/2,()=>face([[-.378,2.218,.378],[.378,2.218,.378],[.145,2.454,.145],[-.145,2.454,.145]],'#85847e'))
  cyl(x,2.473,z,.146,.066,stone,'stone')
  ell(x,2.632,z,.174,.174,.174,'#b2b4ae','stone')
 }
 function partition(a,b,dormSide=false){
  seg(a,b,len=>{
   wall(0,0,len,.245,1.913,'#e3dfd4','cream')
   box(0,.286,0,len,.572,.28,'#a49e95','stone')
   box(0,1.945,0,len+.065,.116,.34,dormSide?'#9f4436':pale,'stone')
   if(dormSide){
    // 球场望向宿舍院，西面是连续红瓦和蓝灰墙脚，无宣传窗。
    box(0,.471,0,len,.941,.328,'#838c95','stone')
    box(0,2.063,0,len+.055,.112,.178,'#883735')
    for(let k=0;k<Math.ceil(len/.242);k++){
     const x=(k+.5)*len/Math.ceil(len/.242)-len/2
     for(let s of [-1,1])beam([x,2.072,0],[x,1.935,.28*s],.035,'#ad4945','flat',5)
    }
   }
   mark(0,0,len,.37,'#8c8882',4.1)
  })
 }
 // 院墙上的圆拱门。两侧墙垛与实体墙接实，拱下没有横向碰撞体。
 function portal(x,z,angle,width){
  at(x,z,angle,()=>{
   const r=centreArchRadius,top=3.53
   centreArch(0,0,.08,top)
   box(0,top+.054,0,2*r+1.04,.123,.604,'#888883','stone')
   for(const s of [-1,1]){
    const side=s*(r+.216)
    wall(side,0,.432,.44,top,'#eeefea','cream')
    box(side,.343,0,.451,.685,.481,'#969189','stone')
    const start=r+.432
    if(width/2>start)partition([s*start,0],[s*width/2,0])
   }
  })
 }
 // 钢梯旁与食堂西门之间是一整片敞院，院内没有第二道隔墙。
 const front=dormFront,building=L.z+L.depth/2
 pad(L.x,(front+building)/2,49,front-building,.082,'#797c7a','asphalt')
 const west=[[-74.54,-136.61],[-75.52,-119.41],[-76.22,-85.15],[-75.89,front]]
 for(let i=1;i<west.length;i++)partition(west[i-1],west[i],true)
 // 实心院墙中轴设圆拱，食堂侧止于路口。小屋西门前敞开，直接接校道。
 const left=dormAxis-2.94,right=dormAxis+2.94
 for(const [a,b] of [[-75.89,left],[right,-20.29]]){
  partition([a,front],[b,front])
  noticeWall(a,b,front)
 }
 dormGateHouse(diningFront)
 // 宿舍楼 2 回望路口：两片铁门收在门柱两侧，白线从门内起步。
 for(const [x,s] of [[-20.29,1],[gateHouse.west,-1]]){
  wall(x,front,.395,.46,2.44,'#514b4c','stone')
  box(x,2.439,front,.497,.132,.54,'#726c6c','stone')
  ell(x,2.669,front,.17,.17,.17,'#988e84','metal','globe')
  // 0866 门扇沿柱侧斜收，避开小屋侧门。
  at(x,front-.19,-s*.39,()=>{
   const u=-s*1.04
   for(let j=-7;j<=7;j++)box(u+j*.134,1.105,0,.032,1.89,.032,'#828a8d','metal')
   for(const y of [.212,.943,1.06,1.92])box(u,y,0,1.94,.046,.052,'#888e91','metal')
  })
 }
 // 垃圾桶集中在红瓦墙背面，避开门口和钢梯。
 for(const x of [-21.25,-22.19,-23.13,-25.62]){
  box(x,.605,front-.631,.726,.927,.723,'#376447')
  box(x,1.089,front-.631,.82,.091,.809,'#356e4c')
  for(let s of [-1,1])box(x+s*.302,.191,front-.921,.097,.17,.146,'#3a3935')
  block(x,front-.631,.77,.75,1.13)
 }
 pier(-75.89,front)
 portal(dormAxis,front,0,right-left)
 // 门内两排宿舍之间保留横向沥青，浅色地面只铺至各楼穿堂。
 for(const [a,b] of [[front,building],[back,bank]]){
  pad(dormAxis,(a+b)/2,4.18,a-b,.129,'#c9c3b8','paving')
  lineMark([[dormAxis,a],[dormAxis,b]],4.18,'#fcfbef',4.25)
 }
 for(let x of [-69.3,-61.92,-54.54,-47.12,-36.92]){
  const z=front-.306
  cyl(x,1.818,z,.049,3.624,white,'metal',.043,8)
  beam([x,3.612,z],[x,3.958,z+.22],.046,white,'metal')
  beam([x,3.958,z+.22],[x,4.038,z+1.139],.045,white,'metal')
  box(x,4.041,z+1.126,.19,.068,.47,pale,'metal')
  box(x,4.005,z+1.126,.144,.032,.422,'#fff7db','light')
  block(x,z,.115,.115,3.622)
 }
}
// 斜挑板外缘有窄立边，每跨中间还可见一道高出板面的斜肋。
function dormShade(u,y,z,width,last){
 const l=u-width/2,r=u+width/2
 face([[l,y+1.34,z+.11],[r,y+1.34,z+.11],[r,y+.349,z+.634],[l,y+.349,z+.634]],'#e9e7df')
 box(u,y+.135,z+.301,width,.44,.746,'#dad8d0')
 for(const x of last?[l,u,r]:[l,u]){
  const left=x-.079,right=x+.079
  for(const edge of [left,right])face([[edge,y+.01,z+.774],[edge,y+.508,z+.774],[edge,y+1.61,z+.091],[edge,y+.015,z+.091]],'#e4e3db')
  face([[left,y+.508,z+.774],[right,y+.508,z+.774],[right,y+1.61,z+.091],[left,y+1.61,z+.091]],white)
  box(x,y+.254,z+.788,.159,.508,.036,white)
 }
}
export function dorm({x,z,width:w,depth:d,H,floors:n},name){
 if(name==='dormL')dormCourt()
 at(x,z,0,()=>{
  const riverside=name==='dormM',southern=name==='dormL'
  const h=n*H,col=riverside||name==='dormN'?'#e7e6e1':southern?'#e7e6df':'#e1dad6',parapet=riverside?'#d7d5cc':'#c9c8c3'
  W.part='宿舍 · '+({dormK:'中排',dormL:'南排',dormM:'沿河排',dormN:'中排东段'})[name]
  if(name==='dormK')zone('dorm',0,0,w,d,h)
  floorplan(w,d);footing(w,d)
  const axis=dormAxis-x,opening=4.12,aligned=name!=='dormN'
  if(aligned){
   // 南、中两排留贯通穿堂，走到末排门厅为止。
   const a=axis-opening/2,b=axis+opening/2
   for(const [l,r] of [[-w/2,a],[b,w/2]])wall((l+r)/2,-.763,r-l,d-1.526,h,col)
   box(axis,(h+H+.1)/2,-.763,opening,h-H-.1,d-1.526,col,'cream')
   pad(axis,0,opening,d,.14,'#d2ccc1','stone')
   if(riverside){
    wall(axis,.92,opening,.22,H,col)
    for(const s of [-1,1])paneDoor(axis+s*.663,.135,1.053,1.17,2.42)
   }
   // 拱券与门垛同时构成正、背两侧的洞口，楼上房间继续通铺。
   const r=centreArchRadius,sideWidth=opening/2-r
   for(const u of (riverside?[d/2-1.443]:[d/2-1.443,-d/2+.121])){
    centreArch(axis,u,0,H+.1)
    for(const s of [-1,1]){
     const xx=axis+s*(r+sideWidth/2)
     wall(xx,u,sideWidth,.39,H,ivory,'cream')
     box(xx,.346,u,sideWidth+.03,.681,.438,'#a09c92','stone')
    }
   }
   box(axis,H-.07,2.23,1.11,.11,.33,'#faf5da','light')
  }else wall(0,-.763,w,d-1.526,h,col)
  if(southern){
   at(w/2,d/2-.891,0,()=>dormFireEscape(H,n))
   for(let s of [-1,1]){
    wall(s*(w/2-.68),d/2-.147,1.36,.316,h,white,'cream')
    cyl(s*(w/2-.137),h/2,d/2+.136,.076,h,'#b9b8b1','metal',.076,8)
   }
   ell(w/2-.723,H*1.86,d/2+.031,.288,.417,.025,'#31363c')
   sign('1',w/2-.723,H*1.86,d/2+.063,.257,.469,white,'',0,'sans')
  }
  for(let j=0;j<n;j++){
   let y=H*j
   dormBack(name,w,d,y,H,axis,opening)
   let k=Math.max(3,Math.floor(w/4.274))
   for(let i=0;i<k;i++){
    let u=-w/2+w*(i+.5)/k
    if(!j&&aligned&&Math.abs(u-axis)<opening/2+1.48)continue
    glass(u-.661,y+1.862,d/2-1.465,1.303,1.614,0,false,false)
    paneDoor(u+.804,y+.073,d/2-1.451,1.029,2.442,'#3a5454')
    // 宿舍楼 2 的低窗有防护网。只装在窗前，绕开相邻门扇和穿堂。
    if(!j&&!southern&&!riverside){
     const v=d/2-1.29
     for(let m=-4;m<=4;m++)box(u-.661+m*.156,1.862,v,.022,1.68,.035,'#798182','metal')
     for(let t of [1.04,1.52,2.15,2.688])box(u-.661,t,v,1.34,.032,.039,'#687170','metal')
    }
    if(j){
     box(u,y+.55,d/2-.062,w/k,.972,.168,col,'cream')
     box(u,y+1.034,d/2-.062,w/k,.094,.232,'#b7afaa','stone')
     const shade=southern?6:name==='dormK'?4:0
     const screened=Math.abs(i-(k-1)/2)<shade/2
     if(screened)dormShade(u,y,d/2,w/k,i===(k+shade)/2-1)
     if(!southern&&!screened&&i%2===0)cooling(u+.58,y+.568,d/2+.251,0)
     if(!southern&&!screened&&!riverside&&i%3===j%3){
      box(u,y+H-.605,d/2-.619,w/k-.16,.036,.047,iron,'metal')
      for(let m of [-1,0,1]){
       let tint=['#343c52','#f0ecde','#6289ac','#a1828d'][(j+1+m+i)%4]
       box(u+.66*m,y+H-1.144,d/2-.598,.448,.868,.12,tint)
       box(u+.66*m,y+H-.796,d/2-.604,.66,.255,.14,tint)
      }
     }
    }
    if(j||!aligned||Math.abs(u-w/(k*2)-axis)>opening/2)wall(u-w/(k*2),d/2-.157,.265,.267,H,white,'cream',y)
   }
   box(0,y,d/2-.658,w,.219,1.765,white)
   for(let s of [-1,1]){
    if(s<0&&(name==='dormK'||riverside))continue
    glass(s*(w/2+.014),y+1.763,-1.262,2.194,1.728,s*PI/2)
    if(w>20&&!(southern&&s>0))cooling(s*(w/2+.284),y+1.178,.966,s*PI/2)
   }
  }
  box(0,h+.057,0,w+.491,.258,d+.468,white)
  box(0,h+.258,0,w-.112,.147,d-.219,'#716d67','tar')
  if(!riverside){
   // 宿舍平顶的接缝、分隔矮墙和东段门前灰色小挑檐。
   for(let u=3.6;u<w-.5;u+=3.6)box(u-w/2,h+.345,0,.049,.034,d-.28,'#57534e','stone')
   if(aligned){
    // 屋面缝落在中部。南面遮阳板上方有短墙和间隔窄肋。
    box(0,h+.572,0,.198,.49,d-.21,parapet,'stone')
    const span=w/(southern?2.1:2.45)
    for(let i=-3;i<=3;i++)box(i*span/6,h+.968,d/2+.09,.132,1.13,.43,'#898d8b','stone')
    box(0,h+1.221,d/2,span,.534,.196,'#d3d0c9','cream')
    box(0,h+.384,-1.59,.74,.129,.78,'#b8b9b3','metal')
   }
   else{
    box(0,2.84,d/2+.65,5.19,.178,1.89,'#888882','stone')
    for(const s of [-1,1])beam([s*2.18,2.78,d/2+1.43],[s*2.18,3.23,d/2-.1],.044,iron,'metal')
   }
  }
  for(let j of [-1,1]){
   box(0,h+.641,j*d/2,w+.26,.785,.244,parapet,'block')
   box(j*w/2,h+.618,0,.286,.738,d,parapet,'block')
   box(0,h+.982,j*d/2,w+.241,.055,.278,'#928e87')
  }
  if(name==='dormK'||name==='dormL'){
   // 0973、0974 两处门檐的位置按中轴对齐。柱子退到拱门两边。
   box(axis,2.975,d/2+.65,4.52,.206,1.69,'#85857d','stone')
   for(const k of [-1,1]){
    box(axis+k*2.11,1.47,d/2+1.19,.218,2.96,.218,white,'cream')
    block(axis+k*2.11,d/2+1.19,.218,.218,2.95)
   }
  }
  if(riverside)riversideRoof(w,d,h,H)
 })
}
