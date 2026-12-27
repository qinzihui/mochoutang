const mobile=process.argv[3]==='mobile'
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'court')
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

 await p.waitForFunction(()=>Shangyang.chamber&&worldState().areas.includes('shangyang'),null,{timeout:15000})
 await save('start')
 await p.click('#map')
 await save('map')
 await p.locator('#stops button').nth(45).click()
 await jump(0)
 await save('porch')
 await p.keyboard.down('w')
 for(let i=0;i<48;i++)await jump(125)
 await p.keyboard.up('w')
 const pos=(await jump(0)).view.point
 assert.equal(await p.evaluate(p=>Shangyang.name(p),pos),'上阳东院')
 console.log('Walk from porch',pos)
 await save('entry')
 await p.click('#poems')
 await p.locator('#tour').scrollIntoViewIfNeeded()
 await save('poem')
 await p.click('#restore')
 await jump(0)
 await p.evaluate(()=>document.getElementById('tour').click())
 let prev=0,fixed
 const cover=async t=>{
  await p.evaluate(()=>document.getElementById('hud').hidden=true)
  await save('clean'+t)
  await p.evaluate(()=>document.getElementById('hud').hidden=false)
 }
 for(const t of (mobile?[18,32,68,87,129,151,180]:[5,17,30,42,53,60,68,74,78,82,87,92,97,108,121,129,140,151,162,173,180])){
  const s=await jump((t-prev)*1000);prev=t
  assert(Math.abs(s.clock-t)<.01)
  if(t>=80&&t<124){
   fixed??=s.view.point
   assert.deepEqual(fixed,s.view.point)
  }
  if(t===68){
   assert.equal(s.weather,'雨')
   await p.evaluate(()=>document.getElementById('pauseFilm').click())
   assert.equal((await jump(1600)).clock,t)
   await p.evaluate(()=>document.getElementById('pauseFilm').click())
  }
  if(t===97)assert(s.memory.snow>1)
  if(t===30||t===68)assert.equal(s.calendar.year,755)
  if(t===129)assert.equal(s.calendar.year,799)
  await save('t'+t)
  if(!mobile&&[30,53,68,82,87,92,97,129,151,162,180].includes(t))await cover(t)
 }
 const end=await jump(4600)
 assert.equal(end.epoch,null)
 assert.equal(end.weather,'自动')
 assert.equal(end.view.mode,2)
 await p.evaluate(()=>document.getElementById('tour').click())
 const rainy=await jump(68000)
 await p.evaluate(()=>document.getElementById('leaveFilm').click())
 const resume=await jump(0)
 assert.equal(resume.epoch,null)
 assert.equal(resume.calendar.year,755)
 assert.deepEqual(resume.view.point,rainy.view.point)
 assert(await p.evaluate(()=>{
  const {U,V,room,blocked}=Shangyang
  for(let i=-1;i<=10;i+=.05)if(blocked(U+room.x-3.1,V+room.z+i))return false
  return blocked(U+room.x,V+room.z+4)
 }))
 console.log('184 s, pause, fixed seasons, release, doorway OK')
 assert.deepEqual(errors,[])
},mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:672}}).catch(e=>{console.error(e);process.exitCode=1})
