const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'streets')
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


 await p.evaluate(()=>{
  const views=[
   [[-1154,441,225],[-1130,527,128]],
   [[5100,41,238],[5100,183,128]],
   [[-1679,338,174],[-1708,311,141]],
   [[-1727,305,145],[-1708,314,141]],
   [[-1420,462,239],[-1540,320,131]],
   [[0,200,151],[0,110,139]],
   [[-16,-162,139],[-54,-164,136]],
   [[100,380,316],[480,625,133]],
   [[-90,200,179],[0,99,136]]
  ]
  const film=presets.yong
  film.date='0834-10-09';film.time='15:20:00';film.minutes=null
  film.shots=views.map(([a,b],i)=>[15*(i+1),a,a,b,54,54])
  document.getElementById('tour').click()
  document.getElementById('hud').hidden=true
 })
 for(const [i,name] of ['bank','east','palace','gallery','west','bridge','street','wards','snow'].entries()){
  if(name==='snow')await p.evaluate(()=>{
   const d=document.getElementById('dateInput');d.value='0834-12-25';d.dispatchEvent(new Event('change'))
  })
  const state=await jump(i?15000:7500)
  if(name==='snow')assert(state.memory.snow>1)
  if(name==='palace')await p.waitForFunction(()=>Shangyang.build)
  await save(name)
 }
 assert.deepEqual(errors,[])
},{viewport:{width:960,height:576}}).catch(e=>{console.error(e);process.exitCode=1})
