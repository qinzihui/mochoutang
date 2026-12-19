const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.SHOTS||'longmen',process.argv[2]||'shots')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-240))})
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../luoqiao.html')).href+'?preset=dufu-longmen')
 await p.waitForFunction(()=>window.worldState&&worldState().frame>8)
 // Inspect actual rendered instances, including trees contributed by the road and monastery.
 await p.evaluate(()=>{
  const before=T.Scene.prototype.onBeforeRender
  T.Scene.prototype.onBeforeRender=function(...args){
   if(this.getObjectByName('伊水'))window.sampleScene=this
   return before?.apply(this,args)
  }
 })
 await p.waitForFunction(()=>window.sampleScene?.getObjectByName('西山 · 石灰岩崖')&&sampleScene.getObjectByName('monastery'))
 const banks=await p.evaluate(()=>{
  const leaf=sampleScene.getObjectByName('寺院 · 地被').geometry.attributes.position
  for(let i=0;i<leaf.count;i++){
   const x=leaf.getX(i),z=leaf.getZ(i)
   if(Math.abs(x-1098)<4.9&&Math.abs(z-13493)<4.9||
      Math.abs(x-1031)<7.6&&Math.abs(z-13485)<6.5)
    throw new Error('植被穿过地板 '+x+' '+z)
  }
  let count=0,clearance=Infinity,wet=0
  const m=new T.Matrix4(),p=new T.Vector3()
  sampleScene.traverse(obj=>{
   if(!obj.isInstancedMesh||obj.material?.color?.getHex()!==0x4c3626||!obj.castShadow)return
   for(let j=0;j<obj.count;j++){
    obj.getMatrixAt(j,m);p.setFromMatrixPosition(m)
    const margin=Longmen.margin(p.x,p.z)
    if(margin<0||ground(p.x,p.z)<Longmen.waterAt(p.z))wet++
    clearance=Math.min(clearance,margin);count++
   }
  })
  return {count,wet,clearance}
 })
 console.log('pine bases',banks);assert(banks.count>1000&&banks.wet===0&&banks.clearance>9)
 const click=id=>p.locator('#'+id).click({timeout:18000})
 const shot=async(name,i,t)=>{
  await p.evaluate(([i,t])=>{
   if(i!=null)document.getElementById('stops').children[i].click()
   if(t){const el=document.getElementById('clock');el.value=t;el.dispatchEvent(new Event('input'))}
  },[i,t])
  if(i>=26&&i<=31)await p.waitForFunction(()=>sampleScene.getObjectByName('西山 · 窟内造像')?.userData.ready)
  await p.waitForTimeout(1020)
  const s=await p.evaluate(()=>worldState())
  console.log(name,s.state.view.point,await p.evaluate(()=>[stats?.fps,stats?.tri]))
  await p.keyboard.press('h');await p.waitForTimeout(210)
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95});await p.keyboard.press('h')
 }
 await click('pause')
 await p.waitForTimeout(1200)
 await p.screenshot({path:path.join(dir,'start.jpg'),quality:91})
 const shots={buddha:13,cliff:26,carved:27,oblique:30,pass:12,down:28,up:29,sky:31,yi:14,reverse:21,hall:16,eaves:32,corner:33,temple:20,gate:15,inner:22,blue:16,moon:19}
 for(const name of process.argv.length>3?process.argv.slice(3):Object.keys(shots)){
  await shot(name,shots[name],name==='buddha'?'09:12:00':name==='blue'?'18:28:00':name==='moon'?'21:00:00':shots[name]>=26&&shots[name]<32||[12,14,21].includes(shots[name])?'08:45:00':'15:25:00')
 }
 assert.deepEqual(errors,[])
},{viewport:{width:1152,height:684}}).catch(e=>{console.error(e);process.exitCode=1})
