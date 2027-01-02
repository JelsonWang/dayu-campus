import * as T from 'three'

// 主体、道路和通行边界始终在场。细件按水平区域和楼层挂载，房间共享同一套桌椅的缓冲区。
export function regions(scene){
 const rooms=new Map(),details=new Map(),live=new Set(),side=48
 let cursor=null,visits=0
 function interior(key,entry,base){
  let def=rooms.get(key)
  if(!def)rooms.set(key,def={entry,parts:[],pool:[]})
  def.parts.push(base)
 }
 function spawn(def){
  let shell=new T.Group()
  shell.matrixAutoUpdate=false
  for(let base of def.parts){
   let node=new T.InstancedMesh(base.geometry,base.material,0)
   node.instanceMatrix=base.instanceMatrix;node.instanceColor=base.instanceColor;node.count=base.count
   node.boundingSphere=base.boundingSphere
   node.matrixAutoUpdate=false;node.receiveShadow=true
   shell.add(node)
  }
  def.pool.push(shell);return shell
 }
 function detail(x,z,create){
  const i=Math.floor(x/side),j=Math.floor(z/side),id=i*4096+j
  if(!details.has(id))details.set(id,{x:(i+.5)*side,z:(j+.5)*side,recipes:[],group:null})
  details.get(id).recipes.push(create)
 }
 function update(p){
  // 保留跨过分区边缘的缓冲带，走廊往返不会反复生成对象。
  const angle=p.fov||60
  if(cursor&&Math.abs(angle-cursor.angle)<.5&&p.ground===cursor.ground&&Math.abs(p.y-cursor.y)<.86&&Math.hypot(p.x-cursor.x,p.z-cursor.z)<2.4)return
  cursor={x:p.x,y:p.y,z:p.z,ground:p.ground,angle}
  visits++
  for(let def of rooms.values()){
   let n=0,o=def.entry.o
   if(p.ground||p.airborne)for(let copy of def.entry.copies){
    let q=copy.p,dy=Math.abs(p.y-q[1]-1.77)
    if(dy>10||(q[0]-p.x)**2+(q[2]-p.z)**2+dy*dy*10>1580)continue
    const item=def.pool[n++]||spawn(def)
    if(!item.parent)scene.add(item)
    item.position.set(q[0]-o[0],q[1]-o[1],q[2]-o[2])
    item.updateMatrix()
   }
   while(n<def.pool.length&&def.pool[n].parent)scene.remove(def.pool[n++])
  }
  // 变焦后即使人没动也重新计算。按整簇花离相机最近的位置切换，近景仍能看清重瓣和复叶。
  const close=19/Math.tan(angle*Math.PI/360)
  for(let node of details.values()){
    const d2=(p.x-node.x)**2+(p.z-node.z)**2+Math.max(0,p.y-25)**2
    if(d2<148**2&&!live.has(node)){
      if(!node.group){
       const group=node.group=new T.Group()
       node.flowers=[]
       for(let create of node.recipes){
        const mesh=create()
        if(mesh.userData.flower)node.flowers.push(mesh)
        group.add(mesh)
       }
      }
      scene.add(node.group);live.add(node)
    }else if(d2>170**2&&live.delete(node)){
      scene.remove(node.group)
      // 缓冲区只属于这片区域，基础几何和材质仍由整个校园共用。
      for(let o of node.group.children)o.dispose()
      node.group=node.flowers=null
    }
    if(node.flowers)for(const mesh of node.flowers){
     const {center:c,radius}=mesh.boundingSphere,{near,far}=mesh.userData.flower
     const r=radius+close*(mesh.geometry===near?1.13:1)
     mesh.geometry=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2<r*r?near:far
    }
  }
 }
 function release(){
  // 退出校区时把共享的几何和暂时离场的网格交还给统一释放流程。
  for(let {parts,pool} of rooms.values()){
   for(let item of [...pool,...parts])if(!item.parent)scene.add(item)
  }
 }
 function info(){
  let possible=0,active=0,shells=0
  for(let def of rooms.values()){
    possible+=def.entry.copies.length
    active+=def.pool.filter(item=>item.parent).length
    shells+=def.pool.length
  }
  return {visits,loaded:live.size,total:details.size,possible,active,shells}
 }
 return {interior,detail,update,release,info}
}
