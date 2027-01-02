export function pi(name){
 const shapes={
  bike:'<circle cx="5" cy="17.5" r="3.3"/><circle cx="19" cy="17.5" r="3.3"/><path d="M2 13Q8 9 10 16H14L17 12 15 5H19M4 9H9M13 5h2"/>',
  heart:'<path d="M12 21 4.1 13.3C-1.4 8.1 5.5 0 12 6.3 18.5 0 25.4 8.1 19.9 13.3Z"/>',
  flag:'<path d="M4 22V4c7-4 9 3 16-1v11c-7 4-9-3-16 1"/>',
  pen:'<path d="m16 4 4 4M3 21l1.3-5.5L17 2.8a2 2 0 0 1 3 0l1.2 1.3a2 2 0 0 1 0 2.9L8.4 19.8Z"/>',
  letter:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  book:'<path d="M12 5q-5-3-10-1v15q5-2 10 1 5-3 10-1V4q-5-2-10 1Zm0 0v15"/>',
  stack:'<rect x="5" y="7" width="17" height="14" rx="2"/><path d="M2 16V5q0-2 2-2h12M5 17l6-5 4 4 2-1 5 4"/><circle cx="17.5" cy="11.5" r="1"/>',
  pin:'<path d="m3 10 18-7-7.4 18-2.2-8.4z"/>',
  check:'<path d="m4 12 5.5 5.5L20 6"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12"/>',
  gear:'<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8"/><path d="M12 2v2m0 16v2m10-10h-2M4 12H2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  phone:'<rect x="6.2" y="1.8" width="11.6" height="20.4" rx="3"/><path d="M10 5h4m-3 14h2"/>',
  tablet:'<rect x="1.7" y="4.6" width="20.6" height="14.8" rx="2.7"/><path d="M19 11v2"/>',
  loc:'<path d="M20 10c0 5-6 11-8 12-2-1-8-7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  map:'<path d="M2 5.5 8.5 3l7 2.5L22 3v15.5L15.5 21l-7-2.5L2 21zM8.5 3v15.5m7-13V21"/>',
  camera:'<path d="M4 6.5h3.2l1.8-3h6l1.8 3H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/><path d="M18.8 9.7h.05"/>',
  back:'<path d="m14 5-7 7 7 7"/>',arrow:'<path d="m10 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="M6 6 18 18M6 18 18 6"/>', sun:'<circle cx="12" cy="12" r="4.25"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4"/>',
  walk:'<circle cx="14" cy="3.5" r="1.9"/><path d="M5 13V9l6-2 4 4 4 .5M11.5 7 10 14l5 2.5L17 22M10 14l-2 4-4 3"/>',
  air:'<path d="m1.8 7.5 10.2-5 10.2 5L12 12.7zM2 12l10 5 10-5M2 16.5l10 5 10-5"/>',
  view:'<path d="M2 12c5.5-9 14.5-9 20 0-5.5 9-14.5 9-20 0Z"/><circle cx="12" cy="12" r="3.2"/>',
  north:'<circle cx="12" cy="12" r="9.6"/><path d="m16.7 7.3-2.6 6.8-6.8 2.6 2.6-6.8z"/>',
  user:'<circle cx="12" cy="7.2" r="4.1"/><path d="M4 21v-1.2C4 16 7 14 12 14s8 2 8 5.8V21"/>',
  full:'<path d="M3 9V3h6M3 15v6h6m6 0h6v-6m0-6V3h-6"/>',
  shrink:'<path d="M9 3v6H3m0 6h6v6m6 0v-6h6m0-6h-6V3"/>',
  hide:'<path d="m3 3 18 18M6 6.5Q3 9 2 12q6 9 14 5.8M10 5.8Q17 4 22 12q-.8 2.1-3.3 4M10 10a3 3 0 0 0 4 4"/>',
  tag:'<path d="M4 21V3m0 1q4-3 8 0t8 0v11q-4 3-8 0t-8 0"/>',
  zoomin:'<path d="M4 12h16M12 4v16"/>',zoomout:'<path d="M4 12h16"/>',
  home:'<path d="m2 11 10-9 10 9m-18-1v11h6v-7h4v7h6V10"/>',
  exit:'<path d="M12 4H4v16h8M10 12h12m-4-4 4 4-4 4"/>'
 }
 return '<svg class="pi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.88" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[name]||shapes.phone)+'</svg>'
}
// 一套为两所校园绘制的图标。每枚沿用同一张 60 格的底稿。
// 同一枚校牌也会出现在设置页。各自的渐变和裁切路径需要独立的 ID。
export function markArt(id,variant='app'){
 const key='pk-'+id+'-'+variant+'-'
 const edge='M48 1C77 1 82 2 89 10Q95 17 95 34V62Q95 80 88 87Q81 95 62 95H34Q15 95 8 87Q1 80 1 62V34Q1 16 8 9Q15 1 34 1Z'
 const cut=key+'cut'
 let defs='<clipPath id="'+cut+'"><path d="'+edge+'"/></clipPath>'
 const paint=(name,colors,attr='x1="0.24" y1="0" x2="0.72" y2="1"',radial=false)=>{
  const tag=radial?'radialGradient':'linearGradient'
  defs+='<'+tag+' id="'+key+name+'" '+attr+'>'+colors.map((c,i)=>
   '<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'
  return 'url(#'+key+name+')'
 }
 const linear=(name,...colors)=>paint(name,colors)
 const disk=(name,...colors)=>paint(name,colors,'cx=".38" cy=".28" r=".76"',true)
 const path=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const line=(d,s,w)=>path(d,'none',s,w)
 const dot=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
 const box=(x,y,w,h,r,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>'
 const layer=(art,t='',a=1)=>'<g transform="'+t+'" opacity="'+a+'">'+art+'</g>'
 const rotate=(n,unit,x=48,y=48)=>Array.from({length:n},(_,i)=>layer(unit(i),'rotate('+360*i/n+' '+x+' '+y+')')).join('')
 const tile=(color,drawing)=>{
  const gloss=linear('rim','ffffff','ffffff09','001d3422')
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="markArt" aria-hidden="true"><defs>'+defs+'</defs>'+
   '<g stroke-linecap="round" stroke-linejoin="round" clip-path="url(#'+cut+')">'+box(0,0,96,96,0,color)+drawing+
   layer(path(edge,'none',gloss,3),'',.65)+'</g></svg>'
 }
 const snow='#fff'
 const paper=linear('ivory','ffffff','fff9ed')
 const art={
  places(){
   const pin='M48 67C43 63 28 46 28 35a20 20 0 1 1 40 0c0 11-15 28-20 32Z'
   return tile(linear('field','6bce9d','a2e392','63cb8c'),
    path('M57 0H99V96H0V68L46 43Z','#e1ebce')+
    path('M102 44Q89 41 77 61T49 84T31 101H106Z',linear('river','64c9ff','3184ee'))+
    line('M-4 28 45 63 74 89M27-3 88 39M77 11 50 49 10 100','#fffefa',6)+
    line('M-5 78 102 12','#fff',17)+line('M-5 78 102 12','#ffd06a',10)+
    layer(dot(49,70,9,'#116567'),'translate(0 37) scale(1 .46)',.3)+
    path(pin,linear('vermilion','ff8270','ff4c43','e92a40'),snow,4)+dot(48,35,8.2,snow))
  },
  floors(){
   const tower=linear('red','ff8260','da4032','af2e30')
   const windows=box(0,0,6,6,1,'#247374')+box(9,0,6,6,1,'#247374')+box(18,0,6,6,1,'#247374')
   const storey=box(39,0,51,12,0,'#ffedcd')+layer(windows,'translate(44 3)')+box(71,3,13,6,1,'#458889')+box(35,-2,57,4,1,'#fff')
   return tile(linear('sky','4bb3f5','a4dcff','ffeac2'),
    dot(69,24,10,'#fff6ba')+path('M-3 69Q9 51 30 53H96V99H-3Z','#47ad85')+
    layer(storey,'translate(0 43)')+layer(storey,'translate(0 57)')+layer(storey,'translate(0 71)')+
    box(19,36,20,47,1,tower)+box(19,29,4,12,0,'#ab3331')+box(34,29,5,12,0,'#ab3331')+
    path('M29 9 27 22H31Z','#fff3b3')+dot(29,22,5,'#fffad6')+box(18,23,22,10,2,'#ea4d37')+
    path('M29 23H40V33H29ZM29 36H39V83H29Z','#771e302e')+
    dot(89,74,11,'#258d6a')+dot(11,71,13,'#2a9b69')+dot(20,78,9,'#55c278')+
    path('M0 82H96V98H0Z','#138069')+box(44,73,35,11,1,'#135256')+box(41,70,41,4,1,'#ed4d36')+box(60,74,3,10,0,'#ffebc7'))
  },
  shot(){
   const silver=linear('case','f9fcff','d7e0ea','c2ccd6')
   return tile(silver,
    box(11,24,74,54,12,'#52647b30')+box(19,18,16,9,3,'#384556')+
    box(10,23,76,52,11,linear('body','47576a','232e3e','162431'))+
    box(69,29,10,5,2,'#f7ebc8')+dot(19,32,3,'#fd7955')+
    dot(48,49,29,'#101a2d')+dot(48,49,27,linear('lensRing','ffffff','8796a5','f5faff'))+
    dot(48,49,23,'#354855')+dot(48,49,20,'#06142c')+
    dot(48,49,17,linear('lens','6498ca','254170','0c919f'))+
    dot(48,49,11,'#061532')+dot(42,41,5,'#bff6ff9e')+dot(55,54,2.8,'#e9fffe73'))
  },
  gallery(){
   const colors=[['ff8a76','fa4c36'],['ffd063','ff991c'],['96df9f','34b75b'],['5cded0','00aaac'],['65b4ff','4574fb'],['b3a2ff','8559e3'],['fa7cbd','fa3794']]
   return tile(paper,rotate(7,i=>layer(path('M48 49C37 42 32 26 39 16C45 7 58 11 60 22C61 32 56 43 48 49Z',linear('leaf'+i,...colors[i])),'',.87))+dot(48,48,6,snow))
  },
  friendsBtn(){
   const body='M20 73C16 73 15 70 16 66C19 54 29 49 39 49S60 54 62 66Q64 73 57 73Z'
   return tile(linear('coral','ffcb6b','ff964c','f27142'),
    layer(dot(37,31,13,'#ffddab')+path(body,'#ffe3b7'),'translate(31 8) scale(.83)')+
    dot(37,33,13.8,paper)+path(body,paper))
  },
  meet(){
   const message='M85 59C85 74 70 81 54 78L43 84L44 74C24 59 36 36 60 36Q85 36 85 59Z'
   return tile(linear('chat','84b5ff','567af5','4c56d8'),
    path(message,linear('mint','89f2eb','20d9c4'))+
    path('M11 41C11 24 24 15 42 15C59 15 73 26 73 41C73 59 56 70 36 66L20 74L22 60Q11 53 11 41Z',linear('speech','ffffff','e9f8ff'))+
    dot(33,41,4.3,'#506bea')+dot(51,41,4.3,'#506bea'))
  },
  campusBoard(){
   return tile(linear('post','ff9579','fb5049','e22e46'),
    box(13,26,70,49,7,'#8b14252b')+box(13,24,70,49,7,'#ffe2bd')+
    path('M14 70 40 46Q48 39 56 46L82 70Q81 73 76 73H20Q15 73 14 70Z',paper)+
    path('M14 29 43 55Q48 59 53 55L82 29Q82 24 76 24H20Q14 24 14 29Z','#e6916a')+
    path('M14 28 42 51Q48 56 54 51L82 28Q81 24 76 24H20Q15 24 14 28Z',snow)+
    dot(48,51,11,linear('wax','ffb257','e54231'))+
    rotate(5,()=>path('M48 51Q42 43 48 43Q54 43 48 51Z','#fff3bc'),48,51))
  },
  idBtn(){
   return tile(linear('jade','60d7b4','14b299','07867d'),
    box(17,22,62,61,8,'#08796942')+box(18,19,60,61,8,paper)+
    box(35,26,26,5,2,'#1c7a79')+box(41,-3,14,31,2,linear('lanyard','ff884d','ffb653','ffd97a'))+
    dot(48,45,9.2,'#22b293')+path('M32 67Q34 56 48 56T64 67Z','#16a98e'))
  },
  openViews(){
   return tile(linear('twilight','594fbc','9281ec','ffb37a'),
    dot(66,37,10,'#ffd299')+
    path('M0 45 13 42 59 62 87 49 99 55V99H0Z','#725ab9')+
    path('M0 68Q30 69 49 59T96 51V99H0Z','#463c94')+
    line('M18 34V23Q18 18 23 18H34M62 18H73Q78 18 78 23V34M78 62V73Q78 78 73 78H62M34 78H23Q18 78 18 73V62','#fff',4)+
    path('M38 34Q38 30 42 32L64 46Q67 48 64 51L42 64Q38 66 38 62Z','#fff'))
  },
  tour(){
   return tile(linear('ocean','55e2e2','199dd2','2175c9'),
    dot(48,51,36,'#1546833a')+dot(48,48,36,linear('dial','ffffff','d5f2ff'))+
    rotate(16,i=>line(i%4?'M48 17V20':'M48 16V23',i%4?'#7bb4ca':'#377797',i%4?1.7:3.4))+
    layer(path('M48 16 58 48H38Z','#ff5647')+path('M48 80 38 48H58Z','#14578c')+
     path('M48 16V80L58 48Z','#25386229'),'rotate(36 48 48)')+dot(48,48,4.2,snow))
  },
  festival(){
   return tile(linear('lantern','fff2c4','ffda8e','ffb355'),
    box(46,-2,4,26,2,'#bd4c25')+box(33,17,30,7,3,'#a14421')+
    box(35,63,26,7,2,'#ad4820')+box(41,69,14,17,3,'#f44127')+
    line('M48 73V86','#ff9840',2)+
    box(13,22,70,43,20,linear('silk','ff6244','eb2b2b','bb193b'))+
    line('M37 24C24 28 24 57 37 63M59 24C72 28 72 57 59 63','#ffa057',2.5)+
    rotate(5,()=>path('M48 43Q40 32 48 31Q56 32 48 43Z','#ffdc88'),48,43)+dot(48,43,2.6,snow))
  },
  help(){
   const steel=linear('steel','fff','eff2f5','bcc9d4')
   const gear=rotate(10,()=>box(42,12,12,16,3,steel))+dot(48,48,29,steel)
   return tile(linear('graphite','9eafc4','657487','3f5066'),
    layer(gear,'translate(0 2.5)',.35)+gear+
    dot(48,48,20,linear('socket','384d64','8ca1b6'))+dot(48,48,15,steel)+dot(48,48,10,'#485e73'))
  }
 }
 return art[id]()
}

// 同一天气图随校园时钟改变，只在内屏显示一份。
export function weatherArt(glyph){
 const moon=glyph==='moon',sunset=glyph==='sunset',snow=glyph==='snow',rain=glyph==='rain'
 const celestial=moon
  ?'<path fill="url(#pkOrb)" d="M57 8a25 25 0 1 0 22 34C59 47 43 27 57 8Z"/><path fill="#e5a239" d="m72 2 2.7 8 8 3-8 3-2.7 8-3-8-8-3 8-3zM26 9l1.8 4 4.2 2-4.2 2-1.8 4-2-4-4-2 4-2z"/>'
  :sunset?'<path d="M34 40a23 23 0 1 1 46 0Z" fill="url(#pkOrb)"/>':'<circle cx="57" cy="30" r="23" fill="url(#pkOrb)"/>'
 const cloudy=snow||rain||glyph==='overcast'
 const cloud='<path fill="url(#pkVapor)" stroke="#fff" stroke-width=".75" d="M21 58a12 12 0 1 1 2-24c5-21 34-18 35 1a11.6 11.6 0 0 1 2 23Z"/>'
 const drops=rain?'<path d="M30 57l-4 8m18-8-4 8m18-8-4 8" fill="none" stroke="#458fda" stroke-linecap="round" stroke-width="4"/>':snow?'<g fill="#549aca"><circle cx="27" cy="61" r="3"/><circle cx="41" cy="65" r="3"/><circle cx="55" cy="61" r="3"/></g>':''
 return '<svg viewBox="0 0 92 72" aria-hidden="true"><defs><linearGradient id="pkOrb" x2=".38" y2="1"><stop stop-color="'+(moon?'#7092d7':'#ffdf66')+'"/><stop offset="1" stop-color="'+(moon?'#34438d':sunset?'#f6623b':'#ff9632')+'"/></linearGradient><linearGradient id="pkVapor" x2=".12" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="'+(cloudy?'#8fabc6':'#c4dcef')+'"/></linearGradient></defs>'+
 (cloudy?'<g transform="translate(15 -15) scale(.97)" opacity=".8">'+cloud+'</g>':celestial)+
 (glyph==='sun'?'<g transform="translate(-2 13) scale(.88)">'+cloud+'</g>':moon?'':sunset?'<path d="M23 44h64M34 51h42M45 58h20" stroke="#fb9b43" stroke-width="3" stroke-linecap="round"/>':'<g transform="translate(0 -5)">'+cloud+'</g>')+drops+'</svg>'
}
