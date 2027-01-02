import {W,seg,box,face,ell,block,lineMark,stair,mark} from './world.js'
import {edgeOf,riversideWall} from './historicWall.js'
import {oldWalls,oldCourt,rng} from './data.js'

// 卫星图上的校墙内缘、转折和校友标出的坡顶。外侧留出约四米净宽供电瓶车通行。
const width=4.6,level=3-oldCourt.drop
const inner=[[-79.2,-337.78],...oldWalls.river,...oldWalls.bank.slice(1,4),[114.7,-67.1]]
const row=edgeOf(inner)
export const riverDeck=inner.map((p,i)=>row(i,width/2))
export const historicBank=[[140.38,-63.66],[147.37,-60.27],[156.42,-57.55],[165.55,-55.74],[183.67,-51.61],[198.84,-50.04],[205.5,-48.05],[215.34,-43.61],[225.82,-40.09],[247.87,-27.34],[263.26,-20.3],[270.72,-17.88],[282.34,-12.54],[290.47,-10.47],[291.13,-12.69]]
// 0868、0878：球场侧是砖垛上方的绿色球网，河侧只有石垛。
function fieldParapet(l,field){
 const count=Math.ceil(l/1.59),pitch=l/count
 for(let k=0;k<count;k++){
  const x=pitch*(k+.5)-l/2
  box(x,level+.81,0,pitch*.69,.57,.439,'#adaaa2','agedBrick')
  box(x,level+1.109,0,pitch*.69+.056,.081,.49,'#c4beb0','stone')
 }
 if(!field)return
 const col='#286454',bottom=level+1.14,top=bottom+1.96
 face([[-l/2,bottom,0],[l/2,bottom,0],[l/2,top,0],[-l/2,top,0]],col,'cyclone',[[0,0],[2*l,0],[2*l,4],[0,4]])
 for(const y of [bottom,top])box(0,y,0,l,.061,.068,col,'metal')
 for(let j=0;j<count;j+=2)box(j*pitch-l/2,(bottom+top)/2,0,.082,top-bottom,.082,col,'metal')
}
export function riverWalls(){
 riversideWall()
 W.part='章水 · 沿河坝道与下坡口'
 const masonry='#aaa69c',cap='#d1ccbf'
 for(let i=1;i<inner.length;i++){
  const y=i===inner.length-1?0:level
  const vertex=(k,d,h)=>{
   const [x,z]=row(k,d)
   return [x,h+(k===i?y:level),z]
  }
  const length=Math.hypot(inner[i][0]-inner[i-1][0],inner[i][1]-inner[i-1][1])
  const band=(l,r,b,t,col,mat)=>face([vertex(i-1,l,b),vertex(i-1,r,t),vertex(i,r,t),vertex(i,l,b)],col,mat,
   l===r?[[0,b],[0,t],[length,t],[length,b]]:null)
  band(0,width,.056,.056,'#adaca6','paving')
  for(const s of [0,width]){
   const a=s?width-.24:.24
   band(s,s,-3.1,.1,masonry,'agedBrick')
   // 校侧贴老城墙，临水一边设连续压顶与石栏。坡道末端在车棚后方接地。
   const field=i>=2&&i<=4,top=field?.57:s?.92:.19
   band(s,s,.04,top,'#9f9b90','stone')
   band(a,a,.04,top,'#a6a398','stone')
   band(s,a,top,top,cap,'stone')
   seg(row(i-1,s),row(i,s),l=>{
    block(0,0,l+.08,.35,level+(field?(s?1.15:3.1):top))
    if(field)return fieldParapet(l,!s)
    if(!s)return
    const n=Math.ceil(l/4.8)
    for(let j=0;j<n;j++){
     const x=l*(j/n-.5),h=level+(y-level)*j/n
     box(x,h+.54,0,.41,1.13,.407,'#b0aa9b','stone')
     box(x,h+1.134,0,.48,.113,.464,cap,'stone')
    }
   })
  }
  seg(riverDeck[i-1],riverDeck[i],l=>stair(0,0,l+.87,width+.12,y,level,true))
 }
 lineMark(riverDeck,width,'#c7c5b8',2.4)
 // 东门外停车场的北沿及对街，校友标注的原建墙段。顶高约 1.5 米，石缝间残留苔草。
 W.part='章水 · 东门外古城墙遗段'
 const rand=rng(1500)
 for(let i=1;i<historicBank.length;i++)seg(historicBank[i-1],historicBank[i],l=>{
  const n=Math.ceil(l/2.45)
  box(0,.604,0,l+.17,1.388,1.08,'#99958b','agedBrick')
  for(let j=0;j<n;j++){
   const x=l*((j+.5)/n-.5),h=1.5+(rand()-.5)*.095
   box(x,(h+1.27)/2,0,l/n+.006,h-1.27,1.102,j%3?'#a29d90':'#89887e','agedBrick')
   if(rand()<.49)ell(x,h-.08,.55,.221+rand()*.495,.138+rand()*.226,.182,'#697d49','hedge','bush')
  }
  block(0,0,l+.14,1.08,1.51)
  mark(0,0,l,1.1,'#8e887a',3.5)
 })
}
