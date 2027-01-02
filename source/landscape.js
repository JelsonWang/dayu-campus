import {squareBed} from './treeBeds.js'
import {wallFoot} from './academyRoad.js'
import {clearStairs} from './newPlan.js'
import {W,random as R,choose,loc,pos,at,mark,polyMark,lineMark,block,curb,item,box,ell,cyl,beam,face,sign,seg,strip,arc,rounded,pad,shadow,wall,zone} from './world.js'
import {TAU,PI,D,oldCourt,fieldBank,westRim,terraceBanks,terraceKnots,campusLevel,ground,clamp,mix,rng,smooth,inside} from './data.js'
const shades=['#709641','#48723a','#769c4b','#648839','#47733e','#658e4d','#91a845','#568347']
const bright=['#92b758','#7aa443','#628937','#61954c','#6f9d4a','#809947','#96b353','#74a545']
const bark=['#7b6448','#604f3b','#84705c','#80654a','#594531']
const pale='#e7dfc9', verge='#94af75',tile='#e6ded1',edge='#c6c5b4'
import {distantPagoda} from './kuixing.js'
import {forest,oppositeBank} from './backdrop.js'
import {yardBanks,yardKnots,splitRoadBanks} from './fitnessPlan.js'
import {lawnStrip} from './newCampus/strips.js'
export function groundBase(c){
 // 郊野起伏和城镇远景由程序生成，保持校园本身的主轴和河岸轮廓。
 const modern=c.id==='new',cx=modern?-32:0,cz=modern?-202:-90
 const grid=modern?[ -320,-620,250,110,9 ]:[-710,-665,720,550,80]
 const [x0,z0,x1,z1,step]=grid
 if(modern){
  let xs=[-480,-344,-295,-250,-200,-161,-151,-148,-145,-142,-140,-137.7,-134,-126,-120,-70,-30,-28,-26,-24,-22,-20,-18,-16,0,16,18,20,22,24,26,28,30,33,37,41,45,49,90,147,153,165,182,202,270,330,450]
  let zs=[-675,-340,-302,-294,-287,-280,-269,-258,-246,-235,-224,-213,-202,-191,-180,-169,-158,-147,-134,-124,-96,-40,-17,0,2.4,3.8,5,6.5,8,10,11.8,13,16,19,22,25,28,30,34,42,51,72,112]
  xs=[...new Set(xs.concat(terraceBanks,yardBanks))].sort((a,b)=>a-b)
  zs=[...new Set(zs.concat(terraceKnots,yardKnots))].sort((a,b)=>a-b)
  // 环山路两侧和折返梯每半米取样，保留陡坡折线和平台边缘。
  const stairX=[...new Set(xs.concat(Array.from({length:257},(_,i)=>-110+i*.5)))].sort((a,b)=>a-b)
  zs=[...new Set(zs.concat(Array.from({length:181},(_,i)=>-286+i*.5)))].sort((a,b)=>a-b)
  // 加密操场周边，避免稀疏地形穿过两端弯道。
  const fieldX=[...new Set(xs.concat([fieldBank.toe,fieldBank.toe+fieldBank.run],Array.from({length:65},(_,i)=>-268+2*i)))].sort((a,b)=>a-b)
  zs=[...new Set(zs.concat(Array.from({length:101},(_,i)=>-162+2*i)))].sort((a,b)=>a-b)
  const rowGrass=lawnStrip(points=>face(points,'#94b867','grass'))
  for(let j=1;j<zs.length;j++){
   const columns=zs[j]>=-286&&zs[j]<=-196?stairX:zs[j]>=-162&&zs[j]<=38?fieldX:xs
   for(let i=1;i<columns.length;i++){
    const l=columns[i-1],r=columns[i]
    const cell=[[l,zs[j-1]],[l,zs[j]],[r,zs[j]],[r,zs[j-1]]]
    const stairs=l<20&&r> -62&&zs[j-1]< -242&&zs[j]> -286
    for(const poly of stairs?clearStairs(cell):splitRoadBanks(cell)){
     // 墙脚和墙顶共用平面坐标，分两侧取高，避免草地斜穿砖墙。
     const x=(l+r)/2,d=-(zs[j-1]+zs[j])/2
     const tone=['#bcbab1','#bdbbb2','#bab9af'][Math.abs(Math.floor(d/5)*7+Math.floor(x/4)*5)%3]
     // 在阶席上段按坡顶线切分网格，避免按格心换材质形成锯齿。
     if(d>195.5&&d<203&&l>=-83&&r<=-76.5){
      const bank=[],lawn=[]
      let a=poly.at(-1),u=a[0]-westRim(-a[1])
      for(const b of poly){
       const v=b[0]-westRim(-b[1])
       if(u*v<0){
        const cut=a.map((n,k)=>mix(n,b[k],u/(u-v)))
        bank.push(cut);lawn.push(cut)
       }
       if(v<=0)bank.push(b)
       if(v>=0)lawn.push(b)
       a=b;u=v
      }
      for(const part of [bank,lawn])if(part.length>=3){
       face(part.map(([u,z])=>[u,ground(u,z,c.id)-.049,z]),part===bank?tone:'#94b867',part===bank?'stone':'grass')
      }
      continue
     }
     const concrete=d>=149&&d<245&&x<westRim(d)&&Math.hypot(x+69,Math.max(d-225,0))<24.8
     const points=poly.map(([u,z])=>{
      let h=stairs?campusLevel(u,z):ground(u,z,c.id)
      if(d>245&&z===-245)h=wallFoot(u,245,h)
      return [u,h-.049,z]
     })
     // 西北角沿砖墙端面切平，封住护坡从墙脚到弯道路缘的侧面。
     if(concrete&&zs[j-1]===-245){
      const side=[l,r].map(u=>{
       const h=ground(u,-245,c.id)
       return [[u,h-.049,-245],[u,wallFoot(u,245,h)-.049,-245]]
      })
      face([...side[0],...side[1].reverse()],tone,'stone')
     }
     if(concrete||W.collect)face(points,concrete?tone:'#94b867',concrete?'stone':'grass')
     else rowGrass.add(points)
    }
   }
   rowGrass.flush()
  }
  box(0,-9.45,0,1800,1.15,1800,'#819f55','grass')
 }else {
  // 章水沿校园北侧转弯，水面低于两岸。
  // Google 卫星图以球场和金球配准。分别沿校侧河堤和对岸临河路取点，保留两处弯道。
  const section=[
   [-760,-818,-919],[-490,-697,-803],[-320,-610,-692],[-224,-552,-634],[-162,-504,-608],
   [-128,-461,-588],[-95,-389,-555],[-71,-337,-531],[-47,-289,-499],[-21,-235,-465],
   [3,-192,-405],[29,-153,-359],[49,-130,-324],[78,-107,-272],[108,-91,-224],
   [142,-79,-186],[166,-70,-164],[194,-57,-144],[230,-40,-121],[262,-26,-103],
   [304,-11,-88],[355,-2,-78],[405,1,-65],[457,-5,-61],[512,-9,-68],[580,-15,-73],
   [628,-18,-71],[672,-15,-61],[757,17,-38]
  ]
  const bank=section.map(([x,z])=>[x,z]),far=section.map(([x,,z])=>[x,z])
  for(let i=1;i<bank.length;i++){
    let a=bank[i-1],b=bank[i],u=far[i-1],v=far[i]
    // 只在运动区细分地表，沿河岸裁切。篮球场内的石坡和四级台阶由 oldCourts 单独铺设。
    const {west,east,north,south}=oldCourt
    const grass='#a7b97c'
    if(b[0]<=-162||a[0]>=29){
     face([[a[0],0,a[1]],[a[0],0,760],[b[0],0,760],[b[0],0,b[1]]],grass,'grass')
    }else{
     const bankZ=x=>mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))
     for(let l=a[0],r;l<b[0];l=r){
      // 坡道旁加密。地势不变的连续格合成一块地面。
      r=Math.min(b[0],l+(l>=-100&&l< -78?.6:2),l<west?west:l<east?east:b[0])
      const court=l>=west&&r<=east,end=court?north:-100
      const row=z=>[l,r].map(x=>{
       const t=Math.max(z,bankZ(x))
       return [x,ground(x,t,'old'),t]
      })
      let top=row(-300),prev=top
      const draw=(p,q)=>face([p[0],q[0],q[1],p[1]],grass,'grass')
      if(a[1]< -300||b[1]< -300)draw(row(-800),top)
      for(let z=-300;z<end;){
       z=Math.min(end,z+(l> -100&&l< -78&&z> -154?.6:2))
       const cur=row(z)
       if(cur[0][1]!==prev[0][1]||cur[1][1]!==prev[1][1]){
        if(top!==prev)draw(top,prev)
        draw(prev,cur)
        top=cur
       }
       prev=cur
      }
      if(top!==prev)draw(top,prev)
      const t=court?south:end
      face([[l,0,t],[l,0,760],[r,0,760],[r,0,t]],grass,'grass')
     }
    }
    face([[u[0],0,-1050],[u[0],0,u[1]],[v[0],0,v[1]],[v[0],0,-1050]],'#98ab75','grass')
    for(let [m,n] of [[a,b],[u,v]])seg(m,n,L=>{
      box(0,-1,0,L+.35,2.3,2,'#908974','block')
      box(0,.21,0,L+.3,.3,2.3,'#d2be9b','stone')
    })
  }
  box(0,-1.87,-354,1520,.25,1320,'#517b7a','water')
  polyMark(bank.concat(far.slice().reverse()),'#8bcac8',2)
  for(let i=1;i<bank.length;i++){
   let a=bank[i-1],b=bank[i],u=far[i-1],v=far[i]
   for(let j=0;j<24;j++){
    let t=R(.01,.99),z=mix(mix(a[1],b[1],t),mix(u[1],v[1],t),R(.04,.95))
    box(mix(a[0],b[0],t),-1.73,z,R(.4,5),.012,R(.04,.18),choose(['#789997','#6e8c8e','#a4b7af']),'water',R(-.09,.09))
   }
   let l=Math.hypot(a[0]-b[0],a[1]-b[1])
   for(let j=0;j<l;j+=R(4,9)){
    let t=j/l,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t)
    if(x>-115&&x<199&&z>-313){
     ell(x,-.27,z+1.8,R(1,3),R(.7,1.6),R(.6,1.6),choose(shades),'hedge','bush')
    }
    if(x>-348&&x<408)smallTree(x,mix(u[1],v[1],t)-4,R(4,10))
   }
  }
  let bridge=(x,z,length,wide,ang)=>at(x,z,ang,()=>{
    box(0,.15,0,wide,.9,length,'#bcb7ab','asphalt')
    for(let side of [-1,1]){
     box(side*wide*.49,.82,0,.34,.44,length,'#c4c1b4')
     box(side*wide*.49,1.488,0,.113,.128,length,'#e7e4d5')
     for(let j=-length/2;j<length/2;j+=2.72)box(side*wide*.49,1.22,j,.135,.59,.142,'#deded6')
     box(side*wide*.32,.63,0,.16,.04,length,'#ffefc1','line')
    }
    for(let j=-length/2;j<length/2;j+=15)box(0,-1.4,j,wide*.68,2.6,1.1,'#b4a995','stone')
    mark(0,0,wide,length,'#e9dfcb',3)
  })
  bridge(371,-38.6,94,16.9,-.26);bridge(314.6,-48.4,93,3.6,-.249)
  bridge(604,-45,76,14,-.138);bridge(-40.6,-373.4,127,13.92,-1.002)
  // 校园内树列与建筑材料使用单独的随机序列，避免河岸细分影响庭院里的物件。
  cityBlocks()
  W.rand=rng(2358671640)
 }
 mountains(cx,cz,modern)
 if(modern)forest();else{oppositeBank();distantPagoda()}
}
export function tree(x,z,h=8,style='regular',dy=0,paintBase=false) {
 const young=style==='sapling',historic=style==='old',pop=young||style==='pop'
 const camphor=style==='camphor',banyan=style==='banyan',elaeocarpus=style==='elaeocarpus'
 const broad=camphor||banyan
 const c=h*(historic?.54:pop?.155:banyan?.53:camphor?.448:elaeocarpus?.251:R(.28,.4))
 const tr=h*(historic||broad?.32:pop?.37:.43)
 const [X,Z]=pos(x,z)
 if(W.data.id==='old'&&W.oy===0)dy+=ground(X,Z,'old')
 if(!historic&&W.trees.some(t=>Math.hypot(X-t[0],Z-t[1])<Math.min(c,t[2])*1.25))return
 if(W.solid(X,Z,.46))return
 W.trees.push([X,Z,c]);let trunk=choose(bark),r=h*(historic?.055:broad?.034:pop?.016:.024)
 at(x,z,R(0,TAU),()=>{
  let lean=R(-.26,.4)*(young?.21:1)
  const white=paintBase||W.data.id==='old'&&Z>6&&Z<15&&X<120
  const foot=white?'#e7e5d9':trunk
  // 刷白段和树身共用一条轴线。根颈逐段收窄，不再把白漆套在倾斜的棕色主干上。
  const axis=y=>[lean*(y-.05)/(tr+.3),y,0],sides=historic?16:10
  if(white){
   beam(axis(.04),axis(.476),r*1.39,foot,'bark',sides,r*1.04)
   beam(axis(.45),axis(1.535),r*1.06,foot,'bark',sides,r*.95)
   beam(axis(1.523),axis(tr+.35),r*.948,trunk,'bark',sides,r*.62)
  }else{
   beam(axis(.05),axis(tr+.35),r,trunk,'bark',historic?16:8,r*.62)
   cyl(0,.39,0,r*1.36,.7,trunk,'bark',r)
  }
  block(0,0,r*1.92,r*1.92,h*.55)
  shadow(0,0,c*3.1,c*2.8,.67,.16)
  shadow(0,0,r*7+1.2,r*7+1.2,.94,.17)
  // 0930 田径场南弯保留修枝后的低矮树形和零星新叶。
  if(style==='pruned'){
   for(let i=0;i<5;i++){
    const a=i*TAU/5,dx=Math.cos(a)*h*.173,dz=Math.sin(a)*h*.173
    const foot=[lean*.67,tr*.68,0],fork=[lean+dx*.76,tr+R(.04,.16)*h,dz*.76]
    beam(foot,fork,r*.57,trunk,'bark',7,r*.39)
    for(let j of [-1,1]){
     const tip=[lean+dx-j*dz*.37,h*R(.73,.99),dz+j*dx*.37]
     beam(fork,tip,r*.36,trunk,'bark',7,r*.18)
     if(i%2===0||j>0)ell(...tip,h*.081,h*.062,h*.078,choose(['#759042','#618040']),'hedge','bush',a)
    }
   }
   return
  }
  const n=historic?12:broad?10:pop?5:7
  if(historic)for(let i=0;i<8;i++){
   // 根系只在池土上略露出一段。树穴最窄侧半宽 1.37 米。
   const a=i*TAU/8+R(-.19,.19),reach=R(.89,1.21),bend=R(-.13,.13)
   const root=(t,h,k=0)=>[reach*t*Math.cos(a+k),h,reach*t*Math.sin(a+k)]
   const joint=root(.68,.202,bend)
   beam(root(.37,.313),joint,.133,trunk,'bark',8,.085)
   beam(joint,root(1,.135),.086,trunk,'bark',7,.026)
  }
  let mode=choose([0,1,2])
  let cc=choose(shades)
  for(let i=0;i<n+2;i++){
   let a=i*2.4+R(-.13,.13),t=i<n?R(.36,.76):.08
   let u=c*t*Math.cos(a),v=c*t*Math.sin(a)
   let y=h*(i<n?R(.52,.76):.855)
   let w=c*R(.49,.74),height=h*R(.14,.223)
   if(young){
    // 新植的行道树留出通透的枝间空隙，三根支架上方露出分枝。
    u*=1.47;v*=1.47
    height*=.68;w*=.81;y=h*(.604+i*.052)
   }else if(pop){height*=1.5;w*=1.15;y=h*(.48+i*.063)}
   if(elaeocarpus){height*=1.38;y=h*(.43+i*.058)}
   if(broad&&i<n){u*=1.18;v*=1.18;height*=.85}
   if(i<n){
    let p1=[lean,tr*R(.6,.94),0],p2=[u*.6+lean*.4,tr+(y-tr)*.32,v*.5],p3=[u,y-.24*height,v]
    beam(p1,p2,r*.51,trunk,'bark',6,r*.32)
    beam(p2,p3,r*.33,trunk,'bark',6,.034)
    if(banyan&&i%2===0){
     for(let j=0;j<3;j++){
      const root=[p2[0]+.117*j,p2[1],p2[2]]
      beam(root,[root[0]+.071,.21+j*.83,root[2]-.16],.032,trunk,'bark',5,.015)
     }
    }
    if(historic){
     let ang=a+.9
     let tip=[p2[0]+Math.cos(ang)*c*.5,p2[1]+h*.22,p2[2]+Math.sin(ang)*c*.54]
     beam(p2,tip,r*.3,trunk,'bark',6,r*.13)
     ell(...tip,w*.72,height*.86,w*.76,choose(shades),'canopy','crown1')
    }
   }
   let tint=i<n?R()<.48?cc:choose(shades):choose(bright)
   ell(u,y,v,w,height,w*R(.76,1.1),tint,'canopy','crown'+(i%3),a)
   if(young){
    const l=Math.cos(a+.8),m=Math.sin(a+.8)
    if(i<n)beam([u*.71,y-.925,v*.72],[u+.446*l,y+.163,v+.446*m],.018,trunk,'bark',5,.009)
    for(const k of [-1,1])item('leaves','leaves',tint,loc(u+w*.788*l*k,y+.346*k,v+w*.788*m*k),[w*1.446,height*1.17,w*1.446],W.a+a+k*.563)
   }else if(!pop){
    for(let j=0;j<(historic?7:3);j++){
     let a2=a+R(-2.1,2.1),xx=u+w*.75*Math.cos(a2),zz=v+w*.75*Math.sin(a2)
     let yy=y+height*R(-.6,.86)
     item('leaves','leaves',j===0?tint:choose(bright),loc(xx,yy,zz),[w*.83,height*.95,w*.87],W.a+R(0,5))
    }
   }
  }
 },dy)
}
export function smallTree(x,z,h,dy=0) {
 const [px,pz]=pos(x,z)
 if(inside(W.edge,px,pz)||[[.66,0],[-.66,0],[0,.66],[0,-.66]].some(([dx,dz])=>inside(W.edge,px+dx,pz+dz)))block(x,z,.053*h,.053*h,h)
 let s=R(.27,.45)*h
 cyl(x,dy+.26*h,z,.025*h,h*.55,'#745c44','ground',.012*h,5)
 for(let i=-1;i<=1;i++)ell(x+i*s*.55,dy+h*(i?.58:.72),z+R(-.35,.35)*s,s*.81,h*R(.27,.38),s,choose(shades),'canopy','tiny',i*.7)
}
export function hedge(x,z,w,d,h=.68,dy=0,blocking=false) {
 box(x,dy+h/2+.095,z,w,h,d,choose(['#75943b','#57783a','#6d8d43','#62863f']),'hedge')
 if(blocking)block(x,z,w,d,h)
 if(w*d<50)shadow(x,z,w*1.16+1,d*1.16+1,.7,dy+.165)
}
export function planter(x,z,w,d,r=.65,dy=0,shrubs=true) {
 const soil=choose(['#9bb95b','#87b15d','#abc968'])
 if(W.data.id==='old'){
  // 大道树穴只露低缘，草面保留原高度，根颈仍在池内。
  squareBed(x,z,w+.38,d+.38,.103+dy,.244+dy,{radius:r+.12,width:.19,rim:'#d5d0bf',soil,mat:'grass',recess:.054})
 }else{
  pad(x,z,w+.38,d+.38,.165+dy,'#e1d9c3','stone',r+.12)
  pad(x,z,w,d,.19+dy,soil,'grass',r)
 }
 mark(x,z,w,d,verge,3,r)
 if(shrubs){
  let n=Math.floor((w+d)/3)
  for(let j=0;j<n;j++){
   let xx=x+R(-.43,.43)*w,zz=z+R(-.34,.34)*d
   ell(xx,dy+.46,zz,R(.58,1.2),R(.48,.88),R(.55,1.04),choose(shades),'hedge','crown2')
   shadow(xx,zz,2.7,2.6,.63,dy+.23)
  }
 }
}
export function bench(x,z,angle=0,y=0){
 at(x,z,angle,()=>{
  const [u,v]=pos(0,0)
  W.benches.push({x:u,z:v,c:W.c,s:W.s,angle:W.a,base:W.oy})
  for(let i of [-1,1]){
   box(.83*i,.34,0,.11,.53,.55,'#394247','metal')
   box(.83*i,.69,-.24,.07,.91,.07,'#3c484c','metal')
  }
  for(let i of [-1,0,1])box(0,.6,i*.175,2.12,.075,.153,'#b67643','wood')
  for(let i=0;i<2;i++)box(0,.89+i*.19,-.24,2.12,.155,.071,'#b67643','wood')
  block(0,0,2.05,.58,1);shadow(0,0,3.34,1.58,.94,.13)
 },y)
}
export function flowerbed(x,z,w,d,col='#dd5353',dy=0){
 hedge(x,z,w,d,.37,dy)
 let n=Math.floor(w*d*5.1+12)
 for(let i=0;i<n;i++)ell(x+R(-.48,.48)*w,.56+dy+R(-.04,.07),z+R(-.48,.48)*d,.136,.133,.129,R()<.75?col:'#ffbca2','flat','tiny')
}
export function lamp(x,z,h=4,style=0,dy=0){
 at(x,z,0,()=>{
  let col=style===2?'#b12e23':style===1?'#4d5756':'#435553'
  cyl(0,h/2,0,.09,h,col,'metal',.056,8)
  cyl(0,.47,0,.175,.75,col,'metal',.116,8)
  cyl(0,h-.18,0,.115,.17,'#b49b61','metal',.085)
  if(style===2){
   ell(0,h+.26,0,.48,.54,.48,'#e62e1d','silk')
   cyl(0,h+.76,0,.19,.09,'#f8c459','light')
   cyl(0,h-.32,0,.13,.12,'#efa74f','brass')
   cyl(0,h-.71,0,.055,.75,'#f5af36')
  }else if(style===1){
    for(let i of [-1,1]){
     beam([0,h-.65,0],[i*.56,h-.25,0],.04,col,'metal')
     cyl(.56*i,h-.19,0,.16,.13,'#997545','brass')
     ell(.56*i,h+.041,0,.241,.249,.241,'#fff2b7','light')
    }
    ell(0,h+.27,0,.297,.312,.297,'#ffedb0','light')
  }else{
    cyl(0,h+.2,0,.204,.68,'#fff1ce','light',.239,8)
    cyl(0,h+.619,0,.35,.22,col,'metal',.045,8)
  }
  W.flares.push([loc(0,h+.18,0),style===1?8.4:6.2])
  block(0,0,.2,.2,h)
 },dy)
}
export function flag(x,z,h=13,full=true,dy=0,direction=.61,teal=false){
 at(x,z,0,()=>{
  box(0,.23,0,1.18,.42,1.18,'#b1aaa3','stone')
  cyl(0,h/2+.25,0,.095,h,'#d2d7d5','metal',.055,16)
  ell(0,h+.34,0,.12,.12,.12,'#dcb057','brass')
  if(full){
   const side=full==='school',w=side?2.72:3.56
   W.flags.push([loc(0,h+.095-w/3,0),w,w*2/3,W.a+direction,side?'school':'national',side&&teal])
  }
  block(0,0,.8,.8,h)
 },dy)
}
export function fence(pts,h=1.9,c='#45665f',plinth='#ac7358',dy=0,bar=true){
 for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l=>{
  let n=Math.ceil(l/5.8)
  box(0,dy+.34,0,l,.65,.4,plinth,'brick')
  for(let j=0;j<=n;j++){
   let x=-l/2+j*l/n
   box(x,dy+h/2,0,.44,h+.22,.44,plinth,'brick')
   box(x,dy+h+.195,0,.57,.175,.57,pale,'flat')
  }
  if(bar){
   for(let y of [.76,h-.21])box(0,dy+y,0,l,.056,.082,c,'flat')
   for(let x=-l/2;x<l/2;x+=.285)box(x,dy+.34+h*.5,0,.034,h-.67,.034,c,'flat')
  }else box(0,dy+h*.54,0,l,h,.3,plinth,'block')
  block(0,0,l,.38,h)
 })
}
export function street(pts,w=7,h=.084,dash=false,edgeLines=false){
 strip(pts,w+.56,h-.037,'#dddbc9','stone')
 strip(pts,w,h,'#797c7a','asphalt')
 lineMark(pts,w,'#fcfbef',2)
 for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l=>{
  if(dash)for(let x=1.6;x<l-1;x+=6)box(x-l/2,h+.007,0,2.72,.01,.125,W.data.id==='old'?'#f3dec0':'#f7db72','line')
  if(edgeLines)for(let j of [-1,1])box(0,h+.006,j*(w/2-.256),l,.012,.10,'#faf6e2','line')
 })
}
export function rowTrees(pts,spacing,h,style='regular',dy=0){
 for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l=>{
  let n=Math.floor(l/spacing)
  for(let j=0;j<=n;j++)tree((j-n*.5)*spacing,R(-.25,.25),R(.88,1.14)*h,style,dy)
 })
}
export function parking(x,z,w,d,a=0,dy=0,count=.34,islands=[]){
 at(x,z,a,()=>{
  pad(0,0,w,d,.074,'#85898a','asphalt',2)
  mark(0,0,w,d,'#d0d5cb',2,2)
  let rows=Math.max(1,Math.floor(d/11))
  for(let j=0;j<rows;j++){
   let pz=(j-(rows-1)*.5)*11
   for(let i=-w/2+2;i<w/2-2;i+=2.7){
    if(islands.some(x=>Math.abs(x-i-1.35)<3.964))continue
    pad(i,pz,.093,5.14,.086,'#ebebdf','line')
    if(R()<count&&i<w/2-3)car(i+1.35,pz,R()>.48?0:PI)
   }
  }
 },dy)
}
export function car(x,z,a){
 at(x,z,a,()=>{
  let c=choose(['#f3f4ee','#535c62','#202d38','#ececec','#5c7184','#8c4240','#e1e1da'])
  box(0,.685,0,1.83,.74,4.32,c)
  box(0,1.22,-.25,1.63,.57,2.66,'#384954','metal')
  box(0,1.553,-.25,1.67,.11,2.63,c)
  for(let i of [-1,1]){
    box(i*.56,.86,2.174,.46,.18,.03,'#f4eeda','light')
    for(let j of [-1,1])ell(.83*i,.407,j*1.37,.178,.36,.36,'#353839','ground','bush')
  }
  shadow(0,0,3.12,6.52,.96,.112);block(0,0,1.8,4.3,1.65)
 })
}
function mountains(cx,cz,modern){
 let ang=138,rows=modern?[285,345,408,466,546,622,705,810,925,1060,1240,1500]:[468,550,635,730,835,911,1040,1170,1330,1580]
 let grid=[]
 for(let k=0;k<rows.length;k++){
  let row=[]
  for(let j=0;j<ang;j++){
    let a=j/ang*TAU,r=rows[k]+R(-13,13)
    let x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
    let v=modern?(1-smooth((z-30)/122)*.86):.82
    let h=modern?(-6+Math.min(136,k*28)*v):(-7+Math.min(143,k*34))
    if(!k)h=-18
    else h=h*(.76+.19*Math.cos(a*4.83+k*.36)+.18*Math.sin(a*7.92-k*.65)+.08*Math.cos(a*22+k*.2)+R(-.085,.085))+Math.max(0,k-6)*22
    if(modern&&x>-251&&x<205&&z>-622&&z<96)h=-16
    // 远山的粗网格不能盖过荣兴路南段和庾岭大道东口。
    if(modern&&x>110&&x<470&&z> -245&&z<175)h=-16
    if(!modern&&k){
     // 大余县城沿河谷展开，西北侧西华山一带的山脊更高。雾层内用压缩距离的轮廓表示。
     const ridge=(centre,width)=>Math.exp(-(((a-centre)/width)**2))
     const west=ridge(3.93,.51),peak=ridge(4.082,.13)+.61*ridge(3.73,.11)
     const shoulder=.43*ridge(2.74,.47)+.35*ridge(5.86,.43)
     const profile=[0,.15,.53,.79,1,.84,.92,1,.87,.74][k]
     h=h*(.23+shoulder)+profile*(93*west+53*peak+8*Math.sin(a*28+k*.36)+5*Math.sin(a*49))
     if(k<3&&z< -310&&x> -255||k<3&&x>305&&z<66)h=-14
    }
    row.push([x,h,z])
  }grid.push(row)
 }
 for(let k=1;k<grid.length;k++)for(let j=0;j<ang;j++){
  let next=(j+1)%ang,a=grid[k-1][j],b=grid[k-1][next],c=grid[k][next],d=grid[k][j]
  let col=k>6?choose(['#5f837b','#547d77','#658677']):choose(['#698954','#608359','#6d8a53','#537650','#608756'])
  if(!modern&&k>=3)col=['#496959','#48695b','#405f52','#4b6a60'][(j+k*3)%4]
  face([a,b,c],col,'grass');face([a,c,d],col,'grass')
  if(k<5)for(let q=0;q<4;q++){
    let u=R(),v=R();let [x,h,z]=a.map((p,i)=>mix(mix(p,b[i],u),mix(d[i],c[i],u),v))
    if(h>0) {
     let rx=R(8,16),ry=R(6,15),rz=R(9,14),col=choose(['#547b45','#5c8040','#577e4f','#638956'])
     if(q%2===0)ell(x,h-ry*.64,z,rx,ry*.95,rz,col,'canopy','grove')
    }
  }
 }
}
import {cityBlocks} from './oldTown.js'
