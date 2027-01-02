import {W,at,face,block,shadow,zone} from '../world.js'
import {brushLetter,carvedLine} from './stoneInk.js'
import {inscription} from './inscription.js'
import {rng} from '../data.js'

// 图书馆北、从卵石路望向光华楼。依局部照片描摹红漆的轮廓，保留行书的连笔。
const strokes=[
 [[[244,51],[266,53],[282,63],[296,82],[287,99],[248,114],[216,116],[202,106],[226,96],[240,89],[248,78]]],
 [[[264,83],[277,99],[240,125],[198,145],[209,132],[242,112]]],
 [[[149,181],[166,160],[189,142],[226,128],[225,132],[288,104],[324,95],[310,113],[288,131],[230,153],[173,183],[146,187]]],
 [[[315,99],[305,119],[260,151],[222,178],[138,233],[122,253],[88,280],[69,285],[95,260],[121,232],[148,216],[210,175],[223,161],[241,148]]],
 [[[242,188],[260,185],[284,194],[285,205],[266,228],[226,252],[205,254],[227,226],[246,208]]],
 [[[165,261],[177,243],[198,246],[217,246],[247,242],[268,253],[264,264],[240,276],[230,302],[229,327],[210,347],[191,350],[174,330],[170,307]],[[185,271],[187,281],[198,292],[213,292],[220,277],[218,265]]],
 [[[201,335],[205,356],[181,378],[175,405],[179,377],[191,356]]]
].map(g=>g.map(r=>r.map(([x,y])=>[(x-203)*36.8,(223-y)*2.81])))
const slope=.162,plane=(x,y,d=0)=>[x,y,.664-(y-.915)*slope+d]

// 主干道二向图书馆转身：前石上窄下宽，刻面右倾，后石高出一截。
// 轮廓按宽高比例描点。削平的刻面与有厚度的石身共边，背面按侧视推算。
const profiles=[
 [[-.47,0],[-.52,.23],[-.46,.61],[-.39,.93],[-.24,.996],[.31,1],[.45,.932],[.48,.62],[.54,.3],[.44,.079],[.21,.019]],
 [[-.46,0],[-.53,.16],[-.44,.48],[-.47,.73],[-.3,.934],[.05,1],[.35,.987],[.45,.848],[.42,.44],[.53,.15],[.36,.028]],
 [[-.5,.02],[-.47,.47],[-.36,.77],[-.13,.97],[.08,1],[.278,.868],[.441,.676],[.482,.43],[.432,.116],[.27,.019]]
]
export function hewnStone(w,h,d,text='',variant=0){
 const rand=rng(1461+variant),outline=profiles[variant],front=d*.469
 const point=([x,y],depth)=>[w*x,.094+y*h,depth]
 const cut=outline.map(([x,y])=>point([x*.73+(y-.5)*.076,.5+(y-.5)*.896],front))
 const rim=outline.map(p=>point(p,d*(.19+rand()*.182)))
 const side=outline.map(([x,y])=>point([x*(.92+rand()*.138),y*(.923+rand()*.09)],-d*.189))
 const rear=outline.map(([x,y])=>point([x*.811,y*.894],-d*(.367+rand()*.174)))
 const tri=(a,b,c,tone)=>face([a,b,c],tone,'crag',[a,b,c].map(([x,y,z])=>[x+.41*z-.18*y,y+.25*z]))
 const colors=['#857b6d','#94897f','#736a62','#706a64','#a49b8b']
 const pick=()=>colors[Math.floor(rand()*colors.length)]
 for(let i=0;i<outline.length;i++){
  const j=(i+1)%outline.length
  tri([0,h*.5,front],cut[j],cut[i],variant===1?'#68615c':'#a59b8d')
  for(const [a,b] of [[cut,rim],[rim,side],[side,rear]]){
   tri(a[i],a[j],b[j],pick());tri(a[i],b[j],b[i],pick())
  }
  tri([0,h*.43,-d*.424],rear[i],rear[j],pick())
 }
 if(text&&W.render)carvedLine(text,w,h,d,brushLetter)
 block(0,0,w*.966,d*.971,h+.118)
 shadow(0,0,w*1.762,d*2.116,.77,.199)
}
const profile=[
 [-1.211,.05,-.245],[-1.103,.587,-.143],[-.887,.757,-.101],[-.677,1.184,-.072],
 [-.47,1.314,-.206],[-.281,1.658,-.118],[-.016,1.856,-.213],[.258,1.915,-.313],[.419,1.809,-.123],
 [.563,1.618,-.232],[.753,1.255,-.179],[1.003,1.112,-.209],[1.112,.79,-.238],[1.174,.417,-.165],[1.129,.029,-.133],[.091,.063,-.115]
]
export function gardenCarving(x,z,a){
 const rand=rng(631848)
 at(x,z,a,()=>{
  W.part='图书馆 · 红字景石'
  zone('gardenCarving',0,0,2.38,1.44,1.921)
  const outer=profile.map(v=>plane(...v))
  const inner=profile.map(([x,y])=>plane(x*.685,y*.726+.236))
  const spine=profile.map(([x,y])=>[x*1.057,y*(.977+rand()*.054),-.046+rand()*.102])
  const rear=profile.map(([x,y])=>[x*.749,y*.788,-.598-rand()*.151])
  const tones=['#948e87','#9f988d','#797a71','#a3a09a','#afaca5','#999589']
  const tri=(a,b,c,t)=>face([a,b,c],t||tones[Math.floor(rand()*tones.length)],'crag',[a,b,c].map(([x,y,z])=>[x+.414*z,y-.195*z]))
  for(let j=0;j<outer.length;j++){
   const k=(j+1)%outer.length
   tri(plane(0,.892),inner[k],inner[j],'#938f8b')
   for(const [u,v] of [[inner,outer],[outer,spine],[spine,rear]]){
    tri(u[j],u[k],v[k]);tri(u[j],v[k],v[j])
   }
   tri([.042,.83,-.834],rear[j],rear[k])
  }
  inscription(0,.915,.665,.699,1.037,.005,slope,strokes,['#cc3437','#5e2d28','#892528'])
  block(0,0,2.083,1.397,1.935)
  shadow(0,0,4.42,2.96,.892,.196)
 })
}
