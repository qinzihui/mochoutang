const base=require('url').pathToFileURL(__dirname+'/../').href
const run=require('./browser.cjs')
;(async()=>{
for(let mobile of [false,true])await run(async p=>{
 console.log('browser',p.context().browser().version())
 await p.goto(base+'weiwang.html')
 await p.waitForSelector('#cover',{timeout:10000})
 const click=s=>p.locator(s).click()
 await click('[data-enter=wei]')
 async function bench(name){
 await p.waitForTimeout(2300)
 const {fps,p95,ms,stats}=await p.evaluate(async()=>{
 let arr=[],t=performance.now(),a=t
 while(a-t<6000){await new Promise(requestAnimationFrame);const b=performance.now();arr.push(b-a);a=b}
 return {fps:arr.length*1000/(a-t),ms:a-t,p95:arr.sort((a,b)=>a-b)[Math.floor(arr.length*.95)],stats:window.stats}})
 console.log(name,fps,p95,ms,stats.pixel,stats.tri)
 await p.screenshot({path:require('path').join(process.env.SHOTS||'.','')+require('path').sep+name+'.jpg',quality:94})
 }
 await bench(mobile?'portrait':'desktop')
 if(mobile){await p.setViewportSize({width:844,height:390});await bench('landscape')
 await click('#more');await p.screenshot({path:require('path').join(process.env.SHOTS||'.','wide-panel.jpg')})
 }else{
 await click('#switch');await bench('cold')
 await click('#ride');await click('#wander');await bench('riding')
 await click('#wander');await click('#mode');await p.waitForTimeout(1600);await p.screenshot({path:require('path').join(process.env.SHOTS||'.','third.jpg')})
 }
},mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})
})()
