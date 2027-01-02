import {W,random as R,choose,loc,pos,at,mark,polyMark,block,curb,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,wall,zone,floorplan,stair} from './world.js'
import {PI,TAU,D} from './data.js'
import {lamp,bench,flowerbed} from './landscape.js'
export const ivory='#f5efdc', white='#faf8ef',dark='#344655',tile='#edece3',blue='#718e93',red='#ac5140',brick='#b3624e',roof='#586369',gold='#e7ba55',iron='#536467'
export function glass(x,y,z,w,h,a=0,lit=false,trim=true,clear=false) {
 if(w<=0||h<=0)return
 at(x,z,a,()=>{
  if(trim)box(0,y,0,w+.21,h+.21,.18,ivory,'trim')
  const tint=choose(['#c1c8c8','#dddedd','#d3dadc','#b2babc','#dce5dc','#eff1ed']),warm=lit||R()>.72
  box(0,y,.099,w,h,clear?.018:.066,tint,clear?'clearPane':warm?'lampglass':'glass')
  if(w>3&&trim)box(0,y-h/2-.111,.1,w+.36,.106,.41,ivory,'trim')
 })
}
import {brushDesk} from './brushDesk.js'
import {stairFront} from './libraryBay.js'
import {libraryInterior} from './libraryInterior.js'
import {southCourt,libraryStairs} from './dimensions.js'
import {inscription} from './art/inscription.js'
import {libraryScript} from './art/oldPlaques.js'
import {cooling} from './details.js'

// 南面正中一组四扇，左右各三扇。楼名在两排窗之间。
function libraryEntrance(){
 const frame='#d8d9d5'
 for(const [x,width,panes] of [[-4.05,2.76,3],[0,4.21,4],[4.05,2.76,3]]){
  box(x,4.81,7.89,width+.18,1.35,.46,'#d9d7d0','cream')
  for(const y of [6.54,10.79]){
   box(x,y,7.74,width,2.16,.14,'#526681','glass')
   for(let j=0;j<=panes;j++)box(x+width*(j/panes-.5),y,7.86,.063,2.18,.075,frame,'metal')
   for(const dy of [-1.08,.56,1.08])box(x,y+dy,7.866,width+.08,.066,.074,frame,'metal')
  }
 }
 inscription(0,8.675,7.71,7.81,1.88,.098,0,libraryScript,['#382e30','#201e22','#594d4c'])
 cooling(-5.16,5.83,8.115)
 for(const x of [-5.87,5.87])cyl(x,6.23,7.95,.072,11.91,'#acaea8','metal')
 for(let j=-15;j<=15;j++)box(j,12.244,10.55,.019,.036,5.46,'#999992')
 for(let j=8;j<=13;j++)box(0,12.244,j,30.84,.036,.019,'#999992')
}
export function library(){
 const {width:w,depth:d}=southCourt,h=15.42
 const building=W.buildings.find(b=>b.id==='library')
 libraryInterior(building)
 brushDesk()
 at(southCourt.x-12,southCourt.z+9.409,PI,services)
 at(southCourt.x+15,southCourt.z,0,readingRoom)
 at(southCourt.x,southCourt.z,PI,()=>{
  W.part='图书馆'
  zone('library',0,0,w,d,h+4);floorplan(w,d,0,0,'#9b856c')
  footing(w,d)
  libraryColonnade(d)
  for(let j=0;j<2;j++)at(0,0,j*PI,()=>{
   for(let side of [-1,1]){
    if(j===0){
     at(0,d/2,0,()=>stairFront(side,building))
     const inner=side>0?libraryStairs.west:libraryStairs.axis+libraryStairs.half
     const span=w/2-inner
     at(side*(inner+span/2),d/2+.012,0,()=>{
      // 西翼首层的窗与窗下字帖由水写台一起排布。
      for(let i=side>0?1:0;i<4;i++)windowRow(span-.58,side>0?3:4,2.15+i*3.83,0,2.23,2.71,false,false)
     })
    }else{
     for(let i=0;i<4;i++)at(side*13,7.712,0,()=>windowRow(12.6,4,2.15+i*3.83,0,2.23,3.03,false,false))
     box(side*20.89,h*.56,7.461,4.99,h*1.12,2.43,tile,'cream')
    }
    if(j===1)for(let i=side===-1?1:0;i<4;i++)glass(side*23.54,i*3.82+2.1,0,5.86,2.03,side*PI/2)
   }
   if(j===0){for(let i=1;i<4;i++)windowRow(12.1,4,2.1+i*3.8,7.74,1.83,2.82)}
  })
  // 双拱、门廊、楼名与庭院统一朝南，北侧可直望丽泽楼。
  at(0,0,PI,()=>{
  libraryEntrance()
  pad(0,9.84,30.4,6.62,.184,'#dfded3','stone')
  for(let side of [-1,1])for(let j of [0,1]){
    let u=side*(11.78+j*2.36)
    box(u,14.69,12.961,2.16,1.316,.145,'#466777','glass')
    box(u,14.69,13.04,.055,1.37,.064,'#b4bcc3')
  }
  for(let side of [-1,1])for(let j of [5.52,9.68]){
   let x=side*j
   cyl(x,6.18,11.94,.53,12.05,'#c9ccca','metal',.53,28)
   box(x,.68,11.94,1.45,1.09,1.45,'#d7d4c8','stone')
   box(x,1.25,11.94,1.63,.15,1.63,white,'stone')
   for(const y of [4.72,8.34])cyl(x,y,11.94,.547,.046,'#969b9b','metal',.547,28)
   cyl(x,11.64,11.94,.53,.95,'#d3d5d4','metal',1.39,28)
   cyl(x,12.15,11.94,1.396,.135,'#9ba09f','metal',1.394,28)
   block(x,11.94,1.22,1.22,13)
   shadow(x,11.94,3,3,.85,.191)
  }
  box(0,12.55,10.08,31,.58,6.8,ivory,'cream')
  box(0,14.71,9.81,30.6,4.04,6.23,tile,'cream')
  windowRow(20.06,8,14.69,12.952,2.52,2.493,false,false)
  box(0,15.56,0,w+.67,.43,d+.6,tile)
  box(0,15.93,0,w-.7,.48,d-1,'#6f6963','tar')
  // 0909：主屋面较暗，南北两面靠端塔的红棕短檐不穿过中间拱架。
  for(const side of [-1,1]){
   for(let j=0;j<4;j++)box(side*(2.66+4.67*j),16.19,0,.061,.052,d-1.2,'#918980','stone')
   box(side*20.89,17.327,-7.46,5.32,.19,2.71,'#76716d','stone')
   for(let j=0;j<=7;j++)box(side*(18.34+j*.73),17.829,-8.72,.045,.881,.045,'#e4e3d9','metal')
   for(const y of [17.86,18.264])box(side*20.89,y,-8.72,5.21,.046,.051,'#deded6','metal')
   box(side*13.37,16.587,-7.51,9.67,.175,.651,'#984e43','stone')
  }
  // 门楣上半径不同的两道白色拱圈，在弦梁上方留出透空区。
  for(let [radius,rise,size]of [[14.4,6.12,.398],[10.41,4.79,.29]]){
   for(let i=0;i<32;i++){
    let arcPoint=t=>[radius*Math.cos(t),16.58+rise*Math.sin(t),12.64]
    beam(arcPoint(i*PI/32),arcPoint((i+1)*PI/32),size,white,'cream',10)
   }
  }
  box(0,18.5,12.62,27.55,.61,.81,white,'cream')
  for(let dir of [-1,1])box(dir*6.48,19.591,12.619,.58,2.19,.62,white,'cream')
  box(0,19.47,12.62,.827,5.868,.76,white,'cream')
  // 0304、0312 两座独立白色屋顶间，四边都有金属护栏，间隙可见连管。
  for(const dir of [-1,1])box(0,16.231,dir*7.47,46.93,.665,.177,'#aaa9a0')
  for(const x of [1.42,8.37])at(x,-1.21,0,()=>{
   box(0,17.33,0,5.62,2.81,4.88,tile,'cream')
   box(0,18.754,0,5.95,.212,5.21,white)
   box(1.23,17.291,2.473,1.27,2.24,.114,'#774c44','wood')
   for(const dir of [-1,1]){
    for(let j=-4;j<=4;j++)cyl(j*.69,19.265,dir*2.48,.026,.85,'#929c9e','metal')
    for(let j=-2;j<=2;j++)cyl(dir*2.76,19.265,j*.824,.026,.85,'#929c9e','metal')
    for(const y of [19.25,19.69]){
     box(0,y,dir*2.48,5.633,.052,.056,'#929c9e','metal')
     box(dir*2.76,y,0,.056,.052,5.018,'#929c9e','metal')
    }
   }
  })
  for(const z of [-2.16,-.49])box(4.9,18.19,z,1.4,.095,.095,'#888a85','metal')
  for(let j=-4;j<=4;j++)box(j*2.496,14.649,13.075,.042,2.465,.183,'#d5d7d5')
  box(0,15.284,13.056,20.24,.089,.193,white)
  box(0,16.69,12.68,31,.56,.87,white)
  for(let j of [-1,1]){flowerbed(j*14,14,5.7,1.34);flowerbed(j*20,10,4.36,1.12)}
  })
 })
}
export function utilWing(x,z,w,d,n,theta=0,id='',name='',type='old',dy=0){
 at(x,z,theta,()=>{
  let classic=type==='old'||type==='general',academic=type==='lab'||type==='general'
  let modern=type==='new'||type==='dining',height=modern?3.53:3.69,H=n*height,col=modern?brick:classic?tile:'#e6e4d9'
  W.part=name||(id==='res'?'学生宿舍 · 自南向北第'+([-303,-342,-383,-422,-461,-501,-532].indexOf(z)+1)+'排':id==='food'?'学生食堂':id==='dorm'?'学生宿舍':W.part)
  if(id)zone(id,0,0,w,d,H)
  floorplan(w,d,0,0,modern?'#c3806b':'#b8aa94');footing(w,d)
  let deck=academic&&type==='lab'
  wall(0,deck?-1:0,w,d-(deck?2:0),H,col,modern?'brick':'cream')
  let nw=Math.max(3,Math.round(w/3.74))
  for(let j=0;j<2;j++)at(0,0,j*PI,()=>{
   for(let i=0;i<n;i++){
    let y=i*height+2.035
    if(j===0&&deck){
     for(let u=0;u<nw;u++){
      let xx=(u+.5)*w/nw-w/2
      if(u%3===0)paneDoor(xx,i*height+.13,d/2-1.975,1.46,2.51)
      else glass(xx,y,d/2-1.975,2.26,1.73,0,false,false)
     }
     if(i>0)balustrade(0,i*height+.072,d/2,w,1,white,'light')
     box(0,i*height+.048,d/2-1,w,.23,2.33,tile)
    }else {
     windowRow(w-1.15,nw,y,d/2+.041,1.73,type==='general'?3.65:2.33,false,!classic)
     if(modern||type==='general')box(0,i*height+.36,d/2+.1,w,.22,.327,white)
    }
   }
   if(modern)for(let i=0;i<=nw;i+=3)box((i-nw*.5)*(w-1.12)/nw,H*.5,d/2+.132,.42,H,.39,ivory)
   if(j===0&&deck){
    for(let k=0;k<=nw;k+=2)wall((k-nw*.5)*(w-.58)/nw,d/2-.19,.38,.416,H,white)
   }
   if(academic){
    for(let side of [-1,1]){
     box(side*w*.23,H*.52,d/2+.24,2.274,H*1.04,.877,white,'cream')
     glass(side*w*.23,H*.53,d/2+.71,1.27,H-.85)
    }
   }
   if(name&&j===0){
    let wd=Math.min(w*.52,14.22)
    let ht=type==='general'?4.6:3.89
    for(let k of [-1,1]){
     wall((wd/2-.27)*k,d/2+1.74,.56,.56,ht,white)
     paneDoor(.913*k,.14,d/2+.122,1.716,3)
    }
    box(0,ht+.142,d/2+.997,wd,1.28,2.11,ivory,'cream')
    sign(name,0,ht+.147,d/2+2.08,Math.min(wd-.31,name.length*1.456),1.065,modern?'#8f3d27':'#a27639')
   }
   for(let s of [-1,1])if(j===0)for(let i=0;i<n;i++)glass(s*(w/2+.044),i*height+2,0,2.71,1.85,s*PI/2,false,false)
  })
  if(modern){
   box(0,H-1.55,0,w+.56,3.11,d+.48,white)
   for(let j=0;j<2;j++)at(0,0,j*PI,()=>windowRow(w-.41,Math.round(nw*1.66),H-1.21,d/2+.3,1.75,1.5,false,false))
   if(type==='dining'){
    // 浅色平屋面四周设灰瓦坡檐，端部留出设备间。
    box(0,H+.13,0,w+.9,.32,d+.9,white)
    box(0,H+.54,0,w-9,.78,d-9,'#efe3c5','stone')
    for(let i=0;i<4;i++)at(0,0,i*PI/2,()=>{
     const a=(i%2?d:w)/2+.8,b=(i%2?w:d)/2+.8
     face([[-a,.22,b],[a,.22,b],[a-6,1.2,b-6],[-a+6,1.2,b-6]],'#777c88','slate')
     box(0,1.13,b-6,2*a-12,.36,.36,white)
     beam([-a,.24,b],[-a+6,1.24,b-6],.105,'#a4a7ac','stone',6)
    },H)
    for(const z of [-7,5]){
     box(21,H+1.75,z,8,1.7,9,ivory,'cream')
     box(21,H+2.66,z,8.6,.21,9.6,'#bbb7aa','stone')
    }
   }else pitched(w,d,H+.24,1.86)
  }else{
   box(0,H+.18,0,w+.98,.42,d+.89,tile)
   box(0,H+.421,0,w-.89,.13,d-.49,'#a3a59a','stone')
   for(let j of [-1,1])box(0,H+.63,j*d/2,w+.41,.54,.19,white)
  }
 },dy)
}
function readingRoom(){
 W.part='图书馆 · 阅览室'
 for(const [x,z,a]of [[-4.35,-4.79,PI/2],[7.816,-4.36,-PI/2],[-2.13,-7.03,0],[1.68,-7.03,0],[5.61,-7.03,0]]){
  at(x,z,a,()=>shelf())
 }
 for(let i of [-1,1])at(i<0?-2.26:3.672,-4.448,0,()=>{
  box(0,.965,0,2.76,.105,1.08,'#ecd2a3','wood')
  for(let s of [-1,1]){
   box(s*1.17,.547,0,.153,.831,.92,white)
   for(let f of [-.69,.69]){
    let z=s*.863
    cyl(f,.442,z,.058,.586,'#ac845e','wood')
    cyl(f,.703,z,.329,.09,'#86a8bc','flat',.338,12)
    box(f,.967,s*1.18,.62,.51,.1,'#98b7c9')
   }
  }
  box(0,1.129,0,.98,.24,.142,'#f0ecdf')
  block(0,0,2.76,2.34,1.27)
 })
 for(const i of [-2.25,3.67])box(i,3.721,-4.448,2.82,.09,.185,'#fffcec','light')
}
function shelf(){
 const wood='#d6b583'
 box(0,1.55,0,3.5,2.93,.16,wood,'wood')
 for(let x of [-1.75,0,1.75])box(x,1.55,.171,.12,2.93,.46,wood,'wood')
 for(let i=0;i<6;i++){
  let y=.3+i*.438
  box(0,y,.2,3.5,.07,.52,'#f0d598','wood')
  if(i===5)continue
  for(let j=0;j<12;j++){
   let x=-1.54+j*.273,hh=R(.235,.374)
   if(R()<.23)continue
   box(x,y+.025+hh/2,.236,.22,hh,.234,choose(['#638a91','#ded9c3','#7b7063','#b45f47','#93896d','#fbefcf']))
   box(x,y+.135,.358,.194,.033,.018,ivory)
  }
 }
 block(0,.15,3.52,.66,2.96)
}
export function oldWing(id,name,x,z,w,n,kind=0,theta=0,localY=0){
 at(x,z,theta,()=>{
  const lit=kind==='li',room=kind==='class',d=12.7,H=3.78,h=n*H,front=6.35,dist=-6.35
  W.part=name||W.part
  zone(id,0,0,w,d,h)
  footing(w,d);floorplan(w,d,0,0,'#b3a38b')
  if(lit){
    through(12.3,12.48,3.91)
    for(let j of [-1,1])wall(j*(w+12.3)/4,0,(w-12.3)/2,12.6,h,tile)
    box(0,(h+3.86)/2,0,12.33,h-3.86,12.63,tile,'cream')
    for(let u of [-4.18,0,4.18]){
     at(u,front-.01,0,()=>{
      item('cyl24_1','flat','#ccd1c6',loc(0,5.782,.092),[1.39,.16,1.39],0,[0,0,1])
      item('cyl24_1','metal','#4d6063',loc(0,5.782,.184),[1.267,.108,1.267],0,[0,0,1])
      for(let j=-4;j<=4;j++)box(0,5.782+.24*j,.248,2*Math.sqrt(1.5-(.24*j)**2),.032,.022,'#a6aba1','trim')
      for(let k of [-.43,.43])box(k,5.78,.25,.037,2.34,.03,'#a3a995')
     })
    }
    for(let j of [-1,1]){
     let bw=(w-14)/2
     at(j*(7+bw/2),front,0,()=>{
      for(let i=0;i<n-1;i++){
       let y=i*H
       box(0,y+2.05,0,bw-.7,2.8,.158,'#898e88')
       windowRow(bw-1,Math.ceil(bw/4.2),y+2.12,.084,1.89,2.31,false,false)
       balustrade(0,y+.12,.282,bw-.44,.987,white,'solid')
       for(let k of [-1,0,1])box(k*bw*.334,y+1.88,.315,.246,H,.269,white)
      }
     })
     box(j*7.88,h-1.9,front+.31,3.37,6.2,.78,tile,'cream')
     box(j*7.88,h+1.3,front+.31,3.57,.22,1.01,'#be7469')
    }
    box(0,9.53,front+.04,12.26,3.37,.158,'#808b86')
    for(let k of [-4,0,4])glass(k,9.47,front+.11,2,1.77)
    balustrade(0,7.668,front+.38,12.2,1.33,tile,'solid')
    box(0,13.14,front+.044,12.83,2.88,.14,'#89918c')
    balustrade(0,11.46,front+.38,12.53,1.09,tile,'solid')
    sign('丽 泽 楼',0,8.69,front+.51,10,1.24,'#f3d16a')
    for(let i=-5;i<=5;i++)archWindow(i*4.17,15.54,front+(Math.abs(i)===2?.73:.145),2.56,2.995,tile)
    for(let i of [-1,1])archWindow(i*7.88,11.78,front+.73,2.29,3.03,tile)
  }else{
   const rx=room?8.8:0,z0=-1.685,dep=9.23
   if(room){
    at(rx,z0,0,()=>classroom(false))
    for(let j of [-1,1]){
     let ww=w/2-6-j*rx
     wall(rx+j*(ww/2+6),z0,ww,dep,h,white)
    }
    box(rx,(h+3.8)*.5,z0,12.12,h-3.8,dep,tile,'cream')
   }else wall(0,z0,w,dep,h,tile)
   let bays=Math.max(6,Math.round(w/4.36)),sp=w/bays
   for(let i=0;i<n;i++){
    let y=i*H
    for(let j=0;j<bays;j++){
     let xx=(j+.5)*sp-w/2
     if(!room||i>0||Math.abs(xx-rx)>7.6){
      if(j%3===0)paneDoor(xx,y+.196,2.963,1.49,2.52)
      else glass(xx,y+2.13,2.97,sp*.74,1.86,0,false,false)
     }
    }
    box(0,y+.091,4.71,w,.225,3.68,white,'cream')
    if(i>0){
     balustrade(0,y+.18,6.17,w-.12,1.045,white,kind==='main'?'dark':'rail')
    }
    if(i>0||kind==='main')box(0,y+.138,6.38,w,.29,.23,white)
   }
   for(let j=0;j<=bays;j++){
    let u=j===0?-w/2+.19:j===bays?w/2-.19:j*sp-w/2
    wall(u,6,.368,.484,h,ivory)
    box(u,.71,6.03,.39,1.2,.51,'#98a59f','cream')
   }
   for(let j of [-1,1]){
    wall(j*(w/2-.16),4.535,.316,3.75,h,tile)
    if(id!=='mei')for(let i=0;i<n;i++)glass(j*(w/2+.056),i*H+2,-2,2.13,1.84,j*PI/2)
   }
   sign(name,0,H*2+.724,6.58,name.length*1.61,1.27,'#dfb248','#faf7e8',0)
   if(id==='mei'){
    at(w/2,0,PI/2,()=>{
     box(0,2.343,.18,10.43,4.4,.55,'#e3d3ac','block')
     box(0,2.17,.475,7.79,3.16,.08,'#61685f')
     pitched(11,1.36,4.67,.73)
     sign('怀朴寻道　守正出新',0,7.63,.099,9,1.04,'#ffe9a6','#bd3b31',0,'song')
    })
   }
  }
  at(0,-d/2-.012,PI,()=>{
   for(let i=0;i<n;i++)for(let j=0,nb=Math.round(w/3.82);j<nb;j++){
    let v=(j+.5)*w/nb-w/2
    if(i===0&&((room&&Math.abs(-v-8.8)<7.5)||(lit&&Math.abs(v)<7.7)))continue
    glass(v,i*H+2.13,0,w/nb*.72,1.74,0,false,false)
   }
   if(lit)sign(name,0,7.16,.15,5,1.15,gold)
  })
  box(0,h+.143,0,w+1.6,.397,d+1.22,white)
  box(0,h+.369,0,w+.54,.125,d+.3,'#999994','stone')
  for(let j of [-1,1]){
   box(0,h+.623,j*d/2,w+.54,.531,.273,lit?'#ce8779':tile,'cream')
   box(j*w/2,h+.623,0,.258,.53,d,white)
  }
  if(!lit)for(let j of [-1,1]){
   box(j*w*.342,h+1.12,-2.9,5.48,1.78,4.21,tile,'cream')
   box(j*w*.342,h+2.06,-2.9,5.83,.19,4.56,white)
  }
 },localY)
}
export function windowRow(width,n,y,z,h=1.84,w=2.4,lit=false,trim=true){
 let k=width/n
 for(let i=0;i<n;i++)glass(-width*.5+(i+.5)*k,y,z,Math.min(w,k-.35),h,0,lit,trim)
}
export function paneDoor(x,y,z,w=1.18,h=2.47,clr=iron) {
 box(x,y+h*.5,z,w+.21,h+.13,.17,clr)
 box(x,y+h*.5,z+.111,w,h,.05,'#cbcdbf','cream')
 glass(x,y+h*.67,z+.144,w-.13,h*.52,0,false,false)
 box(x+w*.35,y+.98,z+.22,.09,.29,.1,'#c8b07c','metal')
}
export function balustrade(x,y,z,w,h=1.03,c=white,style='rail'){
 if(style==='solid')box(x,y+h*.5,z,w,h,.2,c,'cream')
 else{
  let base=style==='light'?.14:.34
  box(x,y+base*.5,z,w,base,.185,c,'cream')
  box(x,y+h-.044,z,w,.083,.116,style==='dark'?dark:c)
  box(x,y+h-.2,z,w,.045,.085,c,'trim')
  let n=Math.ceil(w/.327)
  for(let k=0;k<=n;k++)box(x-w/2+w*k/n,y+(base+h)/2,z,.029,h-base,.036,style==='dark'?dark:iron,'trim')
 }
 box(x,y+h,z,w,.077,.236,'#a4a999','metal')
}
// 拱腹保持开口，立面和地面通道各自建网。
export function arch(x,z,r,base,h,d,c=ivory,mat='cream',lip=.12,rise=r) {
 const n=20
 if(h<base+rise)h=base+rise
 for(let i=0;i<n;i++){
  let a=i*PI/n,b=(i+1)*PI/n
  let u=x+r*Math.cos(a),v=x+r*Math.cos(b),p=base+Math.sin(a)*rise,q=base+Math.sin(b)*rise
  for(let side of [1,-1]){
   let t=z+side*d/2
   face([[u,p,t],[v,q,t],[v,h,t],[u,h,t]],c,mat,[[u,p],[v,q],[v,h],[u,h]])
   if(lip)face([[u,p,t+side*.018],[v,q,t+side*.018],[x+(r+lip)*Math.cos(b),base+(rise+lip)*Math.sin(b),t+side*.018],[x+(r+lip)*Math.cos(a),base+(rise+lip)*Math.sin(a),t+side*.018]],white,'flat')
  }
  face([[u,p,z+d/2],[v,q,z+d/2],[v,q,z-d/2],[u,p,z-d/2]],c,'flat')
 }
}
// 教学楼中间的单跨圆拱。宿舍院门、穿堂与教学楼共用同一拱券。
export const centreArchRadius=1.466
export function centreArch(x,z,y,top){
 arch(x,z,centreArchRadius,y+1.803,top,.416,'#f3f3f0','cream',.075)
}
export function archWindow(x,y,z,w,h,col=white){
 at(x,z,0,()=>{
  let r=w/2,b=y+h-r
  box(0,y+h/2,0,w+.12,h+.14,.144,col)
  box(0,y+(h-r)/2,.094,w,h-r,.068,'#87a0ae','glass')
  for(let i=0;i<14;i++){
   let a=i*PI/14,v=(i+1)*PI/14
   face([[0,b,.127],[r*Math.cos(a),b+Math.sin(a)*r,.127],[r*Math.cos(v),b+Math.sin(v)*r,.127]],'#485f6c','flat')
  }
  box(0,b,.152,w,.063,.05,dark)
  for(let j of [-1,0,1])beam([0,b,.166],[Math.cos((j+2)*PI/4)*r,b+Math.sin((j+2)*PI/4)*r,.166],.024,dark,'flat',4)
 })
}
export function pitched(w,d,y,h,c=roof,o=.72){
 const a=w/2+o,b=d/2+o,k=Math.max(0,a-b*.87)
 box(0,y-.22,0,2*a,.29,2*b,white)
 box(0,y-.05,0,2*a+.21,.168,2*b+.21,c,'slate')
 for(let side of [-1,1]){
  face([[-a,y,b*side],[a,y,b*side],[k,y+h,0],[-k,y+h,0]],c,'slate')
  face([[a*side,y,b],[a*side,y,-b],[k*side,y+h,0]],c,'slate')
  for(let j of [-1,1])beam([k*side,y+h+.08,0],[a*side,y+.104,b*j],.105,'#788184','flat',6)
 }
 if(k>.08)box(0,y+h+.067,0,k*2+.12,.143,.2,'#707c83')
}
export function footing(w,d,x=0,z=0){
 for(let j of [-1,1]){
  shadow(x,z+j*d/2,w*1.48,6,.82,.134)
  shadow(x+j*w/2,z,6,d*1.5,.86,.132)
 }
}
export function steps(x,z,w,d,height,n,base=0,c='#c3bdb3'){
 at(x,z,0,()=>{
  for(let i=0;i<n;i++){
   let h=height*(i+1)/n
   box(0,base+h/2,d/2-d*(i+.5)/n,w,h,d/n+.002,c,'stone')
   box(0,base+h-.014,d/2-d*i/n-.018,w,.051,.085,ivory,'trim')
  }
  stair(0,0,w,d,base,base+height)
  mark(0,0,w,d,'#d1c7b8',3)
 })
}
function arcade(w,d,h,finish,lip){
 let openings=[[-4.17,1.02],[0,1.61],[4.17,1.02]],edge=-w/2
 for(let [u,r] of openings){
  let delta=u-r-edge
  if(delta>0)wall(edge+delta/2,0,delta,d,h,finish,'cream')
  arch(u,0,r,2.14,h,d,finish,'cream',lip)
  edge=u+r
 }
 wall((edge+w/2)*.5,0,w/2-edge,d,h,finish,'cream')
}
function libraryColonnade(d){
 // 前后两排拱券落在柱墩上。中间是平顶明柱，柱距按两端开间推定。
 pad(0,0,12,d+.6,.182,'#c9c7be','floor')
 for(const x of [-2.38,2.38])box(x,3.74,0,.506,.349,d-.98,tile)
 for(const side of [-1,1]){
  at(0,side*(d/2-.25),0,()=>arcade(12,.5,3.93,tile,.077))
  for(const x of [-2.38,2.38]){
   const z=side*d/6
   wall(x,z,.662,.678,3.91,tile)
   box(x,.727,z,.681,1.16,.699,'#77797a')
   box(x,3.574,z,.899,.297,.893,tile)
  }
  box(0,3.718,side*d/6,12,.394,.48,tile)
  for(const x of [-1.61,1.61,-3.15,3.15,-5.19,5.19]){
   const trim=x+Math.sign(x)*(Math.abs(x)===3.15?-.068:.068)
   box(trim,1.16,side*(d/2+.053),.131,1.965,.075,'#909191','metal')
  }
  box(0,3.794,side*d/3,1.249,.159,.203,'#abadab')
  box(0,3.703,side*d/3,1.144,.034,.144,'#fffce8','light')
  for(const x of [-5.59,-2.38,2.38,5.59]){
   box(x,.744,side*(d/2+.025),Math.abs(x)>5?.8:1.53,1.15,.065,'#797975')
  }
  box(0,3.95,side*(d/2+.12),.184,.127,.32,'#e0ded4')
  box(0,3.939,side*(d/2+.29),.123,.087,.037,'#333735')
  box(-1.13,3.868,side*(d/2+.048),.45,.178,.051,'#e4c84a')
 }
 cooling(2.11,4.87,d/2+.346)
 box(-2.308,.934,-d/2-.083,.746,.426,.058,'#383839')
 for(let i=0;i<3;i++)box(-2.308,1.041-i*.108,-d/2-.117,.591,.016,.014,'#b0af9f')
}
export function through(w,d,h=3.9,finish=tile,lip=.09) {
 arcade(w,d,h,finish,lip)
 pad(0,0,w,d+.6,.182,'#d5cdbf','floor')
 for(let j of [-1,1])for(let u of [-2.1,2.1]){
   box(u,1.48,j*(d*.5+.041),1.13,1.07,.103,'#5a5549')
 }
}
export function classroom(modern=false){
 W.part=modern?'萤竹楼 · 示意教室':'光华楼 · 示意教室'
 // 近景样板间，x 方向黑板在左侧，两个出入口面向外廊。
 const Wd=12,dep=9,H=3.85
 pad(0,0,Wd,dep,.164,'#e4ddcf','floor')
 for(let side of [-1,1]){
  wall(side*5.927,0,.16,dep,H,tile)
  box(side*5.83,.71,0,.079,1.1,dep,'#aac2bc')
  for(let j of [-1,0,1]) {
    let u=side*5.833
    if(side<0)continue
    box(u,2.18,j*2.3,.05,1.66,2.05,'#cdbf9c','wood')
    for(let k=0;k<5;k++)box(u-.038,R(1.97,2.45),j*2.3+(k-2)*.328,.03,.59,.28,choose(['#f9e9bd','#e4ecec','#daecde','#f6e7c6']))
  }
 }
 wall(0,-4.414,12,.197,.97,tile)
 box(0,3.395,-4.414,12,.966,.22,white)
 block(0,-4.414,12,.193,H)
 for(let i=0;i<6;i++){
  let x=-5+i*2
  box(x-.93,1.92,-4.421,.21,2.12,.21,tile)
  for(let j of [-1,1]){
   box(x+j*.33,1.953,-4.421,.06,2,.09,iron)
   box(x,2.51,-4.42,1.72,.069,.11,iron)
  }
 }
 for(let j of [-1,1]){
  wall(j*5.681,4.42,.638,.181,H,tile)
  box(j*4.56,3.348,4.42,1.64,1,.181,tile)
  for(let k of [-1,1])box(j*4.56+k*.784,1.52,4.41,.086,2.81,.25,'#426566')
  box(j*4.56,2.889,4.42,1.64,.14,.28,'#426566')
  sign('示意教室',j*4.56,3.34,4.523,1.48,.39,'#ffffff','#286354',0,'sans')
 }
 wall(0,4.42,7.51,.18,H,tile)
 for(let j of [0,PI])at(0,4.42,j,()=>windowRow(7.24,3,2.07,.086,1.57,2.06))
 box(0,3.83,0,Wd,.22,dep,'#f7f0dc')
 at(-5.74,0,PI/2,()=>{
   box(0,2.1,0,5.6,1.83,.14,'#a3a49c','metal')
   box(0,2.1,.08,5.48,1.72,.03,'#29514a')
   box(0,1.18,.15,5.62,.1,.25,ivory)
   sign('怀朴寻道　守正出新',0,3.36,.12,4.83,.422,'#b02a24','',0,'song')
   sign('大余中学',0,2.26,.118,2.14,.58,'#e5ead8')
   box(0,.238,.93,6.81,.148,1.81,'#c5aa84','wood')
   box(0,.768,1.13,1.81,.981,.73,'#be905b','wood')
   box(0,1.26,1.13,1.92,.079,.84,'#e8c494','wood')
   block(0,1.13,1.85,.75,1.22)
  })
 for(let i=0;i<5;i++)for(let j of [-3.12,-2.28,-.48,.39,2.2,3.05]){
   let x=-2.45+i*1.43,z=j
   desk(x,z,modern)
 }
 for(let x of [-3,0,3])for(let z of [-2.5,0,2.5])box(x,3.64,z,1.4,.13,.22,'#fffae4','light')
}
function desk(x,z,modern){
 const c=modern?'#e0ba83':'#c7935e'
 box(x,1.012,z,.537,.075,.738,c,'wood')
 box(x,.853,z,.478,.25,.705,modern?'#aac7d0':'#b48e6b')
 for(let j of [-1,1]){
  box(x,.54,z+j*.29,.06,.78,.054,iron,'trim')
  box(x+.577,.39,z+j*.215,.046,.5,.048,iron,'trim')
 }
 box(x+.552,.646,z,.388,.061,.528,modern?'#71909d':'#b0885d')
 box(x+.77,.885,z,.061,.445,.535,modern?'#6e94a4':'#c69a65')
 if(R()<.62){
  box(x-.028,1.075,z+.05,.31,.064,.239,'#eae6d4','flat',.11)
  box(x-.026,1.115,z+.05,.32,.028,.245,choose(['#a5bdad','#f6e8c7','#7c9dba','#d66d4b']),'flat',.11)
 }
 block(x+.26,z,1.04,.745,1.12)
}
// 图书馆西翼，打印室、库房的门朝向馆内。设备陈设按用途推演。
function services(){
 W.part='图书馆 · 打印室及课本库房'
 for(let side of [-1,1])at(side*3.0,0,0,()=>{
   const paper='#f3eddd',steel='#626b6d',beige='#d8d8c9'
   box(0,3.724,5.231,2.5,.088,.197,'#fbf7db','light')
   if(side===-1){
     for(let i=0;i<2;i++)at(-1.74+i*1.91,3.47,0,()=>{
       wall(0,0,1.24,1.035,1.293,beige)
       for(let k=0;k<3;k++){
        box(0,.409+k*.206,.544,1.073,.181,.027,'#ecebdf')
        box(0,.423+k*.206,.57,.36,.046,.025,steel)
       }
       box(0,1.17,.524,1.041,.207,.079,steel)
       box(-.082,1.39,0,1.179,.136,1.04,'#bfc6c1')
       box(-.185,1.499,-.071,.85,.078,.674,white)
       box(.438,1.419,.508,.305,.179,.096,'#344c59')
       box(.43,1.424,.562,.212,.096,.016,'#9bc0ce','light')
     })
     box(2,.906,5.57,1.23,.103,2.664,'#bd9362','wood')
     block(2,5.57,1.23,2.664,.979)
     for(const z of [4.47,6.67])box(2,.527,z,1.126,.768,.11,beige)
     for(let i=0;i<3;i++)box(2,1.133+i*.024,4.77+i*.706,.856,.312,.52,paper)
   }else{
     for(let z of [2.99,4.21]){
      for(let x of [-2.478,0,2.478])box(x,1.532,z,.063,2.702,.76,steel,'metal')
      block(0,z,5,.782,2.94)
      for(let i=0;i<5;i++){
       const y=.306+i*.556
       box(0,y,z,5.067,.086,.832,beige,'metal')
       for(let j=0;j<8;j++){
        let x=(j-3.5)*.606
        box(x,y+.242,z,.514,.393,.678,(i+j)%3===0?'#a18a65':'#c4a97a')
        box(x,y+.249,z+.348,.261,.103,.018,paper)
       }
      }
     }
     for(let k of [-1,1]){
      const x=1.87*k
      for(let j=0;j<3;j++){
       let z=5.27+j*.665
       const height=.12*(3+(k+j+1)%5)
       box(x,.16+height/2,z,.958,height,.591,paper)
       box(x,.17+height,z,.974,.032,.608,['#af5843','#347384','#6b924e'][j])
       for(let i of [-1,1])box(x+i*.304,.17+height/2,z,.045,height+.064,.626,'#bc995d')
       block(x,z,.98,.63,height+.17)
      }
     }
   }
 })
 // F103 靠墙留两台设备，中间三道门保持畅通。
 for(let i=0;i<2;i++){
  const x=-6.457,z=2.817+i*1.054
  wall(x,z,.748,.986,1.337,'#878f8b')
  box(x-.39,.937,z,.035,.472,.899,'#4f625f')
  for(let j=-2;j<=2;j++)box(x-.421,.916+j*.057,z,.02,.023,.77,'#adbbb6')
 }
}
