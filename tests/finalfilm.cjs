const base=require('url').pathToFileURL(__dirname+'/../').href
require('./browser.cjs')(async p=>{
 await p.goto(base+'weiwang.html')
 await p.waitForSelector('#wait',{state:'hidden'})
 for(let [i,marks] of [[1,[10,30,50,75,94,103,114]],[2,[10,30,50,70,92,116]]]){
 await p.evaluate(id=>{document.getElementById('poetry').value=id;document.getElementById('tour').click()},i===1?'bai':'wei')
 const t=Date.now()
 for(let a of marks){
 await p.waitForTimeout(Math.max(1,t+1000*a-Date.now()))
 console.log(i,a,await p.locator('#line').textContent(),await p.evaluate(()=>window.stats.fps))
 await p.screenshot({path:require('path').join(process.env.SHOTS||'.','film')+i+'-'+a+'.jpg',quality:90})}
 await p.waitForFunction(()=>document.querySelector('#tour').textContent==='观赏路线',null,{timeout:45000})
 console.log('finished',(Date.now()-t)/1000)
 await p.reload();await p.waitForFunction(()=>window.worldState&&worldState().frame>3)
 }
},{viewport:{width:800,height:480}})
