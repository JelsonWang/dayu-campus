const {run}=require('./dev.cjs')
const assert=require('node:assert/strict')
run(async({page,call,shot})=>{
 const centre=await page.evaluate(()=>{
  const {buildings,w,route3}=art.session()
  const b=buildings.find(k=>k.id==='ying'),rooms=b.levels[0].rooms.filter(r=>r.kind==='R')
  if(rooms.length!==6)throw Error('C101 六个开间')
  const heights=w.batches['box:wood'].filter(([,s])=>Math.abs(s[0]-.825)<.001&&Math.abs(s[2]-5.18)<.001).map(([p])=>p[1]-b.y(0))
  if(!heights.some(h=>Math.abs(h-1.007)<.005)||!heights.some(h=>Math.abs(h-2.687)<.005))throw Error('阅览室中间矮柜与两侧高架高度')
  const walk=path=>{
   art.view(...path[0].slice(0,2),0)
   const {moveBy,foot}=art.session()
   for(const [x,z] of path){
    moveBy(x-foot.x,z-foot.z)
    if(Math.hypot(x-foot.x,z-foot.z)>.005)throw Error('受阻 '+[x,z]+' 实到 '+[foot.x,foot.z])
   }
  }
  // 梯间留墙厚后，六组桌架不再以房间中轴为中心。根据实际桌、架两侧测净距，再走桌边。
  const obs=w.decks.find(d=>d.b===b).levels[0].obs
  const shelves=obs.filter(o=>Math.abs(o.d-2.59)<.001).sort((a,b)=>a.x-b.x)
  const desks=obs.filter(o=>Math.abs(o.d-1.299)<.001&&o.z>rooms[0].cz).sort((a,b)=>a.x-b.x)
  if(desks.length!==6||shelves.length!==6)throw Error('检查六跨阅览桌架')
  const runs=desks.map((d,i)=>{
   const post=obs.find(o=>Math.abs(o.x-rooms[i].l)<.01&&o.z<d.z&&o.d>.5)
   if(i&&!post)throw Error('找不到窗边立柱 '+i)
   const l=i?Math.max(post.x+post.w,shelves[i-1].x+shelves[i-1].w):b.stairs[0].r+.12
   const r=shelves[i].x-shelves[i].w
   if(d.x-d.w-l<.65||r-d.x-d.w<.58)throw Error('桌边净宽不足 '+i)
   return [(l+d.x-d.w)/2,(r+d.x+d.w)/2]
  })
  for(const j of [-1,1]){
   const pts=runs.flatMap(([left,right],i)=>{
    const z=rooms[i].cz+j*3.86,end=rooms[i].cz+j*2.99
    return [[left,z],[right,z],...(i<5?[[right,end],[runs[i+1][0],end]]:[])]
   })
   for(const path of [pts,pts.slice().reverse()]){
    walk(path)
    const p=route3(w,[...path[0],b.y(0)],[...path.at(-1),b.y(0)])
    if(!p||p.some(q=>Math.abs(q[1]-path[0][1])>1.25))throw Error('绕出窗边过道')
    walk(p)
   }
   for(const r of rooms){
    const z=r.cz+j*3.86
    art.view(r.x,z,0)
    const {moveBy,foot}=art.session()
    // 临街侧原走廊并入阅览室。靠街一排在外立面阻挡，内侧窗边仍保留过道。
    const limit=j>0?b.F:b.N,step=Math.abs(limit-z)+.85
    moveBy(0,step*j)
    if(j*(foot.z-limit)>=-.19||Math.abs(foot.z-limit)>.82)throw Error('外墙未挡住人物或内侧仍有旧隔墙 '+[r.index,j,z,foot.z,limit])
    moveBy(0,-step*j)
    if(j*(foot.z-r.cz)<3.45)throw Error('穿椅背')
    const i=rooms.indexOf(r),right=runs[i][1]
    for(const x of runs[i])walk([[x,r.cz-3.86],[x,r.cz+3.86],[x,r.cz-3.86]])
    art.view(right,r.cz,0)
    const s=art.session()
    s.moveBy(3,0)
    if(s.foot.x>shelves[i].x-shelves[i].w-.17)throw Error('穿书架')
   }
  }
  // 两道门内外均可达，狭长窗墙、固定玻璃和门芯墙不能被穿过。
  for(const direction of [-1,1]){
   const x=b.x+direction*2.149,street=[x,b.F+1.44],inside=[x,b.hall]
   walk([street,inside])
   walk([inside,street])
   for(let t=.02;t<2.94;t+=.1)if(w.walk(b.x+t*direction,b.F,.2)&&Math.abs(t-2.149)>.8)throw Error('门边遗漏阻挡 '+t)
  }
  for(const r of rooms){
   const here=art.session().inspectFloor(w,r.x,b.hall,b.y(0))
   if(here?.r!==r)throw Error('窗边未纳入阅览室')
   if(art.session().inspectFloor(w,r.x,b.hall,b.y(1))?.r)throw Error('二层走廊封闭')
  }
  for(let x=b.left+.17;x<b.stairs[1].l;x+=.11){
   if(x>b.stairs[0].l&&x<b.stairs[0].r)continue
   if(Math.abs(Math.abs(x-b.x)-2.149)>.86&&w.walk(x,b.F,.21))throw Error('窗墙有缺口 '+x)
  }
  walk([[b.terrace.right-1.5,b.F+1],[b.terrace.right-1.5,b.hall],[b.stairs[0].x,b.hall]])
  walk([[b.stairs[1].x,b.F+1.5],[b.stairs[1].x,b.hall]])
  for(const [stair,dir] of [[b.stairs[0],1],[b.stairs[1],-1]]){
   const end=dir===1?stair.r:stair.l
   for(let z=b.front+.1;z<b.F;z+=.1)if(w.walk(end,z,.18))throw Error('梯厅侧门未锁 '+[end,z])
   for(const side of [1,-1]){
    art.view(end+side,b.hall,0)
    const {moveBy,foot}=art.session()
    moveBy(-side*2,0)
    if(side*(foot.x-end)<.2)throw Error('穿过阅览室侧门')
   }
   const start=[stair.x,b.hall,b.y(0)],finish=[end+dir*2,b.hall,b.y(0)]
   for(const [from,to] of [[start,finish],[finish,start]]){
    const path=route3(w,from,to)
    if(!path?.some(([x,z])=>z>b.F))throw Error('应从正门绕行 '+JSON.stringify({from,to,path}))
    walk(path)
   }
  }
  // 食堂西区接桌、东侧蓝凳间的通道和教室课桌间的三条纵向过道。
  walk([[7.56,-75],[7.56,-64]])
  walk([[13.43,-76.6],[13.43,-63.78]])
  walk([[28.625,-69.34],[41.94,-69.34]])
  const a=buildings.find(k=>k.id==='guang').levels[0].rooms[0]
  for(const offset of [-2.094,0,2.094])walk([[a.x-2.3,a.cz+offset],[a.x+2.55,a.cz+offset]])
  return [rooms[1].x-2.9,rooms[1].cz+3.86]
 })
 console.log('PASS C101 along both windows, around all shelves, obstructions, classroom, dining')
 const [x,z]=centre
 await call('view',x,z,-Math.PI/2,-.25)
 await shot('reading-clear')
 await page.keyboard.down('w')
 try{await page.waitForFunction(x=>art.session().foot.x>x+1,x,{timeout:6500})}
 finally{await page.keyboard.up('w')}
 const moved=await call('pose')
 assert(Math.abs(moved.z-z)<.03)
 await call('view',x,z,-Math.PI/2,-.39)
 await call('still')
 await page.keyboard.down('Alt')
 try{await page.mouse.click(540,331)}finally{await page.keyboard.up('Alt')}
 await page.waitForFunction(x=>art.session().foot.x>x+2.1&&!art.session().guide,x,{timeout:10000})
 const arrived=await call('pose')
 assert(Math.abs(arrived.z-z)<.14)
 assert(arrived.x<x+5)
 console.log('PASS W and Alt-click to walk the window aisle',arrived.x-x,arrived.z-z)
},{hash:'?walk=1#old/code/C101'}).catch(e=>{console.error(e);process.exitCode=1})
