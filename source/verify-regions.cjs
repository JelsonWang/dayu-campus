const {run}=require('./dev.cjs'),assert=require('node:assert/strict')
run(async({page,call,shot,ready})=>{
 let issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
 async function sample(label){
  const data=await page.evaluate(()=>{
   let {viewer,w,camera}=art.session(),view=camera()
   viewer.frame(view,3)
   const parts=viewer.context.zones.info(),gl=viewer.r.getContext()
   return {...parts,gpu:gl.getError(),draw:viewer.r.info.render.calls,heap:viewer.r.info.memory,ground:view.ground}
  })
  assert.equal(data.gpu,0)
  console.log(label,data.loaded+'/'+data.total+' areas',data.active+'/'+data.possible+' rooms',data.shells+' buffers',data.draw+' draws',JSON.stringify(data.heap))
  assert(data.loaded<=data.total&&data.shells<=data.possible)
  return data
 }
 for(let id of ['old','new','old']){
  if((await call('ensure')).c!==id){await call('site',id);await ready()}
  const air=await sample(id+'/sky')
  assert(!air.active&&!air.shells)
  await call('jump',id==='old'?'east':'main')
  let gate=await sample(id+'/gate')
  assert(gate.loaded>0&&gate.loaded<gate.total)
  if(id==='new'){
   // 站在跑道上拍书院花带。只改焦距，区域不换，花瓣仍应切回近景模型。
   const sweep=await page.evaluate(()=>{
    const {viewer,camera}=art.session(),zones=viewer.context.zones
    const p={...camera(),x:-172,y:1.65,z:-133,ground:true}
    return [64,7,64].map(fov=>{
     zones.update({...p,fov})
     let near=0,far=0,triangles=0
     viewer.model.traverse(o=>{
      const level=o.userData.flower
      if(!level)return
      if(o.geometry===level.near)near++
      else if(o.geometry===level.far)far++
      triangles+=o.geometry.attributes.position.count/3*o.count
     })
     return {near,far,triangles}
    })
   })
   assert(sweep[0].far>0&&sweep[1].far===0&&sweep[1].near>sweep[0].near)
   assert(sweep[1].triangles>sweep[0].triangles)
   assert.equal(sweep[2].near+sweep[2].far,sweep[0].near+sweep[0].far)
   assert(sweep[2].far>0)
   console.log('flower detail',sweep)
  }
  let b=await page.evaluate(()=>art.session().w.buildings.filter(o=>o.levels.length>=3).map(b=>b.id))
  let room=0
  for(let a of [...b,...b]){
    // 图书馆的专用房间独立建模，三层仅有走廊。用二层 F204 检查室内实体和定位。
    if(a==='dining')await call('jump',a,2,1)
    else if(a==='library')await call('jump',a,2,4)
    else await call('jump',a,3,2)
    let current=await sample(id+'/'+a)
    if(a==='dining'){
      const place=await page.evaluate(()=>{
       const {inspectFloor,w,foot}=art.session(),p=inspectFloor(w,foot.x,foot.z,foot.level)
       return [p?.b.id,p?.f,p?.r?.label]
      })
      assert.deepEqual(place,['dining',1,'小卖部'])
      assert(current.draw>0&&current.loaded>0&&current.loaded<current.total&&current.ground)
    }else if(a==='library'){
      const place=await page.evaluate(()=>{
       const {inspectFloor,w,foot}=art.session()
       const p=inspectFloor(w,foot.x,foot.z,foot.level)
       return [p?.b.id,p?.f,p?.r?.ref,p?.r?.label]
      })
      assert.deepEqual(place,['library',1,'F204','团委学生会'])
      assert(current.draw>0&&current.loaded>0&&current.loaded<current.total&&current.ground)
    }else if(a==='lab1'||a==='lab2'){
      const place=await page.evaluate(()=>{
       const {inspectFloor,w,foot}=art.session(),p=inspectFloor(w,foot.x,foot.z,foot.level)
       return [p?.b.id,p?.f,p?.r?.kind]
      })
      assert.deepEqual(place,[a,2,'L'])
      assert(current.draw>0&&current.loaded>0&&current.loaded<current.total&&current.ground)
    }else assert(current.active>0&&current.active<current.possible)
    room++
    if(room===b.length){await page.keyboard.press('h');await shot('zones_'+id);await page.keyboard.press('h')}
  }
  await call('jump',id==='old'?'track':'main')
  let far=await sample(id+'/returned')
  assert(far.active<=gate.active)
 }
 assert.deepEqual(issues,[])
 console.log('PASS switch both ways, distant objects released, nearby classrooms attached')
},{width:964,height:618}).catch(e=>{console.error(e);process.exitCode=1})
