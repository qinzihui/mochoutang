const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'longmen','ride')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-260))})
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href+'#spring')
 await p.waitForFunction(()=>window.worldState&&worldState().frame>4)
 const state=()=>p.evaluate(()=>worldState()),a=await state()
 await p.evaluate(()=>{
  document.getElementById('map').click()
  const el=document.getElementById('pace');el.value='12'
  document.getElementById('south').click()
  const ids=worldState()
  let prev=ids.state.view.point
  window.rideLog={n:0,max:0,grade:0,blocked:0,off:0}
  function sample(){
   const b=worldState(),pt=b.state.view.point,dist=Math.hypot(pt.x-prev.x,pt.z-prev.z)
   rideLog.max=Math.max(rideLog.max,dist);rideLog.n++
   if(dist>0)rideLog.grade=Math.max(rideLog.grade,Math.abs(pt.y-prev.y)/dist)
   if(Longmen.blocked(pt.x,pt.z))rideLog.blocked++
   if(!b.mounted||['camera','scene','terrain','city'].some(k=>b[k]!==ids[k]))rideLog.off++
   prev=pt
   if(b.trip)requestAnimationFrame(sample)
  }
  sample()
 })
 await p.keyboard.down('Shift')
 for(const [z,name] of [[160,'dike'],[3490,'gate'],[7450,'road'],[11800,'river'],[12400,'cave'],[13400,'last']]){
  await p.waitForFunction(z=>worldState().state.view.point.z>=z||!worldState().trip,z,{timeout:180000})
  const x=await state()
  console.log(name,x.state.view.point,x.areas,x.remaining)
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})
 }
 await p.waitForFunction(()=>!worldState().trip,null,{timeout:60000})
 await p.keyboard.up('Shift')
 const b=await state(),log=await p.evaluate(()=>rideLog)
 console.log('arrived',b.state.view.point,log)
 await p.waitForTimeout(490)
 await p.screenshot({path:path.join(dir,'arrived.jpg'),quality:93})
 assert.ok(a.state.view.point.z<160&&b.state.view.point.z===13508&&b.mounted)
 assert.equal(log.off,0);assert.equal(log.blocked,0);assert.ok(log.max<21&&log.n>655)
 assert.deepEqual(errors,[])
},{viewport:{width:688,height:395},hasTouch:true,isMobile:true}).catch(e=>{console.error(e);process.exitCode=1})
