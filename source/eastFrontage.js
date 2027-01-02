import {W,at,box,wall,block,mark,seg,cyl,ell,shadow,pad,lineMark,face,beam} from './world.js'
import {eastReturn,PI,rng,parkingGate} from './data.js'
import {car,tree} from './landscape.js'
import {pitched} from './architecture.js'

// 沿老校区原边界砌实墙。保留校门、河堤、古城墙和场内运动围网各自的构造。
export function campusWall(points,style='brick'){
 for(let i=1;i<points.length;i++)seg(points[i-1],points[i],l=>{
  if(style==='plaster'){
   // 二实西侧及球台旁的淡色抹灰实墙。压顶和深色墙脚随外缘每个折点转向。
   const height=2.31,n=Math.ceil(l/4.83)
   wall(0,0,l+.094,.311,height+1,'#d2d0c7','cream',-1)
   box(0,-.25,0,l+.108,1.405,.357,'#858683','stone')
   box(0,height+.017,0,l+.147,.13,.434,'#a29f98','stone')
   for(let j=0;j<n;j++){
    const u=l*(j/n-.5)
    box(u,.641,0,.378,3.251,.392,'#c6c4b9','cream')
    box(u,height+.105,0,.461,.111,.479,'#94928d','stone')
   }
   mark(0,0,l,.391,'#b7b4ac',4)
   return
  }
  if(style==='track'){
   // 北弯与舞台后均为浅色实墙，墙脚延伸至低坪。
   wall(0,0,l+.09,.31,2.54,'#d9d8cf','cream',-1)
   box(0,1.56,0,l+.13,.09,.39,'#93958d','stone')
   box(0,-.69,0,l+.12,.54,.34,'#919286','stone')
   mark(0,0,l,.36,'#a7a69b',4)
   return
  }
  const h=2.48
  wall(0,0,l+.07,.342,h+1,'#bb7863','brick',-1)
  box(0,.065,0,l+.085,.519,.388,'#835c53','stone')
  box(0,h-.133,0,l+.09,.102,.421,'#955644','brick')
  box(0,h,0,l+.122,.172,.482,'#ad614d','brick')
  box(0,h+.112,0,l+.143,.062,.503,'#c89881','stone')
  mark(0,0,l,.425,'#a16251',4)
  const n=Math.ceil(l/5.8)
  for(let j=0;j<n;j++){
   const x=l*(j/n-.5)
   box(x,.797,0,.433,3.592,.43,'#ae6653','brick')
   box(x,h+.077,0,.553,.168,.559,'#a45744','brick')
  }
 })
}
// 从城上路看，校名石和沿街墙并不共线。红墙先向外挑，再折回南侧附房。
// 进校后的青瓦碑墙和传达室北面的百年墙属于另外两个立面。
export function eastFrontage(){
 W.part='城上路 · 校名石南侧折墙'
 for(let j=1;j<eastReturn.length;j++)if(j!==3)seg(eastReturn[j-1],eastReturn[j],w=>{
  wall(0,0,w+.05,.353,2.715,'#b97865','brick')
  box(0,.184,0,w+.067,.201,.409,'#866055','stone')
  box(0,2.653,0,w+.084,.094,.438,'#8e5443','brick')
  box(0,2.786,0,w+.119,.167,.492,'#ac6250','brick')
  box(0,2.89,0,w+.126,.052,.517,'#ae8170','stone')
  mark(0,0,w,.451,'#985d4c',4)
  for(let i=1;i<7;i++)box(0,.28+i*.326,0,w,.011,.359,'#995f51','stone')
 })
 for(const [x,z] of eastReturn.slice(1,-1)){
  box(x,1.436,z,.426,2.872,.426,'#ad6c57','brick')
  box(x,2.802,z,.542,.204,.542,'#a4604e','brick')
 }
 // 车道的中心和宽度据楼缝、铁皮棚头及街面车宽估计。两扇铁门向院里收起。
 const {x,z,span}=parkingGate
 at(x,z,0,()=>{
  pad(-20.1,0,53.86,span-.45,.116,'#a29f96','paving')
  lineMark([[-47.23,0],[6.69,0]],span-.45,'#e1ddcf',2.5)
  for(const s of [-1,1]){
   const v=s*span/2
   wall(0,v,.623,.652,3.036,'#b97661','brick')
   box(0,2.99,v,.766,.194,.761,'#e1d6bf','stone')
   box(0,.398,v,.685,.72,.694,'#827e74','stone')
   const u=v-s*.254
   wall(-1.659,u,2.651,.079,1.789,'#657877','metal',.18)
   for(let j=0;j<14;j++)box(-.42-.19*j,1.068,u,.049,1.78,.127,'#89938e','metal')
   for(const h of [.235,1.85])box(-1.65,h,u,2.679,.078,.153,'#465853','metal')
   pad(2.96,s*2.536,5.346,.094,.135,'#ede8d5','line')
  }
  for(let j=0;j<33;j++)box(.47,.125,(j-16)*.146,.29,.02,.064,'#65635e','metal')
 })
 // 院子一侧的树冠在两栋楼间，树坑避开车门和院内通道。
 at(171.07,31.91,0,()=>{
  pad(0,0,2.63,2.24,.225,'#b4ad9f','stone')
  pad(0,0,2.267,1.94,.248,'#736347','stone')
  tree(0,0,9.12,'camphor')
 })
 // 720 云东门全景所见的石球从花带外侧排到墙角，门洞和车道留空。
 for(let j=0;j<7;j++){
  const x=195.57-j*.146,z=2.52+j*1.671
  cyl(x,.132,z,.237,.055,'#787977','stone')
  ell(x,.481,z,.367,.367,.367,'#bbb9af','stone','globe')
  block(x,z,.648,.648,.851)
 }
}

// 利用“校园校训”和“校门（东门）”两个方向可见的凸窗定位长楼。西端按校友指认与主体同高连砌。
// 估计五层，底层部分被红墙遮住。仅搭建外立面，保留墙后的院子。
export function eastBlock(){
 W.part='东门南侧 · 凸窗楼'
 const w=36.85,d=9.42,h=3.012,top=h*5,paint='#ddd7c9',trim='#aaa79d'
 const rand=rng(772)
 const panel=(x,y,z,width,height,tone,grille=false)=>{
  const c=grille?'#b5b1ab':'#504f4b'
  box(x,y,z,width+.131,height+.14,.124,'#8d8d85','stone')
  box(x,y,z+.074,width,height,.036,tone,'glass')
  const n=Math.ceil(width/.698)
  for(let j=0;j<=n;j++)box(x+width*(j/n-.5),y,z+.106,.033,height+.05,.058,c,'metal')
  box(x,y+height*.219,z+.104,width,.035,.054,c,'metal')
  if(grille){
   const m=Math.ceil(width/.153)
   for(let j=0;j<m;j++)box(x+width*((j+.5)/m-.5),y,z+.157,.018,height,.023,'#c6c4bc','metal')
   for(const v of [-.411,0,.411])box(x,y+v*height,z+.168,width+.076,.027,.061,'#bbbdb7','metal')
  }
 }
 at(165.65,10.18,-.092,()=>{
  wall(0,0,w,d,top,paint,'cream')
  mark(0,0,w,d,'#996f65',4)
  shadow(0,0,w+4,d+4,.76,.135)
  box(0,.46,0,w+.049,.889,d+.049,'#8b8b82','stone')
  box(0,top+.06,0,w+.14,.145,d+.127,'#797671','tar')
  at(-.08,0,0,()=>pitched(22.98,d,top+.19,1.026,'#994d39',.29))
  box(12.75,top+1.162,1.2,2.112,2.295,3.86,paint,'cream')
  box(12.75,top+2.359,1.2,2.345,.152,4.072,'#8e8a83','stone')
  for(let side of [0,PI])at(0,0,side,()=>{
   const z=d/2
   box(0,top+.163,z,w+.41,.542,.284,'#d1ccc0','cream')
   box(0,top+.468,z,w+.48,.081,.383,'#847971','stone')
   for(let k=0;k<5;k++){
    const x=[-13.66,-6.82,-1.39,6.97,13.14][k],span=[4.32,4.02,4.12,4.74,4.21][k]
    const out=k%2 ? .97 : 1.22
    box(x,top/2+1.36,z+out/2,span,top-2.58,out,paint,'cream')
    box(x,top+.364,z+out/2,span+.19,.583,out+.126,paint,'cream')
    box(x,top+.677,z+out/2,span+.29,.083,out+.18,'#74685c','stone')
    for(let f=1;f<5;f++){
     const y=f*h+1.619
     const tone=['#94a8ad','#94aeac','#9db8b6','#75a697','#b6bcb8'][(k+f+Math.floor(rand()*3))%5]
     panel(x,y,z+out,span-.165,1.527,tone,(k===1&&f===4)||(k===3&&f===2))
     for(const s of [-1,1])at(x+s*span/2,z+out/2,s*PI/2,()=>panel(0,y,0,out-.079,1.527,tone))
     box(x,y-.851,z+out/2,span+.278,.091,out+.379,'#80796d','stone')
     if((k+f)%4===0){
      box(x+.525,y-.534,z+out+.165,.77,.473,.331,'#c6c4bc','metal')
      for(let j=-2;j<=2;j++)box(x+.525,y-.545+j*.074,z+out+.337,.526,.03,.022,'#8e918a','metal')
     }
    }
   }
   for(const x of [-17.1,-10.16,2.11,10.2,16.64]){
    box(x-.843,top/2,z+.086,.068,top,.072,'#8b8780','metal')
    for(let f=0;f<5;f++)panel(x,h*f+1.71,z+.035,1.029,1.44,'#82949c',f<3||x===2.11)
   }
  })
  // 街角端面只露山墙、屋檐和下水管。
  for(const s of [-1,1]){
   box(s*(w/2+.11),top-.156,0,.404,.417,d+.507,paint)
   for(const v of [-1,1])cyl(s*(w/2+.049),top/2,v*(d/2-.18),.058,top,'#837e75','metal')
  }
  // 屋顶局部可见轻型遮棚，西侧略高于女儿墙。
  for(const s of [-1,1])for(let i=0;i<3;i++)box(-17.84+i*3,top+.777,s*4.31,.067,1.54,.067,'#646464','metal')
  box(-14.88,top+1.594,0,6.83,.101,9.637,'#edece7','metal')
  for(let j=0;j<18;j++)box(-18.13+j*.384,top+1.653,0,.049,.04,9.621,'#fffefa','metal')
 })
}

// 东南侧与校门俯拍可见后排低于凸窗楼，平屋面接一段蓝灰色坡屋面。
// 门南沿街长棚与楼脊垂直。窗格、廊柱及停车位置按可见间距推演。
export function southBlock(){
 W.part='东门南侧 · 停车院与后排楼'
 for(const [x,w,blue] of [[159.83,19.62,false],[176.68,13.98,true]])at(x,39.15,0,()=>{
  const d=8.81,h=7.12,paint='#e8e1ce'
  wall(0,0,w,d,h,paint,'cream')
  mark(0,0,w,d,blue?'#748fa0':'#8a8480',4)
  shadow(0,0,w+3,d+3,.67,.138)
  box(0,.413,0,w+.07,.773,d+.068,'#959283','stone')
  box(0,h+.056,0,w+.179,.142,d+.306,'#777672','tar')
  if(blue)pitched(w-.25,d,h+.22,.806,'#718c9f',.236)
  for(const angle of [0,PI])at(0,0,angle,()=>{
   const n=blue?4:7,f=d/2
   box(0,h+.193,f,w+.166,.479,.21,paint,'cream')
   for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    for(let j=0;j<2;j++){
     const door=!j&&k===1,y=door?1.337:1.92+j*3.56
     const l=door?1.616:w/n-.728,t=door?2.533:1.87
     box(u,y,f+.073,l,t,.138,door?'#465b58':'#6b8183',door?'metal':'glass')
     for(const s of [-1,0,1])box(u+s*l*.495,y,f+.159,.054,t,.061,'#b2b2aa','metal')
     box(u,y+t*.234,f+.157,l,.055,.065,'#d6d4c8','metal')
     if(!door)box(u,y-t*.51,f+.141,l+.26,.113,.296,'#a0a19a','stone')
    }
    if(k>0)box(u-w/n/2,h/2,f+.102,.235,h,.202,paint,'cream')
   }
   if(angle===0){
    box(0,3.651,f+.648,w,.226,1.556,paint,'cream')
    for(let j=0;j<=n;j++)wall((w-.28)*(j/n-.5),f+1.224,.239,.264,3.65,paint)
    box(0,4.192,f+1.243,w,.912,.158,paint,'cream')
   }
  })
 })
 at(186.93,37.23,PI/2,()=>{
  const r=7.062,a=3.022
  mark(0,0,r*2,2*a,'#8295a2',3)
  for(const s of [-1,1]){
   face([[-r,3.98,0],[r,3.98,0],[r,3.21,s*a],[-r,3.21,s*a]],'#889eac','metal')
   for(let j=-17;j<=17;j++)beam([j*.407,3.991,0],[j*.407,3.219,s*a],.037,j%4?'#b6c1c7':'#9d7561','metal',5)
   for(let j=-2;j<=2;j++)wall(3.486*j,s*2.764,.093,.092,3.27,'#696f71','metal')
   box(0,3.173,s*a,r*2,.145,.078,'#65869e','metal')
  }
  box(0,3.999,0,2*r,.11,.182,'#808d92','metal')
  for(let j=-2;j<=2;j++)pad(j*2.693,0,.093,5.12,.127,'#edeadf','line')
  for(const j of [-1.5,.5,1.5])car(j*2.693,0,0)
 })
}
