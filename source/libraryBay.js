import {W,at,box,cyl,beam,face,glassPanel,block,seg,shadow,mark,zone} from './world.js'
import {libraryStairs} from './dimensions.js'

// 局部原点在三拱门北沿，向西为正。梯间的折窗和旁边的直墙都与楼板相接。
export function stairFront(side,building){
 const {axis,half,run,west,westRun}=libraryStairs
 W.part='图书馆北 · 梯间'
 function wing(u,w,d,hollow=false){
  if(hollow){
   for(const k of [-1,1])box(u+k*(w/2-.088),8.14,d/2,.176,16.28,d,'#eeede6','cream')
   box(u,.464,d/2,w+.045,.928,d,'#716e66','stone')
  }else box(u,8.14,d/2,w,16.28,d,'#eeede6','cream')
  box(u,16.429,d/2,w,.298,d,'#b5b1a9','stone')
  block(u,d/2,w,d,16.58)
  mark(u,d/2,w,d,'#9b856c',3)
  shadow(u,d*.62,w+2,d+1.85,.46,.133)
 }
 wing(side*axis,2*half,run-.16,true)
 if(side>0){
  const w=west-axis-half
  wing(west-w/2,w,westRun)
  box(west-w/2,16.527,westRun,w+.05,.16,.132,'#e6e2d7')
  box(west,16.527,westRun/2,.135,.16,westRun,'#e6e2d7')
  for(let i=0;i<4;i++){
   const y=2.17+i*3.83
   box(west-w/2,y,westRun+.018,.88,2.136,.062,'#819da3','glass')
   box(west-w/2,y+.664,westRun+.066,.88,.058,.075,'#e7e3db')
   box(west-w/2,y-1.086,westRun+.038,1.002,.073,.236,'#e0ddcf','stone')
  }
 }
 at(side*axis,run,0,()=>libraryBay(side,building))
}

// 北侧樟树下仰拍。转角窗沿三段折线转到端墙，窗上横披和下层压檐连续相接。
function libraryBay(side,building){
 const warm='#efe9d8',sill='#eee7d7',aluminium='#e2e2da',glass='#6c97a4'
 const {half,run}=libraryStairs
 const poly=[[-half,-.241],[-half,.458],[-1.161,1.736],[1.161,1.736],[half,.458],[half,-.241]]
 // 玻璃与转台一起抬高半层，每个窗洞下沿都与室内的窗台相接。
 const floors=Array.from({length:building.n-1},(_,i)=>building.y(i)+building.H/2)
 const outline=[[-half,-run],...poly,[half,-run]]
 for(const y of floors){
  face(outline.map(([x,z])=>[x,y+.796,z]),'#dedbd1','stone')
  face(outline.map(([x,z])=>[x,y+2.816,z]).reverse(),'#eae9e1')
 }
 const list=[1,2,2,2,1]
 W.part='图书馆北 · 折角窗'
 zone('libraryBay'+side,0,.729,5.246,2.19,16.513)
 mark(0,.659,5.15,1.855,'#baa98a',4,.68)
 shadow(0,.626,7.41,4.9,.354,.177)
 block(0,.14,5.095,.831,16.518)
 block(0,1.087,2.45,1.364,16.518)
 for(let j=0;j<5;j++){
  const a=poly[j],b=poly[j+1]
  seg(a,b,d=>{
   if(j===1||j===3)block(0,-.181,d,.458,16.46)
   const band=(lo,hi,color)=>box(0,(lo+hi)/2,-.06,d+.116,hi-lo,.337,color)
   band(0,.927,'#716e66')
   band(.927,floors[0]+.796,warm)
   // 三拱门旁的底层小窗低于楼梯转台。
   if(j===2){
    box(0,1.532,.126,1.405,1.155,.07,'#dae0de')
    box(0,1.532,.179,1.295,1.046,.053,'#667977','glass')
    for(let i=-4;i<=4;i++)box(.144*i,1.532,.222,.019,1.061,.028,'#564e45','metal')
    box(0,1.786,.221,1.301,.03,.031,'#514e47','metal')
   }
   for(let f=0;f<floors.length;f++){
    const lo=floors[f]+.796,hi=floors[f]+2.816,v=(lo+hi)/2,k=list[j]
    glassPanel(0,v,0,d,hi-lo,{tint:glass})
    for(let i=0;i<=k;i++)box(d*(i/k-.5),v,.014,.067,hi-lo,.113,aluminium,'metal')
    for(const y of [lo,hi-.431,hi])box(0,y,.022,d+.034,.058,.106,aluminium,'metal')
    band(hi,f===floors.length-1?16.592:floors[f+1]+.796,warm)
    box(0,lo-.058,.022,d+.075,.095,.323,sill,'stone')
    box(0,hi+.041,.012,d+.076,.076,.311,'#d4d0c6')
   }
   box(0,16.548,.019,d+.134,.102,.341,sill,'stone')
  })
 }
 face(poly.map(([x,z])=>[x,16.596,z]),'#b4afa6','stone')
 // 立管沿两翼靠窗的接缝下引，绕过窗台。
 const x=-side*2.689
 cyl(x,8.018,.232,.068,15.794,'#d7d7cc','metal')
 for(let i=0;i<4;i++)cyl(x,.789+3.83*i,.232,.081,.071,'#b6b8ae','metal')
 beam([x,15.865,.232],[x,16.001,-.225],.071,aluminium,'metal')
 beam([x,.742,.233],[x,.42,.564],.072,aluminium,'metal')
 cyl(x,.31,.564,.072,.253,aluminium,'metal')
}
