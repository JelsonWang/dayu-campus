import {W,at,box,glassPanel,cyl,beam,ell,item,loc,sign,face,block,shadow,wall} from './world.js'
import {PI,TAU} from './data.js'
import {arch} from './architecture.js'
const white='#f1f0e9',edge='#c1bdb6',mid='#847f77',iron='#576561'
export function cooling(x,y,z,a=0){
 at(x,z,a,()=>{
  box(0,y,0,.941,.658,.359,'#e3e1d9')
  item('cyl14_1','flat','#485252',loc(-.131,y,.183),[.262,.018,.262],0,[W.s,0,W.c])
  for(let k=-2;k<=2;k++)box(-.131+k*.09,y,.204,.014,.472,.014,'#aeb6ae')
  box(.322,y+.189,.191,.16,.046,.022,'#8a3832')
  box(.326,y-.069,.19,.15,.281,.012,'#cbc9bc')
  for(let j of [-1,1])box(j*.317,y-.375,-.012,.075,.084,.539,mid)
  beam([.39,y-.14,-.129],[.617,y-.275,-.179],.027,'#ece4d4')
 })
}
function upperWindow(x,y,z,w,H){
 const r=w/2,h=y+2.292,t=y+1.065
 at(x,z,0,()=>{
  for(let k of [-1,1])box(k*(1.687+r)/2,y+H/2,0,1.687-r,H,.324,white,'cream')
  box(0,y+.533,0,w,1.066,.324,white,'cream')
  arch(0,0,r,h,y+H,.324,white,'cream',.046)
  face([[-r,t,.097],[-r,h,.097],[r,h,.097],[r,t,.097]],'#4e8db0','clearPane')
  for(let i=0;i<20;i++){
   const pt=a=>[Math.cos(a)*r,h+Math.sin(a)*r,.097]
   const a=pt(i*PI/20),b=pt((i+1)*PI/20)
   face([[0,h,.097],a,b],'#4e8db0','clearPane')
   beam(a,b,.04,mid,'metal',6)
  }
  for(let j=-2;j<=2;j++)box(j*r/2,(t+h)/2,.112,.046,h-t,.065,iron)
  for(const v of [t,t+.357,t+.716,h])box(0,v,.113,w,.045,.071,iron)
  for(let j=1;j<8;j++){
   const a=PI*j/8
   beam([0,h,.13],[Math.cos(a)*r,h+Math.sin(a)*r,.13],.015,'#a7afae','metal',6)
  }
  for(let j=0;j<12;j++){
   const pt=a=>[Math.cos(a)*r*.57,h+Math.sin(a)*r*.57,.133]
   beam(pt(PI*j/12),pt(PI*(j+1)/12),.018,'#a7afae','metal',6)
  }
 })
}
export function guangRear(b){
 const z=b.N-.25
 for(let r of b.slots){
  let n=r.index===0||r.index===4?4:3
  for(let f=0;f<b.n;f++)for(let j=0;j<n;j++){
   let x=r.l+(j+.5)*r.w/n
   // 由球场往南看，画面左侧是东端。毕业短片 00′19″ 至 00′21″ 可分辨各排外机的间隔。
   let eastIndex=[13,10,7,4,0][r.index]+n-1-j
   const occupied=f?[0,1,3,4,6,7,9,10,12,13,15,16]:[0,1,4,6,7,9,10,12,13,15,16]
   if(occupied.includes(eastIndex))cooling(x+(j%2?.092:-.075),b.y(f)+(f?.494:.537),z-.081,PI)
  }
  for(let i=0;i<=n;i++){
   if(i!==0&&i!==n&&n!==4)continue
   if(n===4&&(i===1||i===3))continue
   let u=r.l+i*r.w/n
   box(u,b.y(2.5),z+.139,.205,b.n*b.H-.012,.188,white)
   if(i!==0&&i<n){
    cyl(u+.05,b.y(2.5),z-.008,.056,b.n*b.H-.355,'#aeb2ad','metal',.056,8)
    for(let f=0;f<b.n;f++)cyl(u+.05,b.y(f)+1.422,z-.008,.078,.076,mid,'metal',.078,8)
   }
  }
 }
 for(let s of b.stairs){
  for(let dx of [-1,1]){
   box(s.x+dx*1.702,b.y(2.49),z-.447,.214,b.n*b.H-.186,.222,edge)
   cyl(s.x+dx*1.931,b.y(2.49),z-.299,.068,b.n*b.H-.136,mid,'metal',.068,8)
  }
  // 球场侧的两扇玻璃门靠边敞开，门洞正中和转台下方连通。
  box(s.x,2.39,z-.514,3.396,.129,.095,iron)
  for(const k of [-1,1]){
   const hinge=s.x+k*1.678
   box(s.x+k*1.66,1.24,z-.514,.082,2.39,.077,iron)
   glassPanel(hinge,1.2525,z+.17,1.28,2.165,{side:true})
   for(const v of [-.47,.81])box(hinge,1.25,z+v,.084,2.21,.063,iron)
   for(const v of [.17,1.11,2.335])box(hinge,v,z+.17,.091,.067,1.31,iron)
  }
  // 北门的半圆雨棚只向球场一侧悬挑，楼梯平台一侧没有穿墙的圆盘。
  for(let j=0;j<16;j++){
   let a=j*PI/16,b=(j+1)*PI/16
   const pt=(u,y,r)=>[s.x+r*Math.cos(u),y,z-.421-r*Math.sin(u)]
   for(let [y,h,r,c] of [[2.68,.333,1.841,edge],[3.01,.131,1.905,white]]){
    face([pt(a,y,r),pt(b,y,r),pt(b,y+h,r),pt(a,y+h,r)],c)
    for(let h0 of [y,y+h])face([pt(0,h0,0),pt(a,h0,r),pt(b,h0,r)],c)
   }
  }
 }
}
export function liDetails(b){
 let x=b.x,z=b.F,y=b.y(4)
 for(let j=-2;j<=2;j++){
  let u=x+j*3.374
  upperWindow(u,y,z+.183,2.113,b.H)
  if(Math.abs(j)===2)upperWindow(u,y-b.H,z+.183,2.107,b.H)
 }
 for(let s of [-1,1]){
  let a=x+s*1.683
  box(a,1.027,b.front+.375,.38,1.75,.445,'#777773')
  box(a,1.827,b.N-.097,.487,3.39,.305,white,'cream')
  box(a,.663,b.N-.097,.498,1.087,.318,'#77797a')
  const stair=b.stairs[s>0?1:0],gate=stair.entry,p=stair.x+s*.55,n=b.N-1
  for(let j=0;j<6;j++)box(p+s*(j-2.5)*.29,1.734,b.N-1.003,.028,1.176,.074,'#4e5c5f')
  face([[p-.9,1.393,n],[p-.9,2.514,n],[p+.9,2.514,n],[p+.9,1.393,n]],'#7598a3','clearPane')
  box(p,.709,b.N-.464,2.53,1.399,1.139,'#777674')
  for(let k of [-1,1])box(gate.pass+k*.54,1.35,b.N-1.056,.075,2.36,.123,iron)
  box(gate.pass,2.455,b.N-1.05,1.148,.119,.129,iron)
  box(x+s*1.683,1.848,b.front+.607,.35,.674,.051,s===1?'#467d83':'#335579')
  for(let j=0;j<4;j++)box(x+s*1.683,2.058-j*.127,b.front+.637,.289,.017,.013,'#d9d9c8')
 }
 cooling(x+2.396,4.722,b.N-.394,PI)
 z=b.lobby.porch.front-.494
 cooling(x+5.994,4.359,z+.811)
 beam([x+6.634,4.368,z+.897],[x+6.634,.198,z+.897],.058,edge)
 // 3410 中东墙的配电箱和遮雨板紧靠落水管，入口中间保持净空。
 box(x+6.057,3.757,z+.688,1.612,.125,.934,mid,'metal')
 for(const offset of [-.31,.31]){
  const u=x+6.05+offset
  box(u,2.56,z+.632,.587,1.063,.322,'#b5bcbb','metal')
  box(u,2.54,z+.8,.539,.949,.035,'#e6e6dc','metal')
  box(u+.163,2.54,z+.833,.047,.133,.041,iron,'metal')
  const hazard=(r,depth,c)=>face([[u,2.689+r,z+depth],[u-r,2.689-r*.74,z+depth],[u+r,2.689-r*.74,z+depth]],c)
  hazard(.192,.823,'#1a2a31');hazard(.142,.827,'#f4cf48')
  box(u,2.714,z+.83,.033,.107,.013,'#192432')
  box(u,2.624,z+.83,.033,.027,.013,'#192432')
  for(let i=0;i<3;i++)box(u,2.171+i*.055,z+.827,.302,.014,.015,mid)
  beam([u,2.04,z+.559],[u,.167,z+.559],.039,iron,'metal')
 }
 box(x+6.046,3.165,z+.762,1.412,.098,.698,'#608c88','metal')
 beam([x+5.673,4.32,z+.86],[x+4.32,4.32,z+.553],.03,iron,'metal')
 beam([x+4.32,4.32,z+.553],[x+5.112,3.69,z+.551],.032,iron,'metal')
 box(x,3.581,b.N-.183,.182,.144,.317,white)
 box(x,3.579,b.N-.349,.137,.085,.029,iron)
}
function westWall(b){
 const x=b.left,z=b.F,N=b.N,F=b.front
 let alabaster='#f0efea',dark='#5e666a',glaze='#97b0b7',metal='#828c90'
 const h=b.y(b.n)-b.y(0)
 box(x-.13,b.y(0)+h/2,(N+F)/2,.049,h,F-N,alabaster,'cream')
 box(x-.165,.721,(N+F)/2,.061,1.097,F-N,'#696968')
 cyl(x-.266,h*.5,N+.135,.073,h+.297,'#bdbdb2','metal',.074,9)
 for(let f=0;f<b.n;f++){
  let y=b.y(f)
  for(let [p,wide,t,mid,n,k] of [[F-2.229,3.127,.55,2.453,4,1],[N+2.013,1.14,1.713,1.839,4,6]]){
   at(x-.187,p,-PI/2,()=>{
    box(0,y+mid,.034,wide+.149,t+.145,.073,dark)
    box(0,y+mid,.082,wide,t,.033,k>1?'#abc3bf':glaze,k>1?'flat':'glass')
    for(let i=0;i<=n;i++)box(-wide*.5+i*wide/n,y+mid,.105,.032,t,.036,k>1?'#dedfdb':metal)
    for(let i=0;i<=k;i++)box(0,y+mid-t*.5+i*t/k,.104,wide,.034,.033,k>1?'#e5ebe8':metal)
    box(0,y+mid-t/2-.104,.048,wide+.297,.087,.342,'#cfcec6','stone')
   })
  }
  box(x-.161,y-.079,(N+F)/2,.067,.126,F-N,'#dbdcd5')
  box(x-.151,y+.646,F-.058,.099,1.286,.192,'#b9b9b4')
  if(!f)continue
  box(x-.22,y-.097,b.hall,.721,.201,z-F+.461,alabaster,'cream')
  box(x-.041,y+1.083,b.hall,.361,.091,z-F+.216,'#cbcbc5')
  if(f===b.n-1){
   for(let i=0;i<4;i++)box(x-.051,y+2.393,F+.34+.596*i,.464,2.761,.106,alabaster,'cream')
  }
 }
 for(let v of [N,F,z]){
  box(x,b.y(0)+h/2,v,.461,h,.397,alabaster,'cream')
  box(x,.706,v,.493,1.12,.412,'#62645f')
 }
 box(x-.154,b.y(b.n)+.148,b.z,.478,.445,b.d+.426,'#f5f3eb','cream')
}
export function yingDetail(b){
 westWall(b)
 const x=b.x,z=b.F
 // 从萤竹楼东梯朝阅览室仰看，西段格栅连同底梁向外突出，东段贴原柱线。
 const slots=b.levels[5].cells.filter(q=>q.key==='r')
 const l=slots[0].l,r=slots[3].r,c=(l+r)/2,w=r-l,y=b.y(5),d=1.78
 box(c,y-.028,z+d/2,w+.34,.24,d+.18,white,'cream')
 box(c,y+b.H-.09,z+d/2,w+.34,.25,d+.19,white,'cream')
 for(const end of [l,r])box(end,y+b.H/2,z+d/2,.28,b.H,d+.16,white,'cream')
 for(let j=1,n=Math.ceil(w/.52);j<n;j++)
  box(l+j*w/n,y+b.H/2,z+d-.112,.123,b.H-.164,.4,'#f5f3e9','cream')
 for(let j=0;j<=12;j++)box(l+j*w/12,y-.209,z+d/2,.187,.21,d,'#d5d1c8','cream')
 box(c,y-.171,z+d+.027,w+.38,.083,.094,'#95938a','stone')
 for(let k of [-1,0,1]){
  let u=x+k*5.26
  box(u,b.y(2)+.632,z+.367,1.448,1.488,.155,white)
  sign('萤竹楼'[k+1],u,b.y(2)+.645,z+.469,1.226,1.237,'#923e3f')
 }
 for(let j of [-1,1])for(let k of [-1,1]){
   let u=x+j*2.149+k*.82
   box(u,1.52,z+.03,.098,2.819,.152,iron)
   // 敞开的玻璃门只有四周是实框，门把手固定在玻璃两侧。
   glassPanel(u,b.y(0)+1.423,z-.425,.838,2.682,{side:true,frame:iron,rail:.061,depth:.067})
   for(const side of [-1,1]){
    cyl(u+side*.085,1.313,z-.706,.021,.626,'#d4d8d4','metal')
    for(const v of [1.067,1.559])box(u+side*.043,v,z-.706,.087,.032,.032,'#bac2be','metal')
   }
   block(u,z-.422,.113,.918,2.8)
 }
 box(x+4.469,2.038,z+.235,.872,2.185,.06,'#868a84','metal')
 for(let [t,y] of [['大余',2.617],['中学',2.199],['阅览室',1.346]])sign(t,x+4.469,y,z+.277,.811,.421,'#fdf7ef','',0,'kai')
 // 从阅览室门前看，短挑板隔层错开，三层留出楼名牌的位置。横向间距按入口全景估算。
 const rows=[
  [-30.53,-23.86,-17.19,-10.52,-2.28,6.68,13.35,20.02],
  [-29.25,-22.23,-15.21,-8.19,2.58,9.58,16.58,23.58]
 ]
 // 托底贴长墙下沿，墙顶只留通长压边。
 for(let f=1;f<5;f++){
  const base=b.y(f)-.25,row=rows[(f-1)%2]
  for(const [i,offset] of row.entries()){
   const a=x+offset,w=i===4||(i+f)%3===1?3.21:3.69
   box(a,base+.246,z+.496,w,.176,1.129,white,'cream')
   box(a,base+.124,z+.657,w+.02,.068,.854,'#bcbab6')
   box(a,base+.059,z+.241,w-.015,.118,.462,'#d4d4cc')
  }
 }
}
