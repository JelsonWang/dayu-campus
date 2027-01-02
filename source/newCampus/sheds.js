import {W,at,box,ell,beam,face,block,pad,mark,shadow} from '../world.js'
import {PI,rng} from '../data.js'

// 车头朝架内。轮毂和胎面共轴，挡风板、镜杆和手把共用车身局部坐标。
function scooter(c,basket){
 const dark='#2b2c31',metal='#858b8f'
 for(const x of [-.576,.564]){
  beam([x,.267,-.084],[x,.267,.084],.232,dark,'flat',12)
  beam([x,.267,-.089],[x,.267,.089],.158,metal,'metal',10)
  beam([x,.267,-.103],[x,.267,.103],.084,'#3d4041','metal',7)
 }
 box(-.309,.433,0,.696,.284,.391,c,'paint')
 box(-.445,.58,0,.46,.219,.389,dark)
 box(.148,.294,0,.637,.097,.371,dark)
 ell(-.313,.717,0,.442,.109,.241,'#393638','flat')
 box(-.576,.578,0,.318,.197,.416,c,'paint')
 box(-.735,.58,0,.048,.114,.251,'#bc4b41')
 beam([.343,.293,0],[.586,.905,0],.145,c,'paint',8,.11)
 beam([.564,.243,0],[.524,1.009,0],.039,metal,'metal',6)
 beam([.505,1.012,-.307],[.505,1.012,.307],.036,dark,'flat',6)
 ell(.545,.929,0,.131,.135,.192,c,'paint')
 ell(.636,.936,0,.052,.107,.145,'#f2efdc','glass')
 for(const s of [-1,1]){
  beam([.526,1.035,s*.196],[.564,1.222,s*.29],.011,metal,'metal',4)
  ell(.57,1.241,s*.29,.031,.058,.083,dark)
 }
 if(basket){
   box(.8,.621,0,.273,.209,.336,'#676565','metal')
   box(.8,.723,0,.279,.031,.359,dark,'metal')
   box(.798,.743,0,.223,.008,.294,'#474747')
 }
 shadow(0,0,2.09,.811,.61,.032)
 block(0,0,1.702,.503,1.04)
}
function bay(x,mid,l,s,rand){
 const metal='#37404a',n=Math.ceil(l/4.68),d=l/n
 at(x,mid,s>0?0:PI,()=>{
  mark(0,0,2.354,l,'#647578',3)
  box(0,1.469,0,.081,.088,l,metal,'metal')
  for(let i=0;i<=n;i++){
   const z=i*d-l/2
   box(0,1.305,z,.112,2.625,.103,metal,'metal')
   box(0,.067,z,.232,.121,.216,'#575d5f','metal')
   for(const k of [-1,1]){
    beam([0,1.889,z],[k*1.076,2.489,z],.048,metal,'metal',5)
    beam([0,2.663,z],[k*1.382,2.459,z],.061,metal,'metal',5)
    if(i<n)for(let j=1;j<4;j++)beam([0,2.66,z+j*d/4],[1.354*k,2.49,z+j*d/4],.028,metal,'metal',4)
   }
  }
  for(const k of [-1,1]){
   const a=-l/2,b=l/2
   face([[0,2.698,a],[k*1.393,2.505,a],[k*1.393,2.505,b],[0,2.698,b]],'#4c555b','metal')
   box(k*1.372,2.485,0,.082,.071,l,metal,'metal')
  }
  box(0,2.661,0,.101,.117,l,metal,'metal')
  const m=Math.floor(l/.876)
  for(let i=0;i<=m;i++){
   const z=-l/2+i*l/m
   box(0,.019,z,2.321,.012,.087,'#f4f3e8','line')
   if(i<m&&rand()<.184&&Math.abs(z/d-Math.round(z/d))>.137){
    const c=['#e5dfd4','#99bcb4','#a3454a','#403844','#98a9be'][Math.floor(rand()*5)]
    at(-.11,z+l/m*.51,(rand()-.5)*.145,()=>scooter(c,rand()<.5))
   }
  }
  for(const u of [-1.132,1.132])box(u,.019,0,.083,.012,l,'#f6f4ed','line')
  shadow(0,0,2.744,l+.12,.65,.025)
 })
}

export function bicycleLot(){
 W.part='教学区东侧 · 坡下车棚'
 const rand=rng(6141),x=157.574
 // 两列棚之间是推车道。石阶前断开，两端留直通横道。
 at(x,-81,0,()=>{
  pad(0,0,8.861,77.64,.016,'#6e7375','asphalt')
  mark(0,0,8.861,77.64,'#bec7c9',1.6)
  for(const [a,b] of [[-119,-95.32],[-87.8,-44.68]]){
   const mid=(a+b)/2+81,l=b-a
   for(const s of [-1,1])bay(3.019*s,mid,l,s,rand)
   box(-4.514,.768,mid,.153,1.785,l,'#ab745b','brick')
   block(-4.514,mid,.19,l,1.682)
   box(-4.509,1.69,mid,.226,.093,l,'#af8c74','stone')
  }
 },-2.059)
}