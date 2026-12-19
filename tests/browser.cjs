const { chromium }=require('playwright')
module.exports = async function run(test,options={}){
 if(process.env.SHOTS)require('fs').mkdirSync(process.env.SHOTS,{recursive:true})
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:760},...options})
 p.on('pageerror',e=>console.log(e.stack))
 p.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,1500))})
 p.on('requestfailed',r=>console.log('failed',r.url()))
 console.log(await p.evaluate(()=>{let g=document.createElement('canvas').getContext('webgl2');return g?.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 await test(p)
 }finally{await b.close()}
}
