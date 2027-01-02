// 两段路线共用宿舍院横道。在中轴上保持同一横坐标，避免导航为绕开门廊而转去旁路。
import {schoolAxis as a, oldHalls, diningEastZ, diningWestZ as west} from './dimensions.js'
const north=(name,desc,z,pitch=.04)=>({name,desc,vx:a,vz:z,tx:a,tz:z-10,pitch})
const east=(name,desc,x,z,pitch=0)=>({name,desc,vx:x,vz:z,tx:x+10,tz:z,pitch})
const cross=-79.9
const last=oldHalls.dormM.z+1.9
export const campusWalks={
 axis:[
  north('南大门','从南门往里走，眼前的拱洞一直通向宿舍院。',96,.12),
  north('图书馆前院','水池在左边，小亭在右边。沿正中穿过图书馆。',60,.17),
  north('怀朴大道','穿过主路，丽泽楼的三扇圆窗就在正前方。',10,.17),
  north('丽泽楼 · B103','走进穿堂，靠穿堂的两跑向楼后上，折回圆窗办公室前，再转四级进入二楼。',-9,.025),
  north('古樟树下','沿两条白线之间的柏油路向前，两侧树下是卵石步道。',-26),
  north('宿舍院门','院门、南排和中排宿舍的穿堂，正好前后对齐。',-53,.04),
  north('宿舍院横道','右转可以去食堂西门。沿直线走，前面还有两排宿舍。',cross,.055),
  {...north('河边宿舍 · 回望南门','回头沿一重重拱门找南门。沿河这排的层数和年代仍待补充。',last,.008),tz:last+15}
 ],
 meal:[
  east('从宿舍去食堂','站在南排和中排宿舍之间，沿开敞的横路往东走，经过楼端的钢梯。',a,cross,.04),
  east('院内小路','沿着蓝顶小屋后面的路，去食堂西门。',-24,cross,.05),
  {...east('食堂西门','西门朝着宿舍，进门左转就是北侧售饭窗。',-6,west,.08),via:[[-21.9,-84.8],[-10,-85.15],[-6,-82.4]]},
  {...east('北侧售饭窗','贴着北窗是宽过道，右手是一排排蓝凳和银灰色长桌。',8.13,-86.62,-.045),via:[[7.414,west],[7.414,-77.35],[8.13,-78]]},
  {...north('打饭窗 · 好好吃饭呀','靠近肠粉的几扇玻璃上还写着当年的饭价。余中人，不管到哪都要好好吃饭呀。',-84.35,-.057),vx:28.625,tx:24.86,via:[[28.625,-86.62]]},
  east('东侧档口','穿过长桌中间的过道，向东看。从关东水煮和石磨肠粉之间的通道往外走。',28.625,diningEastZ,-.04),
  east('卷帘门','通道两侧的玻璃后面是操作台，尽头的卷帘门通往东边院子。',42.15,diningEastZ,.045),
  {...east('东边的院子','回头看，东门正对着食堂里的横向过道。',52,diningEastZ,.13),tx:42}
 ]
}
for(const [name,list] of Object.entries(campusWalks))list.forEach((p,i)=>p.id='walk-'+name+'-'+(i+1))
export function trailPath(from,p){return [[from[0],from[1]],...(p.via||[]),[p.vx,p.vz]]}
