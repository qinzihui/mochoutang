// Sample physical shore clearance, shared mesh boundaries and the corridor, not just the map line.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const dir='worlds/tang-luoyang/',source=['engine/three.r160',dir+'height',dir+'base',dir+'pond',dir+'route',dir+'regions/longmen/land',dir+'regions/longmen/river',dir+'regions/longmen/tiles']
const context=vm.createContext({atob,Response,DecompressionStream,console})
for(const p of source)vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../'+p+'.js'),'utf8'),context)
const {T,L,load,ground,Route,gorgeTile}=vm.runInContext('({T,L:Longmen,load,ground,Route,gorgeTile})',context)
;(async()=>{
 await load()
 const lake=new T.Group();lake.add(new T.Mesh())
 const api=L.river({lake})
 const pieces=lake.children[1].children
 let last=null
 for(const piece of pieces){
  const pos=piece.geometry.attributes.position.array
  if(last)assert.deepEqual(pos.slice(0,27),last)
  last=pos.slice(-27)
 }
 // Both grid resolutions must cover the same area, retain every border segment and face upwards.
 let checked=0
 const camera=new T.PerspectiveCamera(57)
 for(const origin of [9000,12000]){
  const terrain=gorgeTile(0,origin,new T.Group(),new T.MeshBasicMaterial())
  for(const m of terrain.children){
   const g=m.geometry,p=g.attributes.position,box=g.boundingBox
   const border=(far)=>{
    if(far)camera.position.set(0,900,0)
    else box.getCenter(camera.position)
    m.onBeforeRender(null,null,camera)
    const {start,count}=g.drawRange,a=g.index.array,lines=new Set()
    let area=0
    function edge(i,j){
     const x=p.getX(i),z=p.getZ(i)
     if(x===p.getX(j)&&(x===box.min.x||x===box.max.x)||
        z===p.getZ(j)&&(z===box.min.z||z===box.max.z))lines.add(i+':'+j)
    }
    for(let k=start;k<start+count;k+=3){
     const i=a[k],j=a[k+1],l=a[k+2]
     const twice=(p.getZ(j)-p.getZ(i))*(p.getX(l)-p.getX(i))-(p.getX(j)-p.getX(i))*(p.getZ(l)-p.getZ(i))
     assert(twice>0);area+=twice*.5
     edge(i,j);edge(j,l);edge(l,i)
    }
    assert.equal(area,(box.max.x-box.min.x)*(box.max.z-box.min.z))
    return lines
   }
   assert.deepEqual(border(false),border(true))
   checked++;g.dispose()
  }
 }
 console.log('terrain LOD boundaries',checked)
 let least=Infinity,worst=0,x0,y0,minBank=Infinity,clearance=Infinity
 for(let z=-24000;z<=42000;z+=5){
  const x=L.yi(z),r=L.width(z),h=L.waterAt(z)
  least=Math.min(least,h-ground(x,z))
  for(const s of [-1,1]){
   assert.equal(L.dry(x+s*r,z,10),false)
   if(z>9000&&z<18000)minBank=Math.min(minBank,ground(x+s*(r+11),z)-h)
  }
 }
 for(let z=500;z<13542;z++){
  const x=L.road(z),y=Route.floorAt(x,z)
  if(y0!==undefined)worst=Math.max(worst,Math.abs(y-y0)/Math.hypot(x-x0,1))
  x0=x;y0=y
  clearance=Math.min(clearance,L.margin(x,z))
  assert.equal(L.blocked(x,z),false)
 }
 console.log({tiles:pieces.length,least,minBank,worst,clearance})
 assert(least>3&&minBank>1&&clearance>8&&worst<.59)
 api.dispose();assert.equal(lake.children.length,1)
})().catch(e=>{console.error(e);process.exitCode=1})
