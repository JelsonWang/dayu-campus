import {indoor} from './bounce.js'
import * as T from 'three'
import {clamp,rng,TAU,flagCourt} from './data.js'
const keys=new Set(['cream','worn','block','brick','paving','concrete','asphalt','grass','ground','sport','stone','flat','trim','wood','floor','water','glass','lampglass','canopy','hedge','metal','stainless','paint','bark','pebble','board','brass'])
// 动态人物的衣物、头发和皮肤共用一盏室内补光。只在人物创建时挂接一次，
// 切校区时沿用同一个强度值，不在材质上保留旧校区的纹理或着色器。
const actors=new WeakMap()
function lampOn(root){
 let light=actors.get(root)
 if(light)return light
 light={value:0}
 actors.set(root,light)
 const seen=new Set()
 root.traverse(({material:m})=>{
  if(!m?.isMeshStandardMaterial||seen.has(m))return
  seen.add(m)
  const on=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,r){
   on.call(this,shader,r)
   shader.uniforms.roomLamp=light
   shader.fragmentShader='uniform float roomLamp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(roomLamp>0.){
     vec3 upNormal=inverseTransformDirection(normal,viewMatrix);
     float softLight=.73+.27*dot(upNormal,normalize(vec3(.22,1.,-.15)));
     outgoingLight+=diffuseColor.rgb*vec3(.58,.528,.456)*roomLamp*softLight;
    }
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>key+'_roomLamp'
  m.needsUpdate=true
 })
 return light
}

// 把静态物体附近的遮蔽、路灯照明和草地色差合在一张俯视纹理中，切换光照无需重新生成模型。
export function lightfield(w){
 const cv=document.createElement('canvas'),n=1536,width=812,x0=-406,z0=w.data.id==='new'?-663:-486
 cv.width=cv.height=n
 let g=cv.getContext('2d',{alpha:false})
 g.fillStyle='rgb(0,0,96)';g.fillRect(0,0,n,n)
 g.scale(n/width,n/width);g.translate(-x0,-z0);g.globalCompositeOperation='lighter'
 function circle(x,z,r,red,green,blue){
  let grad=g.createRadialGradient(x,z,0,x,z,r),rgb=[red,green,blue].join(',')
  grad.addColorStop(0,'rgba('+rgb+',1)')
  grad.addColorStop(.48,'rgba('+rgb+',0.43)')
  grad.addColorStop(1,'rgba('+rgb+',0)')
  g.fillStyle=grad;g.fillRect(x-r,z-r,r*2,r*2)
 }
 const seed=rng(104)
 for(let i=0;i<470;i++)circle(x0+seed()*width,z0+seed()*width,12+seed()*51,0,0,Math.floor(27+seed()*45))
 for(let p of w.plan){
   if(!p.x||p.layer<4||!p.d||p.d<4||p.w<3)continue
   g.save();g.translate(...p.x);g.rotate(-p.r)
   g.lineJoin='round'
   for(let [u,v] of [[15,16],[9,32],[4.7,49],[2.4,49],[1,32]]){
    g.lineWidth=u;g.strokeStyle='rgb('+v+','+Math.round(v*.23)+',0)'
    g.strokeRect(-p.w/2,-p.d/2,p.w,p.d)
   }
   g.restore()
 }
 for(let [x,z,r] of w.trees)circle(x,z,r*1.77,126,0,0)
 for(let o of w.obs){
  let a=Math.max(o.w,o.d)
  if(a<.7&&o.h>.95)circle(o.x,o.z,Math.max(1.07,3.28*a),87,0,0)
 }
 for(let [p,size] of w.flares){
  circle(p[0],p[2],size*1.6,0,190,0)
  if(size>10)circle(p[0],p[2],41,0,44,0)
 }
 for(let p of w.data.points){
  if(p.id==='main'||p.id==='south'||p.id==='east'||p.id==='clock'||p.id==='sculpt'||p.id==='office'||p.id==='academy')circle(p.x,p.z,17,0,115,0)
 }
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.NoColorSpace;map.flipY=false;map.anisotropy=2
 const dark={value:0},party={value:0},rooms=indoor(w)
 const walker={value:new T.Vector4(0,0,0,0)}
 function shade(m){
  let k=m.userData.key
  // 新校区教室与外廊共用水磨石，夜间按所在楼层采样灯光和桌椅阴影。
  const tile=k==='terrazzo'&&w.data.id==='new'
  // 课本图集和转动扇叶有自己的材质，保留它们的白天配色、纹理和转轴。
  const nightOnly=tile||['books','blade','galleryTile','yingTile','strips'].includes(k)
  if(!nightOnly&&!keys.has(k))return
  let on=m.onBeforeCompile,prev=m.customProgramCacheKey()
  const lawn=k==='grass'||k==='canopy'||k==='hedge',ground=['floor','paving','concrete','asphalt','grass','stone','sport','ground'].includes(k),window=k==='glass'||k==='lampglass'
  const atGrade=ground&&!['floor','stone'].includes(k)
  const interior=!lawn&&!['water','sport','concrete','asphalt','ground','paving','bark','pebble'].includes(k)
  m.onBeforeCompile=function(shader,r){
    on.call(this,shader,r)
    shader.uniforms.lightfield={value:map};shader.uniforms.deskMap={value:rooms.texture}
    shader.uniforms.nightFactor=dark;shader.uniforms.fairNight=party
    shader.uniforms.walker=walker
    shader.vertexShader='varying vec3 vField;\n'+shader.vertexShader.replace('#include <project_vertex>',[
     '#include <project_vertex>',
     'vec4 tmpFI=vec4(transformed,1.);',
     '#ifdef USE_INSTANCING',
     'tmpFI=instanceMatrix*tmpFI;',
     '#endif',
     'vField=(modelMatrix*tmpFI).xyz;'
    ].join('\n'))
    shader.fragmentShader='uniform sampler2D lightfield;uniform sampler2D deskMap;uniform float nightFactor;uniform float fairNight;uniform vec4 walker;varying vec3 vField;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      nightOnly?'vec3 originalDay=outgoingLight;':'',
      'vec2 mUv=(vField.xz-vec2('+x0+'.0,'+z0+'.0))/'+width+'.0;',
      'vec3 bounce=texture2D(lightfield,mUv).rgb;',
      'float heightFactor=1.-smoothstep(.5,7.,vField.y);',
      'float groundFactor='+(atGrade?'1.0':'heightFactor')+';',
      'outgoingLight*=1.-0.53*bounce.r*groundFactor;',
      lawn?'outgoingLight*=mix(vec3(.78,.84,.85),vec3(1.21,1.12,.98),smoothstep(.341,.87,bounce.b));':'',
      k==='water'?'outgoingLight*=.88+.25*bounce.b;':'',
      window?'':'outgoingLight+=diffuseColor.rgb*vec3(.67,.401,.164)*nightFactor*bounce.g*(.2+.8*groundFactor);',
      tile?'vec3 lampColor=vec3(.60,.56,.51);':'vec3 lampColor=vec3(.475,.39,.282);',
      interior?rooms.terms:'',
      nightOnly?'outgoingLight=mix(originalDay,outgoingLight,nightFactor);':'',
      ground?`if(walker.w>0.){
        vec3 offset=vField-walker.xyz;
        offset.y*=1.8;
        outgoingLight*=1.-walker.w*(1.-smoothstep(0.,.23,dot(offset,offset)));
      }`:'',
      w.data.id==='old'?`if(fairNight>.005 && vField.x>102.) {
        vec3 v=vField;
        float rr=length(v.xz-vec2(140.,-10.));
        float dish=max(0.,1.-abs(rr-6.75)/1.65)*(1.-smoothstep(.72,2.14,v.y));
        float sculpture=(1.-smoothstep(1.4,5.9,rr))*smoothstep(1.,2.,v.y);
        float wall=(1.-smoothstep(1.2,5.8,abs(v.x-192.)))*(1.-smoothstep(1.83,6.,v.y))*smoothstep(-10.,-4.,v.z)*(1.-smoothstep(6.,10.,v.z));
        float gateway=(1.-smoothstep(3.,10.,abs(v.x-191.)))*(smoothstep(-48.,-43.,v.z))*(1.-smoothstep(8.,14.,v.z));
        float book=1.-smoothstep(2.,7.8,length(v.xz-vec2(${flagCourt.x.toFixed(2)},${flagCourt.z.toFixed(2)})));
        vec3 lamps=vec3(1.,.553,.168)*(.40*gateway+.87*book+1.24*dish+2.1*wall);
        outgoingLight+=diffuseColor.rgb*lamps*fairNight;
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.28,.746,.174)*(.22+.89*pow(max(dot(normal,normalize(vec3(.15,-.7,.69))),0.),2.)+.24*abs(normal.y)+.57*pow(1.-abs(normal.z),2.)),fairNight*sculpture);
       }`:'',
      '#include <opaque_fragment>'
    ].join('\n'))
  }
  const variant=[prev,'field',w.data.id,+atGrade,+ground,+lawn,+(k==='water'),+window,+interior,+tile,+nightOnly].join('_')
  m.customProgramCacheKey=()=>variant
 }
 function actor(root){
  lampOn(root).value=dark.value*rooms.strength(root.position)
 }
 return {shade,map,dark,party,rooms,walker,actor}
}
