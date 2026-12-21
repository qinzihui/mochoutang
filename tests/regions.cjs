const assert=require('node:assert/strict'),path=require('node:path')
require('./browser.cjs')(async p=>{
 const errors=[],files=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>files.push(r.url()))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-360))})
 await p.addInitScript(()=>{
  const add=EventTarget.prototype.addEventListener
  window.installs={}
  EventTarget.prototype.addEventListener=function(k,...args){
   if(this===window||this===document||this.id==='view')installs[k]=(installs[k]||0)+1
   return add.call(this,k,...args)
  }
 })
 await p.goto(require('url').pathToFileURL(__dirname+'/../luoqiao.html').href+'?preset=bai')
 await p.waitForFunction(()=>window.worldState&&worldState().frame>8)
 assert.equal(await p.evaluate(()=>worldState().state.preset),'bai')
 const sizes=await p.evaluate(async()=>{
  const $=id=>document.getElementById(id)
  const waitFor=async ready=>{
   const start=performance.now()
   do{
    await new Promise(requestAnimationFrame)
    if(ready())return
   }while(performance.now()-start<15000)
   throw Error('Timed out loading regions '+worldState().areas+' at '+worldState().uv)
  }
  const cycle=async()=>{
   $('stops').children[42].click()
   await waitFor(()=>worldState().areas.includes('northMarket')&&NorthMarket.letter)
   if(!worldState().areas.includes('northMarket')||!NorthMarket.letter)throw Error('Street not loaded')
   $('stops').children[39].click()
   await waitFor(()=>worldState().areas.includes('shangyang')&&Shangyang.oriole)
   if(worldState().areas.includes('northMarket'))throw Error('Street still loaded')
   if(!worldState().areas.includes('shangyang'))throw Error('Palace not loaded')
   $('high').click()
   await new Promise(r=>setTimeout(r,420))
   $('stops').children[1].click()
   // stats is sampled only once a second. Require a frame from the returned scene.
   const returned=worldState().frame
   await waitFor(()=>window.stats?.frame>=returned+6)
   if(worldState().areas.includes('northMarket'))throw Error('Street still loaded at the dike')
   if(worldState().areas.includes('shangyang'))throw Error('Palace still loaded')
   return [stats.geometries,stats.textures,JSON.stringify(installs)]
  }
  const out=[]
  for(let i=0;i<5;i++)out.push(await cycle())
  return out
 })
 console.log('resource counts',sizes.map(a=>a.slice(0,2)))
 assert.equal(new Set(sizes.slice(1).map(t=>t[2])).size,1)
 assert.equal(new Set(sizes.slice(1).map(t=>t[1])).size,1)
 assert(Math.max(...sizes.map(t=>t[0]))-Math.min(...sizes.map(t=>t[0]))<15)
 assert.equal(files.filter(f=>f.includes('rocks.js')).length,1)
 assert.equal(files.filter(f=>f.includes('/shangyang/palace.js')).length,1)
 assert.equal(files.filter(f=>f.includes('/market/letter.js')).length,1)
 assert.deepEqual(errors,[])
},{viewport:{width:780,height:480}}).catch(e=>{console.error(e);process.exitCode=1})
