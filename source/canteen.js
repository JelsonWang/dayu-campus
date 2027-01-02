import {W,at,box,glassPanel,cyl,ell,beam,sign,wall,block,shadow,pad,zone,floorplan} from './world.js'
import {PI,TAU} from './data.js'
import {oldHalls,servingZ,diningWestZ,diningPillars,diningRecess,diningFront,diningEastZ} from './dimensions.js'
import {diningExterior} from './diningExterior.js'
import {counterX,counterDepth,counterShell,serviceWindow,southBays,northBays} from './counterBay.js'
import {foodBay} from './diningPlan.js'
import {diningInterior} from './diningStairs.js'
import {cooling} from './details.js'
import {repeat} from './interior.js'
const ivory='#faf8f3',green='#a9c752',light='#c8d986',dark='#41474b',iron='#7e8384',timber='#c9a889'
function table(x,z,across=false){
 // 3564、3565 按每侧四座和桌下方管的比例估算，凳面约 45 cm，桌面约 76 cm。
 const w=2.6,h=.737
 repeat(across?'食堂餐桌南北向':'食堂餐桌',x,.153,z,()=>at(0,0,across?PI/2:0,()=>{
  box(0,h,0,w,.043,.716,'#c7bfa8','stainless')
  box(0,h-.052,0,w-.145,.065,.619,iron,'metal')
  box(0,h+.025,0,.236,.008,.11,'#b74031')
  for(let j=-1;j<=1;j++)box(j*.057,h+.031,0,.035,.005,.052,'#fcdfbf')
  for(let m of [-1,1]){
   box(m*1.082,.367,0,.094,.718,.112,dark,'metal')
   box(m*1.082,.074,0,.083,.073,1.465,iron,'metal')
   box(0,.225,m*.687,2.249,.081,.065,dark,'metal')
   box(m*1.082,.173,-.687,.071,.196,.065,dark)
   box(m*1.082,.173,.687,.071,.196,.065,dark)
   for(let i=0;i<4;i++){
    let u=(i-1.5)*.637
    cyl(u,.337,m*.687,.031,.193,iron,'metal',.031,6)
    cyl(u,.425,m*.687,.157,.027,'#216ca8','flat',.164,16)
    cyl(u,.447,m*.687,.166,.022,'#349de0','metal',.156,16)
   }
  }
 }))
 block(x,z,across?1.706:2.6,across?2.6:1.706,.934)
}
export const lunchPrices=['5元一素','6元一荤一素','7元两荤一素']
export const lunchWish='余中人，不管到哪都要好好吃饭呀'
function lunchSigns(x,z,width,n){
 // 从大厅面向北排，右手是石磨肠粉所在的东端。只在这头的上半扇玻璃贴一组价目。
 const bay=width/n
 lunchPrices.forEach((t,i)=>{
  const u=x+width/2-(2.5-i)*bay
  sign(t,u,2.289,z+.148,t.length*.311,.345,'#fff1a7','',0,'sans')
 })
 // 窗台以下的寄语横幅。铜扣压住包边，避开上面的金属台面。
 const cx=x+.47*bay,y=.702,w=6.1*bay,h=.866
 box(cx,y,z+.214,w+.034,h+.033,.035,'#7f191d')
 box(cx,y,z+.237,w,h,.026,'#e02025')
 for(const side of [-1,1]){
  box(cx,y+side*(h/2-.043),z+.254,w-.06,.014,.006,'#ffb059')
  box(cx+side*(w/2-.05),y,z+.252,.054,h-.055,.008,'#c01520')
  for(const k of [-1,1])ell(cx+side*(w/2-.088),y+k*(h/2-.086),z+.266,.034,.034,.018,'#dfa657','metal')
 }
 sign(lunchWish,cx,y,z+.263,w-1.45,.75,'#fff3b9','',0,'sans')
}
function stall(x,z,width,n){
 lunchSigns(x,z,width,n)
 wall(x,z,width,.368,1.272,timber,'cream')
 box(x,1.252,z+.148,width,.103,.605,'#dee1d9','metal')
 box(x,3.567,z,width,1.589,.362,timber,'cream')
 for(let j=0;j<n;j++){
  let u=x-width/2+(j+.5)*width/n,w=width/n
  // 上扇固定，下扇滑到一边，窗口能看到备餐台及更深处的灶台。
  glassPanel(u,2.394,z-.053,w,.762,{tint:'#8ba8a3'})
  glassPanel(u-w*.246,1.629,z-.062,w*.482,.624,{tint:'#9ab4b2'})
  box(u-w*.08,1.615,z+.013,.032,.24,.047,iron,'metal')
  box(u,1.982,z+.116,w,.073,.133,iron,'metal')
  for(let k of [-1,0,1])box(u+k*w*.495,2.02,z+.136,.068,1.537,.087,iron,'metal')
  for(let k=0;k<5;k++){
   let a=u+(k-2)*w*.174
   box(a,1.279,z+.312,w*.166,.068,.298,'#84908a','metal')
   box(a,1.32,z+.312,w*.135,.022,.235,['#d1a45b','#89a34d','#ba7556','#e8dec3','#638846'][k])
  }
  if(j%2===0){
   box(u+.639,2.752,z+.24,.995,.55,.163,dark)
   box(u+.639,2.753,z+.338,.94,.48,.044,'#22404e')
   box(u+.527,2.79,z+.378,.342,.053,.024,'#d6bb7b')
  }
  sign(String(j+1).padStart(2,'0'),u,3.313,z+.192,.681,.415,'#fff7ea','#994243',0,'sans')
  block(u,z+.026,w,.527,4.34)
 }
}
function fan(x,z){
 cyl(x,3.777,z,.025,.807,'#dadcd8','metal',.025,6)
 cyl(x,3.388,z,.11,.139,'#b7b6af','metal',.146,10)
 for(let k=0;k<3;k++)at(x,z,k*TAU/3+.492,()=>box(.412,3.423,0,.675,.026,.121,'#bcb8ac','blade'))
}
// 面向东侧档口，局部横轴由北向南。以实拍中关东水煮和石磨肠粉之间的卷帘门为原点。
function eastCounters(){
 const z=0
 const counters=[
  [northBays[0],northBays[1],'口口鲜','#9b2d26','#ffe59a',['蒸饺　粽子','水饺　芋包子','馄饨　麻圆','年糕　卤鸡蛋']],
  [northBays[1],northBays[2],'正宗兰州拉面','#283456','#fff0b8',['拉面　热干面','凉面　杂酱面','刀削面　酸辣粉','番茄鸡蛋面　麻辣面']],
  [northBays[2],northBays[3],'关东水煮','#ebc458','#8c271e',['燕饺　海带　干蒸','虾球　淡水丸　蟹排','生菜　龙凤片　鱿鱼花','豆干　金针菇　牛肉丸']],
  [southBays[0],southBays[1],'石磨肠粉','#ffdc6d','#39354c',['鸡蛋肠　白粥','肉沫肠　八宝粥','火腿肠　绿豆粥','肉沫加蛋　皮蛋瘦肉粥']],
  [southBays[1],southBays[2],'老台門','#f0c053','#9d3326',['鲜肉小笼包　豆沙包','粉丝包　香辣土豆包','木耳包　奶黄包','鲜肉包　红糖馒头']]
 ]
 counterShell()
 for(const [i,[left,right,title,bg,ink,items]] of counters.entries()){
  // 南侧两店共用接缝，石磨肠粉紧挨最右端的包子铺。
  const start=left
  const x=(start+right)/2,w=right-start
  serviceWindow(start,right,i)
  box(x,3.321,z,w,2.068,.32,timber,'wood')
  box(x,2.867,z+.18,w,1.183,.047,bg)
  const red=title==='口口鲜',buns=title==='老台門'
  if(red)sign(title,left+.228,2.867,z+.216,.312,1.038,ink,'',0,'kai',true)
  else if(buns){
   sign('土家酱香饼',start+.303,2.867,z+.216,.576,1.152,ink,'#ffde80',0,'sans',true)
   sign('现磨豆浆',right-.284,2.867,z+.216,.533,1.152,ink,'#ffde80',0,'sans',true)
   sign(title,x,3.238,z+.216,1.13,.336,'#ffedbe','#9e3424',0,'kai')
  }else{
   sign(title,x,3.238,z+.216,Math.min(w*.855,title.length*.81),title==='石磨肠粉'?.417:.366,ink,'',0,title==='关东水煮'?'kai':'sans')
  }
  const itemInk=red||title==='正宗兰州拉面'?ink:'#43362d'
  for(let i=0;i<items.length;i++)
   sign(items[i],red?x+.208:x,(red?3.26:2.945)-i*(red?.238:.163),z+.216,Math.min(w*.551,2.39),red?.199:.157,itemInk,'',0,'sans')
  for(const j of [-1,1]){
   if(red&&j<0)continue
   const u=x+j*w*(buns?.279:.386),y=buns?3.238:2.641
   ell(u,y,z+.22,.255,.175,.02,'#f7ede1')
   ell(u,y,z+.243,.222,.142,.013,j<0?'#ad5c30':'#daa15a')
   for(let k=-1;k<=1;k++)ell(u+k*.105,y+.045*k,z+.259,.061,.038,.009,k?'#eebb6a':'#6d8845')
  }
 }
 // 卷帘仅设在通道最外端，内端不再立第二重门框。
 const back=-counterDepth,open=3.13
 box(0,open+.218,back,2.04,.436,.108,'#818983','metal')
 for(let j=0;j<5;j++)box(0,open+.045+j*.086,back+.063,2.04,.015,.022,'#555f59','metal')
 box(0,open,back,2.073,.077,.169,'#45514e','metal')
 for(const s of [-1,1]){
  wall(1.05*s,back,.083,.294,4.35,ivory)
  box(1.01*s,1.904,back+.06,.072,3.515,.173,iron,'metal')
 }
 box(0,3.68,back+.111,2.123,.254,.343,'#4b6644')
 box(0,4.061,back,2.11,.512,.33,ivory)
}
export function canteen(){
 const {width:w,depth:d,x:cx,z:cz,H,floors:n}=oldHalls.dining
 W.part='食堂 · 一层'
 zone('dining',cx,cz,w,d,H*n)
 floorplan(w,d,cx,cz,'#b4a48d')
 pad(cx,cz,w,d,.153,'#a49e91','floor')
 shadow(cx,cz,w+2,d+2,.48,.119)
 at(cx-18,cz+78.5,0,()=>groundHall(diningWestZ-(cz+78.5)))
 const b=W.buildings.find(b=>b.dining)
 diningExterior(b)
 diningInterior(b)
 cornerShutter()
 teaWindow()
 bunWindow()
}
// 原奶茶店已停业，厅内沿梯间侧墙留一整条关闭的推窗。门口不摆营业物件。
function teaWindow(){
 const span=4.42
 W.part='食堂 · 原奶茶店内窗'
 at(foodBay.east+.16,(foodBay.start+foodBay.end)/2,PI/2,()=>{
  wall(0,0,span+.32,.27,1.1,'#bcc3b6','cream')
  box(0,1.097,.18,span+.42,.084,.53,'#afb6b0','metal')
  box(0,1.8,.021,span,1.38,.037,'#475754','glass')
  for(let i=0;i<6;i++){
   const u=(i-2.5)*span/6
   glassPanel(u,1.805,.082+i%2*.034,span/6,1.317,{frame:'#95a19c',rail:.043,depth:.05})
   box(u,2.172,.147,span/6,.047,.06,iron,'metal')
   box(u+(i%2?-.29:.29),1.57,.17,.026,.24,.056,iron,'metal')
  }
  box(0,2.567,.064,span+.26,.21,.24,'#a4af9e','cream')
  for(const s of [-1,1])box(s*(span/2+.069),1.8,.031,.138,1.369,.232,ivory,'cream')
 })
}
// 0961、0980 和校友圈注。面向校道的窄窗接在绿玻璃竖带底部，侧向卷帘另在东墙。
function bunWindow(){
 W.part='食堂 · 包子铺南窗'
 const cx=43.78,span=1.12,lo=1.07,hi=2.33
 at(cx,diningFront,0,()=>{
  for(const [a,b] of [[40.56,cx-span/2],[cx+span/2,47]]){
   wall((a+b)/2-cx,0,b-a,.384,4.56,ivory)
   box((a+b)/2-cx,.439,.203,b-a,.878,.044,'#838682','stone')
  }
  wall(0,0,span,.384,lo,ivory)
  box(0,lo,.19,span+.19,.106,.58,'#c1c3ba','stone')
  box(0,.441,.214,span,.882,.058,'#878983','stone')
  glassPanel(0,(hi+lo)/2,0,span,hi-lo,{frame:'#64716c',tint:'#507a70'})
  box(0,1.968,.06,span,.062,.112,iron,'metal')
  box(0,hi+.08,0,span+.122,.16,.415,ivory,'cream')
  const top=oldHalls.dining.H*oldHalls.dining.floors,low=hi+.16,h=(top-low)/12
  for(let j=0;j<12;j++){
   const y=low+h*(j+.5)
   box(0,y,.12,span,h-.041,.068,j%3===1?'#386853':'#244e46','glass')
   box(0,y-h/2,.167,span,.051,.107,'#adb9b1','metal')
  }
  for(const s of [-1,1])box(s*(span/2+.064),(top+low)/2,.163,.128,top-low,.196,ivory,'cream')
 })
}
// 0809、0810 西南角楼梯下的独立卷帘门，门楣按校友指认留白。
// 沿用梯间外墙碰撞，门脸向校道微挑，不改变西侧上楼和进餐厅的入口。
function cornerShutter(){
 W.part='食堂 · 西南角卷帘门'
 const {west,east}=foodBay,w=east-west
 at((west+east)/2,diningFront,0,()=>{
  const cream='#e6e3d9',rim='#878886'
  wall(0,.36,w,.74,2.14,cream)
  box(0,1.18,.761,w-.36,1.889,.084,'#4e9386','metal')
  for(let k=0;k<21;k++)box(0,.27+.089*k,.816,w-.36,.019,.032,'#367769','metal')
  for(const s of [-1,1]){
   box(s*(w/2-.1),1.16,.808,.19,1.99,.221,'#bd9043','metal')
   box(s*(w/2-.223),1.14,.827,.055,1.98,.117,rim,'metal')
  }
  box(0,2.476,1.062,w,.679,.182,'#9db766','metal')
  box(0,2.825,1.059,w+.07,.065,.268,cream,'stone')
  pad(-w/2-.37,.484,.655,1.238,.269,'#aaa59a','stone')
  pad(-w/2-.412,.497,.515,1.094,.392,'#b7b3a5','stone')
  box(0,.233,.824,w-.379,.093,.103,rim,'metal')
  pad(0,1.024,w+.07,.592,.207,'#cec7b7','stone')
  // 接实小屋东山墙与梯间之间的一小段，外角留出浅灰墙脚。
  wall(-w/2-.09,-1.51,.19,3.28,3.19,cream)
  box(-w/2-.09,.321,.147,.208,.57,.071,rim,'stone')
 })
}
function westPorch(){
 // 局部 +x 朝北，+z 朝餐厅。只内收一楼门墙，上层挑廊与外柱保留原位。
 const white='#e7e3db',frame='#a8adab',base='#676864',front=-2.31
 const south=-(diningWestZ+65.68),north=91.92+diningWestZ
 const panel=(x,y,z,w,h)=>{
  glassPanel(x,y,z,w,h)
  for(const s of [-1,1]){
   box(x+s*w/2,y,z,.062,h+.04,.098,frame,'metal')
   box(x,y+s*h/2,z,w+.023,.074,.099,frame,'metal')
  }
 }
 const inset=foodBay.shopWest-foodBay.west,corner=diningWestZ-diningRecess
 wall(corner,inset/2,.328,inset+.28,4.438,white)
 wall((north+corner)/2,0,north-corner,.364,4.438,white)
 pad((corner-south)/2,inset/2,corner+south,inset,.161,'#aaa9a1','stone')
 at(0,inset,0,()=>{
  for(const s of [-1,1]){
   const extent=s>0?corner:foodBay.start-diningWestZ,span=extent-2.09,u=s*(extent-span/2)
   wall(u,0,span,.364,4.438,white)
   box(u,.354,-.198,span,.49,.056,base,'stone')
   box(s*2.065,1.883,0,.094,3.48,.287,frame,'metal')
   // 边扇保留可见的玻璃面，折叠的门扇贴住两侧，门心和楼上卷帘同轴。
   panel(s*1.934,1.453,-.049,.269,2.532)
   box(s*1.932,1.84,-.113,.227,.313,.034,'#a74930')
   for(let j=0;j<3;j++)box(s*1.932,1.927-j*.077,-.134,.172,.031,.022,'#efbf73')
   for(const layer of [0,1])at(s*(1.956-.108*layer),-.327,PI/2,()=>{
    panel(0,1.457,0,.859,2.54)
    if(layer){
     box(-.324,1.49,0,.048,.626,.225,'#e4dfcc','metal')
     box(0,1.859,0,.583,.442,.074,'#a44029')
     for(let j=0;j<3;j++)box(.043,1.96-.093*j,.009,.407,.042,.077,'#f4c783')
    }
    block(0,0,.878,.105,2.85)
   })
   for(const h of [1.761,1.909])box(s*2.521,h,-.197,.511,.054,.043,'#508773')
  }
  box(-2.649,1.599,-.232,.652,.637,.059,'#224b77')
  for(let j=0;j<3;j++)box(-2.649,1.7-j*.105,-.265,.423,.034,.015,ivory)
  box(0,4.216,-2.24,.603,.069,.29,'#fff5d5','light')
  for(let j=-1.5;j<=1.5;j++)panel(j*1.016,3.237,0,1.013,.958)
  box(0,4.064,0,4.242,.735,.391,white)
 })
 const span=north+south,c=(north-south)/2
 pad(c,-1.029,span,2.446,.164,'#95958e','stone')
 pad(0,-2.262,5.998,.821,.139,'#b7b5af','stone')
 box(c,4.321,-1.155,span,.376,2.758,white,'cream')
 for(const offset of diningPillars){
  const u=diningWestZ-(oldHalls.dining.z+offset)
  cyl(u,2.302,front,.315,4.406,'#ddded8','cream',.317,24)
  cyl(u,.283,front,.337,.268,'#92948e','stone',.342,24)
  block(u,front,.622,.622,4.53)
 }
 for(let j=0;j<3;j++)box(c,3.65+.077*j,-.284,span,.039,.068,base,'metal')
 box(.019,4.057,-2.45,.416,.282,.168,'#505854','metal')
 box(.019,4.069,-2.538,.298,.169,.032,'#f8ebc4','light')
 // 0105、0866：北侧浅蓝板房沿直廊落地，最南一组窗与圆柱之间留出空地。
 const left=corner+.03,right=diningWestZ+88.84,x=(left+right)/2,w=right-left
 wall(x,-1.17,w,2.018,2.89,'#cddde0','metal')
 box(x,.223,-2.205,w,.17,.077,base)
 const roof=(u,v,width,depth,color)=>box(u,2.967+v*.071,v,width,.082,depth,color,'metal')
 for(let j=0;j<14;j++)roof(x,-.058-j*.177,w+.276,.196,'#9aabb3')
 for(let j=0;j<=54;j++){
  const u=x+(j/54-.5)*(w+.25)
  box(u,1.52,-2.194,.023,2.481,.031,'#b0c3c7','metal')
  beam([u,3.015,.02],[u,2.84,-2.47],.019,'#bcc9ca','metal',5)
 }
 for(let j=0;j<4;j++)for(const s of [-1,1]){
  const u=left+(j+.5)*w/4+s*.277
  box(u,1.527,-2.223,.448,1.079,.037,'#35434b','glass')
  panel(u,1.527,-2.257,.502,1.116)
 }
 box(left-.031,1.59,-1.14,.068,.67,1.09,'#3b7083')
 for(let j=0;j<3;j++)box(left-.071,1.737-.132*j,-1.14,.023,.055,.722,'#ededdf')

}
// 以售饭窗为局部原点。窗后的分区和器具为推测，保留东端五个档口前的通道。
function kitchen(z){
 W.part='食堂 · 北侧后厨'
 const rear=-95.36,depth=z-rear,east=40.32,steel='#abb9b6',edge='#657776'
 wall(18,rear,45,.28,4.43,ivory)
 wall(33.55,z,13.9,.39,4.405,ivory)
 wall(east,(rear+z)/2,.22,depth+.2,4.43,ivory)
 wall(-4.32,(rear-91.88)/2,.36,-91.88-rear,4.43,ivory)
 // 厨房不对学生开放，栏台、侧墙与整片工作区都不能穿行。
 block((east-4.32)/2,(rear+z)/2,east+4.32,depth,4.4)
 wall(-2.5,z,4,.39,4.405,ivory)
 stall(13.05,z,27.1,9)
 for(let i=0;i<4;i++){
  const x=4.08+i*8.67
  // 两道不锈钢工作台、洗菜池、沥水架和保温桶。
  for(const t of [z-2.12,z-5.41]){
   box(x,1.024,t,6.12,.119,1.02,steel,'metal')
   box(x,.393,t,6,.062,.933,edge,'metal')
   for(const s of [-1,1])for(const k of [-1,1])box(x+s*2.93,.579,t+k*.409,.076,.826,.076,edge,'metal')
  }
  for(let j=0;j<3;j++){
   const u=x-1.95+j*.739,t=z-2.1
   cyl(u,1.316,t,.303,.465,steel,'metal',.298,14)
   cyl(u,1.554,t,.319,.041,edge,'metal',.32,14)
   box(u,1.602,t,.133,.059,.076,edge,'metal')
  }
  box(x+1.7,1.089,z-2.14,1.63,.031,.691,'#556967','metal')
  for(const k of [-1,1]){
   const u=x+1.7+k*.61
   box(u,1.307,z-2.51,.048,.421,.048,steel,'metal')
   box(u,1.497,z-2.36,.049,.05,.35,steel,'metal')
  }
  for(const y of [1.48,1.89,2.31])box(x, y,z-5.58,5.8,.053,.56,steel,'metal')
  for(const dx of [-2.78,0,2.78])box(x+dx,1.706,z-5.79,.055,1.34,.06,edge,'metal')
  // 靠里一排蒸柜和灶台。排烟罩接到顶下的横管。
  box(x,1.633,rear+.91,2.08,2.95,1.27,steel,'metal')
  for(const k of [-1,1]){
   box(x+k*.501,1.6,rear+1.57,.949,2.67,.065,'#81928f','metal')
   box(x+k*.119,1.6,rear+1.67,.05,.635,.09,'#374944','metal')
  }
  box(x+.41,2.789,z-8.94,6.13,.541,1.84,'#95a49f','metal')
  box(x+.41,2.506,z-8.94,5.83,.046,1.57,edge,'metal')
  box(x+.41,3.6,z-8.94,1.26,1.2,.73,steel,'metal')
  box(x+.41,.596,z-8.94,6.04,.901,1.183,steel,'metal')
  for(const t of [z-1.28,z-4.54,z-10.35])box(x,3.477,t,3.63,.084,.232,'#fff8dc','light')
 }
 W.part='食堂 · 一层'
}
function groundHall(westZ){
 // 2023 年校庆图集从西向东拍到北侧连续的售饭窗和宽过道。
 kitchen(servingZ-(oldHalls.dining.z+78.5))
 for(let i=0;i<4;i++){
  const u=27.85+i*2.31
  box(u,2.36,servingZ+.829,2.052,1.343,.077,i%2?'#b2d3bf':'#ebddaf')
  for(let k=0;k<4;k++)box(u,2.531-k*.152,servingZ+.877,1.363,.027,.017,'#63716e')
  box(u,2.799,servingZ+.877,1.452,.086,.019,'#ae4934')
 }
 // 黄线处是售卖窗，档口后厨一直延伸到院墙。
 at(counterX-6.5,diningEastZ-(oldHalls.dining.z+78.5),-PI/2,eastCounters)
 // 宿舍楼 2 的院内视角。西门退至楼梯内缘，走廊与梯脚共用院内的檐下空地。
 at(-4.32,westZ,PI/2,westPorch)
 at(18,-61.644,0,southFront)
 for(let i=0;i<4;i++){
  let z=-65.262-i*7.237
  for(let x of [12.46,25.5]){
   wall(x,z,.636,.665,4.401,green,'flat')
   box(x,.862,z,.695,1.439,.707,'#e4ccaa','cream')
   box(x,1.599,z,.709,.099,.732,'#ebe1c5')
   box(x,3.96,z,.844,.486,.815,light)
   // 3564 左侧柱子上的告示朝向西侧座位。
   at(x,z,-PI/2,()=>{
    box(0,1.273,.359,.343,.452,.021,'#f2e8d2')
    box(0,1.093,.376,.319,.062,.017,'#a42e27')
    for(let j=0;j<3;j++)box(0,1.39-j*.062,.376,.231,.022,.013,iron)
   })
  }
  const cut=i===0?4.566:0
  box(18+cut/2,4.134,z,44.85-cut,.539,.574,ivory)
  box(18+cut/2,3.853,z,44.85-cut,.05,.511,green)
  if(i<2)for(const x of [6.33,17.182,22.91,28.933,33.6])fan(x,z-1.28)
 }
 for(let x of [7.405,12.46,17.456,21.44,25.5,31.42,38.4]){
   box(x,4.158,-76.719,.466,.47,30.589,ivory)
   box(x,3.899,-76.719,.432,.052,30.599,green)
   for(let i=0;i<4;i++){
    const z=-68.776-i*7.22
    cyl(x,3.597,z,.012,.631,ivory,'metal',.012,6)
    cyl(x,3.273,z,.074,.089,'#deded5','metal',.037,10)
    cyl(x,3.219,z,.067,.022,'#fff7d5','light',.067,10)
   }
 }
 // 这里改回校园坐标。西半厅按 2023 校庆影像横排，靠东五档按 3564、3565 顺排。
 at(-6.5,-(oldHalls.dining.z+78.5),0,diningTables)
}
function diningTables(){
 // 从西门望东，长边横过视线。北侧第一张和南侧接桌之间留一条横道。
 // 两根柱子在桌组之间，西门内侧和原奶茶店窗口前留空。
 for(const x of [9.68,12.18,14.68,17.18,20.83]){
  for(const z of [-74.37,-69.49,-66.79,-64.09]){
   if(x===9.68&&z===-69.49)continue
   table(x,z,true)
  }
 }
 // 朝东看，蓝凳分列在桌子两侧，最靠门的两列之间留出直通院子的过道。
 // 柱子旁断开一张，售饭窗下与东墙前保留整条排队带。
 for(const x of [26.72,30.43,34.06,36.81,39.56]){
  for(const offset of [-6.02,-3.68,-1.40,1.40,3.68,6.02]){
   if(x===30.43&&Math.abs(offset)===3.68||x===26.72&&offset===6.02)continue
   table(x,diningEastZ+offset)
  }
 }
 for(const x of [22.68,25.19])box(x,.167,-70.52,.068,.018,14.91,'#d5b949')
 for(const x of [11.33,18.91,32])box(x,.167,-77.45,.072,.018,2.89,'#d5b949')
}
// 720 云「学生食堂」南立面。以门心为原点，沿用原来的通行宽度。
// 量取窗宽和外机间距时以门扇为参照，设备尺寸与离墙距离按画面估算。
function southFront(){
 const frame='#354044',trim='#9da7a7',base='#807b74',concrete='#e4dacb'
 box(2.19,3.85,0,36.43,1.23,.318,ivory)
 for(const s of [-1,1]){
  wall(s*2.44,0,1.12,.312,3.235,ivory)
  box(s*2.44,.51,.165,1.12,1.02,.038,base,'stone')
  // 两边固定玻璃，内侧两扇向内推开。
  box(s*1.65,1.179,0,.46,2.054,.025,'#78a5ae','clearPane')
  block(s*1.65,0,.46,.12,2.24)
  for(const u of [1.42,1.872])box(s*u,1.195,0,.074,2.12,.172,trim,'metal')
  box(s*1.417,1.199,-.69,.03,2.066,1.38,'#78a5ae','clearPane')
  for(const z of [-1.355,-.045])box(s*1.417,1.2,z,.073,2.086,.078,trim,'metal')
  for(const y of [.206,2.196])box(s*1.417,y,-.69,.073,.095,1.37,trim,'metal')
  box(s*1.354,1.172,-1.258,.037,.69,.054,frame,'metal')
  block(s*1.417,-.69,.099,1.38,2.25)
  // 门旁是宽窗，向两端逐渐过渡到原楼的柱网。
  for(const [l,r,n] of [[3,8.4,7],[8.69,11.22,4],[11.47,15.77,7],[16.02,20.4,7]]){
   if(s<0&&l===16.02)continue
   const w=r-l,x=s*(l+r)*.5
   wall(x,0,w,.27,1.063,ivory)
   box(x,.514,.154,w,1.028,.048,base,'stone')
   box(x,1.041,.12,w,.065,.204,'#d7d0c0','stone')
   box(x,2.148,-.052,w,2.178,.019,'#65909d','clearPane')
   for(let j=0;j<=n;j++)box(s*(l+j*w/n),2.148,0,.053,2.211,.098,frame,'metal')
   for(const y of [1.086,2.226,3.237])box(x,y,0,w,.06,.106,frame,'metal')
  }
  for(const [x,w] of [[8.545,.29],[11.345,.25],[15.895,.25],[20.49,.18]]){
   if(s<0&&x===20.49)continue
   wall(s*x,0,w,.348,3.24,ivory)
   box(s*x,.512,.19,w,1.024,.039,base,'stone')
  }
 }
 box(0,2.733,0,3.74,1.007,.024,'#658998','clearPane')
 for(let j=-2;j<=2;j++)box(j*.934,2.733,0,.055,1.02,.096,frame,'metal')
 for(const y of [2.232,3.24])box(0,y,0,3.795,.073,.157,trim,'metal')
 pad(0,.171,4.075,.481,.155,'#dfdcd4','stone')
 box(-2.46,2.39,.205,1.01,.439,.073,trim,'metal')
 box(-2.46,2.347,.247,.978,.332,.021,'#137eaf')
 sign('学生食堂',-2.46,2.396,.264,.861,.188,'#fffdf2')
 sign('STUDENT CANTEEN',-2.46,2.236,.264,.845,.067,'#f0fcff','',0,'sans',false,true)
 // 雨篷在树干处退进。素面挑檐下的支梁与三色管线在窗上方交会。
 for(const [l,r,d] of [[-10.365,-7.66,2.818],[-7.66,-5.82,1.57],[-5.82,10.365,2.818]]){
  box((l+r)/2,4.321,d/2,r-l,.385,d,concrete,'stone')
  box((l+r)/2,4.632,d-.12,r-l,1.092,.254,concrete,'stone')
  box((l+r)/2,4.092,d-.11,r-l,.065,.311,'#bdb3a3','stone')
 }
 for(const s of [-1,1])wall(s*9.944,2.351,.451,.467,4.308,ivory)
 for(const x of [-8.55,-3,3,8.55]){
  box(x,3.957,1.31,.208,.353,2.33,concrete,'stone')
  box(x,3.657,.237,.068,.479,.142,iron,'metal')
 }
 for(const [j,color] of ['#3d6755','#405578','#87382e'].entries())
  box(0,3.462+j*.128,.314,17.49,.024,.03,color)
 for(const x of [8.825,9.24]){
  cyl(x,2.109,.268,.068,4.04,iron,'metal')
  for(const y of [.6,3.315])cyl(x,y,.268,.084,.093,frame,'metal')
 }
 // 右边两台外机靠窗，左边两台藏在不锈钢长槽下面。
 for(const x of [-8.45,-2.64,3.04,8.22]){
  cooling(x,.532,.427)
  if(x>0)block(x,.43,.96,.53,.87)
  shadow(x,.47,1.41,.81,.72,.112)
 }
 const left=-10.01,right=-2.068,mid=(left+right)/2,width=right-left
 block(mid,.495,width,.68,.99)
 box(mid,.887,.493,width,.068,.618,iron,'metal')
 box(mid,.923,.497,width-.081,.018,.481,'#505c5c','metal')
 for(const z of [.211,.772])box(mid,.946,z,width,.131,.068,trim,'metal')
 box(mid,1.061,.283,width,.031,.032,trim,'metal')
 box(mid,.302,.381,width,.06,.059,'#d7d9d1')
 for(let j=0;j<=5;j++){
  const x=left+.042+(width-.084)*j/5
  box(x,.495,.725,.052,.781,.049,iron,'metal')
  box(x,.943,.49,.043,.137,.59,trim,'metal')
  if(j===5)break
  box(x+.74,.584,.381,.057,.564,.057,'#d7d9d1')
  box(x+.74,1.065,.395,.046,.045,.245,trim,'metal')
  box(x+.74,1.044,.501,.046,.089,.045,trim,'metal')
  box(x+.74,1.113,.381,.085,.036,.04,'#487785','metal')
 }
}
