import {W,random as R,choose,at,mark,lineMark,box,ell,cyl,beam,face,seg,strip,pad} from './world.js'
import {PI,TAU,clamp,ground,mix,rng,smooth,bendStreet,bendPoint} from './data.js'
const dark=['#3c6643','#3f7549','#3a704d','#477a49','#40724c','#517a42','#4d824a']
const leaf=['#4e7d40','#588440','#548548','#648944','#5e914b','#577a35','#70994b','#729b4e']
const bank=['#66824c','#698947','#6b9055','#6c8b50','#608654','#67864d']
const roof=['#7e6760','#766d62','#687a8a','#6c817f','#9c887b','#ac6c53','#8a8c85','#547588']
function line(pts,z){
 let j=1
 while(j+1<pts.length&&pts[j][1]>z)j++
 let a=pts[j-1],b=pts[j]
 return mix(a[0],b[0],clamp((z-a[1])/(b[1]-a[1]),0,1))
}
function mound(sign){
 let border=sign<0?[[-282,85],[-273,37],[-267,-88],[-278,-115],[-274,-142],[-246,-173],[-239,-220],[-231,-269],[-226,-286],[-204,-315],[-165,-356],[-166,-417],[-191,-495],[-184,-551],[-217,-670]]:
 [[416,90],[411,53],[340,19],[320,-40],[242,-150],[193,-226],[135,-338],[66,-451],[-7,-580],[-19,-660]]
 const g=(x,z)=>ground(x,z,'new'),point=(u,z)=>{
  let a=line(border,z),x=a+sign*u
  const q=.76+.21*Math.sin(z*.026)+.095*Math.sin(u*.08+z*.017)+.16*Math.cos(.016*u-.043*z)
  let h=g(x,z)-.14+.46*Math.min(120,u)*q+8*smooth((u-6)/65)+.1*Math.max(0,u-120)
  if(sign<0){
   // 主席台背后的山坡向南端降低，北半段露出一段红土切坡。
   const field=smooth((z+216)/104)*smooth((98-z)/70)
   h=g(x,z)-.14+(h-g(x,z)+.14)*(1-field*(.62+.29*smooth((z+95)/55)))
  }
  return [x,h,z]
 }
 let rows=[]
 let edges=[-2,3,7,11,16,21,27,34,42,53,67,83,104,128,154,189,226]
 for(let j=0;j<=126;j++){
  let z=66-j*5.66
  let row=edges.map((u,i)=>point(u+R(-.88,.88),z+R(-1.26,1.26)))
  rows.push(row)
  if(!j)continue
  for(let i=1;i<row.length;i++){
   let a=row[i-1],b=row[i],c=rows[j-1][i],d=rows[j-1][i-1]
   let rocky=sign===-1&&z<21&&z>-268&&edges[i]<18
   let col=rocky?choose(['#c3baa5','#aaa994','#aeb19c','#a6a88e']):choose(bank)
   face([a,b,c],col,rocky?'stone':'grass');face([a,c,d],col,rocky?'stone':'grass')
   if(rocky||i<2||i>14||z<-614)continue
   let count=i<=9?1:2
   if(i<6&&R()<.14)continue
   for(let k=0;k<count;k++){
    let u=mix(edges[i-1],edges[i],R()),p=point(u,z+R(-1,5))
    let r=i<4?R(2.63,4.1):R(4.45,8)*(i>9?1.24:1)
    let color=choose(i<9&&R()<.58?leaf:dark)
    if(sign<0&&z>-158&&z<30)r*=.47
    ell(p[0],p[1]+r*.12,p[2],r,r*R(.79,1.38),r*R(.74,1.16),color,'canopy','grove',R(0,TAU))
   }
  }
 }
 if(sign<0){
  for(let j=0;j<81;j++){
   let z=19-j*3.34
   for(let k=0;k<5;k++){
    let a=k*3.17,b=(k+1)*3.17
    let from=point(a,z),to=point(b,z-3.34),left=point(b,z),right=point(a,z-3.34)
    for(let p of [from,to,left,right])p[1]+=.212
    let c='#e1dccc'
    if(k===0||k===4)beam(from,right,.158,c,'ground',4)
    if(k%2===j%2)beam(from,to,.115,c,'ground',4)
    else beam(left,right,.115,c,'ground',4)
   }
  }
 }
}
// 从中轴回望，庾岭大道对面是连绵的低山，沿横向增加两层山脊。
function southRange(){
 for(let layer=0;layer<2;layer++){
  const base=layer?170:95
  let last
  for(let k=-84;k<=84;k++){
   const x=k*4.47
   const peak=layer?36+7.7*Math.sin(x*.046+.87)+5.45*Math.sin(x*.103+2.4):12+3.14*Math.sin(.037*x)+2.17*Math.cos(.083*x)
   const row=[0,14,27,45,58].map((r,j)=>[x+R(-1.15,1.15),-4.6+peak*[0,.34,.68,1,.82][j]+R(-.94,.94),base+r*(layer?1.395:1)+5.12*Math.sin(x*.029)])
   if(last)for(let i=1;i<5;i++){
    let c=choose(layer?dark:bank)
    face([last[i-1],row[i-1],row[i],last[i]],c,'grass')
   }
   for(let i=1;i<4;i++){
    const [a,b,c]=row[i]
    ell(a,b,c,R(3,6),R(2.6,6),R(3.88,6.27),choose(i===3||layer?dark:leaf),'canopy','grove',R(0,TAU))
   }
   last=row
  }
 }
}
export function forest(){
 let rand=W.rand;W.rand=rng(162216)
 mound(1);mound(-1);southRange()
 W.rand=rand
}
function urbanTree(x,z,r=4){
 cyl(x,r*.55,z,.19,r*1.17,'#664e38','ground',.13,5)
 ell(x,r*1.47,z,r*.89,r*1.2,r,choose(leaf),'canopy','grove',R(0,6))
}
function neighborhood(a,b,angle,n,rows,pitch,offset=0){
 let c=['#ddcdb4','#dbc5a3','#e6d9c6','#dfd2c0','#e6e4de','#e2d2c1','#d7c5b7']
 at(a,b,angle,()=>{
  let w=n*14
  for(let j=0;j<rows;j++){
    let z=-j*pitch,x=-3.6
    pad(w/2-2,z,w+6,pitch-.27,.02,j%2?'#a9a995':'#b5af9e','ground')
    pad(w/2-1,z+pitch*.42,w+5,3.85,.031,'#85857d','asphalt')
    for(let i=0;i<n;i++){
      let u=R(9.56,15.46),v=R(9.5,pitch-6.8),h=(R(2.37,5.03)|0)*3.34
      let q=choose(c),t=choose(roof),skew=R(-.043,.043)
      at(x+u/2+offset*j,z+R(-.53,.53),skew,()=>{
       box(0,h/2,0,u,h,v,q,'ground')
       box(0,h+.23,0,u+.35,.55,v+.41,t,'ground')
       if(R()<.4){
        let p=u/2+.23,b=v/2+.3
        for(let s of [-1,1])face([[-p,h+.35,s*b],[p,h+.35,s*b],[p-1,h+2.65,0],[-p+1,h+2.65,0]],t,'slate')
       }else{
        box(R(-1.5,2),h+1.24,0,u*.48,1.92,v*.56,q,'ground')
       }
       for(let s of [-1,1])box(0,h*.5,(v/2+.049)*s,u*.77,h*.78,.13,'#c5c5bf','windows')
       if(i===0||i===n-1||i%4===2)box((i===0?-1:1)*(u/2+.044),h*.5,0,.116,h*.76,v*.65,'#d7cfbc','windows')
      })
      x+=u+R(1,2.27)
      if(i%3===1)urbanTree(x,z+pitch*.322,R(2.4,4.4))
    }
  }
 })
}
export function oppositeBank(){
 let rand=W.rand;W.rand=rng(16925)
 // 城区街坊沿河台地排布，留出河岸步道。
 const boulevard=[[-230,-661],[-119,-607],[-47,-512],[-16,-470],[10,-410],[43,-357],[84,-278],[119,-229],[153,-192],[206,-148],[245,-124],[305,-99],[361,-89],[447,-73],[522,-82],[590,-84]]
 strip(boulevard,9,.049,'#8b8a83','asphalt')
 // 0797。远景道路到校墙外就接入 oldTown 沿 trackWest 铺的窄巷，不再向南穿过低处的球场。
 strip([[-331,-407],[-195,-317],[-138,-187]],5.53,.046,'#9c9686','asphalt')
 // 桥两端与临河街区，留开桥头交叉口。
 strip([[-94,-340],[-83,-347]],13.6,.071,'#8a8983','asphalt')
 strip([[6,-404],[34,-422],[59,-471]],11,.083,'#898c86','asphalt')
 neighborhood(47,-473,.34,9,3,22)
 neighborhood(-79,-567,-.88,6,3,21)
 neighborhood(-128,-383,.59,3,2,18)
 neighborhood(-181,-423,.58,5,2,20)
 neighborhood(51,-390,-.864,13,3,21)
 neighborhood(196,-194,-.29,20,4,22)
 neighborhood(12,-423,-.32,6,2,21)
 neighborhood(-242,-238,-1.33,12,1,21)
 riverBend()
 for(let i=1;i<boulevard.length;i++){
  let a=boulevard[i-1],b=boulevard[i]
  seg(a,b,L=>{
   for(let x=-L/2+3;x<L/2;x+=9.16)urbanTree(x,-7.1,R(3.4,5.1))
  })
 }
 for(let j=0;j<110;j++){
  let x=R(-98,84),z=R(-439,-268)
  if(z>x*1.28-405||z<-424)continue
  urbanTree(x,z,R(3.3,6.1))
 }
 for(let i=0;i<61;i++){
  let x=R(-207,-131),z=R(-331,-138)
  if(x>-180&&z>-283||z<x*.66-211)continue
  urbanTree(x,z,R(3.43,6.75))
 }
 strip([[360,5],[382,-80],[398,-133],[426,-192]],14,.073,'#888b86','asphalt')
 for(let k=0;k<34;k++){
  let x=R(80,209),z=R(-225,-163)
  if(z>1.07*x-379)continue
  urbanTree(x,z,R(3.1,5.4))
 }
 W.rand=rand
}

function riverBend(){
 // 弯道后方紧邻校墙的连续阳台和过河桥。住宅按整排外观简化。
 const q=rng(48159)
 const {x,z,angle,unit,depth,apron,width}=bendStreet
 const door=-2.6-depth,kerb=door-apron
 const road=[[-272,-205],bendPoint(-68,kerb-width/2),bendPoint(53,kerb-width/2),[-94,-340]]
 strip(road,width,.052,'#808681','asphalt')
 for(let n=1;n<road.length;n++)seg(road[n-1],road[n],L=>{
  for(let x=-L/2+3;x<L/2-3;x+=8)box(x,.062,0,3.179,.009,.138,'#f5eac3','flat')
  for(let k of [-1,1])box(0,.155,k*(width/2+.124),L+.1,.148,.461,'#d8d4c8','stone')
 })
 // 门面到路缘连续铺水泥，靠操场留出窄后院。街道、楼和校墙用同一个旋转中心。
 at(x,z,angle,()=>{
  pad(0,door-apron/2,8*unit,apron,.151,'#bebcb2','stone')
  pad(0,-1.32,8*unit,2.65,.102,'#b2aea4','stone')
  for(let j=-8;j<=8;j++)box(j*unit/2,.154,door-apron/2,.035,.009,apron,'#96978d','stone')
  at(0,-2.6-depth/2,0,()=>{
  for(let i=0;i<8;i++){
    let u=(i-3.5)*unit,h=i===1||i===6?19.039:18.651,z=depth/2
    box(u,h/2,0,unit-.022,h,depth,i%2?'#e0ded5':'#d8d8cf','cream')
    box(u,h+.183,0,unit-.008,.363,depth+.346,'#878987','tar')
    box(u+3.84,h+.967,-.846,4.167,1.578,4.034,'#ddd7c4','ground')
    box(u+3.84,h+1.856,-.846,4.59,.244,4.391,i%3===1?'#6489a7':'#6e7778','slate')
    box(u+3.69,h/2,z+.479,2.673,h+.068,1.112,'#c1c6c2','block')
    for(let s of [-1,1])box(u+s*6.302,h*.501,z+.547,.24,h+.087,1.08,'#eee9d9')
    for(let f=0;f<6;f++){
      let y=f*h/6
      box(u+3.667,y+1.683,z+1.127,1.511,1.67,.092,'#889b9f','glass')
      for(let j=0;j<3;j++){
       let x=u-4.72+j*2.786
       box(x,y+1.667,z+.069,2.241,1.718,.126,'#879b9e','glass')
       box(x,y+1.65,z+.155,.053,1.778,.088,'#d4d7cf')
      }
      if(f){
       box(u-2.075,y+.044,z+.742,8.409,.197,1.553,'#c3c4bc')
       box(u-2.075,y+.597,z+1.484,8.44,.914,.134,'#d6d9d1','cream')
       box(u-2.075,y+1.077,z+1.508,8.602,.093,.266,'#637677')
       for(let s of [-1,1])box(u-2.075+s*3.919,y+1.855,z+1.39,.204,2.98,.206,'#eeeade')
       if(q()>.265)box(u-4.482,y+.684,z+1.741,1.02,.672,.489,'#999d98')
       if(q()>.475)box(u-.859,y+2.633,z+1.081,3.167,.098,1.75,q()>.5?'#738a98':'#a26b52')
      }
      if(f){
       for(let j=-1;j<=1;j++)box(u+j*3.91,y+1.633,-z-.064,2.54,1.785,.126,'#89979a','glass')
      }else{
       for(const s of [-1,1]){
        box(u+s*3.04,1.45,-z-.063,5.56,2.62,.124,i%3?'#798e8a':'#867a6d','metal')
        box(u+s*3.04,2.92,-z-.52,5.97,.16,1.15,'#b0aba0','stone')
       }
      }
    }
  }
  })
 })
 // 北面临街的下一排屋顶和老城屋脊。
 for(let j=0;j<3;j++)neighborhood(-217-j*11,-279-j*18,.656,10,1,19)
 // 只在马路对侧布树，避免从水泥地或阳台长出来。
 for(let i=-5;i<=5;i++){
  const [u,v]=bendPoint(i*9,kerb-width-1.5)
  urbanTree(u,v,2.51+q()*1.17)
 }
}
