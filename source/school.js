import {drinkingPlace,announcement} from './newCampus/hall.js'
import {gardenWindows} from './campusDetails.js'
import {eastBridge} from './dimensions.js'
import {flowerRack,guangBanner} from './guangFront.js'
import {roofHouse,roofEdge} from './yingRoof.js'
import {stairTop} from './yingRoofPlan.js'
import {washroom} from './washroom.js'
import {roomKey} from './rooms/catalog.js'
import {modernDoor} from './classFurniture.js'
import {stairWindow,frontStairWindow} from './stairGlass.js'
import {porch,porchGalleries,galleryPiers} from './lizePorch.js'
import {readingFront} from './readingFront.js'
import {westTerrace} from './westTerrace.js'
import {W,at,cyl,box,glassPanel,ell,item,beam,face,sign,zone,floorplan,block,pad,shadow,mark,loc} from './world.js'
import {PI,TAU,mix,clamp,rng} from './data.js'
import {arch,centreArch,pitched,glass,footing} from './architecture.js'
import {initDecks,barrier} from './storey.js'
import {skyFloor} from './skyway.js'
import {classroom,stacks,lampRow,office} from './interior.js'
import {cooling,guangRear,liDetails,yingDetail} from './details.js'
import {floorLabel,flightWidth,firstRise,frogSpot,zhouHall} from './decks.js'
const tile='#f3f3f0',old='#eeefea',white='#fffdf6',edge='#d1cfca',gray='#7b7e7f',metal='#6f7979',blue='#5f7d80',red='#9c4036',brick='#ac5142',ink='#553b3d'
function slab(a,b,c,d,y,h=.201,col='#dddcd6',m='floor'){
 if(b-a>.025&&d-c>.025)box((a+b)/2,y-h/2,(c+d)/2,b-a,h,d-c,col,m)
}
function wall(b,f,x,z,w,d,col=old,h=b.y(f+1)-b.y(f),mt='cream'){
 let y=b.y(f)
 box(x,y+h/2,z,w,h,d,col,mt)
 if(h>.46)barrier(b,f,x,z,w,d)
}
function lineWall(b,f,a,c,z,d,col=tile,h=b.y(f+1)-b.y(f),mt='cream'){
 if(c-a>.014)wall(b,f,(a+c)/2,z,c-a,d,col,h,mt)
}
// 固定窗的窗框、窗台及高窗。教室内外可透过玻璃开口互望。
function gatheredCurtain(x,y,z,h,side,tone){
 const folds=9,sizes=[[0,.369,.143],[.38,.218,.082],[.626,.098,.031],[.652,.096,.032],[1,.298,.119]]
 // 从横杆一直垂到窗台，系带内收，褶线向下张开。
 const point=(j,k)=>{
  const [v,width,dx]=sizes[k],a=j/folds
  return [x+side*(dx+(a-.5)*width),y-h*v-(k===4?.008*Math.sin(j*2):0),z+.178+Math.sin(j*2.41)*.029*(k===2?.5:1)]
 }
 for(let j=0;j<folds;j++)for(let k=0;k<4;k++)face([point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1)],k===2?'#676c79':tone[(j*5+1)%3])
}
function windowBand(b,f,l,r,z,kind='rear'){
 let fore=kind==='front',m=b.modern,y=b.y(f),w=r-l,h=b.y(f+1)-y
 const classroomWall=b.id==='ying'&&f>0
 let s=fore?1:-1,c=(l+r)/2,shade=m?(fore?white:brick):tile
 let g=!fore&&b.id==='guang',grille=fore&&!f&&b.id==='guang',n=fore?2:g&&(l<=b.left+.1||r>=b.right-.1)?4:3,fw=m?'#584e45':grille?'#444846':'#687677'
 if(classroomWall)fw='#294f4b'
 let base=classroomWall&&fore?1.154:fore?1.003:g&&!f?1.166:.962,head=m?h-.695:h-.627
 box(c,y+base*.5,z,w,base,.218,g&&!f?'#676967':shade,m?(fore?'flat':'brick'):'cream')
 box(c,y+(h+head)*.5,z,w,h-head,.218,shade,m?(fore?'flat':'brick'):'cream')
 box(c,y+base+.027,z,w+.038,.074,.34,fore?'#b9b4a6':'#c4c5bf','stone')
 box(c,y+head,z,w,.114,.159,fw)
 box(c,y+head-.519,z,w,.061,.101,fw)
 if(classroomWall){
  box(c,y+base/2,z,w,base,.23,'#fcf6e9','yingTile')
  if(fore)box(c,y+base+.012,z,w,.044,.289,'#e6ddc8','stone')
 }
 barrier(b,f,c,z,w,.23)
 for(let i=0;i<=n;i++){
  let x=l+w*i/n
  // 0123、0132、0888。萤竹北窗是窄竖窗，梅国北面仍为成组的宽窗。
  const northYing=b.id==='ying'&&f>0&&!fore
  let inset=fore?.112:g?((w/n)-2.154)*.5:northYing?Math.max(.32,(w/n-1.57)/2):.313
  let border=(i===n||i===0)?inset:inset*2
  box(x+(i===n?-inset/2:i===0?inset/2:0),y+(head+base)*.5,z,border,head-base+.056,.219,shade,m?(fore?'flat':'brick'):'cream')
  if(i===n)continue
  const a=x+inset,v=x+w/n-inset
  if(!fore){
   const p=z-.003,bottom=y+base,top=y+head
   if(!m){
    const col=f%3===2?['#9ba6b6','#c7cdd4','#b3bac6']:['#8a96ac','#bcc4d1','#a1afc8']
    box((a+v)*.5,top+.125,z+.183,v-a+.33,.034,.044,'#adb1b5','metal')
    gatheredCurtain(a,top+.11,z,head-base+.274,1,col)
    gatheredCurtain(v,top+.11,z,head-base+.274,-1,col)
   }
   face([[a,bottom,p],[a,top,p],[v,top,p],[v,bottom,p]],g?'#668991':northYing?'#505c61':b.id==='mei'?'#626e70':'#79979d','veil')
   box((a+v)*.5,bottom-.059,z-.128,v-a+.132,.093,.135,'#c7c8c0')
   // 由食堂南窗看向萤竹楼。只沿教室后窗布置，楼梯和背门留空。
   // 0239、0969：丽泽北面两翼的窗间竖垛通高，外机隔窗布置，首层穿堂和梯口留空。
   if(b.id==='li'){
    const u=(a+v)/2,outer=Math.abs(u-b.x)>8
    if(i||l===b.levels[f].left){
     box(x,y+h/2,z-.218,.324,h,.313,'#d7d6cd','cream')
     box(x,y+h/2,z-.381,.224,h,.029,'#efece3','cream')
     if(!f)block(x,z-.225,.324,.33,h)
    }
    if(outer&&i===1)cyl(x+.218,y+h/2,z-.194,.052,h,'#94968f','metal',.052,7)
    if(outer&&f&&i!==1)cooling(u,y+.49,z-.328,PI)
    for(let j=1;j<10;j++)box(mix(a,v,j/10),(bottom+top)/2,z-.153,.021,top-bottom,.026,'#595f5e','metal')
    for(const d of [.49,1.38])box(u,bottom+d,z-.158,v-a,.035,.038,'#686e6b','metal')
   }
   if(b.id==='ying'||b.id==='mei'){
    // 0129、0133 看向车棚：窗下外机分列，顶层稀疏，竖向落水管沿窗间墙布置。
    if(i===0){
     const u=x+inset*.54
     cyl(u,y+h/2,z-.204,.052,h,'#aaada8','metal',.052,7)
     cyl(u,y+.57,z-.204,.068,.08,'#838b89','metal',.068,7)
    }
    box(x+inset*.45,y+h/2,z-.154,.238,h,.174,'#dbdad1','cream')
    if(f>0&&f<b.n-1&&i!==1)cooling((a+v)/2,y+.48,z-.325,PI)
    const rods=northYing?8:12
    for(let j=1;j<rods;j++)box(mix(a,v,j/rods),y+(base+head)/2,z-.152,.025,head-base,.031,'#7b827f','metal')
    for(const dy of [.48,1.45])box((a+v)/2,bottom+dy,z-.152,v-a,.046,.048,'#767e78','metal')
   }
  }
  if(grille)for(let j=0;j<7;j++)box((a+v)/2,y+base+.197+j*.287,z+.112,v-a,.023,.032,fw,'metal')
  for(let j=0;j<=4;j++){
   let cx=mix(a,v,j/4)
   box(cx,y+(base+head)/2,z,j%2===0?.051:.032,head-base,.074,fw)
  }
  if(!m&&!grille&&!(fore&&classroomWall)){
    for(let j=0;j<(fore||!f?4:1);j++)box((a+v)/2,y+1.24+.351*j,z+s*.074,v-a,.021,.025,'#657475')
  }
  if(fore)glassPanel((a+v)/2,y+(base+head)/2,z,v-a,head-base)
 }
}
function rail(b,f,l,r,z,style='plaster'){
 let w=r-l,x=(l+r)*.5,y=b.y(f),wire=style==='wire',thin=style==='thin'
 if(w<=0)return
 let col=b.modern?brick:wire?'#f3ebe6':tile
 let base=wire?.303:b.modern?.842:thin?.698:1.047
 box(x,y+base*.5,z,w,base,.211,col,b.modern?'brick':'cream')
 box(x,y+base-.01,z,w+.025,.055,.249,edge)
 if(wire||thin){
  box(x,y+1.102,z,w,.086,.103,thin?metal:'#f3eee2','metal')
  if(wire&&b.id==='mei'){
   const spans=Math.ceil(w/2.68)
   box(x,y+1.075,z,w,.142,.225,col,'cream')
   box(x,y+.528,z,w,.022,.039,'#797a73','metal')
   for(let j=0;j<=spans;j++)box(l+j*w/spans,y+.686,z,.146,.803,.21,col,'cream')
  }
  if(thin&&!b.modern)box(x,y+.904,z,w,.033,.055,metal,'metal')
  if(b.modern)box(x,y+base*.5,z-.107,w,base,.033,'#e9ebea','block')
  let n=Math.ceil(w/(wire?.19:b.modern?.212:1.48))
  for(let j=0;j<=n;j++)box(l+j*w/n,y+(1.076+base)/2,z,j%6===0?.046:.024,1.066-base,.044,wire?'#78796b':metal,'metal')
 }
 barrier(b,f,x,z,w,.227)
}
// 丽泽首层按示意件左右镜像。第一跑临走廊只设扶手，外侧转台连接回梯。
function lobbyRail(x1,z1,h1,x2,z2,h2,n){
 const c='#525754'
 for(let i=0;i<=n;i++){
  const t=i/n
  box(mix(x1,x2,t),mix(h1,h2,t)+.504,mix(z1,z2,t),.042,1.016,.042,c,'metal')
 }
 for(const h of [.52,1.02])beam([x1,h1+h,z1],[x2,h2+h,z2],h>1?.045:.022,h>1?'#60473e':c,'metal',8)
}
function lobbySteps(x,w,z1,z2,y1,y2,n){
 const dz=(z2-z1)/n
 for(let j=0;j<n;j++){
  const z=z1+(j+.5)*dz,h=mix(y1,y2,(j+1)/n)
  box(x,h-.096,z,w,.192,Math.abs(dz)+.002,'#c8c4b9','stone')
  box(x,h-.03,z-dz*.404,w,.06,.049,'#77756d')
  box(x,h+.003,z-dz*.25,w,.008,.032,'#e4d8ac')
 }
 const l=x-w/2,r=x+w/2
 face([[l,y1-.109,z1],[r,y1-.109,z1],[r,y2-.263,z2],[l,y2-.263,z2]],edge)
 for(const u of [l,r])face([[u,y1-.109,z1],[u,y1,z1],[u,y2,z2],[u,y2-.263,z2]],edge)
}
function sideFlight(b,s,y){
 const {start,knee,cut,far,wall:a,end,mid}=s.entry,k=-s.dir
 const {aisle,frontRun,join,top,back,width:w,rise,merge,steps,finish}=b.lobby
 const m=y+rise,h=y+merge,u=b.y(1),south=join+w
 const deck=(l,r,from,to,height)=>slab(Math.min(l,r),Math.max(l,r),from,to,height,.145,'#dbd7cc')
 const run=(x1,x2,z,h1,h2)=>{
  at(x1,z,k*PI/2,()=>lobbySteps(0,w,0,(x2-x1)*k,h1,h2,steps))
  for(const v of [z-w/2+.03,z+w/2-.03])lobbyRail(x1,v,h1,x2,v,h2,steps)
 }
 run(start,knee,aisle,y,m)
 deck(knee,far,back,south,m)
 run(knee,end,frontRun,m,h)
 for(const v of [back+.03,south-.03])lobbyRail(knee,v,m,far,v,m,5)
 lobbyRail(far,back+.03,m,far,south-.03,m,9)
 for(const v of [back+.11,south-.11])box(far-k*.112,y+(rise-.145)/2,v,.22,rise-.145,.22,tile,'cream')
 // 上层小平台在起步处的上方，短梯与二层板共用顶边。
 deck(a,end,join,south,h)
 lobbyRail(end,south-.03,h,a,south-.03,h,5)
 lobbySteps(mid,Math.abs(end-a),join,top,h,u,finish)
 for(const x of [a+k*.03,end-k*.03])lobbyRail(x,join,h,x,top,u,finish)
 lobbyRail(a+k*.03,join,h,a+k*.03,south-.03,h,5)
 lobbyRail(end,top,u,cut,top,u,6)
}
function flight(b,s,f){
 const x=s.x,y=b.y(f),ny=b.y(f+1),rise=firstRise(b,s,f),d=flightWidth(s.w)
 let gray='#c3beb1',cap='#595a57'
 const sideways=s.entry&&f===0
 if(sideways)sideFlight(b,s,y)
 else slab(s.l,s.r,b.N,b.T,y+rise,.2,'#dbd7cc','floor')
 if(!sideways)for(let a of [-1,1]){
   let left=a===s.dir,z0=left?b.B:b.T,u=left?-1:1,x0=x+a*(d*.5+.078),low=left?y:y+rise
   let h=left?rise:ny-y-rise,n=s.rear&&f===0?(left?14:b.firstExtra?11:9):b.steps,depth=(b.B-b.T)/n
   for(let j=0;j<n;j++){
     let z=z0+(j+.5)*depth*u,t=low+(j+1)*h/n
     box(x0,t-.155,z,d,.31,depth+.013,gray,'stone')
     box(x0,t-.034,z-u*depth*.42,d,.067,.067,'#75766e')
     box(x0,t-.006,z-u*depth*.26,d,.013,.023,'#e6d4a6')
   }
   let ea=z0+u*depth*.12,ez=z0+u*depth*(n-.1),cx=x+.091*a
   let top=low+h
   // 梯段底板、靠井口的立杆与木扶手。
   let u1=x0-d/2,u2=x0+d/2
   face([[u1,low-.159,z0],[u2,low-.159,z0],[u2,top-.256,z0+u*n*depth],[u1,top-.256,z0+u*n*depth]],edge)
   for(let x1 of [u1,u2])face([[x1,low-.159,z0],[x1,low,z0],[x1,top,z0+u*n*depth],[x1,top-.256,z0+u*n*depth]],edge)
   for(let i=0;i<=n;i++){
    let t=i/n
    box(cx,low+t*h+.522,mix(ea,ez,t),.039,1.029,.043,cap,'metal')
   }
   for(let i of [0,.48])beam([cx,low+1.025-i,ea],[cx,top+1.025-i,ez],i?.022:.049,i?cap:b.modern?'#88583c':'#484444','metal',8)
 }
 if(!sideways)beam([x-.091,y+rise+1.025,b.T],[x+.091,y+rise+1.025,b.T],.05,'#85533c','wood')
 let mid=y+(sideways?2.39:rise),backH=ny+.5*b.H-mid
 if(s.roofExit&&f===b.n-1)box(s.x,(mid+ny+2.39)/2,b.N,s.w,ny+2.39-mid,.2,tile,'cream')
 else stairWindow(b,s,mid,backH)
 sign('靠 右 通 行',x,mid+.682,b.N+.149,1.386,.285,'#e7eee9','#34726a',0,'sans')
 lampRow(x,mid+b.H-.359,b.T-1.565)
}
export function landing(b,s,f){
 let z=b.B,x=s.x,y=b.y(f),l=s.l,r=s.r,H=b.y(f+1)-y
 if(s.entry&&f===1){
  // 楼梯只占突出门廊。二层从后窗经回梯下方直至走廊南沿连续铺板。
  slab(l,r,b.N,b.F,y,.145)
 }else if(!b.interior)slab(l,r,z,b.F,y)
 if(f===0&&s.rear){
  // 首层穿廊和梯后相通。楼梯下方只在净高不足的第一跑保留碰撞，平台下可横穿，实验楼的杂物间除外。
  slab(l,r,b.N,z,y,.177,'#c8cac7','floor')
  const start=s.store?.front??b.T,span=z-start-.34
  block(x+s.dir*(s.w/4-.044),start+span/2,s.w*.5+.088,span,b.H)
  box(s.store?x-s.w*.25:x,y+2.113,b.N+.74,1.27,.068,.152,'#fffae3','light')
  if(!b.lab)for(let j of [.29,.62])box(x,y-.054-(j>.4?.056:0),b.N-j,s.w-.227,.093,.38,'#c4c5bd','stone')
 }else if(f===0&&s.entry){
  const {back,join,width}=b.lobby,{pass,start,far}=s.entry
  slab(l,r,b.N,z,y,.177,'#c8cac7','floor')
  // 平面寻路停在第一级前，允许步进检测跨过梯脚与地面的接缝。
  const foot=start-s.dir*.34
  block((foot+far)/2,(back+join+width)/2,Math.abs(far-foot),join+width-back,b.H)
  slab(pass-.533,pass+.533,b.N-1.08,b.N,y,.161)
  const labelX=(start+far)/2
  sign(s.index?'东 梯':'西 梯',labelX,y+2.95,back-.077,.77,.296,white,'#327769',PI,'sans')
  box(labelX,y+2.95,back-.05,.903,.372,.044,'#39786a','metal')
  for(const k of [-1,1])box(labelX+k*.34,y+3.261,back-.05,.023,.26,.021,metal)
 }else if(f===0){
  // 平面导航不穿过梯间。楼梯的坡面与平台在三维移动中单独计算。
  block(x,(b.N+z-.34)/2,s.w,z-b.N-.34,b.H)
  wall(b,f,x-s.dir*s.w*.25,z-.062,s.w*.5,.154,edge,1.132)
  box(x-s.dir*s.w*.25,y+1.298,z-.062,s.w*.5,.082,.128,metal)
  box(x,y+.954,b.N+.014,s.w,1.905,.224,tile)
 }else if(f===stairTop(b,s)){
  rail(b,f,s.dir<0?l:x,s.dir<0?x:r,z-.065,'thin')
  box(x,y+b.H*.741,b.N,s.w,b.H*.523,.26,tile,'cream')
 }
 if(f<stairTop(b,s))flight(b,s,f)
 for(let a of [-1,1]){
  if(s.entry&&f===0&&a===s.dir)continue
  const end=s.entry&&f===1&&a===s.dir?b.lobby.office:b.front
  box(x+a*(s.w/2-.013),y+H*.5,(b.N+end)*.5,.193,H,end-b.N,'#eae9e1','cream')
  barrier(b,f,x+a*(s.w/2-.013),(b.N+end)/2,.2,end-b.N)
  // 墙裙在走廊端包过墙角，避免端面与梯间墙重叠。
  box(x+a*(s.w/2-.018),y+.653,(b.N+end)*.5+.004,.211,1.306,end-b.N+.008,'#afb9b3')
 }
 if(s.entry&&f<2)return
 box(x,y+H-.406,b.front,s.w,.408,.266,old)
 const pillar=s.rear&&f===0?.287:.55
 let t=x+(s.index?1:-1)*(s.w*.5-pillar*.5-.023)
 box(t,y+1.48,b.front+.035,pillar,2.957,.35,tile)
 barrier(b,f,t,b.front+.035,pillar+.006,.359)
 sign(String(f+1),t,y+1.99,b.front+.218,.291,.45,red,'',0,'sans')
 sign('楼 梯',x,y+H-.39,b.front+.141,1.007,.254,'#fffcf6','#327769',0,'sans')
 for(let side of [-1,1]){
  let u=x+side*(s.w*.5-.134)
  sign(floorLabel(f),u,y+1.881,z+.67,.717,.314,white,'#327769',-side*PI/2,'sans')
 }
}
// 教室和办公室共用两端门洞、中间窗带。圆窗办公室在走廊南侧，门牌朝北。
function corridorWall(b,r,f,F){
 const {modern}=b,{x,w}=r,y=b.y(f),H=b.y(f+1)-y
 const pitch=r.door,side=r.round?-1:1
 for(let s of [-1,1]){
  const p=x+pitch*s
  lineWall(b,f,p-.8,p-.7,F,.227)
  lineWall(b,f,p+.7,p+.8,F,.227)
  glassPanel(p,y+2.69,F,1.5,.42,{tint:'#9abaaf'})
  box(p,y+(2.892+H)/2,F,1.62,H-2.892,.221,tile)
  for(let j of [-1,1])box(p+j*.722,y+1.286,F+side*.071,.074,2.539,.14,modern?'#37454b':b.id==='guang'&&!f?'#4b3c36':'#465d51')
  box(p,y+2.473,F,1.536,.079,.282,metal)
  if(b.id==='ying'){
   for(let k=-3;k<=3;k++)box(p+k*.241,y+2.692,F,.032,.409,.141,'#254942','metal')
   box(p,y+2.896,F,1.556,.063,.147,'#254942','metal')
  }
  box(p,y+.018,F,1.46,.029,.299,gray)
 }
 windowBand(b,f,r.l+1.819,r.r-1.819,F,'front')
 const t=r.kind==='O'?'办公室':r.unit
 if(modern){
  const plateX=x-pitch-.924
  modernDoor(plateX,y,F,r.plate?.label||t,roomKey(b.id,f,r.index))
  // 班牌从墙面伸进走廊，转向西侧后门时也要避开楔形挂架。
  barrier(b,f,plateX,F+.251,.274,.268)
 }
 sign(t,x-pitch,y+2.694,F+side*.128,.746,.293,'#fef7d8','#23665d',r.round?PI:0,'sans')
 for(let j of [-1,1]){
   let u=x+j*(r.w/2-1.878)
   if(modern)continue
   box(u,y+1.68,F+side*.145,.282,.389,.042,'#e9ece2')
   box(u,y+1.806,F+side*.17,.245,.071,.037,'#29745e')
   for(let k=0;k<3;k++)box(u,y+1.729-.056*k,F+side*.169,.212,.018,.034,'#899889')
 }
}
function academicRoom(b,r,f){
 let modern=b.modern,F=b.front,N=b.N,H=b.y(f+1)-b.y(f),y=b.y(f),x=r.x,w=r.w
 const recessed=b.lobby&&f===1&&r.index===2
 if(recessed){
  F=b.lobby.office
 }
 slab(r.l,r.r,N,b.F,y,.215,modern?'#c3beb6':'#d3d2ca',modern?'terrazzo':'floor')
 if(r.kind==='P'){
   for(let z of b.lobby?[N+.13]:[N+.13,F+.11]){
    box(x,y+H-.257,z,r.w,.402,.239,tile)
    for(let k of [-1,1]){
      let u=k*1.683
      wall(b,f,x+u,z,.432,.44,old)
      lineWall(b,f,x+(k===1?3.489:-r.w/2),x+(k===1?r.w/2:-3.489),z,.38)
      arch(x+k*2.694,z,.795,y+2.147,y+H-.151,.379,old,'cream',.036)
    }
    centreArch(x,z,y,y+H-.146)
    if(b.id!=='li')cyl(x,y+3.173,z+.027,.189,.268,'#b83926')
   }
   // 报栏和选科指南挂在后厅两边的实墙上。中央不设隔墙，三座拱门与两侧后门相通。
   if(b.id==='li')for(let side of [-1,1]){
    const stair=b.stairs[+(side>0)],outer=stair.x+side*(stair.w/2-.16)
    at(outer,(b.N+b.lobby.back)/2,-side*PI/2,()=>{
     const left=side===-1
     const post='#536369'
     box(0,1.43,0,2.48,1.63,.087,post,'metal')
     box(0,1.43,.051,2.39,1.54,.03,left?'#e7e4d2':'#e3eee4')
     sign(left?'今日报刊':'选科指南',0,2.016,.08,2.19,.293,white,left?'#922e28':'#116756',0,'sans')
     for(let j=-1;j<=1;j++){
      box(.765*j,1.274,.082,.71,1.068,.022,white)
      for(let k=0;k<8;k++)box(.765*j,1.742-k*.128,.096,k%4?.57:.48,k%4?.018:.076,.009,k%4?post:left?'#6f7070':['#84522e','#40776b','#335778'][j+1])
     }
     for(let k of [-1,1])box(k*.961,.386,0,.05,.706,.05,post,'metal')
    },y)
   }
   return
 }
 if(modern&&r.kind==='W'){
   // 三间独立入口，隔墙沿用楼层模块边界。
   wall(b,f,x,N,w,.21,brick)
   lineWall(b,f,r.l,x-.71,F,.2)
   lineWall(b,f,x+.71,r.r,F,.2)
   box(x,y+3.26,F,1.43,1.52,.2,tile)
   sign(r.label,x,y+2.93,F+.12,Math.min(2.28,w-.3),.42,white,r.key==='g'?'#954e54':'#346376')
   wall(b,f,x,N+1.48,w-1,.74,white,.82)
   box(x,y+1.59,N+.14,w-1,.93,.06,'#a1c4ce','glass')
   return
 }
 if(r.kind==='W')return washroom(b,r,f)
 if(r.kind==='X'){
   wall(b,f,x,(N+F)/2,w,F-N,modern?brick:tile,H,modern?'brick':'cream')
   box(x,y+.489,F+.073,w,.977,.213,f?old:gray)
   if(b.id==='guang'){
    for(let j=0;j<4;j++)glass(r.l+(j+.5)*w/4,y+2.01,N-.065,2.154,2.16,PI,false,true)
    box(x,y+.6,N-.068,w,1.2,.123,'#646568')
   }else for(let u of [-.2,.23])glass(x+u*w,y+2.03,N-.084,w*.334,1.981,PI)
   for(let u of [0,.315])glass(x+u*w,y+1.93,F+.031,w*.225,1.983)
   box(x-w*.344,y+1.241,F+.14,1.18,2.49,.177,'#375c56')
   glass(x-w*.344,y+1.818,F+.234,.903,.806,0,false,false)
   return
 }
 const reading=r.kind==='R'
 if(!reading)for(let s of [-1,1]){
  let xx=x+s*w/2
  if(b.id==='ying'){
   box(xx,y+.604,(N+F)*.5,.251,1.208,F-N,'#fff7e9','yingTile')
   box(xx,y+.059,(N+F)*.5,.26,.118,F-N,'#938d80','stone')
   box(xx,y+1.208,(N+F)*.5,.262,.033,F-N,'#e0d6c4')
   continue
  }
  box(xx,y+.69,(N+F)*.5-.005,.239,1.358,F-N-.01,modern?'#efefea':'#c5cbc7')
  box(xx,y+.11,(N+F)*.5-.003,.251,.216,F-N-.006,'#868983')
  box(xx,y+1.34,(N+F)*.5,.248,.044,F-N,modern?'#dbd9d1':'#858d86')
 }
 if(modern)gardenWindows(b,r,f)
 else windowBand(b,f,r.l,r.r,N+.046)
 if(reading)return stacks(b,r,f)
 corridorWall(b,r,f,F)
 if(r.kind==='O')office(b,r,f,F)
 else classroom(b,r,f)
}
// 萤竹楼全景仰视：楼梯间逐层外凸。卫生间前是留横窗的实墙，桥身位于墙后。
function yingEnd(b,r,f){
 const y=b.y(f),h=b.y(f+1)-y,z=b.F,x=r.x,w=r.w
 const faceZ=z+1.24,plaster='#f1eee6',base='#797b79'
 if(r.key==='w'){
  const right=r.r+(r.x>b.x&&f<5?eastBridge.right-b.right:0),width=right-r.l
  const center=(r.l+right)/2,v=z+.064,win=width*.57,mid=y+1.694
  box(center,y+.718,v,width,1.436,.317,plaster)
  box(center,y+(h+1.952)/2,v,width,h-1.952,.317,plaster)
  for(const s of [-1,1])box(center+s*(width+win)/4,mid,v,(width-win)/2,.518,.317,plaster)
  box(center,mid,v-.035,win,.528,.052,'#45575d','glass')
  for(let k=0;k<=3;k++)box(center+win*(k/3-.5),mid,v,.035,.517,.093,'#353f43','metal')
  for(const s of [-1,1])box(center,mid+s*.246,v,win,.042,.127,'#424945','metal')
  barrier(b,f,center,z,width,.295)
  if(!f){
   box(center,y+.388,v,width,.776,.347,base,'stone')
   if(x>b.x){
    box(r.l+.42,y+1.67,v+.176,.446,1.153,.044,'#ab291f')
    sign('萤竹楼',r.l+.42,y+1.67,v+.207,.353,1.028,'#ffd75a','',0,'kai',true)
   }
  }
  return
 }
 // 开敞凹口外沿，内侧由原楼梯厅衔接。一楼穿堂上方只有一道挑檐。
 const front=faceZ-.12
 for(const s of [-1,1]){
  const u=x+s*(w/2-.119)
  box(u,y+h/2,(z+faceZ)/2,.238,h,faceZ-z+.15,plaster)
  barrier(b,f,u,z+.609,.238,1.32)
  if(!f)box(u,y+.394,z+.621,.25,.788,1.37,base,'stone')
 }
 if(f){
  slab(r.l,r.r,z-.012,faceZ,y,.233,'#d8d6cc')
  for(const s of [-1,1]){
   box(x+s*w*.332,y+.573,front,w*.336,1.146,.237,plaster)
   box(x+s*w*.164,y+.694,front,.056,.884,.097,'#93969a','metal')
  }
  glassPanel(x,y+.665,front,w*.328,.682,{tint:'#a7c6ca'})
  box(x,y+.162,front,w*.352,.324,.237,plaster)
  for(const v of [1.006,1.127])box(x,y+v,front,w*.343,.047,.085,'#9c9e99','metal')
  barrier(b,f,x,front,w,.24)
  box(x,y+h-.214,front,w,.426,.241,plaster)
 }else{
  // 从主路仰看，梯口左侧为带灰墙脚的黄板窗，止于阅览室最东一跨。
  const u=r.l-2.06
  wall(b,f,u,z,4.12,.264,plaster,h,'flat')
  box(u,y+.472,z+.02,4.12,.944,.292,base,'stone')
  box(u,y+2.134,z+.159,3.76,2.207,.111,'#5f5b4a','metal')
  for(let j=-1;j<=1;j++){
   const t=u+j*1.218
   box(t,y+2.134,z+.224,1.182,2.115,.026,j===1?'#d3a64e':'#c49b54')
   for(let k=0;k<9;k++)box(t,y+1.249+k*.221,z+.243,1.179,.022,.019,'#b88c46')
  }
  box(u,y+3.311,z+.328,4.172,.146,.879,'#666967','stone')
  box(x,y+h-.446,front,w,.627,.279,'#55585a')
  box(x,y+h-.081,faceZ+.273,w+.61,.168,1.221,'#68696a','stone')
  box(x,y+h-.17,faceZ+.282,w+.54,.037,1.145,'#d8d5ca')
  box(x,y+h-.127,z+.514,w,.259,1.316,plaster)
 }
 if(f===b.n-1)slab(r.l,r.r,z,faceZ,y+h,.199,plaster,'stone')
}
function yingPassage(b,r,f){
 const y=b.y(f),w=r.w,x=r.x,z=b.front,F=b.F
 // 走廊侧米色釉面砖、墙脚排水线、两道吊装桥架。
 if(f<b.n-1){
  box(x,y+.505,F-.112,w,1.01,.029,'#fcf4e6','yingTile')
  box(x,y+.012,F-.262,w,.023,.047,'#797368','stone')
 }
 for(const [u,d,c] of [[.499,.29,'#414548'],[.978,.171,'#90918e']])
  box(x,y+3.093,z+u,w,.091,d,c,'metal')
 for(let k=-2;k<=2;k++){
  const t=x+k*w/5
  box(t,y+3.024,z+.711,.036,.047,1.01,'#565854','metal')
  for(const u of [.286,1.127])box(t,y+3.32,z+u,.016,.58,.016,'#686968','metal')
 }
 if(r.kind==='C'&&r.index===1&&f===4){
  for(const h of [.16,.528])box(x,y+h,z+.39,2.08,.054,.44,'#7e6955','wood')
  for(let j of [-1,1])box(x+j*.959,y+.287,z+.39,.049,.574,.411,'#535350','metal')
  barrier(b,f,x,z+.39,2.073,.437)
  for(let j=-3;j<=3;j++){
   const u=x+j*.285
   cyl(u,y+.651,z+.391,.122,.202,j%2?'#ae7354':'#d8d3be','stone',.09,9)
   for(let k=-1;k<=1;k++)ell(u+k*.065,y+.798+.061*(j%2),z+.391,.08,.121,.074,k?'#557045':'#809749','hedge','bush')
  }
 }
}
function frontModule(b,r,f){
 let z=b.F,y=b.y(f),l=r.l,u=r.r,w=r.w,x=r.x,H=b.y(f+1)-y
 let guang=b.id==='guang',li=b.id==='li',ying=b.id==='ying',mei=b.id==='mei',m=b.modern
 if(ying&&r.key==='w')return yingEnd(b,r,f)
 if(ying&&r.key==='s'&&r.x>b.x)return yingEnd(b,r,f)
 if(ying&&r.key==='s'&&f<b.n-1)return
 if(ying&&f&&r.key==='r')yingPassage(b,r,f)
 let lip=mei?'#e9e1dc':old
 if(li)galleryPiers(b,r,f)
 const across=li&&f<2&&Math.abs(x-b.x)<6
 // 六层的外沿由格栅、底梁和挑板一同生成，旧栏板会封死挑廊。
 if(ying&&f===b.n-1)return
 const start=l
 if(!across&&u>start)box((start+u)/2,y-.062,z,u-start+.016,.33,.369,li?'#eeede7':lip,li?'flat':'cream')
 if(!m&&!across)box(x,y-.228,z+.139,w,.044,.156,mei?'#b79986':'#b6aca0')
 let type='plaster'
 if(mei)type='wire'
 if(guang&&f>1)type='plaster'
 if(m)type='thin'
 if(guang&&f===4&&r.key!=='s'&&r.index>0&&r.index<4)type='plaster'
 if(f){
   if(!(li&&f===1&&Math.abs(x-b.x)<6))rail(b,f,start,u,z,type)
   if(m||ying){
    let n=m?Math.max(1,Math.round(w/3.22)):Math.max(1,Math.round(w/5.25))
    for(let j=0;j<n;j++){
     let t=l+j*w/n
     box(t,y+H/2,z,m?.398:.315,H,.372,m?white:tile,'cream')
     if(m){
      box(t,y+H-.406,z,.607,.352,.538,white)
      box(t,y+.824,z-.024,.446,1.643,.407,'#e2e5e2','block')
      box(t,y+.076,z-.023,.472,.139,.465,'#a7aaab','stone')
     }
    }
    if(m){
     box(x,y+H-.312,z,w,.338,.297,white)
     box(x,y+.088,z+.126,w,.181,.188,white)
    }else{
     if(f<5){
       box((start+u)/2,y+1.106,z+.092,u-start,.073,.286,tile,'cream')
       if(r.key==='s'){
        const a=Math.max(start,x-w*.4085),end=x+w*.4085
        if(end>a)box((a+end)/2,y-.004,z+.105,end-a,.176,.213,edge)
       }
     }

    }
   }
 }else{
  if(guang){
   let n=Math.max(1,Math.round(w/3.14))
   for(let k=0;k<n;k++){
    let t=l+k*w/n
    wall(b,f,t,z,.344,.391,tile)
    box(t,y+.612,z,.369,1.224,.408,gray)
   }
  }
  if(mei||ying&&r.kind!=='R')box(x,y+H-.545,b.front+.042,w,.337,.233,tile)
  if(m){
    wall(b,f,l,z,.413,.418,white)
    box(l,y+.483,z,.602,.967,.55,'#bfbbae','block')
    box(l,y+H-.326,z,.623,.324,.65,white)
  }
 }
 if((li&&f===4||guang&&(f===1||f===4))&&(f===1||r.key==='r'&&(li||r.index>0&&r.index<4))){
   if(!(li&&f===1&&Math.abs(x-b.x)<6)){
    let n=Math.max(1,Math.round(w/3.18)),gap=w/n
    for(let j=0;j<n;j++){
      let x=l+(j+.5)*gap
      box(x-gap/2,y+H*.5,z,.219,H,.225,tile)
      arch(x,z,gap/2-.11,y+1.949,y+H-.095,.231,tile,'cream',.032)
      if(f===4)for(let a of [-1,1])box(x+a*.398,y+1.942,z-.081,.035,1.788,.068,metal)
    }
   }
 }
 if(guang){
   if(r.key==='r'){
    if(!f)flowerRack(b,r)
    else guangBanner(b,r,f)
   }
   if(f>0&&r.key==='r'){
    let mid=r.index>0&&r.index<4
    if(f===1||f===4&&mid)box(l,y+1.85,z+.011,.36,H,.31,tile,'cream')
    for(let h of [1.15,1.331])box(x,y+h,z-.043,w,.041,.059,'#686e6b','metal')
    for(let k=0;k<Math.ceil(w/1.75);k++)box(l+k*w/Math.ceil(w/1.75),y+1.159,z-.055,.046,.396,.048,'#757873','metal')
   }
   if(f===0){
    for(let k=0;k<Math.round(w/3.14);k++){
     let a=l+w*k/Math.round(w/3.14)
     box(a,y+1.1,z+.033,.379,.038,.403,'#e1e1df')
    }
   }
 }
 if(m){
   box(x,y+H-.287,b.hall,w-.002,.118,b.F-b.front,'#bf8d4e','strips')
   for(let i=0,n=Math.round(w/3.76);i<n;i++){
    let t=l+(i+.5)*w/n
    box(t,y+H-.357,b.hall,.168,.037,1.493,'#e8e5da')
    box(t,y+H-.381,b.hall,.12,.022,1.452,'#fffde8','light')
   }
   if(f>=1&&r.key==='r'&&(r.index+f)%2===0)windowGarden(b,r,f)
   if(b.id===zhouHall.b.id&&f===zhouHall.f&&zhouHall.x>l&&zhouHall.x<u)barrier(b,f,zhouHall.x,zhouHall.z,.58,.55)
 }
 if(r.key==='r'){
  if(!m&&!(li&&f===0&&r.index===2))box(r.x,y+H-.372,b.hall,.241,.356,b.F-b.front,edge)
  if(!m&&!(li&&f===0&&r.index===2))lampRow(r.x+1.81,y+H-.216,b.hall)
  if(f>0&&!m&&!ying&&f<5)box(r.x,y+H-.355,b.front+.45,w,.068,.093,metal)
 }
}
function windowGarden(b,r,f){
 // 小盆沿走廊外边缘并排摆放，避开门口与梯口。
 const y=b.y(f),z=b.F-.39
 const rand=rng(f*59+r.index+21),col=['#a9593e','#ad7956','#e2dfcd','#879b77']
 barrier(b,f,r.x-.527,z,1.572,.398)
 for(let j=-1;j<=1;j++){
  const x=r.x-.526+j*.506,h=.241+rand()*.106
  cyl(x,y+h/2,z,.126,h,col[(j+2+f)%4],'flat',.179)
  cyl(x,y+h,z,.182,.041,col[(j+2+f)%4])
  cyl(x,y+h+.021,z,.156,.016,'#604b3e')
  for(let k=0;k<5;k++){
   const a=k*TAU/5+.24*j,l=.106+rand()*.112,dy=h+.161+rand()*.505
   const u=x+Math.cos(a)*l,v=z+Math.sin(a)*l*.766
   beam([x,y+h,z],[u,y+dy,v],.009,'#51632c','flat',4)
   ell(u,y+dy,v,.128,.083,.095,k%2?'#598335':'#74953b','flat','bush',a)
  }
 }
}
function cabinet(b,f){
 if(!f&&b.id==='westclass'){
  const room=b.levels[0].cells.find(r=>r.kind==='O')
  drinkingPlace(room.x,b.front+.47,b.y(0))
  barrier(b,0,room.x,b.front+.475,3.61,.647)
 }
 let z=b.F,y=b.y(f),x=b.x
 if(b.id==='li'){
  if(f===0){
   porchGalleries(b)
   porch(b,corridorWall)
   barrier(b,1,frogSpot.x,frogSpot.z,.712,.757)
   W.part='丽泽楼 · 一层'
   for(let side of [-1,1]){
    const t=x+side*1.683
    wall(b,f,t,b.front+.326,.369,.412,old,b.H-.142)
   }
  }
   if(f===2||f===3)for(let k of [-1,1])box(x+k*4.16,y+b.H/2,z,.527,b.H,.461,tile)
   if(f===0)liDetails(b)
   if(f===0)for(let k of [-1,1]){
    // 北侧凸窗止于后墙外沿，内侧是两跑楼梯共用的转弯平台。
    const stair=b.stairs[k>0?1:0]
    const sx=stair.x+k*.55
    for(let side of [-1,1])box(sx+side*1.094,y+1.177,b.N-.482,.33,2.354,1.079,tile,'cream')
    box(sx,y+2.304,b.N-.482,2.52,.157,1.079,tile,'cream')
    barrier(b,f,sx,b.N-.476,2.52,.882)
   }
 }
 if(b.id==='ying'){
   westTerrace(b,f)
   if(f===0){
    readingFront(b)
    for(let k of [-1,1]){
     let u=x+k*2.149
     for(let s of [-1,1]){
       box(u+s*1.289,y+1.4,z+.168,.079,2.81,.139,metal)
     }
     glassPanel(u,y+2.969,z,2.57,.326)
     box(u,y+2.808,z,2.604,.053,.121,metal,'metal')
     box(u,y+3.12+(b.y(1)-y-3.12)/2,z,2.659,b.y(1)-y-3.12,.257,tile)
    }
    for(let a of [-1,1]){
     wall(b,f,x+a*4.518,z,2.322,.385,tile)
     box(x+a*4.518,y+.51,z,2.322,1.02,.397,'#65696c','stone')
    }
    // 阅览室入口的浅绿玻璃雨棚，分片落在深色方管上。
    for(let i=-4;i<4;i++)box(x+(i+.5)*1.452,y+3.225,z+.906,1.432,.046,1.813,'#90a59f','clearPane')
    for(let i=-4;i<=4;i++)box(x+i*1.452,y+3.148,z+.907,.056,.106,1.825,'#3b4745','metal')
    for(const v of [.099,.938,1.79])box(x,y+3.151,z+v,11.701,.113,.077,'#3a4543','metal')
    yingDetail(b)
   }
   if(f>0&&f<5){
    const u=x+(f-2.4)*.026
    box(u,y+b.H/2,z+.143,1.414,b.H,.317,tile,'cream')
    if(f===4)box(u,y+3.155,z+.121,1.407,.758,.317,tile)
   }
 }
 if(b.id==='guang'){
  if(!f)guangRear(b)
  for(let s of b.stairs){
   box(s.x,y+b.H/2,z+.036,3.267,b.H,.441,tile,'cream')
   barrier(b,f,s.x,z,3.267,.464)
   if(!f)box(s.x,y+.654,z+.117,3.276,1.308,.327,gray)
  }
  if(f===2)sign('光华楼',b.stairs[1].x,y+2.121,z+.291,1.596,7.5,'#733f40','',0,'kai',true)
 }
 if(b.id==='mei'&&f===0){
   for(const [i,letter] of [...'梅国楼'].entries()){
    const px=b.x+(i-1)*3.86,py=b.y(2)+.62,pz=b.F+.177
    box(px,py,pz-.028,1.362,1.411,.12,'#b8afa6','stone')
    box(px,py+.014,pz+.038,1.348,1.391,.047,'#f1ede6','cream')
    sign(letter,px+.02,py-.01,pz+.066,1.205,1.235,'#a09b94','',0,'plaque')
    sign(letter,px,py+.012,pz+.094,1.205,1.235,'#29262d','',0,'plaque')
   }
   let xx=b.right+.137,zz=b.z-.806
   // 东端红旗形教育方针牌，金色校训、灰瓦挑檐和深色显示屏。
   at(xx,zz,PI/2,()=>{
    const y=b.y(2)-1.43
    const flag=[[-3.75,3.53],[-3.06,3.13],[-2.76,3.14],[-1.52,3.293],[.61,2.77],[1.7,3.12],[2.56,2.113],[3.79,.53],[2.49,.631],[1.526,.19],[-.764,.438],[-1.921,.399]]
    for(let i=0;i<flag.length;i++)face([[0,y+1.44,.122],...[flag[i],flag[(i+1)%flag.length]].map(([a,t])=>[a,y+t,.122])],'#c31128')
    for(let i=0;i<3;i++)box(0,y+.122-.372*i,.105,6.1+i*.534,.395,.128,'#872630')
    sign('教 育 方 针',-.23,y+2.35,.149,3.24,.535,'#ffe14e','',0,'kai')
    sign('怀朴寻道　守正出新',0,y-.264,.188,5.007,.473,'#ffe056','',0,'kai')
    for(const [i,t] of ['教育必须为社会主义现代化建设服务，为人民服务，','必须与生产劳动和社会实践相结合，培养德智体美劳','全面发展的社会主义建设者和接班人。'].entries())
     sign(t,0,y+1.788-.383*i,.155,4.87,.261,'#fff1d6','',0,'sans')
    box(0,2.34,.154,7.49,3.238,.339,'#cebea3','stone')
    box(0,2.381,.353,5.781,2.531,.174,'#504844','metal')
    box(0,2.381,.453,5.586,2.367,.046,'#2d2a2c')
    box(0,4.039,.273,8.053,.225,.864,edge)
    for(let i=-20;i<=20;i++)beam([i*.192,4.417,.028],[i*.192,4.132,.787],.092,'#8e8a81','slate',6)
   })
  }
 if(b.modern){
  // 赭红墙和白色柱带，顶层收口于白檐。
  for(let s of b.stairs){
   if(f>0){
    frontStairWindow(s.x,y,z,s.w+.212,b.H)
   }
   for(let a of [-1,1])box(s.x+a*s.w*.489,y+b.H/2,z+.168,.314,b.H,.519,white)
  }
  if(f===0)for(let q of (b.mapId==='westclass'?[1]:[-1,1]))sign(b.name.slice(0,3),b.x+q*(b.width/2+.261),b.y(b.n)-2,b.z,6.384,1.495,'#ac6b32','',q*PI/2)
 }
}
const ivoryText='#fff8e9'
// 0224、0888 自北向南拍摄。检修间在楼顶偏东，金属顶上有数道锈纹。
function serviceHatch(x,z,y){
 at(x,z,0,()=>{
  box(0,y+1.025,0,3.02,2.05,2.77,'#e6e4da','cream')
  box(0,y+1.027,1.402,1.02,1.98,.065,'#72665a','metal')
  for(const s of [-1,1]){
   face([[-1.79,y+2.33,0],[1.79,y+2.33,0],[1.79,y+2.02,1.61*s],[-1.79,y+2.02,1.61*s]],'#bf805d','metal')
   for(let j=-5;j<=5;j++)beam([j*.31,y+2.34,0],[j*.31,y+2.035,1.61*s],.046,j%3?'#dca986':'#e1d2b6','metal',5)
   face([[s*1.51,y+2.05,-1.39],[s*1.51,y+2.33,0],[s*1.51,y+2.05,1.39]],'#ded9ce','cream')
  }
 })
}
function roof(b,f){
 const l=b.levels[f],left=l.left,right=l.right,z=b.z,H=b.y(f+1)
 const cover=(a,c,n,s,h,d,t,m)=>{
  const well=b.roof?.s
  if(!well)return slab(a,c,n,s,h,d,t,m)
  slab(a,well.l,n,s,h,d,t,m)
  slab(well.r,c,n,s,h,d,t,m)
  slab(well.l,well.r,b.B,s,h,d,t,m)
  if(n<b.N)slab(well.l,well.r,n,b.N,h,d,t,m)
 }
 cover(left-.458,right+.458,b.N-.542,b.F+.754,H,.299,b.modern?white:tile,'cream')
 cover(left+.121,right-.121,b.N+.083,b.F-.05,H+.036,.04,b.id==='guang'?'#707071':'#868782',b.modern?'stone':'tar')
 if(b.id==='ying')roofEdge(b)
 if(b.id==='guang'||b.id==='mei'){
  serviceHatch(right-(right-left)*.27,z,H)
  for(let x=left+2.6;x<right-.25;x+=2.6)box(x,H+.055,z,.041,.031,b.d-.29,'#50504d','stone')
 }
 for(let v of [b.N,b.F])box((left+right)/2,H+.156,v,right-left,.312,.172,edge)
 for(let u of [left,right])box(u,H+.156,z,.201,.314,b.d,edge)
 for(let s of b.stairs){
  if(s.x<left||s.x>right)continue
  if(b.id==='guang'){
   // 梯间上方只有矮分隔带。
   box(s.x+s.w*.45,H+.181,z,.178,.355,b.d,'#5d615d','stone')
   for(let k of [-1,1])box(s.x+s.w*.45+k*.186,H+.091,z,.163,.073,b.d,'#555353','stone')
   continue
  }
  if(b.id==='li'){
   // 0088：梯间从北墙延到南廊，暗色平顶外沿包有褪色红灰压顶。
   const depth=b.d-.28
   box(s.x,H+.88,z-.09,s.w,1.76,depth,old,'cream')
   box(s.x,H+1.788,z-.09,s.w+.19,.19,depth+.21,'#a78077','stone')
   box(s.x,H+1.897,z-.09,s.w-.16,.046,depth-.21,'#666059','tar')
   for(const side of [-1,1])box(s.x+side*s.w/2,H+1.986,z-.09,.163,.34,depth+.16,'#a18c83','stone')
   continue
  }
  if(b.id==='mei')continue
  if(s.roofExit){roofHouse(b);continue}
  if(b.id==='ying'){
   // 西梯没有高出屋面的楼梯房，检修盖板与受限区同位。
   box(s.x,H+.107,b.roof.westZ,s.w+.24,.142,b.roof.westSpan,'#777673','tar')
   continue
  }
  box(s.x,H+.695,z-2.84,s.w+.24,1.39,5.217,old,'cream')
  box(s.x,H+1.512,z-2.84,s.w+.581,.23,5.576,tile,'cream')
  box(s.x,H+1.63,z-2.84,s.w+.123,.075,5.143,'#797b79')
 }
 if(b.id==='guang'){
  for(let a of [-1,1]){
   box((left+right)/2,H+.223,z+a*b.d/2,right-left+.346,.467,.251,'#b9b8b0','cream')
   box((left+right)/2,H+.463,z+a*b.d/2,right-left+.461,.083,.333,'#737671')
   box((left+right)/2,H-.229,z+a*(b.d/2+.233),right-left+.628,.213,.683,'#dfdfdc','cream')
  }
  for(let u of [left,right])box(u,H+.235,z,.222,.47,b.d,'#b9b8b0','cream')
 }
 if(b.modern)at(b.x,b.z,0,()=>pitched(b.width,b.d,H+.385,2.537,'#515a66',1.064))
}
function build(b){
 W.part=b.name
 zone(b.mapId||b.id,b.x,b.z,b.width,b.d,b.y(b.n))
 floorplan(b.width,b.d,b.x,b.z,b.modern?'#bb735e':'#b2a794')
 shadow(b.x,b.z,b.width+3,b.d+5,.65,.117)
 for(let l of b.levels){
  const f=l.f,y=l.y
  W.part=b.name+' · '+floorLabel(f)
  const cells=l.cells.filter(q=>!q.round&&q.kind!=='-')
  if(b.id==='li'&&f===4){
   for(let r of [l.cells[0],l.cells.at(-1)]){
    // 露台保留深灰石面，四楼教室的顶棚延续相邻开间的浅色。
    slab(r.l,r.r,b.N,b.F,y,.194,'#767877','stone')
    slab(r.l,r.r,b.N,b.F,y-.194,.017,'#d3d2ca','floor')
    for(let v of [b.N,b.F])box(r.x,y+.308,v,r.w,.615,.212,tile,'cream')
    box(r.x>0||r.x>b.x?r.r:r.l,y+.308,b.z,.21,.615,b.d,tile,'cream')
   }
  }
  for(let r of cells){
    if(r.kind==='S')landing(b,r,f)
    else academicRoom(b,r,f)
    frontModule(b,r,f)
    const sideEntry=f<=1&&b.id==='li'&&(r.key==='r'&&r.index===2||r.entry&&r.index===1)
    if(!sideEntry&&r.l>l.left+.1&&(r.kind!=='R'||r.index===0)){
     wall(b,f,r.l,(b.N+b.front)/2,.2,b.front-b.N,b.modern?'#f4f0e8':old,b.y(f+1)-y,b.modern||b.id==='ying'?'flat':'cream')
    }
    if(r.kind==='R'&&r.index>0){
     wall(b,f,r.l,b.N+.53,.36,1.07,tile)
     wall(b,f,r.l,b.front-.134,.36,.36,tile)
    }
  }
  for(let k of [-1,1]){
    let x=k<0?l.left:l.right,depth=b.front-b.N
    if(b.id==='li'&&f===0)at(x,b.hall,k*PI/2,()=>{
     const half=(b.F-b.front)/2
     arch(0,0,half-.221,y+2.264,y+b.H-.164,.295,tile,'cream',.038)
     for(const side of [-1,1]){
      box(side*(half-.109),y+1.169,0,.222,2.338,.294,tile,'cream')
      box(side*(half-.109),y+.561,0,.232,1.122,.309,gray)
     }
     box(-half+.033,y+1.72,0,.532,3.44,.319,tile)
     box(-half+.033,y+.552,0,.544,1.104,.33,gray)
     sign('丽泽楼',-half+.033,y+2.091,.176,.422,1.225,'#ffe275','#bc3327',0,'kai',true)
     box(0,y+3.248,.159,3.07,.046,.053,metal,'metal')
     box(-half-.108,y+3.242,.221,.171,.149,.362,white)
     box(-half-.108,y+3.242,.408,.134,.123,.017,metal)
     if(k===1)for(const [j,z] of [-2.58,-1.94,-3.36].entries()){
      const u=half-.27,h=[.47,.32,.39][j]
      cyl(u,y+h/2,z,.184,h,j===1?'#545754':'#984d37','flat',.124,10)
      block(u,z,.35,.35,h)
      for(let m=0;m<8;m++){
       const dx=.131*Math.cos(m*2.4),dz=.17*Math.sin(m*2.4),v=y+h+.23+.105*(m%4)
       beam([u,y+h,z],[u+dx,v,z+dz],.012,'#4d6636','flat',5)
       ell(u+dx,v-.068,z+dz,.096,.152,.084,m%2?'#768844':'#567039','hedge','bush')
       if(j===1)ell(u+dx,v+.064,z+dz,.052,.046,.063,'#db8494')
      }
     }
    })
    wall(b,f,x,(b.N+b.front)/2,.236,depth,tile,b.y(f+1)-y)
    if(f===0)box(x,y+.546,(b.N+b.front)/2,.259,1.098,depth,gray)
    let joined=f<5&&(k===1&&b.id==='ying'||k===-1&&b.id==='mei')
    // 只有萤竹、丽泽四个朝中轴的首层廊口通向柱廊。教室山墙保留。
    const galleryEnd=b.modern&&k===-Math.sign(b.x)
    const groundExit=galleryEnd&&f===0&&b.mapId!=='emei'
    const toHall=galleryEnd&&f===skyFloor
    if(joined&&f&&b.id==='mei'){
     // 梅国楼端由山墙自身接住宽廊。只封住外沿错开的一小段。
     const offset=eastBridge.near-b.F
     wall(b,f,x,b.F+offset/2,.171,offset,white,1.13)
    }
    if(b.id==='ying'&&k===-1){
     // 走廊西端至外墙转角为整面实墙。首层从南侧进出，厕所门仍朝内廊开。
     wall(b,f,x,b.hall,.236,b.F-b.front,tile,b.y(f+1)-y)
    }else if(!joined&&!toHall&&f>0){
     wall(b,f,x,b.hall,.202,b.F-b.front,b.modern?brick:tile,b.modern?b.H:1.072,b.modern?'brick':'cream')
     if(!b.modern)box(x,y+1.075,b.hall,.26,.083,b.F-b.front,edge)
    }
    if(b.modern){
     let stop=toHall||groundExit?b.front:b.F
     box(x+k*.049,y+b.H/2,(b.N+stop)*.5,.282,b.H,stop-b.N,f===4?white:brick,'brick')
     if(k===-1&&b.mapId==='westclass'){
      // 从球场望过来，两栋萤竹楼的侧墙各有一条偏向南端的窄竖窗。
      const pane=b.z+3.782
      glass(x-.21,y+2.339,pane,2.213,2.123,-PI/2,false,true)
      for(let s of [-1,1])box(x-.208,y+b.H/2,pane+1.132*s,.138,b.H,.154,white)
      box(x-.206,y+.061,pane,.129,.109,2.345,white)
      if(f===4){
       box(x-.184,y-.021,b.z,.497,.411,b.d+.707,white)
       box(x-.269,y+b.H-.095,b.z,.677,.233,b.d+.728,white)
       for(let t of [-.846,.846]){
        box(x+2.239,y+b.H+1.712,b.z+t,.612,2.501,.693,white)
        box(x+2.239,y+b.H+2.921,b.z+t,.737,.113,.813,white)
       }
      }
     }else for(let j of [-1,1]){
      if(toHall&&j>0||groundExit&&(j>0||b.id!==b.mapId))continue
      glass(x+k*.204,y+2.055,b.z+j*3.365,2.318,2.171,k*PI/2)
     }
     if(groundExit){
      const band=b.id==='westclass'?1.046:.41
      box(x,y+b.H-band/2,b.hall,.38,band,b.F-b.front,white)
      if(b.id==='westclass'){
       sign(b.name,x+k*.206,y+b.H-.621,b.hall,2.319,.392,'#b72036','',k*PI/2,'sans')
       // 从南楼顺着柱廊望光华楼，公告栏挂在开口前一跨，不盖住右侧的窄窗。
       box(x+.204,y+2.065,b.z-.362,.081,4.128,3.704,'#f5f4ef')
       box(x+.246,y+.76,b.z-.362,.023,1.54,3.703,'#e4e6e6','galleryTile')
       announcement(x+.296,b.z-.344,PI/2)
      }
      mark(x,b.hall,1.4,b.F-b.front,'#d8c6a1',4.1)
     }
     if(toHall){
      box(x,y+3.568,b.hall,.285,.927,3.015,white)
      sign('三层环廊',x-k*.154,y+3.41,b.hall,1.377,.315,white,'#1f6553',-k*PI/2,'sans')
     }
     box(x,y+.137,(b.N+stop)*.5,.734,.268,stop-b.N,white)
    }
  }
  if(b.id==='guang'&&f===0){
   for(let k of [-1,1]){
    const u=k<0?b.left:b.right,h=b.n*b.H
    box(u+k*.126,b.y(0)+h*.5,b.z-(b.F-b.front)*.5,.062,h,b.front-b.N,'#f1f0ec','cream')
    box(u+k*.164,.759,b.z-(b.F-b.front)*.5,.037,1.194,b.front-b.N-.148,'#606464')
    for(let a of [b.front+.013,b.N+.127])cyl(u+k*.19,h*.5,a,.072,h,'#ccc8b9','metal',.072,9)
    for(let i=0;i<14;i++)box(u+k*.19,i*1.38+.85,b.front+.012,.179,.034,.195,'#969a98')
    for(let j of [b.N,b.front,b.F]){
     box(u,b.y(0)+h*.5,j,.341,h,.346,'#f3f3ed','cream')
     box(u,.765,j,.365,1.179,.365,'#5f6260')
    }
   }
  }
  cabinet(b,f)
  if(f===b.n-1)roof(b,f)
 }
}
export function schoolBlocks(){
 initDecks()
 for(let b of W.buildings)if(!b.interior&&!b.lab)build(b)
 if(W.data.id==='old'){
   const ying=W.buildings[2],mei=W.buildings[3]
   const {left:l,right:r,near,far,cuts:[a,c],rise}=eastBridge
   W.part='萤竹楼与梅国楼 · 小天桥'
   slab(l,r,far,near,mei.y(0))
   // 首层北侧直通车棚，南侧沿用萤竹楼的实体外墙。楼上两侧均有护栏。
   mark((l+r)/2,(near+far)/2,r-l,near-far,'#d8c6a1',4.1)
   for(let f=1;f<mei.n;f++){
    const high=ying.y(f),low=mei.y(f)
    for(const [u,v,y] of [[l,a,high],[a,c,low+rise],[c,r,low]]){
     slab(u,v,far,near,y,.211,'#dad7cd','stone')
     if(v!==r)box(v-.021,y-.017,(near+far)/2,.047,.034,near-far,'#8f8673','stone')
    }
    {
     const z=far
     for(let j=0;j<=6;j++){
      const x=mix(l,r,j/6)
      box(x,mix(high,low,j/6)+.524,z,j%3?.028:.064,1.113,.069,'#6c7776','metal')
     }
     for(const h of [.19,.55,1.078])beam([l,high+h,z],[r,low+h,z],h===1.078?.049:.021,'#c6c9bd','metal',8)
    }
   }
 }
}

export function libraryLandings(b){
 W.part='图书馆 · 北侧内梯'
 for(let s of b.stairs)for(let f=0;f<b.n;f++)landing(b,s,f)
}
