import {W,box,cyl,at,sign} from './world.js'
import {PI,rng} from './data.js'
import {foodBay as a} from './diningPlan.js'
import {repeat} from './interior.js'
import {barrier} from './storey.js'

const white='#f6f4e8',milk='#fffbeb',metal='#aab4b1',dark='#343e3e',teal='#326c65'
const prices=['#fff6c8','#ffe291','#fbead0']
const packs=['#ca4532','#e68226','#e8b93a','#61944d','#279289','#4376a9','#b56d41','#ad3358']
const shelves=['膨化食品','饼干糕点','糖果果冻','方便食品']
// 零食的封边、印花、价签都在货架原型上复用，远离食堂后不再绘制。
function gondola(variant){
 const roll=rng(30273+variant)
 box(0,.133,0,1.141,.234,1.884,'#b9beba','metal')
 box(0,.897,0,.047,1.649,1.866,'#e1e1d7','metal')
 for(let k of [-1,1]){
  box(0,.871,k*.922,.091,1.713,.043,metal,'metal')
  for(let side of [-1,1])box(side*.453,.068,k*.843,.063,.136,.072,dark)
 }
 for(let side of [1,-1])at(0,0,side*PI/2,()=>{
  for(let i=0;i<5;i++){
   const y=.245+i*.311,w=1.88,d=.556-i*.022
   box(0,y,d/2,w,.046,d,'#e9eadf','metal')
   box(0,y-.016,d+.021,w,.06,.033,'#be442a')
   for(let k=0;k<4;k++)box((k-1.5)*.443,y-.015,d+.04,.168,.041,.008,prices[(i+k)%3])
   const count=i>=3?9:i===0?11:10
   for(let j=0;j<count;j++){
    const slot=(w-.063)/count,x=slot*(j-(count-1)/2),z=d-.089-roll()*.043
    const color=packs[(variant*2+Math.floor(j/3)+i*2+(side<0?3:0))%packs.length]
    const h=.174+roll()*.072
    if(variant===3&&i<=2){
     cyl(x,y+.113,z,.072,.164,color,'flat',.057,8)
     cyl(x,y+.193,z,.078,.019,'#fbefcf','flat',.078,8)
     box(x,y+.132,z+.067,.101,.044,.011,'#efd392')
    }else{
     box(x,y+.027+h/2,z,slot*.877,h,.132,color)
     box(x,y+.034+h,z,slot*.93,.022,.117,i%2?color:'#ead6aa')
     box(x,y+.027+h*.62,z+.067,slot*.634,.049,.006,i%2?'#fff5d5':'#ffe57b')
     box(x+.016,y+.027+h*.31,z+.067,slot*.348,.024,.008,i%2?'#ffd16c':'#f9e9d7')
     if(j%4!==0)box(x,y+.024+h*.411,z-.181,slot*.874,h*.823,.146,color)
    }
   }
  }
 })
}
function fridge(){
 box(0,1.119,0,1.649,2.224,.83,'#e8ebe6','metal')
 box(0,1.024,.405,1.533,1.751,.058,'#a9c4c7')
 box(0,.142,.15,1.623,.258,.879,'#b0b8b9','metal')
 for(let k=0;k<4;k++)box(0,.079+.038*k,.596,1.337,.014,.014,dark,'metal')
 for(let s of [-1,0,1])box(s*.795,1.093,.543,.049,1.681,.273,'#e7eae2','metal')
 for(let s of [-1,1]){
  box(s*.391,1.079,.695,.747,1.619,.012,'#92c9d9','clearPane')
  box(s*.063,1.163,.726,.024,.442,.056,dark,'metal')
  box(s*.734,1.095,.635,.026,1.577,.025,'#d7f3ff','light')
 }
 for(let j=0;j<5;j++){
  const y=.263+j*.325
  box(0,y,.539,1.545,.027,.275,white,'metal')
  for(let s of [-1,1])for(let k=0;k<6;k++){
   const x=s*(.095+k*.113),color=['#62a9bc','#aa4036','#799a34','#dc962a','#4375ac'][(j+(s<0?1:0))%5]
   const water=j===0||j===4
   cyl(x,y+.119,.532,.047,.193,water?'#c8e1e1':color,'flat',.046,7)
   cyl(x,y+.221,.532,.029,.048,water?'#d1dfd6':color,'flat',.047,7)
   cyl(x,y+.258,.532,.026,.033,water?color:white,'flat',.026,7)
   cyl(x,y+.13,.532,.049,.073,water?color:'#f9e9c9','flat',.049,7)
  }
 }
 box(0,1.939,.505,1.626,.069,.422,metal,'metal')
 box(0,2.1,.524,1.626,.284,.352,teal)
}
function crate(x,y,z,w,h,d,n){
 const paper=['#ba915c','#bf975d','#d0a971','#b38c61'][n%4]
 box(x,y+h*.5,z,w,h,d,paper)
 box(x,y+h-.007,z,w*.136,.026,d+.004,'#dfbe80')
 box(x,y+.88*h,z+d*.5,w*.136,h*.235,.007,'#d7b280')
 box(x-w*.29,y+.55*h,z+d*.502,w*.26,h*.27,.012,'#eee3c7')
 box(x-w*.29,y+.57*h,z+d*.513,w*.17,.022,.012,'#595348')
}
function rack(){
 for(let x of [-1.49,1.49])for(let z of [-.541,.541])box(x,1.416,z,.074,2.827,.078,'#516f7a','metal')
 for(let j=0;j<4;j++){
  const y=.174+j*.684
  box(0,y,0,3.05,.074,1.136,metal,'metal')
  for(let s of [-1,1])box(0,y+.014,s*.576,3.027,.116,.067,'#cf752b','metal')
  for(let k=0;k<4;k++){
   if(j===3&&k===1)continue
   crate((k-1.5)*.71,y+.063,.036,.662,.387+.067*((j+k)%3),.908,j+k)
  }
 }
}
function checkout(){
 // 顾客从左边的走道排队。收银机、刷卡器和展柜共用一张转角柜台。
 box(0,.524,0,3.89,1.043,.875,teal,'metal')
 box(-1.535,.526,-.904,.815,1.046,1.133,teal,'metal')
 for(let [x,z,w,d]of [[0,0,4.01,.981],[-1.535,-.983,.944,.983]]){
  box(x,.997,z,w,.104,d,white,'stone')
  box(x,.917,z,w,.066,d,'#ce8f48')
 }
 sign('收　银　台',-.184,.544,.442,1.329,.291,milk,'',0,'sans')
 box(-.399,1.114,0,.521,.131,.488,dark,'metal')
 box(-.352,1.244,.103,.117,.284,.127,'#3b484a','metal')
 box(-.35,1.464,.09,.585,.39,.092,'#303939')
 box(-.35,1.465,-.028,.52,.328,.044,'#617a77')
 box(-.344,1.186,-.292,.438,.048,.162,dark)
 box(-.821,1.174,.171,.229,.242,.117,dark)
 box(-.821,1.212,.234,.186,.069,.014,'#78d2a3','light')
 cyl(-1.391,1.204,-1.044,.036,.367,dark,'metal',.036,7)
 box(-1.391,1.403,-1.044,.364,.282,.174,'#3c5653','metal')
 box(-1.582,1.406,-1.044,.018,.193,.262,'#b7e5a4','light')
 // 桌面糖果盒和两排口香糖。
 for(let i=0;i<2;i++){
  box(1.158,1.126+.126*i,.19-.243*i,1.127,.154,.24,white)
  for(let k=0;k<8;k++)box(.696+k*.132,1.251+.126*i,.193-.243*i,.116,.185,.108,packs[(k+2*i)%8])
 }
 for(const s of [-1,1])cyl(s*.764,2.878,-.33,.012,1.495,dark,'metal',.012,6)
 box(0,2.301,-.33,1.864,.484,.143,'#a3422e')
 sign('结　账　口',0,2.3,-.246,1.405,.296,'#fff8d8','',0,'sans')
 sign('结　账　口',0,2.3,-.414,1.405,.296,'#fff8d8','',PI,'sans')
}
function freezer(x,z){
 box(x,.411,z,2.74,.781,.96,'#e8efeb','metal')
 box(x,.475,z+.486,2.577,.547,.02,'#4d9bb8')
 sign('冰　品',x,.474,z+.506,1.191,.325,white,'',0,'sans')
 for(let s of [-1,1]){
  box(x+s*1.335,.836,z,.084,.133,.962,metal,'metal')
  for(let k=0;k<11;k++)box(x+(k-5)*.237,.81,z+s*.184,.205,.04,.328,packs[(k+(s>0?2:0))%8])
  box(x,.852,z+s*.45,2.611,.129,.068,white,'metal')
  box(x+s*.638,.903,z,1.26,.023,.84,'#8bbcd4','clearPane')
  box(x+s*.079,.946,z,.045,.074,.227,steel,'metal')
 }
}
const steel='#859194'
export function warehouse(b,y){
 W.part='食堂 · 二层仓库与小卖部'
 const solid=(x,z,w,d)=>barrier(b,1,x,z,w,d)
 at(0,0,0,()=>{
  const {shopWest:l,shopEast:r,shopBack:n,shopFront:f}=a
  // 靠北的一半是存货区。中间和货架两端都留出过道。
  box((l+r)/2,.546,n+.025,r-l,1.108,.133,'#bfcec4','cream')
  box(r-.022,.519,(n+f)*.5,.132,1.058,f-n,'#bfcec4','cream')
  for(let z of [-88.39,-92.76])for(let x of [8.647,12.12,15.814,20.8]){
   repeat('仓库蓝钢货架',x,0,z,rack)
   solid(x,z,3.118,1.217)
  }
  for(let [x,z] of [[21.532,-85.167],[18.032,-91.974],[8.167,-86.308],[17.68,-87.243]]){
   box(x,.077,z,1.331,.138,1.012,'#9c7856','wood')
   for(let i=0;i<3;i++)crate(x+(i===0?-.318:i===1?.318:-.174),i<2?.144:.641,z,.6,.49,.875,i)
   solid(x,z,1.375,1.044)
  }
  for(let x of [7.166,15.862,22.551])for(let z of [-74.866,-85.551]){
   box(x,1.862,z,.439,3.759,.454,'#faf8ec','cream')
   box(x,.622,z,.456,1.298,.466,'#ced8c3','cream')
   box(x,.09,z,.473,.182,.469,steel,'stone')
   solid(x,z,.47,.477)
  }
  for(let z of [-73.228,-78.933,-84.61,-90.919]){
   box((r+l)/2,3.648,z,r-l,.157,.333,'#f7f3e3','cream')
   for(let i=0;i<4;i++){
    const x=8.582+4.46*i
    for(let s of [-1,1])cyl(x+s*.706,3.395,z,.011,.425,metal,'metal',.011,6)
    box(x,3.202,z,1.892,.113,.33,white,'metal')
    for(let s of [-1,1])box(x,3.132,z+s*.068,1.805,.053,.081,'#feffe9','light')
   }
  }
  // 饮料柜朝店内，站在门口可以看见货架上方的分区牌。
  for(let [i,title]of ['牛奶','饮用水','茶饮','汽水'].entries()){
   const z=-76.53-1.709*i,x=l+.804
   if(W.render)at(x,z,PI/2,()=>repeat('冷藏展示柜',0,0,0,fridge))
   sign(title,x+.706,2.107,z,1.059,.18,milk,'',PI/2,'sans')
   solid(x+.14,z,1.217,1.668)
  }
  for(let x of [9.411,13.181]){
   freezer(x,-84.633)
   solid(x,-84.633,2.747,.963)
  }
  for(const [i,title] of shelves.entries()){
   const x=10.77+i*3.396,z=-79.266
   if(W.render)for(let k=-1;k<2;k++)repeat('零食架'+i,x,0,z+k*1.909,()=>gondola(i))
   solid(x,z,1.184,5.701)
   for(let s of [-1,1])cyl(x+s*.432,1.751,z+2.837,.014,.649,metal,'metal',.014,6)
   for(let s of [-1,1]){
    const t=z+s*2.866
    box(x,1.874,t,1.274,.335,.067,s>0?teal:'#8a633f')
    sign(title,x,1.874,t+s*.04,1.027,.18,milk,'',s>0?0:PI,'sans')
   }
  }
  at(13.378,-71.833,0,checkout)
  solid(13.378,-71.833,4.012,1.016)
  solid(11.843,-72.816,.97,1.073)
  // 门旁摞着红色的手提购物篮。
  for(let i=0;i<8;i++){
   box(l+.565,.186+.083*i,-74.032,.535,.215,.386,'#be4533')
   box(l+.565,.30+.083*i,-74.032,.577,.042,.415,'#ce583b')
  }
  box(l+.565,.901,-74.032,.487,.024,.311,'#63251c')
  solid(l+.565,-74.032,.579,.419)
  // 右侧仓门旁成件的纸箱和瓶装水。
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   let x=17.454+1.041*i,z=-71.223-j*1.127,h=2+(i+j*3)%3
   for(let k=0;k<h;k++)crate(x,k*.469,z,.952,.457,.921,k+i+j)
  }
  solid(19.536,-71.787,5.203,2.07)
 },y)
}
