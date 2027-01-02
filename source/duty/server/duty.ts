// 一段前台漫游使用一张随机票。对外只提供汇总，没有按票或按人查询的路由。
import {cityLimit,placeOf} from './origins';
const games = ['https://dayucampus.github.io'];
const devices = ['android','harmony','ios','desktop','other'];
const starts = ['quick','normal','long','flat'];
const activities = ['photo','meet','letter','festival','slow'];
const validAreas = 31;
const lifetime = 95;
const minGroup = 5;
const isLocal = (host: string) => host === '127.0.0.1' || host === 'localhost' || host === '[::1]';
const hourOf = (seconds:number) => Math.floor((seconds + 8 * 3600) / 3600);
const dayOf = (seconds:number) => Math.floor(hourOf(seconds) / 24);
type Item = {ticket:string, op:'enter'|'beat'|'leave'|'failed', seq:number, device?:number, load?:number,favorite?:number,reach?:number,year?:number, events?:number[], stays?:[number,number,number][]};
const integer = (n:unknown, max:number) => Number.isSafeInteger(n) && Number(n)>=0 && Number(n)<=max;

// 每行是固定区域号、这一批的停留秒数、该次漫游在此首次累计到整秒的标记。
// 一次至多合并到超时上限，按区域号递增传送，同一个区域不能出现两次。
function validStays(rows:Item['stays']){
 if(!Array.isArray(rows)||rows.length>validAreas)return false;
 let last=0,total=0;
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==3)return false;
  const [id,s,f]=row;
  if(!integer(id,validAreas)||id<=last||!integer(s,lifetime)||!s||!integer(f,1))return false;
  total+=s;last=id;
 }
 return total<=lifetime;
}
function valid(p: Item) {
 if (!p || typeof p!=='object' || Array.isArray(p) || typeof p.ticket!=='string' || !/^[a-f0-9]{32}$/.test(p.ticket))return false;
 if(Object.keys(p).some(k=>!/^[A-Za-z]+$/.test(k)))return false;
 const fields = Object.keys(p).sort().join(' ');
 if(p.op==='failed')return p.seq===0 && fields==='op seq ticket';
 if(p.op==='enter')return fields==='device load op seq ticket' && p.seq===0 && integer(p.device,devices.length-1) && integer(p.load,starts.length-1);
 return (p.op==='beat'||p.op==='leave') && (fields==='events op seq stays ticket' ||
  p.op==='leave' && integer(p.favorite,validAreas) && (fields==='events favorite op seq stays ticket' ||
    fields==='events favorite op reach seq stays ticket year' && integer(p.reach,cityLimit) && integer(p.year,9999))) && integer(p.seq,1000000) && p.seq>0 &&
  validStays(p.stays) && Array.isArray(p.events) && p.events.length===activities.length &&
  p.events.every((n,i)=>integer(n,[40,4,4,3,1][i]));
}

function statements(db: D1Database,now: number){
 const cut=now-lifetime;
 const sql=(query:string,...args:(string|number)[])=>db.prepare(query).bind(...args);
 // 浏览器被直接杀掉时用最后一次前台回报估算离开，不多计超时等待的 95 秒。
 const sweep=[
  sql(`INSERT INTO gates(hour,exits,seconds)
   SELECT CAST((seen+28800)/3600 AS INTEGER),COUNT(*),SUM(MAX(0,seen-since))
   FROM active WHERE seen<=? AND done=0 GROUP BY 1
   ON CONFLICT(hour) DO UPDATE SET exits=exits+excluded.exits,seconds=seconds+excluded.seconds`,cut),
  sql('DELETE FROM active WHERE seen<=?',cut)
 ];
 const count=sql('SELECT COUNT(*) AS online FROM active WHERE done=0 AND seen>?',cut);
 return {sql,sweep,count};
}

async function record(db:D1Database,now:number,p:Item,origin:ReturnType<typeof placeOf>){
 const {sql,sweep,count}=statements(db,now);
 const day=dayOf(now),hour=hourOf(now);
 const add=sweep.slice();
 const inc=' ON CONFLICT(day,label) DO UPDATE SET n=n+excluded.n';
 const {ticket,op,seq}=p;
 // 每次批处理同时改票与总数。重传、并发、乱序和过期的回报均不会叠加。
 if(op==='enter'||op==='failed'){
  const allowed='NOT EXISTS (SELECT 1 FROM active WHERE ticket=?) AND (SELECT COUNT(*) FROM active WHERE since>=?) < 300';
  const params=[ticket,now-60] as const;
  if(op==='enter'){
   add.push(sql(`INSERT INTO gates(hour,entries) SELECT ?,1 WHERE ${allowed}
    ON CONFLICT(hour) DO UPDATE SET entries=entries+1`,hour,...params));
  }
  for(const label of op==='failed'?['failed']:[devices[p.device!],starts[p.load!]]){
   add.push(sql(`INSERT INTO marks(day,label,n) SELECT ?,?,1 WHERE ${allowed}`+inc,day,label,...params));
  }
  add.push(sql(`INSERT INTO active(ticket,since,seen,seq,done) SELECT ?,?,?,0,? WHERE ${allowed}`,ticket,now,now,Number(op==='failed'),...params));
 }else{
  const eligible='ticket=? AND done=0 AND seq<? AND seen<=?';
  const params=[ticket,seq,now-(op==='leave'?0:14)] as const;
  const note=(label:string,n:number)=>{
   if(n>0)add.push(sql(`INSERT INTO marks(day,label,n) SELECT ?,?,? FROM active WHERE ${eligible}`+inc,day,label,n,...params));
  };
  p.events!.forEach((n,i)=>note(activities[i],n));
  // 先在单个 SQL 语句中分摊合法时长。超时重试也只记一次，极短的离校包不能多算时间。
  if(p.stays!.length){
   const rows=p.stays!,duration=rows.reduce((a,r)=>a+r[1],0);
   add.push(sql(`WITH times(id,s,f) AS (
     SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]') FROM json_each(?)
    ), elapsed(t) AS (
     SELECT MIN(?,MAX(0,?-seen)+1) FROM active WHERE ${eligible}
    ), slices AS (
     SELECT id,f,CAST(s*t/? AS INTEGER) AS sec FROM times CROSS JOIN elapsed
    )
    INSERT INTO marks(day,label,n)
    SELECT ?,'dwell'||id,sec FROM slices WHERE sec>0
    UNION ALL SELECT ?,'stops'||id,f FROM slices WHERE f=1 AND sec>0`+inc,JSON.stringify(rows),duration,now,...params,duration,day,day));
  }
  // 临时票只保留各省级地区累计秒数，不写城市、IP、坐标、网络或经过顺序。
  // 依本次报到的网络出口估算上一段。过期的票在 sweep 中销毁，不把掉线时间补给最后一站。
  if(op==='beat'||p.favorite!==undefined){
   const key='$."'+(origin?.province||0)+'"';
   add.push(sql(`UPDATE active SET buckets=json_set(buckets,?,COALESCE(json_extract(buckets,?),0)+MAX(0,?-seen))
    WHERE ${eligible}`,key,key,now,...params));
  }
  if(op==='leave'&&p.favorite!==undefined){
   note('completed',1);
   const byRegion=`WITH totals(id,t) AS (
    SELECT CAST(z.key AS INTEGER),z.value FROM active, json_each(buckets) z WHERE ${eligible} AND z.value>0
   ) `;
   add.push(sql(byRegion+`INSERT INTO marks(day,label,n)
     SELECT ?,'provTime'||id,t FROM totals WHERE t>0
     UNION ALL SELECT ?,'provN'||id,1 FROM totals WHERE t>0`+inc,...params,day,day));
   // 日汇总只保留最长一段。高位为服务端计时，低四位为占时最多的省级区划和校园区域。
   // 省份并列时不指定来源。只对达到公开门槛的区域显示名称。
   add.push(sql(byRegion+`, leading(id) AS (
     SELECT CASE WHEN COUNT(*)=1 THEN MAX(id) ELSE 99 END FROM totals WHERE t=(SELECT MAX(t) FROM totals)
    ) INSERT INTO marks(day,label,n) SELECT ?,'longest',MAX(0,?-since)*10000+leading.id*100+? FROM active,leading WHERE ${eligible}
    ON CONFLICT(day,label) DO UPDATE SET n=MAX(n,excluded.n)`,...params,day,now,p.favorite,...params));
   // 城市去重在本机完成。服务端只取本年各次回报数量的最大值。
   if(p.reach&&origin?.city&&p.year===new Date(day*86400000).getUTCFullYear()){
    note('reachN',1);
    add.push(sql(`INSERT INTO marks(day,label,n) SELECT ?,'reach',? FROM active WHERE ${eligible}
     ON CONFLICT(day,label) DO UPDATE SET n=MAX(n,excluded.n)`,day,p.reach,...params));
   }
  }
  if(op==='leave')add.push(sql(`UPDATE active SET buckets='{}' WHERE ${eligible}`,...params));
  if(op==='leave')add.push(sql(`INSERT INTO gates(hour,exits,seconds)
   SELECT ?,1,MAX(0,?-since) FROM active WHERE ${eligible}
   ON CONFLICT(hour) DO UPDATE SET exits=exits+1,seconds=seconds+excluded.seconds`,hour,now,...params));
  add.push(sql(`UPDATE active SET seq=?,seen=?,done=? WHERE ${eligible}`,seq,now,Number(op==='leave'),...params));
 }
 add.push(sql('SELECT seq,done FROM active WHERE ticket=?',ticket),count);
 const batch=await db.batch<Record<string,number|string|null>>(add);
 const own=batch.at(-2)!.results[0];
 return {online:batch.at(-1)!.results[0].online,now,active:own?.done===0,received:own?.seq===seq,
  ...(own?.done===0&&own.seq===seq&&origin?.city?{town:origin.city}:{})};
}

const jan=(year:number)=>Date.UTC(year,0,1)/86400000;
async function readBoard(db:D1Database,now:number){
 const {sql,sweep,count}=statements(db,now),day=dayOf(now);
 const year=new Date(day*86400000).getUTCFullYear(),jan1=jan(year),previous=jan(year-1);
 const ranges=[[day,day],[day-6,day],[day-29,day],[jan1,day],[previous,jan1-1]];
 // 在数据库中按区间折叠日汇总，无须为每个读者传回两年的城市明细。
 const fields=ranges.map((_,i)=>`CASE WHEN label IN ('longest','reach') THEN MAX(CASE WHEN day BETWEEN ? AND ? THEN n ELSE 0 END)
  ELSE SUM(CASE WHEN day BETWEEN ? AND ? THEN n ELSE 0 END) END AS p${i}`).join(',');
 const batch=await db.batch<Record<string,number|string|null>>([
  ...sweep,count,
  sql('SELECT MIN(hour) AS first,COALESCE(SUM(entries),0) AS total FROM gates'),
  sql('SELECT hour,entries,exits FROM gates WHERE hour>=? AND hour<? ORDER BY hour',day*24,(day+1)*24),
  sql(`SELECT CAST(hour/24 AS INTEGER) AS day,SUM(entries) AS entries,SUM(exits) AS exits,
   SUM(seconds) AS seconds FROM gates WHERE hour>=? AND hour<? GROUP BY 1 ORDER BY 1`,previous*24,(day+1)*24),
  sql('SELECT label,'+fields+' FROM marks WHERE day>=? AND day<=? GROUP BY label',
   ...ranges.flatMap(p=>p.concat(p)),previous,day),
  sql('DELETE FROM marks WHERE day<?',previous)
 ]);
 const [live,all,hours,days,marks]=batch.slice(sweep.length);
 const periods=ranges.map(([from,to],index)=>{
  const rows=days.results.filter(r=>Number(r.day)>=from&&Number(r.day)<=to);
  const entries=rows.reduce((s,r)=>s+Number(r.entries),0);
  const exits=rows.reduce((s,r)=>s+Number(r.exits),0);
  const seconds=rows.reduce((s,r)=>s+Number(r.seconds),0);
  const tally:Record<string,number>={},values:Record<string,number>={};
  const regions:number[][]=[],few:number[]=[];
  let longest:{minutes:number,province:number|null,place:number}|null=null;
  for(const mark of marks.results){
   const n=Number(mark['p'+index]);
   if(n>0)tally[String(mark.label)]=n;
  }
  if(entries>=minGroup){
   // 响应白名单。内部计数、旧版区域字段和任何未识别标签都不外发。
   for(const label of [...activities,...devices,...starts,'failed'])if(tally[label])values[label]=tally[label];
   for(let i=1;i<=validAreas;i++){
    if(tally['stops'+i]>=3&&tally['dwell'+i])values['dwell'+i]=tally['dwell'+i];
   }
  }
  for(let p=0;p<=82;p++){
   const n=tally['provN'+p];
   if(n>=minGroup)regions.push([p,n,tally['provTime'+p]||0]);
   else if(n>0)few.push(p);
  }
  if(tally.completed>=minGroup&&exits>=minGroup){
   const score=tally.longest||0;
   const province=Math.floor(score/100)%100,area=score%100;
   if(score>=10000)longest={minutes:Math.floor(score/600000),
    province:tally['provN'+province]>=minGroup?province:null,place:values['dwell'+area]?area:0};
  }
  return {span:to-from+1,from,to,entries,exits,regions,few,longest,
   reach:index>=3&&tally.reachN>=minGroup?tally.reach:null,
   walkMinutes:exits>=minGroup?Math.floor(seconds/60):null,minutes:exits>=minGroup?Math.round(seconds/(60*exits)*10)/10:null,
   values:entries>=minGroup?values:null};
 });
 return {now,day,online:live.results[0].online,total:all.results[0].total,first:all.results[0].first,
  hours:hours.results.map(r=>[Number(r.hour)%24,r.entries,r.exits]),
  days:days.results.map(r=>[r.day,r.entries,r.exits]),periods};
}

export async function duty(request:Request,db?:D1Database,now=Math.floor(Date.now()/1000)){
 const url=new URL(request.url);
 const origin=request.headers.get('origin')||'';
 const allowed=games.includes(origin)||origin===url.origin||(isLocal(url.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):\d{1,5}$/.test(origin));
 const headers=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin'});
 const reply=(value:unknown,status=200)=>Response.json(value,{status,headers});
 const bad=(status:number)=>reply({ok:false},status);
 if(url.search||url.hash)return bad(400);
 const write=url.pathname==='/api/visit';
 if(!write&&url.pathname!=='/api/board'&&url.pathname!=='/api/live')return bad(404);
 if(write&&!allowed)return bad(403);
 headers.set('Access-Control-Allow-Origin',write?origin:'*');
 if(request.method==='OPTIONS'){
  headers.set('Access-Control-Allow-Methods',write?'POST':'GET');
  headers.set('Access-Control-Allow-Headers','Content-Type');
  return new Response(null,{status:204,headers});
 }
 if(request.method!==(write?'POST':'GET'))return bad(405);
 if(!db)return bad(503);
 try{
  if(write){
   if(request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return bad(403);
   if(!/^text\/plain(?:;|$)/i.test(request.headers.get('content-type')||''))return bad(415);
   const bytes=Number(request.headers.get('content-length')||0);
   if(bytes>512||!request.body)return bad(413);
   let data:Item;
   try{
    const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
    let total=0,body='';
    for(;;){
     const {value,done}=await reader.read();
     if(done)break;
     total+=value.byteLength;
     if(total>512){void reader.cancel().catch(()=>{});return bad(413)}
     body+=decoder.decode(value,{stream:true});
    }
    data=JSON.parse(body+decoder.decode());
   }catch{return bad(400)}
   if(!valid(data))return bad(400);
   return reply(await record(db,now,data,data.op==='failed'||data.op==='leave'&&data.favorite===undefined?null:placeOf(request)));
  }
  if(url.pathname==='/api/live'){
   const {count,sweep,sql}=statements(db,now);
   // 仅有读者、没有新入校时也清理过期票。无过期记录的查询只需一次只读批处理。
   const [live,expired]=await db.batch<Record<string,number|string|null>>([count,sql('SELECT 1 FROM active WHERE seen<=? LIMIT 1',now-lifetime)]);
   if(expired.results.length)await db.batch<Record<string,number|string|null>>(sweep);
   return reply({online:live.results[0].online,now});
  }
  return reply(await readBoard(db,now));
 }catch{return bad(503)}
}
