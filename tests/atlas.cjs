const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'atlas')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-240))})
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(node,...args){
   if(node instanceof PannerNode&&node.refDistance===49&&!window.fluteMeter){
    const meter=window.fluteMeter=this.context.createAnalyser()
    meter.fftSize=4096;connect.call(this,meter)
   }
   return connect.call(this,node,...args)
  }
 })
 await p.goto(require('url').pathToFileURL(path.resolve('luoqiao.html')).href+'?preset=libai')
 await p.waitForFunction(()=>window.worldState&&worldState().frame>6)
 const capture=async name=>{await p.waitForTimeout(500);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:94})}
 await p.tap('#map')
 for(let i=0;i<5;i++){
  await p.locator('#regions button').nth(i).tap()
  await capture('area'+i)
 }
 await p.setViewportSize({width:390,height:844})
 await p.locator('#regions button').nth(3).tap()
 await capture('phone')
 await p.fill('#findStop','佛殿')
 await p.locator('#stops button:visible').first().tap()
 await p.waitForFunction(()=>worldState().areas.includes('monastery'))
 await p.setViewportSize({width:960,height:576})
 await p.waitForTimeout(3500)
 await p.keyboard.press('h');await capture('gilt');await p.keyboard.press('h')
 await p.tap('#map')
 await p.locator('.pin[aria-label="前往奉先寺中庭"]').tap()
 await capture('hall')
 await p.tap('#poems');await capture('poems')
 await p.tap('#tour')
 await p.waitForTimeout(3000)
 await capture('music')
 const level=()=>p.evaluate(()=>{
  const data=new Float32Array(fluteMeter.fftSize)
  fluteMeter.getFloatTimeDomainData(data)
  return Math.max(...data)
 })
 const playing=await level()
 await p.tap('#listenFilm');await p.waitForTimeout(700)
 const muted=await level()
 console.log({playing,muted});assert(playing>.005&&muted<.001)
 await p.tap('#pauseFilm');await p.tap('#leaveFilm')
 assert.deepEqual(errors,[])
},{viewport:{width:1090,height:820},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
