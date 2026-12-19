const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:760}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(pathToFileURL(path.resolve(__dirname,'../weiwang.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>4)
 await p.waitForTimeout(1500)
 await p.click('#walkToBridge')
 await p.keyboard.down('Shift')
 let timings=await p.evaluate(async()=>{
   const rows=[]
   let prev=performance.now(),start=prev
   for(let k=0;k<5;k++){
    const a=[],t0=prev
    while(prev<t0+2400){
      await new Promise(requestAnimationFrame)
      let t=performance.now()
      a.push(t-prev);prev=t
    }
    a.sort((a,b)=>a-b)
    rows.push([Math.round(worldState().uv[0]),a.length*1000/(prev-t0),a[Math.floor(a.length*.95)],a.at(-1),stats.pixel,stats.tri,stats.geometries,performance.memory?.usedJSHeapSize/1e6].map(v=>+v.toFixed(2)))
   }
   return rows
 })
 console.log('u / fps / p95 / max / dpr / tri / geo / jsMB',timings)
 }finally{await b.close()}
})()
