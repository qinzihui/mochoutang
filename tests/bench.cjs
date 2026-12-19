const base=require('url').pathToFileURL(__dirname+'/../').href
const run=require('./browser.cjs')
;(async()=>{
for(let mobile of [false,true])await run(async p=>{
 console.log('browser',p.context().browser().version())
 await p.goto(base+'weiwang.html')
 const click=s=>p.locator(s).click()
 await p.waitForFunction(()=>window.worldState&&worldState().frame>4)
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
 await p.evaluate(()=>{const d=document.getElementById('day');d.value=48;d.dispatchEvent(new Event('input'))});await bench('cold')
 await click('#ride');await p.evaluate(()=>document.getElementById('wander').click());await bench('riding')
 await p.evaluate(()=>document.getElementById('wander').click());await click('#mode');await p.waitForTimeout(1600);await p.screenshot({path:require('path').join(process.env.SHOTS||'.','third.jpg')})
 }
},mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})
})()
