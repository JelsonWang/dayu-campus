import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {checkModel} from './model-check.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {campuses,ground,inside,PI,mix,terraceBanks,terraceKnots} from './data.js'
import {use,face,box,W} from './world.js'
import {groundBase} from './landscape.js'
import {yardBanks,yardKnots,splitRoadBanks} from './fitnessPlan.js'
import {oldSite} from './old.js'
import {newSite} from './new.js'
import {drainCovers} from './coverScene.js'
import {surface} from './render.js'
import {observatory} from './art/observatory.js'
import {printCases} from './postcards/rack.js'
import {stations} from './stationSites.js'
import {atmosphere} from './atmosphere.js'
const boundaries={
 old:[[-182,-264],[-141,-300],[-102,-309],[-62,-302],[-5,-222],[37,-155],[64,-118],[117,-91],[174,-77],[217,-56],[220,57],[124,66],[37,94],[-29,107],[-119,103],[-160,76],[-174,32],[-174,-115],[-149,-174],[-176,-222]],
 new:[[-283,61],[-283,-150],[-263,-192],[-254,-268],[-235,-331],[-202,-392],[-192,-536],[-178,-578],[-74,-587],[-32,-577],[179,-203],[189,-121],[186,61]]
}
const clip=(poly,k,v,above)=>{
 let out=[],b=poly.at(-1)
 for(let a of poly){
  let x=above?a[k]>=v:a[k]<=v,y=above?b[k]>=v:b[k]<=v
  if(x!==y){
    let t=(v-a[k])/(b[k]-a[k])
    out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])
  }
  if(x)out.push(a)
  b=a
 }
 return out
}
function plinth(id){
 const pts=boundaries[id],base=id==='old'?-3:-6.45,col=id==='old'?'#aabe7d':'#99bc69'
 const height=([x,z])=>ground(x,z,id)-(id==='old'?.002:.043)
 const point=p=>[p[0],height(p),p[1]],lower=p=>[p[0],base,p[1]]
 W.part='地形'
 let xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),zmin=Math.min(...pts.map(p=>p[1])),zmax=Math.max(...pts.map(p=>p[1]))
 let xs=[xmin,-170,-151,-147,-144,-142,-139,-137.7,-134,-126,-95,-30,-27,-24,-22,-19,-16,0,16,19,22,24,27,30,33,37,41,45,49,110,167,xmax]
 let zs=[zmin,-303,-291,-280,-270,-258,-246,-234,-222,-210,-198,-186,-174,-162,-150,-134,-64,0,2.4,4,6,8,10,13,16,20,24,28,30,34,45,51,zmax]
 if(id==='old'){xs=[xmin,-144.5,-142.568,-87.632,-85.7,-66,0,58,124,xmax];zs=[zmin,-245,-182,-131.47,-129.538,-30.112,-28.18,0,65,zmax]}
 if(id==='new'){
  xs=[...new Set(xs.concat(terraceBanks,yardBanks))].sort((a,b)=>a-b)
  zs=[...new Set(zs.concat(terraceKnots,yardKnots))].sort((a,b)=>a-b)
 }
 for(let i=1;i<xs.length;i++){
  let row=clip(clip(pts,0,xs[i-1],true),0,xs[i],false)
  for(let j=1;j<zs.length;j++){
   let p=clip(clip(row,1,zs[j-1],true),1,zs[j],false)
   if(p.length<3)continue
   for(const poly of id==='new'?splitRoadBanks(p):[p])face(poly.map(point),col,'grass')
   for(let k=0;k<p.length;k++){
    let a=p[k],b=p[(k+1)%p.length],h=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(h<.0001)continue
    let mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    if(inside(pts,mid[0]+(b[1]-a[1])*.001,mid[1]-(b[0]-a[0])*.001)&&inside(pts,mid[0]-(b[1]-a[1])*.001,mid[1]+(b[0]-a[0])*.001))continue
    face([point(a),point(b),lower(b),lower(a)],'#908573','flat')
   }
  }
 }
 const tris=T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[])
 for(let t of tris)face(t.map(i=>lower(pts[i])),'#766d60','flat')
 if(id==='old'){
  W.part='章水河岸'
  let outside=[[-182,-293],[-145,-324],[-89,-335],[-43,-322],[17,-240],[58,-171],[84,-139],[131,-114],[182,-102],[220,-83]]
  const water=(p,y=-1.43)=>[p[0],y,p[1]]
  for(let i=0;i<outside.length-1;i++){
    let a=pts[i],b=pts[i+1],c=outside[i+1],d=outside[i]
    face([water(a),water(b),water(c),water(d)],'#68b6ae','water')
    face([lower(d),lower(c),water(c),water(d)],'#668e8b','flat')
    face([lower(a),lower(d),lower(c),lower(b)],'#766d60','flat')
    if(!i)face([water(a),water(d),lower(d),lower(a)],'#668e8b','flat')
    if(i===outside.length-2)face([water(b),water(c),lower(c),lower(b)],'#668e8b','flat')
  }
 }
}
function site(id){
 let c=campuses[id],w=use(c)
 groundBase(c)
 w.faces={};w.batches={};w.signs=[];w.shades=[];w.flags=[];w.flares=[]
 w.collect=true
 if(id==='old')oldSite();else newSite()
 let p=boundaries[id]
 for(let [key,items] of Object.entries(w.batches)){
  w.batches[key]=items.filter(([a,scale])=>inside(p,a[0],a[2])&&scale[0]<410)
 }
 for(let f of Object.values(w.faces)){
  let indices=[]
  for(let k=0;k<f.i.length;k+=3){
   let a=f.i[k]*3,b=f.i[k+1]*3,c=f.i[k+2]*3
   if(inside(p,(f.p[a]+f.p[b]+f.p[c])/3,(f.p[a+2]+f.p[b+2]+f.p[c+2])/3))indices.push(f.i[k],f.i[k+1],f.i[k+2])
  }
  f.i=indices
 }
 w.shades=[];w.flares=[]
 plinth(id)
 return w
}
const matNames={concrete:'水泥地坪',labStone:'实验楼灰白条砖',gridPaver:'食堂东院方格透水砖',ringTile:'红白压花地砖',strips:'走廊木格吊顶',marble:'校训石纹',tar:'防水面层',worn:'旧篮球场涂层',backboard:'透明玻璃板',blade:'扇叶',veil:'透光外窗',clearPane:'楼梯间透明玻璃',pebble:'卵石地',board:'黑板',grass:'草地',brick:'砖墙',glass:'玻璃',lampglass:'窗玻璃',asphalt:'沥青',flat:'基础饰面',ground:'背景构件',wood:'木作',cream:'浅色瓷砖',trim:'边框',line:'场地线',stone:'石材',paint:'涂层',slate:'屋瓦',metal:'金属',brass:'黄铜',leaves:'枝叶',canopy:'树冠',hedge:'灌木',bark:'树干',block:'砌石',sport:'运动面层',paving:'铺砖',floor:'室内地砖',light:'照明',water:'水面',silk:'灯笼',flag:'旗帜',crest:'校徽',sign:'校名和楼牌'}
matNames.books='教材、练习册与周练试卷'
function getStandard(material,key,cache){
 let map=material.map,name=key+(['sign','flag','crest'].includes(key)?map.uuid:'')
 if(cache.has(name))return cache.get(name)
 if(map){
  map=map.clone();map.repeat.set(1,1);map.offset.set(0,0);map.needsUpdate=true
  map.name=matNames[key]||key
  if(!['flag','crest','sign','leaves'].includes(key))map.userData.mimeType='image/jpeg'
 }
 let params={name:matNames[key]||key,vertexColors:true,map,side:T.DoubleSide,roughness:key==='metal'||key==='brass'?.34:key.includes('glass')?.27:.84,metalness:key==='metal'||key==='brass'?.35:0}
 if(key==='stainless')Object.assign(params,{name:'银色不锈钢',roughness:.21,metalness:.72})
 if(key==='sign'||key==='leaves')params.alphaTest=key==='leaves'?.48:.23
 if(key==='clearPane')Object.assign(params,{transparent:true,opacity:.185,depthWrite:false,roughness:.16})
 if(key==='backboard')Object.assign(params,{transparent:true,opacity:.31,roughness:.32})
 if(key==='veil')Object.assign(params,{transparent:true,opacity:.37,side:T.FrontSide,roughness:.21})
 const m=key==='sign'?new T.MeshBasicMaterial({map,side:T.FrontSide,vertexColors:true,alphaTest:.22}):new T.MeshStandardMaterial(params)
 m.name=params.name;cache.set(name,m)
 return m
}
// 每个命名分组内按材质合并实例，烘入顶点色和纹理坐标，避免依赖实例化扩展或自定义着色器。
function bake(list,key,mat){
 let verts=0,count=0
 for(let ob of list){
  let g=ob.geometry,n=ob.isInstancedMesh?ob.count:1
  verts+=g.attributes.position.count*n;count+=(g.index?g.index.count:g.attributes.position.count)*n
 }
 const geometry=new T.BufferGeometry()
 let P=new Float32Array(verts*3),N=new Float32Array(verts*3),C=new Uint8Array(verts*3),U=mat.map?new Float32Array(verts*2):null
 let I=verts>65535?new Uint32Array(count):new Uint16Array(count)
 let v=0,j=0,co=new T.Color(),M=new T.Matrix4(),B=new T.Matrix3(),pos=new T.Vector3(),nor=new T.Vector3(),s=new T.Vector3()
 for(let ob of list){
  let g=ob.geometry,n=ob.isInstancedMesh?ob.count:1,attr=g.attributes,a=attr.position,b=attr.normal,c=attr.color,u=attr.uv
  let period=ob.material.userData.period||1
  for(let m=0;m<n;m++){
   if(ob.isInstancedMesh){ob.getMatrixAt(m,M);ob.getColorAt(m,co)}
   else{ob.updateMatrix();M.copy(ob.matrix);co.set(0xffffff)}
   B.getNormalMatrix(M);s.setFromMatrixScale(M)
   let first=v
   for(let i=0;i<a.count;i++,v++){
    pos.fromBufferAttribute(a,i).applyMatrix4(M).toArray(P,3*v)
    nor.fromBufferAttribute(b,i)
    if(U&&u){
      let ax=Math.abs(nor.x)>.7,ay=Math.abs(nor.y)>.7
      let x=u.getX(i),y=u.getY(i)
      if(period!==1){
       if(ob.isInstancedMesh){x*=ay?s.x:ax?s.z:s.x;y*=ay?s.z:s.y}
       x/=period;y/=period
      }
      U[v*2]=x;U[v*2+1]=y
    }
    nor.applyNormalMatrix(B)
    if(nor.lengthSq()<.15)nor.set(0,1,0)
    nor.toArray(N,3*v)
    for(let channel=0;channel<3;channel++){
     const power=(channel===0?co.r:channel===1?co.g:co.b)*(c?c.array[i*c.itemSize+channel]:1)
     C[v*3+channel]=Math.max(0,Math.min(255,Math.round(power*255)))
    }
   }
   if(g.index)for(let i=0;i<g.index.count;i++)I[j++]=first+g.index.array[i]
   else for(let i=0;i<a.count;i++)I[j++]=first+i
  }
 }
 geometry.setAttribute('position',new T.BufferAttribute(P,3));geometry.setAttribute('normal',new T.BufferAttribute(N,3))
 geometry.setAttribute('color',new T.BufferAttribute(C,3,true))
 if(U)geometry.setAttribute('uv',new T.BufferAttribute(U,2))
 geometry.setIndex(new T.BufferAttribute(I,1))
 const out=new T.Mesh(geometry,mat);out.name=matNames[key]||key
 return out
}
function labelMeshes(ob){
 if(!ob.userData.sections)return [ob]
 return ob.userData.sections.map((title,j)=>{
  let geo=new T.BufferGeometry()
  for(let [id,a] of Object.entries(ob.geometry.attributes)){
   let n=a.itemSize*4
   geo.setAttribute(id,new T.BufferAttribute(a.array.slice(j*n,(j+1)*n),a.itemSize))
  }
  geo.setIndex([0,1,2,0,2,3])
  let m=new T.Mesh(geo,ob.material)
  m.name=title
  return m
 })
}
async function pack(id){
 let w=site(id),base=new T.Group(),data=surface(w,base),scene=new T.Scene()
 if(!(await data.assetsReady))throw new Error('导出前无法读取校徽')
 scene.name='大余中学 · '+w.data.name
 let groups=new Map(),materials=new Map()
 for(let ob of base.children.flatMap(labelMeshes)){
  if(!ob.isMesh||!ob.geometry.attributes.position.count||ob.geometry.index?.count===0)continue
  let key=ob.material.userData.key||(ob.material.transparent?'sign':'flag')
  let area=ob.name||(key==='flag'?'旗帜':'楼牌文字')
  if(!groups.has(area))groups.set(area,new Map())
  let bins=groups.get(area),mat=getStandard(ob.material,key,materials)
  if(!bins.has(mat))bins.set(mat,{list:[],key})
  bins.get(mat).list.push(ob)
 }
 let byPart=new Map(),fittings=[]
 for(let [title,parts] of groups){
  let part=new T.Group();part.name=title
  for(let [mat,{list,key}] of parts)part.add(bake(list,key,mat))
  let p=new T.Box3().setFromObject(part).getCenter(new T.Vector3())
  for(let obj of part.children)obj.geometry.translate(-p.x,-p.y,-p.z)
  part.position.copy(p)
  if(w.repeats[title])fittings.push(part)
  else{byPart.set(title,part);scene.add(part)}
 }
 for(let group of fittings){
   const q=w.repeats[group.name]
   for(let {part,p} of q.copies){
    let dst=byPart.get(part)||scene,ins=group.clone()
    ins.name=group.name.endsWith('阅览桌')?'书架与阅览桌':group.name.includes('自行车')?'车棚内的自行车':group.name.includes('食堂')?'餐桌与圆凳':'课桌椅与讲台'
    ins.position.add(new T.Vector3().fromArray(p)).sub(new T.Vector3().fromArray(q.o)).sub(dst.position)
    dst.add(ins)
   }
 }
 scene.userData={title:scene.name,description:'按校园总图和公开照片重建的近似模型。尺寸与室内为示意。坐标单位约为米。'}
 drainCovers(scene,id)
 await printCases(scene,id)
 const station=observatory(id),{x,y,z,yaw}=stations[id]
 station.root.position.set(x,y,z)
 station.root.rotation.y=yaw
 station.update({...atmosphere(744,80,w.data.angle,80,'sunny'),season:0},0,true)
 scene.add(station.root)
 let buf=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true,trs:true,maxTextureSize:2048})
 let url=URL.createObjectURL(new Blob([buf],{type:'model/gltf-binary'}))
 let a=document.createElement('a');a.href=url;a.download=id+'.glb';a.click()
 return {id,size:buf.byteLength,groups:[...groups.keys()],mats:materials.size}
}
window.pack=pack
window.imported=async function(id){
 const file=document.querySelector('input').files[0]
 if(!file?.size||file.size>256*1024**2)throw Error('请使用 256 MB 内的校园模型。')
 const glb=await file.arrayBuffer()
 checkModel(glb)
 const manager=new T.LoadingManager()
 manager.setURLModifier(url=>{
  if(!url.startsWith('blob:'))throw Error('只读取模型内的材质。')
  return url
 })
 const asset=await new GLTFLoader(manager).parseAsync(glb,'')
 let scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 scene.add(asset.scene)
 renderer.setSize(innerWidth,innerHeight)
 document.body.replaceChildren(renderer.domElement)
 scene.background=new T.Color(0xd8e3df)
 let fill=new T.HemisphereLight(0xddeeff,0xffe1c1,1.88),sun=new T.DirectionalLight(0xffedd3,2.36)
 sun.position.set(410,600,290);scene.add(fill,sun)
 let bb=new T.Box3().setFromObject(scene),target=bb.getCenter(new T.Vector3()),camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,52,2100)
 let scale=id==='old'?768:1100
 target.z+=id==='old'?41:66
 camera.position.copy(target).add(new T.Vector3(.33,.85,.54).normalize().multiplyScalar(scale))
 camera.lookAt(target)
 renderer.render(scene,camera)
 return [bb.min.toArray(),bb.max.toArray(),renderer.info.render]
}
