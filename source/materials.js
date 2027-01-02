import * as T from 'three'
import {tiles} from './art/baked.js'
import {rng} from './data.js'
const cache=new Map()
export function paper(w,h,paint,tile=false) {
 let cv=document.createElement('canvas');cv.width=w;cv.height=h
 let ctx=cv.getContext('2d',tile?{willReadFrequently:true}:undefined);paint(ctx,w,h)
 return wrap(cv,tile)
}
function wrap(cv,tile){
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 if(tile)map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 return map
}
export function tile(key) {
 if(cache.has(key))return cache.get(key)
 const tex=key==='cyclone'?paper(128,128,g=>{
  // 两组斜线无缝拼接，细网远处由 mipmap 渐隐。
  g.strokeStyle='#fff';g.lineWidth=1.38
  for(let i=0;i<128;i+=32)for(let j of [-1,1]){
   g.beginPath();g.moveTo(i,0);g.lineTo(i+j*128,128)
   g.moveTo(i-j*128,0);g.lineTo(i,128);g.stroke()
  }
 },true):makeTile(key,paper,rng)
 cache.set(key,tex);return tex
}
function makeTile(key,paper,rng){
 const TAU=Math.PI*2
 let seed=rng(8311),rnd=(a,b)=>a+(b-a)*seed(),pick=a=>a[Math.floor(a.length*seed())]
 const shape=key==='radial'||key==='halo'||key==='leaves'||key==='hedge'
 const size=key==='radial'||key==='halo'?128:key==='glass'||key==='lampglass'?256:512
 return paper(key==='marble'?1024:size,key==='marble'?224:size,(g,N,H)=>{
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const mono=x=>'rgb('+[x,x,x].join(',')+')'
 const circ=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,TAU);g.fill()}
 const ln=(x,y,u,v,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function grain(amt,groove=0) {
  let img=g.getImageData(0,0,N,H),d=img.data
  let state=(seed()*4294967296)|0
  const limit=groove*65536
  for(let i=0;i<d.length;i+=4) {
   state^=state<<13;state^=state>>>17;state^=state<<5
   let v=((state&255)+(state>>>24)-255)*(amt/255)
   if(((state>>>8)&65535)<limit)v-=22+((state>>>23)&63)
   d[i]+=v;d[i+1]+=v;d[i+2]+=v
  }
  g.putImageData(img,0,0)
 }
 if(key==='radial'||key==='halo'){
  let gr=g.createRadialGradient(N/2,H/2,0,N/2,H/2,N/2),halo=key==='halo'
  for(let i=0;i<=32;i++){let t=i/32
   gr.addColorStop(t,'rgba(255,255,255,'+(halo?Math.pow(1-t,3.6):Math.min(.87,(1-t*t)**2.1))+')')}
  rect(0,0,N,N,gr);return
 }
 if(key==='leaves'||key==='hedge'){
  if(key==='hedge')rect(0,0,N,N,'#999')
  function branch(x,y,a,s,d){
   let u=x+Math.cos(a)*s,v=y+Math.sin(a)*s
   ln(x,y,u,v,1+d,'#776f5f')
   for(let i=0;i<8;i++){
    let t=rnd(.1,1.05),angle=a+(i%2===0?-1:1)*rnd(.5,1.2),l=rnd(12,26)
    let b=195+rnd(-39,53)
    g.fillStyle='rgb('+b+','+b+','+(b*.89)+')'
    g.beginPath();g.ellipse(x+(u-x)*t+Math.cos(angle)*l*.75,y+(v-y)*t+Math.sin(angle)*l*.75,l,rnd(6,13),angle,0,TAU);g.fill()
   }
   if(d>0)for(let k=-1;k<=1;k++)branch(u,v,a+k*.7+rnd(-.3,.3),s*rnd(.52,.78),d-1)
  }
  if(key==='leaves')for(let k=0;k<13;k++)branch(256,256,k/13*TAU,rnd(65,101),2)
  else for(let k=0;k<110;k++)branch(rnd(-30,552),rnd(-30,548),rnd(0,TAU),30,1)
  return
 }
 rect(0,0,N,N,'#f7f7f7')
 if(key==='marble'||key==='marbleTile'){
  const tiled=key==='marbleTile'
  // 多层平滑噪声弯折矿物条带，整块景石共享同一片纹理坐标。
  const patch=Float32Array.from({length:65536},()=>seed()*2-1)
  function noise(x,y){
   const u=Math.floor(x),v=Math.floor(y),p=x-u,q=y-v
   const a=p*p*(3-2*p),b=q*q*(3-2*q),l=(v&255)<<8,h=((v+1)&255)<<8
   return (1-b)*(patch[l+(u&255)]*(1-a)+patch[l+((u+1)&255)]*a)+b*(patch[h+(u&255)]*(1-a)+patch[h+((u+1)&255)]*a)
  }
  const surface=g.createImageData(N,H),d=surface.data
  for(let i=0;i<N*H;i++){
   let x=(i%N)*15/N,y=Math.floor(i/N)*(tiled?15:2.81)/H
   const u=x+.615*noise(x,y)+.089*noise(3*x,4*y)
   const v=y+.49*noise(.84*x,.95*y+8.6)+.069*noise(3*x+3.1,4*y)
   const vein=4.38*u-2.83*v+1.83*noise(u*2.37,v*2.11)+.188*noise(x*13,y*19)
   const c=212+33*noise(u,v)+13*noise(x*14,y*19)+8*noise(x*53,y*54)+12*Math.sin(vein*3.61)+21*Math.sin(vein)-47*Math.pow(Math.abs(Math.cos(vein*1.98)),17)+rnd(-14,14)
   if(tiled){
    const joint=(i%N)%128<2||Math.floor(i/N)%128<2
    const white=joint?190:248+(c-212)*.29
    d.set([white,white,white-2,255],i*4)
    continue
   }
   d[i*4]=c;d[i*4+1]=c-.5;d[i*4+2]=c+3;d[i*4+3]=255
  }
  g.putImageData(surface,0,0)
  return
 }
 if(key==='pebble'){
  rect(0,0,N,N,'#8b8980')
  let dot=(x,y,a,b,angle,c)=>{
    for(let u of [-N,0,N])for(let v of [-N,0,N]){
      if(x+u< -11||x+u>N+11||y+v< -10||y+v>N+11)continue
      g.beginPath();g.ellipse(x+u,y+v,a,b,angle,0,TAU);g.fillStyle=c;g.fill()
    }
  }
  for(let j=0;j<48;j++)for(let i=0;i<42;i++){
    let x=(i+.5*(j%2)+rnd(-.17,.17))*N/42,y=(j+rnd(-.16,.16))*N/48
    let t=Math.hypot(x-256,y-256),a=rnd(4.56,6.25),b=rnd(2.63,4.94),d=rnd(0,3)
    let h=pick(['#a6a49c','#cfc8b4','#ebe8dc','#918f86','#817f7b','#e8dcc3','#b8b6ac','#6e6d67'])
    if(t%136<18||Math.min(i,42-i)<2)h='#e8e6d9'
    dot(x,y+1,a+.6,b+.64,d,'#68665e');dot(x,y,a,b,d,h);dot(x+.19,y-1.6,a*.54,b*.47,d,'#f9f5ee4f')
  }
  grain(22);return
 }
 if(key==='board'){
  rect(0,0,N,N,'#ebebeb')
  for(let i=0;i<750;i++){
   let x=rnd(-58,N+32),y=rnd(0,N)
   ln(x,y,x+rnd(24,129),y+rnd(-33,42),rnd(1,17),pick(['#56565609','#ffffff13','#f9eee80d','#21252407']))
  }
  grain(10);return
 }
 if(key==='windows'){
  rect(0,0,N,N,'#f8f8f8')
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   let x=i*128+19,y=j*128+15
   rect(x,y,89,76,pick(['#567075','#6c797c','#455860','#5d6767']))
   rect(x+39,y,4,76,'#ccc')
   rect(x-4,y+76,97,8,'#999')
  }
  return
 }
 if(key==='glass'||key==='lampglass'){
  let gr=g.createLinearGradient(0,0,0,N)
  // 无室内的远景窗以渐变表现天光，避免同一团树影和斜线在每扇窗上重复。
  ;['#7e93a0','#acc3d0','#b9cdd4','#869f9e','#658181','#667a80'].forEach((c,i)=>gr.addColorStop([0,.12,.42,.62,.8,1][i],c))
  rect(0,0,N,N,gr)
  for(let i=0;i<12;i++)rect(rnd(0,N),0,rnd(3,26),N,'rgba(255,255,255,.026)')
  rect(0,0,N,10,'#314555');rect(0,0,N,3,'#e6e6e4')
  for(let i of [0,84,168,252]){rect(i,0,5,N,'#243f4b');rect(i+1,0,1.75,N,'#e7eee9')}
  rect(0,56,N,5,'#253840');rect(0,55,N,2,'#e0e3dc')
  rect(0,N-5,N,5,'#243744');rect(0,N-2,N,2,'#bebfbe')
  grain(4);return
 }
 if(key==='agedBrick'){
  // 错缝灰砖，沿砖缝和凹陷长出青苔。周期性噪声让大段墙拼合时没有白边。
  rect(0,0,N,N,'#a3a095')
  for(let row=0;row<30;row++)for(let col=-1;col<10;col++){
   const x=N*(col+row%2*.5)/10,y=N*row/30
   const shade=rnd(104,159)+Math.sin(row*.56+col)*9
   rect(x+.65,y+.86,49.9,15.38,mono(shade))
   rect(x+.91,y+1.14,49,.91,mono(shade+29))
   rect(x+.83,y+15.27,49.5,.79,mono(shade-33))
   for(let i=0;i<10;i++)circ(x+rnd(1,49),y+rnd(1,16),rnd(.35,1.76),pick(['#f5edd737','#392e2745']))
  }
  grain(49,.034)
  const img=g.getImageData(0,0,N,N),data=img.data
  const grids=[5,11,22,47,103].map(n=>{
   const m=Array.from({length:n*n},()=>seed())
   return (x,y)=>{
    const u=x*n/N,v=y*n/N,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
    const sample=k=>m[k*n+i]*(1-a)+m[k*n+(i+1)%n]*a
    return sample(j)*(1-b)+sample((j+1)%n)*b
   }
  })
  for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){
    const value=grids[0](x,y)*.38+grids[1](x,y)*.24+grids[2](x,y)*.18+grids[3](x,y)*.12+grids[4](x,y)*.08
    const seam=Math.cos(y*30*TAU/N)*.043
    const m=Math.max(0,Math.min(.88,(value+seam+rnd(-.048,.048)-.51)*4.52))
    const tint=data[k]*.53+rnd(-15,16)
    data[k]=data[k]*(1-m)+(tint+3)*m
    data[k+1]=data[k+1]*(1-m)+(tint+22)*m
    data[k+2]=data[k+2]*(1-m)+(tint-13)*m
  }
  g.putImageData(img,0,0);return
 }
 if(key==='crag'){
  // 顺层理的深浅矿纹。近处有晶粒，远处只保留大片明暗。
  const grainMap=g.createImageData(N,N),d=grainMap.data
  const scales=[4,9,17,35,64,132,254].map(n=>{
   const values=Float32Array.from({length:n*n},()=>seed()-.5)
   return (x,y)=>{
    let u=(x/N+2)*n,v=(y/N+2)*n
    const i=Math.floor(u),j=Math.floor(v)
    u-=i;v-=j
    const lerp=k=>values[k%n*n+i%n]*(1-u)+values[k%n*n+(i+1)%n]*u
    return lerp(j)*(1-v)+lerp(j+1)*v
   }
  })
  for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){
   let u=x+scales[0](x,y)*57+scales[2](x,y)*27+scales[4](x,y)*16
   let v=y+scales[1](x,y)*28
   const a=scales[2](u,v),b=scales[3](u,v),c=scales[4](u,v)
   const f=216+scales[0](u,v)*103+scales[1](u,v)*77+a*65+b*48+c*55+scales[5](x,y)*48+scales[6](x,y)*45
   const vein=Math.min(1,Math.abs(a+.24*b+.12*c)/.04)
   const col=f-44*(1-vein)+rnd(-28,28)
   d[k]=col+3;d[k+1]=col;d[k+2]=col-3;d[k+3]=255
  }
  g.putImageData(grainMap,0,0)
  return
 }
 if(key==='greyBrick'){
  // 灰砖的浅色灰缝、错缝与局部泛白。
  rect(0,0,N,N,'#d3d0c7')
  for(let row=0;row<24;row++)for(let col=-1;col<8;col++){
   const x=col*64+row%2*32,y=row*N/24
   const shade=rnd(91,163)+Math.sin(row*.64+col)*12
   rect(x+.91,y+1,62.1,N/24-1.94,mono(shade))
   rect(x+1,y+1,62,1.4,mono(shade+27))
   for(let i=0;i<13;i++)circ(x+rnd(0,64),y+rnd(0,21),rnd(.36,2.35),'#eee7d947')
  }
  grain(44,.025)
  return
 }
 if(key==='concrete'){
  // 0204、0032。大块现浇地坪的缩缝、起砂和淡色磨耗，纹理边界沿切缝衔接。
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const x=i*N/2,z=j*N/2,v=rnd(219,235)
   rect(x,z,N/2,N/2,mono(v))
   for(let k=0;k<185;k++){
    const u=x+rnd(0,N/2),t=z+rnd(0,N/2),r=rnd(1,34)
    const shade=g.createRadialGradient(u,t,0,u,t,r)
    shade.addColorStop(0,k%3?'#635e540d':'#fff9ef42')
    shade.addColorStop(1,'#8d8b8200')
    circ(u,t,r,shade)
   }
   for(let k=0;k<250;k++){
    const u=x+rnd(0,N/2),t=z+rnd(0,N/2)
    ln(u,t,u+rnd(1,16),t+rnd(-.45,.45),rnd(.34,1.27),'#faf9eb40')
   }
   ln(x,z,x+N/2,z,1.51,'#918c84')
   ln(x,z,x,z+N/2,1.52,'#918c84')
  }
  grain(29,.012)
  return
 }
 if(key==='gridPaver'){
  // 食堂东院。深色孔洞留土，每块水泥砖四孔，2.56 米一组。
  const a=N/8
  rect(0,0,N,N,'#665f55')
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=i*a,y=j*a,v=rnd(135,167)
   rect(x+1,y+1,a-2,a-2,'rgb('+[v,v-5,v-12].join(',')+')')
   for(const u of [.25,.75])for(const t of [.25,.75]){
    const l=x+(u-.157)*a,k=y+(t-.157)*a
    rect(l,k+1,a*.314,a*.32,'#dfd8c6')
    rect(l,k,a*.314,a*.31,'#4e473c')
    rect(l+1,k+3,a*.29,a*.24,pick(['#78634e','#625542','#716552','#626344']))
   }
  }
  grain(39,.022)
  return
 }
 if(key==='labStone'){
  // 600 × 300 的浅色麻面砖错半块铺，深灰细带横贯前坪。
  const w=N/8,h=N/16
  rect(0,0,N,N,'#88857e')
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){
   const band=j===2,x=i*w+(j%2)*w*.5,y=j*h
   const v=band?rnd(104,125):rnd(158,219)
   const tone=d=>'rgb('+[v+d,v+d-(band?0:4),v+d-(band?-1:12)].join(',')+')'
   for(let u of x+w>N?[x,x-N]:[x]){
    rect(u+.9,y+1,w-1.75,h-1.75,tone(0))
    rect(u+.8,y+1,w-2,.98,tone(17))
    rect(u+1.2,y+h-1.8,w-2,.85,tone(-23))
   }
  }
  grain(46,.023)
  return
 }
 if(key==='ringTile'){
  // 两个对角是同心圆弧，另两个对角压小方格。砖本身按红白棋盘格交错。
  const a=N/4
  rect(0,0,N,N,'#797167')
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const red=(i+j)%2===0,base=red?[177,81,62]:[231,224,205],v=rnd(-9,9)
   const tint=d=>'rgb('+base.map(n=>Math.round(n+v+d)).join(',')+')'
   const x=i*a,y=j*a
   rect(x+1.5,y+1.5,a-3,a-3,tint(0))
   rect(x+1.7,y+1.7,a-3.6,1.88,tint(19));rect(x+1.7,y+a-3.6,a-3.6,1.67,tint(-22))
   g.save();g.translate(x+a/2,y+a/2);g.scale(a/128,a/128)
   const marks=()=>{
    g.beginPath()
    g.arc(0,0,14,0,TAU)
    for(let n=0;n<2;n++){
     for(let r of [28,44,60]){g.moveTo(-r,0);g.arc(0,0,r,Math.PI,Math.PI*1.5)}
     for(let k=0;k<=3;k++){
      const v=k?12+k*16:0,end=k?0:14
      g.moveTo(v,-end);g.lineTo(v,-62)
      g.moveTo(end,-v);g.lineTo(62,-v)
     }
     g.moveTo(14,0);g.lineTo(14,-62);g.moveTo(0,-14);g.lineTo(62,-14)
     g.rotate(Math.PI)
    }
    g.stroke()
   }
   g.lineWidth=3.8;g.lineCap='round';g.strokeStyle=tint(21);g.translate(1.02,1.33);marks()
   g.translate(-1.02,-1.33);g.lineWidth=2.91;g.strokeStyle=tint(red?-39:-53);marks()
   g.restore()
  }
  grain(40,.016)
  return
 }
 if(key==='yingTile'){
  // 横贴的浅米色墙裙，淡色砖缝和稀疏的云纹。
  rect(0,0,N,N,'#d4c9b7')
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*64
   rect(x+1,y+1,126.8,62.8,pick(['#fff8ed','#fbf5e9','#fffbf2','#fdf7ef']))
   rect(x+1,y+1,126,1,'#fff')
   for(let k=0;k<14;k++)circ(x+rnd(11,117),y+rnd(9,55),rnd(3,11),'#bb8e4e0b')
  }
  grain(3)
  return
 }
 if(['brick','cream','block','paving','floor','terrazzo','slate'].includes(key)){
  let [w,h,offset,dust,noise]=({brick:[64,22.26,.5,18,13],cream:[32,64,0,7,4],block:[128,64,.5,25,24],paving:[128,128,0,11,13],floor:[128,128,0,8,6],terrazzo:[128,128,0,8,19],slate:[32,74,0,13,15]})[key]
  rect(0,0,N,N,key==='brick'?'#ffe8d6':key==='slate'?'#7e7e7e':'#bcbab7')
  for(let j=0;j*h<N;j++)for(let i=-1;i*w<N;i++){
   let x=i*w+(j%2)*offset*w,y=j*h,v=rnd(248-dust,251)
   rect(x+1,y+1,w-1.5,h-1.5,mono(v))
   rect(x+1,y+1,w-1.5,1,mono(key==='brick'?v*.88:255))
   if(key==='slate'){
    rect(x+2,y,4,h,mono(180));rect(x+6,y,4,h,mono(218));rect(x+10,y,2,h,'white')
    rect(x,y+h-6,w,3,mono(143))
   }
  }
  if(key==='terrazzo'){
   for(let n=0;n<8300;n++){
    const x=rnd(0,N),y=rnd(0,N),s=.43+seed()**3*2.25
    g.fillStyle=pick(['#ffffff','#ffffff','#fdf5dd','#81776d80','#5a595570','#c2b9ab'])
    g.beginPath();g.moveTo(x-s,y-s*.25);g.lineTo(x+.6*s,y-s)
    g.lineTo(x+s,y+s*.29);g.lineTo(x-.3*s,y+s);g.closePath();g.fill()
   }
  }
  grain(noise);return
 }
 if(key==='strips'){
  for(let i=0;i<N;i+=32){
   rect(i,0,32,N,mono(rnd(213,243)))
   rect(i,0,2.2,N,'#fff');rect(i+2,0,2,N,'#e4dbce')
   rect(i+28,0,4,N,'#71614f');rect(i+26,0,2,N,'#bfab91')
   for(let j=0;j<22;j++)ln(i+rnd(6,27),rnd(0,390),i+rnd(5,29),rnd(140,511),rnd(.54,1.3),'#79542717')
  }
  grain(5);return
 }
 if(key==='wood'||key==='bark'){
  let bark=key==='bark'
  for(let k=0;k<460;k++){
   let x=rnd(-40,544),w=rnd(1,8),y=rnd(-120,455)
   for(let j=0;j<4;j++){
    let v=x+rnd(-7,7),h=rnd(35,135)
    ln(x,y,v,y+h,w,'rgba(86,71,54,'+rnd(.04,bark?.31:.11)+')');x=v;y+=h
   }
  }
  grain(bark?53:8);return
 }
 if(key==='grass'||key==='canopy'){
  let leafy=key==='canopy'
  for(let i=0;i<700;i++)circ(rnd(-20,530),rnd(-20,530),rnd(3,28),'rgba(103,108,55,.025)')
  for(let i=0;i<(leafy?20000:49000);i++){
   let x=rnd(0,512),y=rnd(0,512),v=rnd(leafy?130:172,277)
   if(leafy) {g.fillStyle=mono(v);g.beginPath();g.ellipse(x,y,rnd(2,6),rnd(1,4),rnd(0,6.28),0,TAU);g.fill()}
   else ln(x,y,x+rnd(-2,2),y-rnd(1,5),rnd(.3,1.6),mono(v))
  }
  grain(leafy?24:31);return
 }
 if(key==='tar'){
  rect(0,0,N,N,'#e1dfde')
  for(let j=0;j<1270;j++){
   let x=rnd(-16,528),y=rnd(-16,528)
   g.beginPath();g.fillStyle=pick(['#fcf8f21d','#3135310d','#564c360b'])
   g.ellipse(x,y,rnd(5,44),rnd(3,19),rnd(-.12,.12),0,TAU);g.fill()
  }
  for(let i=0;i<7;i++)ln(0,N*i/7,N,N*i/7,1.6,'#433c3b2f')
  for(let i=0;i<9;i++){
   let x=rnd(8,510),y=rnd(0,500)
   for(let j=0;j<12;j++){let a=x+rnd(-7,8),b=y+rnd(3,12);ln(x,y,a,b,.77,'#362a1833');x=a;y=b}
  }
  grain(28,.032);return
 }
 if(key==='worn'){
  rect(0,0,N,N,'#ecece9')
  for(let i=0;i<1050;i++){
    let x=rnd(0,N),y=rnd(0,N),r=rnd(.9,38),c=pick(['#5f614b0c','#f4eee82a','#7e71690d','#484c4910','#a4adac10'])
    for(let dx of [-N,0,N])for(let dy of [-N,0,N]){
     if(x+dx>=-r&&x+dx<=N+r&&y+dy>=-r&&y+dy<=N+r)circ(x+dx,y+dy,r,c)
    }
  }
  for(let j=0;j<29;j++){
    let x=rnd(-50,530),y=rnd(-50,530)
    for(let i=0;i<110;i++){
     circ(x+rnd(-41,41),y+rnd(-19,19),rnd(.3,4),pick(['#50443238','#4338292d','#6452532d','#fcf9ee40']))
     x+=rnd(-2,5);y+=rnd(-2,2)
    }
  }
  for(let i=0;i<33;i++){
    let x=rnd(0,520),y=rnd(0,520);ln(x,y,x+rnd(-32,28),y+rnd(-27,36),rnd(.2,1.37),'#4c504132')
  }
  grain(39,.017);return
 }
 if(key==='water'){
  for(let i=0;i<10000;i++){
   let x=rnd(-15,520),y=rnd(0,512)
   ln(x,y,x+rnd(1,28),y+rnd(-2,2),rnd(.5,2.6),mono(rnd(170,267)))
  }grain(8);return
 }
 if(key==='asphalt'||key==='sport'||key==='stone') {
  for(let i=0;i<955;i++)circ(rnd(-8,522),rnd(-8,522),rnd(1,9),'rgba(99,84,75,.04)')
  grain(key==='stone'?43:key==='asphalt'?46:18,key==='sport'?.002:.025)
 }else grain(8)
 },!shape||key==='hedge')
}
// 绘制耗时较长的纹理由同一套程序预先绘制。浏览器无法解码时按原算法回退。
let backgroundTask
export function beginTextures(){
 if(backgroundTask)return backgroundTask
 backgroundTask=Promise.all(Object.entries(tiles).map(async([key,url])=>{
   try{
    const img=new Image()
    img.src=url;await img.decode()
    if(!cache.has(key)&&img.width)cache.set(key,wrap(img,true))
   }catch{}
 })).then(()=>performance.mark('tiles-'+cache.size))
 return backgroundTask
}
export function makeMat(key,meshFaces=false,outdoor=null) {
 let metre={concrete:9.48,yingTile:2.4,galleryTile:2.5,labStone:4.8,gridPaver:2.56,ringTile:1.28,crag:1.095,strips:1.48,pebble:3.34,board:3,brick:2,greyBrick:2.36,agedBrick:3.54,cream:2.4,block:3.4,marbleTile:3.1,paving:3.1,floor:2.5,terrazzo:2.4,slate:4.2,bark:2.9,wood:3.4,grass:5.2,canopy:5.2,hedge:2.5,asphalt:6.1,sport:6.8,stone:3.2,water:18,worn:9.82,tar:7.89}[key]
 let flat=['towerGold','towerWall','towerStone','blade','backboard','veil','clearPane','flat','trim','petal','metal','stainless','unlit','light','tube','coolLight','paint','ground','line','flag','silk','brass'].includes(key)
 let opt={side:meshFaces||key==='leaves'||key==='petal'?T.DoubleSide:T.FrontSide}
 if(!flat)opt.map=tile(key==='galleryTile'?'floor':key)
 let mat
 if(key==='unlit')mat=new T.MeshBasicMaterial(opt)
 else if(key==='galleryTile'||key==='yingTile')mat=new T.MeshPhongMaterial({...opt,specular:0x787976,shininess:38})
 else if(key==='stainless'){
  // 银色圆管的上下两面分别映出天空和地面，亮带随视线转动。
  mat=new T.MeshPhongMaterial({...opt,specular:0xecf6ff,shininess:92})
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
    'float hSteel=reflected.y;',
    'vec3 satin=mix(vec3(.47,.50,.49),vec3(.94,1.04,1.16),smoothstep(-.04,.15,hSteel));',
    'float glint=1.-smoothstep(.02,.21,abs(hSteel-.23));',
    'outgoingLight=outgoingLight*satin+vec3(.52,.59,.64)*glint*(.12+dot(outgoingLight,vec3(.34)));',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
 }
 else if(['glass','lampglass','metal','water','brass','clearPane'].includes(key)){
  mat=new T.MeshPhongMaterial({...opt,specular:new T.Color(key==='brass'?0xecd48b:key==='water'?0x6a8795:0x77878e),shininess:key==='water'?36:45})
 }else if(key==='ringTile'||key==='labStone'||key==='gridPaver'){
  mat=new T.MeshPhongMaterial({...opt,bumpMap:opt.map,bumpScale:key==='ringTile'?.018:.009,specular:0x383834,shininess:22})
 }else mat=new T.MeshLambertMaterial(opt)
 mat.vertexColors=true
 if(key==='veil'){
   // 走廊窗面只在室外产生浅反射，室内望向操场仍能看到前景。
   mat.side=T.FrontSide;mat.transparent=true;mat.depthWrite=false;mat.opacity=.37
   mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
      'vec3 eyeDir=normalize(vViewPosition);',
      'float fr=1.0-abs(dot(normal,eyeDir));',
      'float reflectTone=0.5+0.5*smoothstep(0.02,0.41,-eyeDir.y+0.04*sin(13.0*eyeDir.x));',
      'outgoingLight=mix(outgoingLight,vec3(0.18,0.31,0.36)*reflectTone,0.32*fr+0.02);',
      'diffuseColor.a=opacity+0.27*fr;',
      '#include <opaque_fragment>'
     ].join('\n'))
   }
 }
 if(key==='blade'){
   // 每个叶片绕自身所属的电机轴旋转，扇轴、吊杆和天花板均保持不动。
   const spin=mat.userData.spin={value:0}
   mat.onBeforeCompile=shader=>{
    shader.uniforms.spin=spin
    shader.vertexShader='uniform float spin;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',[
      '#include <beginnormal_vertex>',
      'mat2 fanR=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));',
      'objectNormal.xz=fanR*objectNormal.xz;'
    ].join('\n'))
    .replace('#include <begin_vertex>',[
      '#include <begin_vertex>',
      'vec2 unitScale=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));',
      'vec2 offset=vec2(unitScale.x>0.3?0.412:0.167,0.);',
      'transformed.xz=(fanR*(transformed.xz*unitScale+offset)-offset)/unitScale;'
    ].join('\n'))
   }
 }
 if(key==='cyclone'){mat.transparent=true;mat.depthWrite=false;mat.alphaTest=.027}
 if(key==='towerGold'||key==='towerStone'){
  // 夜色中檐下与栏板上的灯带从远处仍能看清，塔身保留山间雾色。
  mat.fog=false
 }
 if(key==='clearPane'){
   mat.transparent=true;mat.opacity=.185;mat.depthWrite=false;mat.side=T.DoubleSide;mat.forceSinglePass=true
   // 正面能看清背景，斜看玻璃边缘时反光略强。夜间仍随环境光变暗。
   mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
     'float edge=1.0-clamp(abs(dot(normal, normalize(vViewPosition))),0.0,1.0);',
     'diffuseColor.a=opacity+0.27*edge*edge;',
     '#include <opaque_fragment>'
    ].join('\n'))
   }
 }
 if(key==='backboard'){mat.transparent=true;mat.opacity=.326;mat.depthWrite=false}
 if(key==='leaves'){mat.alphaTest=.52;mat.alphaToCoverage=true;mat.shadowSide=T.DoubleSide}
 if(key==='line'||key==='paint'){mat.polygonOffset=true;mat.polygonOffsetFactor=-.25;mat.polygonOffsetUnits=-1}
 if(metre) {
   opt.map.repeat.set(1/metre,1/metre)
   if(!meshFaces)mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\nvec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vMapUv*=(abs(normal.y)>0.7?sc.xz:(abs(normal.x)>0.7?sc.zy:sc.xy));\n#endif')
   }
 }
 // 斜视地面和薄砖缝按屏幕像素的两个梯度过滤，保留各向异性过滤，避免细线在相邻帧间明暗跳动。
 const filter=['concrete','marbleTile','cream','brick','floor','paving','asphalt','stone','terrazzo','labStone','gridPaver','ringTile','yingTile','galleryTile','worn','slate','block','agedBrick','greyBrick','strips','sport','tar'].includes(key)
 if(filter){
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','textureGrad( map, vMapUv, 2.35*dFdx(vMapUv), 2.35*dFdy(vMapUv) )'))
  }
 }
 mat.customProgramCacheKey=()=>filter?(meshFaces?'filtered-face':'filtered-instance'):key==='veil'||key==='clearPane'||key==='blade'||key==='stainless'?key:metre&&!meshFaces?'scaled':'plain'
 mat.userData.key=key==='marbleTile'?'paving':key;mat.userData.period=metre
 return mat
}
