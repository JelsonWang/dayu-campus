// 在内存里的 SQLite 重放入校、刷新、关页、断网和跨零点。测试请求始终不出本机。
const assert=require('node:assert/strict')
const {local,duty}=require('./sqlite.cjs')
const fs=require('node:fs'),path=require('node:path')
const origin='https://dayucampus.github.io'
const start=Date.parse('2027-01-01T23:59:02+08:00')/1000
const id=i=>i.toString(16).padStart(32,'0')
const entry=i=>({ticket:id(i),op:'enter',seq:0,device:i%4,load:0})
const move=(i,op='beat',seq=1,area=7)=>({ticket:id(i),op,seq,stays:area?[[area,16,1]]:[],events:[1,0,0,0,0]})
const db=local()
async function query(t,path,data=null,{cf,from=origin,type='text/plain',headers={},status=200,method=data===null?'GET':'POST'}={}){
 const req=new Request('https://test.invalid/api/'+path,{
 method,headers:{Origin:from,'Content-Type':type,...headers},body:data===null?undefined:typeof data==='string'?data:JSON.stringify(data)
 })
 if(cf)Object.defineProperty(req,'cf',{value:cf})
 const res=await duty(req,db,Math.floor(start+t))
 assert.equal(res.status,status,path+' '+t+' HTTP '+res.status)
 assert.equal(res.headers.get('cache-control'),'no-store')
 if(status===200)assert.equal(res.headers.get('Access-Control-Allow-Origin'),path==='visit'?from:'*')
 if(status===204)return
 return res.json()
}
const write=(t,data,opts)=>query(t,'visit',data,opts)
const read=t=>query(t,'board',null,{from:'null'})
async function check(){
 const zoneText=fs.readFileSync(path.join(__dirname,'zones.js'),'utf8')
 const zoneCode=require('esbuild').transformSync(zoneText,{format:'cjs'}).code
 const meta={exports:{}}
 new Function('module','exports',zoneCode)(meta,meta.exports)
 const {areas,areaNumber,campusOf}=meta.exports
 assert.equal(areas.length,31)
 areas.forEach(([,x,z],j)=>assert.equal(areaNumber(campusOf(j+1),x,z),j+1))
 assert.equal(areaNumber('old',-42,86),29)
 assert.equal(areaNumber('new',-192,-264),24)
 const empty=await read(0)
 assert.deepEqual([empty.total,empty.first,empty.online],[0,null,0])
 for(const from of ['null','https://dayucampus.github.io.bad.invalid','http://localhost:8080'])await write(0,entry(1),{from,status:403})
 for(const headers of [{'Sec-GPC':'1'},{DNT:'1'}])await write(0,entry(1),{headers,status:403})
 await write(0,entry(1),{type:'application/json',status:415})
 await write(0,'x'.repeat(513),{status:413})
 await query(0,'visit',null,{status:204,method:'OPTIONS'})
 await query(0,'visit',null,{status:405})
 await query(0,'board?visitor=1',null,{status:400})
 await query(0,'active',null,{status:404})
 for(const v of ['{',[],{...entry(1),name:'x'},{...entry(1),ticket:'a'},{...entry(1),device:8},{...entry(1),load:-2},
  {...move(1),events:[0,0,0,1]},{...move(1),events:[0,0,0,0,4]},{...move(1),area:32},...[[[32,3,1]],[[3,0,0]],[[6,1.1,0]],[[6,6,1],[6,5,1]],[[3,90,1],[4,6,0]],[[1,2,2]],[[3,4,0,1]],'bad'].map(stays=>({...move(1),stays})),{...move(1),seq:0}])await write(1,v,{status:400})
 assert(!(await write(2,move(3))).active)
 assert((await write(3,entry(1))).active)
 await write(4,entry(1))
 assert.equal((await read(4)).total,1)
 assert.equal((await read(4)).periods[0].values,null)
 assert(!(await write(5,move(1))).received)
 for(let i=2;i<=6;i++)await write(6,entry(i))
 for(const i of [1,2,3,4,5])await write(24,move(i,'beat',1,i<=3?7:6))
 await write(26,move(1))
 await write(43,move(1))
 await write(44,{op:'failed',seq:0,ticket:id(99)})
 await write(45,{op:'failed',seq:0,ticket:id(99)})
 let stats=await read(48)
 assert.equal(stats.online,6)
 assert.deepEqual(stats.hours,[[23,6,0]])
 const m=stats.periods[0].values
 assert.deepEqual([m.photo,m.quick,m.failed,m.dwell7,m.dwell6,m.area7,m.stops7],[5,6,1,48,undefined,undefined,undefined])
 const multi={...move(1,'beat',2),stays:[[6,4,1],[7,12,0],[14,5,1]]}
 await write(49,multi)
 await write(50,multi)
 const merged=(await read(51)).periods[0].values
 assert.deepEqual([merged.dwell6,merged.dwell7,merged.dwell14],[36,60,undefined])
 const report=JSON.stringify(stats)
 for(const k of ['ticket','device','seen','since','events','agent','ip','nickname',id(1)])assert(!report.includes(k),k)
 for(let i=1;i<=5;i++)await write(75,{...move(i,'leave',3,0),events:[0,0,0,0,0]})
 await write(76,move(2,'leave',3,7))
 await write(77,move(2,'beat',2,5))
 stats=await read(78)
 assert.deepEqual([stats.online,stats.total],[1,6])
 assert.deepEqual(stats.hours,[[0,0,5]])
 assert.deepEqual(stats.periods.map(e=>e.entries),[0,6,6,6,0])
 assert.deepEqual(stats.periods.map(e=>e.exits),[5,5,5,5,0])
 assert.equal(stats.periods[1].minutes,1.2)
 assert.equal(stats.periods[1].walkMinutes,5) // 348 秒，取整分钟
 assert.equal(stats.periods[1].values.dwell7,60)
 assert.equal((await query(102,'live')).online,0)
 assert.equal((await read(103)).periods[1].exits,6)
 assert.equal((await read(105)).periods[1].exits,6)
 assert.equal((await write(116,move(6))).active,false)
 assert.equal((await read(193)).online,0)
 assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM active').get().n,0)
 assert.equal((await read(50*86400)).total,6)
 assert.equal((await read(50*86400)).periods[3].values.dwell7,60)
 const cf={country:'CN',regionCode:'JX',city:'Ganzhou',latitude:1,longitude:2}
 const t=50*86400+600
 for(let i=1;i<=7;i++){
  await write(t,entry(i))
  if(i===1){
   for(const wrong of [{favorite:99},{favorite:'x'},{city:'Ganzhou'},{nickname:'X'},{province:36}]){
    await write(t+1,{...move(1,'leave'),...wrong},{status:400})
   }
   await write(t+1,{...move(1),favorite:7},{status:400})
  }
  const packet={...move(i,'leave'),favorite:7,reach:i,year:2027}
  const opts={cf:i===1?{...cf,city:'not-a-name'}:cf}
  await write(t+66+i,packet,opts)
  await write(t+66+i,packet,opts)
  const item=(await read(t+66+i)).periods[0]
  if(i===4){assert.deepEqual(item.regions,[]);assert.deepEqual(item.few,[36]);assert.equal(item.longest,null)}
  if(i===5)assert.deepEqual(item.longest,{minutes:1,province:36,place:7})
 }
 const group=(await read(t+80)).periods[0]
 assert.deepEqual(group.regions,[[36,7,490]])
 assert.deepEqual(group.longest,{minutes:1,province:36,place:7})
 assert(!/cityN|provTime|provN|not-a-name|latitude|Ganzhou|ticket|completed|favorite/.test(JSON.stringify(group)))
 const testPlaces=[['TW',null,'Taipei',71,'台湾省台北市'],['HK',null,null,81,'香港特别行政区'],
  ['MO',null,null,82,'澳门特别行政区'],['CN','CN-BJ','else',11,'北京市'],['CN','SN','Xian',61,'西安市'],
  ['JP','BJ','Beijing',0,null],['CN','JX','Unknown',36,null]]
 for(const [n,[country,regionCode,city,prov,name]] of testPlaces.entries()){
  const b=t+(n+1)*86400
  for(let i=8;i<=12;i++){
   const inSchool=await write(b,entry(i),{cf:{country,regionCode,city}})
   assert.equal(Boolean(inSchool.town),!!name)
   await write(b+70,{...move(i,'leave'),favorite:17},{cf:{country,regionCode,city}})
  }
  const item=(await read(b+77)).periods[0]
  assert.deepEqual(item.longest,{minutes:1,province:prov,place:0})
  assert.deepEqual(item.regions,[[prov,5,350]])
 }
 const y=(await read(366*86400)).periods[4]
 assert.equal(y.entries,6+7+5*testPlaces.length);assert.equal(y.longest.province,36);assert.equal(y.reach,7)
 // 校友途中从江西换到广东。一次入校可给两省贡献时长，不能两处都记全程。
 const b=370*86400+600
 for(let i=1;i<=5;i++){
  await write(b,entry(i),{cf})
  await write(b+30,move(i),{cf})
  await write(b+30,move(i),{cf})
  await write(b+75,{...move(i,'leave',2),favorite:7,year:2028,reach:8},{cf:{country:'CN',regionCode:'GD',city:'Shenzhen'}})
 }
 const crossed=(await read(b+77)).periods[3]
 assert.deepEqual(crossed.regions,[[36,5,150],[44,5,225]])
 assert.deepEqual(crossed.longest,{minutes:1,province:44,place:7})
 assert.equal(crossed.reach,8)
 assert.equal(db.sql.prepare("SELECT COUNT(*) n FROM active WHERE buckets!='{}'").get().n,0)
 assert(!/city|town|Shenzhen|name|buckets|reachN/i.test(JSON.stringify(crossed)))
 await read(1110*86400)
 assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM marks').get().n,0)
 for(let i=1;i<=301;i++)await write(1120*86400,entry(i))
 const limited=await read(1120*86400)
 assert.equal(limited.online,300)
 assert.equal(limited.total,311+7+5*testPlaces.length)
 db.sql.close()
 console.log('PASS 匿名值班室 · 输入限制、重发、断线、跨日、去重、汇总、过期和限流')
}
check().catch(e=>{console.error(e);process.exitCode=1})
