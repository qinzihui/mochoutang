const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'longmen',process.argv[2]||'shots')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-240))})
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href+'?preset=dufu-longmen')
 await p.waitForFunction(()=>window.worldState&&worldState().frame>8)
 const click=id=>p.locator('#'+id).click({timeout:5000})
 const shot=async(name,i,t)=>{
  await p.evaluate(([i,t])=>{
   if(i!=null)document.getElementById('stops').children[i].click()
   if(t){const el=document.getElementById('clock');el.value=t;el.dispatchEvent(new Event('input'))}
  },[i,t])
  await p.waitForTimeout(i===13?2300:850)
  const s=await p.evaluate(()=>worldState())
  console.log(name,s.state.view.point,await p.evaluate(()=>[stats?.fps,stats?.tri]))
  await p.keyboard.press('h');await p.waitForTimeout(210)
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95});await p.keyboard.press('h')
 }
 await click('pause')
 await p.waitForTimeout(1200)
 await p.screenshot({path:path.join(dir,'start.jpg'),quality:91})
 await shot('front',13,'09:42:00')
 await shot('face',24);await shot('side',25);await shot('angle',23)
 await shot('sunrise',13,'07:16:00');await shot('profile',25);await shot('morning',24)
 await shot('moon',13,'22:00:00')
 await shot('bell',17,'05:59:00')
 assert.deepEqual(errors,[])
},{viewport:{width:1152,height:684}}).catch(e=>{console.error(e);process.exitCode=1})
