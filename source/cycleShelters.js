import {W,at,box,ell,beam,face,wall,mark,shadow,sign,pad,block,zone} from './world.js'
import {PI,TAU} from './data.js'
import {osmanthus} from './flowerBeds.js'
import {spreadingCamphor} from './riversideCourt.js'
import {tree} from './landscape.js'
import {repeat} from './interior.js'
const iron='#646e72'

// 卫星图与 0809、0096、0965 航拍交叉定位。每项为屋脊 x、北檐 z、南檐 z。
// 西端窄棚和中间受树遮挡的两处按可见屋面估算。照片只能读清三个号牌。
// 高楼遮住南檐，按现场指认延伸至教学楼后墙外约两米。两处后门正对推车通道。
export const yardRoofs=[
 [2.75,-53.2,-22.62,2.98],[11.75,-53.1,-22.62],[17.6,-53.1,-22.62,4.9,13],
 [23.45,-53.1,-22.62,4.9,12],[29.25,-53,-22.62,4.9,11],[35.05,-53,-22.62],
 [40.95,-53,-22.62],
 // 方草坪与露天白线区分开两片车棚，东段有十道屋脊，其中靠弯道一排为窄棚。
 [60.15,-53.1,-22.62],
 [65.6,-53.15,-22.62],[71.05,-53.2,-22.62],[77.62,-52.35,-22.62],[84.1,-50.6,-21.28],
 [90.43,-49,-21.28],[96.55,-47,-21.28],[102.65,-44.75,-21.28],[108.45,-42.45,-21.28,4.65],[112.6,-40.6,-21.28,2.7]
]
// 课堂后排与编号棚相交。洞位单列，横梁、车列和顶板都要让开树干。
export const shelterTrees=[
 {roof:11.75,x:11,z:-31.5,half:.396,height:8.718},
 {roof:17.6,x:19.4,z:-31.5,half:.444,height:8.38},
 {roof:84.1,x:85.42,z:-37.9,half:.872,height:17.51,large:true}
]
function ring(x,y,z,r){
 for(let i=0;i<10;i++){
  let a=i*TAU/10,b=a+TAU/10
  beam([x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],.023,'#414846','metal',5)
 }
}
function bicycle(x,z,k){
 let tone=['#548082','#98846e','#52677b','#aa5244','#548494'][k%5],iron='#47494a'
 ring(x-.503,.428,z,.321);ring(x+.503,.428,z,.321)
 for(let u of [-1,1])for(let v of [-1,1])beam([x+u*.496-.199,.428+v*.216,z],[x+u*.496+.199,.428-v*.216,z],.008,'#a3aaa9','metal',5)
 for(let [i,j] of [[[-.51,.428],[-.17,.921]],[[-.17,.921],[.016,.438]],[[.016,.438],[-.501,.429]],[[.016,.438],[.4,.947]],[[.4,.947],[-.139,.894]],[[.506,.428],[.374,1.126]]])beam([x+i[0],i[1],z],[x+j[0],j[1],z],.027,tone,'metal',6)
 box(x-.17,.979,z,.243,.074,.14,iron)
 box(x+.413,1.11,z,.089,.044,.418,iron)
 if(k%2===0)box(x+.613,.926,z,.31,.211,.29,'#8c938e','metal')
}

// 局部 z 轴始终沿屋脊，车头朝两侧的挡杆。支柱、车、碰撞和投影随棚架一起转动。
function shelter(x,z,angle,length,width,finish,number,seed){
 const r=width/2,end=length/2,blue=finish==='blue',n=Math.ceil(length/4.5)
 // 3566 里穿过 13 号棚的树和食堂柱前的临路大樟分开建。
 const hole=number===13?-end+1.12:null
 const plant=angle===0&&shelterTrees.find(v=>v.roof===x)
 const gap=plant&&{x:plant.x-x,v:plant.z-z,r:plant.half}
 const color=blue?'#739dc1':angle===0?'#c4cdd1':'#a5afb5',trim=blue?'#9fbfda':'#dae1e2'
 at(x,z,angle,()=>{
  pad(0,0,width,length,.109,'#afafaa','block')
  mark(0,0,width,length,blue?'#739abe':'#acb8be',3.25,.12)
  shadow(0,0,width+.94,length+.9,.79,.133)
  if(hole!==null){
   tree(0,hole,11.6,'camphor')
   for(let k=0;k<4;k++)at(0,hole,k*PI/2,()=>{
    box(0,.21,.82,1.78,.21,.17,'#a69f96','stone')
    box(0,.345,.82,1.849,.093,.211,'#d4cfc6','stone')
   })
   pad(0,hole,1.52,1.52,.176,'#796855','stone')
   block(0,hole,1.86,1.86,.39)
  }
  if(plant){
   if(plant.large)spreadingCamphor(gap.x,gap.v,plant.height,2.526,968,true)
   else osmanthus(gap.x,gap.v,plant.height)
   const d=gap.r-.044
   pad(gap.x,gap.v,2*d,2*d,.154,'#735941','stone')
   block(gap.x,gap.v,2*d,2*d,.30)
   for(const k of [-1,1]){
    box(gap.x+k*d,.211,gap.v,.074,.189,2*d+.073,'#beb9af','stone')
    box(gap.x,.211,gap.v+k*d,2*d,.189,.074,'#beb9af','stone')
   }
  }
  for(const s of [-1,1]){
   const e=s*r,y=u=>3.17-.56*u/r
   const sheet=(a,b,l,h)=>{
    if(b-a<.001||h-l<.001)return
    const p=(u,v)=>[s*u,y(u),v]
    face([p(a,l),p(a,h),p(b,h),p(b,l)],color,'metal')
    for(let j=0;j<Math.ceil(r/.24);j++){
     const u=(j+.25)*r/Math.ceil(r/.24)
     if(u>=a&&u<b)box(s*u,y(u)+.012,(l+h)/2,.044,.041,h-l,trim,'metal')
    }
   }
   let prev=-end
   if(hole!==null){
    sheet(0,r,prev,hole-.79);sheet(.79,r,hole-.79,hole+.79)
    prev=hole+.79
   }
   if(gap&&s*gap.x>0){
    const a=s*gap.x-gap.r,b=s*gap.x+gap.r,l=gap.v-gap.r,h=gap.v+gap.r
    sheet(0,r,prev,l);sheet(0,a,l,h);sheet(b,r,l,h)
    for(let u of [a,b])box(s*u,y(u)+.012,gap.v,.046,.066,h-l,'#8e989a','metal')
    for(let v of [l,h])beam([s*a,y(a)+.018,v],[s*b,y(b)+.018,v],.037,'#8e989a','metal',5)
    prev=h
   }
   sheet(0,r,prev,end)
   box(e,2.604,0,.088,.142,length+.05,'#a9b6bc','metal')
   for(let i=0;i<=n;i++){
    let v=(length-.36)*(i/n-.5)
    if(gap&&Math.abs(v-gap.v)<gap.r+.135)v=gap.v+(v<gap.v?-1:1)*(gap.r+.155)
    beam([0,3.13,v],[e,2.565,v],.052,iron,'metal',6)
    beam([0,2.543,v],[e,2.543,v],.043,iron,'metal',6)
    beam([e*.56,2.543,v],[e*.11,3.08,v],.032,iron,'metal',5)
    wall(e-s*.121,v,.088,.091,2.61,iron,'metal')
   }
   if(width<4&&s<0)continue
   const rail=e-s*.215,centre=e-s*1.031
   const intervals=gap&&Math.abs(gap.x-rail)<gap.r+.053?[[-end+.18,gap.v-gap.r],[gap.v+gap.r,end-.18]]:[[-end+.18,end-.18]]
   for(const [a,b] of intervals){
    for(const h of [.33,.601])box(rail,h,(a+b)/2,.052,.052,b-a,iron,'metal')
    block(rail,(a+b)/2,.055,b-a,.64)
   }
   for(let i=0;i<n;i++){
    const v=(length-.36)*((i+.5)/n-.5)
    if(gap&&s*gap.x>0&&Math.abs(v-gap.v)<gap.r+1.79)continue
    if((seed+3*i+s+7)%6===0||hole!==null&&Math.abs(v-hole)<2.35)continue
    // 萤竹楼两处梯间后门正对棚尾。最后一格空出供推车转向，保留原有棚柱和栏杆。
    if(i===n-1&&(x===11.75&&s<0||x===65.6&&s>0))continue
    const count=(length-.36)/n>3.53?4:3
    // repeat 只平移，键中保留屋脊方位、左右侧和车数，防止跨棚共用错误朝向。
    repeat('棚内单车/'+angle+'/'+s+'/'+count,centre,.013,v,()=>{
     for(let j=0;j<count;j++)at(0,(j-(count-1)/2)*.786,(s<0?PI:0)+.083*(j%3-1),()=>bicycle(0,0,j+(s+1)))
    })
    const span=(count-1)*.786+.51
    block(centre,v,1.704,span,1.155)
    shadow(centre,v,2.02,span+.32,.59,.137)
   }
  }
  if(number){
   ell(0,2.831,-end-.018,.249,.311,.043,'#34478a')
   sign(String(number),0,2.835,-end-.071,.351,.318,'#f6f6ee','',PI,'sans')
  }
 })
}
// 俯拍中白线成对，箭头相向。车位是标线，草地周边无高墙。
function openBays(){
 pad(50.6,-37.68,14.1,30.68,.107,'#85827c','asphalt')
 pad(50.6,-46.99,13.72,12.12,.115,'#b7aea1','block')
 pad(50.6,-47.04,10.38,9.16,.124,'#849658','grass')
 mark(50.6,-47.04,10.38,9.16,'#92a768',3.2)
 tree(50.6,-49,10,'camphor')
 const white='#eee9de'
 for(const x of [47.2,54]){
  for(const dx of [-2,0,2])pad(x+dx,-31.94,.091,16.84,.132,white,'line')
  for(const s of [-1,1]){
   pad(x,-31.94+s*8.42,4.09,.099,.132,white,'line')
   at(x+s,-31.94,-s*PI/2,()=>{
    pad(0,-.15,.16,.66,.132,white,'line')
    face([[-.36,.132,.18],[.36,.132,.18],[0,.132,.71]],white,'line')
   })
  }
 }
}

// 0959 里窄棚外沿有七格宣传栏，面向西边的校道。只表示分栏和色带。
function yardBoard(){
 at(.94,-38.38,-PI/2,()=>{
  for(let k=0;k<8;k++){
   const u=(k-3.5)*3.66
   wall(u,0,.092,.11,2.29,iron,'metal')
   if(k===7)break
   const x=u+1.83
   box(x,1.42,0,3.59,1.5,.076,'#d6d8cf','metal')
   box(x,1.98,.046,3.46,.197,.034,k===3||k===4?'#467a92':'#993e35')
   for(let j=-1;j<=1;j++){
    box(x+j*1.127,1.548,.055,.95,.397,.036,['#82a2ac','#8b9c88','#cdad88'][(j+k+1)%3])
    for(let r=0;r<3;r++)box(x+j*1.127,1.22-r*.118,.056,r===2?.69:.94,.035,.035,'#86847a')
   }
  }
  box(0,2.281,0,25.92,.061,.49,'#bcc2bf','metal')
  block(0,0,25.62,.12,2.3)
  mark(0,0,25.62,.23,'#878883',3.4)
 })
}

export function cycleYard(){
 W.part='萤竹楼、梅国楼北 · 自行车场'
 pad(57,-37.03,114,33.04,.096,'#b8b9b6','block')
 mark(57,-37.03,114,33.04,'#cdcdc9',1.2)
 for(const [i,[x,n,s,w=4.9,number]] of yardRoofs.entries()){
  shelter(x,(n+s)/2,0,s-n,w,'silver',number,i)
 }
 // 从南门出来面向教学楼，大樟在右手第一根雨篷柱与门洞之间，紧贴食堂一侧的路缘。
 at(17.74,-59.68,0,()=>{
  tree(0,0,19.4,'camphor')
  for(let k=0;k<4;k++)at(0,0,k*PI/2,()=>box(0,.207,.884,1.91,.193,.142,'#bdb5a6','stone'))
  pad(0,0,1.69,1.69,.152,'#77634a','stone')
  block(0,0,1.88,1.88,.31)
 })
 // 两段屋面之间的缺口有树荫，将树池留在柱外。教学楼后门一侧留通路。
 openBays()
 yardBoard()
 for(const [x,z,h] of [[74.42,-48,10],[116.4,-37.1,13]]){
  tree(x,z,h,'camphor')
  for(let k=0;k<4;k++)at(x,z,k*PI/2,()=>box(0,.222,.815,1.807,.276,.18,'#c5c2b9','stone'))
  pad(x,z,1.462,1.462,.131,'#807663','stone')
  block(x,z,1.81,1.81,.36)
 }
}
export function sideShelters(){
 W.part='自行车棚'
 // 第二实验楼南面靠里的单车棚。临楼的长棚改在 oldAnnexes 中按汽车位建模。
 for(const [i,[x,z,a,length,width,finish]] of [
  [-106,67.1,.04,32.9,5.46,'blue'],
  [-101.8,75.15,.04,29.3,4.93,'silver'],
  [-15.9,80.28,.143,27.4,4.83,'blue'],[13.1,76.1,.143,30.2,4.83,'blue'],
  [38.3,72.46,.143,18.6,4.83,'blue'],
  [159.5,-36.7,-.174,54.6,4.88,'silver'],[161.3,-41.04,-.165,55.5,2.95,'blue']
 ].entries())shelter(x,z,PI/2+a,length,width,finish,null,i+1)
 zone('bikes',-106,67.1,32.9,5.46,3.23)
}
