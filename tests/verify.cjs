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
  if(process.env.SHOTS)fs.mkdirSync(process.env.SHOTS,{recursive:true})
  const snap=async name=>{
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:94})
  }
  await p.goto(base+'index.html')
  assert(!loads.some(u=>/height.js|three.r160|luoqiao.html/.test(u)))
  await snap('study')
  await click('#marks button:first-child')
  const ready=()=>p.waitForFunction(()=>window.worldState&&worldState().frame>4)
  await ready()
  // State mutations are applied to the camera by the next animation frame.
  const read=async()=>{
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   return p.evaluate(()=>worldState())
  }
  assert.equal((await read()).state.preset,'meng')
  await snap('winter-final')
  await click('#more');await click('details:nth-child(10) summary');await click('a[href="index.html"]')
  await p.waitForSelector('#marks')
  await click('#marks button:last-child');await ready()
  const start=await read()
  assert.equal(start.state.preset,'wei');assert(!start.night)
  const input=async(id,v)=>p.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
  const panel=async i=>{await click('#more');await click('details:nth-child('+i+') summary')}
  const unchanged=async before=>{
   const after=await read()
   for(const k of ['scene','city','camera','terrain','mounted','observing','uv','y'])assert.deepEqual(after[k],before[k],k)
   for(const k of ['yaw','pitch','fov','mode'])assert.deepEqual(after.state.view[k],before.state.view[k],k)
   return after
  }
  await click('#ride')
  const horse=await read();assert(horse.mounted)
  await input('day',295);const autumn=await unchanged(horse);assert.equal(autumn.state.calendar.doy,295)
  await snap('autumn-ride')
  await click('#ride');await click('#mode');await click('#mode')
  const flying=await read();assert.equal(flying.state.view.mode,2)
  await input('clock','02:02:04');assert((await unchanged(flying)).night)
  await p.keyboard.down('e');await read();await p.keyboard.up('e')
  assert((await read()).y>flying.y)
  await click('#peaks')
  const lens=await read();assert(lens.observing)
  await input('weather','雷雨');const storm=await unchanged(lens);assert.equal(storm.state.air.type,'雷雨')
  await input('cloud',.8);await input('moonAz',130);await input('moonAlt',32);await input('phase',91)
  await input('sunAlt',32)
  const free=await unchanged(storm)
  assert.equal(free.state.sky.moon.az,130);assert.equal(free.state.sky.sun.alt,32);assert.equal(free.state.sky.phase,.91)
  await panel(4);await click('#natural');await click('#close');assert.equal((await read()).state.free,null)
  await p.keyboard.press('p');assert(await p.locator('#hud').isHidden())
  await p.keyboard.press('h');assert(await p.locator('#hud').isVisible());assert((await read()).state.view.photo)
  const dl=p.waitForEvent('download',{timeout:5000})
  await panel(8);await click('#shot');console.log('Photo',(await dl).suggestedFilename());await click('#close')
  await p.keyboard.press('p')
  await click('#pause')
  const saved=await read()
  await panel(7);await p.selectOption('#poetry','meng');await click('#visit')
  const moved=await read()
  assert.equal(saved.state.time,moved.state.time);assert.equal(moved.state.weather,'雷雨')
  assert.equal(moved.state.preset,'wei');assert(Math.abs(moved.uv[0]-8.2)<.01)
  await panel(7);await p.selectOption('#poetry','bai');await click('#restore')
  const bai=await read();assert(bai.mounted&&bai.walking&&bai.state.preset==='bai')
  await snap('bai');assert((await read()).uv[0]<bai.uv[0])
  await panel(7);await click('#tour');await p.waitForTimeout(550)
  await p.mouse.move(420,245);await p.mouse.down();await p.mouse.move(635,265,{steps:5});await p.mouse.up()
  assert.equal((await read()).state.view.mode,2)
  const trail=await p.evaluate(()=>{
   const heights=[]
   for(let v=0;v<=110;v+=.5)heights.push(133.55)
   for(let u=0;u<=243;u+=.5)heights.push(Pond.height(u,Pond.path(u)))
   return {min:Math.min(...heights),maxStep:Math.max(...heights.slice(1).map((h,i)=>Math.abs(h-heights[i])))}
  })
  console.log('bridge to trail',trail)
  assert(trail.min>127.48&&trail.maxStep<.35)
  await click('#map');await click('#stops button:nth-child(2)')
  await panel(8)
  for(let i of [0,2,1]){await p.selectOption('#quality',{index:i});assert.equal((await read()).state.quality,i)}
  await click('#close');await click('#time')
  for(const id of ['rise','noon','set','midnight']){
   await click('#'+id);const s=(await read()).state
   assert(Math.abs(s.calendar.seconds-(s.events[id]||0))<3)
  }
  await p.selectOption('#seconds','30');await click('#play')
  const date=(await read()).state.time;await p.waitForTimeout(1550);assert((await read()).state.time-date>86400*8)
  await p.goto(base+'tide.html')
  await p.waitForTimeout(2400);await snap('tide')
  console.log('tide',await p.title())
  console.log('errors',errors);assert.equal(errors.length,0)
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
