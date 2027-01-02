import {studyDesk,modernFront,boardLabels} from './classFurniture.js'
import {W,at,box,glassPanel,cyl,beam,ell,face,sign,block,shadow,loc,item,dial} from './world.js'
import {PI,TAU,rng,mix} from './data.js'
import {deskRows} from './decks.js'
import {barrier} from './storey.js'
import {arrangeBooks} from './bookList.js'
const ivory='#faf8ef',iron='#555e64',slate='#375952',oak='#b88651',rust='#bc3433'
const pages=['#cee0e1','#eae5cf','#b6cce2','#dfd2c4','#eee7dc','#dddba8','#b86a52','#5a8a8b','#f4c978','#6b97b3']
// 成套桌椅以共享网格引用，室内物件跟随其楼层。独立 GLB 也复用同一份几何。
export function repeat(key,x,y,z,fn){
 const title='@'+key
 const p=loc(x,y,z),proto=W.repeats[title]??={o:p,copies:[]}
 proto.copies.push({part:W.part,p})
 if(proto.copies.length===1){
   W.asset=title
   at(x,z,0,fn,y)
   W.asset=null
 }
}
function fan(x,y,z,steel){
 cyl(x,y-.216,z,.025,.429,steel,'metal',.025,7)
 cyl(x,y-.459,z,.15,.126,'#b7b8a9','metal',.155,12)
 cyl(x,y-.532,z,.125,.041,'#999d93','metal',.086)
 for(let j=0;j<3;j++)at(x,z,j*TAU/3+.57,()=>{
  box(.412,y-.496,0,.647,.032,.146,steel,'blade')
  box(.167,y-.472,0,.197,.045,.06,iron,'blade')
 })
}
export function lampRow(x,y,z,w=1.29){
 const metal='#afb2aa'
 for(let k of [-1,1])box(x+k*w*.369,y-.108,z,.013,.22,.013,metal)
 box(x,y-.245,z,w,.087,.176,'#dbdbd0')
 box(x,y-.304,z,w-.04,.041,.148,'#fffef9','tube')
}
export function desk(x,z,modern,seed,k,withBooks){
 let rng=seed
 if(modern)studyDesk(x,z)
 else{
 let blue='#345ca5'
 let c=['#dcb876','#d3a964','#e0bb70','#eac790'][k%4],lx=x+.365
 let leg='#717774'
 box(x,.751,z,.485,.058,.652,blue)
 box(x,.784,z,.463,.014,.607,c,'wood')
 box(x-.148,.796,z-.167,.037,.008,.205,blue)
 box(x,.641,z,.401,.151,.582,'#b9a788')
 box(x+.207,.649,z,.018,.108,.539,'#595348')
 box(x+.204,.619,z,.073,.036,.361,'#eaefea')
 for(let s of [-1,1]){
  box(x,.345,z+s*.27,.043,.69,.033,leg)
  box(x,.043,z+s*.27,.435,.039,.053,leg)
  box(lx+.017,.224,z+s*.218,.039,.415,.046,leg)
  box(lx+.015,.022,z+s*.218,.351,.041,.049,leg)
  box(lx+.173,.568,z+s*.19,.03,.432,.034,leg)
 }
 box(x,.31,z,.045,.035,.532,leg)
 box(lx,.442,z,.334,.06,.46,'#b7a372')
  box(lx+.153,.754,z,.037,.164,.428,'#bf985e','wood')
  box(lx+.184,.721,z,.033,.043,.406,leg,'metal')
 }
 if(withBooks>0){
  const layout=W.repeats[W.asset].books??=[]
  arrangeBooks((id,u,y,v,a,up)=>layout.push({id,at:loc(u,y,v),a:W.a+a,up}),x,z,modern,rng,withBooks)
 }else if(withBooks===0&&rng()>.52)box(x+.089,.801,z-.145,.118,.012,.017,'#493e38','flat',rng()*.45)
}
function boardAndLight(b,r,variant,seed){
 let L=-r.w/2,R=r.w/2,d=b.front-b.N,co=b.modern?'#f2ead9':'#edeee8',H=b.H
 // 讲台、推拉板、粉笔槽、挂钟和电子屏。
 if(b.modern){
  modernFront(L,variant===2)
 }else{
 box(L+.69,.075,0,1.29,.15,5.71,'#a49079','wood')
 box(L+.72,.16,0,1.292,.035,5.7,'#d7c5aa','wood')
 box(L+1.276,.518,.12,.57,.733,1.39,'#926448','wood')
 box(L+1.276,.915,.12,.7,.072,1.57,'#85583e','wood')
 box(L+1.05,.993,.12,.073,.151,1.57,'#a67448','wood')
 box(L+1.576,.59,.12,.022,.485,1.19,'#b08056','wood')
 box(L+.183,1.734,0,.143,1.75,5.71,'#80714a','wood')
 // 《教室一、二》可见中央屏和两侧推拉绿板，具体班号不明。
 // 仅在原本显示校名的那组教室示意开屏，整面板书仍在原来的 .308 米平面上。
 if(b.id==='ying'&&r.kind==='C'&&variant===2){
  const panel=2.13
  box(L+.261,1.74,0,.028,1.596,5.545,'#38675c','board')
  box(L+.277,1.78,0,.019,1.349,panel+.106,'#262b2d','metal')
  box(L+.289,1.79,0,.011,1.198,panel,'#26353b')
  box(L+.29,1.149,0,.012,.061,panel+.08,'#999c96','metal')
  box(L+.298,1.15,-.83,.007,.016,.02,'#a1cf81','light')
  for(const k of [-1,1]){
   box(L+.28,1.74,k*1.961,.044,1.568,1.606,'#315e51','board')
   box(L+.288,1.74,k*1.147,.03,1.601,.044,'#ab966d','metal')
   box(L+.287,1.74+k*.8,0,.028,.036,5.615,'#c4ab7d','metal')
  }
 }else for(let i=0;i<4;i++){
   box(L+.264,1.74,(i-1.5)*1.391,.05,1.596,1.369,i%2?'#26504a':'#285249','board')
   if(i<3)box(L+.30,1.74,(i-1)*1.391,.035,1.61,.025,'#bfad82','metal')
 }
 }
 if(!b.modern){
 box(L+.301,.883,0,.158,.052,5.75,'#ababa1','metal')
 box(L+.337,.938,-.91,.082,.06,.22,'#d3cdb3')
 for(let i=0;i<5;i++)box(L+.324,.923,-.5+i*.14,.021,.017,.1,i%2?'#e7b273':'#e6eee1')
 let ax=L+.196
 for(let [x,rr,cc] of [[ax,.238,'#777c74'],[ax+.031,.211,'#faf9f2']])item('cyl24_1','flat',cc,loc(x,2.963,0),[rr,.05,rr],0,[1,0,0])
 for(let j=0;j<12;j++)box(ax+.065,2.963+Math.sin(j*PI/6)*.172,.172*Math.cos(j*PI/6),.017,.02,.021,'#535351')
 dial(ax+.079,2.963,0,.19,PI/2)
 for(let k of [-1,1]){
  box(L+.173,3.05,k*3.04,.15,.21,.32,'#454640')
  box(L+.198,3.211,k*1.95,.047,.36,1.63,rust)
  for(let j=0;j<4;j++){
    let z=k*(.533+j*.428)
    lozenge(L+.202,2.773,z)
  }
 }
 }else item('cyl24_1','flat','#5c2922',loc(L+.211,3.018,0),[.216,.077,.216],0,[1,0,0])
 box(R-.153,1.822,0,.09,1.675,5.55,'#918364','wood')
 box(R-.215,1.822,0,.04,1.57,5.41,variant===1?'#365e55':'#d3b997')
 for(let a=0;a<8;a++){
   let z=(a-3.5)*.626
   box(R-.25,1.87,z,.016,.81,.531,pages[(a*3+variant)%pages.length])
   for(let j=0;j<6;j++)box(R-.26,2.038-j*.074,z,.008,.014,j===5?.214:.354,'#727979')
 }
 if(!b.modern){
 box(L+.152,1.949,-3.38,.056,.96,.668,'#fffbef')
 box(L+.192,2.375,-3.38,.027,.12,.681,rust)
 for(let i=0;i<8;i++)box(L+.201,1.72+i*.067,-3.38,.02,.012,.52,'#a79580')
 }else for(let s of [-1,1]){
  const x=L+.873
  box(x,H-.635,s*1.665,.129,.087,2.31,ivory)
  box(x,H-.687,s*1.665,.1,.035,2.177,'#fffeeb','light')
  for(let t of [-1,1])box(x,H-.405,s*1.665+t*.871,.01,.443,.01,iron)
 }
 for(let j of [-1,1]){
  for(let k of [-1,1])fan(j*r.w*.23,H-.215,k*1.743,'#d9dad3')
  for(let k of [-1,0,1])lampRow(k*r.w*.294,H-.227,j*2.956)
 }
 lampRow(0,H-.241,0)
 for(let u of [-r.w*.265,r.w*.265])box(u,H-.272,0,.275,.172,d-.22,co)
 for(let o of [-1,1])box(0,H-.263,o*d*.455,r.w-.25,.043,.059,'#9a9a90')
}
function lozenge(x,y,z){
 item('box','flat','#b92e2e',loc(x,y,z),[.029,.257,.257],0,[0,Math.SQRT1_2,Math.SQRT1_2])
}
// 旧教室改作的办公室保留讲台。靠窗与靠走廊各放一组并桌，门线和中间过道贯通。
export function office(b,r,f,front){
 const x=r.x,y=b.y(f),z=r.cz,d=front-(r.round?b.F:b.N)
 const compact=d<6.4,span=compact?1.46:2.19
 // 圆窗一侧进深只有约 3.5 米，工位沿窗单排布置，门前留通道。
 const desks=r.round?[-1.84,1.84]:r.w>8.65?[-1.07,1.21]:[.18]
 at(x,z,0,()=>{
  if(!compact)boardAndLight({...b,front},r,0,rng(781))
  else{
   const L=-r.w/2
   box(L+.65,.08,0,1.2,.16,2.62,'#a49079','wood')
   box(L+.94,.526,0,.63,.742,1.16,'#906640','wood')
   box(L+.94,.932,0,.718,.072,1.28,'#b78958','wood')
   box(L+.148,1.756,0,.105,1.419,2.867,'#876543','wood')
   box(L+.213,1.756,0,.055,1.315,2.742,'#32574f','board')
   for(const k of [-1,1])lampRow(k*r.w*.264,b.H-.249,0)
  }
  for(const u of desks)for(const side of (r.round?[1]:[-1,1])){
   const v=side*(r.round?1.13:span*.836)
   at(u,v,side>0?PI:0,()=>{
    for(let j of [-1,1]){
     const a=j*.675
     box(a,.756,0,1.331,.069,.766,'#c49869','wood')
     box(a+j*.466,.372,0,.331,.712,.677,'#ae8357','wood')
     for(const h of [.25,.47,.655])box(a+j*.466,h,.349,.126,.025,.026,iron,'metal')
     box(a-j*.568,.36,0,.055,.703,.662,iron,'metal')
     box(a,.453,.532,.465,.079,.458,'#6f7977')
     box(a,.71,.74,.47,.472,.067,'#606d6e')
     cyl(a,.246,.533,.038,.436,iron,'metal')
     box(a,.038,.532,.438,.06,.348,iron,'metal')
     box(a,.959,-.19,.062,.333,.079,iron)
     box(a,1.127,-.21,.562,.35,.048,'#3f4949')
     box(a,1.129,-.18,.515,.299,.012,'#58696d')
     box(a,.807,.104,.423,.026,.168,iron)
     for(let k=0;k<4;k++)box(a+j*(.397+.05*k),.933,-.127,.047,.292,.247,pages[k])
    }
   })
   if(!b.modern)barrier(b,f,x+u,z+v-side*.198,2.684,1.193)
  }
 },y)
 // 首层 block 使用当前局部坐标，在退出办公室变换后登记全局工位。
 if(b.modern)for(const u of desks)for(const side of [-1,1])barrier(b,f,x+u,z+side*(span*.836-.198),2.684,1.193)
 barrier(b,f,r.l+(compact?.96:1.28),z,.67,compact?1.17:1.52)
}
export function classroom(b,r,f){
 let x=r.x,z=r.cz,y=b.y(f),modern=b.modern
 // 留出一间毕业影像中清桌后的教室。其余班级保留书堆、笔和黑板上的练习。
 let variant=(b.id==='guang'&&r.index===2&&f===2||b.id==='ying'&&f===5)?3:(r.index+f*2)%3
 const {n,columns,first,last,reserved,occupied}=deskRows(b,r)
 const angle=r.axis<0?PI:0
 repeat((modern?'新校区':b.id)+'-课桌-'+r.w.toFixed(3)+'-'+variant+'-'+r.axis+(reserved.length?'-'+r.unit:''),x,y,z,()=>at(0,0,angle,()=>{
   let seed=rng(248+variant*13+b.id.length)
   boardAndLight(b,r,variant,seed)
   for(let row=0;row<n;row++){
    let px=mix(first,last,row/(n-1))
    for(let k=0;k<8;k++){
      let v=seed(),how=v>(variant===1?.46:.76)?2:v>.27?1:0
      const clear=variant===3||modern&&variant===2||occupied(row,k)
      desk(px,columns[k],modern,seed,k+row,clear?-1:how)
    }
   }
 }))
 // 两侧门前及四列课桌之间留出连续通道。
 for(let i=0;i<4;i++){
  let z0=(columns[i*2]+columns[i*2+1])/2
  barrier(b,f,x+r.axis*((first+last)*.5+.166),z+r.axis*z0,last-first+.894,1.344)
 }
 barrier(b,f,x+r.axis*(1.264-r.w/2),z+.12*r.axis,.74,1.6)
 if(modern)barrier(b,f,x+r.axis*(.462-r.w/2),z+r.axis*3.634,.56,.66)
 at(x,z,angle,()=>{
 const L=-r.w/2,R=r.w/2,z=0
 const firstPrint=W.signs.length
 if(modern){
  boardLabels(L,y,variant===2)
 }else{
 for(let k of [-1,1]){
  sign(k<0?'守正出新':'怀朴寻道',L+.227,y+3.212,z+1.95*k,1.44,.285,'#f7e2ae','',PI/2,'kai')
 }
 for(let j=0;j<8;j++){
  sign('静能生慧勤能补拙'[j],L+.223,y+2.777,z+(3.5-j)*.428+.319*Math.sign(3.5-j),.213,.21,'#f6dfa5','',PI/2,'kai')
 }
 if(variant===2){
   const screen=b.id==='ying'
   sign('大 余 中 学',L+.307,y+(screen?1.93:1.884),z,screen?1.612:2.337,screen?.282:.379,'#e8eee0','',PI/2)
   sign('怀 朴 寻 道     守 正 出 新',L+.307,y+(screen?1.528:1.387),z,screen?1.834:2.713,screen?.136:.204,'#e3dfa8','',PI/2,'kai')
 }else if(variant!==3){
   const lines=variant===0?[
    ['语 文','背诵课文','整理笔记','预习新课'],['数 学','函数与导数','完成练习','订正错题'],['英 语','单词听写','阅读训练','周练一份'],['物 理','复习电场','整理实验','习题三、四']
   ]:[
    ['论 语','学而时习之','不亦说乎','温故而知新'],['有朋自远方来','不亦乐乎','知之为知之','是知也'],['数 学','三角函数','正弦定理','余弦定理'],['今日值日','擦黑板','关灯关扇','关好门窗']
   ]
   for(let j=0;j<4;j++){
    for(let i=0;i<4;i++){
     let t=lines[j][i],u=z+(1.5-j)*1.391+.46
     sign(t,L+.305,y+2.233-i*.305,u-t.length*.082,Math.min(1.233,t.length*.184),.204,i===0?'#e8deab':'#e0e5d7','',PI/2,'kai')
    }
   }
 }
 if(b.H>=3.76)sign('五星红旗',L+.224,y+3.408,0,.637,.425,'','',PI/2,'flag')
 }
 // 逐间登记，避开共享桌椅原型和电子屏。原有板书在编辑时按原来的图集和位置取出。
 if(W.render)for(const side of modern?[1,-1]:[0]){
  const cz=side*2.175,width=modern?1.556:5.545,height=modern?1.659:1.591
  const yc=y+(modern?1.88:1.74),a=W.a+PI/2,p=loc(L+(modern?.277:.308),yc,cz)
  const prints=[]
  for(let i=firstPrint;i<W.signs.length;i++){
   const s=W.signs[i],dx=s.p[0]-p[0],dz=s.p[2]-p[2],dy=p[1]-s.p[1]
   const x=dx*Math.cos(a)-dz*Math.sin(a)
   if(Math.abs(x)<width*.5&&Math.abs(dy)<height*.5&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<.02)
    prints.push({s,x:(width*.5+x-s.w*.5)/width,y:(height*.5+dy-s.h*.5)/height})
  }
  W.writing.push({key:[W.data.id,b.id,r.unit,side>0?'left':side<0?'right':'front'].join('/'),
    name:b.name+' · '+r.unit+' '+r.label,side,p,a,width,height,prints,depth:r.w-.52,span:(b.front-b.N)*.5-.08})
 }
 sign('学习园地',R-.248,y+2.463,z,1.65,.241,'#fbf5dd','',-PI/2,'sans')
 if(!modern)sign('高考倒计时',L+.198,y+2.374,z-3.38,.62,.102,'#f7ecd5','',PI/2,'sans')
 })
 // 开向外廊的两扇门，向内敞开后贴墙。
 for(let k of [-1,1]){
   let xx=x+k*(r.w/2-.31),zz=b.front-.74
   const walnut=b.id==='guang'&&!f
   let color=modern?'#454f52':walnut?'#523a32':'#386e61'
   const lo=modern?1.409:1.36,hi=modern?2.217:1.982,span=modern?1.043:.953
   const edge=(1.225-span)/2,mat=modern?'metal':'wood'
   box(xx,y+lo/2,zz,.074,lo,1.225,color,mat)
   box(xx,y+(hi+2.342)/2,zz,.074,2.342-hi,1.225,color,mat)
   for(const s of [-1,1])box(xx,y+(lo+hi)/2,zz+s*(span+edge)/2,.074,hi-lo,edge,color,mat)
   glassPanel(xx,y+(lo+hi)/2,zz,span,hi-lo,{side:true})
   box(xx-k*.04,y+.666,zz,.042,.964,1.048,modern?'#4b5658':walnut?'#684737':'#43786b','wood')
   if(modern){
    for(let i=-2;i<=2;i++){
     const p=zz+i*.16
     for(let v of [-1,1])beam([xx-k*.067,y+1.429,p-v*.147],[xx-k*.067,y+2.192,p+v*.147],.011,color,'metal',5)
    }
   }else{
    for(let j=-1;j<=1;j++)box(xx,y+1.671,zz+j*.253,.074,hi-lo,.059,color,mat)
    let pt=a=>[xx-k*.056,y+2.037+.221*Math.sin(a),zz+.471*Math.cos(a)]
    for(let j=0;j<14;j++){
     let a=PI*j/14,d=a+PI/14
     face([[xx-k*.056,y+2.037,zz],pt(a),pt(d)],'#263f3b')
     beam(pt(a),pt(d),.016,'#73a184','flat',5)
     if(j%3===1)beam([xx-k*.065,y+2.037,zz],pt(a),.022,'#5e976e','flat',6)
    }
    box(xx-k*.063,y+2.022,zz,.027,.048,.973,'#73a685')
    for(let j of [-1,1]){
     box(xx-k*.065,y+.683,zz+j*.244, .02,.821,.428,walnut?'#5d4035':'#38665c','wood')
     box(xx-k*.076,y+1.083,zz+j*.244, .019,.041,.422,walnut?'#795446':'#5f8775')
    }
    for(let j of [.289,1.069,2.023])box(xx,y+j,zz+.559,.145,.152,.065,'#7a7164','metal')
   }
   box(xx-k*.041,y+1.322,zz,.042,.067,1.178,color)
   cyl(xx-k*.089,y+.991,zz-.452,.039,.14,'#b9b7a2','metal')
   barrier(b,f,xx,zz,.152,1.23)
 }
}
// 保留靠窗和书架两端的通道。模型、椅背和书架的阻挡用相同中心线。
export const readingLayout={row:2.132,shelf:3.97,shelfLength:5.18,shelfWidth:.828,desk:2.79}
export function stacks(b,r,f){
 const {row,shelfLength,shelfWidth,shelf,desk}=readingLayout
 // 窗柱固定在开间分界。每张桌子收短 17 厘米，柱边与书架两侧都留出可通行的净宽。
 const mid=desk/2+.157
 // 阅览室六跨共用一套实例。将桌、架和碰撞一起向室内退，给东梯间的墙体留出厚度。
 const x=Math.min(r.x,r.r-.21-shelfWidth/2-shelf),z=r.cz,y=b.y(f)
 // 阅览室全景可见窗边高架、中央低柜及吊装线槽，六跨之间留通道。
 const low=r.index===2||r.index===3
 const levels=low?2:6,top=.14+.42*levels
 repeat(b.id+'-'+levels+'层-阅览桌',x,y,z,()=>{
   const random=rng(485)
   for(let j of [-1,1]){
    const d=j*row
    for(let s of [-1,1]){
     box(s*mid,.761,d,desk,.076,1.52,'#f1e4c5','wood')
     for(let k of [-1,1])box(s*mid+k*1.24,.36,d,.12,.731,1.357,'#dbd8cb')
     for(let k of [-1,1])for(let i of [-.793,.0,.793]){
      let u=s*mid+i
      box(u,.468,d+k*1.002,.508,.099,.535,'#578ca9')
      box(u,.691,d+k*1.253,.508,.485,.074,'#6996ab')
      for(let a of [-1,1])box(u+.202*a,.253,d+k*.99,.04,.5,.431,iron)
     }
    }
    lampRow(0,b.H-.226,d)
    for(let i=0;i<5;i++)box(-2.3+i*1.145,.83,d+random()*.43,.329,.077,.26,pages[i])
   }
   const u=shelf
   box(u,top/2,0,.29,top,shelfLength-.132,'#d3b586','wood')
   box(u,top+.027,0,.825,.054,shelfLength,'#e3cca3','wood')
   for(let k=0;k<levels;k++){
    box(u,.14+.42*k,0,.8,.073,shelfLength,'#e4c99a','wood')
    for(let s of [-1,1])for(let i=0;i<56;i++){
      if((i+3*k)%19===0||low&&i%14>9)continue
      const v=(i-27.5)*shelfLength/56,h=.233+random()*.095
      box(u+s*.266,.178+k*.42+h/2,v,.202,h,.087,pages[Math.floor(random()*pages.length)])
      if(i%3===1)box(u+s*.371,.249+k*.42,v,.012,.038,.076,'#f2efe2')
    }
    for(let z of [-2.54,-1.27,0,1.27,2.54])box(u,.339+.42*k,z,.811,.429,.066,'#c18e61','wood')
   }
   if(low){
    cyl(u,top+.189,0,.132,.264,'#676457','stone',.094,10)
    for(let i=0;i<7;i++){
     const a=i*TAU/7
     beam([u,top+.282,0],[u+.19*Math.cos(a),top+.58,.19*Math.sin(a)],.011,'#576b39','flat',5)
     ell(u+.19*Math.cos(a),top+.57,.19*Math.sin(a),.126,.048,.069,'#617e47','hedge','ball',a)
    }
   }
 })
 const lightY=y+b.H-.49
 for(const s of [-1,1]){
  box(r.x,lightY,s*.14+z,r.w,.111,.041,'#42494a','metal')
  for(const k of [-1,1]){
   cyl(r.x+k*r.w*.34,lightY+.152,s*.14+z,.012,.315,'#606467','metal',.012,6)
   cyl(r.x+k*r.w*.27,lightY-.035,s*1.04+z,.086,.138,'#f4f0e9','metal')
   cyl(r.x+k*r.w*.27,lightY-.109,s*1.04+z,.071,.014,'#fffef3','tube')
  }
  box(r.x,lightY+.02,z+s*1.04,r.w,.047,.054,'#d6d2c7','metal')
 }
 box(r.x,lightY+.017,z,r.w,.04,.271,'#6f7471','metal')
 for(let j of [-1,1])barrier(b,f,x,z+j*row,2*mid+desk+.012,2.598)
 barrier(b,f,x+shelf,z,shelfWidth,shelfLength)
}
