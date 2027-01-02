import * as T from 'three'
import {TAU} from '../data.js'
// 直立的玉兰、重瓣茶花和细碎的桂花共用单位尺寸，批次中另给颜色和花朵朝向。
export function petals(tag,distant=false){
 const verts=[],colors=[]
 const rose=tag==='camellia',leaf=tag==='glossLeaf',tall=tag==='magnolia',star=tag==='osmanthus'
 function tri(a,b,c,tint){
  for(const p of [a,b,c]){
   verts.push(...p)
   const v=tint*(.85+.15*p[1])
   colors.push(v,v,v)
  }
 }
 if(tag==='roseLeaves'){
  // 交错的羽状复叶，共用网格，沿株高缩放。
  for(let i=0;i<17;i+=distant?2:1){
   const a=i*2.399,c=Math.cos(a),s=Math.sin(a),y=.12+i*.032
   const length=.185+.043*Math.sin(i*4.7)
   const p=(r,w,h)=>[r*c-w*s,y+h,r*s+w*c]
   const tint=.69+.36*(i%5)/4
   for(const side of [-1,1]){
    const base=p(0,0,0),mid=p(.11,0,.085),tip=p(length,0,.10+.035*Math.cos(i))
    const l=p(.074,side*.05,.043),r=p(length*.7,side*.047,.069)
    if(distant){
     tri(base,p(.09,side*.084,.055),tip,tint)
     continue
    }
    tri(base,l,mid,tint);tri(mid,l,r,tint);tri(mid,r,tip,tint*1.2)
    tri(p(.045,0,.025),p(.072,side*.09,.034),p(.14,side*.14,.084),tint)
    tri(p(.045,0,.025),p(.14,side*.14,.084),p(.11,side*.046,.07),tint*1.15)
   }
  }
 }
 const rings=tag==='roseLeaves'?[]:tag==='gardenRose'?[[6,1,.64,.38],[5,.77,.61,.65],[4,.52,.47,.86],[3,.29,.34,1.02]]:leaf?[[1,1,.438,.29]]:star?[[4,1,.705,.41]]:tall?[[5,.88,.552,1.17],[4,.495,.413,1.463]]:[[6,1,.55,.31],[5,.764,.526,.48],[5,.546,.348,.61],[4,.281,.241,.72]]
 for(const [layer,[n,r,width,H]] of rings.entries())for(let j=0;j<n;j++){
  const a=TAU*j/n+layer*.83,cos=Math.cos(a),sin=Math.sin(a)
  const p=(u,v,h)=>[cos*u*r-sin*v*width,h,sin*u*r+cos*v*width]
  const root=p(0,0,layer*.113),tip=p(1,.11,H)
  const left=p(.62,-1,H*.735),right=p(.62,1,H*.875)
  const t=1-layer*.074+.083*Math.sin(j*1.82)
  if(distant){
   if(layer<2){
    tri(root,right,tip,t*1.05)
    tri(root,tip,left,t)
   }
  }else if(tag==='gardenRose'){
   // 外瓣向外翻卷，内瓣逐层收紧，形成高心月季。
   const fold=p(.55,.15,H*.48),l=p(.88,-.69,H*1.05),r=p(.77,.8,H*.96)
   tri(root,left,fold,t*.74);tri(root,fold,right,t*.82)
   tri(left,l,fold,t);tri(fold,l,tip,t*1.28)
   tri(fold,tip,r,t*1.16);tri(fold,r,right,t*.91)
  }else if(rose){
   // 重瓣茶花的花被从杯底向外翻，内圈逐渐收紧，浅色瓣缘盖在相邻花瓣上。
   const base=p(.17,0,H*.09),mid=p(.631,-.03,H*.53)
   const a=p(.546,-.83,H*.84),b=p(.587,.897,H*.96)
   const l=p(.918,-.693,H*1.075),m=p(1.016,.071,H*.938),u=p(.889,.752,H*1.12)
   tri(base,b,mid,t*.76);tri(base,mid,a,t*.704)
   tri(mid,b,u,t);tri(mid,u,m,t*1.21);tri(mid,m,l,t*1.27);tri(mid,l,a,t*.98)
  }else if(leaf){
   const f=p(.342,0,H*.91),g=p(.743,0,H*1.12)
   for(const s of [-1,1]){
    const a=p(.28,s*.683,H*.38),b=p(.599,s*.962,H*.59)
    const shade=s<0?1.16:1
    const panel=(a,b,c,k)=>s<0?tri(a,c,b,k):tri(a,b,c,k)
    panel(root,a,f,.965*shade);panel(f,a,b,1.10*shade)
    panel(f,b,g,1.18*shade);panel(g,b,tip,1.26*shade)
   }
  }else if(star){
   tri(root,right,tip,t);tri(root,tip,left,t)
  }else{
   const crease=p(.73,-.006,H*(.48))
   tri(root,right,crease,t*.87);tri(root,crease,left,t)
   tri(crease,tip,left,t*1.119);tri(crease,right,tip,t*1.045)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
