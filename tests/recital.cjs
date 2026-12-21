const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'recital')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-240))})
 await p.addInitScript(()=>{
  const frame=requestAnimationFrame.bind(window)
  let prev=-1,t=1000
  window.jump=0
  window.requestAnimationFrame=cb=>frame(ts=>{if(ts!==prev){prev=ts;t+=window.jump;window.jump=0}cb(t)})
 })
 await p.goto(require('url').pathToFileURL(path.resolve('luoqiao.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>6)
 const capture=async name=>p.screenshot({path:path.join(dir,name+'.jpg'),quality:94})
 for(const id of process.argv.slice(3)){
  await p.evaluate(id=>{
   const el=document.querySelector('#poetry')
   el.value=id;el.dispatchEvent(new Event('input'));document.querySelector('#tour').click()
  },id)
  for(let i=0;i<(id==='yong'?12:8);i++){
   const view=await p.evaluate(async i=>{
    const dt=worldState().state.preset==='zhang'?10000:15000
    window.jump=i?dt:dt*.55
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
    return worldState().state.view
   },i)
   assert(view.point.y>120&&view.point.y<400)
   await p.waitForTimeout(i===0?2600:400)
   await capture(id+i)
  }
  await p.evaluate(()=>document.querySelector('#leaveFilm').click())
  console.log(id,'OK')
 }
 assert.deepEqual(errors,[])
},{viewport:{width:960,height:576}}).catch(e=>{console.error(e);process.exitCode=1})
