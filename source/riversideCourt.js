import {roundBed,squareBed} from './treeBeds.js'
import {W,at,pos,loc,box,block,wall,beam,item,ell,cyl,face,curb,sign,shadow,pad,strip,zone,mark} from './world.js'
import {PI,rng} from './data.js'
import {riverBins} from './riverBins.js'

// 梅国楼后窗能看到树杈之间的食堂。车棚里的一株先穿过棚顶，在檐口上方才开始斜生。
export function spreadingCamphor(x,z,h,lean=0,seed=6,throughRoof=false,fullCrown=false){
 const rand=rng(722605+seed),bark='#625043',lime='#dddacd',green=['#56763f','#455e39','#688248','#547842','#627f4a']
 W.trees.push([...pos(x,z),h*(fullCrown?.426:.367)])
 at(x,z,0,()=>{
  const base=throughRoof?.154:.358
  const root=[0,base,0],joint=[lean*.08,throughRoof?3.24:h*.167,-.18]
  const elbow=[lean*.65,h*.345,-.46*lean],fork=[lean*.85,h*.521,-.58*lean],tip=[lean*.94,h*.699,-.66*lean]
  const r=h*.029
  block(0,0,2*r,2*r,base+2.9)
  shadow(0,0,.94*h,.72*h,.61,.157)
  if(fullCrown){
   const paint=[joint[0]*.325,1.386,joint[2]*.325]
   beam(root,[0,.634,-.015],r*1.27,lime,'bark',14,r*1.06)
   beam([0,.59,-.015],paint,r*1.064,lime,'bark',14,r*.952)
   beam([paint[0],1.372,paint[2]],joint,r*.946,bark,'bark',14,r*.784)
  }else{
   beam(root,joint,r,bark,'bark',11,r*.773)
   beam(root,[joint[0]*.395,1.241,-.068],r*1.126,lime,'bark',11,r*.941)
   for(let j=0;j<7;j++){
    const a=j*2.4
    beam([0,base+.589,0],[r*1.45*Math.sin(a),base-.051,r*1.45*Math.cos(a)],r*.5,lime,'bark',7,.077)
   }
  }
  beam(joint,elbow,r*.78,bark,'bark',10,r*.63)
  beam(elbow,fork,r*.64,bark,'bark',9,r*.459)
  beam(fork,tip,r*.46,bark,'bark',8,r*.314)
  // 0114 至 0117。只复原公厕前两株的老树冠，保留低处分叉和各自的倾向。
  // 上层相接，下方朝车棚伸展。北侧枝叶抬到瓦檐以上。
  if(fullCrown){
   const random=rng(seed+11417)
   for(let i=0;i<11;i++){
    const a=2.4*i+random()*.46,low=i<5,reach=h*(low?.276:.176)
    const start=low?elbow:fork,dx=Math.cos(a)*reach,dz=Math.sin(a)*reach
    const u=start[0]+dx,v=start[2]+dz+1.12
    const y=h*((low?.551:.75)+random()*.105)+Math.max(0,-v)*.63
    const knee=[start[0]+dx*.58,start[1]+(y-start[1])*.34,start[2]+(v-start[2])*.63]
    beam(start,knee,r*.362,bark,'bark',8,r*.226)
    beam(knee,[u,y,v],r*.236,bark,'bark',7,r*.071)
    const k=h*(.137+random()*.056)
    ell(u,y,v,k*1.11,k*.811,k*.974,green[(i+2)%5],'canopy','crown'+i%3,a)
    for(let side of [-1,1]){
     const p=[u+side*.61*k*Math.sin(a),y+k*(.18+random()*.32),v+side*.67*k*Math.cos(a)]
     item('leaves','leaves',green[(i+side+5)%5],loc(...p),[k*1.37,k*1.065,k*1.309],a+side)
    }
   }
  }
  for(let j=0;j<13;j++){
   const start=j<3?elbow:j<8?fork:tip
   const a=j*2.398+rand()*.6,d=(j<8?.22:.106)*h*(throughRoof?.69:1)
   const u=d*Math.cos(a),v=d*Math.sin(a),Y=h*(j<3?.52:j<8?.696:.845)
   const end=[start[0]+u,Y+rand()*.07*h,start[2]+v]
   const knuckle=[start[0]+u*.656,start[1]+(end[1]-start[1])*.289,start[2]+v*.643]
   beam(start,knuckle,.131,bark,'bark',7,.082)
   beam(knuckle,end,.088,bark,'bark',6,.041)
   for(let i=0;i<4;i++){
    const t=a+i*2.273,r=(.057+rand()*.053)*h,y=end[1]+h*(rand()*.146-.048)
    const p=[end[0]+r*Math.cos(t),y,end[2]+r*Math.sin(t)]
    beam(end,p,.051,bark,'bark',5,.013)
    const k=h*(.055+rand()*.036)*(throughRoof?.61:1)
    if(i===1||j>7&&!throughRoof)ell(...p,k*.861,k*.799,k*.86,green[(i+j)%5],'canopy','crown'+j%3,t)
    for(let m=0;m<2;m++)item('leaves','leaves',green[(i+j+m+1)%5],loc(p[0]+m*.305,y+.283*m,p[2]),[k*1.31,k*1.42,k*1.391],t+m*.931)
   }
  }
 })
}

// 东侧附房的开间和进深依河堤内缘、食堂东门和夕照照片估算。保留有柱的前廊，室内不开放。
export const washHouse={x:73.43,z:-73.25,angle:-.211,w:16.94,d:7.58}
export const twinBed=[68.725,-65.396,3.245]
function windowBand(x,y,z,w,h,open=false){
 const frame='#677274'
 box(x,y,z,w+.099,h+.108,.051,frame,'metal')
 box(x,y,z+.046,w,h,.071,'#435455','glass')
 if(!open)return
 const p=u=>[x+u,y+h*.5,z+.077],q=u=>[x+u,y-h*.425,z+.356]
 face([p(-w/2),p(w/2),q(w/2),q(-w/2)],'#b1c5c6','metal')
 for(const s of [-1,1])beam(p(w*s/2),q(w*s/2),.029,frame,'metal',5)
 beam(q(-w/2),q(w/2),.025,frame,'metal',5)
}
export function riverCourt(){
 W.part='食堂东侧 · 新建公厕与樟树池'
 const {x,z,angle,w,d}=washHouse,r=w/2,f=d/2
 at(x,z,angle,()=>{
  const brick='#8d9090',tile='#575b5b',base='#979994',eave=6.42,ridge=8.68
  zone('washhouse',0,0,w,d,ridge)
  mark(0,0,w,d,'#686868',4,.14)
  shadow(0,0,w+5,d+8,.64,.107)
  pad(0,f*.7,w+1,1.54*d,.149,base,'paving',.325)
  wall(0,-.744,w,d-1.488,3.26,brick,'greyBrick')
  box(0,4.808,0,w,3.196,d,brick,'greyBrick')
  box(0,6.424,0,w+.618,.178,d+.799,tile,'stone')
  for(const s of [-1,1]){
   const z0=s*(f+.865),x0=r+.749
   face([[-x0,ridge,0],[x0,ridge,0],[x0,eave,z0],[-x0,eave,z0]],tile,'slate')
   box(0,eave-.088,z0,2*x0+.231,.175,.183,'#4e5355','stone')
   for(let i=0;i<=98;i++){
    const u=2*x0*(i/98-.5)
    beam([u,ridge+.038,0],[u,eave+.02,z0],.049,i%2?'#757774':'#6d7070','stone',6)
   }
   for(const p of [-1,1]){
    beam([p*x0,ridge+.053,0],[p*x0,eave+.038,z0],.092,tile,'stone',8)
    beam([p*(r-.25),eave-.027,z0],[p*(r-.25),eave-.037,s*f],.104,tile,'stone',6)
   }
   at(s*r,0,s*PI/2,()=>{
    for(const h of [2.343,5.187])for(let j=0;j<4;j++)windowBand((j-1.5)*1.822,h,.033,1.462,.559)
    // 山墙顶部敞口，保留能透出天光的构架。
    for(const u of [-2.324,-.77,.77,2.324]){
     const ht=2.122-.464*Math.abs(u)
     box(u,6.391+ht/2,0,.181,ht,.263,tile,'stone')
    }
    box(0,6.745,0,d,.146,.323,tile,'stone')
   })
   for(const j of [0,1]){
    const u=s*(r-.268-j*1.54)
    wall(u,f-.223,.484,.469,3.42,brick,'greyBrick')
    box(u,.41,f-.223,.572,.69,.537,base,'stone')
   }
   const u=5.944*s
   box(u,1.405,f-1.437,1.908,2.472,.091,'#373f41','metal')
   for(const s of [-1,1]){
    box(u+s*.416,1.406,f-1.332,.809,2.315,.089,'#506258','metal')
    box(u+s*.416,1.989,f-1.268,.641,.764,.041,'#96aaa6','glass')
    for(let j=0;j<6;j++)box(u+s*.416,.488+.079*j,f-1.264,.593,.036,.034,'#364745','metal')
    box(u+s*.096,1.262,f-1.221,.037,.373,.068,'#dfded4','metal')
   }
   pad(u,f+.116,2.607,2.192,.212,'#b0b0a9','stone')
   box(s*(r-.041),3.217,f+.112,.131,6.296,.131,'#7c8382','metal')
  }
  box(0,ridge+.101,0,w+2.04,.265,.339,tile,'stone')
  box(0,3.471,f+.002,w+.273,1.019,.387,brick,'greyBrick')
  box(0,4.039,f+.068,w+.417,.166,.554,tile,'stone')
  for(let i=0;i<16;i++)windowBand((i-7.5)*.967,5.191,f+.048,.537,.81,[1,3,7,9,12,14].includes(i))
  for(let i=0;i<7;i++)windowBand((i-3)*1.303,2.327,f-1.428,1.068,.492)
  sign('公共厕所',0,3.461,f+.213,4.162,.795,'#d8b16b')
  strip([[-9.6,f+1.513],[-4.088,f+1.513],[-4.088,f+2.37],[1.87,f+2.37],[1.87,f+1.513],[9.65,f+1.513]],.089,.133,'#f6efdc','line')
 })
 // 0114、0116。双樟共用浅色圆池，四周铺方格透水砖。池高按照片估算。
 const paving=.097,top=paving+.42
 pad(72.22,-64.415,27.645,12.68,paving,'#ffffff','gridPaver',2.16)
 const [u,v,R]=twinBed
 roundBed(u,v,R,paving,top,{width:.235,segments:48,rim:'#e2dfd4',wall:'#afa99e',soil:'#a36b4e',recess:.087})
 curb(u,v,R,top)
 mark(u,v,2*R,2*R,'#948865',3,R)
 // 树心沿用现场树池。高冠按校友记忆估计，斜生的西株与直立的东株分开。
 spreadingCamphor(u-1.339,v+.561,18.6,-3.851,227,false,true)
 spreadingCamphor(u+.854,v-.688,21.4,1.028,11,false,true)
 spreadingCamphor(84.712,-68.065,15.098,.717,46)
 squareBed(84.712,-68.065,2.81,2.917,paving,.423,{radius:.17,soil:'#735748'})
 block(84.712,-68.065,2.81,2.917,.423)
 riverBins()
}
