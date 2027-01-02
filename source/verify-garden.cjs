const esbuild=require('esbuild')
const src=`
import assert from 'node:assert/strict'
import {dormAxis,dormFront} from './heritage.js'
import {oldSite} from './old.js'
import {twinBed} from './riversideCourt.js'
import {yardRoofs,shelterTrees} from './cycleShelters.js'
import {newSite} from './new.js'
import {groundBase} from './landscape.js'
import {shoeFloor} from './people/footing.js'
import {BODY,GUARD,Navigator} from './nav.js'
import {shots,reviewShots} from './viewpoints.js'
import {carvedLine} from './art/stoneInk.js'
import {meiInk} from './art/meiInk.js'
import {tallMagnolia} from './flowerBeds.js'
import {homeRooms} from './rooms/homerooms.js'
import {ceremonySeats,fieldZ} from './ceremonyPlan.js'
import {use,envelopes} from './world.js'
import {trackWest,bendPoint,campuses,flagCourt,flagTrees,flagPoint,trackRoad,courtEast,courtBanyan,courtRowX,oldCourt,courtWash,washFlights,sportsFlag,ground,trackSite,diningRoad,eastReturn,gateNorth,parkingGate,oldEdge,inside} from './data.js'
import {brickHouse,oldHalls,labCourt,labWalkEdge,labWalkWidth,queueZ,servingZ,diningEastZ,diningWestZ,diningFront,gateHouse,yardLawn,dimensions,southCourt,libraryStairs} from './dimensions.js'
import {labWallLine} from './wallRelics.js'
import {fortLine,bankLine,parapet} from './historicWall.js'
import {fortPoint,fortSurface,atSummit,flight,stairBase,summit} from './fortPlan.js'
import {frames,southFrames} from './exerciseYard.js'
import {desk} from './brushDesk.js'
import {riverDeck,historicBank} from './riverWalls.js'
import {arrive,groupNames} from './rooms/doors.js'
import {byCode} from './rooms/catalog.js'
import {recollections} from './rooms/memories.js'
import {stepY,floorY,route3,stairFlight,inspectFloor,roomRay} from './storey.js'
import {dormRows,dormRoads} from './newPlan.js'
import {avenueZ,junctionX,yardLocal,stairShift,yardLevel,yardRoads,yardXY,roadAxes,lot,splitRoadBanks,roadX} from './fitnessPlan.js'
import {roomFront,officeDoor} from './libraryPlan.js'
import {homeY,roomPose,bearSpot} from './decks.js'
let failures=[]
const check=(v,...message)=>{if(!v)failures.push(message)}
function verifyMeiStone(w){
 // 景石近看仍应有断笔和露石，槽底与石面分别核算，避免红漆变成盖在原石上的第二层。
 const surface=w.faces.crag
 const area=p=>Math.abs(p.reduce((s,[x,y],i)=>{
  const [u,v]=p[(i+1)%p.length]
  return s+x*v-y*u
 },0))/2
 const expected=meiInk.reduce((a,[edge,...holes])=>a+area(edge)-holes.reduce((b,q)=>b+area(q),0),0)/1e6
 assert.equal(meiInk.length,6)
 assert.equal(meiInk.flat().length,8)
 assert(expected>.52&&expected<.57,'石面保留四团红漆的轮廓及孔隙')
 const faces={stone:0,paint:0}
 for(let j=0;j<surface.i.length;j+=3){
  const color=surface.co[surface.i[j]]
  if(color!=='#aca798'&&color!=='#bd2323')continue
  const red=color==='#bd2323'
  const points=surface.i.slice(j,j+3).map(i=>{
   const x=surface.p[3*i]-129.47,z=surface.p[3*i+2]+22.72
   const depth=x*Math.sin(1.335)+z*Math.cos(1.335)
   assert(Math.abs(depth-(red?.727:.733))<1e-6)
   return [x*Math.cos(1.335)-z*Math.sin(1.335),surface.p[3*i+1]]
  })
  faces[red?'paint':'stone']+=area(points)
 }
 assert(Math.abs(faces.paint-expected)<1e-7,'全部残漆入槽')
 assert(Math.abs(faces.stone+faces.paint-7.15797703)<1e-6,'刻面不能留缝或重叠')
}
function test(id){
 const w=use(campuses[id]);groundBase(w.data)
 if(id==='old')oldSite();else newSite()
 w.nav=new Navigator(w)
 const areas=envelopes(w)
 let tested=0,overlaps=0
 for(let [key,group]of Object.entries(w.batches)){
  let [tag,mat]=key.split(':')
  if(!['leaves','canopy','bark'].includes(mat))continue
  for(const [[x,y,z],[sx,sy,sz],,,q]of group){
   let r=Math.max(sx,sz)*(tag==='plane'?.5:1)
   let dx=r+(q?Math.abs(q[0])*sy*.5:0),dz=r+(q?Math.abs(q[2])*sy*.5:0)
   for(const [l,e,n,s,h]of areas){
    tested++
    if(x+dx>l&&x-dx<e&&z+dz>n&&z-dz<s&&y-sy>0&&y-sy<h)overlaps++
   }
  }
 }
 console.log(id,'plant bounds tested',tested,'adjusted',w.trimCount,'overlaps',overlaps)
 check(!overlaps,'trees',id,overlaps)
 const views=[...shots,...reviewShots].filter(s=>s.site===id)
 assert.equal(new Set(views.map(q=>q.id)).size,views.length,'检查机位不可与正式相册重名')
 for(const q of views){
  w.celebration=!!(q.ceremony||q.party)
  for(const [x,z] of [q.walk,q.portrait].filter(Boolean)){
   const h=q.level??floorY(w,x,z)
   check(stepY(w,x,z,h,GUARD)!=null,'view inside obstacle',q.id,x,z,h)
  }
 }
 w.celebration=false
 assert(w.batches['camellia:petal'].length>270)
 if(id==='new'){
  const {u0,u1,u2,u3,v0,v1,v2,v3,depth}=lot,mid=(u1+u2)/2
  const at=(u,v)=>w.height(...yardXY(u,v))
  for(const dx of [-8,0,8]){
   const approach=[-125,-80,0,16,40,56,avenueZ].map(z=>[roadX(z)+dx,z])
   traverse(approach,'荣兴路南端平交 '+dx,.03)
   assert(Math.abs(w.height(junctionX+dx,56)+3.6)<1e-6)
  }
  assert(!w.walk(163.72,-138.13,GUARD),'荣兴路西侧民居的外角不可穿入')
  traverse([[0,avenueZ],[390,avenueZ]],'庾岭大道东段',.03)
  assert(w.nav.route([0,45],[roadX(-90),-90])?.length>1,'校门经东口可达荣兴路')
  for(const p of dormRoads.eastDorm)assert(Math.abs(yardLocal(...p)[0])<1e-6,'宿舍东路与活动场地双向车道共线')
  for(const [x,z,w] of dormRows)assert(yardLocal(x+w/2,z-6.928)[0]< -5,'宿舍端墙应在车道外留足一米')
  for(const [k,p] of Object.entries({...yardRoads,...dormRoads})){
   const axes=roadAxes(p)
   for(const r of k==='eastDorm'?[-3.5,-2.25,0,2.25,3.5]:[-2.25,0,2.25]){
    const lane=p.map(([x,z],j)=>[x+r*axes[j][0],z+r*axes[j][1]])
    traverse(lane,'生活区道路 '+k+' '+r,.032)
   }
  }
  for(const u of [mid-2,mid,mid+2]){
   const path=[[0,v0-3.71],[u,v0-3.71],[u,v0],[u,v1],[u,v2],[u,v3],[u,v3+3.71],[0,v3+3.71]]
   traverse(path.map(p=>yardXY(...p)),'停车场两端坡道 '+u,.021)
   for(const [a,b] of [[v0,v1],[v3,v2]])for(let j=0;j<=10;j++)
    assert(Math.abs(at(u,a+(b-a)*j/10)-(yardLevel-depth*j/10))<1e-5,'车道坡面须与行走高度一致')
  }
  traverse([[-34,7],[-12,7],[-12,38],[-34,27],[-34,7]].map(p=>yardXY(...p)),'上层空地')
  for(let v=v0+.1;v<v3;v+=.51){
   assert(!w.walk(...yardXY(u0-.24,v),BODY),'不能穿过护栏')
   assert(w.walk(...yardXY(u0-1.28,v),GUARD),'护栏内侧应能通行')
  }
  assert.equal(w.clear(yardXY(0,0),yardXY(mid,0)),false,'护栏隔开上层车道和低处停车场')
  assert(Math.abs(at(mid,0)-at(0,0)+depth)<1e-6)
  const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u},0)/2)
  const tile=[[28,-370],[28,-246],[125,-246],[125,-370]]
  const kept=splitRoadBanks(tile).reduce((s,p)=>s+area(p),0)
  assert(Math.abs(area(tile)-kept-(u3-u0)*(v3-v0))<1e-6,'停车场上方不能残留草地')
  assert(w.nav.route(yardXY(0,0),yardXY(mid,0))?.length>2,'步行导航应绕过护栏')
  // 大台阶西移，从顶部横路经三十级水泥梯走到五米下方的荣兴路。
  const z=-410,x=roadX(z)-18-stairShift,a=Math.atan((roadX(z+1)-roadX(z-1))/2),c=Math.cos(a),s=Math.sin(a)
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  for(const v of [-11,0,11]){
   const path=[point(-10,v),point(-6*c,v),point(6*c,v),point((18+stairShift)*c,v)]
   traverse(path,'荣兴路大台阶 '+v,.055)
   assert(Math.abs(w.height(...path[0])-w.height(...path.at(-1))-5)<1e-6)
  }
  for(const b of w.buildings.filter(b=>b.modern))for(const l of b.levels){
   const row=l.cells.map(r=>r.unit?.slice(-1)||r.label)
   if(b.x>0)row.reverse()
   assert.deepEqual(row,['女厕','无障碍卫生间','男厕',b.x<0?'西梯':'东梯','3','2','1','办公室',b.x<0?'东梯':'西梯'])
   assert(Math.abs(l.cells.at(-1).r-b.right)<1e-6)
  }
  assert.equal(homeRooms.length,90)
  assert.equal(new Set(homeRooms.map(r=>r.room)).size,90)
  assert.equal(new Set(homeRooms.map(r=>r.label)).size,90)
  assert.equal(homeRooms.find(r=>r.room==='XA302').label,'高二（8）班')
  for(const item of homeRooms)assert(byCode(item.room)?.building.site==='new',item.room)
  const total=desk=>ceremonySeats.filter(q=>q.desk===desk).reduce((n,t)=>n+t.rows*t.cols,0)
  assert.deepEqual([total(false),total(true)],[3426,16])
  w.celebration=true
  for(let i=0;i<1760;i++)check(w.walk(-228.99+i*.05,fieldZ,GUARD),'central aisle',i)
  for(const s of ceremonySeats)check(!w.walk(s.x,s.z,BODY),'seating block',s.x,s.z)
  w.celebration=false
  for(const s of ceremonySeats)check(w.walk(s.x,s.z,BODY),'stale seating block',s.x,s.z)
  return
 }
 for(const [a,b] of [tallMagnolia,...shelterTrees.map(k=>[k.x,k.z])]){
  check(w.trees.filter(([x,z])=>Math.hypot(x-a,z-b)<.01).length===1,'plan tree',a,b)
  check(!w.walk(a,b,BODY),'tree collision',a,b)
 }
 // 第一实验楼的首层外廊隔着铁杆可以望见街道，玻璃只在内侧房间。
 const lab=w.buildings.find(q=>q.id==='lab1')
 // 前坪暂时与四周校道同高，门廊和升旗台自身的踏步保留。
 const soles=shoeFloor(w)
 for(const [x,z] of [[53.13,29],[53.95,57.2],[54.1,29],[54.1,57.2],[78,34],[105,18],[111.5,39]]){
  assert.equal(w.height(x,z),0)
  assert(Math.abs(soles(x,z,0)-(x<labCourt.west?.079:.118))<.001)
 }
 for(const [x,z] of [[62.2,69],[113,19],[115.6,43],[116,11],[57,15.68]])
  assert.equal(w.height(x,z),0)
 for(const [x,z]of [[59.4,53.5],[71.9,48.6],[87.7,45.9],[95.6,28.5],[106.4,36.3],[108,19],[99.8,43.4]]){
  assert(w.trees.some(([u,v])=>Math.hypot(u-x,v-z)<.01))
  assert(Math.abs(soles(x,z,0)-.134)<.001,'树池露出砖面')
 }
 assert.equal(lab.y(0),.173)
 assert(Math.abs(lab.y(3)-11.693)<.001)
 assert(Math.abs(w.zones.find(o=>o.id==='lab1').p[1]-2*lab.H)<.001)
 for(const [x,z] of [[55.46,28.02],[55.64,32.78],[76.6,34.4],[92.25,44.83]])
  assert(w.walk(x,z,BODY),'一实广场移除管框及立脚')
 traverse([[56.9,27],[56.9,36]],'一实前坪纵向穿行')
 traverse([[77,31.78],[55.1,31.78]],'一实前坪横向穿行')
 assert(!w.walk(103.65,14.69,BODY),'花坛移到一实验楼后')
 const angle=Math.atan((labWalkEdge(40)-labWalkEdge(10))/30)
 assert(Math.abs((labWalkEdge(27,1)-labWalkEdge(27))*Math.cos(angle)-2.16)<.001)
 for(const fraction of [.14,.5,.86]){
  traverse([[labWalkEdge(1,fraction),1],[labWalkEdge(46,fraction),46]],'旗台西侧小路直通主干道')
  for(let z=5.1;z<44;z+=.19){
   const x=labWalkEdge(z,fraction)
   assert.equal(w.height(x,z),0)
   assert(Math.abs(soles(x,z,0)-.092)<.001,'步道中间不应有断口或草皮 '+x+','+z)
  }
 }
 const walk=w.plan.find(o=>o.w===labWalkWidth&&o.pts?.[0]?.[1]===4.92)
 assert(walk&&walk.pts[1][1]>46,'步道与两条横路在地图上相连')
 traverse([[53,lab.hall],[55,lab.hall]],'西侧小门踏步',.27)
 traverse([[53.13,30],[56,30]],'西侧校道齐平进入前坪',.005)
 traverse([[52.5,70.43],[58.8,69.57],[64,68.43]],'一实广场西南角双向平走',.001)
 for(let i=0;i<=20;i++){
  const x=labCourt.west+i*.4,z=70.22-i*.074
  assert.equal(w.height(x,z),0,'西南角无坡 '+x)
  assert(Math.abs(soles(x,z,0)-.082)<.001,'车道铺面连续 '+x)
 }
 traverse([[90,62],[90,46]],'南侧平接',.001)
 traverse([[114,31],[110,31]],'东侧树池支路',.001)
 const frontage=(z,d=0.2)=>([[x,y,t]])=>x>lab.left&&x<77.1&&y>1.14&&y<3.76&&Math.abs(t-z)<d
 const panels=[...w.batches['box:glass'],...w.batches['box:lampglass']]
 assert.equal(panels.filter(frontage(lab.F,.52)).length,0)
 const hall=lab.levels[0].rooms[0]
 assert.equal(hall.label,'食堂')
 assert.deepEqual(hall.doors,[55.47,62.98,70.61,72.11,78.79])
 traverse([[lab.left+.6,hall.cz],[hall.r-1.5,hall.cz]],'一实验楼食堂东西贯通')
 for(const u of hall.doors)traverse([[u,lab.hall],[u,lab.front-.92]],'一楼食堂入口')
 for(const [u] of hall.windows)assert(!w.walk(u,lab.front,BODY),'内窗不可穿墙')
 for(const b of w.buildings.filter(b=>b.lab))for(const l of b.levels){
  for(const r of l.rooms){
   for(const slot of r.slots){
    const code=byCode(r.ref.slice(0,-1)+(slot+1)),p=arrive(w,code),door=arrive(w,code,true)
    assert.equal(inspectFloor(w,p.vx,p.vz,p.fy)?.r,r)
    assert(route3(w,[door.vx,door.vz,door.fy],[p.vx,p.vz,p.fy]),'按编号从门口进入 '+code.id)
   }
   for(const pos of r.doors){
    const across=r.endRoom?[[r.l-1,pos],[r.l+1,pos]]:[[pos,b.hall],[pos,b.front-.99]]
    for(let j=0;j<=24;j++){
     const [a,c]=across,u=a[0]+(c[0]-a[0])*j/24,v=a[1]+(c[1]-a[1])*j/24
     assert.equal(stepY(w,u,v,l.y,BODY),l.y,'门洞净宽 '+r.ref+' '+pos)
    }
   }
  }
  if(b===lab){
   const [office,room]=l.rooms.slice(-2)
   assert.equal(office.label,'办公室')
   assert.equal(office.windows.length,1)
   assert.equal(office.doors.length,1)
   assert.equal(room.label,l.f?'大教室':'打印室')
   assert.deepEqual(room.doors,[b.hall])
   if(l.f){
    const p=arrive(w,byCode(room.ref))
    assert(p.vx>room.r-1.4&&p.tx<room.l+.4,'大教室从后排朝西看')
    const mid=room.cz-.465
    for(let i=0;i<10;i++)for(const dz of [-3.52,-2.844,-1.488,-.812,.812,1.488,2.844,3.52]){
     const x=room.l+2.36+i*(room.w-4.6)/9
     for(const dx of [0,.43])assert.equal(stepY(w,x+dx,mid+dz,l.y,.1),null,'桌板和椅背占位')
    }
    for(let x=room.l+.1;x<room.r-.48;x+=.13){
     assert.equal(stepY(w,x,b.hall,l.y,BODY),l.y,'大教室南侧留出穿行线')
     if(x>room.l+1.95)for(const dz of [-2.166,0,2.166])assert.equal(stepY(w,x,mid+dz,l.y,BODY),l.y,'三条组间走道')
    }
   }
   for(const d of [-.54,.54])assert.equal(stepY(w,room.l,b.hall+d,l.y,BODY),l.y,'西向宽门 '+d)
   for(const z of [room.cz,b.front-.5,b.F-.13])assert.equal(stepY(w,room.l,z,l.y,BODY),null)
  }
 }
 const outerBay=frontage(lab.F)
 const bars=w.batches['box:metal'].filter(row=>outerBay(row)&&row[1][1]>2.4)
 assert(bars.length>120&&bars.every(([,size])=>size[0]<.04))
 assert.equal(w.batches['magnolia:petal'].length,1375)
 const tender=w.batches['glossLeaf:petal'].filter(([[x,y,z]])=>Math.hypot(x-tallMagnolia[0],z-tallMagnolia[1])<5.5&&y>4.7)
 assert(tender.length>50&&tender.length<220)
 assert(w.batches['osmanthus:petal'].length>360)
 function pass(x,start,end,title,y0=floorY(w,x,start)){
  let y=y0,N=Math.ceil(Math.abs(end-start)/.074)
  for(let i=0;i<=N;i++){
   let z=start+(end-start)*i/N
   const p=stepY(w,x,z,y,BODY)
   if(p==null||Math.abs(p-y)>.249||Math.abs(p-y0)>.34){let bars=w.obs.filter(o=>Math.abs(x-o.x)<o.w+BODY&&Math.abs(z-o.z)<o.d+BODY).map(o=>[o.x,o.z,o.w,o.d,o.b,o.h].map(v=>+v.toFixed(3)))
    failures.push([title,'blocked',x,z,y,p,JSON.stringify(bars)]);return}
   y=p
  }
 }
 // 按步行的碰撞半径双向试走，不只比较模型和地图上的端点。
 function traverse(pts,title,limit=.26){
  for(const path of [pts,pts.slice().reverse()]){
   let y=path[0][2]??floorY(w,...path[0])
   for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z,n=Math.ceil(Math.hypot(dx,dz)/.1)
    for(let k=1;k<=n;k++){
     const u=x+dx*k/n,v=z+dz*k/n,h=stepY(w,u,v,y,BODY)
     if(h==null||Math.abs(h-y)>limit){failures.push([title,u,v,y,h,...w.obs.filter(o=>Math.abs(u-o.x)<o.w+BODY&&Math.abs(v-o.z)<o.d+BODY)]);return}
     y=h
    }
   }
  }
 }
 // 砖径的三个出口均可双向走到，四条横道和通向亭子的车道不被树池占用。
 traverse([[-4,8.23],[-9.46,10.47],[-12.52,12.61],[-15.51,13.89],[-17.07,15.94],[-18.97,19.33],[-20.85,20.84],[-23.13,21.16],[-25.17,19.42]],'从萤竹楼横道到图书馆东北角')
 traverse([[-23.68,4.2],[-23.62,7.74],[-22.07,9.62],[-20.06,11.49],[-17.98,12.84],[-15.51,13.89]],'两方池中间进林下')
 traverse([[-23.62,7.74],[-23.47,10.13],[-23.14,12.23],[-23.67,14.96]],'林下接东组景石')
 for(const x of [-8.25,-4,-1.42])traverse([[x,-17],[x,51]],'萤竹楼向南到亭旁校道')
 for(const z of [-4.1,0,4.1])traverse([[-18,z],[11,z]],'怀朴大道穿过路口')
 traverse([[-3,12],[5,12]],'方池中间进入林下')
 for(const [x,z] of [[-10.71,15.26],[-12.16,7.63],[-12.36,27.18],[-14.24,34.7],[8.25,6.78],[2.87,17.06]]){
  assert(w.trees.some(([u,v])=>Math.hypot(x-u,z-v)<.03),'图书馆、综合楼之间的树位 '+x)
  assert(!w.walk(x,z,BODY),'不能穿过树干')
 }
 assert(!w.walk(3.44,19.27,BODY),'综合楼角小屋阻挡')
 assert.equal(oldCourt.drop,1)
 assert.equal(oldCourt.steps,4)
 // 球场低于校外一米。检查渲染层的长路段，单测落脚高度看不到穿入球架的路面。
 for(const [[x,y,z],[width,height,depth],,angle] of w.batches['box:asphalt']){
  if(y+height/2<-.8)continue
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let dz=oldCourt.north+.25;dz<oldCourt.south-oldCourt.run;dz+=.5){
   for(const dx of [-147.5,-146,-144.9,-143]){
    const u=(dx-x)*c-(dz-z)*s,v=(dx-x)*s+(dz-z)*c
    assert(Math.abs(u)>width/2||Math.abs(v)>depth/2,'高处车道侵入篮球场西沿 '+[dx,dz])
   }
  }
 }
 for(let i=0;i<5;i++){
  const z=-49.7-i*17.78
  assert.equal(w.height(-144.876,z),-1)
  traverse([[-143.26,z-4],[-143.26,z+4]],'旧球架前场地连续')
 }
 for(const z of washFlights){
  const x=oldCourt.west,v=z-Math.sign(z-courtWash.z)*1.16
  for(let j=0;j<=4;j++)assert.equal(w.height(x+(j+.5)*oldCourt.run/4,v)+j/4,0)
  traverse([[x+3,v],[x-5,v]],'篮球场至公厕檐下')
  assert(!w.walk(courtWash.x,z,BODY))
  assert(!w.walk(courtWash.x+courtWash.depth/2+2.61,2*z-v,BODY),'外侧折墙')
  traverse([[x-5,v],[x+3,v]],'公厕檐下返回篮球场')
  assert(route3(w,[x-5,v],[x+3,v]))
  assert(route3(w,[x+3,v],[x-5,v]),'公厕前台阶可双向通行')
 }
 assert.equal(w.signs.filter(q=>q.t==='公厕'&&q.part.includes('篮球场')).length,2)
 for(const [x,z] of [[-120,-80],[-115,-127],[-115,-139],[-117,-158],[-93.78,-138.98],[-92.4,-156],[trackSite.x,trackSite.z]])assert(Math.abs(ground(x,z,'old')+1)<1e-8)
 for(const z of [-123,-96,-82,-44,-35]){
  const x=courtEast(z)
  traverse([[x+1,z],[x-3,z]],'court east')
  for(let j=0;j<=4;j++)assert.equal(w.height(x-(j+.5)*oldCourt.run/4,z)+j/4,0)
 }
 for(const x of [-145,-121,-99])traverse([[x,-29],[x,-36]],'court south')
 traverse(trackRoad,'corner slope',.025)
 traverse([[-92,-124],[-113,-131],[-109,-142]],'level court link',.001)
 // 站在乒乓区朝南看，左低右高的肋木在东，双杠另靠近篮球场。
 assert.deepEqual(frames.map(p=>p.id),['ladder','monkey','single','pair','parallel'])
 const [low,over,bar,pair,parallel]=frames
 assert(low.x>over.x&&over.x>bar.x&&bar.x>pair.x)
 assert(parallel.z>low.z+2.6)
 for(const {x,z} of frames)assert(x>-131.32&&x<-101.46&&z>-138.65&&z<-130.17)
 const post=(x,z)=>w.obs.some(o=>Math.abs(o.x-x)<.0001&&Math.abs(o.z-z)<.0001&&o.w<.066)
 for(const [x,z,h]of [[low.x+1.57,low.z,2.19],[low.x-1.57,low.z,3.14],[bar.x-.87,bar.z,2.315],[pair.x+1.78,pair.z,2.49],[pair.x-1.78,pair.z,1.989]]){
  assert(post(x,z)&&w.obs.some(o=>Math.abs(o.x-x)<.001&&Math.abs(o.z-z)<.001&&Math.abs(o.h-(h-oldCourt.drop+.126))<.001))
 }
 for(const u of [-1,1])for(const v of [-1,1]){
  assert(post(over.x+u*2.05,over.z+v*.551))
  assert(post(parallel.x+u*.86,parallel.z+v*.3))
 }
 assert(!w.walk(low.x+.62,low.z,BODY))
 traverse([[-130.9,-133.34],[-102,-133.34]],'两排器械间')
 for(const p of [over,bar,pair])pass(p.x+.52,-136.7,-133.41,'平梯和单杠下')
 // 校友圈出的墙段在食堂后相交。禁止从地图落到墙或台顶。

 const b=brickHouse
 assert(bankLine.includes(fortLine.at(-1)))
 for(const points of [fortLine,bankLine])for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],steps=Math.ceil(Math.hypot(u-x,v-z)*10)
  for(let k=0;k<=steps;k++){
   const xx=x+(u-x)*k/steps,zz=z+(v-z)*k/steps
   check(w.solid(xx,zz,.14),'closed wall',xx,zz)
   if(points===bankLine)check(w.solid(xx,zz,.14,parapet-.002),'continuous top',xx,zz)
  }
 }
 for(let dx=-4;dx<=4;dx+=.5)for(let dz=-7.5;dz<=7.5;dz+=.5){
  assert(!w.walk(b.x+dx,b.z+dz,BODY))
  assert.equal(stepY(w,b.x+dx,b.z+dz,0,BODY),null)
  if(fortSurface(w,b.x+dx,b.z+dz)==null)assert.equal(stepY(w,b.x+dx,b.z+dz,flight.deck,BODY),null)
 }
 assert.equal(w.signs.filter(q=>q.t==='禁止攀登').length,1)
 const {edge,start,back,out,knee,center,turn,shelf,top,deck}=flight
 for(const ofs of [-.81,0,.81]){
  const p=fortPoint(center+ofs,start+1.3)
  const q=fortPoint(top-.47,turn+ofs,deck)
  const path=[p,fortPoint(center+ofs,turn+ofs,shelf),q]
  traverse(path,'烽火台两跑砖阶')
  const planned=route3(w,p,q)
  assert(planned&&planned.length>=6)
  traverse(planned,'沿阶上行和返回')
  for(const point of planned){
   const down=route3(w,point,stairBase)
   const up=route3(w,point,summit)
   assert(up&&down)
   traverse(down,'从半途下台阶')
   traverse(up,'从半途登台')
  }
  assert(atSummit(w,{x:q[0],z:q[1],level:deck}))
  assert(!atSummit(w,{x:q[0],z:q[1],level:0}))
 }
 for(let j=1;j<=26;j++){
   const z=start-(start-knee)*j/26,h=shelf*j/26
   assert.equal(stepY(w,...fortPoint(edge-.08,z,h),BODY),null)
   assert.equal(stepY(w,...fortPoint(out-.17,z,h),BODY),null)
   assert.equal(stepY(w,...fortPoint(center,z,deck),BODY),null)
 }
 for(let x=top;x<edge;x+=.12){
  const h=fortSurface(w,...fortPoint(x,turn))
  assert.equal(stepY(w,...fortPoint(x,back-.1,h),BODY),null)
  assert.equal(stepY(w,...fortPoint(x,knee+.1,h),BODY),null)
 }
 // 0897、0900 的垂直视角把东侧树冠和台面分开。
 assert(!w.trees.some(([x,z])=>Math.abs(x-b.x)<b.width/2&&Math.abs(z-b.z)<b.depth/2),'台面没有树干')
 assert(w.trees.some(([x,z])=>x>b.x+6&&x<b.x+15&&z>b.z&&z<b.z+8),'院墙边的树在台东侧')
 {
  const N=southCourt.z-southCourt.depth/2,T=southCourt.x-libraryStairs.west
  const strips=w.signs.filter(s=>s.font==='copybook')
  assert.equal(new Set(strips.map(s=>s.part)).size,3,'西墙、北窗、西梯均有字帖')
  for(const s of strips){
   assert(s.t.length%4===0&&s.caption&&s.p[1]-s.h/2>desk.top&&s.p[1]+s.h/2<1.91)
   const [x,,z]=s.p
   if(Math.abs(Math.cos(s.a))>.9)assert(Math.abs(z-N+.103)<.001)
   else assert(Math.min(Math.abs(x-desk.x+.103),Math.abs(x-T+.103))<.001)
  }
  const stones=w.writing.filter(s=>s.water)
  assert.deepEqual(stones.map(s=>s.number).sort((a,b)=>a-b),Array.from({length:14},(_,i)=>i+1))
  for(const {p:[x,,z],number,a} of stones){
   if(number<=6)assert(Math.abs(x-desk.x+.386)<.001&&Math.abs(z-desk.z-.085-(number-3.5)*desk.w/6)<.001)
   assert(w.solid(x,z,.01)&&w.walk(x+1.28*Math.sin(a),z+1.28*Math.cos(a),BODY),'水写台 '+number+' 号可走近')
  }
  assert(w.solid(T+.12,N-2,.01),'字帖后面是梯间')
  traverse([[desk.x-1.53,desk.z+5.6],[desk.x-1.53,N-1.53],[T-1.53,N-1.53],[T-1.53,N-libraryStairs.westRun-.51]],'从图书馆西墙沿水写台绕过屋角')
  traverse([[T-1.53,N-libraryStairs.westRun-.51],[T-1.53,18.81],[southCourt.x,18.81]],'经西梯与景石之间通往拱门')
 }
 for(let z=desk.z-5.6;z<=desk.z+5.6;z+=.1){
  assert(w.solid(desk.x-.61,z,.01))
  assert(w.walk(desk.x-1.53,z,BODY))
 }

 check(!w.steps.some(({p:[x,z]})=>x>b.x&&x<b.x+20&&Math.abs(z-b.z-4)<2.8),'no stair at bastion')
 // 西舞台只从两侧短梯上，正面是连续台沿。
 const stagePoint=(u,v)=>{
  const c=Math.cos(trackSite.angle),s=Math.sin(trackSite.angle)
  return [trackSite.x+(v-47)*c-u*s,trackSite.z-(v-47)*s-u*c]
 }
 for(const side of [-1,1]){
  traverse([stagePoint(side*10.4,3.75),stagePoint(side*6,3.75),stagePoint(0,0)],'舞台侧梯')
  assert(!w.walk(...stagePoint(side*9.7,0),BODY),'舞台附房')
  traverse([stagePoint(side*12.15,-4.28),stagePoint(side*6.7,-4.28),stagePoint(0,0)],'舞台后侧出口')
  assert(!w.walk(...stagePoint(side*5,5.38),BODY),'舞台正面')
 }
 assert(Math.abs(w.height(...stagePoint(0,0))-.01)<.001)
 assert(!w.signs.some(s=>s.part==='田径场西侧 · 舞台'))
 assert(!w.walk(...stagePoint(0,-7),BODY),'台后低屋')
 traverse([stagePoint(-12,-10),stagePoint(12,-10)],'台后水泥地')
 for(const u of [-42,-20,0,20,42]){
  assert(!w.walk(...bendPoint(u),BODY),'住宅后墙不能穿越')
  assert(inside(oldEdge,...bendPoint(u,1))&&!inside(oldEdge,...bendPoint(u,-1)))
 }
 for(let i=1;i<trackWest.length;i++){
  const a=trackWest[i-1],b=trackWest[i]
  assert(!w.walk((a[0]+b[0])/2,(a[1]+b[1])/2,BODY),'西侧巷道与球场之间有墙')
 }
 const blueTables=w.plan.filter(p=>p.layer===3.3&&p.w===1.525)
 assert.equal(blueTables.length,20)
 for(const {x:[x,z]} of blueTables)assert(!w.walk(x,z,BODY))
 traverse([[-124.9,-142],[-124.9,-169]],'乒乓台东西排之间')
 traverse([[-128,-149],[-102,-149]],'乒乓台南北排之间')
 // v3.2.18 常设校史墙覆盖原终点。绕过北端，沿现有路面走到城上路。
 assert(!w.walk(192,-45,BODY),'校史墙北端不可穿行')
 traverse([...riverDeck.slice(1),[126,-60],[140,-56.7],[165,-51],[189,-49],[195,-49],[199,-48],[201,-42]],'river wall and ramp',.1)
 // 东门纪念墙常设，从临河的一端绕到墙前，旧终点落在墙体里面。
 assert(w.solid(192,-45,BODY),'纪念墙日常也有碰撞')
 traverse([...riverDeck.slice(1),[126,-60],[140,-56.7],[165,-51],[189,-48.2],[194,-48.2],[194,-45]],'river wall and ramp',.1)
 for(const v of [65,70,75])for(const u of [30,34,39]){
  const {x,z,angle}=trackSite,c=Math.cos(angle),s=Math.sin(angle)
  assert.equal(ground(x+u*c+v*s,z-u*s+v*c,'old'),-1,'沙坑与东直道齐平')
 }
 assert.equal(w.height(...riverDeck[3])-w.height(trackSite.x,trackSite.z),3)
 check(w.obs.some(o=>Math.abs(o.h-1.51)<.001&&Math.abs(o.x-historicBank[0][0])<5),'historic riverside wall')
 traverse([[-16,-57.32],[-16,-80]],'dorm gate')
 const {dormK:K,dormL:L,dormM:M,dormN:N}=oldHalls
 assert.equal(N.z,K.z)
 assert.equal(M.floors,5)
 assert.equal(w.batches['box:cream'].filter(([[x,y,z],[width]])=>Math.abs(y-17.33)<.01&&Math.abs(width-5.62)<.01&&Math.abs(z-29.84)<.01).length,2,'图书馆屋面有两处独立白色构筑物')
 assert(!w.walk(M.x+M.width/2-8.5,M.z+M.depth/2+.42,BODY),'沿河排竖向窗带')
 for(const b of [K,L]){
  assert(!w.walk(dormAxis+2.11,b.z+b.depth/2+1.19,BODY),'宿舍门檐柱脚')
  assert(w.walk(dormAxis,b.z+b.depth/2+1.19,BODY),'门檐下穿堂')
 }
 assert.equal(byCode('M506').f,5)
 assert(Math.abs(L.z-K.z-21.3)<.1&&Math.abs(K.z-M.z-15.7)<.1)
 const lastDoor=M.z+1.9
 for(const x of [dormAxis,dormAxis-.74,dormAxis+.74])traverse([[x,96],[x,lastDoor]],'south gate to last dorm')
 for(const z of [-85.6,-83.84,-81,-79.9,-77.8])traverse([[-36,z],[-24,z]],'open dorm courtyard')
 const end=dimensions.li.z-dimensions.li.depth/2
 const lane=w.batches['box:asphalt'].find(([[x,,z],[width,,depth],,angle])=>
  !angle&&x===dormAxis&&width>=7&&z-depth/2<=diningFront+.001&&z+depth/2>=end-.001)
 assert(lane,'宿舍院门至丽泽楼须连续铺设沥青')
 assert(!w.walk(-27.35,-29,BODY),'丽泽北院白色小屋')
 {
  const {x:bx0,z:bz0,side,base,rise}=courtBanyan
  assert(w.trees.some(([x,z,r])=>x===bx0&&z===bz0&&r>12)&&w.trees.some(([x])=>x===-50.1))
  assert.equal(rise,.5)
  assert.equal(side,6.6)
  for(const k of [-1,1])for(const s of [-1,1]){
   const x=bx0+k*(side/2-.11),z=bz0+s*(side/2-.11)
   assert(!w.walk(x,z,BODY)&&Math.abs(soles(x,z,base+rise)-(base+.5))<.001,'方坛四角碰撞和压顶高度')
  }
  assert(w.walk(-73.32,-54.95,BODY),'旧圆池处让出宿舍横路白线')
  traverse([[-85,-57.32],[-58,-57.32]],'宿舍墙前横路到球场')
  for(const x of [-86.65,-84.6,-82.95])traverse([[x,-61],[x,-42]],'榕树西侧校道')
  for(const z of [-114.7,-106.6,-98.1,-89.2,-80.8,-72.1,-60.1,-51.4,-42.865,-34.261])
   assert(w.trees.some(([x,v])=>Math.abs(v-z)<.01&&Math.abs(x-courtRowX(z))<.01),'台阶东侧单排树 '+z)
 }
 traverse([[-58,-52],[-69,-52]],'宿舍路边两排花池间留出走道')
 assert(!w.walk(-31.38,100.26,BODY),'建桂街对面住宅不能穿入')
 traverse([[-24.9,-23.4],[-24.9,-34.6]],'白屋东侧草坪')
 for(const x of [-9.1,-23.9,-32.18])assert(w.trees.some(([u,z])=>Math.abs(x-u)<.02&&z< -48&&z> -55),'东侧方穴树位 '+x)
 for(const x of [dormAxis-2.95,dormAxis+2.95])traverse([[x,-54.5],[x,-22.53]],'丽泽后墙到宿舍路口的两侧净宽')
 assert(Math.abs(dormFront+.245/2-diningFront)<.001)
 traverse([[-68,-99.8],[-35,-99.8]],'riverside dorm gap')
 traverse([[-73,-57.32],[8,-57.32]],'outside dorm wall')
 const side=diningFront-gateHouse.depth/2
 traverse([[-16.64,-57.32],[-16.64,side+.76],[-10,side+.76],[-4,side]],'gate house side door')
 traverse([[-16.64,-63.6],[-17.5,-68.45],[-6,-69.15],[-6,diningWestZ],[7.414,diningWestZ],[7.414,queueZ],[41.98,queueZ]],'courtyard to dining west door and north aisle')
 const towers=w.buildings.find(q=>q.id==='lab2')
 for(const x of [towers.left+.09,towers.right-.09]){
  for(let z=towers.front;z<towers.F+1.7;z+=.08)assert(!w.walk(x,z,BODY),'二实一层东西廊端封至外墙')
 }
 traverse([[towers.left+.68,towers.hall],[towers.right-.68,towers.hall]],'二实一楼廊内贯通')
 for(const s of towers.stairs){
  const p=stairFlight(towers,s,0)
  assert.equal(p[2][1],p[3][1])
  assert((p[3][0]-p[2][0])*s.dir>3&&p[3][2]>p[2][2],'二实首跑从短廊朝山墙上')
  assert.equal(p[6][1],p[7][1])
  assert((p[7][0]-p[6][0])*s.dir< -3&&p[7][2]>p[6][2],'圆窗前回梯折返')
  assert.equal(stepY(w,p[3][0],towers.F+.012,p[3][2],BODY),null,'梯间背墙封闭')
  traverse(p,'二实短廊、两跑和半层平台')
 }
 assert(w.trees.some(([x,z,r])=>Math.hypot(x+153.32,z+1.24)<.1&&r>7),'光华楼路口的老樟')
 assert(w.trees.filter(([x,z])=>x< -154&&z> -35&&z<12).length>=8,'光华楼西侧保留林带')
 assert(!w.walk(-152.2,-1,BODY)&&w.clear([-149,0],[-123,0],BODY),'路止于树池，东侧车道畅通')
 const eat=w.buildings.find(q=>q.dining),outdoor=stairFlight(eat,eat.stairs[0],0)
 assert.equal(eat.n,4)
 assert.equal(eat.levels.length,4)
 assert(Math.abs(eat.y(eat.n)-16.44)<.001)
 assert(!byCode('J401').legacy&&byCode('J501').legacy,'旧五楼索引只读兼容')
 const northeast=eat.stairs[1]
 assert(!eat.levels[0].cells.includes(northeast),'底层蓝棚铁门不作入口')
 assert(eat.levels.slice(1).every(l=>l.cells.includes(northeast)))
 for(let f=1;f<eat.n-1;f++){
  const path=stairFlight(eat,northeast,f)
  assert(path[1][0]<path[6][0]&&path[1][1]<path[2][1],'从北侧廊口向南上，外跑折回向北')
  traverse(path,'食堂东北梯上行')
  traverse(path.slice().reverse(),'食堂东北梯下行')
  const q=route3(w,[42.72,northeast.approach,eat.y(f)],[42.72,northeast.approach,eat.y(f+1)])
  assert(q&&q.every(([x])=>x>40),'在东廊上楼应走东北梯')
  traverse(q,'东廊经转角平台上楼')
 }
 const byYard=[[-2,-70.2],[3.27,-70.2],...outdoor]
 traverse(byYard,'从宿舍院直上食堂二楼')
 traverse(byYard.slice().reverse(),'室外梯下到宿舍院')
 assert(w.walk(2.18,diningWestZ,BODY)&&!w.walk(6.55,diningWestZ+2.66,BODY),'西门外敞开、楼梯内墙封闭')
 assert(!w.walk(5.39,eat.B+.08,BODY)&&w.walk(3.27,eat.B-.06,BODY),'东侧回梯下是小间，西跑前落脚')
 for(let f=0;f<eat.n-1;f++){
  const flight=stairFlight(eat,eat.stairs[0],f)
  assert(flight[0][0]<eat.stairs[0].x&&flight.at(-1)[0]>eat.stairs[0].x,'西门望南右上左回')
  traverse(flight,'食堂逐层右上左回 '+f)
 }
 for(let f=1;f<eat.n;f++){
  const y=eat.y(f),pt=(x,z)=>[x,z,y]
  const path=[pt(.61,-72),pt(3.15,-72),pt(3.15,eat.hall),pt(8,eat.hall),pt(8,-68.93),pt(45.7,-68.93),pt(45.7,-81.49),pt(42.7,-81.49),pt(42.7,-89.47)]
  traverse(path,'西弧廊经横廊到东侧折角 '+f)
  assert(route3(w,path[0],path.at(-1)),'食堂外廊自动寻路 '+f)
  for(const [x,z] of [[-.13,-74.989],[.04,-78.1],[.65,-67.91],[45.1,-85.5],[43.91,-87]])
   assert.equal(stepY(w,x,z,y,BODY),null,'避免穿过弧廊柱、栏板或折角 '+[f,x,z])
  assert.equal(stepY(w,9.24,-70.05,y,BODY),null,'原来横廊的假门已经封闭')
  if(f===1){
   const shop=[pt(5.39,eat.hall),pt(3.08,eat.hall),pt(3.08,diningWestZ),pt(9.24,diningWestZ)]
   traverse(shop,'从弧廊经过卷帘门到收银台前')
   traverse(shop.slice().reverse(),'从小卖部返回楼梯')
  }else assert.equal(stepY(w,4.29,diningWestZ,y,BODY),null,'仅二层西墙可进店')
  if(f>1)traverse([pt(3.26,-85),pt(5.34,-85)],'西侧退入的柱廊')
 }
 assert.equal(stepY(w,5.39,eat.B+.22,eat.y(0),BODY),null,'一层不能穿过梯下小间')
 assert.equal(stepY(w,3.27,eat.B+.22,eat.y(eat.n-1),BODY),null,'顶层栏杆阻挡')
 assert(w.walk(.07,-76.53,BODY)&&!w.walk(.07,-78.9,BODY),'长房与圆柱之间留出空隙')
 assert(Math.abs(eat.B-diningWestZ-3.1015)<.001,'首级与南柱对齐')
 check(!w.walk(2.18,-86.95,BODY),'former west entrance closed by facade')
 for(const s of [-1,1])assert(!w.walk(-.13,diningWestZ+s*3.1015,BODY),'食堂西门圆柱')
 for(const dz of [-1.45,0,1.45])traverse([[-4,diningWestZ+dz],[7,diningWestZ+dz]],'west entrance clearance')
 for(let x=-19.8;x<=-13.04;x+=.2)check(w.clear([x,-58],[x,-64.6],BODY),'open beside gate house',x)
 for(let x=-12.5;x<=2.2;x+=.1)check(!w.clear([x,-58],[x,-64.6],BODY),'gap beside gate house',x)
 check(!w.walk(-12.52,side-.79,BODY),'west window of gate house')
 traverse([[-71,dormFront-1.22],[-30,dormFront-1.22]],'inside dorm wall')
 check(!w.walk(-33,dormFront,BODY)&&!w.walk(-52,dormFront,BODY),'solid dorm walls')
 check(!w.walk(-76,-90,BODY)&&!w.walk(-24,dormFront,BODY),'dorm perimeter')
 assert(w.trees.some(([x,z])=>Math.hypot(x-yardLawn.x,z-yardLawn.z)<.1),'宿舍圆池中心保留树干')
 assert(w.trees.some(([x,z,c])=>x===yardLawn.x&&z===yardLawn.z&&c>7),'院心樟树恢复高冠')
 for(const [u,v] of [[-44,-143],[-38,-150],[-26,-149],[-18,-143],[-14,-134],[-9,-143],[-5,-128],[1,-136],[7,-126],[10,-134],[15,-120]])
  assert(w.trees.some(([x,z,c])=>x===u&&z===v&&c>1.5&&c<3.25),'南弯保留疏枝树形 '+[u,v])
 for(const [x,z] of [[-29.43,6.59],[-28.52,6.62],[-20.26,15.05]])assert(!w.walk(x,z,BODY),'灯杆和景石 '+[x,z])
 assert(!w.walk(yardLawn.x+1,yardLawn.z,BODY),'树池不穿行')
 for(let x=gateHouse.east-.25;x<6.49;x+=.1)
  assert(!w.walk(x,diningFront,BODY),'小屋东端与卷帘门连续封闭')
 traverse([[-12,-60.8],[.5,-60.8],[2.2,-60.25],[8,-60.25]],'展板和卷帘门前通行')
 for(const [x,z] of [[185,.22],[184.16,5.92],[175.8,5.49],[163.3,4.36],[159.4,3.91],[148.52,2.96]])
  assert(!w.walk(x,z,BODY),'东门折墙需连实 '+x)
 for(let z=3;z<5;z+=.08)assert(!w.walk(148.47,z,BODY),'青瓦墙接到楼角')
 for(let x=148.5;x<183.4;x+=.2)assert(!w.walk(x,10,BODY),'西端与主楼一体')
 assert(w.walk(169,3.49,BODY)&&w.walk(151,1.77,BODY),'青瓦墙前通行')
 assert.equal(southFrames.length,10)
 for(const {x,z,id} of southFrames){
  assert(Math.abs(z-53.03+(x-82.5)*Math.tan(.204))<.002,'十组器材共用一条轴线')
  assert.equal(w.height(x,z),labCourt.rise,'器材须在广场上')
  assert(Math.abs(soles(x,z,0)-.118)<.001,'器材需落在广场砖面')
  const u=id==='monkey'?2.05:id==='parallel'?.86:id==='pair'?1.78:.87,v=id==='monkey'?.551:id==='parallel'?.3:0
  assert(!w.walk(x+u*Math.cos(.204)+v*Math.sin(.204),z-u*Math.sin(.204)+v*Math.cos(.204),BODY),'榕树下器材立柱')
 }
 for(const d of [-1.3,1.3])traverse([[58.4,53.03+24.1*Math.tan(.204)+d],[109,53.03-26.5*Math.tan(.204)+d]],'单排器材两侧通行')
 traverse([[82.5,60.5],[82.5,31.4]],'器材中间留口直达雨棚')
 traverse([[52.5,70.43],[58.8,69.57],[87.49,63.28],[116.9,58.33],[127.8,58.1]],'南墙车道全段通行')
 for(const [x,z] of [[65,68.21],[85,63.83],[101,60.99],[114,58.82]]){
  assert.equal(w.height(x,z),0)
  assert(Math.abs(soles(x,z,0)-.082)<.001,'南墙内侧是沥青路')
 }
 const [fx,fz]=labCourt.flag
 assert(!w.walk(fx,fz,BODY),'小旗杆有碰撞')
 traverse([[fx+2.67,fz],[fx+.68,fz]],'从东面登小升旗台',.13)
 assert(Math.abs(w.height(fx+.68,fz)-.36)<.001)
 for(const part of ['第二实验楼 · 水城古城墙遗段','水城古城墙 · 烽火台砖阶'])
  assert.equal(w.signs.filter(q=>q.t==='水城古城墙'&&q.part===part).length,1,part)
 assert(!w.walk(-85.68,63.56,BODY)&&!w.walk(-85.75,62.11,BODY),'实验楼遗段及碑座')
 const [[sx,sz],[ex,ez]]=labWallLine
 assert(ez>86&&inside(oldEdge,ex,ez-.01)&&!inside(oldEdge,ex,ez+.01),'古城墙南端接到校界')
 for(let z=64.58;z<=ez;z+=.12){
  const x=sx+(ex-sx)*(z-sz)/(ez-sz)
  assert(!w.walk(x,z,BODY)&&!w.walk(x+.59,z,BODY)&&!w.walk(x-.59,z,BODY),'城墙连续 '+z)
 }
 traverse([[-88.44,64],[-87.4,65.8],[-86.7,70],[-86.47,79.1],[-86.47,84.21]],'沿古城墙西侧走到南校界')
 const bend=Array.from({length:13},(_,j)=>[-71.6-7.4*Math.cos(j*Math.PI/24),54+7.4*Math.sin(j*Math.PI/24)])
 traverse([[-79,42],...bend,[-53,61.4]],'第二实验楼东侧弯道')
 traverse([[-86,53],[-79,54],...bend.slice(1),[-52,61.4]],'第二实验楼南侧转弯')
 traverse([[-88.44,54],[-88.44,64],[-87.4,65.8]],'遗段和车棚之间')
 assert(!w.walk(-71.93,14.37,BODY),'卵石步道旁的景石')
 // 逐字核对题文、顺序、实际红色笔画的高度与刻面方向。不能退回系统字体。
 const chars=[],flat=w.faces.flat
 let lowestInk=Infinity
 for(let j=0;j<flat.co.length;j++){
  if(flat.co[j]==='#a3241d'||flat.co[j]==='#b13022'){
   if(Math.hypot(flat.p[3*j]+16.2,flat.p[3*j+2]-47.8)<1.8)lowestInk=Math.min(lowestInk,flat.p[3*j+1])
  }
 }
 assert(lowestInk>.736&&lowestInk<1.3,'立德树人的末字在砖台上方')
 carvedLine('武漢大學',1.41,1.59,.92,(t,x,y,z,size)=>chars.push({t,x,y,z,size}))
 assert.equal(chars.map(c=>c.t).join(''),'武漢大學')
 assert(!w.signs.some(s=>s.part==='图书馆西北 · 武漢大學题石'))
 const a=Math.PI+.79-.26,c=Math.cos(-.26),s=Math.sin(-.26)
 const ox=-71.63-.71*c-1.49*s,oz=13.74+.71*s-1.49*c
 assert(Math.sin(a)<0&&Math.cos(a)<0)
 for(const [i,ch] of chars.entries()){
  if(i)assert(chars[i-1].y>ch.y)
  let count=0
  for(let k=0;k<flat.co.length;k++){
   if(!['#a3241d','#b13022'].includes(flat.co[k]))continue
   const x=flat.p[k*3]-ox,z=flat.p[k*3+2]-oz
   if(Math.hypot(x,z)>1||Math.abs(flat.p[k*3+1]-ch.y)>ch.size/2)continue
   assert(Math.abs(x*Math.sin(a)+z*Math.cos(a)-ch.z-.006)<.002)
   assert(Math.abs(x*Math.cos(a)-z*Math.sin(a)-ch.x)<ch.size*.54)
   count++
  }
  assert(count>=32,'题石墨迹 '+ch.t)
 }
 for(const [x,z] of [[166,-20.548],[176,-19.48],[185,-19.48],[190,6.2],[191,-27]])check(!w.walk(x,z,BODY),'east walls',x,z)
 for(let i=1;i<gateNorth.length;i++){
  const [a,b]=gateNorth[i-1],[c,d]=gateNorth[i]
  for(let j=0;j<=36;j++)assert(!w.walk(a+(c-a)*j/36,b+(d-b)*j/36,BODY),'东门北墙转角')
 }
 assert(w.walk(190.94,-21.37,BODY),'墙外侧街角')
 const pavement=(key,x,z)=>w.batches['box:'+key].some(([[u,y,v],[width,h,depth],,angle])=>
  !angle&&Math.abs(x-u)<width/2&&Math.abs(z-v)<depth/2&&Math.abs(y+h/2-ground(x,z,'old'))<.18)
 for(const [x,z] of [[-116,-153],[-108,49],[-111.6,20.5],[12,-21.6]])assert(pavement('concrete',x,z),'水泥坪 '+[x,z])
 for(const [x,z] of [[11.75,-44],[50.6,-36]])assert(pavement('asphalt',x,z),'沥青车坪 '+[x,z])
 // 从校道走过原圆树池，沿光华楼直走到西侧。后坪与楼角用同一段柏油路。
 for(const [x,z] of [[-87.389,-24.374],[-92.9,-32.15],[-83.4,-12.3],[-147.52,-31.79],[-124.75,-24.99],[-99.2,-22.6]]){
  assert(pavement('asphalt',x,z)&&w.walk(x,z,BODY),'光华楼转角柏油路 '+[x,z])
  assert(w.plan.some(p=>p.paint==='#fcfbef'&&!p.pts&&Math.abs(x-p.x[0])<p.w/2&&Math.abs(z-p.x[1])<p.d/2),'俯视图补齐光华楼转角 '+[x,z])
 }
 assert(!w.trees.some(([x,z])=>x>oldCourt.corner&&x< -82.09&&z>oldCourt.south&&z< -21),'转角不留树')
 assert(!w.benches.some(b=>Math.hypot(b.x+119.957,b.z+26.03)<1),'光华楼后撤去长椅和坐下点')
 traverse([[-79,-26.03],[-145,-26.03]],'光华楼后原长椅位置双向通行')
 traverse([[-79,-30.88],[-145,-30.88]],'光华楼后沿球场台阶上缘双向通行')
 traverse([[-79,-24.374],[-96,-24.374]],'校道经光华楼树池原址到后坪')
 traverse([[-84.35,-31.6],[-84.35,-10.65]],'沿光华楼东山墙到横道')
 traverse([[-133,20.5],[-90,20.5]],'第二实验楼北面棚下通道')
 const {p:surface,i:indices}=w.faces.asphalt
 const parking=[]
 for(let i=0;i<indices.length;i+=3){
  const ids=indices.slice(i,i+3)
  if(ids.every(k=>Math.abs(surface[k*3+1]-.081)<.001))parking.push(ids.map(k=>[surface[k*3],surface[k*3+2]]))
 }
 for(const p of [[-35.6,60.83],[46.3,60.83],[5.32,50.94],[5.32,70.71]])assert(parking.some(q=>inside(q,...p)),'综合楼车坪 '+p)
 for(let i=0;i<=80;i++)assert(!w.walk(151.3+17.32*i/80,-26.54+7.06*i/80,BODY),'车棚前西段碑墙拉直')
 assert(w.walk(162.6,-19.7,BODY),'原折点让回路面')
 traverse([[169.92,-15.1],[169.92,-21.2]],'north wall passage')
 for(const s of [-1,1])check(!w.walk(dormAxis+s*11.45,89.41,BODY),'south wing',s)
 pass(-75.29,6,20,'景石与路边之间')
 traverse([[158,-5],[172,-6],[186,-9]],'东门青瓦墙前通道')
 for(let j=1;j<eastReturn.length;j++)if(j!==3){
  const [x,z]=eastReturn[j-1],[u,v]=eastReturn[j]
  for(let i=0;i<=50;i++)assert(!w.walk(x+(u-x)*i/50,z+(v-z)*i/50,BODY),'东门临街折墙接缝')
 }
 assert(w.walk(191.8,12.7,BODY)&&w.walk(194.15,13.45,BODY),'折角两侧净空')
 assert(!w.walk(170,12,BODY)&&!w.walk(195.57,2.52,BODY),'凸窗楼及石球')
 traverse([[198,-9],[198,15],[198,23],[198,37]],'城上路石球外侧')
 for(const off of [-2,0,2]){
  const z=parkingGate.z+off,path=[[201,z],[190,z],[153,z],[142,z]]
  traverse(path,'城上路进车门净宽')
  traverse(path.reverse(),'停车院出街')
  check(route3(w,path[0],path.at(-1))&&route3(w,path.at(-1),path[0]),'停车院双向寻路')
 }
 for(const s of [-1,1])assert(!w.walk(parkingGate.x,parkingGate.z+s*parkingGate.span/2,BODY),'车门门柱')
 assert(!w.walk(162,38,BODY)&&!w.walk(177,38,BODY),'南排楼两段均有实体')
 traverse([[195.64,-8],[198,-8],[203,-9]],'东门正面通行')
 for(const [x,z] of [[-53,11.8],[-34,10.5]])assert(w.trees.some(([a,b])=>Math.hypot(a-x,b-z)<.01),'树池内保留原有香樟')
 for(const s of [-1,1]){
  pass(dormAxis+s*4.62,5.7,20,'图书馆北门绿篱内侧')
  assert(!w.walk(dormAxis+s*8.4,10.4,BODY),'北侧花坛碰撞')
 }
 check(!w.plan.some(p=>p.paint==='#fcfbef'&&p.pts?.some(([x,z])=>x> -73&&x< -15&&z< -112&&z> -130)),'unverified dorm back road')
 let count=0
 for(let b of w.buildings)for(let s of b.stairs)if(s.rear){
   count++
   for(let k of [-.22,0,.22]){
    const x=s.x-s.dir*1.06+k
    const stop=b.id==='guang'?b.hall:b.F+1
    if(b.lab)traverse([[x,b.N-4],[x,b.N],[x,stop]],'第一实验楼后阶与雨棚',.21)
    else{
     pass(x,b.N-4,stop,b.id+' rear')
     pass(x,stop,b.N-4,b.id+' return')
    }
   }
   if(b.lab){
    assert.equal(s.dir,1,'从花坛朝南看，首跑贴左墙')
    for(const u of [s.x,s.x+.62,s.x+1.42]){
     assert.equal(stepY(w,u,s.store.front+.24,b.y(0),.25),null,'锁门和实墙挡住杂物间')
     assert.equal(w.walk(u,b.T-.36,.25),false,'地面导航不可横穿储物间')
    }
   }
   const under=s.store?s.store.front-.55:b.T-.7
   for(const d of [-1,0,1])traverse([[s.x+d,b.N-1],[s.x+d,s.store?under:b.T-.36]],b.id+' full opening',.249)
   traverse([[s.x-1.06,under],[s.x+1.06,under]],b.id+' under the landing')
   check(stepY(w,s.x+s.dir,b.T+.49,b.y(0),BODY)==null,b.id,'low stair soffit')
 }
 assert.equal(count,7)
 let li=w.buildings.find(b=>b.id==='li')
 for(const key of ['south','library','li'])assert.equal(w.zones.find(a=>a.id===key).p[0],dormAxis)
 assert(Math.abs(li.levels[0].rooms.find(r=>r.kind==='P').x-dormAxis)<1e-6)
 assert(Math.abs(li.stairs[1].x-li.x-5.70)<.1&&Math.abs(li.stairs[0].x-li.x+5.70)<.1)
 const {porch,merge}=li.lobby,roundY=li.y(0)+merge
 assert(porch.front-li.F>3.5&&porch.front<-5.6,'南穿堂伸出外廊，止于主路边线以内')
 for(let d of [0,-2.694,2.694])pass(li.x+d,li.N-2,porch.front+1,'B103')
 assert(Math.abs(li.lobby.aisle-li.lobby.width/2-li.F)<1e-8&&li.lobby.top===li.F,'首跑北侧和四级顶端都与走廊南沿重合')
 for(const z of [li.hall,li.F-.49]){
  const line=[[li.left+.9,z],[li.right-.9,z]]
  traverse(line,'一层外廊直通东端')
  traverse(line.reverse(),'一层外廊直通西端')
 }
 traverse([[li.x-4.65,porch.front-.9],[li.x+4.65,porch.front-.9]],'平口内侧横穿')
 for(const side of [-1,1])for(const offset of [1.71,4.36])assert.equal(stepY(w,li.x+side*offset,porch.front-porch.recess,homeY,BODY),null,'穿堂拱柱阻挡')
 assert.equal(li.lobby.office,li.front,'丽泽二楼两间办公室之间与外廊等宽')
 assert(Math.abs(li.lobby.width-1.937)<.001,'丽泽两侧梯段加宽到约 1.94 米')
 for(const offset of [-.64,0,.64]){
  const z=li.hall+offset,y=li.y(1)
  traverse([[li.x-8.4,z,y],[li.x+8.4,z,y]],'丽泽二层穿过办公室之间的等宽走廊')
 }
 const round=li.roundOffice,insideOffice=[li.x,round.cz,li.y(1)]
 let offices=0
 for(const b of w.buildings)for(const l of b.levels)for(const r of l.rooms){
  if(r.kind!=='O')continue
  offices++
  const z=r.round?b.F:b===li&&l.f===1&&r.index===2?li.lobby.office:b.front
  const dir=r.round?1:-1,name=b.name+(l.f+1)+'层'+r.label
  assert.equal(stepY(w,r.x,z,l.y,BODY),null,name+'两门间为窗墙')
  for(const side of [-1,1]){
   const x=r.x+side*r.door,point=[x,z+dir*.77,l.y]
   traverse([[x,b.hall,l.y],point],name+(side<0?'前门':'后门'))
   const p=roomPose(b,l.f,r)
   check(route3(w,point,[p.vx,p.vz,l.y]),name+'门内到工位',side)
  }
 }
 assert.equal(offices,12)
 assert.equal(stepY(w,li.x,porch.front-.433,li.y(1),BODY),null,'圆窗前止步')
 assert.equal(stepY(w,li.x,porch.front-1,roundY,BODY),null,'撤去圆窗前的半层平台')
 for(const side of [-1,1])assert.equal(stepY(w,li.x+side*(porch.half-.14),li.F+1.92,homeY,BODY),null,'门厅侧墙封闭')
 for(const z of [li.N+.75,li.N+2.56,li.B-.55]){
  traverse([[li.x-6.84,z],[li.x+6.84,z]],'open B103 rear hall')
 }
 for(const k of [-1,1]){
  for(const dz of [.78,1.73,li.B-li.N-1.28])traverse([[li.x+k*2.7,li.N+dz],[li.x+k*4.35,li.N+dz+.79]],'no partition in B103')
 }
 for(const s of li.stairs){
  check(!w.clear([s.x,porch.front+1],[s.x,li.hall],BODY),'solid wall in front of stair',s.x)
  const first=stairFlight(li,s,0),upper=stairFlight(li,s,1)
  assert.equal(first.filter((p,i)=>i&&p[2]>first[i-1][2]).length,3)
  const {aisle,exit,join}=li.lobby
  // 实际平台在半层，二层的窗前要整个留空，金属栏杆只沿走廊收边。
  const {turn,end,cut}=s.entry,mid=(aisle+li.lobby.frontRun)/2,level=li.y(1)
  const coversTurn=([[u,h,v],[a,t,c]])=>Math.abs(u-turn)<a/2&&Math.abs(v-mid)<c/2&&t<.3
  const decks=[...w.batches['box:flat'],...w.batches['box:floor']].filter(coversTurn)
  assert(decks.some(([[,h],[,t]])=>Math.abs(h+t/2-homeY-li.lobby.rise)<.001),'半层转台')
  assert(!decks.some(([[,h],[,t]])=>Math.abs(h+t/2-level)<.01),'二层梯井不得有重叠平台')
  const posts=w.batches['box:metal'].filter(([[u,h,v],[,height]])=>
   height>.95&&Math.abs(h-level-.5)<.05&&Math.abs(u-s.entry.wall)<porch.half-li.lobby.officeHalf&&
   (u-s.entry.wall)*-s.dir>0&&v>=li.F-.01&&v<porch.front-.3)
  assert(posts.some(([[u,,v]])=>Math.abs(u-(end+cut)/2)<.18&&Math.abs(v-li.F)<.01),'二层走廊留栏杆')
  assert(!posts.some(([[,,v]])=>v>li.F+.08),'两侧楼梯井都不悬挂栏杆')
  assert.equal(stepY(w,turn,mid,level,BODY),null,'窗前无隐形二层地面')
  assert((first[2][0]-first[1][0])*s.dir<0&&first[1][1]===aisle,'穿堂临一楼走廊，向外上楼')
  assert((first[6][0]-first[5][0])*s.dir>0&&first[6][1]>aisle,'靠门一跑折回')
  assert(upper[1][0]===upper[2][0]&&upper[2][1]<upper[1][1])
  assert.equal(li.lobby.finish,4)
  const runWidth=s.w/2-.213
  for(const span of [li.lobby.width,s.entry.end-s.entry.wall,s.entry.far-s.entry.knee])
   assert(Math.abs(Math.abs(span)-runWidth)<1e-6,'首层各跑、平台、末四级与标准层等宽')
  assert.equal(first[9][2],li.y(1))
  assert.equal(first[8][1],join)
  assert(first[9][1]<first[8][1]&&first[9][0]===first[8][0],'四级朝北平接横廊')
  const other=stairFlight(li,li.stairs[1-s.index],0)
  first.forEach(([x,z,y],i)=>assert(Math.abs(x+other[i][0]-li.x*2)<1e-6&&z===other[i][1]&&y===other[i][2],'两侧镜像'))
  traverse([[s.l,li.hall],[s.r,li.hall]],'clear outside stair')
  traverse([[li.x,porch.front+2],[li.x,li.hall],[s.entry.approach,li.hall],...first],'两跑与四级短梯')
  traverse(first.slice().reverse(),'四级短梯反向下楼')
  for(const i of [1,3,5,7,8]){
   const pivot=first[i].map((a,j)=>(a+first[i+1][j])/2)
   for(const dest of [first[0],first.at(-1)]){
    const path=route3(w,pivot,dest)
    assert(path,'两侧楼梯中途续走')
    traverse(path,'转台与踏步中途改向')
   }
  }
  traverse([[s.entry.pass,li.N-2],[s.entry.pass,li.B-.72],[li.x,li.B-.72],[li.x,aisle],[li.x,porch.front+2]],'through side door')
  check(route3(w,first.at(-1),insideOffice),'从梯口走进圆窗办公室')
  traverse([[li.x,exit,li.y(1)],[s.x,exit,li.y(1)],[s.x-s.dir*.98,exit,li.y(1)]],'second floor cross aisle')
  const x=s.x-s.dir*.98,y=li.y(1),z=li.B-1.85
  assert(w.batches['box:floor'].some(([[u,h,v],[a,t,c]])=>Math.abs(h+t/2-y)<.001&&Math.abs(u-s.x)<.01&&a>=s.w-.001&&v-c/2<=li.N+.001&&v+c/2>=li.B),'二楼两侧楼板要从后窗连续铺到梯口')
  traverse([[x,exit,y],[x,z,y],[x,exit,y]],'二层回梯下的平地')
  assert.equal(inspectFloor(w,x,z,y)?.under,true)
  assert.equal(stepY(w,x,li.T+.12,y,BODY),null,'不能钻入低矮的转台')
  const hit=roomRay(w,{x,y:y+1.6,z},{x:0,y:-1,z:0},y)
  assert(hit&&Math.abs(hit[2]-y)<.001,'二楼梯下点地落在二楼')
  traverse(route3(w,[x,z,y],[li.x,exit,y]),'从回梯下自动走回走廊')
 }
 for(const k of [-1,1]){
  const end=k<0?li.left:li.right
  for(let d=11.84;d<26.9;d+=.133)assert.equal(stepY(w,li.x+k*d,li.F,homeY,BODY),null,'丽泽一层水泥栏板')
  traverse([[end+k*1.33,li.hall],[end-k*1.51,li.hall],[li.x+k*12,li.hall]],'丽泽东西端入口')
 }
 for(const [id,directions] of [['li',[-1,1,-1,-1,1]],['guang',[1,-1,-1,-1,1]],['ying',[-1,-1,-1,1,-1,-1]]]){
  const wing=w.buildings.find(b=>b.id===id)
  for(const l of wing.levels)for(const r of l.rooms)if(['C','B'].includes(r.kind)){
   const dir=directions[r.index],pose=roomPose(wing,l.f,r)
   assert.equal(Math.sign(r.boardX-r.x),dir)
   assert.equal(Math.sign(pose.tx-pose.vx),dir)
  }
 }
 const plaques=w.signs.filter(s=>s.part==='丽泽楼 · 南穿堂与圆窗办公室'&&s.font==='lizeInk').sort((a,b)=>a.p[0]-b.p[0])
 assert.equal(plaques.map(s=>s.t).join(''),'麗澤樓','丽泽楼正面三块繁体字牌')
 for(let i=1;i<3;i++)assert(Math.abs(plaques[i].p[0]-plaques[i-1].p[0]-3.3)<1e-5,'字牌中心距与圆窗一致')
 const yingBlock=w.buildings.find(b=>b.id==='ying')
 for(const l of yingBlock.levels)for(let z=yingBlock.front+.2;z<yingBlock.F;z+=.25)
  assert.equal(stepY(w,yingBlock.left,z,l.y,BODY),null,'萤竹西端廊口为实墙')
 {
  // 从实际网格取样，门板背后的实心衬板也算遮挡。
  const {p,i}=w.faces.clearPane
  const panels=[]
  for(let j=0;j<i.length;j+=3){
   const tri=i.slice(j,j+3).map(n=>p.slice(3*n,3*n+3))
   panels.push([0,1,2].map(k=>[Math.min(...tri.map(t=>t[k])),Math.max(...tri.map(t=>t[k]))]))
  }
  const solid=Object.entries(w.batches).filter(([key])=>key.startsWith('box:')&&key!=='box:clearPane').flatMap(([,items])=>items)
  function blocked(x,y,z,boxes=solid){
   return boxes.some(([[a,b,c],[d,h,t],,r])=>{
    if(Math.abs(y-b)>=h/2||Math.abs(x-a)+Math.abs(z-c)>d+t+.3)return false
    const u=x-a,v=z-c
    return Math.abs(u*Math.cos(r)-v*Math.sin(r))<d/2+.022&&Math.abs(u*Math.sin(r)+v*Math.cos(r))<t/2+.022
   })
  }
  function transparent(x,y,z,name){
   assert(panels.some(range=>[x,y,z].every((v,k)=>v>=range[k][0]-.001&&v<=range[k][1]+.001)),name+'缺少真玻璃')
   assert(!blocked(x,y,z),name+'被实体板遮住')
  }
  const library=w.buildings.find(b=>b.id==='library')
  const paneZ=library.N-libraryStairs.run-1.736
  for(const stair of library.stairs){
   const walls=solid.filter(([[a,,c],[d,,t]])=>Math.abs(a-stair.x)<d+t+.3&&c+d+t>paneZ&&c-d-t<library.N+.5)
   for(let f=0;f<library.n-1;f++){
    const eye=library.y(f)+library.H/2+1.685
    transparent(stair.x,eye,paneZ,'图书馆梯间折角窗')
    for(let z=paneZ;z<library.N+.25;z+=.04)assert(!blocked(stair.x,eye,z,walls),'图书馆转台向外的视线受阻')
   }
  }
  const {x,F,stairs,n}=yingBlock
  const letters=w.signs.filter(s=>Math.abs(s.p[2]-F-.469)<.001&&/^[萤竹楼]$/.test(s.t))
  assert.equal(letters.length,3)
  // 挑板上缘贴楼板，底托贴长墙下沿。按立面找齐三件，防止只移动饰边或留下一排墙顶板。
  for(const [depth,offset] of [[1.129,.496],[.854,.657],[.462,.241]]){
   const parts=solid.filter(([[u,,z],[w,,d]])=>Math.abs(z-F-offset)<.001&&Math.abs(u-x)<32&&w>3&&d===depth)
   assert.equal(parts.length,32,'萤竹楼二至五层的短挑板')
   for(let f=1;f<=4;f++){
    const y=yingBlock.y(f)
    const row=parts.filter(([[,v],[,h]])=>Math.abs(v-y)+h/2<=.251)
    assert.equal(row.length,8)
    const nearest=row.reduce((a,b)=>Math.abs(a[0][0]-x)<Math.abs(b[0][0]-x)?a:b)
    assert.equal(Math.sign(nearest[0][0]-x),f%2?-1:1,'阅览室正上方挑板隔层错位')
    for(const [[u,v],[w,h]] of row){
     assert(u-w/2>=yingBlock.terrace.right&&u+w/2<=stairs[1].l,'挑板不伸到西露台或东梯口')
     assert(v+h/2<y+.104&&v-h/2>y-.251)
     if(f===2)for(const s of letters)assert(Math.abs(s.p[0]-u)>(s.w+w)/2+.13,'挑板避开楼名牌')
     if(depth===.462)assert(Math.abs(v-h/2-y+.25)<.001)
    }
   }
  }
  const s=stairs[1].x
  for(let f=1;f<n;f++){
   transparent(s,yingBlock.y(f)+.68,F+1.12,'萤竹楼'+(f+1)+'层小平台')
   assert.equal(stepY(w,s,F+1.12,yingBlock.y(f),BODY),null,'透明护栏仍要阻挡')
  }
  for(const j of [-1,1])for(const k of [-1,1]){
   const u=x+j*2.149
   transparent(u+k*.82,1.71,F-.42,'阅览室敞开的玻璃门')
   transparent(u+k*1.044,1.71,F,'阅览室门旁固定玻璃')
   transparent(u+k*.54,yingBlock.y(0)+2.97,F,'阅览室门楣玻璃')
  }
 }
 {
  const [west,east]=yingBlock.stairs
  for(const [levels,count] of [[2,2],[6,4]]){
   const title='@ying-'+levels+'层-阅览桌',proto=w.repeats[title],boxes=[]
   for(const key in w.batches)if(key.startsWith('box:')){
    for(const item of w.batches[key])if(item[5]===title)boxes.push(item)
   }
   assert.equal(proto.copies.length,count)
   assert(boxes.length>levels*60,'实际书本和隔板均参与检查')
   for(const {p} of proto.copies)for(const [[x],[width]] of boxes){
    const center=x-proto.o[0]+p[0]
    assert(center-width/2>west.r+.12&&center+width/2<east.l-.12,'书桌、书架及书本不得进入梯间墙体')
   }
  }
  const stacks=w.decks.find(q=>q.b===yingBlock).levels[0].obs.filter(o=>o.d===5.18/2)
  assert.equal(stacks.length,6)
  assert(stacks.every(o=>o.x+o.w<east.l-.12&&o.x-o.w>west.r+.12),'书架碰撞不穿墙')
 }
 {
  const {terrace:t}=yingBlock,x=(t.left+t.right)/2
  for(let f=t.first;f<=t.last;f++){
   const h=yingBlock.y(f)
   assert.equal(stepY(w,bearSpot.x,bearSpot.z,h,BODY),f===t.viewFloor?null:h,'小熊虫只占合影那一层')
   for(const u of [t.left+.65,t.left+1.55,x,t.right-1.23,t.right-.58]){
    const pass=f===t.viewFloor&&u<x?t.front-1.86:t.front-1
    traverse([[u,yingBlock.hall,h],[u,pass,h],[x,pass,h],[x,t.front-1,h]],'萤竹楼西端外廊 '+(f+1)+' 层')
   }
   for(const [u,v] of [[x,t.front-.12],[t.left+.1,t.front-1],[t.right-.1,t.front-1],[t.right,t.back]])
    assert.equal(stepY(w,u,v,h,BODY),null,'外廊栏杆和端柱')
   // 低于腰线的装饰横条不参加寻路，另查开口的实体几何。
   for(const [key,items] of Object.entries(w.batches))if(key.startsWith('box:')){
    for(const [[u,y,z],[dw,dh,dd],,angle] of items){
     if(angle||Math.abs(z-t.back)>.21+dd/2||y+dh/2<h+.035||y-dh/2>h+2.4)continue
     assert(u+dw/2<=t.left+.3||u-dw/2>=t.right-.2,'走廊与阳台间应畅通 '+[f+1,key,u,y,z])
    }
   }
  }
  assert.equal(t.last,4,'五楼也有挑台')
  assert(Math.abs(t.left-yingBlock.stairs[0].l)<.001&&Math.abs(t.right-yingBlock.stairs[0].r)<.001,'挑台必须对齐西梯')
  const top=yingBlock.y(5),screen=t.back+yingBlock.roof.projection
  traverse([[x,yingBlock.hall,top],[x,screen-.74,top],[yingBlock.roof.split-.75,screen-.74,top]],'六楼格栅内侧挑廊')
  for(const u of [x,20,35,49])assert.equal(stepY(w,u,screen-.09,top,BODY),null,'六楼格栅不能穿过')
  assert.equal(stepY(w,x,t.front-.15,top,BODY),null,'六层外挑小于下方阳台')
  assert.equal(stepY(w,3,t.back,top,BODY),null,'西端窄窗墙封闭')
 }
 for(const l of yingBlock.levels.slice(1)){
  const [a,b]=[3,4].map(i=>l.rooms.find(r=>r.index===i))
  assert(Math.abs(a.r-b.l)<1e-5&&Math.abs(a.boardX-b.boardX)<.65,'萤竹楼四五列共墙')
 }
 for(let x of [dormAxis,dormAxis-4.17,dormAxis+4.17])pass(x,42.9,22,'library')
 // 三跨在柱间横向连通，不能被纵深方向的实墙隔断。
 for(const z of [26.1,31.05,36]){
  for(let i=-44;i<=44;i++){
   const x=dormAxis+i*.1
   check(stepY(w,x,z,floorY(w,x,z),BODY)!=null,'library cross aisle',x,z)
  }
 }
 // 小亭前不设石桌，西边老樟树下仍有一桌四凳。模型与碰撞要一同变化。
 for(const [x,z,open] of [[-28.9,54.1,true],[-55.5,56.9,false]]){
  const table=Object.entries(w.batches).some(([key,items])=>key.startsWith('box:')&&
   items.some(([[u,y,v],[width]])=>Math.hypot(u-x,v-z)<.05&&y>.8&&y<1.02&&width>1.4))
  assert.equal(table,!open,'图书馆前石桌位置 '+x)
  assert.equal(!!w.walk(x,z,BODY),open,'石桌碰撞 '+x)
  for(let i=0;i<4;i++){
   const a=.36+i*1.57
   assert.equal(!!w.walk(x+1.26*Math.cos(a),z+1.26*Math.sin(a),BODY),open,'石凳碰撞 '+[x,i])
  }
 }
 traverse([[-30.9,54.1],[-26.9,54.1]],'校园平面图与小亭前的横向通道')
 const lib=w.buildings.find(b=>b.id==='library')
 for(const x of [dormAxis-9,dormAxis-15]){
  pass(x,30.7,34.77,'library interior')
  assert.equal(stepY(w,x,lib.F-.125,homeY,BODY),null,'no exterior doors')
  if(x===dormAxis-15){
   const y=lib.y(1)
   assert.equal(stepY(w,x,lib.z+roomFront,y,BODY),null,'团委办公室中间窗墙')
   for(const k of [-1,1]){
    const door=x+k*officeDoor
    traverse([[door,lib.z,y],[door,lib.z+3,y],[x,lib.z+3,y]],'团委办公室前后门')
   }
  }else traverse([[x,lib.z,lib.y(1)],[x,lib.z+3.51,lib.y(1)]],'团委内廊')
 }
 for(const key of ['F104','F105','F204','F205']){
  const q=arrive(w,byCode(key))
  assert.equal(q.fy,lib.y(Number(key[1])-1))
  assert.equal(q.vx,lib.x-(key.endsWith('5')?15:9))
  assert.equal(q.vz<lib.F,true)
 }
 for(const s of lib.stairs){
  const path=[0,1,2].flatMap(f=>stairFlight(lib,s,f))
  traverse([[lib.x,lib.F+2],[lib.x,lib.z],[s.x,lib.hall],...path],'图书馆四层内梯')
 }
 // 食堂东侧五块招牌朝西，面向窗口从左到右即从北到南。
 const menus=['口口鲜','正宗兰州拉面','关东水煮','石磨肠粉','老台門']
 const stalls=w.signs.filter(s=>s.part==='食堂 · 一层'&&menus.includes(s.t)).sort((a,b)=>a.p[2]-b.p[2])
 assert.deepEqual(stalls.map(s=>s.t),menus)
 assert.equal(stalls.filter(s=>s.p[2]<diningEastZ-1.055).length,3,'北面三家')
 assert.equal(stalls.filter(s=>s.p[2]>diningEastZ+1.055).length,2,'南面两家')
 assert(stalls.at(-1).p[2]>-65.4,'包子铺位于靠南墙的最右端')
 for(const [x,z] of [[43.78,diningFront],[6.72,-65.2]])assert(!w.walk(x,z,BODY),'售卖窗下保留实墙')
 traverse([[41,-60.8],[43.78,-60.8],[48,-60.8]],'从南门一侧到包子铺外窗')
 traverse([[7.44,-67.55],[7.44,-63.4]],'原奶茶店内窗前留空')
 for(const s of stalls)check(s.p[0]>40&&Math.sin(s.a)<-.99,'east counter',s.t,s.p,s.a)
 // 正门直通餐厅中轴，西门对着宿舍，东门在两排侧窗的院子一端。南面两旁原来的门已复原为窗。
 pass(24.5,-54.1,servingZ+.93,'main dining entrance')
 for(const x of [7.414,8.13,16,24.5,28.625,33.4]){
  assert(!w.walk(x,servingZ,BODY)&&!w.walk(x,servingZ-6,BODY),'北窗不能穿进后厨')
  assert(w.walk(x,queueZ,BODY),'窗口前排队通道')
 }
 for(const x of [35.39,41.6,45.9])assert(!w.walk(x,servingZ-4,BODY),'后厨一直延伸到东墙')
 for(const x of [23.54,25.46])pass(x,-59.6,-64,'食堂南门两扇玻璃门之间')
 for(const x of [20.1,27.54,32.72])assert(!w.walk(x,-61.79,BODY),'长槽与落地外机')
 for(const z of [-57.2,-56.5,-54.1])check(w.clear([0,z],[76,z],BODY),'road in front of dining hall',z)
 for(const [x,n] of yardRoofs)if(x<=47)check(n+59.66>=6,'canopy clearance',x,n)
 for(const x of [10.9,38.1])check(!w.walk(x,-62.244,BODY),'south window open',x)
 for(const s of stalls)check(Math.abs(s.p[0]-42.484)<.001,'counter on former yellow line',s.t)
 assert(diningEastZ> -70&&diningEastZ<diningFront-7)
 const banners=Object.values(w.batches).flat().filter(i=>i[0]&&Math.abs(i[0][0]-42.52)<.001&&Math.abs(i[0][1]-2.867)<.001&&i[0][2]>diningEastZ).sort((a,b)=>a[0][2]-b[0][2])
 const northSigns=Object.values(w.batches).flat().filter(i=>i[0]&&Math.abs(i[0][0]-42.52)<.001&&Math.abs(i[0][1]-2.867)<.001&&i[0][2]<diningEastZ).sort((a,b)=>a[0][2]-b[0][2])
 assert.equal(northSigns.length,3)
 let edgeZ=servingZ+.195
 for(const [[,,z],[width]] of northSigns){
  assert(Math.abs(z-width/2-edgeZ)<.001&&width>3.0,'北墙到东门连续三家大档口')
  edgeZ=z+width/2
 }
 assert(Math.abs(edgeZ-diningEastZ+1.055)<.001,'北排止于东门边')
 assert.equal(banners.length,2,'东门以南仅两块店招')
 for(const [,size] of [...northSigns,...banners])assert(Math.abs(size[0]-3.0222)<.001,'五间等宽')
 assert(Math.abs(banners[0][0][2]-banners[0][1][0]/2-diningEastZ-1.055)<.001,'第四家接门南侧')
 assert(Math.abs(banners[1][0][2]+banners[1][1][0]/2-diningFront+.144)<.001,'包子铺接南墙')
 assert(Math.abs(banners[0][0][2]+banners[0][1][0]/2-banners[1][0][2]+banners[1][1][0]/2)<.001,'肠粉、包子两块招牌相接')
 assert(!w.walk(46.82,-77,BODY),'原东门位置已封闭')
 check(w.clear([24.5,diningEastZ],[53,diningEastZ],BODY),'east dining passage')
 check(route3(w,[-6,diningWestZ],[51,diningEastZ]),'west entrance to east courtyard')
 for(const x of [52,56.5,57.4])pass(x,diningEastZ,-56.5,'open yard outside east door')
 // 在池沿外缘、内缘和土面分别取点，检查挡墙是否落地、土面是否越过压顶。
 const [tx,tz,tr]=twinBed
 const bedVertex=(mat,x,z,y)=>{
  const p=w.faces[mat].p
  for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]-x)<.001&&Math.abs(p[i+2]-z)<.001&&Math.abs(p[i+1]-y)<.001)return true
  return false
 }
 for(const [x,z,r,base,rise,width,depth,fill] of [
  [tx,tz,tr,.097,.42,.235,.087,'stone'],
  [yardLawn.x,yardLawn.z,1.68,.153,.38,.16,.065,'grass'],
  [-58.24,51.43,3.48,.131,.43,.214,.065,'stone'],
  [-52.256,54.188,2.163,.131,.43,.214,.065,'stone'],
  [120,20,2.98,labCourt.paving,.36,.2,.065,'grass']
 ]){
  const top=base+rise
  assert(bedVertex('stone',x+r,z,base-.035)&&bedVertex('stone',x+r,z,top),'外壁和压顶 '+[x,z])
  assert(bedVertex('stone',x+r-width,z,top)&&bedVertex(fill,x+r-width,z,top-depth),'池土与内壁 '+[x,z])
  assert(w.obs.some(o=>Math.abs(o.x-x)<.001&&Math.abs(o.z-z)<.001&&Math.abs(o.h-top)<.001),'树池碰撞高度 '+[x,z])
 }
 const shoe=shoeFloor(w)
 assert(Math.abs(shoe(tx,tz+tr+.6,0)-.097)<.001,'公厕前格砖表面落脚')
 traverse([[tx-5,tz+4],[tx+5,tz+4]],'从双樟池和车道之间通过')
 const twins=w.trees.filter(([x,z])=>Math.hypot(x-tx,z-tz)<tr).sort(([x],[u])=>x-u)
 assert.equal(twins.length,2,'公厕前的圆池内有两株樟树')
 assert(twins[0][2]>7.8&&twins[1][2]>9,'保留西株的斜冠和东株的高冠')
 assert(twins.every(([x,z])=>!w.walk(x,z,BODY)),'不可穿过树池和树干')
 traverse([[54,-57.12],[68.72,-58.03],[76,-57.3]],'从食堂到公厕前的树池外沿')
 // 同一片棚下的车列应始终留出中线。13 号有实拍的树池，绕行走邻棚。
 traverse(diningRoad,'food hall to east gate')
 // 梅国楼后：两只勾臂箱、小桶从墙角依次向外，三只后沿贴同一段右墙。
 const bins=[[107.224,-65.270,1.39],[107.600,-63.113,1.39],[108.117,-61.721,1.048]].map(([x,z,h])=>{
  const bin=w.obs.find(o=>Math.hypot(o.x-x,o.z-z)<.01&&Math.abs(o.h-h)<.01)
  assert(bin&&w.solid(x,z,.01,h-.05),'missing riverside bin '+x)
  return bin
 })
 const right=w.obs.find(o=>Math.hypot(o.x-108.498,o.z+64.161)<.01)
 for(const b of bins){
  const back=(b.x-right.x)*right.s+(b.z-right.z)*right.c-b.d-right.d
  check(Math.abs(b.s-right.s)<1e-6&&Math.abs(b.c-right.c)<1e-6&&back>=0&&back<.04,'bin alignment',b,back)
 }
 const binLabels=w.signs.filter(o=>o.part==='梅国楼后 · 临河垃圾箱').map(o=>o.t)
 assert.deepEqual(binLabels,['大余中学欢迎您','大余中学欢迎您','厨余垃圾'])
 traverse([[105,-65.6],[105.44,-62.8],[106.1,-60.5],[108,-60.2]],'path in front of riverside bins')
 traverse([[.7,-21.53],[78.8,-21.53],[81,-20.28],[112.8,-20.28]],'narrow passage behind classrooms')
 for(const [x,,z] of yardRoofs){
  const gap=(x<79?-20.42:-19.08)-z
  check(gap>1.8&&gap<2.5,'rear clearance',x,gap)
 }
 check(!w.walk(122.06,-33.34,BODY),'stones at bend')
 verifyMeiStone(w)
 assert(!w.walk(129.47,-22.72,BODY)&&!w.walk(128.47,-16.16,BODY),'梅国楼端景石和花带')
 assert(w.trees.some(([x,z])=>x>125&&x<130&&z< -24&&z> -29),'景石后高树')
 traverse([[132.04,-24.5],[132.04,-20.62],[142,-20.34]],'景石前沿绕至食堂路口')
 assert.equal(yardRoofs.length,17)
 const roofs=w.plan.filter(p=>p.layer===3.25&&p.w)
 assert.equal(roofs.length,yardRoofs.length+4)
 assert(!roofs.some(p=>p.x[0]>-30&&p.x[0]<50&&p.x[1]>66),'南门东侧不重叠单车棚')
 assert(!yardRoofs.some(([x,,,width=4.9])=>x-width/2<57.4&&x+width/2>44),'露天车位不能盖棚')
 traverse([[44.5,-54],[44.5,-21.53]],'方草坪西侧')
 traverse([[56.9,-54],[56.9,-21.53]],'方草坪东侧')
 traverse([[44.5,-36],[56.9,-36]],'露天车位')
 assert(!w.walk(50.6,-49,BODY),'草坪树干')
  const cars=w.plan.filter(p=>p.layer===3.26&&p.w)
  assert.equal(cars.length,5)
  assert.equal(cars.filter(p=>p.paint==='#873e3d').length,4)
  const deep=cars.find(p=>p.x[0]<-55&&p.x[0]>-85)
  assert(deep&&deep.d>10&&deep.w>24,'西侧双坡长棚')
  traverse([[-55.85,65.4],[-55.85,81.13],[-82,81.13]],'门楼西侧水泥坪通向棚后')
  for(const s of [-1,1]){
   const x=dormAxis+s*13.74
   traverse([[x,85.91],[x,90.7]],'斜墙内侧不折返')
   assert(!w.walk(dormAxis+s*11.45,89.39,BODY),'南门斜墙碰撞')
   assert(!w.walk(dormAxis+s*13.74,92.78,BODY),'斜墙与临街围墙接实')
  }
  for(const {x:[x,z],w:width,d,r} of cars){
   const c=Math.cos(r),s=Math.sin(r)
   for(const u of [-width/2,width/2])for(const v of [-d/2,d/2])
    check(inside(oldEdge,x+c*u+s*v,z-s*u+c*v),'car roof outside wall',x,z)
   const front=u=>[x+u*c-(d/2+.44)*s,z-u*s-(d/2+.44)*c]
   traverse([front(-width/2),front(width/2)],'车位前通行 '+x)
   const v=d>10?-2.68:0,u=-width/2+1.255
   check(!w.walk(x+u*c+v*s,z-u*s+v*c,BODY),'棚下汽车碰撞',x)
  }
 for(const {x:[x,z],r,w:width,d} of roofs){
  const c=Math.cos(r),s=Math.sin(r)
  const local=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  for(const a of [-1,1])for(const b of [-1,1])check(inside(oldEdge,...local(a*width/2,b*d/2)),'roof outside wall',x,z)
  if(width<4||x<0||x>130){
   const u=width<4?-.91:0
   traverse([local(u,-d/2),local(u,d/2)],'shelter aisle '+x)
  }
 }
 for(const [x,n,s,width,number] of yardRoofs){
  if(number!==13&&!(width<4))pass(x,n+.3,s-.3,'bike aisle')
 }
 check(w.trees.some(([x,z,r])=>x>14&&x<21&&z< -58.5&&z> -60.35&&r>=8),'camphor on right of dining exit')
 check(Math.hypot(courtBanyan.x+79.22,courtBanyan.z+51.45)<.01,'large banyan beside court')
 for(const [x,z] of w.trees)for(const [u,n,s,width=4.9,number] of yardRoofs){
   if(Math.abs(x-u)<width/2&&z>n&&z<s)
    check(number===13&&Math.abs(x-u)<.1||shelterTrees.some(t=>t.roof===u&&Math.hypot(t.x-x,t.z-z)<.005),'tree through roof',x,z)
 }
 // 2023 年校庆图里的西区横桌与 3564、3565 东区顺桌，按实际落点核对横道和窗口。
 const westSeats=w.repeats['@食堂餐桌南北向'].copies,eastSeats=w.repeats['@食堂餐桌'].copies
 assert(westSeats.length===19&&eastSeats.length===27)
 for(const {p:[x,,z]} of [...westSeats,...eastSeats]){
  assert(!w.walk(x,z,BODY),'桌面不能穿行')
  const lateral=x<24.5,hx=lateral?.853:1.3,hz=lateral?1.3:.853
  assert(z-hz>servingZ+3&&x+hx<41,'取餐和排队带保持连续')
  for(const u of [18.96,32])for(const v of [-65.862,-73.099])
   assert(Math.abs(x-u)>hx+.355||Math.abs(z-v)>hz+.366,'桌凳不穿柱')
 }
 traverse([[7.414,diningWestZ],[24.5,diningWestZ],[24.5,diningEastZ],[52,diningEastZ]],'西门经中央过道直出东门')
 for(const x of [10.93,13.43,15.93,23.54,24.5])pass(x,-76.6,-63.75,'西区桌列与南门通道')
 for(const z of [diningEastZ-4.85,diningEastZ-2.51,diningEastZ+2.51,diningEastZ+4.85])
  check(w.clear([28.625,z],[42.05,z],BODY),'东侧凳间横道',z)
 pass(28.625,servingZ+.93,-63.5,'dining cross aisle')
 pass(42.15,servingZ+.93,-67.5,'counter queue')
 check(route3(w,[28.625,diningEastZ],[49,diningEastZ]),'route from dining aisle through raised shutter to yard')
 // 中间过道穿过卷帘门直达东墙外，另一条通至售卖窗前。
 for(const [z,end] of [[diningEastZ,49],[-77,42.15],[servingZ+.94,42.15]])for(let i=0;i<=Math.ceil((end-28.625)*10);i++){
   const x=Math.min(end,28.625+i*.1)
   check(stepY(w,x,z,floorY(w,x,z),BODY)!=null,'east dining aisle',x,z)
 }
 const labels=groupNames(recollections,'')
 assert.equal(labels.size,52)
 for(let [key,label]of labels){
  let p=arrive(w,byCode(key),true)
  check(p&&stepY(w,p.vx,p.vz,p.fy??floorY(w,p.vx,p.vz),BODY)!=null,key,'approach',p?.vx,p?.vz)
 }
 assert.equal(w.flags.filter(f=>f[4]==='school').length,2)
 assert.equal(w.flags.filter(f=>f[4]==='national').length,2)
 // 器材区铺砖，校内沥青路沿南墙绕行。裁过边的砖仍按米铺贴，转角不断纹。
 for(const [key,spots]of [['labStone',[[64,46],[84,37],[103,42],[100,50],[108,18],[111,38],[116,11],[123,6],[131,16]]],['ringTile',[[125,30.1],[121,39],[138,30]]]]){
  const {p,i,u}=w.faces[key],tris=[]
  for(let j=0;j<i.length;j+=3)tris.push(i.slice(j,j+3).map(k=>[p[k*3],p[k*3+2]]))
  for(let j=0;j<p.length/3;j++){
   assert(Math.abs(u[j*2]-p[j*3]+82.19)<1e-5)
   assert(Math.abs(u[j*2+1]+p[j*3+2]-25.91)<1e-5)
  }
  for(const [x,z]of spots)assert(tris.some(q=>inside(q,x,z)),key+' 缺砖 '+x+','+z)
  for(const [x,z]of [[112,20],[113.5,31],[114.46,40],[122,1],[100,61.18],[62,68.87]])assert(!tris.some(q=>inside(q,x,z)),key+' 压住路面 '+x+','+z)
 }
 const stage=w.zones.find(s=>s.id==='flags')
 assert(Math.abs(stage.a+.884)<.012)
 const poles=w.flags.filter(([p])=>Math.hypot(p[0]-flagCourt.x,p[2]-flagCourt.z)<4)
 assert.equal(poles.length,3)
 for(const [side,teal] of [[-1,false],[1,true]]){
  const [x,z]=flagPoint(side*flagCourt.spacing,0)
  assert(poles.some(([[u,,v],,,,kind,t])=>Math.hypot(u-x,v-z)<.001&&kind==='school'&&teal===t))
 }
 for(const j of [-1,0,1]){
  const [x,z]=flagPoint(j*flagCourt.spacing,0)
  assert(poles.some(([p,,,,kind])=>Math.hypot(p[0]-x,p[2]-z)<.01&&kind===(j?'school':'national')))
 }
 for(const [x,z]of flagTrees)assert(w.trees.some(([u,v])=>Math.hypot(u-x,v-z)<.03))
 const [bx,bz]=flagTrees[1]
 assert(w.trees.some(([x,z,r])=>Math.hypot(x-bx,z-bz)<.01&&r>7),'旗台右侧大榕树')
 assert(w.obs.some(o=>Math.hypot(o.x-bx,o.z-bz)<.01&&o.w===o.d&&o.w>1.8),'方花坛与树干共心')
 for(const d of [-2.45,2.4])traverse([flagPoint(-4.35,d),flagPoint(4.35,d)],'旗台两侧')
 traverse([[117,0],[126,-1.1],[141,.8],[155,-1.5]],'旗台主路')
 traverse([[138.75,.4],[142,12],[142,22]],'旗台南侧支路')
 assert(w.walk(124.6,11.05,BODY))
 const ft=sportsFlag
 assert(Math.abs(ft.z+65.3)<.001&&Math.abs(ft.x-courtEast(ft.z)-2.23)<.001,'球场旗台沿阶南移')
 assert.equal(flagCourt.z,9.26,'第一实验楼前的三杆旗台保持原位')
 assert(w.flags.some(([p,,,,kind])=>kind==='national'&&Math.hypot(p[0]-ft.x,p[2]-ft.z)<.05))
 assert(Math.abs(w.height(ft.x+1,ft.z)-.514)<.02)
 assert(w.trees.some(([x,z])=>Math.hypot(x+49.193,z+36.317)<.02))
 traverse([[ft.x-5,ft.z+1],[ft.x+3,ft.z+1]],'square flag terrace')
 traverse([[ft.x-4,ft.z-3],[ft.x+4,ft.z-3]],'beside flag terrace')
}
test('old');test('new')
if(failures.length){console.log(failures.slice(0,28));throw Error(failures.length+' failures')}
console.log('PASS rear, steps, ramp, bastion, river, dorm, arch, library, flags, trees, desks, memories, balconies, Rongxing Road, stairs and parking')
`
eval(esbuild.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',platform:'node'}).outputFiles[0].text)
