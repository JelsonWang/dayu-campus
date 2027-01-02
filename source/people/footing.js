// 路面和球场有独立的铺装厚度。只修正显示位置，不改变行走、楼层或起跳高度。
const surfaces=['concrete','asphalt','ground','paving','marbleTile','sport','floor','terrazzo','grass','stone','labStone','gridPaver','ringTile']
const cell=n=>Math.floor(n/10)
const key=(x,z)=>x*4096+z

// 同校内人物与动物公用。方块用负数，三角形只保留材质号和索引偏移，顶点仍在原来的缓冲区。
export function shoeFloor(w){
 let grid=null
 const boxes=[],broad=[],face=[],seen=new Set()
 const [west,north,east,south]=w.bounds
 function put(left,right,top,bottom,id){
  if(left>east+20||right<west-20||top>south+20||bottom<north-20)return
  const x0=cell(left-.002),x1=cell(right+.002),z0=cell(top-.002),z1=cell(bottom+.002)
  if((x1-x0+1)*(z1-z0+1)>49){broad.push({id,x0,x1,z0,z1});return}
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const k=key(x,z)
   let list=grid.get(k)
   if(!list)grid.set(k,list=[])
   list.push(id)
  }
 }
 function build(){
  grid=new Map()
  for(let m=0;m<surfaces.length;m++){
   const mat=surfaces[m]
   for(const [[x,y,z],[a,h,b],,angle] of w.batches['box:'+mat]||[]){
    if(h>.55||Math.min(a,b)<.26)continue
    const c=Math.cos(angle),s=Math.sin(angle),dx=(Math.abs(a*c)+Math.abs(b*s))/2,dz=(Math.abs(a*s)+Math.abs(b*c))/2
    boxes.push({x,z,y:y+h*.5,a:a*.5,b:b*.5,c,s})
    put(x-dx,x+dx,z-dz,z+dz,-boxes.length)
   }
   face[m]=w.faces[mat]
   if(!face[m])continue
   const {p,i}=face[m]
   for(let j=0;j<i.length;j+=3){
    const a=3*i[j],b=3*i[j+1],c=3*i[j+2]
    put(Math.min(p[a],p[b],p[c]),Math.max(p[a],p[b],p[c]),
     Math.min(p[a+2],p[b+2],p[c+2]),Math.max(p[a+2],p[b+2],p[c+2]),j*surfaces.length+m)
   }
  }
 }
 function sample(list,x,z,level,top){
  if(!list)return top
  for(let n=0;n<list.length;n++){
   const id=list[n]
   if(id<0){
    const pad=boxes[-id-1]
    if(pad.y<=top||pad.y<level-.1||pad.y>level+.21)continue
    const u=x-pad.x,v=z-pad.z
    if(Math.abs(u*pad.c-v*pad.s)<=pad.a&&Math.abs(u*pad.s+v*pad.c)<=pad.b)top=pad.y
    continue
   }
   const m=id%surfaces.length,j=(id-m)/surfaces.length,{p,i}=face[m]
   const a=3*i[j],b=3*i[j+1],c=3*i[j+2]
   const u=p[b]-p[a],v=p[b+2]-p[a+2],r=p[c]-p[a],s=p[c+2]-p[a+2],det=u*s-v*r
   if(Math.abs(det)<1e-7)continue
   const dx=x-p[a],dz=z-p[a+2],A=(dx*s-dz*r)/det,B=(dz*u-dx*v)/det
   if(A<-.00001||B<-.00001||A+B>1.00001)continue
   const y=p[a+1]+A*(p[b+1]-p[a+1])+B*(p[c+1]-p[a+1])
   if(y>top&&y>=level-.10&&y<=level+.21)top=y
  }
  return top
 }
 function at(x,z,level){
  if(!grid)build()
  const u=cell(x),v=cell(z),k=key(u,v)
  let nearby=grid.get(k)
  // 跨街区的整块底面仅在第一次进入本格时筛选，保留贴边的斜面。
  if(!seen.has(k)){
   seen.add(k)
   if(!nearby)grid.set(k,nearby=[])
   for(const a of broad)if(u>=a.x0&&u<=a.x1&&v>=a.z0&&v<=a.z1)nearby.push(a.id)
  }
  const top=sample(nearby,x,z,level,-Infinity)
  return top===-Infinity?level:top
 }
 at.prepare=()=>{if(!grid)build()}
 return at
}
