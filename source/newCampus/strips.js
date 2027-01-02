// 沿原取样方向合并相接的平直段。仍然逐格计算地形、材质和路口，不跨高差、梯口或折线。
export function lawnStrip(draw){
 let strip=null
 function flush(){
  if(strip)draw(strip)
  strip=null
 }
 function add(points){
  const [a,b,c,d]=points
  // 同一行两边可以有纵坡，横向必须各自等高。保留裁剪后的多边形和斜坡折点。
  if(points.length!==4||a[0]!==b[0]||c[0]!==d[0]||a[2]!==d[2]||b[2]!==c[2]||
     a[1]!==d[1]||b[1]!==c[1]||d[0]<=a[0]||b[2]<=a[2]){
   flush()
   draw(points)
   return
  }
  if(strip&&strip[3][0]===a[0]&&strip[0][1]===a[1]&&strip[1][1]===b[1]&&
     strip[0][2]===a[2]&&strip[1][2]===b[2]&&d[0]-strip[0][0]<36){
   strip[2]=c
   strip[3]=d
  }else{
   flush()
   strip=points
  }
 }
 return {add,flush}
}

// 每次只处理同一道路相邻两个控制点之间的一边，采样参数线性变化。
export function curbRun(draw){
 let start=null,end
 function flush(){
  if(start)draw(start,end)
  start=null
 }
 function add(a,b){
  if(a[1]!==b[1]){
   flush()
   draw(a,b)
   return
  }
  if(start&&(end[0]!==a[0]||end[1]!==a[1]||end[2]!==a[2]||
    (b[0]-start[0])**2+(b[2]-start[2])**2>24**2))flush()
  start??=a
  end=b
 }
 return {add,flush}
}
