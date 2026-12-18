// Chrome, fixed route stops and paused seasonal controls. SHOTS points outside the app.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'art')
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:648}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'&&errors.length<3){errors.push(m.text());console.error(m.text().slice(-1400))}})
  p.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
  await p.goto(pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href+'#spring')
  const click=s=>p.locator(s).click({timeout:9000})
  await click('[data-enter=wei]');await p.keyboard.press('Space')
  const setQ=async i=>p.locator('#quality').evaluate((el,i)=>{el.selectedIndex=i;el.dispatchEvent(new Event('change'))},i)
  const n=await p.locator('#quality option').count()
  await setQ(n-2)
  const snap=async name=>{
    await p.waitForTimeout(680)
    await p.keyboard.press('h');await p.waitForTimeout(300)
    await p.screenshot({path:path.join(dir,name+'.jpg'),quality:94})
    await p.keyboard.press('h')
  }
  await snap('path')
  await p.waitForTimeout(1550)
  const info=await p.evaluate(async()=>{
    const gl=document.getElementById('view').getContext('webgl2')
    let a=[],start=performance.now(),t=start
    while(t-start<3500){await new Promise(requestAnimationFrame);let now=performance.now();a.push(now-t);t=now}
    return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),rev:T.REVISION,fps:a.length*1000/(t-start),p95:a.sort((x,y)=>x-y)[Math.floor(a.length*.95)],stats:window.stats}
  })
  console.log(JSON.stringify(info));fs.writeFileSync(path.join(dir,'stats.json'),JSON.stringify(info))
  const stop=async(i,name)=>{await click('#map');await click('#stops button:nth-child('+i+')');await snap(name)}
  await stop(4,'water');await stop(3,'close');await stop(6,'air');await stop(5,'distant')
  if(await p.locator('#stops button').count()>=7)await stop(7,'hall')
  if(await p.locator('#stops button').count()>=8)await stop(8,'shore')
  await stop(1,'bridge')
  await click('#peaks');await p.waitForTimeout(650);await p.screenshot({path:path.join(dir,'peaks.jpg')})
  await click('#observatory #return')
  await setQ(n-1);await p.locator('#minutes').evaluate(e=>{e.value='-90';e.dispatchEvent(new Event('input'))});await stop(2,'ultra')
  await setQ(0);await p.setViewportSize({width:390,height:844});await snap('phone')
  assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
