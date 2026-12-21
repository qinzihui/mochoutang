const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'qiusi')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-300))})
 await p.addInitScript(()=>{
  const frame=requestAnimationFrame.bind(window)
  let prior=-1,t=1000
  window.jump=0
  window.requestAnimationFrame=cb=>frame(ts=>{if(ts!==prior){prior=ts;t+=window.jump;window.jump=0}cb(t)})
 })
 await p.goto(require('url').pathToFileURL(path.resolve('qiusi.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const jump=async ms=>p.evaluate(async ms=>{
  window.jump=ms;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
  return worldState().state
 },ms)
 const save=async name=>{await p.waitForTimeout(450);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})}
 assert.equal((await jump(0)).preset,'zhang')
 await save('start')
 await p.tap('#map')
 await p.fill('#findStop','秋思寄书')
 await save('map')
 await p.locator('#stops button:visible').first().tap()
 await p.waitForFunction(()=>worldState().areas.includes('northMarket')&&NorthMarket.letter)
 await save('desk')
 await p.tap('#poems');await p.tap('#tour')
 let t=0
 for(const [name,time] of Object.entries({lane:14,write:25,fold:35,give:45.5,walk:55,open:67,read:75})){
  const s=await jump((time-t)*1000);t=time
  assert(Math.abs(s.clock-t)<.01)
  await save(name)
  if(name==='open'){
   await p.tap('#pauseFilm')
   assert.equal((await jump(2000)).clock,s.clock)
   await p.tap('#pauseFilm')
  }
 }
 await p.tap('#leaveFilm')
 await p.evaluate(()=>{
  const d=document.getElementById('dateInput');d.value='0824-12-25';d.dispatchEvent(new Event('change'))
 })
 const s=await jump(2400)
 console.log('Winter',s.calendar.date,s.memory.snow)
 assert(s.memory.snow>.01)
 await save('winter')
 const weather=async type=>p.evaluate(type=>{
  const w=document.getElementById('weather')
  w.value=type;w.dispatchEvent(new Event('input'))
 },type)
 await weather('雪')
 const snowy=await jump(2250)
 assert(snowy.memory.snow>1&&snowy.air.type==='雪')
 assert.deepEqual(snowy.view.point,s.view.point)
 assert(await p.evaluate(()=>!NorthMarket.blocked(-56+18.75,-166-6)&&NorthMarket.blocked(-56+11,-166-6)))
 assert.deepEqual(errors,[])
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
