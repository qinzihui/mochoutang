const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'yong')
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
 await p.goto(require('url').pathToFileURL(path.resolve('tianjin.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const jump=async ms=>p.evaluate(async ms=>{
  window.jump=ms;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
  return worldState().state
 },ms)
 const save=async name=>{await p.waitForTimeout(450);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})}
 assert.equal((await jump(0)).preset,'yong')
 await save('start')
 await p.tap('#map');await p.locator('#regions button').nth(5).tap()
 await save('map')
 await p.locator('.pin[aria-label="前往上阳宫"]').tap()
 await p.waitForFunction(()=>worldState().areas.includes('shangyang')&&Shangyang.oriole)
 await save('court')
 await p.tap('#followBird')
 await jump(3600);await save('branch')
 await jump(5300);await save('pick')
 await p.tap('#pauseFilm')
 assert(Math.abs((await jump(2000)).followTime-143.9)<.001)
 await p.tap('#pauseFilm')
 await jump(1200);await save('flower')
 await jump(5600);await save('soar')
 await jump(10500);await save('over')
 await p.tap('#leaveFilm')
 const s=await jump(0)
 assert.equal(s.view.mode,2);assert.equal(s.followTime,null)
 assert(Math.abs(135+(s.clock-s.birdEpoch)%42-161.2)<.01)
 await p.setViewportSize({width:960,height:576})
 await p.tap('#poems');await p.tap('#restore');await p.tap('#map')
 await p.fill('#findStop','堤西柳径');await p.locator('#stops button:visible').first().tap()
 await p.tap('#map');await p.selectOption('#pace','12');await p.tap('#west')
 assert(await p.evaluate(()=>worldState().trip))
 await save('ride')
 const stats=await p.evaluate(async()=>{
  let lowest=300,highest=0,bridge=false
  for(let i=0;i<230&&worldState().trip;i++){
   window.jump=130
   await new Promise(requestAnimationFrame)
   const {view}=worldState().state
   lowest=Math.min(lowest,view.point.y);highest=Math.max(highest,view.point.y)
   if(Math.hypot(view.point.x,view.point.z)<8)bridge=true
   if(!view.mounted)throw Error('Dismounted on west road')
  }
  const {state,trip}=worldState()
  return {lowest,highest,bridge,trip,place:Shangyang.name(state.view.point),date:state.calendar.date}
 })
 console.log(stats)
 assert(stats.lowest>127.4&&stats.highest<138&&stats.bridge&&!stats.trip&&stats.place==='上阳宫')
 await save('arrival')
 await p.tap('#map')
 assert.equal(await p.locator('#regions [aria-pressed=true]').textContent(),'上阳宫')
 await p.tap('#west')
 assert(await p.evaluate(()=>worldState().trip))
 await p.tap('#trip')
 assert(!await p.evaluate(()=>worldState().trip))
 await p.setViewportSize({width:1280,height:768})
 await p.tap('#poems');await p.tap('#restore');await save('bridge')
 await p.tap('#followBird');await jump(10000);await save('beak')
 await jump(9100);await save('fly')
 assert.deepEqual(errors,[])
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
