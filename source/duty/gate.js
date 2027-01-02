// 由新校门的双塔、白拱和放学路上的山形勾出页眉。独立页与漫游共用这幅小插画。
export function gateArt(){
 const both=[-1,1]
 const arch=(x,y,w)=>'<path d="M'+x+' '+y+'v-16a'+w+' '+w+' 0 0 1 '+(2*w)+' 0v16" fill="#295856" stroke="#ffe5bb" stroke-width="3.6"/>'
 const tree=(x,y,size,tone)=>'<g transform="translate('+x+' '+y+') scale('+size+')"><path d="M-2 0 0-33 2 0" fill="#385753"/><path d="M-23-26Q-35-39-20-50Q-20-68-2-66Q15-75 19-53Q40-39 25-27T0-18Q-15-14-23-26" fill="'+tone+'"/><path d="M0-15v-29m0 15 13-11m-13 5-10-9" stroke="#f8e3b5" opacity=".45" stroke-width="1.5" fill="none"/></g>'
 return '<svg class="drawing" aria-hidden="true" viewBox="0 0 790 232" fill="none" xmlns="http://www.w3.org/2000/svg">'+
  '<defs><linearGradient id="mist"><stop stop-color="#f7f3e9" stop-opacity="0"/><stop offset=".37" stop-color="white"/></linearGradient><mask id="fade"><path fill="url(#mist)" d="M0 0h790v232H0z"/></mask></defs>'+
  '<g mask="url(#fade)"><circle class="sun" fill="#ffe8a8" cx="590" cy="89" r="57"/>'+
  '<path d="M98 113Q162 74 219 95T289 93Q331 72 412 87T562 97L647 69 716 86 789 49V235H0V163Z" fill="#a3c8b8"/>'+
  '<path d="m14 174 177-56 78 6 97-30 128 16 113-19 57 8 88-30 40 6v160H0Z" fill="#77a698"/>'+
  '<path d="M-3 179Q83 146 147 148C249 133 285 80 348 119S480 160 542 103Q600 80 667 119T800 103V239H-3Z" fill="#477971"/>'+
  '<path d="M286 56h103M628 44h97m-29-8h19M345 47h14" stroke="#fff9ed" stroke-linecap="round" stroke-width="4"/>'+
  '<path d="m419 53q7-2 10 5 2-9 9-9m-47-11q6 0 8 5 3-8 10-8" stroke="#44736f" stroke-width="2"/>'+
  '<g transform="translate(472 193)"><path fill="#377467" d="M-492-9H345v51h-837z"/>'+
  '<path fill="#f8edde" d="m-121 0-73 39h390L121 0z"/>'+
  both.map(s=>'<g transform="scale('+s+' 1)">'+
   '<path d="M98-51h171V0H98Z" fill="#b66647"/><path d="M96-56h177v7H96Z" fill="#f9edd8"/>'+
   [136,179,222].map(x=>arch(x,-1,15)).join('')+
   '<path fill="#f6e2c8" d="M64-102h58V0H64z"/><path fill="#b86642" d="M70-97h46V0H70z"/>'+
   '<path d="M116-98 132-92V0h-16Z" fill="#985033"/>'+
   '<path d="M59-103h70l9 4h-78zM55-109h73v6H55zM64-59h59v5H64Z" fill="#fff5e2"/>'+
   '<rect x="79" y="-90" width="28" height="26" fill="#435e5b" stroke="#ffefd7" stroke-width="3"/>'+
   '<path d="M93-90v26M79-80h28" stroke="#ffe9b9" stroke-width="1.5"/>'+
   arch(78,-.5,15)+'</g>').join('')+
  '<path d="M-66-43H66v5H-66zM-68-76H68v5H-68z" fill="#fff8e7"/><path d="M-65-72H65v27H-65Z" fill="#aa513b"/>'+
  '<text text-anchor="middle" y="-54" fill="#fff1ba" font-size="11" font-weight="bold" letter-spacing="3">江西省大余中学</text>'+
  '<circle cx="93" cy="-77" r="10" fill="#fff4d4"/><g stroke="#615544" stroke-width="1.7" stroke-linecap="round"><path class="minuteHand" d="M93-77v-7"/><path class="hourHand" d="M93-77v-4.5"/></g>'+
  '<path d="M-140 0h280v4h-280z" fill="#e5d6bc"/><path d="M-158 6h316v5h-316zM-170 13h340v5h-340zM-181 20h362v6h-362z" fill="#fbf3e4"/>'+
  '</g>'+tree(266,203,1.14,'#5c8764')+tree(225,211,1.44,'#356c59')+tree(686,203,1.4,'#406d57')+tree(745,206,1.78,'#2f6456')+
  '<path d="M-16 210Q208 170 334 232H-16ZM624 232Q662 186 794 186V237Z" fill="#24594d"/>'+
  '<path d="M3 225Q104 192 182 222T304 229M692 214Q723 190 799 195" stroke="#7b9b64" stroke-width="3"/>'+
  '<g class="walkers"></g><g transform="translate(337 211) scale(.9)"><ellipse cy="13" rx="15" ry="3" fill="#31504a" opacity=".23"/><path d="M4 10q14 7 15-3t-5-4" stroke-linecap="round" stroke="#cd7135" stroke-width="4.7"/><ellipse cy="5" rx="8" ry="10" fill="#dc8439"/><path d="M-5 6q5-11 10 0l-1 8h-8" fill="#fff3dc"/><path d="M-9-5l1-11 6 5 6-.3 5-5v12Q7 4 0 3T-9-5" fill="#eea352" stroke="#c1733f" stroke-width="1"/><path d="M-5-5l2 1m6 0 2-1M0-2v.8" stroke="#452d1f" stroke-width="1.5" stroke-linecap="round"/></g></g></svg>'
}

// 小人只表现热闹程度。样式与位置由图案固定给出，不使用玩家的角色或轨迹。
export function gateTime(root,now,count){
 const minute=Math.floor(now/60+480)%1440
 const hour=minute/60
 const banner=root.querySelector('.banner')
 banner.dataset.light=hour<6||hour>=19?'evening':hour<8||hour>=16?'golden':'day'
 const turn=(name,deg)=>root.querySelector(name).setAttribute('transform','rotate('+deg+' 93 -77)')
 turn('.minuteHand',minute%60*6)
 turn('.hourHand',hour*30)
 const group=root.querySelector('.walkers')
 const n=Math.min(count,10)
 if(group.getAttribute('data-n')===String(n))return
 group.setAttribute('data-n',String(n))
 group.innerHTML=Array.from({length:n},(_,i)=>{
  const [x,y]=[[434,218],[511,211],[530,214],[412,223],[551,222],[487,228],[370,216],[452,206],[594,222],[473,226]][i]
  const size=(y-160)/50
  return '<g transform="translate('+x+' '+y+') scale('+size+')"><g class="pupil" style="animation-delay:-'+(i*.84)+'s">'+
   '<ellipse cy="1" rx="6.7" ry="1.4" fill="#173739" opacity=".27"/>'+
   '<path d="M-2-8-3 0m4-8 2 7" stroke="#253c52" stroke-linecap="round" stroke-width="2.7"/>'+
   '<path d="M-4-13-6-7M4-13l2 5" stroke="#da9d74" stroke-linecap="round" stroke-width="1.9"/>'+
   '<path d="M-4-16h8l1 8h-10z" fill="'+(i%2?'#6fcdbd':'#fff9eb')+'"/>'+
   '<rect x="-3" y="-15" width="6" height="8" rx="1.7" fill="'+['#29425a','#aa624d','#38675e'][i%3]+'"/>'+
   '<circle cy="-19" r="4" fill="#263436"/>'+(i%3?'':'<path d="M3-20q6-1 4 6" stroke="#243334" stroke-width="2.5"/>')+'</g></g>'
 }).join('')
}
