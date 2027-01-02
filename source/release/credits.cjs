// 日常构建只读已核对过的公开快照。更新快照时在主线运行 node release/credits.cjs --refresh <完整提交号>。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'../..'),file=path.join(root,'docs/contributions.json')
const people=require('./credits-data.cjs'),repo='DayuCampus/dayu-campus',web='https://github.com/'+repo
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=s=>new Date(Date.parse(s)+28800000).toISOString().slice(0,10)
const exec=(cmd,...args)=>execFileSync(cmd,args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024,timeout:120000}).trim()
const git=(...args)=>exec('git',...args)
function refresh(revision){
 assert(/^[a-f0-9]{40}$/.test(revision),'请指定已经合入主线的完整提交号')
 git('merge-base','--is-ancestor',revision,'origin/main')
 const project=JSON.parse(exec('gh','api','repositories/1513808898','--jq','[.id,.full_name]'))
 assert.deepEqual(project,[1513808898,repo])
 const records=exec('gh','api','--paginate','repos/'+repo+'/commits?per_page=100&sha='+revision,
  '--jq','.[] | [.sha,.author.login,.commit.committer.date,(.parents|length)]')
 const commits=records.split(/\r?\n/).map(line=>JSON.parse(line))
 const ids=new Set(git('rev-list',revision).split(/\r?\n/))
 assert.equal(ids.size,commits.length)
 for(const [id,login] of commits)assert(ids.delete(id)&&login,'无法确认 GitHub 作者或提交 '+id)
 const query='query{repository(owner:"DayuCampus",name:"dayu-campus"){pullRequests(first:100,states:MERGED,orderBy:{field:CREATED_AT,direction:ASC}){totalCount nodes{number author{login} mergedAt mergedBy{login} mergeCommit{oid} reviews(first:100){totalCount nodes{state url author{login}}}}}}}'
 const prs=JSON.parse(exec('gh','api','graphql','-f','query='+query,'--jq','.data.repository.pullRequests'))
 assert.equal(prs.nodes.length,prs.totalCount,'请为 PR 查询增加分页')
 const pulls=prs.nodes.filter(p=>commits.some(([sha])=>sha===p.mergeCommit?.oid)).map(p=>{
  assert.equal(p.reviews.nodes.length,p.reviews.totalCount,'请为审阅查询增加分页')
  const reviews=p.reviews.nodes.filter(r=>r.state==='APPROVED').map(r=>({by:r.author.login,url:r.url}))
  return {number:p.number,author:p.author.login,by:p.mergedBy.login,mergedAt:p.mergedAt,sha:p.mergeCommit.oid,reviews}
 })
 return {repository:repo,revision,commits:commits.map(([sha,author,time,n])=>({sha,author,date:date(time),merge:n>1})),pulls}
}
function compile(data){
 assert.equal(data.repository,repo)
 const {commits,pulls,revision}=data,all=new Map(),accounts=new Set(people.map(p=>p.login))
 for(const item of commits){
  assert(/^[a-f0-9]{40}$/.test(item.sha)&&accounts.has(item.author),'请核对新作者或提交')
  const key=item.sha.slice(0,7)
  assert(!all.has(key),'短提交号重复 '+key)
  all.set(key,item)
 }
 const last=all.get(revision.slice(0,7))
 assert.equal(last.sha,revision)
 const assigned=new Set()
 const profiles=people.map(person=>{
  const {login,intro}=person
  const work=person.work.map(([version,title,body,ids,pr])=>{
   if(pr)assert.equal(pulls.find(p=>p.number===pr)?.author,login)
   const refs=ids.split(' ').map(id=>{
    const row=all.get(id)
    assert(row&&!row.merge&&row.author===login&&!assigned.has(id),'请核对贡献分组 '+id)
    assigned.add(id)
    return row
   })
   return {version,title,body,refs,pr}
  })
  const merges=commits.filter(c=>c.author===login&&c.merge)
  const count=work.reduce((n,w)=>n+w.refs.length,0)
  return {login,intro,work,count,merges}
 })
 const missing=commits.filter(c=>!c.merge&&!assigned.has(c.sha.slice(0,7)))
 assert(!missing.length,'尚未归类 '+missing.map(c=>c.sha.slice(0,7)).join(' '))
 for(const p of pulls){
  assert.equal(all.get(p.sha.slice(0,7))?.sha,p.sha)
  assert(accounts.has(p.by)&&accounts.has(p.author))
  for(const r of p.reviews)assert(r.url.startsWith(web+'/pull/'+p.number+'#pullrequestreview-')&&/^[\w-]+$/.test(r.by))
 }
 return {last,profiles,pulls,count:assigned.size,total:commits.length}
}
function present(model,html){
 const {last,profiles,pulls,count,total}=model
 const thanks=require('./thanks.json')
 const a=(text,url)=>html?'<a href="'+esc(url)+'">'+esc(text)+'</a>':'['+text+']('+url+')'
 const ref=c=>a(c.sha.slice(0,7),web+'/commit/'+c.sha)
 const person=login=>a('@'+login,'https://github.com/'+login)
 const pull=n=>a('PR #'+n,web+'/pull/'+n)
 const refs=list=>list.map(ref).join('　')
 const evidence=w=>(w.pr?pull(w.pr)+'　':'')+refs(w.refs)
 const basis='统计至 '+last.date+' 主线提交 '+ref(last)+'。按 GitHub 关联的作者账号归属，共 '+count+' 笔普通提交、'+(total-count)+' 笔合并提交。合并提交包含分支同步，和下方 PR 记录有重合。'
 const about='点击短编号可查看原始改动。日期按北京时间显示，审阅栏只列 GitHub 有记录的正式批准。'
 const labels=['合入日期','改动','提交人','批准记录','合并人','合并提交']
 const rows=pulls.map(p=>{
  const work=profiles.flatMap(x=>x.work).filter(w=>w.pr===p.number)
  assert(work.length,'请补充 PR #'+p.number+' 的说明')
  const name=work.length===1?work[0].title:'建桂街老校区多处复原'
  return [date(p.mergedAt),pull(p.number)+' '+name,person(p.author),p.reviews.map(r=>a('@'+r.by,r.url)).join('、')||'—',person(p.by),ref(p)]
 })
 const early='早期老校区增补由 '+person('HankQuan669')+' 提交，'+person('JelsonWang')+' 在 '+ref(profiles.find(p=>p.login==='JelsonWang').merges.find(m=>m.sha.startsWith('fe93e1b')))+' 合入，详见'+a('合入记录',web+'/blob/main/HANK-REVIEW.md')+'。'
 if(!html){
  const out=['# 大余中学双校区漫游 · 共建名录','',basis,about,'',a('网页版','https://dayucampus.github.io/dayu-campus/contributors.html')+'　'+a('历次更新','UPDATES.md')+'　'+a('提交数据','docs/contributions.json'),'']
  out.push('## 特别致谢','')
  for(const {version,title,names,name,text,details,photos} of thanks){
   const authors=(names||[name]).join('、')
   if(!title){out.push('**'+version+' · '+authors+'**'+(text?'　'+text:''),'');continue}
   out.push('### '+version+' · '+title,'','**'+authors+'**','',text,'')
   for(const [head,detail] of details||[])out.push('- **'+head+'**　'+detail)
   out.push('',...(photos||[]).map(p=>'!['+p.caption+'](source/bulletin/photos/'+p.key+'.webp)\n'))
  }
  for(const p of profiles){
   out.push('## '+person(p.login),'',p.intro,'','| 版本 | 主要改动 | GitHub 记录 |','| --- | --- | --- |')
   for(const w of p.work)out.push('| '+w.version+' | **'+w.title+'**　'+w.body+' | '+evidence(w)+' |')
   out.push('','普通提交 '+p.count+' 笔，合并与同步 '+p.merges.length+' 笔。','',refs(p.merges),'')
  }
  out.push('## PR 与合入记录','',early,'','| '+labels.join(' | ')+' |','|'+labels.map(()=>' --- |').join(''))
  for(const row of rows)out.push('| '+row.join(' | ')+' |')
  return out.join('\n')+'\n'
 }
 const nav=profiles.map(p=>a(p.login,'#'+p.login)).join('')
 const sections=profiles.map(p=>{
  const cards=p.work.map(w=>'<article><small>'+esc(w.version)+'</small><h3>'+esc(w.title)+'</h3><p>'+esc(w.body)+'</p><div class="refs">'+evidence(w)+'</div></article>').join('\n')
  return '<section id="'+p.login+'"><h2>'+person(p.login)+'</h2><p class="intro">'+esc(p.intro)+'</p><div class="work">'+cards+'</div><details><summary>普通提交 '+p.count+' 笔 · 查看 '+p.merges.length+' 笔合并与同步</summary><div class="refs">'+refs(p.merges)+'</div></details></section>'
 }).join('\n')
 const table=rows.map(r=>'<article><small>'+r[0]+'</small><h3>'+r[1]+'</h3><dl>'+r.slice(2).map((v,i)=>'<dt>'+labels[i+2]+'</dt><dd>'+v+'</dd>').join('')+'</dl></article>').join('\n')
 const template=fs.readFileSync(path.join(__dirname,'credits.html'),'utf8').replace(/\r\n/g,'\n')
 const cards=thanks.map(({version,name,names,title,text,details,photos})=>{
  const authors=(names||[name]).map(esc).join('、')
  const pictures=(photos||[]).map(p=>'<figure><img loading="lazy" width="'+p.w+'" height="'+p.h+'" src="'+require('../bulletin/pictures.cjs').image(p.key)+'" alt="'+esc(p.caption)+'"><figcaption>'+esc(p.caption)+'</figcaption></figure>').join('')
  const items=(details||[]).map(([head,detail])=>'<p><b>'+esc(head)+'</b>　'+esc(detail)+'</p>').join('')
  return '<article'+(title?' class="field"':'')+'><small>'+esc(version)+'</small><h3>'+(title?esc(title):authors)+'</h3>'+
   (title?'<strong>'+authors+'</strong>':'')+(text?'<p>'+esc(text)+'</p>':'')+
   (pictures?'<div class="plates">'+pictures+'</div>':'')+items+'</article>'
 }).join('')
 const tokens={nav,sections,table,basis,about,early,cards}
 return template.replace(/{{(\w+)}}/g,(_,id)=>{assert(Object.hasOwn(tokens,id));return tokens[id]})
}
function write(data){
 const model=compile(data)
 const md=present(model,false),html=present(model,true)
 fs.writeFileSync(path.join(root,'CONTRIBUTORS.md'),md)
 fs.writeFileSync(path.join(root,'docs/contributors.html'),html)
 fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')
 console.log('GitHub 贡献记录',model.total,'笔提交',model.pulls.length,'个 PR')
}
if(require.main===module)write(process.argv[2]==='--refresh'?refresh(process.argv[3]):JSON.parse(fs.readFileSync(file,'utf8')))
module.exports={compile,present,refresh,write}
