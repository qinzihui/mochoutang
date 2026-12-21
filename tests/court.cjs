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
 await p.goto(require('url').pathToFileURL(path.resolve('tianjin.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const jump=async ms=>p.evaluate(async ms=>{
  window.jump=ms;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
  return worldState().state
 },ms)
 const save=async name=>{await p.waitForTimeout(450);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})}
 assert.equal((await jump(0)).preset,'yong')

 const clearance=await p.evaluate(()=>{
  const {U,V,H,blocked,gate}=Shangyang
  let min=Infinity
  for(let t=146;t<170;t+=.025){
   const {pos}=Shangyang.bird(t)
   const [u,v]=local(pos.x,pos.z)
   if(Math.abs(v-V-gate.z)<7.5&&Math.abs(u-U)<13.5)min=Math.min(min,pos.y-H)
  }
  return {min,pass:[-2,0,2].every(x=>!blocked(U+x,V+gate.z)),
   solid:[-8,-3.6,3.6,8].every(x=>blocked(U+x,V+gate.z))&&blocked(U,V+9.62)}
 })
 console.log('Gate clearance',clearance)
 assert(Number.isFinite(clearance.min)&&clearance.min>14.4&&clearance.pass&&clearance.solid)
 await p.evaluate(()=>{
  const toCity=([x,z,h])=>[Shangyang.U+x,Shangyang.V+z,Shangyang.H+h]
  const views=[
   [[0,116,2.6],[0,87,5.3],43],[[16,105,3],[0,87,4.4],52],
   [[0,87,2.6],[0,0,10],58],[[0,16,5.1],[0,9,5.3],54],
   [[-2.1,12.3,4.44],[0,9.5,4.8],52]
  ]
  const film=presets.yong
  views.forEach(([a,b,f],i)=>film.shots[i]=[15*(i+1),toCity(a),toCity(a),toCity(b),f,f])
  document.getElementById('tour').click()
  document.getElementById('hud').hidden=true
 })
 let t=0
 for(const [name,time] of Object.entries({gate:7,side:22,ride:37,doors:52,brass:67,rest:139,pluck:143.75,flower:145.34,fly:151.2,ridge:158.89,river:160.3})){
  const s=await jump((time-t)*1000);t=time
  assert(Math.abs(s.followTime-t)<.01)
  if(name==='gate')await p.waitForFunction(()=>Shangyang.oriole&&worldState().areas.includes('shangyang'))
  await save(name)
 }
 assert.deepEqual(errors,[])
},{viewport:{width:1120,height:672}}).catch(e=>{console.error(e);process.exitCode=1})
