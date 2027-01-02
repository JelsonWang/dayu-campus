const src=`
import {strict as assert} from 'node:assert'
import {campuses,len,ground,campusLevel} from './data.js'
import {use} from './world.js'
import {groundBase} from './landscape.js'
import {Navigator,guidePath,BODY} from './nav.js'
import {stepY,route3,floorY} from './storey.js'
import {washApproach,wrongSide} from './washroomPlan.js'
import {codeOf,cellInfo} from './rooms/doors.js'
import {byCode} from './rooms/catalog.js'
import {lanes,academyStairs,clearStairs,savedHillLevel} from './newPlan.js'
import {academyBank,westFoot,walkEdge,walkWidth} from './academyRoad.js'
import {rosePlants} from './roseWalk.js'
import {tableXY} from './newCampus/dining.js'
import {crossZ,crossWidth,roadAxes,yardXY,roadX} from './fitnessPlan.js'
import {newSite} from './new.js'
const c=campuses.new,w=use(c)
groundBase(c);newSite()
w.nav=new Navigator(w)
for(const b of w.buildings)for(const l of b.levels)for(const r of l.cells){
 if(r.kind==='S')continue
 const code=codeOf(b,l.f,r)
 assert.equal(cellInfo(w,byCode(code))?.r,r,code)
 if(r.kind!=='W')continue
 const p=washApproach(w,b,l.f,r)
 for(const style of [0,1]){
  w.washStyle=style
  const blocked=r.key!=='a'&&style!==(r.key==='g'?1:0)
  assert.equal(wrongSide(w,r.x,b.front-1,p.fy),blocked,code)
  if(!blocked)for(let z=p.vz;z>b.front-1.5;z-=.1)assert.equal(stepY(w,p.vx,z,p.fy,BODY),p.fy,code)
 }
}
w.washStyle=null
function follow(path,desc){
 assert(path?.length,desc)
 let y=floorY(w,...path[0]),count=0,max=0
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],n=Math.ceil(len(a,b)/.067)
  for(let i=0;i<=n;i++){
   const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n
   const next=stepY(w,x,z,y,BODY)
   assert(next!=null,desc+' 堵塞 '+[x,z,y,w.height(x,z)])
   const curb=(y===.2&&next===0)||(y===0&&next===.2)
   if(!curb)max=Math.max(max,Math.abs(y-next))
   y=next;count++
  }
 }
 assert(max<.146,desc+' 高差 '+max)
 console.log(desc,count,Math.round(max*100)+'cm')
}
const test=(path,desc)=>{follow(path,desc);follow([...path].reverse(),desc+' 回程')}
// 校友实拍中的入口和通路，往返都按人物碰撞半径采样。
for(const k of [-1,1]){
 const z=-62-k*18.5
 test([[-238.6,z],[-245.75,z],[-245.75,z-k*2.92],[-240.83,z-k*2.92],[-240.83,-62-k*42.39],[-251.15,-62-k*42.39],[-251.15,-62-k*29]],'西看台侧翼 '+k)
 test([[-238.6,z],[-245.75,z],[-245.75,z+k*2.64],[-240.72,z+k*2.64],[-240.72,-62-k*9.437],[-248.27,-62-k*9.437],[-248.27,-62]],'西看台平台 '+k)
}
test([[-19,-332],[-19,-339],[-16.53,-339],[-16.53,-346.602]],'生活区门厅')
test([[-20,-334],[-21.85,-335.7],[-22.29,-338.75],[-22.29,-340]],'生活区值班窗')
test([[-6,-422],[-19.9,-422]],'③号宿舍入口台阶')
assert(w.height(-19.9,-422)>.64&&!w.walk(-20.71,-422,BODY))
{
 const a=Math.atan(112/207),cs=Math.cos(a),sn=Math.sin(a)
 const down=(u,v)=>[roadX(-493)-20.86/cs+u*cs+v*sn,-493-u*sn+v*cs]
 for(const u of [-2.3,2.3])test([down(u,-51),down(u,89)],'宿舍下方接送车道')
 for(const v of [-52,-22,0,26,49,54,61,70])for(const u of [-10.7,10.7])assert.equal(w.height(...down(u,v)),-5)
 for(const v of [-278,-210,-179]){
  assert.equal(w.height(...yardXY(4.67,v)),0)
  assert(w.height(...yardXY(10,v))< -2)
  assert(!w.walk(...yardXY(4.36,v),BODY))
 }
}
test([[-2,-155],[0,-120],[2,-96]].map(p=>yardXY(...p)),'生活区东路')
for(const s of [-1,1]){
 const atEnd=s<0?-145.4:-103.1
 test([[1,atEnd+2*s],[3,atEnd],[5,atEnd-4*s],[7,atEnd-6*s]].map(p=>yardXY(...p)),'台阶口回弯 '+s)
 assert(!w.walk(...yardXY(4.36,atEnd),BODY))
}
test([[-30,-5],[-22,-5],[-22,1],[-29,1],[-29,17],[-22,17],[-22,26],[-30,26]].map(p=>tableXY(...p)),'食堂双门廊')
const outside=Array.from({length:20},(_,j)=>{
 const t=(j/19-.5)*2.314
 assert(!w.walk(...tableXY(17.8*Math.sin(t),27.78+17.8*Math.cos(t)),BODY))
 return tableXY(23.62*Math.sin(t),27.78+23.62*Math.cos(t))
})
test(outside,'食堂圆厅外弧')
test([[109.23,-199.8],[121,-199.8],[121,-209],[104,-209]],'羽毛球场外沿')
test([[42,-194],[60,-194]],'梅国楼月洞门')
test([[-193,-253],[-195.23,-245],[-195.23,-161]],'篮球场南北双开门')
test([[-132,-203],[-146,-203],[-146,-198],[-152.64,-198]],'篮球场东门')
for(let i=1;i<5;i++){
 const x=-186+(i-2)*18.46
 assert(!w.walk(x,-203,BODY),'两排球架的公共底座 '+i)
 for(const side of [-1,1])test([[x-3,-203+side*2.148],[x+3,-203+side*2.148]],'球架侧面 '+i)
}
test([[-204,-292],[-203,-288.44],[-174.075,-288.44],[-174.075,-254.5],[-187,-251.031],[-187,-246]],'游泳馆北侧到正门')
test([[-205,-288.444],[-213.78,-288.444],[-213.78,-251.4],[-195,-251.41]],'游泳馆西侧步道')
test([[-197,-248],[-193,-253.66]],'游泳馆前院')
for(const p of [[-193,-254.36],[-194,-285.291],[-177.782,-278],[-194,-276]])assert(!w.walk(...p,BODY),'游泳馆闭合区域 '+p)
test([[-61,-72.44],[-77,-72.44]],'萤竹楼饮水角')
for(const x of [-60.25,59.92])test([[x,-41.9],[x,-26]],'校前塔楼门厅 '+x)
// 蓝线与可走区域逐段核对，路心和两侧都不能被树、花坛或楼角截断。
for(const z of [-98,-34])for(const side of [-4,0,4]){
 const v=z+side
 test([[-144,v],[-134,v]],'field exit '+v)
}
for(const [id,path] of lanes.entries()){
 test(path,'蓝线 '+id)
 assert(w.plan.some(p=>p.w===(id===2?crossWidth:5.6)&&JSON.stringify(p.pts)===JSON.stringify(path)), '地图道路 '+id)
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],d=Math.hypot(u-x,v-z)
  for(const s of [-1.5,0,1.5]){
   const dx=(v-z)*s/d,dz=(x-u)*s/d
   assert(w.clear([x+dx,z+dz],[u+dx,v+dz],BODY),'蓝线 '+id+' 段 '+j+' 偏移 '+s)
  }
 }
}
assert.deepEqual(lanes[2],[[-132,crossZ],[136,crossZ]])
assert.equal(walkWidth,5)
for(const [x,z] of [[-127.4,-180],[-66,-277.4]])assert.equal(w.height(x,z),.2)
for(const [x,z,before] of [[-97,-215,2.8],[-53,-253,7.35],[-10,-220,10.72]])assert(w.height(x,z)>before+.25,'环路中段抬高')
const paving=w.faces.stone.p
assert(paving.some((x,i)=>i%3===0&&x===-85&&paving[i+2]===-215&&Math.abs(paving[i+1]-ground(x,-215,'new')+.049)<.001),'西侧水泥护坡')
for(const d of [158,180,195.5,203])assert(paving.some((x,i)=>i%3===0&&x===-86&&paving[i+2]===-d),'阶席西侧护坡 '+d)
assert(w.height(-76.5,-245)-w.height(-76.5,-245.3)>4,'西北角与砖墙齐平')
assert(w.height(-53,-245)-w.height(-53,-245.3)>4)
assert(!w.walk(-53,-245.1,BODY))
assert(w.batches['box:flat'].filter(([p,s])=>p[2]===-245.085&&Math.abs(s[0]-.8)<1e-6&&s[1]===.4).length>300)
for(const offset of [.45,2.5,4.55])test(walkEdge(offset),'书院水泥步道 '+offset)
const roses=rosePlants()
assert(roses.length>435&&roses.length<470&&new Set(roses.map(p=>p.color)).size===3)
assert(w.batches['gardenRose:petal'].length>=2*roses.length&&w.batches['gardenRose:petal'].length<=5*roses.length)
let gaps=0
for(const [i,p] of roses.entries()){
 assert(p.height>=.5&&p.height<=1)
 if(!i)continue
 const spacing=Math.hypot(p.x-roses[i-1].x,p.z-roses[i-1].z)
 if(spacing>4)gaps++
 else assert(spacing>.7&&spacing<=.801,'沿线株距，折角处弦长略短')
}
assert.equal(gaps,2,'北梯与东北梯留出通道')
for(const [p] of w.batches['cyl5_0.48:ground'])assert(!(p[0]>-165&&p[0]<16&&p[2]<-142&&p[2]>-257),'书院坡树')
// 两条路之间、路与院基之间逐点核对，防止只在中段达标、两端留下平地。
for(const z of [-165,-190,-203,-210,-215,-220,-225]){
 const top=z<=-203?-76.5:-83
 for(const [a,b] of [[westFoot,-100.6],[-93.4,top]]){
  const low=ground(a,z,'new'),high=ground(b,z,'new')
  assert(high>low)
  for(let i=0;i<=100;i++){
   const t=i/100,h=ground(a+(b-a)*t,z,'new')
   assert(Math.abs(h-low-(high-low)*t)<1e-5,'西侧断面 '+[a,z,t,h])
  }
 }
 assert(Math.abs(w.height(39,z))<.01)
}
assert(Math.abs(w.height(-53,-221)-4*4.02)<.01)
// 北、东直段和弯道按整条断面校验。原坡面单测，栏外填土另测。
const crest=ground(-53,-221,'new')
function section(point,top,inner,outer){
 const level=r=>academyBank(...point(r),crest)
 let a=outer,b=outer+60
 for(let i=0;i<45;i++){
  const mid=(a+b)/2
  if(level(mid)>1e-9)a=mid
  else b=mid
 }
 const toe=b
 assert(toe-outer>15)
 assert(Math.abs(level(top)-crest)<1e-6)
 assert(Math.abs(level(toe))<1e-6)
 for(const [a,b] of [[top,inner],[outer,toe]]){
  const high=level(a),low=level(b)
  assert(high>low)
  for(let i=1;i<100;i++){
   const t=i/100
   assert(Math.abs(level(a+t*(b-a))-high-(low-high)*t)<1e-6,'书院环坡 '+point(a)+' '+t)
  }
 }
}
for(const x of [-68,-53,-39])section(d=>[x,d],245,249.4,256.6)
for(const [d,x] of [[214,-20.5],[219,-20],[225,-20.5]])section(u=>[u,d],x,-13.6,-6.4)
const diagonal=Math.SQRT2
section(r=>[-69-r/diagonal,225+r/diagonal],7.5*diagonal,24.4,31.6)
section(r=>[-38+r/diagonal,225+r/diagonal],(17.4/1.4)*diagonal,24.4,31.6)
const summit=w.height(-53,-221)
assert.equal(savedHillLevel(-53,-221,9.62,summit),summit)
assert.equal(stepY(w,-53,-221,summit,BODY),summit)
assert.equal(savedHillLevel(-53,-221,4,summit),4)
assert.equal(savedHillLevel(94,-117,9.62,summit),9.62)
const courtFlags=w.flags.filter(q=>Math.abs(q[0][0])<6)
assert.deepEqual(courtFlags.map(q=>q[4]),['school','national','school'])
assert.deepEqual(courtFlags.map(q=>q[5]),[true,false,false])
assert(courtFlags[1][0][1]>courtFlags[0][0][1])
assert(w.flags.some(q=>q[4]==='national'&&Math.abs(q[0][0]+139.48)<.01))
assert(w.badges.some(b=>b.p[2]<-65&&b.gilt))
assert(w.signs.some(o=>o.t==='大余县第二中学'))
assert(!w.walk(-8.45,-3.46,BODY),'校门内公告栏碰撞')
for(const x of [-7.62,0,7.62]){
 const path=[[x,44],[x,13],[x,0]]
 if(x<0)path.push([-6,-2],[-6,-6])
 test([...path,[x,-12]],'大门 '+x)
}
for(const side of [-1,1]){
 const x=-53+side*12.566
 test([[-53,-137],[-53,-175.5],[x,-175.5],[x,-193.6],[-53,-193.6],[-53,-221]],'书院 '+side)
}
for(const side of [-1,1]){
 const x=-53+side*23
 test([[x,-175.5],[x,side===1?-193.75:-192]],'书院阶席 '+side)
}
test([[-53,-206],[-30,-206],[-24,-211],[-22,-218],[-23,-229],[-28,-239]],'书院东园')
assert.equal(w.walk(-20,-219,BODY),false)
assert(!w.walk(-25,-236,BODY),'旧梯院墙缺口已封闭')
for(const {name,path,runs} of academyStairs){
 const axes=roadAxes(path)
 for(const shift of [0,-.89,.89]){
  const track=path.map(([x,z],j)=>[x+shift*axes[j][0],z+shift*axes[j][1]])
  test(track,name+' 偏移 '+shift)
 }
 for(const r of runs)for(let i=0;i<=24;i++){
  const t=i/24
  const corner=(s,v)=>r.point(r.start+(r.end-r.start)*t+s,v)
  assert.equal(clearStairs([corner(-.01,-1.44),corner(.01,-1.44),corner(.01,1.44),corner(-.01,1.44)]).length,0,name+'踏步上不能有草地')
 }
 for(const r of runs)for(const side of [-1,1]){
  for(const t of [.15,.5,.85]){
   const p=r.point(r.start+t*(r.end-r.start),side*1.55)
   assert.equal(ground(...p,'new'),campusLevel(...p),name+'栏外直坡')
   const q=r.point(r.start+t*(r.end-r.start),side*1.4)
   assert(ground(...q,'new')<r.top+(r.base-r.top)*t,name+'踏步露出')
  }
  assert(!w.walk(...r.point((r.start+r.end)/2,side*1.5),BODY),name+'侧栏碰撞')
 }
 test(route3(w,path[0],path.at(-1)),name+'自动路线')
}
assert.equal(w.walk(-53,-183,BODY),false)
test(route3(w,[-53,-137],[-53,-221]),'书院自动路线')
test(route3(w,[0,45],[0,-74]),'校门到办公楼')
console.log('PASS')
`
eval(require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'iife',write:false,bundle:true}).outputFiles[0].text)
