import {sections,groups,roomIndex,floorCN} from './catalog.js'
export function facade(code){
 const styles={A:[5,5,5,5,5],B:[4,5,5,5,4],C:[6,6,6,6,6,6,6,6],D:[5,5,5,5],E:[4,4,4,4,4],F:[3,4,4,4,3],G:[5,5,5,5,5],H:[3,3,3,4,4],M:[5,5,5,5,5,5]}
 const hs=styles[code]||[4,4,4,4,4,4],w=192/hs.length
 let p='<path d="M2 90H218" stroke-width="1.8"/>'
 hs.forEach((n,i)=>{
  let x=14+w*i,y=90-n*12.5
  p+='<path d="M'+x+' 90V'+y+'h'+w+'v'+(90-y)+'" fill="#f4f3e8"/><path d="M'+(x-1.5)+' '+(y-3)+'H'+(x+w+1.5)+'" stroke-width="3"/>'
  for(let f=0;f<n;f++){
    let z=89-12.5*f
    p+='<path d="M'+x+' '+z+'h'+w+'"/>'
    if(((code==='A'&&f===1)||(code==='B'&&f===0&&i===2))||code==='F'&&f===0){
     for(let k=0;k<3;k++)p+='<path d="M'+(x+1.8+k*w/3)+' '+z+'v-5q'+(w/6-1.8)+' -8 '+(w/3-3.6)+' 0v5"/>'
    }else if(code==='B'&&i===2&&f===4){
     for(let k=0;k<3;k++)p+='<circle cx="'+(x+(k+.5)*w/3)+'" cy="'+(z-5)+'" r="3.38"/>'
    }else for(let k=0;k<3;k++)p+='<rect x="'+(x+2+k*w/3)+'" y="'+(z-8.9)+'" width="'+(w/3-3.68)+'" height="5.65" fill="currentColor" opacity=".44" stroke="none"/>'
  }
 })
 if(code==='B')p+='<path d="M86 90 V20 h8v70 M126 90V20h8v70" fill="#ecdfc7"/>'
 if(code==='F')p+='<path d="M64 40Q110 -3 156 40 M72 40Q110 12 148 40 M110 19V41" stroke-width="2.35"/>'
 if(code==='C')for(let i=0;i<16;i++)p+='<path d="M'+(35+i*7)+' 11v9"/>'
 return '<svg viewBox="0 0 220 96" class="facade" aria-hidden="true" stroke="currentColor" stroke-width="1.1" fill="none">'+p+'</svg>'
}
export function diagram(b,interactive=false){
 const tag=interactive?'button':'div'
 return '<div class="gridRows">'+b.levels.map(l=>'<div class="floor"><div class="level">'+l.f+'<small>F</small></div>'+
 l.cells.map(c=>{
  let style='style="flex:'+c.weight+' 0 0"'
  if(c.gap)return '<div class="gap" '+style+' aria-label="退台"></div>'
  if(c.stair)return '<div class="stair" '+style+'><svg viewBox="0 0 25 21" aria-hidden="true"><path d="M1 19h5v-4h5v-4h5V7h5V3h3"/></svg><span>'+c.label+'</span></div>'
  return '<'+tag+' class="unit'+(c.loose?' loose':'')+(c.aux?' aux':'')+(c.label?' common':'')+'" '+style+' data-id="'+c.id+'" aria-label="'+b.name+' '+floorCN(l.f)+' '+c.id+(c.label?' '+c.label:'')+'"><strong>'+c.id+'</strong>'+(c.label?'<small>'+c.label+'</small>':'')+'<span class="fill"></span></'+tag+'>'
 }).join('')+'</div>').join('')+'</div>'
}
export const keyline=b=>b.known?'实线按考点图分间　·　虚线请补分隔　·　楼梯仅示意':'虚线表示大致位置，格数和实际房间数可以不同'
export function compass(b){
 if(['P','XZ'].includes(b.code))return '<div class="direction other">按下方地标填写</div>'
 let [w,e]=({A:['篮球场一侧','丽泽楼'],B:['光华楼','萤竹楼'],C:['丽泽楼','梅国楼'],D:['萤竹楼','金球雕塑'],E:['校园西边','图书馆'],F:['第二实验楼','综合楼'],G:['图书馆','第一实验楼'],H:['综合楼','东大门']})[b.code]||['西端','东端']
 if(b.code==='A')w='主路尽头'
 return '<div class="direction"><span>← '+w+'</span><b>'+(['A','B','C','D'].includes(b.code)?'站在主干道，面向楼':b.group===1?'左西右东 · 主干道在图上方':'左西右东')+'</b><span>'+e+' →</span></div>'
}
export function head(b){
 return '<div class="titleRow"><div class="code">'+b.code+'</div><div class="titleBlock"><h2>'+b.name+'</h2><p>'+b.where+'</p></div>'+facade(b.code)+'</div>'
}
export function strip(b){
 let [name,ids]=groups[b.group]
 return '<nav class="strip" aria-label="'+name+'">'+ids.map(k=>{let {name}=sections.find(q=>q.code===k);return '<a href="#'+k+'" class="'+(b.code===k?'here':'')+'"><b>'+k+'</b>'+name.replace('楼 · ','').replace('宿舍 · ','').replace('生活区 · ','')+'</a>'}).join('')+'</nav>'
}
export const groupTip='编号只用来找位置。请写当年的班级或用途，加上学年或届别。'
export function summary(cards,qr,labels){
 const [title,sub]=labels
 return '<section class="summary"><div class="sumHead"><div><div class="cap">江西大余中学　 /　校友共绘</div><h1>'+title+'</h1><p>'+sub+'</p></div><div class="qr">'+qr+'<span>扫码点格填写</span></div></div>'+
 cards.map(b=>'<article class="compact tone'+b.group+'">'+head(b)+diagram(b)+'</article>').join('')+
 '<footer><b>回复示例　'+cards[0].code+'303 ｜ '+(cards[0].site==='new'?'2025':'2021')+' 秋 ｜ '+(cards[0].teaching?'高二（　）班':'这里曾经是……')+'</b><p>只写记得的几间就好。记得隔墙有变化、房间少画了，也请告诉我。</p><small>图中编号只用于定位。虚线为分区，楼梯位置为示意。　制图依据见扫码页。</small></footer></section>'
}
export function plate(b,qr){
 return '<section class="plate tone'+b.group+'"><div class="pageTop"><strong>大余中学　/　'+(b.site==='old'?'建桂街老校区':'庾岭大道新校区')+'</strong><span>校友共绘　·　房间编号图　 '+b.code+'</span></div>'+
 head(b)+strip(b)+compass(b)+diagram(b)+'<div class="notes"><strong>'+b.note+'</strong><span>'+keyline(b)+'</span></div>'+
 '<div class="plateBottom"><div><b>写下当年记得的几间</b><p>定位编号　/　哪一年或哪一届　/　班级或用途</p><small>编号只标位置。若一格有两间，可在编号后加 a、b。找不到位置也可补写。</small></div><div class="writeBlank">学年或届别　　　　　　　　　</div><div class="qr">'+qr+'<span>扫码填写这栋</span></div></div></section>'
}
