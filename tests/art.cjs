const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const dir=path.resolve(process.env.SHOTS||'art',process.argv[2]||'')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-250))})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href)
 await p.waitForFunction(()=>typeof worldState==='function'&&worldState().frame>4)
 const click=s=>p.locator(s).click({timeout:5000})
 const shot=async(name,wait=520)=>{
  await p.waitForTimeout(wait)
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:93})
 }
 const set=(id,value,event='input')=>p.evaluate(([id,value,event])=>{
  const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event(event))
 },[id,value,event])
 const id=await p.evaluate(()=>worldState().scene)
 await click('#pause')
 await shot('meng')
 await click('#poems');await shot('poetry');await click('#close')
 await click('#peaks');await shot('snow')
 await click('#mode')
 for(const [index,site] of [[1,'bridge'],[2,'dike']]){
  await click('#map');await click('#stops button:nth-child('+index+')')
  const pos=await p.evaluate(()=>worldState().uv)
  const cases=index===1?[
   ['0824-04-16','12:00:00','晴'],['0824-07-12','03:30:00','晴'],
   ['0824-10-10','17:50:00','晴'],['0807-01-02','19:21:00','晴']]:
   [['0824-03-07','07:02:00','薄雾'],['0824-07-15','12:00:00','晴'],
   ['0824-10-28','17:25:00','晴'],['0807-01-02','20:49:00','雪']]
  for(const [i,[date,time,type]] of cases.entries()){
   await set('weather',type);await set('dateInput',date,'change');await set('clock',time)
   if(i===3){await set('peak',42);await set('snow',9);await set('ice',.75)}
   await shot(site+i,1150)
   const s=await p.evaluate(()=>worldState())
   console.log(site,i,s.state.calendar.date,s.state.sky.sun.alt.toFixed(2),s.state.sky.moon.alt.toFixed(2),s.state.memory.snow.toFixed(1))
   assert.equal(s.scene,id);assert.deepEqual(s.uv,pos)
  }
 }
 await set('weather','晴');await set('clock','16:20:00');await set('dateInput','0880-04-25','change')
 await p.waitForTimeout(5300);await click('#time');await shot('controls');await click('#close')
 await click('#axisMode');await shot('year');await click('#axisMode')
 for(const [i,name] of [[3,'close'],[4,'water'],[6,'air'],[7,'hall'],[8,'shore'],[2,'path']]){
  await click('#map');await click('#stops button:nth-child('+i+')')
  await shot(name)
 }
 assert.deepEqual(errors,[])
},{viewport:{width:1152,height:684}}).catch(e=>{console.error(e);process.exitCode=1})
