const assert=require('node:assert/strict'),path=require('node:path')
require('./browser.cjs')(async p=>{
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(__dirname+'/../weiwang.html').href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const client=await p.context().newCDPSession(p)
 const touch=(type,xy)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],id)=>({x,y,id}))})
 const read=async()=>{await p.waitForTimeout(400);return p.evaluate(()=>worldState().state.view)}
 const tap=id=>p.locator('#'+id).tap({timeout:6000})
 const shot=async(name)=>{
  await p.waitForTimeout(450)
  await p.screenshot({path:path.join(process.env.SHOTS||'.',name+'.jpg'),quality:92})
 }
 const a=await read()
 await touch('touchStart',[[135,403],[255,403]]);await touch('touchMove',[[90,403],[315,403]]);await touch('touchEnd',[])
 const b=await read()
 assert(b.fov<a.fov)
 await touch('touchStart',[[55,680],[335,680]]);await touch('touchMove',[[55,653],[357,680]])
 await p.waitForTimeout(600);await touch('touchEnd',[])
 const c=await read()
 assert.notDeepEqual(b.point,c.point);assert.notEqual(b.yaw,c.yaw)
 await shot('mobile-pinch');await tap('photo');assert(await p.locator('#more').isHidden())
 await p.touchscreen.tap(190,420)
 assert(await p.locator('#more').isVisible());await tap('photo')
 await tap('mode');await tap('mode')
 for(const [width,height] of [[390,844],[844,390],[375,667],[667,375],[320,568]]){
  await p.setViewportSize({width,height})
  await shot('phone'+width)
  const overlaps=await p.evaluate(()=>{
   const boxes=Array.from(document.querySelectorAll('header>*,.tools,.stick,#lift,.timeline')).map(el=>el.getBoundingClientRect())
   return boxes.map((a,i)=>[i,a]).filter(([i,a])=>!a.width||a.left<0||a.right>innerWidth+.1||a.bottom>innerHeight+.1||
    boxes.some((b,j)=>j!==i&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
  })
  if(overlaps.length)console.log(width,overlaps)
  assert.equal(overlaps.length,0)
  await tap('axisMode');await shot('annual'+width);await tap('axisMode')
  await tap('map');await shot('drawer'+width);await tap('close')
 }
 assert.deepEqual(errors,[])
 console.log('Touch OK',a.fov,b.fov)
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
