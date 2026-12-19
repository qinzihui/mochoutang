// Walk from Wei's dike to Tianjin Bridge and back via the shared night controls.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
async function verify(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:760}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
  const snap=async name=>{
   if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:94})
  }
  const click=q=>p.locator(q).click({timeout:7000})
  const state=()=>p.evaluate(()=>worldState())
  await p.goto(pathToFileURL(path.join(__dirname,'../weiwang.html')).href)
  await p.waitForFunction(()=>window.worldState&&worldState().frame>4)
  assert(p.url().endsWith('luoqiao.html#spring'))
  const start=await state()
  assert(start.willows>240)
  const same=s=>{for(const k of ['scene','camera','city','terrain'])assert.equal(s[k],start[k])}
  const input=async(k,v)=>p.locator('#'+k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v)
  await input('peak',51);await input('vis',220)
  await p.evaluate(()=>{
   const history=[]
   window.routeSamples=history
   requestAnimationFrame(function sample(){
    const {uv,y,walking}=worldState()
    if(walking)history.push([...uv,y])
    requestAnimationFrame(sample)
   })
  })
  const until=async condition=>p.waitForFunction(condition,null,{timeout:95000})
  await click('#walkToBridge');await p.keyboard.down('Shift')
  await until(()=>worldState().uv[0]<105);await snap('approach')
  await until(()=>worldState().uv[0]<3);await snap('turn')
  await until(()=>worldState().uv[1]<80);await snap('onbridge')
  await until(()=>!worldState().walking);await p.keyboard.up('Shift')
  const bridge=await state()
  same(bridge);assert(Math.hypot(...bridge.uv)<.05)
  console.log('Bridge',bridge.uv,bridge.y,start.willows)
  await click('#peaks');await p.waitForTimeout(1300);await snap('day-snow')
  await input('clock','21:14:00');await p.waitForTimeout(1400);await snap('night-snow')
  const s=await state();same(s);assert(s.night);assert.deepEqual(s.uv,bridge.uv)
  assert((await state()).state.memory.peak>45)
  await input('peak',0);await p.waitForTimeout(720);await snap('no-snow')
  await input('peak',51);await click('#mode')
  await click('#walkToBridge');await p.keyboard.down('Shift')
  await until(()=>worldState().uv[0]>120);await snap('backwalk')
  await until(()=>!worldState().walking);await p.keyboard.up('Shift')
  const end=await state();same(end);assert(Math.abs(end.uv[0]-243)<.1)
  const trail=await p.evaluate(()=>{
    const a=window.routeSamples
    const steps=a.slice(1).map(([u,v],i)=>Math.hypot(u-a[i][0],v-a[i][1]))
    return {frames:a.length,maxStep:Math.max(...steps),lowest:Math.min(...a.map(v=>v[2]))}
  })
  console.log('Return',end.uv,trail,errors)
  assert(trail.frames>500&&trail.maxStep<1.4&&trail.lowest>129)
  await click('#ride');await p.evaluate(()=>document.getElementById('wander').click())
  await p.waitForTimeout(600)
  assert((await state()).mounted&&(await state()).walking)
  await click('#walkToBridge');assert.equal((await state()).walking,false)
  await click('#ride');await click('#map');await click('#stops button:first-child');await click('#peaks')
  await click('#more');await click('details:nth-child(4) summary')
  await click('#profile');await snap('cross-section')
  assert(await p.locator('#graph').isVisible())
  same(await state());assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
