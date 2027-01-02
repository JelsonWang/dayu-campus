const esbuild=require('esbuild')
const code=`
import {diningEastZ,diningWestZ} from './dimensions.js'
import {campuses,len,mix} from './data.js'
import {use} from './world.js'
import {oldSite} from './old.js'
import {newSite} from './new.js'
import {groundBase} from './landscape.js'
import {BODY,Navigator} from './nav.js'
import {roomPose,hallPose,homeY,roomByExam} from './decks.js'
import {stepY,route3,stairFlight,inspectFloor,wingAt,floorY} from './storey.js'
const point=p=>[p.vx,p.vz,p.fy]
let fail=0
for(let id of ['old','new']){
 let w=use(campuses[id])
 groundBase(w.data);if(id==='old')oldSite();else newSite()
 w.nav=new Navigator(w)
 let tests=0,paths=0,blocks=0
 function geometry(b){
  const width=b.width+7, rows=new Map(),offset=b.left-3.5
  const cell=(x,y,z)=>Math.floor((x-offset)*.5)+101*Math.floor((z-b.N+3)*.5)+8192*Math.floor(y*.5)
  const add=(x,y,z,u,v,t,c,s,tag,r,dir,color)=>{
    if(x<offset-1||x>b.right+4.5||z<b.N-3||z>b.F+4.5||y<-.1||y>b.y(b.n)+2)return
    let dx=Math.abs(c*u)+Math.abs(s*t)+.25,dz=Math.abs(s*u)+Math.abs(c*t)+.25,dy=v+.25
    if(dir){dx=Math.abs(dir[0])*v+r+.25;dz=Math.abs(dir[2])*v+r+.25;dy=Math.abs(dir[1])*v+r+.25}
    let q={x,y,z,u,v,t,c,s,tag,r,dir,color}
    for(let i=Math.floor((x-offset-dx)*.5);i<=Math.floor((x-offset+dx)*.5);i++)
    for(let j=Math.floor((z-b.N+3-dz)*.5);j<=Math.floor((z-b.N+3+dz)*.5);j++)
    for(let k=Math.floor((y-dy)*.5);k<=Math.floor((y+dy)*.5);k++){
     let id=i+101*j+8192*k;if(!rows.has(id))rows.set(id,[])
     rows.get(id).push(q)
    }
    blocks++
  }
  for(let [tag,batch] of Object.entries(w.batches)){
    let box=tag.startsWith('box:'),cyl=tag.startsWith('cyl')
    if(!box&&!cyl)continue
    for(let [p,d,color,a,q,asset] of batch){
      if(box&&q)continue
      let [x,y,z]=p, [w0,h,d0]=d
      let arg=[w0*(box?.5:1),h*.5,d0*(box?.5:1),Math.cos(a),Math.sin(a),tag,cyl?w0:0,q,color]
      let o=w.repeats[asset]
      if(o)for(let item of o.copies){
        let xx=x+item.p[0]-o.o[0],yy=y+item.p[1]-o.o[1],zz=z+item.p[2]-o.o[2]
        if(yy+.5*h<b.y(0)+.32)continue
        add(xx,yy,zz,...arg)
      }
      else add(x,y,z,...arg)
    }
  }
  return (x,y,z,margin)=>{
   let arr=rows.get(cell(x,y,z))
   if(!arr)return
   for(let o of arr){
     const dx=x-o.x,dy=y-o.y,dz=z-o.z
     if(o.dir){
      let t=Math.max(-o.v,Math.min(o.v,dx*o.dir[0]+dy*o.dir[1]+dz*o.dir[2]))
      if((dx-o.dir[0]*t)**2+(dy-o.dir[1]*t)**2+(dz-o.dir[2]*t)**2<(o.r+margin)**2)return o
     }else if(Math.abs(dy)<o.v+margin&&(o.r?dx*dx+dz*dz<(o.r+margin)**2:Math.abs(dx*o.c-dz*o.s)<o.u+margin&&Math.abs(dx*o.s+dz*o.c)<o.t+margin))return o
   }
  }
 }
 for(let b of w.buildings){
   let inspect=geometry(b),hits=new Set(),p0=paths,n0=tests,memo=new Set()
   let check=(path,label)=>{
    if(!path){fail++;console.log('unreachable',b.name,label);return}
    paths++
    for(let j=1;j<path.length;j++){
     let p=path[j-1],q=path[j],d=len(p,q),n=Math.ceil(d/.092)
     for(let k=0;k<=n;k++){
       let t=k/(n||1),x=mix(p[0],q[0],t),z=mix(p[1],q[1],t),y=mix(p[2],q[2],t)
       let key=[x,y,z].map(k=>Math.round(k*80)).join('/')
       if(memo.has(key))continue
       memo.add(key)
       for(let [dy,r] of [[.407,.092],[.991,.119],[1.68,.134],[1.84,.101]]){
        tests++
        let o=inspect(x,y+dy,z,r)
        if(o&&!hits.has(o)){
          hits.add(o)
          if(fail++<18)console.log('collision',b.name,label,[x,y+dy,z].map(v=>v.toFixed(3)),o.tag,o.color,[o.x,o.y,o.z,o.u,o.v,o.t].map(v=>v.toFixed(2)))
        }
       }
     }
    }
   }
   for(let l of b.levels){
    const f=l.f
    for(let r of l.rooms){
      let q=point(roomPose(b,f,r)),desc=r.unit||r.label
      for(let s of b.stairs){
       if(f<s.minFloor)continue
       let st=point(hallPose(b,f,s.x))
       check(route3(w,st,q),desc+' 从梯口进入')
      }
      let near=b.stairs.slice().sort((p,s)=>Math.abs(p.x-q[0])-Math.abs(s.x-q[0]))[0]
      let start=w.safe(b.tower?b.x:near.x-1.06,b.F+3.8,4,.4)||[near.x-1.06,b.hall]
      check(route3(w,start,q),desc+' 从楼下走起')
      if(r.unit){
       for(let k of [-1,1])check([[r.x+k*r.door,b.hall,l.y],[r.x+k*r.door,b.front-1.87,l.y]],desc+' 门口')
       check([q,[r.axis<0?r.r-1.965:r.l+1.965,r.cz,l.y]],desc+' 课桌间')
      }
    }
    if(f<b.n-1)for(let s of b.stairs){
      if(f<s.minFloor)continue
      const path=stairFlight(b,s,f)
      check(path,'梯间 '+(f+1))
      for(const offset of [-.34,.34]){
       const [p,q]=b.tower?path.slice(4,6):path.slice(3,5)
       check([p,q].map(([x,z,y])=>b.tower||s.entry&&!f?[x+offset,z,y]:[x,z+offset,y]),'转弯平台 '+(f+1))
      }
    }
    if(b.dining&&f===0){
     // 西门与挑廊圆柱对齐后，先沿檐下到门心，入厅左转走到桌间横道。
     const path=[[l.left+1,-77],[l.left+1,diningWestZ],[7.414,diningWestZ],[7.414,-77],
      [28.625,-77],[28.625,diningEastZ],[l.right-.47,diningEastZ]].map(([x,z])=>[x,z,l.y])
     check(path,'西门经桌间横道穿过东侧通道')
     check(path.slice().reverse(),'从东院回到西门檐下')
    }
    else if(b.id==='ying'&&f===0){
     // 两扇锁门把首层分为西梯厅、阅览室和东梯厅。分别探查净空，跨段按实际路线走正门。
     const west=b.stairs[0].r,east=b.stairs[1].l
     const at=x=>[x,b.hall,l.y]
     for(const [a,c,label] of [[l.left+.86,west-.5,'西梯厅'],[west+.5,east-.5,'阅览室窗边'],[east+.5,l.right-.86,'东梯厅']]){
      check([at(a),at(c)],label)
     }
     for(const [door,inside] of [[west,1],[east,-1]]){
      if(!inspect(door,l.y+1,b.hall,.05)||w.walk(door,b.hall,BODY)){
       fail++;console.log('missing locked door',b.name,door)
      }
      const lobby=at(door-inside),room=at(door+inside)
      for(const [a,c] of [[lobby,room],[room,lobby]])check(route3(w,a,c),'绕行阅览室正门')
     }
    }
    else check([[l.left+.86,b.hall,l.y],[l.right-.86,b.hall,l.y]],'整条走廊')
    if(b.dining&&f){
     if(f===1)check([[.63,diningWestZ,l.y],[9.24,diningWestZ,l.y]],'西廊穿过二楼小卖部卷帘门')
     const path=[[.63,-71.87],[3.1,-71.87],[3.1,b.hall],[45.72,b.hall],[45.72,-81.5],[42.64,-81.5],[42.64,-89.55]]
     check(path.map(([x,z])=>[x,z,l.y]),'弧廊与东廊折角')
     check(route3(w,[.63,-71.87,l.y],[42.64,-89.55,l.y]),'沿弧廊和横廊自动步行')
    }
    if(f===0)for(const s of b.stairs)if(s.rear||s.entry){
     const x=s.entry?.pass??s.x-s.dir*s.w/4
     for(const k of [-.14,0,.14])check(s.entry?[[x+k,b.N-1.65,l.y],[x+k,b.B-.8,l.y],[b.x,b.B-.8,l.y],[b.x,b.hall,l.y]]:[[x+k,b.N-1.65,l.y],[x+k,b.hall,l.y]],'楼梯后门')
    }
   }
   console.log(b.name,'paths',paths-p0,'probes',tests-n0,'hits',hits.size)
 }
 console.log(id,'paths',paths,'probes',tests,'geometry',blocks)
}
if(fail)throw Error(fail+' collision(s)')
console.log('PASS spatial geometry')
`
eval(esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'iife'}).outputFiles[0].text)
