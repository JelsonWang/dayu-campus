import {oldBlocks} from '../decks.js'
import {flagCourt,sportsFlag,courtBanyan,trackSite,campuses} from '../data.js'
import {oldHalls,pavilion,brickHouse,labCourt} from '../dimensions.js'
import meters from './measurements.json'
const ids=['A','B','C','D']
const front=[
 ['arcade','五层。主干道看连拱，篮球场看北窗。中间九组窗位于两处楼梯间之间，梯下可走到球场。'],
 ['lizelow','两端四层，中部五层。三扇圆窗下的门厅向主路伸出约 4 米，进深按两侧实拍推算。沿穿堂往北可到樟树下。'],
 ['ying','六层，顶楼有浅色竖格栅。一楼是阅览室，东侧连梅国楼。'],
 ['mei','五层。两处楼梯都向楼后的车场开门，主楼与萤竹楼之间有连廊。']
]
const rows=[
 ['E','lab2','第二实验楼','lab','双梯间有竖排圆窗。两梯之间每层四扇门，两侧分间据航拍推测。'],
 ['F','library','图书馆','southcourt','正面朝向南门。面朝馆门时，水池在左侧，小红亭在右侧，背面隔着主干道是丽泽楼。'],
 ['H西','lab1w','第一实验楼西段','physics','三层。首层食堂已打通，铁栅外廊西端通向楼间小路。','H'],
 ['H东','lab1e','第一实验楼东段','physics','四层，首层东端是打印室，楼上大教室向西开门，课桌朝西，门旁是办公室。广场小旗台在雨棚东侧。','H'],
 ['G','general','综合楼','faculty','中央有蓝顶和斜撑，层高取主楼，屋顶构架另计。'],
 ['J','dining','食堂','riversky','四层，屋顶不计层。首层北窗后为后厨，二楼西廊的卷帘门通往小卖部。','J','canteen'],
 ['K','dormK','宿舍中排','northrow','与东侧短楼平齐，中部有斜遮阳板。位于沿河长楼和南侧宿舍之间。','K','dorm1'],
 ['L','dormL','宿舍南排','dorms','靠教学楼，外廊中央有浅色遮阳板。东端钢梯和院墙位置按实拍推演。','L','dorm2'],
 ['M','dormM','宿舍沿河排','northrow','高德和 Google 卫星图均能看到河侧长楼，与考点图的北排对应。北立面航拍可见五层，建成年代待核。','M',null],
 ['N','dormN','宿舍东段','riversky','位于中排以东，靠近食堂。与中排是否有室内联系还待确认。','N','dorm3']
]
export function buildings(){
 const data=oldBlocks.map(({id,name,x,z,width,d,H,n,lobby},i)=>({
  key:ids[i],name,x,z,width,depth:d,H,floors:n,code:ids[i],view:front[i][0],note:front[i][1],
  porch:lobby?{x,z:lobby.porch.front-lobby.porch.depth/2,width:lobby.porch.half*2,depth:lobby.porch.depth}:undefined,
  measured:id==='li'?meters.licrown:meters[id],fit:id,cap:id==='li'?meters.li:undefined
 }))
 for(let [key,id,name,view,note,code=key,m=id]of rows){
  data.push({key,name,...oldHalls[id],code,view,note,measured:meters[m],fit:m})
 }
 return data.sort((a,b)=>a.key[0].localeCompare(b.key[0]))
}
export const reference={labFlag:labCourt.flag,flagCourt,sportsFlag,courtBanyan,pavilion,brickHouse,trackSite,angle:campuses.old.angle}
