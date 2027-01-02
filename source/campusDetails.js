import {W,at,beam,box,block,cyl,ell,face,medallion,pad,shadow,sign} from './world.js'
import {PI,rng} from './data.js'
import {barrier} from './storey.js'

const milk='#f6f5f0',stone='#d8d8cf',frame='#414950',brick='#ac5547'
// 侧窗内外分色，室内浅墙裙沿用教室高度。两扇一组，窗帘有些拉齐，有些半开。
export function gardenWindows(b,r,f){
 const x=r.x,z=b.N+.046,y=b.y(f),h=b.y(f+1)-y,w=r.r-r.l
 const attic=f===b.n-1,paint=attic?milk:brick,kind=attic?'cream':'brick',sill=.968,top=h-.622
 const surround=(u,v,W,H)=>{
  box(u,y+v,z,W,H,.218,paint,kind)
  box(u,y+v,z+.115,W,H,.024,'#f3f3ef')
 }
 surround(x,sill/2,w,sill)
 surround(x,(top+h)/2,w,h-top)
 barrier(b,f,x,z,w,.23)
 const edge=w*.119,gap=.73,glass=w/2-edge-gap*.5,H=top-sill,Y=y+(sill+top)/2
 surround(x,(sill+top)/2,gap,H)
 box(x,y+.472,z+.128,w,.94,.019,'#ebedeb')
 box(x,y+.077,z+.143,w,.154,.021,'#727a7a')
 if(attic){
  box(x,y-.092,z-.161,w,.247,.427,milk)
  box(x,y+h-.253,z-.339,w,.327,.711,milk)
  for(let u of [-1,1])box(x+u*(w*.5-edge*.68),y+h-.514,z-.307,.22,.372,.469,stone)
 }
 for(let s of [-1,1]){
  const c=x+s*(gap+glass)*.5,a=c-glass/2,v=c+glass/2
  surround(x+s*(w-edge)*.5,(sill+top)/2,edge,H)
  for(let u of [a,c,v])box(u,Y,z,.074,H,.098,frame,'metal')
  for(let t of [y+sill,y+top-.811,y+top])box(c,t,z,glass,.077,.094,frame,'metal')
  face([[a,y+sill,z],[a,y+top,z],[v,y+top,z],[v,y+sill,z]],'#58747d','veil')
  for(let u of [a-.042,v+.042])box(u,Y,z-.108,.083,H+.172,.091,milk)
  for(let t of [y+sill-.036,y+top+.044])box(c,t,z-.123,glass+.156,.087,.159,milk)
  box(c,y+sill-.027,z+.156,glass+.181,.067,.23,stone)
  box(c,y+top+.144,z+.171,glass+.321,.038,.044,'#9ca6aa','metal')
  for(let j of [-1,1]){
   // 用六片带明暗的薄面折出窗帘，不逐褶创建独立物体。
   const dx=(((r.index||0)*5+f*3+s+j+21)%7===1?.67:.36)
   const base=c+(glass/2+.119)*j,topY=y+top+.126,low=y+sill-.06
   const p=(k,above)=>[base-j*k*(above?dx:dx*.72)/6+j*(above?0:.087),above?topY:low-.022*Math.cos(k),z+.23+(k%2)*.064]
   for(let k=0;k<6;k++)face([p(k,true),p(k+1,true),p(k+1,false),p(k,false)],['#aba6a5','#d9d5d4','#bbb7b8','#dfdad6'][k%4])
  }
 }
 const n=b.y(b.n-1)
 if(!f){
  // 同一间教室只生成一次整条竖向白垛，顶层收成带护栏的窄台。
  const pier=u=>{
   box(u,n*.5,z-.505,edge*1.79,n,1.051,milk,'cream')
   block(u,z-.49,edge*1.79,1.05,n)
   box(u,n*.5,z-1.06,.23,n,.096,'#dedfd9')
   box(u,.251,z-.56,edge*2,.502,1.22,'#aba9a4','stone')
   for(let k=0;k<b.n-1;k++){
    const m=b.y(k)+2.155
    for(let a of [-1,1]){
     box(u+a*(edge*.895+.013),m,z-.604,.034,2.397,.471,frame,'metal')
     box(u+a*(edge*.895+.034),m+.582,z-.604,.027,.049,.486,stone)
    }
   }
   const width=edge*2.62
   box(u,n-.038,z-.706,width+.22,.268,1.49,stone)
   box(u,n+.319,z-.706,width,.631,1.403,milk)
   for(let s of [-1,1])box(u,n+.917,z-.707+s*.655,width,.046,.048,'#a1abae','metal')
   for(let i=-5;i<=5;i++)box(u+i*width*.098,n+.767,z-1.362,.031,.281,.038,frame,'metal')
   for(let s of [-1,1])box(u+s*width*.49,n+.916,z-.708,.044,.044,1.357,frame,'metal')
  }
  pier(r.l)
  if(b.right-r.r<w*.64)pier(r.r)
 }
}

// 教学楼间的玻璃采光井，格网压在透明顶面下，院内的路从花坛南侧绕行。
function lightwell(){
 const steel='#4d5a61',width=11.7,depth=3.59,shade='#a7c4cb'
 pad(0,0,width+.23,depth+.117,.12,'#c3c9c6','stone')
 block(0,0,width,depth,2.81)
 shadow(0,0,width+.68,depth+1,.4,.128)
 for(let s of [-1,1]){
  for(let x of [-1,1]){
   const a=x*width*.5,b=s*depth*.5
   for(const h of [.187,2.734]){
    box(0,h,b,width,.072,.069,steel,'metal')
    box(a,h,0,.068,.072,depth,steel,'metal')
   }
   face([[a,.19,b],[a,2.7,b],[a,2.7,0],[a,.19,0]],shade,'veil')
  }
  face([[-width*.5,.19,s*depth*.5],[-width*.5,2.7,s*depth*.5],[width*.5,2.7,s*depth*.5],[width*.5,.19,s*depth*.5]],shade,'veil')
  for(let i=-4;i<=4;i++)box(width*i/8,1.46,s*depth*.5,.063,2.61,.068,steel,'metal')
  box(0,2.729,s*.598,width,.053,.064,steel,'metal')
  box(0,.693,s*1.316,width-.472,.036,.041,'#abb4b2','metal')
  for(let k=-5;k<=5;k++)box(k*1.079,.398,s*1.316,.034,.776,.032,steel)
 }
 for(let i=-4;i<=4;i++)box(width*i/8,2.743,0,.069,.082,depth+.22,steel,'metal')
 box(0,2.789,0,width+.31,.038,depth+.26,'#bbd5db','veil')
 for(let i=0;i<36;i++)box(-5.71+i*.313,1.197,depth/2+.046,.315,.056,.018,i%2?'#ad2227':milk)
 for(let i=0;i<10;i++){
  const u=(i-4.5)*.91
  box(u,.122,0,.026,.012,depth-.38,'#7c898e')
 }
}

// 红白宣传栏、银色压边和星形挑头，版面以分栏、照片和行线表示。
export function publicBoard(){
 const carmine='#b22535',tan='#dd9430'
 for(let k=0;k<4;k++){
  const x=(k-1.5)*2.71
  box(x,1.097,.016,.17,1.996,.093,carmine,'paint')
  box(x,1.259,.069,.111,1.485,.023,milk)
  if(k===3)continue
  const u=x+1.351
  box(u,1.183,0,2.558,1.489,.082,milk)
  box(u,1.206,.05,2.29,1.214,.035,'#a3aaa8','metal')
  box(u,1.206,.077,2.235,1.154,.021,'#f8f2e4')
  box(u,1.677,.091,2.235,.153,.024,k===0?'#4e86ae':carmine)
  for(let i=0;i<3;i++){
   const t=u+(i-1)*.725
   box(t,1.371,.093,.579,.293,.026,['#86abb5','#c1a984','#a4b391'][(i+k)%3])
   for(let j=0;j<4;j++)box(t,1.12-.107*j,.097,(j===3?.39:.576),.03,.017,'#918c82')
  }
 }
 box(-4.431,1.221,0,.812,2.225,.163,milk)
 box(-4.431,.428,.091,.647,.518,.077,carmine)
 medallion(-4.43,1.797,.108,.368)
 for(const [dx,t]of [[-.147,'为党育人'],[.147,'为国育才']])sign(t,-4.431+dx,1.18,.098,.192,.793,carmine,'',0,'sans',true)
 const c=-4.386
 for(let i=0;i<10;i++){
  const pt=a=>[c+(a%2?.166:.386)*Math.sin(a*PI/5),2.297+(a%2?.166:.386)*Math.cos(a*PI/5),.174]
  face([[c,2.297,.174],pt(i),pt(i+1)],carmine)
 }
 face([[c,2.274,.139],[c+2.26,2.464,.139],[c+1.845,2.219,.139],[c,2.135,.139]],carmine)
 face([[c,2.135,.14],[c+2.421,2.351,.14],[c+2.155,2.164,.14],[c,2.064,.14]],tan)
 block(0,0,9.601,.22,2.46)
}

export function noticeCourt(){
 const rand=rng(1980)
 at(95,-99,0,()=>{
  W.part='教学区与连廊'
  at(0,0,0,lightwell,.087)
  at(.247,2.754,0,publicBoard,.081)
  for(let s of [-1,1]){
   box(0,.162,2.907*s,11.491,.12,.831,'#415d39','hedge')
   for(let j=-12;j<=12;j++)ell(j*.455,.361+rand()*.061,2.996*s,.38,.254,.334,rand()<.5?'#5b7746':'#628145','hedge')
  }
  for(let j of [-1,1]){
    cyl(-9+j*.66,.227,-.23+j*.402,.421,.115,'#d9d5c6','stone',.465,14)
    cyl(-9+j*.66,.286,-.23+j*.402,.291,.022,'#555454','metal',.291,14)
  }
  const a='#edb444'
  for(let s of [-1,1]){
   box(0,.123,6.638+s*1.362,4.51,.008,.067,a,'line')
   box(2.231*s,.123,6.638,.066,.008,2.763,a,'line')
  }
  for(let [t,z]of [['消防通道',6.079],['禁止占用',7.213]])sign(t,0,.13,z,3.77,.855,a,'',0,'sans',false,true)
 })
}

// 书院内廊留出正对院门的通道，木靠背朝花池外倾。
export function readingPorches(){
 const wood='#9d4c2c',trim='#753e29',r=rng(847)
 for(const side of [-1,1]){
  for(const z of [-5.8,6.21])at(side*10.65,z,-side*PI/2,()=>{
   pad(0,-.745,7.227,1.78,.132,'#cfc4ac','stone')
   box(0,.527,0,6.78,.093,.508,wood,'wood')
   for(let i=-3;i<=3;i++){
    box(i*1.084,.321,.094,.103,.416,.145,trim,'wood')
    box(i*1.084,.886,.236,.083,.764,.077,trim,'wood')
   }
   for(let j=-15;j<=15;j++){
    const x=j*.213
    beam([x,.557,.089],[x,1.067,.335],.031,wood,'wood',5)
   }
   for(let h of [1.092,1.268])box(0,h,.329,6.997,.071,.099,wood,'wood')
   block(0,.066,6.889,.48,1.26)
   if(side<0&&z>0){
    box(.81,.58,-.044,1.655,.01,.343,'#fffbec')
    sign('大余中学',.81,.594,-.044,1.192,.289,'#211c19','',0,'kai',false,true)
    cyl(1.611,.706,-.047,.035,.239,'#bad9e4','veil',.042)
    cyl(1.611,.781,-.047,.041,.045,'#366ea3')
    cyl(1.611,.841,-.047,.027,.034,milk)
    // 画纸从栏杆背上搭下，顺着座板略卷。
    const path=[[-.201,.586],[.023,.61],[.151,.835],[.258,1.276],[.324,1.336],[.408,1.297],[.46,.773]]
    for(let i=1;i<path.length;i++){
     const [a,b]=path[i-1],[c,d]=path[i]
     face([[-.694,b,a],[-.273,b,a],[-.273,d,c],[-.694,d,c]],'#fffcea')
    }
    sign('墨',-.481,1.003,.157,.259,.279,'#241d16','',PI,'kai')
   }
  })
  for(let v of [-2.658,3.867]){
   const x=7.45*side
   beam([x,.203,v],[x+.089,2.172,v-.08],.083,'#60482e','wood',7,.041)
   for(let k=0;k<6;k++){
    const t=k*2.4+x,y=1.28+k*.223,l=.931-k*.124
    const u=x+Math.sin(t)*l,w=v+Math.cos(t)*l
    beam([x,y-.41,v],[u,y,w],.036,'#62472c','wood',6,.013)
    ell(u,y,w,l*.526+.173,.18+r()*.076,l*.567+.17,k%2?'#547747':'#3d693d','hedge')
   }
   block(x,v,.18,.17,2.24)
  }
  for(let k=-1;k<2;k++){
   at(side*11.48,-.23+k*3.1,-side*PI/2,()=>{
    for(let j of [-1,1])for(let n=-3;n<=3;n++){
     let u=n*.314,d=1.049-Math.abs(u)
     beam([u-d,2.09-j*d,-.031],[u+d,2.09+j*d,-.031],.024,trim,'wood',4)
    }
   })
  }
 }
}
