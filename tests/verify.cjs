// Run with Playwright available on NODE_PATH and Chrome installed.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const base='http://mochoutang.test/'
async function verify(){
 const browser=await chromium.launch({channel:'chrome'})
 const errors=[],loads=[]
 try{
  const p=await browser.newPage({viewport:{width:1280,height:760}})
  // Serve the unmodified local checkout as same-origin HTTP resources in Chrome.
  await p.route(base+'**',route=>{
   const file=path.resolve(root,'.'+new URL(route.request().url()).pathname)
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404})
   return route.fulfill({path:file})
  })
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>loads.push(r.url()))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  const click=q=>p.locator(q).click({timeout:5000})
  const snap=async name=>{
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:94})
  }
  await p.goto(base+'index.html')
  assert(!loads.some(u=>/height.js|three.r160|luoqiao.html/.test(u)))
  await snap('study')
  await click('#marks button:first-child')
  await p.frameLocator('#trip iframe').locator('#loading').waitFor({state:'hidden'})
  await p.waitForTimeout(1200)
  assert.equal(await p.frameLocator('#trip iframe').locator('#msg').isVisible(),false)
  await snap('winter-final')
  await click('#back')
  assert.equal(await p.locator('#trip iframe').getAttribute('src'),'about:blank')
  await click('#marks button:last-child')
  await p.waitForSelector('#cover')
  await snap('entry')
  await click('[data-enter=free]')
  await p.waitForTimeout(1200)
  const input=async(id,v)=>p.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
  const read=async()=>{await p.waitForTimeout(1250);return p.evaluate(()=>window.stats)}
  await input('season',.19)
  const a=await read();await snap('early')
  await input('season',.72)
  const b=await read();await snap('spring')
  await click('#switch')
  const c=await read()
  for(const cam of [b,c]){
    for(const attr of ['position','direction','fov'])assert.deepEqual(cam[attr],a[attr])
  }
  assert.equal(a.season,.19);assert.equal(b.season,.72);assert.notEqual(b.era,c.era)
  console.log('Same view',a.position,a.direction,a.fov,a.season,b.season,c.era)
  await click('#ride');await click('#wander')
  const riding=await read();await snap('ride')
  const advanced=await read();assert(advanced.position[0]<riding.position[0])
  await click('#ride');await click('#mode');await click('#mode')
  assert.equal(await p.locator('#mode').innerText(),'飞行')
  await click('#tour');await p.waitForTimeout(680)
  await p.mouse.move(411,245);await p.mouse.down();await p.mouse.move(635,265,{steps:5});await p.mouse.up()
  assert.equal(await p.locator('#tour').innerText(),'观赏')
  await click('#switch')
  for(const [i,name] of [[1,'bridge'],[4,'birds'],[5,'sunset'],[6,'map']]){
   await click('#map');await click('#stops button:nth-child('+i+')')
   await read();await snap(name)
  }
  const trail=await p.evaluate(()=>{
   const heights=[]
   for(let v=0;v<=110;v+=.5)heights.push(133.55)
   for(let u=0;u<=243;u+=.5)heights.push(Pond.height(u,Pond.path(u)))
   return {min:Math.min(...heights),maxStep:Math.max(...heights.slice(1).map((h,i)=>Math.abs(h-heights[i])))}
  })
  console.log('bridge to trail',trail)
  assert(trail.min>127.48&&trail.maxStep<.35)
  await click('#map');await click('#stops button:nth-child(2)')
  await click('#more')
  for(let i=0;i<4;i++)await p.selectOption('#quality',{index:i})
  const seconds=Number(process.env.SECONDS_TEST||30)
  await p.selectOption('#seconds',String(seconds))
  const start=Date.now()
  await click('#play')
  await p.waitForFunction(()=>Number(document.getElementById('season').value)>=.999,null,{timeout:seconds*1000+15000})
  const end=await read();assert.equal(end.season,1)
  console.log('growth',seconds,(Date.now()-start)/1000,end.position,end.season)
  await p.goto(base+'tide.html')
  await p.waitForTimeout(2400);await snap('tide')
  console.log('tide',await p.title())
  console.log('errors',errors);assert.equal(errors.length,0)
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
