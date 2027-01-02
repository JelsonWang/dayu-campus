const esbuild=require('esbuild')
const root=`
import {campuses,len,mix} from './data.js'
import {eastBridge} from './dimensions.js'
import {use} from './world.js'
import {oldSite} from './old.js'
import {newSite} from './new.js'
import {groundBase} from './landscape.js'
import {galleryDestinations} from './skyway.js'
import {BODY,Navigator} from './nav.js'
import {roomPose,hallPose,homeY,roomByExam} from './decks.js'
import {stepY,route3,stairFlight,inspectFloor,wingAt,floorY,inPassage,roomRay} from './storey.js'
let fail=0,order=0
function bad(...msg){fail++;if(fail<48)console.log('FAIL',...msg)}
function check(w,r,desc){
 order++
 if(!r){bad(desc,'无可用路径');return}
 let prev=r[0][2]
 for(let i=0;i<r.length;i++){
  const a=r[i-1]||r[i],b=r[i],n=Math.max(1,Math.ceil(len(a,b)/.087))
  for(let j=1;j<=n;j++){
    const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n),y=mix(a[2],b[2],j/n)
    const h=stepY(w,x,z,prev,BODY-.001)
    if(h==null||Math.abs(h-y)>.245&&wingAt(w,x,z)){
      bad(desc,'台阶或碰撞',x.toFixed(3),z.toFixed(3),y.toFixed(3),h,prev,'段',a,b);return
    }
    prev=h
  }
 }
}
for(let i=1;i<=74;i++)if(!roomByExam(i))bad(i)
const point=p=>[p.vx,p.vz,p.fy]
for(let id of ['old','new']){
 let w=use(campuses[id])
 groundBase(w.data);if(id==='old')oldSite();else newSite()
 w.nav=new Navigator(w)
 let rooms=[],seen=new Set
 let start=order
 let gate=w.data.start.slice(0,2)
 for(let b of w.buildings){
   let street=b.id==='lab1'?[b.x+.57,b.F+2.75,.311]:[b.x,b.F+3.4,0]
   let before=order,enter=0
   if(!w.walk(...street.slice(0,2),.33))street=[b.x,b.F+2.01,0]
   for(let l of b.levels){
    let f=l.f
    for(let o of l.rooms){
      let a=point(roomPose(b,f,o)),desc=b.id+' '+(f+1)+'-'+o.short+' '+o.x
      let h=point(hallPose(b,f,o.x))
      if(o.exam){if(seen.has(o.exam))bad('duplicate',o.exam);seen.add(o.exam)}
      if(stepY(w,...a,.30)===null)bad(desc,'课室落点',a)
      if(stepY(w,...h,.30)===null)bad(desc,'走廊落点',h)
      check(w,route3(w,h,a),desc+' 从走廊进入')
      check(w,route3(w,street,a),desc+' 从楼下进入')
      check(w,route3(w,a,street),desc+' 离开')
      if(o.kind==='C'||o.kind==='B'){
       const frontX=o.x-o.axis*o.door
       if(b.mapId==='westclass'&&!(o.axis===-1&&o.boardX>o.x&&a[0]<o.x))bad(desc,'萤竹楼应从西侧后排看东墙黑板')
       let door=[frontX,b.hall,l.y],inside=[frontX,b.front-1.62,l.y]
       check(w,[door,inside],desc+' 经前门')
       check(w,[[a[0],b.hall,l.y],a],desc+' 经后门')
      }
      if(o.kind!=='P')rooms.push(a)
      enter++
    }
    if(f===b.n-1)continue
    for(let s of b.stairs){
     if(f<s.minFloor)continue
     let r=stairFlight(b,s,f)
     check(w,r,b.id+' '+f+' 上楼')
     check(w,r.slice().reverse(),b.id+' '+f+' 下楼')
     for(let j=1;j<r.length-1;j++){
      let p=r[j],q=r[j+1],m=p.map((a,i)=>(a+q[i])*.5)
      for(let t of [r[0],r.at(-1)])check(w,route3(w,m,t),b.id+' '+f+' 梯间续走 '+j)
     }
    }
   }
   console.log(b.name,enter,'open rooms',order-before,'tests',fail,'cumulative errors')
 }
 for(let p of w.data.points){
  let a=[p.vx,p.vz]
  check(w,route3(w,gate,a),p.name+' 校门')
 }
 if(process.argv.includes('all')){
   for(let j=0;j<rooms.length;j++)check(w,route3(w,rooms[j],rooms[(j*13+29)%rooms.length]),'跨楼 '+j)
 }
 if(id==='new'){
   const wing=id=>w.buildings.find(b=>b.id===id)
   const second=wing('eclass').y(1),third=wing('eclass').y(2)
   if(w.sky.length!==3)bad('应有三组南北楼')
   const lize=point(hallPose(wing('eclassN'),2)),mei=point(hallPose(wing('emei'),2))
   for(const [a,b] of [[lize,mei],[mei,lize]]){
    const path=route3(w,a,b)
    check(w,path,'丽泽楼和梅国楼之间经地面往返')
    // 直线路段可能横跨整条校道，中间不一定有寻路节点。
    if(!path?.some(([,z,y],i)=>i>0&&(z+147)*(path[i-1][1]+147)<=0&&Math.max(y,path[i-1][2])<.3))bad('跨组路线没有下楼')
   }
   for(const y of [second,third])for(let x=50;x<=62;x+=.5)
    if(stepY(w,x,-147,y)!=null)bad('梅国楼与主环廊之间仍有落脚面',x,y)
   for(let s of w.sky){
    if(s.branches.length!==2||new Set(s.branches.map(t=>t.b.mapId)).size!==1)bad('环廊分组错误')
    const [north,south]=s.branches.map(t=>t.b)
    if(north.mapId!=='emei'){
     const k=s.side,z=north.hall
     for(const b of [north,south]){
      const start=[k*(s.edge+3),b.hall,homeY],outside=[s.main,b.hall,.15]
      for(const offset of [-.85,0,.85]){
       const t=b.hall+offset
       check(w,[[start[0],t,homeY],[s.main,t,.15]],b.name+' 一层廊口')
       if(stepY(w,k*s.edge,t,second)!=null)bad(b.name,'误拆二层墙')
      }
      for(const path of [route3(w,start,outside),route3(w,outside,start)]){
       check(w,path,b.name+' 往返柱廊')
       if(!path?.every(p=>Math.abs(p[1]-b.hall)<1.5))bad('一层出口绕行',b.name)
      }
     }
     const board=w.signs.find(o=>o.font==='gradeBoard'&&o.p[0]*k>0)
     if(!board||board.p[2]>=north.front||board.p[2]<=s.office.back)bad('北楼墙面缺成绩单',k)
     check(w,[[k*(s.edge-1),z,.15],[k*(s.edge-1),s.boardZ-2.5,.15]],'成绩单前无柱')
     const entrance=[35*k,z,.15],corridor=[k*(s.edge+3),z,homeY]
     if(stepY(w,...entrance)!==.15||stepY(w,k*33,z,.15)!=null)bad('芷宾楼门厅边界',k)
     for(const path of [route3(w,corridor,entrance),route3(w,entrance,corridor)]){
      check(w,path,'北楼经校道直达芷宾楼侧门')
      if(!path?.every(p=>Math.abs(p[1]-z)<1))bad('侧门未正对北楼',k)
     }
     for(const pose of galleryDestinations(w,north,0)){
      const goal=[pose.vx,pose.vz,floorY(w,pose.vx,pose.vz)]
      check(w,route3(w,gate,goal),'校门至'+pose.name)
      check(w,route3(w,goal,corridor),pose.name+'返回北楼')
     }
     for(const y of [second,third])for(const t of [-95,south.hall])
      if(stepY(w,k*52.7,t,y)!=null)bad('旧廊桥残留',k,t,y)
     for(const x of [56.5,58.3])check(w,[[k*x,z+7,0],[k*x,z-7,0]],'穿过挑空楼厅')
     if(stepY(w,k*56.5,z,second)!=null)bad('楼厅内不应有二层楼板')
     const [office,passage]=galleryDestinations(w,north).map(point)
     const {x,door}=s.office
     check(w,[[x,z,third],[x,door-4.6,third]],'从楼厅穿过办公室门到窗前')
     for(const [u,v] of [[x+2,door],[x-2.23,door-2.65],[x+2.23,door-3.6],[0,z+1.85]])
      if(stepY(w,u,v,third)!=null)bad('穿过办公室隔断、家具或内廊墙面',u,v)
     for(const u of [s.main,51*k,x])if(stepY(w,u,z,0)!==.15)bad('廊下瓷砖高度',u,z)
     if(stepY(w,k*45,z,0)!==0||stepY(w,s.main-3*k,-95,.15)!==0)bad('瓷砖超出廊下范围',k)
     if(stepY(w,x,door-2,second)!=null)bad('办公室下方二层应挑空')
     for(let u=-62;u<=62;u+=.25)if(stepY(w,u,z,third)!==third)bad('芷宾楼三层内廊中断',u)
     for(const dest of [passage,[-x,office[1],third],point(hallPose(north,2)),[s.main,-45,third]]){
      for(const path of [route3(w,office,dest),route3(w,dest,office)]){
       check(w,path,'办公室经芷宾楼与环廊往返')
       if(!path?.every(q=>q[2]===third))bad('办公室路线绕行楼下',dest)
      }
     }
     check(w,route3(w,gate,office),'校门至办公室')
     check(w,route3(w,office,gate),'办公室至校门')
     const arm=[k*45,z,third]
     const outerX=(k>0?south.slots.at(-1):south.slots[0]).x
     for(const z of [-51,-49])if(stepY(w,outerX,z,third)!=null||inPassage(w,outerX,z,third))bad("已拆外廊仍可通行",outerX,z)
     for(const p of [arm,[s.main,-45,third]]){
      if(!inPassage(w,...p)||stepY(w,...p)!==third)bad('环廊三层落点',p)
      if(stepY(w,p[0],p[1],second)!=null)bad('旧二楼廊道',p)
      const hit=roomRay(w,{x:p[0],y:third+1.6,z:p[1]},{x:0,y:-1,z:0},third)
      if(!hit||hit[2]!==third)bad('环廊点地行走',p)
      const dest=point(hallPose(north,2))
      for(const path of [route3(w,p,dest),route3(w,dest,p)]){
       check(w,path,'楼厅与三层各段往返')
       if(!path?.every(q=>q[2]===third))bad('三层绕行',p)
      }
     }
    }
    for(let t of s.branches){
     let q=t.knee
     if(q[2]!==third||Math.abs(q[0]-t.entry[0])>3)bad('必须紧贴楼端三层',t.b.id)
     if(stepY(w,q[0],q[1],second)!=null)bad('二层不能进入环廊',t.b.id)
     check(w,[t.entry,q],'三层走廊直接出楼')
     let below=stepY(w,q[0],q[1],0,.333)
     if(below!==.15)bad('廊下应为抬高的瓷砖',q,below)
     let seat=point(roomPose(t.b,2,t.b.levels[2].rooms[2]))
     check(w,route3(w,q,seat),'连廊到教室')
     check(w,route3(w,seat,q),'教室到连廊')
     check(w,route3(w,q,gate),'连廊到校门')
     check(w,route3(w,gate,q),'校门到连廊')
     for(let u of s.branches){
      if(t===u)continue
      let dest=point(roomPose(u.b,2,u.b.levels[2].rooms[1]))
      let path=route3(w,seat,dest)
      check(w,path,'同组三层环廊')
      if(!path?.every(p=>Math.abs(p[2]-seat[2])<.05))bad('楼间路线的高度有误',t.b.name,u.b.name)
      const lower=route3(w,point(hallPose(t.b,1)),point(hallPose(u.b,1)))
      check(w,lower,'二层经楼梯上三层换楼')
      if(!lower?.some(p=>p[2]===third))bad('二层换楼没有经过三层')
      let mid=q.map((x,i)=>(x+u.knee[i])/2)
      check(w,route3(w,mid,dest),'连廊中途接续')
      check(w,route3(w,mid,gate),'连廊中途下楼')
     }
    }
   }
 }else{
   // 只查几何体和障碍，避免把贴在栏板上的竖线当成柱子。
   const li=w.buildings.find(b=>b.id==='li'),z=li.F
   const wings=li.slots.filter(r=>Math.abs(r.x-li.x)>li.lobby.porch.half)
   const axes=[...wings.map(r=>r.x),li.slots[0].r,li.slots.at(-1).l]
   const posts=w.batches['box:cream'].filter(([[x,y,t],[a,h,d]])=>
    Math.abs(t-z)<.01&&Math.abs(x-li.x)<li.width/2&&a>=.3&&d>=.3&&h>li.H-.4)
   if(axes.length!==6)bad('丽泽楼两翼柱位数量')
   for(let f=0;f<4;f++){
    const y=li.y(f),next=li.y(f+1)
    for(const x of axes){
     const matches=posts.filter(([[u,v],[a,h]])=>Math.abs(u-x)<.01&&v-h/2<=y+.01&&v+h/2>=next-.23)
     if(matches.length!==1)bad('丽泽外柱缺失、重复或未接梁',f+1,x)
     // 沿柱脚靠山墙的半边试走，避开二楼西侧原有的同学站位。
     const testX=x+Math.sign(x-li.x)*.158
     if(stepY(w,testX,z-.45,y,.305)!=null||stepY(w,testX,z-.57,y,.305)==null)bad('丽泽柱脚边界',f+1,x)
     const hall=point(hallPose(li,f,x))
     if(stepY(w,...hall,.305)==null)bad('丽泽柱前走廊落点',f+1,x)
    }
    const west=point(hallPose(li,f,li.left+1.2)),east=point(hallPose(li,f,li.right-1.2))
    for(const [p,q] of [[west,east],[east,west]]){
     const path=route3(w,p,q)
     check(w,path,'丽泽楼外廊东西对穿')
     if(path?.some(t=>Math.abs(t[2]-y)>.01))bad('丽泽走廊不应绕行其他楼层',f+1)
    }
   }
   console.log('丽泽外廊 6 处柱位 × 4 层，柱脚碰撞与横向通行已检查')
   let a=w.buildings[2],b=w.buildings[3]
   const {left,right,far,near,rise}=eastBridge,midX=(left+right)/2
   if(Math.abs(right-left-2)>1e-6||Math.abs(a.right-left)+Math.abs(b.left-right)>1e-6)bad('两楼净距和桥长')
   if(Math.abs(a.F-a.front-3.6)>1e-6)bad('萤竹走廊宽度')
   if(Math.abs((near-far)-(b.F-b.front)-1)>1e-6)bad('天桥宽度')
   if(stepY(w,midX,a.hall,a.y(5))!==null)bad('六层出现悬空天桥')
   for(let f=0;f<5;f++){
    const z=b.hall,middle=[midX,z,(a.y(f)+b.y(f))/2]
    if(Math.abs(a.y(f)-b.y(f)-(f?2*rise:0))>1e-6)bad('跨楼高差',f)
    for(const v of f?[far+.06,near-.06]:[near-.06])if(stepY(w,midX,v,middle[2])!==null)bad('越过桥栏',f,v)
    if(!f){
     const north=-22.1
     for(const x of [midX-.46,midX,midX+.46]){
      const hall=[x,z,homeY],yard=[x,north,floorY(w,x,north)]
      for(const [from,to] of [[hall,yard],[yard,hall]]){
       let h=from[2]
       for(let i=1;i<=320;i++){
        const v=mix(from[1],to[1],i/320),next=stepY(w,x,v,h,BODY)
        if(next==null||Math.abs(next-h)>.175){bad('小天桥北口通道受阻',x,v,h,next);break}
        h=next
       }
       if(Math.abs(h-to[2])>.001)bad('北口落脚高度',x,h,to[2])
       if(x===midX){
        const path=route3(w,from,to)
        check(w,path,'小天桥首层北口至车棚')
        if(path?.some(p=>Math.abs(p[0]-x)>.68))bad('小天桥北口绕行',path)
       }
      }
     }
    }
    const west=[left-.63,z,a.y(f)],east=[right+.63,z,b.y(f)]
    for(const [from,to] of [[west,east],[east,west]]){
     let h=from[2],count=0
     for(let i=1;i<=80;i++){
      const x=mix(from[0],to[0],i/80),next=stepY(w,x,z,h)
      if(next==null){bad('桥面断开',f,x);break}
      if(Math.abs(next-h)>.001){
       if(Math.abs(Math.abs(next-h)-rise)>.001)bad('单级高度',f,x,h,next)
       count++
      }
      h=next
     }
     if(count!==(f?2:0)||Math.abs(h-to[2])>.001)bad('双向踏步',f,h,count)
     const path=route3(w,from,to)
     check(w,path,'跨楼双向步行')
     if(path&&(Math.abs(path[0][2]-from[2])>.001||Math.abs(path.at(-1)[2]-to[2])>.001))bad('天桥路线两端标高',f)
     if(f){
      const tx=to===east?right-.16:left+.16,dy=to[2]-from[2]-1.65
      const hit=roomRay(w,{x:from[0],y:from[2]+1.65,z},{x:tx-from[0],y:dy,z:0},from[2])
      if(!hit||Math.abs(hit[2]-to[2])>.001)bad('点选对面平台',f,tx,hit)
     }
    }
    check(w,route3(w,middle,gate),'跨楼后返回校门')
    for(let t of [a,b])check(w,route3(w,middle,point(hallPose(t,f))),'外廊中途转向')
   }
 }
 console.log('PASS status',id,'routes',order-start,'exam',seen.size,'rooms',rooms.length,'stairs',w.buildings.reduce((a,b)=>a+b.stairs.length,0))
}
if(fail)throw Error(fail+' errors of '+order)
console.log('PASS',order)
`
eval(esbuild.buildSync({stdin:{contents:root,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'iife'}).outputFiles[0].text)
