const mobile=process.argv[3]==='mobile'
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'.',process.argv[2]||'courtyard')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-300))})
 await p.addInitScript(()=>{
  const frame=requestAnimationFrame.bind(window)
  let prior=-1,t=1000
  window.jump=0
  window.requestAnimationFrame=cb=>frame(ts=>{if(ts!==prior){prior=ts;t+=window.jump;window.jump=0}cb(t)})
 })
 await p.goto(require('url').pathToFileURL(path.resolve('shangyang.html')).href)
 await p.waitForFunction(()=>window.worldState&&worldState().frame>5)
 const jump=async ms=>p.evaluate(async ms=>{
  window.jump=ms;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
  return worldState().state
 },ms)
 const save=async name=>{await p.waitForTimeout(450);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})}
 assert.equal((await jump(0)).preset,'bai-shangyang')

 const views=[
 ['pool',[10.6,1.77,49],[25,.65,44],55],
 ['pond',[29,1.43,55.56],[29,.94,44],54],
 ['garden',[2,8,69],[22,1,40],47],
 ['room',[61,1.84,-42.9],[57.7,1.25,-38.4],56],
 ['desk',[59.1,1.37,-40.14],[58.19,1.03,-38.72],53],
 ['letter',[58.29,1.39,-39.46],[58.27,.69,-38.98],45],
 ['wall',[56.35,1.64,-37],[58,1.9,-43],68],
 ['shrine',[1296,177,12480],[1264,184,12480],54],
 ['left',[1281,178,12478],[1270,183,12496],59],
 ['right',[1282,178,12482],[1272,183,12464],58],
 ['edge',[1275,179,12480],[1270,181,12464],57],
 ['aerial',[1310,199,12470],[1264,186,12480],54]
 ]
 await p.evaluate(views=>{
  const film=presets['bai-shangyang']
  film.linked=film.crossfade=film.epochs=film.birdTrack=film.ageTrack=film.carriage=null
  film.origin='world';film.date='0799-05-01';film.time='09:25:00'
  const project=([x,y,z])=>z>1000?[x,y,z]:Shangyang.at(x,z,135+y).toArray()
  film.shots=views.map(([,a,b,f],i)=>[10*(i+1),project(a),project(a),project(b),f,f])
  document.getElementById('tour').click()
  document.getElementById('hud').hidden=true
  console.log('three r'+T.REVISION,document.querySelector('#view').getContext('webgl2').getParameter(7938))
 },views)
 for(const [i,[name]] of views.entries()){
  await jump(i?10000:5000)
  if(!i||name==='shrine'){
   await p.waitForFunction(i=>i?Longmen.shrine&&worldState().areas.includes('shrine'):Shangyang.chamber&&worldState().areas.includes('shangyang'),i)
   await p.waitForTimeout(1900)
  }
  await save(name)
 }
 assert.deepEqual(errors,[])
},mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:672}}).catch(e=>{console.error(e);process.exitCode=1})
