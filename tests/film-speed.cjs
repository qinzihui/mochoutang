const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'film-speed')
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
 await p.goto(require('url').pathToFileURL(path.resolve('shangyang.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const jump=async ms=>p.evaluate(async ms=>{
  window.jump=ms;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
  return worldState().state
 },ms)
 const save=async name=>{await p.waitForTimeout(450);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})}
 assert.equal((await jump(0)).preset,'bai-shangyang')

 const $=id=>p.locator('#'+id)
 const click=id=>p.evaluate(id=>document.getElementById(id).click(),id)
 await click('tour')
 let clock=0
 const step=async (dt,r=1)=>{
  const s=await jump(dt*1000)
  clock+=dt*r
  assert(Math.abs(clock-s.clock)<.001,clock+' vs '+s.clock)
  return s
 }
 for(const r of [.25,.5,.75,1,1.25,1.5,2,3,4,8]){
  await $('filmRate').selectOption(String(r))
  await step(1,r)
 }
 await $('pauseFilm').click()
 await step(1,0)
 await $('filmRate').selectOption('2')
 await step(1,0)
 await $('pauseFilm').click()
 await step(1,2)
 await $('filmRate').selectOption('1')
 await step(79.94-clock)
 await save('rain')
 await step(.06)
 assert(Number(await $('veil').evaluate(el=>el.style.opacity))>.98)
 await step(.64)
 assert(Math.abs(Number(await $('veil').evaluate(el=>el.style.opacity))-.5)<.02)
 await save('mix')
 await step(.36)
 await p.waitForFunction(()=>Shangyang.chamber)
 let previous,delta=0
 for(let t=81;t<=124;t+=.25){
  const s=await step(t-clock)
  if(t<124){
   if(t>=81.5)assert.equal(await $('veil').evaluate(el=>Number(el.style.opacity)),0)
   if(previous)for(const field of ['maple','gold','peach'])delta=Math.max(delta,Math.abs(previous.plants[field]-s.plants[field]))
   previous=s
  }
  if([81,83,85,88,90,93,95,98,100,112,117,119,122,124].includes(t))await save('time'+t)
  if(t===93){
   await click('pauseFilm')
   const frozen=await step(1,0)
   assert.equal(frozen.memory.snow,s.memory.snow)
   assert.equal(frozen.plants.maple,s.plants.maple)
   await click('pauseFilm')
  }
 }
 assert(delta>0&&delta<.15,delta)
 for(const width of [320,375,390,430,844]){
  await p.setViewportSize({width,height:width===844?390:760})
  const available=await p.evaluate(()=>['chapter','filmRate','pauseFilm','listenFilm','leaveFilm'].every(id=>{
   const b=document.getElementById(id),r=b.getBoundingClientRect()
   return r.left>0&&r.right<innerWidth&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5))
  }))
  assert(available,'toolbar '+width)
  await save('speed'+width)
 }
 await $('filmRate').selectOption('4')
 await $('leaveFilm').click()
 assert.equal((await step(1)).rate,1)
 await p.evaluate(()=>{const el=document.getElementById('poetry');el.value='meng';el.dispatchEvent(new Event('input'))})
 await click('tour');clock=0
 await step(1,4)
 await $('filmRate').selectOption('1')
 await step(1)
 console.log('Film speed, pause, handoff, seasons and toolbar OK, max 250ms change',delta)
 assert.deepEqual(errors,[])
},{viewport:{width:1120,height:672},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
