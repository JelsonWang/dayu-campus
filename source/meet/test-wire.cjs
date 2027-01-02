// 在内存中接满一间房。走与数据通道相同的收发接口，时钟只推进测试实例。
'use strict'
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const path=require('node:path')
const tasks=new Set(),wire={},messages=[]
let now=Date.now()
const source=buildSync({entryPoints:[path.resolve(__dirname,'wire.js')],platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0]
new Function('module','setInterval','clearInterval','Date',source.text)(wire,
 fn=>{tasks.add(fn);return fn},fn=>tasks.delete(fn),{now:()=>now})
const {table,pack,unpack}=wire.exports
function peer(n){
 const state={letters:[],n,x:n,busy:false,offline:false,received:0}
 const sample=()=>pack('同学'+n,{style:n%2},{x:state.x,z:1,yaw:Math.PI*17,level:.3,pitch:-.15},state.new?'new':'old',1.64,false)
 state.session=table(!n,sample,{letter:(id,p)=>state.letters.push([id,p]),change(map,id){state.id=id;if(id>=0)state.count=map.size}})
 return state
}
const host=peer(0)
function invite(n,pass='example'){
 const g=peer(n),owner={}
 function socket(from,to){
  return {buffered:()=>g.busy&&from===owner?65536:0,
   listen(start,data,close){from.open=start;from.data=data;from.close=close},
   send(s){
    if(g.offline)return
    const receive=to.data
    messages.push(()=>{if(to===g)to.received++;receive(s)})
   },
   close(){const close=to.close;messages.push(()=>close?.())}}
 }
 host.session.add(socket(owner,g),'example',()=>{},()=>{})
 g.session.add(socket(g,owner),pass,()=>{g.ready=true},reason=>{g.end=reason})
 owner.open();g.open()
 return g
}
function flush(){
 while(messages.length)messages.shift()()
}
function tick(count=1){
 flush()
 for(let i=0;i<count;i++){
  now+=90
  for(const task of tasks)task()
  flush()
 }
}
const friends=Array.from({length:5},(_,i)=>invite(i+1))
tick(3)
assert.equal(host.session.people.size,6)
for(const g of friends){assert(g.ready);assert.equal(g.count,6)}
const excess=invite(6),wrong=invite(7,'other')
tick(2)
assert.equal(excess.end,'full')
assert.equal(wrong.end,'invalid')
assert.equal(host.session.people.size,6)
const [one,two,three]=friends
const count=one.received
tick(20)
assert.equal(one.received,count,'人物没有动时不重复发送')
two.busy=true
const old=unpack(two.session.people.get(one.id)).x
for(let i=0;i<15;i++){one.x+=.25;tick(2)}
assert.equal(unpack(two.session.people.get(one.id)).x,old)
assert.equal(unpack(three.session.people.get(one.id)).x,one.x)
two.busy=false;one.new=true;tick(2)
assert.equal(unpack(two.session.people.get(one.id)).x,one.x)
assert.equal(unpack(two.session.people.get(one.id)).site,'new')
const tag='1420'.repeat(6)
const pass=(who,to,kind,extra=null)=>{assert.ok(who.session.post(to.id,[kind,tag,extra]));tick(4)}
pass(one,two,'offer')
assert.deepEqual(two.letters,[[one.id,['offer',tag,null]]])
pass(one,two,'give',['未接不能看'])
pass(three,one,'take')
pass(one,two,'give',['未接不能看'])
assert.equal(two.letters.length,1)
assert.equal(one.letters.length,0)
pass(two,one,'take')
assert.equal(one.letters[0][1][0],'take')
pass(one,two,'give',[tag,'黄',[[[one.id,'折一只纸鹤'.repeat(1800)]]],[]])
assert.equal(two.letters[1][1][2][2][0][0][1],'折一只纸鹤'.repeat(1800))
pass(two,one,'got')
pass(one,two,'give',['过期'])
assert.equal(two.letters.length,2)
assert.equal(one.letters[1][1][0],'got')
assert.equal(three.letters.length+host.letters.length,0)
pass(host,three,'offer');pass(three,host,'no')
assert.equal(host.letters[0][1][0],'no')
assert.equal(three.letters.length,1)
console.log('PASS 纸条同意前无正文、第三人不能代接、仅转交给收件人、拒绝与重复响应')
const board='old/guang/102/front',water='old/library/stone/1'
const markers=[host,one,three]
const books=markers.map(item=>item.session.book)
for(const b of books)b.focus(board)
tick(2)
const chalk=['draw',12,[50,90,100,230]],letter=['type',120,[2400,1854],'下课等我']
books[1].working(board,chalk);tick(2)
assert.equal(books[0].pencils(board)[0].op[0],'draw')
assert.equal(books[2].pencils(board)[0].name,'同学1')
assert.equal(books[2].read(board).length,0)
assert(books[1].request('add',board,chalk));assert(books[2].request('add',board,letter))
tick(3)
for(const b of books)assert.deepEqual(b.read(board),[chalk,letter])
books[1].request('undo',board);tick(3)
for(const b of books)assert.deepEqual(b.read(board),[letter])
books[1].request('redo',board);tick(3)
for(const b of books)assert.deepEqual(b.read(board),[chalk,letter])
for(const op of [['clean'],['restore'],['sheet',[letter]],['rub',12,[5,7,9,11]]]){
 assert.equal(books[1].request('add',board,op),false)
 books[0].receive(one.id,['add',board,one.id,op,books[0].revisionOf(board)])
}
tick(2)
for(const b of books)assert.deepEqual(b.read(board),[chalk,letter])
books[0].request('add',board,['clean']);tick(3)
for(const b of books)assert.deepEqual(b.read(board),[['clean']])
books[0].request('undo',board);tick(3)
const detail=['draw',12,Array.from({length:8400},(_,i)=>i*23%4096)]
books[1].request('add',board,detail);tick(50)
for(const b of books)assert.deepEqual(b.read(board),[chalk,letter,detail])
for(const b of books)b.focus(water)
tick(2)
books[2].request('add',water,['water',24,[300,402,301,408],now])
tick(3)
for(const b of books)assert.equal(b.read(water).length,1)
const corner='old/library/stone/14'
for(const b of books)b.focus(corner)
tick(2)
books[1].request('add',corner,['water',18,[80,150,188,240],now])
tick(3)
for(const b of books){
 assert.equal(b.read(corner).length,1)
 assert.notDeepEqual(b.read(corner),b.read(water))
}
host.session.kick(two.id);tick(2)
assert.equal(two.end,'removed');assert.equal(one.count,5)
const extra=invite(8)
tick(2)
assert(extra.ready);assert.equal(extra.count,6)
tick(30)
assert(extra.session.book.ready)
assert.deepEqual(extra.session.book.read(board),[chalk,letter,detail])
assert.equal(extra.session.book.read(water).length,1)
assert.deepEqual(extra.session.book.read(corner),books[1].read(corner))
console.log('PASS 远处预览、同时书写、自己的撤销和重做、擦除还原、长笔画分段、晚加入黑板及石板同步')
extra.offline=true;tick(1010)
assert.equal(host.session.people.size,5);assert.equal(one.count,5)
host.session.close();tick(2)
for(const g of [one,three,...friends.slice(3)])assert.equal(g.end,'closed')
for(const p of [...friends,excess,extra,wrong])p.session.close()
assert.equal(tasks.size,0)
console.log('PASS 六人名单、房满、邀请不符、静止降频、带宽拥塞、换校区、移出、掉线和房主退出')
