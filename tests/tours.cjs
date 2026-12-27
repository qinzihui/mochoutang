const assert=require('node:assert/strict'),path=require('node:path')
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-360))})
 await p.addInitScript(()=>{
  const frame=requestAnimationFrame.bind(window)
  let prior=-1,t=1000
  window.requestAnimationFrame=cb=>frame(ts=>{if(ts!==prior){prior=ts;t+=1000}cb(t)})
 })
 await p.goto(require('url').pathToFileURL(__dirname+'/../luoqiao.html').href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>4)
 for(const id of await p.evaluate(()=>Object.keys(presets))){
  const [count,frames]=await p.evaluate(id=>[presets[id].lines.length,presets[id].shots.at(-1)[0]+5],id)
  const result=await p.evaluate(async id=>{
   const $=id=>document.getElementById(id)
   $('poetry').value=id;$('poetry').dispatchEvent(new Event('input'));$('tour').click()
   const subtitles=new Set(),frame=worldState().frame
   for(let i=0;i<presets[id].shots.at(-1)[0]+5;i++){
    await new Promise(requestAnimationFrame)
    if($('line').textContent)subtitles.add($('line').textContent)
    const {view}=worldState().state
    if(view.point.y<124||view.point.y>300)throw Error('Camera outside shot elevations '+view.point.y)
    if(!Number.isFinite(view.yaw+view.pitch+view.point.y))throw Error('Non-finite camera')
   }
   return [subtitles.size,worldState().frame-frame,worldState().state.view.mode]
  },id)
  console.log(id,result);assert.deepEqual(result,[count,frames,2])
 }
 assert.deepEqual(errors,[])
},{viewport:{width:640,height:400},hasTouch:true,isMobile:true}).catch(e=>{console.error(e);process.exitCode=1})
