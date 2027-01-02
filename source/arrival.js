import {W,at,block,box,ell,cyl,beam,face,sign,mark,pad,shadow,wall,zone,stair,medallion,glassPanel} from './world.js'
import {inscription as mottoRelief} from './art/inscription.js'
import {motto} from './art/motto.js'
import {PI,TAU,rng} from './data.js'
import {steps} from './architecture.js'

// 校训石正面采用逐条起伏的深浅石纹，保持校训八字所在的平面连续。
export function inscription(){
 at(0,-26,0,()=>{
  W.part='校训石'
  const rand=rng(81246),N=80
  function bed(y,h,w,d,col,mat){
   let p=i=>[Math.cos(i*TAU/N)*w,y,Math.sin(i*TAU/N)*d]
   for(let i=0;i<N;i++){
    let u=p(i),v=p(i+1)
    face([u,v,[v[0],y-h,v[2]],[u[0],y-h,u[2]]],col,mat,[[i*.61,y],[(i+1)*.61,y],[(i+1)*.61,y-h],[i*.61,y-h]])
   }
   face(Array.from({length:N},(_,i)=>p(i)),col,mat)
  }
  bed(.515,.5,9.674,4.212,'#d0c7ba','stone')
  bed(.556,.068,9.685,4.239,'#e4ddd0','stone')
  bed(.584,.036,9.503,4.047,'#597635','grass')
  for(let j=0;j<3;j++)for(let i=0;i<122;i++){
   let a=TAU*(i+j*.42)/122
   ell(Math.cos(a)*(9.05-j*.73),.663+.057*rand(),Math.sin(a)*(3.722-.777*j),.291+rand()*.08,.142+rand()*.067,.367,['#688448','#798d3c','#5a7a33','#8c9e51'][i%4],'hedge','bush')
  }
  const n=108,m=28
  function front(u,v){
    let x=(u-.5)*13.108*(1-.124*v**4-.016*v),y=.591+v*(2.059-.154*(u*2-1)**2+.064*Math.cos(x*1.6)+.023*Math.cos(x*5.74))
    let f=v+.106*Math.sin(x*1.59+2.5*v)+.065*Math.cos(x*1.32-2.64*v)+.034*Math.sin(x*4+v*2.3)
    let g=f*43+Math.sin(x*2.5)
    let z=1.321-.637*Math.abs(u*2-1)**14-.323*v**15+.041*Math.sin(g)+.018*Math.cos(g*2.441)
    return [x,y,z]
  }
  let last=[]
  for(let i=0;i<=n;i++){
    let u=i/n, row=Array.from({length:m+1},(_,j)=>front(u,j/m))
    for(let j=1;j<=m;j++) {
     let p=row[j],q=row[j-1]
     if(i===0||i===n)face([p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]]],'#848b82','stone',[[0,p[1]],[0,q[1]],[2.4,q[1]],[2.4,p[1]]])
     if(!i)continue
     let pts=[last[j],p,q,last[j-1]]
     face(pts,'#fbf9f6','marble',pts.map(([x,y])=>[.5+x/13.512,(y-.54)/2.48]))
     let flip=([x,y,z])=>[x,y,-z]
     if(j===m)face([last[j],p,flip(p),flip(last[j])],'#9da19c','stone')
     if(j%4===0)face([last[j],p,row[j-4],last[j-4]].map(flip),'#858983','stone',[[0,0],[.121,0],[.121,.32],[0,.32]])
    }
    last=row
  }
  mottoRelief(0,1.77,1.438,9.74,1.158,.052,0,motto,['#ad282d','#68191b','#ce5953'])
  zone('rock',0,0,17.45,8.44,2.94)
  for(let i=-8;i<=8;i++)block(i*1.106,0,1.245,8.38*Math.sqrt(1-(i/8.9)**2),1.006)
  mark(0,0,19.38,8.38,'#849d5a',4,4.169)
 })
}

export function busStop(){
 // 路边公交站与入口的位置来自两个地点之间的相对偏移，站牌和雨篷采用示意造型。
 at(-10.3,52.29,0,()=>{
  W.part='大余中学站'
  let rail='#475d5d'
  for(let x of [-3.48,-1.29,1.29,3.48]){
   cyl(x,1.438,-.833,.073,2.881,rail,'metal',.067,12)
   box(x,2.918,0,.099,.106,2.3,rail,'metal')
   block(x,-.833,.192,.19,3.15)
  }
  box(0,2.973,0,7.538,.139,2.34,'#d6ded9','metal')
  box(0,2.803,1.138,7.63,.343,.109,rail)
  box(0,2.805,-1.137,7.635,.344,.104,rail)
  for(let a of [0,PI])sign('大 余 中 学 站',0,2.808,a?-1.196:1.207,2.421,.266,'#f3f4de','',a,'sans')
  box(0,1.636,-.845,2.47,1.415,.089,'#cfdbd4','glass')
  for(let x of [-2.342,2.342]){
    box(x,.507,-.465,2,.095,.535,'#a7774b','wood')
    for(let j of [-.768,.768])box(x+j,.279,-.48,.105,.464,.42,rail)
  }
  block(0,-.55,7.13,.846,1.878)
  cyl(4.771,1.432,.456,.042,2.845,rail,'metal',.042,8)
  box(4.771,1.733,.456,.705,1.861,.098,'#1f6e72')
  box(4.771,1.614,.456,.581,1.483,.111,'#e7f1e8')
  sign('大余中学',4.771,2.493,.511,.622,.161,'#fff5ea','',0,'sans')
  block(4.771,.456,.717,.121,2.84)
  mark(0,0,7.62,2.34,'#73878a',6,.23)
 },-3.456)
}

export function rostrum(){
 // 田径场对面的砖台、看台、白色桁架和四个膜顶分开构造。
 const iron='#c9ccc5',bright='#f8f6e9',dark='#8c9593',red='#a44e3f',g=.094,deck=2.917
 W.part='田径场主席台'
 for(let s of [-1,1]){
  const x=s*35.61
  // 跑道边的砖墙上是栏杆和平走道。登台后从扶手尽头转入两翼。
  box(x,deck/2,1.249,30.78,deck,8.52,red,'brick')
  box(x,deck-.04,4.09,30.78,.094,2.71,'#bcbcb4','stone')
  for(let i=0;i<12;i++){
    const z=2.946-.832*i,h=deck+.338*(i+1),cut=i<6?2.378:0
    box(x+cut*s*.5,h/2,z,30.788-cut,h,.839,i%3?'#969692':'#9fa09e','stone')
    box(x+cut*s*.5,h+.032,z+.41,30.796-cut,.052,.093,'#c7c7bc')
  }
  box(x,3.709,-7.34,30.856,7.415,1.213,'#e5e1d5','stone')
  box(x,deck+.045,5.513,30.796,.093,.216,'#c9c3b9')
  stair(x,1.26,30.91,8.57,deck,deck)
  stair(x+s*1.19,-1.632,28.421,9.99,deck,deck+.338*12)
  block(x,5.52,30.84,.14,deck+1.11)
  block(x,-7.27,30.91,1.31,9)
  block(s*51.08,-.51,.286,12.16,8.1)
  // 台阶内侧让出转角，避免在灰色座阶末端直接跨进高差超过两米的地方。
  block(s*22.58,.48,.108,4.248,deck+2.12)
  block(s*21.42,-4.15,2.43,5.02,deck+4.31)
  steps(s*18.488,3.132,3.476,4.939,deck-g,17,g,'#908e87')
  for(let side of [-1,1]){
    let x=s*18.488+side*1.672
    beam([x,g+1.02,5.57],[x,deck+1.02,.64],.053,iron,'metal',8)
    for(let i=0;i<9;i++){
     let u=i/8
     cyl(x,g+.519+u*(deck-g),5.57-u*4.934,.038,1.053,iron,'metal')
    }
    block(x,3.128,.121,4.94,4)
  }
  // 看台外端的白色梯墙和分段扶手。两片座阶之间是窄的步行踏面。
  for(let j=0;j<24;j++){
   const u=3.19-j*.416,y=deck+.169*(j+1)
   for(let i of [28.92,42.39,50.34])box(s*i,y-.089,u,1.238,.187,.432,'#c2c2bb','stone')
   box(51.14*s,y-.027,u,.283,1.271,.421,bright)
  }
  beam([51.14*s,deck+.81,3.433],[51.14*s,deck+4.847,-6.584],.044,iron,'metal')
  for(let j=0;j<8;j++)cyl(51.14*s,deck+.709+j*.568,3.3-j*1.408,.038,.445,iron,'metal')
  const line=s<0?'文明其精神　野蛮其体魄':'发展体育运动　增强人民体质'
  for(let i=0;i<line.length;i++){
   if(line[i]==='　')continue
   const p=x+(i-(line.length-1)/2)*26.5/line.length
   box(p,8.076,-7.302,26.5/line.length-.046,1.515,.183,bright)
   sign(line[i],p,8.076,-7.191,1.573,1.38,'#a12127','',0,'sans')
  }
  if(W.collect)for(let i=0;i<6;i++){
   let u=s*(22.553+5.236*i)
   cyl(u,4.282,3.6,.034,2.811,iron,'metal',.025,6)
   let c=['#e1cc35','#dc5637','#53a096','#ca588a','#d98541','#658eca'][i]
   face([[u,5.633,3.6],[u+1.992,5.041,3.78],[u+.556,4.874,3.725],[u,5.004,3.6]],c,'flat')
  }
 }
 box(0,deck/2,-3.297,40.457,deck,7.98,red,'brick')
 box(0,deck/2,3.074,33.564,deck,4.82,red,'brick')
 box(0,deck-.025,-3.297,40.457,.063,7.98,'#bcbcb4','stone')
 box(0,deck-.025,3.074,33.564,.063,4.82,'#bcbcb4','stone')
 stair(0,-3.268,40.487,7.996,deck,deck)
 stair(0,3.072,33.63,4.852,deck,deck)
 block(0,5.522,33.687,.125,4.11)
 for(let s of [-1,1])block(20.174*s,-4.258,.146,5.27,6.9)
 box(0,deck-.072,5.437,33.563,.168,.354,'#ccbaa6','stone')
 for(let i=0;i<8;i++){
  const x=(i-3.5)*4.153
  box(x,1.421,5.496,2.977,1.148,.109,'#f8f5ee')
  box(x,1.421,5.557,2.78,.951,.06,'#495d59','glass')
  box(x,1.421,5.593,.046,.95,.065,'#6a7a78')
 }
 for(const [x,w] of [[0,33.493],[-35.64,30.84],[35.64,30.84]]){
  for(const h of [3.061,3.992])box(x,h,5.495,w,.066,.068,iron,'stainless')
  const n=Math.ceil(w/(x ? .243 : 1.74))
  for(let j=0;j<=n;j++){
   const px=x+(j/n-.5)*w
   box(px,3.502,5.495,x ? .034 : .048,1.014,.05,iron,'stainless')
   if(!x&&j<n)glassPanel(px+w/(2*n),3.516,5.49,w/n-.043,.864,{tint:'#a4b7b4'})
  }
 }
 // 两层主席台和两条短阶。挡边分段留出进出口，室外寻路也能沿踏步往返。
 for(let k=0;k<2;k++){
  const front=2.91-2.41*k,base=deck+.456*k,depth=front+6.46
  box(0,base+.225,front-depth/2,29.936,.463,depth,k?'#898985':'#a09f98','stone')
  box(0,base+.445,front,29.95,.036,.057,'#cecac1')
  stair(0,front-depth/2,29.965,depth+.014,base+.456,base+.456)
  block(0,front,16.75,.06,base+.456)
  for(const s of [-1,1]){
   steps(s*9.437,front+.447,2.14,.921,.456,3,base,'#aaa9a4')
   block(s*12.768,front,4.417,.059,base+.456)
   block(s*14.97,front-depth/2,.07,depth,base+.456)
  }
 }
 for(const s of [-1,1]){
  // 与运动会横幅分开，收起会场时仍能看见两端的线阵音箱与包角航空箱。
  const x=s*13.68,z=-.24,top=deck+.912,black='#25262a'
  box(x,top+.435,z,1.057,.87,1.033,black)
  for(let i=0;i<7;i++){
   box(x,top+1.034+.337*i,z-.097,.958,.318,.817,black)
   box(x,top+1.034+.337*i,z+.315,.854,.23,.023,'#393a3d')
   box(x,top+.961+.337*i,z+.33,.065,.025,.016,iron,'metal')
  }
  const u=s*12.45,y=deck+.456
  box(u,y+.442,1.214,1.02,.818,.817,black,'metal')
  for(const b of [.056,.697,.851])box(u,y+b,1.214,1.039,.031,.847,iron,'metal')
  for(const t of [-1,1]){
   box(u+t*.469,y+.448,1.625,.054,.844,.052,iron,'metal')
   box(u+t*.322,y+.696,1.643,.093,.127,.022,iron,'metal')
  }
  block(x,z,1.122,1.109,top+3.222)
  block(u,1.214,1.049,.849,y+.875)
 }
 wall(0,-6.889,40.939,.836,7.937,'#eee9d9')
 for(let s of [-1,1]) {
  for(let u of [14.127,17.17]){
    box(u*s,4.36,-6.423,1.591,2.884,.186,'#374044','glass')
    box(u*s,4.36,-6.301,.071,2.884,.123,iron)
  }
 }
 for(let h of [5.24,7.9])box(0,h,-6.492,40.779,.24,.526,'#f7f5e8','stone')
 for(let i=-4;i<=4;i++){
  let x=5*i
  box(x,5.688,-6.268,.79,6.12,1.054,'#f1eee7','cream')
  box(x,8.827,-6.268,1.023,.33,1.273,'#f9f8f2')
  block(x,-6.268,.81,1.144,9.212)
 }
 // 运动会照片中的横幅与圆形校徽悬在后排立柱前。
 if(W.collect){
 box(0,6.796,-5.638,30.751,1.425,.07,'#cf3027','silk')
 for(let y of [6.088,7.511])box(0,y,-5.598,30.779,.032,.032,red)
 sign('江西省大余中学第六十二届田径运动会',0,6.802,-5.581,28.631,1.127,'#ffcd55','',0,'sans')
 }
 beam([0,8.764,-5.951],[0,8.764,-4.94],1.218,bright,'paint',52)
 medallion(0,8.764,-4.913,2.299)
 for(let j=0;j<5;j++){
  let x=j*10-20
  let forward=[x,10.728,7.284]
  beam([x,8.943,-6.22],[x,14.338,-6.22],.118,bright,'metal',10,.068)
  beam([x,14.319,-6.22],forward,.038,dark,'metal')
  beam([x,14.319,-6.22],[x,8.117,-7.291],.049,dark,'metal')
  for(let side of [-1,1])beam([x+side*.42,10.493,-7.42],[x+side*.237,10.724,7.286],.066,bright,'metal')
  beam([x,9.251,-7.399],[x,10.232,7.308],.081,bright,'metal')
  for(let i=0;i<12;i++){
   let t=i/12,u=(i+1)/12
   let p=t=>[x,9.251+t*.981,-7.4+t*14.703]
   for(let side of [-1,1]){
    let top=[x+side*(.422-t*.177),10.49+t*.231,-7.4+t*14.703]
    beam(p(t),top,.043,iron,'metal',6)
    beam(p(u),top,.045,iron,'metal',6)
   }
  }
 }
 for(let i=0;i<4;i++){
   let x=-15+i*10
   // 曲面在膜边下垂，中部抬起，四个最高点沿看台方向排开。
   let p=(u,v)=>{
    let f=1-u*u,depth=7.333*v
    let apex=Math.pow(Math.max(0,1-Math.hypot(u,(v+.149)*.988)),2.2)
    return [x+u*5,10.717+.123*v+2.526*apex-.379*f*(v*v),depth-.071-.493*f*v]
   }
   for(let j=0;j<18;j++)for(let k=0;k<20;k++){
    let a=j/9-1,b=(j+1)/9-1,d=k/10-1,e=(k+1)/10-1
    face([p(a,d),p(b,d),p(b,e),p(a,e)],'#fff7e6')
    if(k===0||k===19)beam(p(a,k?1:-1),p(b,k?1:-1),.047,bright,'metal',6)
   }
   beam([x,10.113,-1.113],[x,13.657,-1.113],.069,iron,'metal',8)
   for(let s of [-1,1])beam([x,13.294,-1.113],[x+5*s,10.677,-1.113],.052,iron,'metal',6)
   beam([x-5,10.114,-1.113],[x+5,10.114,-1.113],.068,iron,'metal')
 }
 mark(0,0,102,13,'#cec9bd',4)
 mark(0,0,40.07,14.437,'#ece5d2',5)
}
