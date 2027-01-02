const fs=require('node:fs'),path=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const code=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'server/duty.ts')],platform:'node',bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports',code)(mod,mod.exports)
const {duty}=mod.exports
function local(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(fs.readFileSync(path.join(__dirname,'server/schema.sql'),'utf8'))
 return {sql,prepare:q=>({bind:(...args)=>()=>({results:sql.prepare(q).all(...args)})}),
 async batch(list){
  sql.exec('BEGIN')
  try{const batch=list.map(fn=>fn());sql.exec('COMMIT');return batch}
  catch(e){sql.exec('ROLLBACK');console.error(e.message);throw e}
 }}
}
module.exports={local,duty}
