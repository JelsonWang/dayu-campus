import {W,at,box,beam,block,shadow} from './world.js'

export function pingPong(x,z){
 const pale='#ede8d7'
 // 两校区统一按室外器械批量绘制，俯瞰时保留桌面、球网和桌脚。
 const modern=W.data.id==='new'
 at(x,z,0,()=>{
  box(0,.831,0,1.525,.052,2.74,modern?'#466194':'#5084bc')
  box(0,.935,0,1.71,.154,.028,'#9c464a')

  for(const s of [-1,1]){
   box(s*.745,.859,0,.022,.009,2.74,pale)
   box(0,.859,s*1.356,1.52,.009,.022,pale)
   for(const t of [-1,1]){
    const leg=u=>[s*.594,.091+.695*(1-(1-u)**2),t*(1.047-1.33*u)]
    for(let k=0;k<6;k++)beam(leg(k/6),leg((k+1)/6),.037,'#833c38','metal',6)
    beam([s*.592,.79,t*1.2],[s*.592,.349,t*.233],.026,'#793130','metal',6)
   }
  }
  box(0,.859,0,.008,.009,2.74,pale)
  box(0,1.014,0,1.723,.014,.037,'#ffded5')
 })
 block(x,z,1.55,2.754,1.02)
 shadow(x,z,2.54,3.881,.83,.094)
}
