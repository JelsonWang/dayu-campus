// 公告、玩法和不运行脚本的独立页共用图与图注。保留固有尺寸，加载时不挪动阅读位置。
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function figures(photos,inline){
 if(!photos?.length)return ''
 return '<div class="dyPhotos">'+photos.map(({key,w,h,caption,after,frame})=>
  '<figure style="--ratio:'+w/h+'"><button type="button" class="dyEnlarge" aria-label="放大查看 · '+esc(caption)+'">'+
  '<img width="'+w+'" height="'+h+'" loading="lazy" decoding="async" data-photo="'+esc(key)+'" alt="'+esc(caption)+'"'+
  (after!=null?' data-after="'+after+'"':'')+(frame?' data-frame="'+esc(frame)+'"':'')+
  (inline?' src="'+inline(key)+'"':'')+'></button><figcaption>'+esc(caption)+'</figcaption></figure>'
 ).join('')+'</div>'
}
// 纪念册把相纸排在对应的段落后面。没有脚本时并排显示同机位的两张照片。
function issue({photos,body,album},inline){
 const rows=body.split('　').map(t=>'<p>'+esc(t)+'</p>')
 if(!album)return figures(photos,inline)+rows.join('')
 return '<div class="dyAlbum"><div class="dyByline">'+esc(album)+'</div>'+
  rows.map((line,i)=>line+figures(photos.filter(p=>p.after===i+1),inline)).join('')+'</div>'
}
module.exports=Object.assign(figures,{issue})
