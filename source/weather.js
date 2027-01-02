import * as T from 'three'
import {rainStreaks,wetSurface} from './rain.js'
import {snowRelief} from './snowRelief.js'
import {rng} from './data.js'
import {forestFloor} from './leafLitter.js'

// 雨、雪与地表共用俯视深度，按需生成，切换校区后重绘。
const top=128,range=154
export function surfaceWeather(){
 const uniforms={
  autumn:{value:0},winter:{value:0},leafField:{value:null},leafTile:{value:null},leafBounds:{value:new T.Vector4()},
  leafTint:{value:new T.Vector3(1,1,1)},wet:{value:0},wetTime:{value:0},wetSky:{value:new T.Color()},snow:{value:0},snowDepth:{value:null},snowMask:{value:null},extent:{value:new T.Vector3()}}
 function shade(mat){
  const key=mat.userData.key
  const foliage=['canopy','leaves','hedge'].includes(key)
  const ground=['grass','ground','line','paint','paving','marbleTile','concrete','asphalt','sport','worn','pebble','labStone','gridPaver','ringTile'].includes(key)
  if(!foliage&&!ground&&!['metal','flat','slate','tar','block','stone','brick','cream','floor','greyBrick','agedBrick','trim','strips','wood','terrazzo','galleryTile','tile','bark'].includes(key))return
  const prev=mat.onBeforeCompile,base=mat.customProgramCacheKey()
  const litter=ground&&!['sport','marbleTile'].includes(key)
  const kind=foliage?key:litter?'path':ground?'ground':'solid'
  mat.customProgramCacheKey=()=>base+'-weather-'+kind
  mat.onBeforeCompile=function(shader,renderer){
   prev.call(this,shader,renderer)
   Object.assign(shader.uniforms,uniforms)
   const vary='varying vec3 snowWorld;varying float slope;varying float leafGroup;\n'
   shader.vertexShader=vary+'uniform float winter;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     ${key==='leaves'?`
      #ifdef USE_INSTANCING
       float shed=fract(dot(instanceMatrix[3].xyz,vec3(.427,.723,.239)));
       transformed*=1.-winter*(.105+.895*step(.83,shed));
      #endif
     `:key==='canopy'?'transformed*=1.-.072*winter;':''}
     #include <project_vertex>
     vec4 outdoor=vec4(transformed,1.);
     leafGroup=.5;
     #ifdef USE_INSTANCING
      outdoor=instanceMatrix*outdoor;
      leafGroup=fract(dot(instanceMatrix[3].xyz,vec3(.373,.271,.612)));
     #endif
     snowWorld=(modelMatrix*outdoor).xyz;
     slope=inverseTransformDirection(transformedNormal,viewMatrix).y;
   `)
   shader.fragmentShader=vary+`
    uniform sampler2D snowDepth,snowMask;
    uniform vec3 extent;
    uniform float snow,wet,wetTime;
    uniform vec3 leafTint,wetSky;
    uniform float autumn,winter;
    ${litter?'uniform sampler2D leafField,leafTile;uniform vec4 leafBounds;':''}
    // 先比较深度再插值，避免树影边缘出现方格，也避免屋檐下误积雪。
    float exposed(vec2 at,float y){
     float highest=${top}.0-texture2D(snowDepth,at).r*${range}.0;
     return 1.-smoothstep(${foliage?'.15,1.52':'.07,.42'},highest-y);
    }
    float coverage(vec2 at,float y){
     vec2 size=vec2(textureSize(snowDepth,0));
     vec2 pixel=at*size-.5, f=fract(pixel);
     vec2 p=(floor(pixel)+.5)/size, stepUV=1./size;
     return mix(mix(exposed(p,y),exposed(p+vec2(stepUV.x,0.),y),f.x),
                mix(exposed(p+vec2(0.,stepUV.y),y),exposed(p+stepUV,y),f.x),f.y);
    }
    float fleck(vec2 p){
     vec2 cell=floor(p),a=fract(p);a=a*a*(3.-2.*a);
     vec4 v=fract(dot(cell,vec2(.1031,.3717))+vec4(0.,.1031,.3717,.4748));
     v=fract(v*(v+33.33)*47.17);
     return mix(mix(v.x,v.y,a.x),mix(v.z,v.w,a.x),a.y);
    }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     ${foliage?`
     // 一棵树里也有向阳的黄叶和背阴的绿叶，分组固定在枝上。
     float tip=smoothstep(.74,.97,leafGroup);
     diffuseColor.rgb*=mix(vec3(1.),leafTint,tip);
     float turn=autumn+.86*winter;
     if(turn>.001){
      float leafPatch=leafGroup+.29*(fleck(snowWorld.xz*2.1+snowWorld.y)-.5);
      float amber=smoothstep(.35,.76,leafPatch)*turn*${key==='hedge'?'.22':'1.'};
      float green=max(diffuseColor.g,.013);
      vec3 yellow=mix(vec3(1.58,1.42,.19),vec3(2.86,1.51,.12),smoothstep(.51,1.,leafPatch));
      diffuseColor.rgb=mix(diffuseColor.rgb,green*yellow,amber);
     }`:''}
     // 路面与操场使用双面多边形，按当前可见面判断积雪朝向。
     float up=gl_FrontFacing?slope:-slope;
     ${litter?`
     float leafSeason=autumn+.31*winter;
     if(leafSeason>.001&&up>.72){
      vec2 pos=snowWorld.xz;
      vec2 uv=(pos-leafBounds.xy)*leafBounds.zw;
      vec2 f=texture2D(leafField,uv).rg;
      float dy=abs(snowWorld.y-(f.g*63.75-16.));
      float amount=f.r*leafSeason*(1.-smoothstep(.32,.56,dy));
      if(amount>.008&&all(lessThan(abs(uv-.5),vec2(.5)))){
       // 叶堆底色压暗，稀疏边缘露出路面。两层纹理错开角度和重复周期。
       vec4 blade=texture2D(leafTile,pos*.252);
       vec4 cover=texture2D(leafTile,mat2(.184,.225,-.225,.184)*pos+.31);
       float ridge=amount*(.72+.42*fleck(pos*1.36));
       vec3 under=mix(diffuseColor.rgb,vec3(.157,.067,.012),.75*smoothstep(.15,.88,ridge));
       float scatter=smoothstep(.035,.255,ridge+blade.r*.16-.081);
       under=mix(under,blade.rgb*(1.21+.12*ridge)/max(.47,blade.a),blade.a*scatter);
       diffuseColor.rgb=mix(under,cover.rgb/max(.47,cover.a),cover.a*smoothstep(.17,.77,ridge));
      }
     }`:''}
     ${ground?wetSurface:''}
     if(snow>.001 && up>.08){
      vec2 p=snowWorld.xz;
      vec2 at=(p-extent.xy)*vec2(1.,-1.)/extent.z+.5;
      float field=0.6*fleck(p*.61)+0.27*fleck(p*2.2)+.13*fleck(p*6.);
      float exposure=coverage(at,snowWorld.y);
      ${ground?`
      // 枝叶间隙允许少量雪落到地面，实心屋顶仍完全挡雪。
      float solidY=${top}.0-dot(texture2D(snowMask,at).gb,vec2(256.,1.)/257.)*${range}.0;
      exposure=max(exposure,(1.-smoothstep(.07,.3,solidY-snowWorld.y))*(.28+.51*field));`:''}
      float cap=smoothstep(${foliage?'.13,.93':'.27,.89'},up+(field-.5)*.44);
      float drift=${ground?'.52+.42*smoothstep(.19,.67,field)':foliage?'.16+.62*smoothstep(.39,.64,field)':'.85+.12*field'};
      ${foliage?`
       float tuft=fleck(p*4.3+snowWorld.y*.54);
       cap*=smoothstep(.22,.68,up)*(.49+.51*smoothstep(.27,.61,tuft));
       ${key==='leaves'?`
        // 紧贴叶片剪影，保留露绿的孔隙和下缘。垂直叶片只在上部零星挂雪。
        float rim=smoothstep(.37,.61,tuft*.6+field*.4+.14*(vMapUv.y-.5));
        float catchment=smoothstep(.1,.55,up)+.52*smoothstep(.63,.96,vMapUv.y);
        cap=clamp(catchment,0.,1.)*rim;
        drift=.82;
       `:''}
      `:''}
      vec3 ice=vec3(.83,.90,.98)*(.9+.10*field);
      diffuseColor.rgb=mix(diffuseColor.rgb,ice,cap*exposure*drift*snow*.46);
     }
   `)
  }
 }
 return {uniforms,shade}
}

function snowfall(lite){
 const random=rng(783),count=lite?2150:4350,buf=new Float32Array(count*4)
 for(let i=0;i<buf.length;i++)buf[i]=random()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3))
 g.setAttribute('flake',new T.BufferAttribute(buf,4))
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{elapsed:{value:0},pixel:{value:1},light:{value:1},snowDepth:{value:null},snowMask:{value:null},extent:{value:new T.Vector3()}},
  vertexShader:`
   attribute vec4 flake;
   varying float opacity;
   uniform float elapsed,pixel;
   uniform vec3 extent;
   uniform sampler2D snowDepth,snowMask;
   void main(){
    float t=elapsed,k=flake.w;
    vec3 size=vec3(40.,27.,40.);
    vec3 p=flake.xyz*size;
    p.x+=t*(.29+k*.34)+.48*sin(t*.82+flake.y*32.)+.12*sin(t*1.71+flake.z*42.);
    p.z+=.32*cos(t*.67+flake.x*36.);
    p.y-=t*(.66+.79*k);
    vec3 offset=mod(p-cameraPosition+size*.5,size)-size*.5;
    p=cameraPosition+offset;
    vec2 uv=(p.xz-extent.xy)*vec2(1.,-1.)/extent.z+.5;
    float h=${top}.0-texture2D(snowDepth,uv).r*${range}.0;
    float floorSnow=${top}.0-dot(texture2D(snowMask,uv).gb,vec2(256.,1.)/257.)*${range}.0;
    float d=length(offset);
    opacity=mix(.26,1.,smoothstep(.02,.29,p.y-h))*smoothstep(.04,.27,p.y-floorSnow)*(1.-smoothstep(11.,19.5,d))*smoothstep(.45,1.8,d)
      *(1.-smoothstep(10.,13.5,abs(offset.y)))*(.38+.47*k);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    gl_PointSize=pixel*clamp((9.+13.*k*k)/max(.5,d),1.,4.2);
   }`,
  fragmentShader:`
   varying float opacity;
   uniform float light;
   void main(){
    vec2 p=gl_PointCoord-.5;
    gl_FragColor=vec4(vec3(.88,.94,1.)*light,opacity*(1.-smoothstep(.035,.25,dot(p,p))));
   }`
 })
 const points=new T.Points(g,m)
 points.frustumCulled=false;points.renderOrder=9;points.visible=false
 return points
}

export function winter(viewer){
 const {r,scene}=viewer
 let flakes,rain
 const support=new Set(['grass','ground','concrete','asphalt','paving','marbleTile','sport','stone','worn','tar','slate','pebble','ringTile','labStone','gridPaver','hedge'])
 const mask=color=>{
  const m=new T.MeshBasicMaterial({side:T.DoubleSide,color,fog:false})
  // R 表示可承雪的平面，GB 记录不含树冠的 16 位深度。最后单独写入树冠深度。
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','')
   .replace('#include <opaque_fragment>',`
    float h16=floor(gl_FragCoord.z*65535.+.5);
    gl_FragColor=vec4(diffuseColor.r,floor(h16/256.)/255.,mod(h16,256.)/255.,1.);
   `)}
  return m
 }
 const deposit=mask(0xffffff),shelter=mask(0x000000),leaves=mask(0x000000)
 leaves.colorWrite=false
 const size=Math.min(r.capabilities.maxTextureSize,viewer.lite?1536:2048)
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,range)
 let map=null,site=null
 function bind(node){
  const u=viewer.context.weather.uniforms
  Object.assign(node.material.uniforms,{snowDepth:u.snowDepth,snowMask:u.snowMask,extent:u.extent})
 }
 function bake(){
  const w=viewer.w
  if(site===w.data.id&&map&&viewer.context.weather.uniforms.snowDepth.value)return
  const [l,n,e,s]=w.data.bounds,cx=(l+e)/2,cz=(n+s)/2,span=Math.max(e-l,s-n)+32
  const {weather}=viewer.context,u=weather.uniforms
  u.extent.value.set(cx,cz,span)
  if(!map){
   map=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
   map.depthTexture.minFilter=map.depthTexture.magFilter=T.NearestFilter
  }
  camera.left=camera.bottom=-span/2;camera.right=camera.top=span/2
  camera.position.set(cx,top,cz);camera.up.set(0,0,-1);camera.lookAt(cx,0,cz);camera.updateProjectionMatrix()
  const clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
  const hidden=[],restore=[],previous=r.getRenderTarget(),override=scene.overrideMaterial,shadows=r.shadowMap.enabled
  try{
   for(const node of scene.children)if(node.visible&&node!==viewer.model){hidden.push(node);node.visible=false}
   // 深度与可积雪区域在同一次渲染中写入，透明标签、叶片和已有积雪不参与。
   if(weather.relief)weather.relief.group.visible=false
   viewer.model.traverseVisible(node=>{
    if((node.isMesh||node.isSprite||node.isPoints||node.isLine)&&
       (!node.isMesh||node.userData.litter||node.material?.transparent||node.material?.userData.key==='leaves')){
      hidden.push(node);node.visible=false
    }else if(node.isMesh){
      const key=node.material.userData?.key
      restore.push([node,node.material,node.renderOrder])
      if(key==='canopy'){node.material=leaves;node.renderOrder=1e5}
      else node.material=support.has(key)?deposit:shelter
    }
   })
   r.shadowMap.enabled=false;scene.overrideMaterial=null
   r.setClearColor(0x00ffff,1)
   r.setRenderTarget(map);r.clear();r.render(scene,camera)
   site=w.data.id
  }finally{
   for(const [node,mat,order] of restore){node.material=mat;node.renderOrder=order}
   for(const n of hidden)n.visible=true
   scene.overrideMaterial=override;r.shadowMap.enabled=shadows;r.setRenderTarget(previous)
   r.setClearColor(clear,alpha)
  }
  u.snowDepth.value=map.depthTexture
  u.snowMask.value=map.texture
  if(flakes)bind(flakes)
  if(rain)bind(rain)
 }
 r.domElement.addEventListener('webglcontextrestored',()=>{site=null})
 return {
  get flakes(){return flakes},
  get rain(){return rain},
  set(a){
   const {weather}=viewer.context,u=weather.uniforms
   u.leafTint.value.fromArray(a.leafTint||[1.38,1.22,.84])
   u.autumn.value=+(a.season===2)
   u.winter.value=+(a.season===3)
   if(u.autumn.value||u.winter.value)weather.litter??=forestFloor(viewer,u)
   u.snow.value=a.snowDepth??(a.snow?1:0)
   u.wet.value=a.rain??0
   u.wetSky.value.set(a.fog)
   if(a.snow||u.wet.value>.001){
    if(a.snow&&!flakes){flakes=snowfall(viewer.lite);scene.add(flakes);bind(flakes)}
    if(u.wet.value>.001&&!rain){rain=rainStreaks(viewer.lite,top,range);scene.add(rain);bind(rain)}
    bake()
    if(a.snow)weather.relief??=snowRelief(viewer,top,range)
   }else if(site!==viewer.w.data.id)site=null
   if(flakes){
    flakes.material.uniforms.light.value=(.68+.32*a.day)
    flakes.visible=!!a.snow
   }
   if(rain){
    rain.material.uniforms.amount.value=u.wet.value
    rain.material.uniforms.light.value=.57+.43*a.day
    rain.visible=u.wet.value>.001
   }
  },
  frame(view,t,steady){
   const {snow,rain:amount}=viewer.illumination
   const {weather}=viewer.context
   if((snow||amount>.001)&&!site)bake()
   weather.relief?.update(view)
   weather.litter?.banks(view,weather.uniforms.autumn.value+.48*weather.uniforms.winter.value)
   if(flakes)flakes.visible=!!snow&&view.y<105
   if(rain)rain.visible=amount>.001&&view.y<105
   if(rain?.visible){
    const g=rain.geometry
    g.setDrawRange(0,viewer.lightEffects?Math.floor(g.attributes.position.count/4)*2:Infinity)
    weather.uniforms.wetTime.value=rain.material.uniforms.elapsed.value=steady?0:t%3600
   }
   if(flakes?.visible){
    const g=flakes.geometry
    g.setDrawRange(0,Math.floor(g.attributes.position.count*weather.uniforms.snow.value*(viewer.lightEffects?.5:1)))
    const u=flakes.material.uniforms
    u.pixel.value=r.getPixelRatio()
    u.elapsed.value=steady?0:t
   }
  }
 }
}
