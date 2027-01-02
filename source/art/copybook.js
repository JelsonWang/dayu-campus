// 每两列是一组四字例字，右起竖读。小字落在两行墨迹下方，整面共用上下的花边。
export function copybook(g,w,h,text,caption){
 g.save()
 g.beginPath();g.rect(0,0,w,h);g.clip()
 // 纸色由实体衬板受光，图集只画墨迹、细格和花边，入夜时不会整块发亮。
 const band=h*.063,rule=h*.014
 for(const y of [0,h-band]){
  g.fillStyle='#a4954b35'
  g.fillRect(0,y,w,band)
  g.fillStyle='#4568413b'
  for(let x=0;x<w;x+=band*1.4){
   for(const sign of [-1,1]){
    g.beginPath()
    g.ellipse(x+sign*band*.27,y+band*.52,band*.31,band*.138,-sign*.72,0,Math.PI*2)
    g.fill()
   }
  }
 }
 g.fillStyle='#812b3be0'
 for(const y of [band,h-band-rule])g.fillRect(0,y,w,rule)
 const n=text.length/4,step=w/n
 const faces=['"STXingkai","华文行楷","STKaiti","KaiTi"','"KaiTi","Kaiti SC","STKaiti","楷体"']
 for(let j=0;j<n;j++){
  const x=step*(j+.5),style=(j+1)%3===0?1:0
  const size=Math.min(h*.286,step*.406)
  g.fillStyle='#6d62563d'
  g.fillRect(x-step*.5,band+rule,.9,h-2*(band+rule))
  g.fillStyle='#6d62562a'
  g.fillRect(x,h*.126,.8,h*.635)
  g.fillRect(x-step*.439,h*.445,step*.878,.8)
  g.font=size+'px '+faces[style]+',serif'
  g.fillStyle=style?'#25262a':'#151c20'
  for(let i=0;i<4;i++){
   const letter=text[4*j+i]
   g.fillText(letter,x+(i<2?.22:-.22)*step,h*(i%2?.624:.285))
  }
  g.fillStyle='#49413b'
  g.font=h*.051+'px "SimSun","Songti SC",serif'
  g.fillText((style?'楷':'行')+' · '+caption,x,h*.842)
 }
 g.restore()
}
