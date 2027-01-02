// 校园立面以站在楼前时的视线为准，定位编号始终沿用西到东的顺序。
const ctx={
 A:['主路尽头','西侧围墙','wall','丽泽楼','三圆窗穿堂','B','楼后是篮球场，隔路对着第二实验楼','两排连拱 · 楼名竖排'],
 B:['光华楼','往篮球场','A','萤竹楼','往食堂路口','C','穿堂后有老樟树，隔路对着图书馆','中间高一层 · 三圆窗和三拱门'],
 C:['丽泽楼','三圆窗穿堂','B','梅国楼','走廊相接','D','身后是综合楼一带，东侧通梅国楼','顶层格栅 · 一层阅览室'],
 D:['萤竹楼','走廊相接','C','金球雕塑','再往东大门','globe','从东大门进来，主路右手边第一栋','五层长外廊 · 细栏杆'],
 E:['校园西墙','车棚方向','wall','图书馆','有双拱屋顶','F','站在车棚一侧，楼后隔路是光华楼','双塔圆窗 · 中间门厅'],
 F:['第二实验楼','两列圆窗','E','综合楼','再往东门','G','左手是水池，右手是红亭，穿过门洞正对丽泽楼','双层圆弧 · 四根银柱'],
 G:['图书馆','往第二实验楼','F','第一实验楼','去东大门','H','面前是综合楼广场，楼后隔路是萤竹楼','长窗与白框 · 屋顶斜撑'],
 H:['综合楼','广场方向','G','东大门','升旗台方向','gate','左低右高，右边的升旗台正对主路另一侧的金球','两段高低 · 门廊旁楼梯'],
 J:['学生宿舍','往篮球场','dorm','河岸树丛','卫生间方向','tree','面朝食堂长立面，章水在楼后','回廊与大方框 · 楼后临河'],
 K:['篮球场','光华楼后','basket','东段短楼','再到食堂','dorm','与东段短楼平齐，北面是沿河排','位置暂按宿舍排次'],
 L:['篮球场','光华楼后','basket','食堂','生活区路口','J','长楼以南，中央有一排浅色遮阳板','浅色遮阳板 · 灰白檐边'],
 M:['篮球场','光华楼后','basket','食堂方向','靠樟树','tree','靠章水的一排，南面是中排宿舍','卫星图推定 · 楼层待核'],
 N:['中排宿舍','篮球场方向','dorm','食堂','靠章水','J','生活区东侧短楼，靠近食堂','位置暂按宿舍排次'],
 P:['南大门','红瓦拱门','south','东大门','红色门柱','gate','各位置分散，按地标找附近的用房','分散地标'],
 XA:['田径场','西看台方向','track','校前广场','办公楼方向','office','萤竹楼中靠近校门的一排，北楼在后面','南楼 · 红砖白廊'],
 XB:['田径场','西看台方向','track','办公楼','校园中轴','office','同组靠北一排，面朝楼时身后是南楼','北楼 · 红砖白廊'],
 XC:['校前广场','办公楼方向','office','东侧围墙','校园东边','wall','从钟楼往北，丽泽楼中靠校门的一排','南楼 · 红砖白廊'],
 XD:['办公楼','校园中轴','office','东侧围墙','校园东边','wall','丽泽楼靠北一排，再往北是梅国楼','北楼 · 红砖白廊'],
 XE:['道源书院','往山坡','academy','东侧围墙','校园东边','wall','靠丽泽楼的一排，北楼在后面','南楼 · 红砖白廊'],
 XF:['道源书院','往山坡','academy','东侧围墙','校园东边','wall','同组靠北一排，面朝楼时身后是南楼','北楼 · 红砖白廊'],
 XG:['田径场','西看台方向','track','校前广场','校训石方向','rock','进正大门后左侧，身后靠庾岭大道','红砖立面 · 灰色屋面'],
 XH:['钟楼','校前广场','clock','东侧围墙','校园东边','wall','进正大门后右侧，旁边是钟楼','红砖立面 · 灰色屋面'],
 XJ:['萤竹楼','往田径场','new','丽泽楼','靠东侧','new','校前广场中轴是芷宾楼，身后是校训石','中轴大楼 · 两侧连廊'],
 XK:['西侧院廊','球场方向','academy','东侧院廊','梅国楼方向','academy','从山脚拾级而上，正厅居中','灰瓦白墙 · 围合院落'],
 XL:['篮球场方向','校园西边','basket','生活区','宿舍方向','new','以圆弧门面和生活区道路作为参照','圆弧门面 · 砖红横带'],
 XZ:['西看台','田径场边','track','钟楼','校门一侧','clock','各位置分散，按地标找附近的用房','分散地标']
}
export function orientation(b){
 const flip=false,site=b.site==='old'
 const [left,detailL,iconL,right,detailR,iconR,clue,feature]=ctx[b.code]||['山坡一侧','生活区西路','tree','生活区东路','往校门','wall',b.where,'生活区 · 按排次定位']
 const stance=b.group===0?'站在主干道，面向楼':b.group===1?'站在楼南侧，面向北':b.code==='P'||b.code==='XZ'?'按地标找位置':b.code==='XK'?'站在院内，面向正厅':b.group===5?'从教学区一侧看':'从楼前看'
 return {left,detailL,iconL,right,detailR,iconR,clue,feature,stance,flip,ls:flip?'东':'西',rs:flip?'西':'东',site}
}
function brush(prefix){
 const out=[],add=s=>out.push(s)
 const R=(x,y,w,h,c,r=0,style='')=>{if(w>0&&h>0)add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+style+'/>')}
 const P=(d,c,s='none',sw=0,style='')=>add('<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'" '+style+'/>')
 const O=(x,y,r,c,s='none',sw=0)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>')
 const E=(x,y,w,h,c)=>add('<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>')
 const L=(x,y,X,Y,c,w=2)=>P('M'+x+' '+y+'L'+X+' '+Y,'none',c,w)
 const T=(x,y,s,sz,c='#144d43',weight=700,attrs='')=>add('<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+sz+'" font-weight="'+weight+'" fill="'+c+'" '+attrs+'>'+s+'</text>')
 const start=(x=0,y=0,k=1,attrs='')=>add('<g transform="translate('+x+' '+y+') scale('+k+')" '+attrs+'>')
 const end=()=>add('</g>')
 const g=k=>'url(#'+prefix+k+')'
 const grad=(k,a,b,last)=>add('<linearGradient id="'+prefix+k+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="'+(last?.66:1)+'" stop-color="'+b+'"/>'+(last?'<stop offset="1" stop-color="'+last+'"/>':'')+'</linearGradient>')
 const def=()=>{
  add('<defs>');grad('sky','#dcece9','#f6f4e9','#f8efd9');grad('face','#fffdf2','#eadfc9');grad('win','#344e57','#58838a','#799d99');grad('shade','#9daba3','#dfdbcb');grad('con','#d2d8cf','#f8f2df');grad('glass','#45616b','#789caa');grad('gold','#fff1aa','#dea245','#ac6927')
  add('<pattern width="10" height="10" id="'+prefix+'tile" patternUnits="userSpaceOnUse"><path d="M0 10V0H10" stroke="#bfc6bb" fill="none" opacity=".47"/></pattern>')
  add('</defs>')
 }
 function tree(x,y,h,k=1){
  start(x,y,h/180)
  E(0,1,55,6,'#9eaa8f')
  P('M-11 0L-6 -82L-49 -128L-7 -97L-1 -166L6 -111L40 -142L7 -83L10 0Z','#6b674f')
  for(let [u,v,r,col]of [[-5,-139,60,'#678569'],[-36,-112,36,'#54755f'],[33,-124,45,'#5d7c59'],[13,-144,45,'#729764'],[-21,-152,42,'#8da764'],[-43,-132,26,'#9eae69'],[47,-128,23,'#8d9e58'],[14,-165,29,'#a6b774'],[-7,-110,20,'#658558']])O(u*k,v,r*k,col)
  for(let j=0;j<17;j++)E(Math.sin(5*j)*42,-124-12*(j%5),3+j%4,2+j%2,'#cfce8366')
  L(-2,-62,-33,-109,'#6b674f',4);L(1,-60,29,-106,'#6b674f',4)
  end()
 }
 function pane(x,y,w,h,n=3){
  R(x-2,y-2,w+4,h+4,'#eeeade')
  R(x,y,w,h,g('win'))
  P('M'+x+' '+y+'h'+w+'l-'+w*.4+' '+h+'h-'+w*.6+'Z','#b1d3d017')
  for(let i=1;i<n;i++)R(x+w/n*i-1,y,2,h,'#bbc9bd')
  R(x,y+h*.27,w,2.2,'#c2cebe');R(x,y,w,2.7,'#233d46')
 }
 function cap(x,y,w,brick=false){
  R(x-5,y,w+10,11,brick?'#a45744':'#f4f1dd');R(x-8,y-5,w+16,6,brick?'#594b43':'#607171')
  R(x-1,y+11,w+2,5,'#54615855')
 }
 function tileRoof(x,y,w,h=33){
  P('M'+(x-9)+' '+y+'l'+(w*.12)+' -'+h+'h'+(w*.76+18)+'l'+(w*.12)+' '+h+'Z','#4a5659')
  for(let i=0;i<4;i++)R(x-8+i*10,y-1-i*h/4,w+16-20*i,2,'#728087')
  R(x-11,y,w+22,6,'#424f50')
 }
 function arch(x,y,w,h,c){
  const r=Math.min(.45*w,.6*h)
  P('M'+x+' '+(y+h)+'V'+(y+r)+' Q'+x+' '+y+' '+(x+w/2)+' '+y+' T'+(x+w)+' '+(y+r)+'V'+(y+h)+'Z',c)
 }
 function little(x,code,t=1){
  const h=code==='C'?6:code==='E'||code==='F'||code==='H'||code==='dorm'?4:5,w=188
  start(x,0,t)
  R(-94,-h*30,w,h*30,code==='new'?'#b45b46':'#e2e3d7')
  for(let f=0;f<h;f++){
   let z=-(f+1)*30
   for(let i=0;i<6;i++){let u=-89+30*i;pane(u,z+4,25,17,2)}
   R(-95,z+20,190,7,'#f8f2e6')
   R(-95,z+28,190,3,'#667b79')
  }
  for(let k of [-1,1])R(k*64-4,-h*30,8,h*30,'#f8f4e5')
  cap(-94,-h*30,w)
  if(code==='B'){R(-94,-152,33,30,g('sky'));R(61,-152,34,30,g('sky'));R(-39,-48,78,48,'#f7f1df');for(let i of [-1,0,1]){O(i*21,-34,6,'#436165');arch(i*21-8,-22,16,22,'#314c50')}}
  if(code==='F'){P('M-55 -120Q0 -189 55 -120M-43 -119Q0 -170 43 -119 M0 -120V-152','none','#e7e4d7',8);for(let k of [-48,-25,25,48])R(k-3,-73,6,73,'#808e86')}
  if(code==='E')for(let k of [-62,62]){R(k-15,-132,30,132,'#f6f4e8');for(let i=0;i<3;i++)O(k,-106+i*31,7,'#49706b')}
  if(code==='G'||code==='office')R(-50,-166,100,19,'#bfcfd0')
  if(code==='new'||code==='office')tileRoof(-94,-h*30,188,23)
  if(code==='C')for(let j=0;j<25;j++)R(j*7-85,-190,3,26,'#f3f0e8')
  if(code==='dorm')R(-99,-126,198,11,'#954e44')
  if(code==='H'){R(-98,-128,114,36,g('sky'));R(-96,-94,116,7,'#eeeadd')}
  if(code==='J')R(-66,-132,132,132,'none',0,'stroke="#fcf3d8" stroke-width="13"')
  end()
 }
 function icon(x,y,what,k=1){
  start(x,y,k)
  if(what==='globe'){
   E(0,0,85,14,'#788f81');E(0,-6,80,12,'#72a6af')
   P('M-32 -8Q12 -52 17 -101Q10 -58 48 -34Q-3 -42 -1 -8Z','#839597')
   P('M26 -6Q-48 -62 -60 -123Q-39 -72 63 -65Q8 -49 26 -6Z','#f4f1d9','#85988e',2)
   O(0,-124,24,g('gold'),'#b8853f',2);O(-7,-132,5,'#ffecad')
  }else if(what==='gate'){
   R(-82,-117,35,117,'#b54a3b');R(-69,-145,8,32,'#969c95');O(-65,-152,8,'#faf5dc')
   R(-82,-119,35,5,'#7d4231');R(-93,-29,80,29,'#804337');R(30,-68,64,68,'#ab5141')
   R(33,-60,58,40,'#d0ddd8');pane(41,-52,42,23)
   R(22,-71,82,9,'#fcf3d9');R(-92,-9,80,9,'#6f4637');tree(24,-4,103,.91)
  }else if(what==='pavilion'||what==='academy'){
   let color=what==='academy'?'#40494b':'#a24832'
   for(let s of [-1,1]){R(s*48-4,-96,9,96,'#984932');R(s*27-4,-96,7,96,'#853e30')}
   R(-63,-10,126,12,'#b7b19c')
   P('M-87 -98Q-29 -90 0 -149Q25 -92 86 -99Q73 -83 0 -84Q-63 -80 -87 -98',color)
   O(0,-150,5,color);R(-59,-86,118,6,'#a26542')
  }else if(what==='basket'||what==='track'){
   R(-88,-18,176,18,what==='basket'?'#729f8c':'#a15444');L(-82,-12,84,-12,'#ece6d3',3)
   if(what==='basket'){
    R(-32,-102,8,88,'#276257');L(-30,-100,14,-124,'#266559',7)
    R(-8,-152,69,46,'#f4edd8',2,'stroke="#47796d" stroke-width="3"')
    R(13,-132,27,21,'none',0,'stroke="#b56141" stroke-width="3"');E(27,-107,20,4,'#c25739')
    P('M10 -106L19 -83H35L44 -106','none','#e8e0cb',3)
   }else{P('M-73 -19V-63L87 -51V-19Z','#829283');R(-84,-79,169,9,'#f9f5e9');L(-72,-78,-69,-21,'#576f71',5);L(42,-78,42,-21,'#576f71',5)}
  }else if(what==='wall'){
   R(-110,-53,220,53,'#c6cbbd');R(-110,-58,220,5,'#7d8a7e');tree(2,-3,140)
  }else if(what==='tree'){tree(-29,-1,176);tree(37,-2,122)}
  else if(what==='clock'){
   R(-40,-154,80,154,'#a65541');R(-46,-164,92,12,'#f5f1df');tileRoof(-39,-163,78,18)
   O(0,-116,28,'#faf2d6','#864338',3);L(0,-116,-1,-136,'#523f39',3);L(0,-116,13,-110,'#523f39',3);pane(-21,-78,42,78,3)
  }else if(what==='rock'){
   P('M-78 0L-84 -42L-36 -86L22 -97L78 -59L90 0Z','#b59375');T(0,-34,'校训石',23,'#744534')
  }else if(what==='south'){
   R(-96,-101,192,101,'#b4704b');arch(-28,-64,56,65,'#625b4f');R(-72,-139,144,53,'#af643b');for(let i of [-1,1])R(i*54-13,-143,26,143,'#963e36')
  }else little(0,what,1)
  end()
 }
 return {R,O,P,E,L,T,start,end,add,def,g,tree,pane,cap,tileRoof,arch,icon,result:()=>out.join('')}
}

function painted(b,p,land,interactive){
 const {R,P,O,E,L,T,start,end,add,def,g,tree,pane,cap,tileRoof,arch,icon}=p
 const id=b.code,N=b.levels.length,base=635,space=N>=7?66:N===6?77:N===5?90:N===4?96:N===3?105:121
 const top=base-space*N,marker=[],steps=[],context=b.group===1,red=b.site==='new',simple=id==='P'||id==='XZ'
 const bg=red?'#a85844':'#f2efe4',dark='#445960'
 const x=186,r=1254,w=r-x,finial=33
 def()
 R(0,0,1440,724,g('sky'))
 P('M0 172Q94 92 193 160Q275 53 417 139L543 189Q665 50 781 154Q944 25 1088 142Q1229 93 1324 148L1440 120V477H0Z','#cbddd2')
 P('M0 219Q44 154 162 204Q272 99 348 186L517 205L810 151L1177 217Q1273 132 1440 195V436H0Z','#bacec0')
 for(let k of [-1,1])for(let i=0;i<10;i++)O(720+k*(525+i*22),310-Math.sin(i*33+k)*22,45+i%4*5,i%2?'#97ad89':'#a3b78d')
 R(0,332,1440,282,'#d7dcc7');R(0,611,1440,113,'#dad7c5')
 R(0,621,1440,4,'#f2ecda')
 for(let j=0;j<10;j++)L(134*j,624,163*j-121,680,'#afb7a9',1.5)
 R(0,672,1440,52,'#7b8b84')
 R(0,664,1440,9,'#f6efdd')
 R(0,677,1440,4,'#68756d')
 for(let k=0;k<20;k++)R(14+k*79,699,40,3,'#f9f3de')
 E(720,638,622,18,'#52695e33')
 for(let s of [-1,1]){
  const z=s===-1?89:1351
  R(z-77,35,154,130,'#fffff2',12,'stroke="#879e89" stroke-width="1.5"')
  R(z-78,29,156,40,'#235b4c',8)
  R(z-78,59,156,11,'#235b4c')
  T(z,57,s===-1?'← 左手 · '+land.ls:'右手 · '+land.rs+' →',22,'#ffffff')
  T(z,109,s===-1?land.left:land.right,(s===-1?land.left:land.right).length>4?26:29,'#143f35',800)
  T(z,142,s===-1?land.detailL:land.detailR,21,'#516860',600)
  L(z,165,z,211,'#476754',3);O(z,213,6,'#fff','#326253',3)
  icon(z+s*18,401,s===-1?land.iconL:land.iconR,.73)
  R(z-91,401,182,7,'#849788')
  tree(z+s*13,610,181,.99)
  for(let j=-3;j<4;j++)O(z+j*28,604+8*Math.sin(j),22+(j%2)*7,(j%2?'#748958':'#65805e'))
  R(z-100,612,200,14,'#9da38a')
  R(z-100,608,200,5,'#f8efda')
 }
 const tag=(c,u,y,v,h,stretch=0)=>{marker.push({c,u,y,v,h,stretch})}
 function wall(u,z,W,H,tone=bg){R(u,z,W,H,tone);R(u,z,W,H,g('tile'));R(u,z,4,H,'#9d9f95')}
 function balcony(u,z,V,H,f,archway=false){
  let q=id==='A'?3:id==='B'?3:id==='D'?4:3
  if(id==='A'&&(u===x||u+V>r-.4))q=4
  let rail=id==='D'||(id==='A'&&f===4)||red
  let ground=f===1
  R(u,z,V,H,g('shade'))
  for(let j=0;j<q;j++){
   let dw=V/q,dx=u+dw*j
   if(ground&&(j===0||j===q-1)){
    R(dx+dw*.21,z+H*.21,dw*.58,H*.79,'#3d5a55')
    pane(dx+dw*.27,z+H*.26,dw*.46,H*.29,2)
    R(dx+dw*.3,z+H*.6,dw*.4,H*.31,'#44695c')
    O(dx+dw*.68,z+H*.64,2.5,'#e5b978')
   }else pane(dx+dw*.1,z+H*.17,dw*.8,H*.53,3)
  }
  if(archway||id==='A'&&f===1||id==='C'||id==='D'&&f===1||red&&f===1){
   let m=archway?q:id==='C'?2:q
   for(let j=0;j<m;j++){
    let dx=u+V*j/m
    R(dx,z,8,H,'#fffaf0');R(dx+8,z,3,H,'#666b6855')
    if(ground)R(dx,z+H*.72,8,H*.28,'#78857e')
    if(archway){
     let a=dx+8,d=V/m-8
     P('M'+a+' '+z+'h'+d+'v28Q'+(a+d/2)+' '+(z-10)+' '+a+' '+(z+28)+'Z','#fbf9ed')
     P('M'+a+' '+(z+28)+'q'+(d/2)+' -38 '+d+' 0','none','#7c8980',1.9)
    }
   }
  }else {R(u,z,9,H,'#fbf9ec');R(u+9,z,4,H,'#4c565c44')}
  if(!ground){
   const py=z+H*.605
   if(rail){
    for(let i=4;i<V;i+=7)R(u+i,py,1.6,H*.32,'#e7ebdf')
    for(let yy of [py-4,py+1,py+16])R(u,yy,V,2.8,'#f7f3ea')
    R(u,py-5,V,2.2,'#526563')
   }else{
    R(u,py+3,V,z+H-py-4,'#f3f0e4')
    R(u,py+5,V,z+H-py-5,g('tile'))
    R(u,py,V,4,'#fcfbf2')
    R(u,py-6,V,3.1,'#4f6365')
   }
  }
  R(u,z+H-8,V,10,f===1?'#858881':red?'#985443':'#d4d3c7')
  R(u,z,V,6,'#fbf9ec');R(u,z+6,V,4,'#30423d4a')
 }
 if(!simple){
  R(x-16,base+7,w+32,11,'#a1a696')
  R(x-10,base+3,w+20,7,'#ede8d6');R(x,base-3,w,8,'#b8b8ae')
 }
 for(let l of b.levels){
  let row=land.flip?[...l.cells].reverse():l.cells,sy=base-space*l.f
  let wt=c=>c.stair?id==='A'?.39:id==='C'?.42:.46:c.aux?.61:c.weight
  let sum=row.reduce((a,c)=>a+wt(c),0)
  let u=x
  for(let c of row){
   let v=w*wt(c)/sum,z=sy,h=space
   if(c.gap){u+=v;continue}
   if(simple){
    icon(u+v/2,base-66,(id==='P'?['gate','south','basket','J','wall','tree']:['gate','clock','track','basket','new','tree'])[c.n-1],.78)
    tag(c,u,z,v,h)
    T(u+v/2,base-228,c.label,25)
   }else if(c.stair){
    if(l.f===1)steps.push([u,v,c.stair])
    wall(u,z,v,h,red?'#a75541':'#f5f3e9')
    if(id==='B'||id==='C'&&l.f<5||red)pane(u+v*.19,z+h*.18,v*.62,.52*h,2)
    if(l.f===1){
     R(u+5,z+4,v-10,h-4,'#50615b')
     for(let j=0;j<7;j++)R(u+8,z+h-j*5-5,v-16,4,'#b6b6a6')
    }
   }else{
    wall(u,z,v,h)
    if(c.aux){
     R(u+6,z+7,v-12,3,'#6a8285')
     if(l.f===1)R(u+v*.27,z+h*.32,v*.46,h*.68,'#50706c')
    }else if(b.teaching){
     if(id==='B'&&l.f===1&&c.n===3){
      for(let i=0;i<3;i++)arch(u+v*(.04+i*.32),z+7,v*.28,h-6,i===1?'#6d8566':'#374b4b')
     }else if(id==='C'&&l.f===1){
      let bay=v/12
      for(let j=0;j<12;j++){
       let dx=u+bay*j
       if(j===5||j===6){pane(dx+7,z+15,bay-14,h-16,3);R(dx-6,z+8,bay+12,5,'#657579')}
       else{pane(dx+5,z+15,bay-10,h*.49,4);R(dx,z+h*.71,bay,h*.29,'#88948c')}
      }
      R(u,z,v,6,'#eceadc')
     }else balcony(u,z,v,h,l.f,(id==='A'||id==='B')&&(l.f===2||l.f===5&&c.n!==1&&c.n!==5))
    }else if(id==='K'||id==='L'||id==='M'||id==='N'||b.group===5){
     balcony(u,z,v,h,l.f)
     R(u+4,z+6,v-6,6,c.n===3||c.n===4?'#dbba6c':'#9b564b')
     if(l.f!==1&&l.f%2===0)R(u+v-21,z+24,17,15,'#f0eee1')
    }else if(id==='H'||id==='E'||id==='J'){
     balcony(u,z,v,h,l.f)
     if(id==='H')R(u,z+h-21,v,5,'#f7eee3')
    }else if(id==='XK'){
     for(let j=0;j<5;j++)pane(u+v*j/5+4,z+14,v/5-8,h*.7,3)
     for(let j=0;j<3;j++)R(u+v*j/3,z,12,h,'#803b28')
     tileRoof(u,z,v,24)
    }else{
     let split=id==='G'||id==='F'?2:3
     for(let i=0;i<split;i++)pane(u+6+v/split*i,z+h*.19,v/split-12,h*.53,5)
     R(u,z+h*.73,v,8,'#686c642e');R(u,z+h-6,v,6,'#83928c')
     if(red)R(u,z+9,v,6,'#e4ded0')
    }
    tag(c,u,z,v,h)
   }
   u+=v
  }
 }
 if(simple){
  T(720,222,'分散在校内的几个位置',36)
  T(720,270,'按地标选附近的房间',24,'#38564d')
 }else{
  for(let k of [x,r-7]){let y=top+(id==='B'||id==='H'&&k===x||id==='XK'?space:0);R(k,y,7,base-y,'#fcf8e9')}
  if(id==='B'){
   const edge=w/5.92
   cap(x,top+space,edge);cap(r-edge,top+space,edge);cap(x+edge,top,w-edge*2)
   for(let [u,v]of steps){
    R(u-4,top-25,v+8,4*space+27,'#f1efe6');cap(u-4,top-29,v+8,true)
    for(let f=1;f<5;f++)arch(u+11,base-space*(f+1)+21,v-22,41,g('win'))
   }
   let a=steps[0][0]+steps[0][1],d=steps[1][0]-a
   R(a-30,base-2*space-2,d+60,space+5,g('face'))
   R(a-30,base-2*space-2,d+60,space+5,g('tile'))
   for(let k of [-1,0,1]){
    O(720+k*69,base-2*space+32,20,'#415c5e','#c5c7b7',4)
    for(let o of [-8,0,8])L(720+k*69+o,base-2*space+14,720+k*69+o,base-2*space+50,'#a8bdb5',2)
   }
   R(a-38,base-2*space-8,d+76,10,'#72544c');R(642,base-2*space-40,156,32,'#faf7eb')
   T(720,base-2*space-15,'丽 泽 楼',26,'#523f37')
  }else if(id==='H'||id==='XK'){
   if(id==='H'){
    cap(x,top+space,w*.6)
    cap(x+w*.6,top,w*.4)
    const ax=x+w*.647
    for(let f=0;f<3;f++){
     let z=base-space*(f+1)
     P('M'+(ax-47)+' '+(z+space-6)+'l94 -'+(space-15)+'v11l-94 '+(space-15)+'Z','#eeeee4','#617b7d',2)
     L(ax-47,z+space-26,ax+47,z-13,'#5c747b',3)
     for(let i=0;i<10;i++)L(ax-46+i*10,z+space-25-i*8.7,ax-46+i*10,z+space-4-i*8.7,'#496772',1.4)
    }
    R(ax-118,base-space,236,11,'#e7e3d6')
    R(ax-121,base-space+11,242,5,'#67665f')
   }
  }else{
   cap(x,top,w,red||b.group===2&&id!=='J')
   if(red)tileRoof(x-4,top-5,w+8,34)
  }
  if(id==='L'||id==='K'){
   for(let j=0;j<4;j++){
    const y=top+j*space+2
    R(x+w*.28,y,w*.44,15,'#af9262')
    for(let i=0;i<6;i++)R(x+w*(.28+i*.073)+2,y,w*.073-5,13,id==='L'?'#eae6b9':'#e0e8e1')
   }
  }
  if(id==='A'){
   for(let [u,v,n]of steps){
    R(u-1,top-10,v+2,space*4+11,'#f5f3e8');R(u+2,top-10,v-4,space*4+11,g('tile'))
    R(u-4,top-15,v+8,7,'#5a6868')
    R(u+v-3,top+2,5,4*space,'#79898855')
    if(n===2)for(let j=0;j<3;j++)T(u+v/2,top+78+70*j,'光华楼'[j],39,'#633b33',800,'font-family="STKaiti,KaiTi,serif"')
   }
  }
  if(id==='C'){
   const off=x+86
   R(off,top-26,w-172,58,'#eeeeda')
   for(let i=0;i<53;i++)R(off+5+i*(w-180)/53,top-20,10.4,49,'#5a7074')
   R(off-7,top-32,w-158,8,'#ece8d8');R(off,top+30,w-172,6,'#536866')
   for(let [u,v]of steps){
    R(u-1,top-12,v+2,space*5+11,'#f7f5ea')
    for(let j=0;j<5;j++)pane(u+9,top+15+space*j,v-18,space-22,2)
   }
   R(671,base-space+6,98,6,'#455963')
  }
  if(id==='D'){
   for(let f=1;f<=N;f++){R(x-5,base-f*space,w+10,8,'#fcf8eb');R(x-2,base-f*space+9,w+4,3,'#9d907f')}
   for(let [u,v]of steps)for(let f=1;f<N;f++){
    R(u+2,base-f*space-40,v-4,38,'#f1efe3')
    L(u+6,base-f*space-22,u+v-6,base-f*space-22,'#afafa2',3)
   }
  }
  if(id==='E'){
   for(let x0 of [x+w*.21,x+w*.79]){
    wall(x0-50,top-22,100,space*4+22);cap(x0-50,top-24,100)
    for(let i=0;i<3;i++){
     let cy=top+35+space*i
     O(x0,cy,24,'#507579','#bec7ba',5)
     for(let e of [-8,0,8])L(x0+e,cy-20,x0+e,cy+20,'#abcbc1',3)
    }
   }
   wall(552,base-space-12,336,22)
   for(let j of [0,1,2,3])R(564+j*101,base-space+10,8,space-10,'#acc0bc')
  }
  if(id==='F'){
   R(411,top-11,618,17,'#edece1')
   for(let i=0;i<2;i++){
    let a=470+55*i
    P('M'+a+' '+(top-5)+'Q720 '+(top-233+65*i)+' '+(1440-a)+' '+(top-5),'none','#667c79',17)
    P('M'+a+' '+(top-5)+'Q720 '+(top-234+66*i)+' '+(1440-a)+' '+(top-5),'none','#fffcf1',13)
   }
   L(720,top-115,720,top-4,'#fffbeb',12)
   for(let u of [435,526,914,1005]){
    R(u-9,base-space*2.2,18,space*2.2,'#627c7a')
    R(u-5,base-space*2.2,5,space*2.2,'#bfd1cc')
    R(u-15,base-17,30,17,'#ebeada')
   }
   R(396,base-space*2.3,648,22,'#f4f1e7')
   R(411,base-space*2.3+22,618,6,'#879493')
   for(let k of [-1,0,1])arch(720+71*k-30,base-space+10,60,space-7,k===0?'#526e55':'#435858')
  }
  if(id==='G'||id==='XJ'){
   for(let u of [x+w*.235,x+w*.765]){
    wall(u-28,top-41,56,space*N+41)
    R(u-10,top,20,N*space,'#70919a')
    for(let j=0;j<3;j++)R(u-30,top-38+j*10,60,5,'#e5dfce')
   }
   R(466,top-39,508,36,'#ebe9db')
   for(let i=0;i<21;i++){
    let a=467+i*24
    P('M'+a+' '+(top-31)+'l12 24l12 -24','none','#a05242',5)
   }
   R(530,base-space-17,380,28,'#fffef6');R(555,base-space+11,330,space-11,'#334f50')
   for(let j=0;j<6;j++)R(570+55*j,base-space+11,4,space-11,'#e5e7df')
  }
  if(id==='XL'){
   R(504,base-3*space-7,432,3*space+9,'#c6795a',24)
   for(let k=0;k<3;k++){
    const z=base-(k+1)*space
    for(let j=0;j<9;j++){
     let dx=(j-4)*45,shift=Math.abs(j-4)**2*.6
     pane(720+dx-20,z+20+shift,40,55,2)
    }
    P('M490 '+(z+12)+'Q720 '+(z-16)+' 950 '+(z+12),'none','#f9f0db',14)
   }
   P('M490 '+(base-3*space+4)+'Q720 '+(base-3*space-26)+' 950 '+(base-3*space+4),'none','#4f5c60',9)
  }
  if(id==='J'){
   for(let i of [x+32,r-73])wall(i,top,41,N*space,'#f7f1d7')
   R(x+66,top+9,w-134,21,'#fbf8e3')
   R(x+79,top+space+2,w-158,15,'#e6dec7')
  }
  if(id==='G'||id==='F'||id==='E'||id==='H'){
   const title=({G:'综合楼',F:'图书馆',E:'第二实验楼',H:'第一实验楼'})[id],lx=id==='H'?x+w*.647:720,ly=id==='F'?base-space*2.3+19:base-space+4
   R(lx-90,ly-21,180,26,'#f7f5ef')
   T(lx,ly,title.split('').join(' '),20,'#59443d',800,'font-family="KaiTi,STKaiti,serif"')
  }
  if(steps.length)for(let [u,v,n]of steps){
   R(u-9,base+3,v+18,33,'#d7ded1',4,'stroke="#849787" stroke-width="1.5"')
   T(u+v/2,base+27,n===1?'西梯':'东梯',21,'#33534b')
  }
 }
 const accent=red?'#23517c':b.group===1?'#26576a':b.group===2?'#7a412c':'#134f43'
 for(let l of b.levels){
  if(simple)continue
  let y=base-(l.f-.5)*space
  R(129,y-18,50,37,'#fcf7e7',7,'stroke="#7f9289" stroke-width="1.6"')
  T(154,y+10,l.f+'F',26,'#204b42',800,'font-family="Arial"')
 }
 for(let {c,u,y,v,h} of marker){
  const main=(id==='B'&&c.n===3&&c.f===2)||c.aux
  const size=c.aux?22:red?32:main?27:id==='C'?31:35
  let cx=u+v/2,cy=y+h*(simple?.53:main?.78:c.f===1?.51:id==='C'&&c.f===6?.68:.635)
  const tw=Math.min(v-4,c.aux?76:size*(red?3.53:3.20)+16),th=c.aux?35:size+13
  if(c.aux){cy=y+h*.57}
  if(id==='F'&&c.f===3)cy=y+.37*h
  if(['G','H','E'].includes(id)&&c.f===2)cy=y+h*.43
  if(id==='B'&&c.f===3&&c.n===3)cy=y+h*.33
  let label=c.label
  if(id==='C'&&c.f===1&&c.n===1)label='阅览室'
  const attrs='class="frontCell'+(c.loose?' zone':'')+'" data-id="'+c.id+'" '+(interactive?'role="button" tabindex="0" aria-label="'+c.id+(label?' '+label:'')+'"':'')
  start(0,0,1,attrs)
  R(u,y,v,h,'#ffffff00')
  add('<g class="numberPlate">')
  const big=label&&!simple&&!c.aux&&v>180
  const numberWidth=size*(.81+.59*(c.id.length-1)),gap=10
  const labelSize=big?Math.min(24,Math.floor((v-36-numberWidth)/label.length)):0
  const wordWidth=big?label.length*labelSize:0
  const ww=big?Math.min(v-6,numberWidth+gap+wordWidth+24):tw
  R(cx-ww/2+2,cy-th/2+4,ww,th,'#18343448',6)
  R(cx-ww/2,cy-th/2,ww,th,c.aux?'#f8edd6':'#fffdf2',6,'class="plaque" stroke="'+accent+'" stroke-width="2.6"'+(c.loose?' stroke-dasharray="9 5"':''))
  const a=cx-(big?(wordWidth+gap)/2:0)
  T(a,cy+size*.345,c.id,size,accent,800,'font-family="Arial"')
  if(big)T(cx+(numberWidth+gap)/2,cy+labelSize*.34,label,labelSize,accent)
  if(c.aux)T(cx,cy-22,'卫',17,accent)
  end()
  end()
 }
 const name=b.code+'　'+b.name
 const yName=id==='C'||N>=7||id==='XJ'?52:73
 T(720,yName,name,N>5?44:54,accent,800,'font-family="STZhongsong,Songti SC,SimSun,serif" letter-spacing="3"')
 T(720,yName+(N>5?36:43),land.feature,N>5?23:26,'#425e54',600,'letter-spacing="3"')
 const caption=land.stance+'　·　'+land.clue
 const baseText=simple?'按地标找位置　·　'+land.clue:caption
 R(225,677,990,42,'#f8f6ec',21)
 T(720,706,baseText,24,'#234f43')
}
export function elevation(b,interactive=false,tag=''){
 const id='elev'+b.code+tag,p=brush(id)
 painted(b,p,orientation(b),interactive)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 724" class="front" role="group" aria-label="'+b.name+'正面示意">'+p.result()+'</svg>'
}

export function locationDiagram(b,interactive=false,extra=''){
 const p=brush('loc'+b.code+extra),{R,P,T,L,O,add,start,end}=p
 add('<svg class="positionMap" viewBox="0 0 910 240" aria-label="位置示意，按校园图左西右东" xmlns="http://www.w3.org/2000/svg">')
 const code=b.code,newer=b.site==='new',a='#144f42',active='#aa482c'
 R(0,0,910,240,'#f1f1e5',14)
 function block(k,x,y,w,h,n,small=false){
  if(interactive&&k)add('<a class="locatorBtn" href="#'+k+'">')
  let selected=(k===code)
  R(x,y,w,h,selected?active:k?'#d5e4d7':'#e0e7d3',5)
  T(x+w/2,y+h*.5+(small?6:8),(k?k+' ':'')+n,small?17:21,selected?'#fff':a,selected?800:600)
  if(selected&&b.group<=1){
   let u=x+w/2,v=b.group===1?173:131,s=b.group===1?-1:1
   P('M'+u+' '+v+'l-12 '+(14*s)+'h24Z',active)
   O(u,v+18*s,6,active)
  }
  if(interactive&&k)add('</a>')
 }
 if(!newer){
  P('M0 2H910V26Q759 28 535 16T0 23Z','#bcd9d9')
  T(722,17,'章　水',16,'#377678')
  block('',8,26,155,49,'篮球场');block('M',188,5,104,25,'沿河排',true)
  block('K',188,34,104,25,'中排',true);block('L',188,63,104,25,'南排',true)
  block('N',299,34,108,25,'东段',true);block('J',417,22,119,47,'食堂')
  O(345,75,12,'#6d8a4c');T(393,81,'樟树',17)
  R(8,135,859,33,'#d8d6c6',8);T(152,159,'←  主 干 道',20,'#5e624e')
  T(504,159,'进校方向  ←',18,'#5e624e')
  for(let [k,x,w,n]of [['A',8,178,'光华楼'],['B',191,181,'丽泽楼'],['C',398,223,'萤竹楼'],['D',628,151,'梅国楼']])block(k,x,93,w,37,n)
  for(let [k,x,w,n]of [['E',7,177,'第二实验楼'],['F',193,174,'图书馆'],['G',397,162,'综合楼'],['H',570,199,'第一实验楼']])block(k,x,174,w,37,n)
  O(800,151,14,'#bd8b36','#fff3c6',4);T(802,121,'金球',15)
  for(let j=0;j<3;j++)T(863,123+j*30,'东大门'[j],23,active)
  O(207,225,9,'#6bb2bf','#477b84',1.7);T(240,231,'水池',16,'#285d67')
  P('M351 224h18l-9 -10Z','#9c3d33');R(356,224,8,9,'#b6422b')
  T(303,232,'↓ 南大门',16,'#845433');T(390,232,'小亭',15,'#98492f')
  // 旗台斜对路口，面对台阶依次为校旗、国旗、校旗。
  for(let k of [-1,0,1]){
   let x=794+k*16,y=k?182:174
   L(x,y,x,204,'#576b64',2)
   R(x,y+1,k?12:14,k?8:10,k?'#81bfda':'#c33425')
  }
  R(775,203,59,5,'#74847e')
  T(803,230,'升旗台',16,'#884231')
  T(676,232,'左西　·　右东',17,'#627565')
 }else{
  const a1=['XA','XB','XC','XD','XE','XF'],names=['萤竹南','萤竹北','丽泽南','丽泽北','梅国南','梅国北']
  for(let [j,k]of a1.entries())block(k,j<=1?190:660,150-j%2*40-(j>3?80:0),173,34,names[j],true)
  block('XG',190,193,173,38,'光华楼',true);block('XH',660,193,173,38,'东风楼',true)
  block('XK',383,38,190,54,'道源书院');block('XJ',383,111,190,41,'办公楼')
  block('XL',5,14,158,45,'食堂');block('',6,100,154,98,'田径场')
  block('',201,10,152,46,'生活区')
  if(b.group===5){
   R(180,0,193,239,'#f1f1e5')
   for(let [i,k]of ['XM','XN','XP','XQ','XR','XS','XT'].entries())block(k,193,204-i*32,164,29,'第'+(i+1)+'排',true)
  }
  O(623,202,15,'#a86b45');T(622,183,'钟楼',17,'#7f4a2e')
  T(475,191,'校训石',17,'#88533a');T(476,226,'↑ 正大门',22,'#954936')
  T(607,20,'左西 · 右东',16,'#61786c')
 }
 endSVG()
 function endSVG(){add('</svg>')}
 return p.result()
}
export function elevationSummary(cards,qr,labels){
 const [title,sub]=labels
 let a=cards[0]
 return '<section class="summary illustrated"><div class="sumHead"><div><div class="cap">大余中学　 /　校友共绘</div><h1>'+title+'</h1><p>'+sub+'</p></div><div class="qr">'+qr+'<span>扫码点房间</span></div></div>'+
 cards.map(b=>'<article>'+elevation(b,false,'sum')+'</article>').join('')+
 '<footer><b>回复示例　'+(a.levels.find(l=>l.f===3)?.cells.find(c=>c.n===3)?.id||a.levels.at(-1).cells.find(c=>c.id).id)+' ｜ '+(a.site==='old'?'2021':'2025')+' 秋 ｜ '+(a.teaching?'高二（　）班':'这里曾经是……')+'</b><p>编号只用来找位置。虚线牌表示大致分区，分间、楼梯和楼层变化都可以补。</p><small>站在楼前看，先认左右地标再看编号。简图有省略，楼外的地标不按比例。</small></footer></section>'
}
export function elevationPage(b,qr){
 const a=orientation(b)
 return '<section class="plate illustratedSheet"><div class="pageTop"><strong>大余中学　/　'+(b.site==='old'?'建桂街老校区':'庾岭大道新校区')+'</strong><span>面对楼看左右　·　定位编号　'+b.code+'</span></div>'+elevation(b,false,'sheet')+
 '<div class="sheetInfo">'+locationDiagram(b,false,'sheet')+'<div><b>'+(a.flip?'站在主路面向南，左东右西':'左手看 '+a.left+'，右手看 '+a.right)+'</b><p>'+b.note+'</p><strong>按「编号＋年份＋班级或用途」回复。</strong><p>定位号和门牌分开记，虚线牌仅标大致区域。位置图始终左西右东。</p></div><div class="qr">'+qr+'<span>扫码填写这栋</span></div></div></section>'
}
