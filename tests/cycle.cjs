// Exercise the real browser, RAF and GL renderer with a deterministic frame delta.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 await p.addInitScript(()=>{
  const schedule=requestAnimationFrame.bind(window)
  let stamp=100,prior=-1
  window.requestAnimationFrame=callback=>schedule(real=>{
   if(real!==prior){stamp+=window.stepMS||100;prior=real}
   callback(stamp)
  })
 })
 await p.goto(pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href+'#spring')
 await p.waitForFunction(()=>typeof worldState==='function'&&worldState().frame>6)
 const results=await p.evaluate(async()=>{
  const $=id=>document.getElementById(id)
  const set=(id,value,event='input')=>{$(id).value=value;$(id).dispatchEvent(new Event(event))}
  const frame=()=>new Promise(requestAnimationFrame)
  const details=()=>[worldState().state.calendar.date,document.getElementById('time').textContent,window.stats?.geometries,window.stats?.textures]
  $('pause').click()
  set('dateInput','0823-12-31','change');set('clock','23:59:59')
  await frame()
  const before=details(),ref=worldState(),positions=new Set(),ids=new Set(),frames=[],resources=[]
  const check=()=>{
   const {uv,y,scene,city,terrain,camera,state,frame}=worldState()
   positions.add(JSON.stringify([uv,y]));ids.add([scene,city,terrain,camera].join())
   frames.push(frame)
   if(!Number.isFinite(state.sky.sun.alt+state.sky.moon.alt+state.memory.snow))throw Error('Invalid sky')
  }
  window.stepMS=1000;set('speed',1);await frame()
  const midnight=worldState().state.calendar
  set('speed',360);const first=worldState().state.time
  let maxDelta=0,previous=worldState().state.sky.sun.alt
  for(let i=0;i<240;i++){
   await frame();check()
   const alt=worldState().state.sky.sun.alt;maxDelta=Math.max(maxDelta,Math.abs(alt-previous));previous=alt
  }
  const duration=worldState().state.time-first
  set('weather','自动');set('speed',86400)
  const start=worldState().state.time,months=new Set()
  for(let i=0;i<366;i++){
   await frame();check();months.add(worldState().state.calendar.month)
   if(i%30===0)resources.push(details())
  }
  $('pause').click()
  return {before,midnight:[midnight.date,midnight.seconds],duration,maxDelta,year:(worldState().state.time-start)/86400,months:months.size,resources,ids:ids.size,positions:positions.size,
    end:details(),single:frames.every((v,i)=>!i||v===frames[i-1]+1)}
 })
 console.log(JSON.stringify(results))
 assert.deepEqual(results.midnight,['0824-01-01',0]);assert.equal(results.duration,86400);assert(results.maxDelta<2)
 assert.equal(results.year,366);assert.equal(results.months,12);assert(results.single&&results.ids===1&&results.positions===1)
 const mem=results.resources.slice(2)
 assert(Math.max(...mem.map(v=>v[2]))-Math.min(...mem.map(v=>v[2]))<25)
 assert.equal(new Set(mem.map(v=>v[3])).size,1)
 assert.deepEqual(errors,[])
},{viewport:{width:540,height:330},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
