const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const home=require('node:url').pathToFileURL(path.resolve('index.html')).href
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'study-mobile')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url()))
 const capture=async name=>{
  await p.waitForTimeout(300)
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:90})
 }
 await p.goto(home)
 for(const [width,height] of [[320,568],[390,844],[844,390],[667,375],[768,1024]]){
  await p.setViewportSize({width,height})
  await p.tap('[aria-label="回到原位"]')
  await capture(width+'-home')
  const missing=await p.evaluate(()=>Array.from(document.querySelectorAll('.tag,#library')).filter(b=>{
   const r=b.getBoundingClientRect()
   return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||r.left<0||r.right>innerWidth
  }).map(el=>el.textContent))
  assert.deepEqual(missing,[],width+' hidden '+missing)
  await p.tap('#deskBook')
  await capture(width+'-index')
  await p.tap('[data-poem="wei"]')
  await p.waitForSelector('#illustration')
  await capture(width+'-poem')
  await p.tap('#following')
  assert.equal(await p.textContent('#poemTitle'),'春夜洛城闻笛')
  if(width<=740){
   await p.tap('#toIndex')
   assert(await p.isVisible('#titles'))
   await p.tap('[data-poem="zhang"]')
  }
  await p.tap('#close')
  assert(!await p.isVisible('#sheet'))
  console.log('touch OK',width)
 }
 // Synthetic data stays inside this isolated browser fixture.
 const files=['index.html','ui/manuscript.js','ui/manuscript.css','ui/paper.svg','presets/luoyang.js']
 await p.route('http://study.test/**',async route=>{
  const f=new URL(route.request().url()).pathname.slice(1)
  if(f==='favicon.ico')return route.fulfill({status:204})
  if(!files.includes(f))throw Error('Unexpected asset '+f)
  if(f!=='presets/luoyang.js')return route.fulfill({path:path.resolve(f)})
  const extra=`
  for(let i=0;i<300;i++)presets['test'+i]={id:'test'+i,title:'模拟长题目的预设作品'+i,author:'测试',lines:Array(90).fill('试读第'+i+'篇')}
  presets['dumu-jingu']={...planned.find(p=>p.id==='dumu-jingu'),lines:['测试']}
  `
  return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(f,'utf8')+extra})
 })
 await p.setViewportSize({width:390,height:844})
 await p.goto('http://study.test/index.html#poems')
 assert.equal(await p.locator('#titles button').count(),await p.evaluate(()=>Object.keys(presets).length))
 assert.equal(await p.locator('#plannedList div').count(),1)
 await p.fill('#poemSearch','试读第299篇')
 await p.tap('[data-poem="test299"]')
 await p.waitForSelector('#illustration')
 assert.equal(await p.getAttribute('#enterWorld','href'),'luoqiao.html?preset=test299')
 assert(await p.locator('.paper').evaluate(el=>el.scrollHeight>el.clientHeight))
 await p.tap('#toIndex')
 await p.fill('#poemSearch','金谷园')
 assert.equal(await p.locator('#titles button').count(),1)
 console.log('300 extra entries, long text, default art, promotion from planned OK')
 assert.deepEqual(errors,[])
},{viewport:{width:390,height:844},hasTouch:true,isMobile:true}).catch(e=>{console.error(e);process.exitCode=1})
