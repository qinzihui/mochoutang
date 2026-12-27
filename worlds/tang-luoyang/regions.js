// The market occupies the block north of the western riding path. Distances in metres.
const NorthMarket=(()=>{
 const U=-56,V=-166,H=133.58,project=(x,z)=>world(U+x,V+z)
 const at=(x,z,h=0)=>{const [a,b]=project(x,z);return new T.Vector3(a,H+h,b)}
 const shops=[[-27,14,4.5],[-11,16,4.1],[0,6,3.8],[11,15,4.6],[24,10,4],[37,13,5]]
 const inns=[[-26,13,1],[-9,15,1],[8,13,2],[23,11,1],[35,9,1]]
 const stalls=[-26,-16,-10,-6,8,13,23,31,38],lodges=[-27,-8,13,32],eateries=[77,99,122,145]
 function blocked(u,v){
  const x=u-U,z=v-V
  if(x< -35||x>155||z< -31||z>26)return false
  return z>15&&z<25&&inns.some(([a,w])=>Math.abs(x-a)<w/2+.25)||
   z< -.85&&z> -12.7&&shops.some(([a,w])=>Math.abs(x-a)<w/2+.17)||
   z< -18&&lodges.some(a=>Math.abs(x-a)<8.2)||
   z<1.5&&z> -11.5&&eateries.some(a=>Math.abs(x-a)<9.2)||
   z>.08&&z<1.04&&x> -1.64&&x<.22||
   z>.35&&z<1.94&&stalls.some(a=>Math.abs(x-a)<1.88)
 }
 return {U,V,H,project,at,blocked,shops,inns,stalls,lodges,eateries}
})()
// Coordinates use east, altitude, south. Registrations own only their optional detail layers.
function landmarks(){
 const V=T.Vector3,A=Pond.at,L=Pond.path,along=(u,y)=>A(u,L(u),y)
 const stops=[
 ['天津桥',new V(0,133.55,0),new V(44070,1489,20940)],
 ['堤西柳径',along(243),A(225,L(225)+3,128.6)],
 ['桃花岸',A(228,18.4),A(224,15,131.45)],
 ['鸳鸯汀',A(232,Pond.lip(232)-.92),A(232,Pond.lip(232)+3.9,127.6),{low:true,fov:32}],
 ['洛水残照',A(179,L(179)-6),A(-40,-61,137)],
 ['全景俯瞰',A(390,88,221),A(207,25,128),{fly:true}],
 ['桥南楼阁',A(4,111-Pond.bank(4)),A(21,126-Pond.bank(21),140.7)],
 ['近岸浅滩',A(201,Pond.lip(201)-1.95),A(204,Pond.lip(204)+1.1,127.88),{low:true}]]

 for(const [name,u,v,y] of [['桥东栏',8.2,61],['桥南岸',50,116],['城南高台',0,260,221]]){
  const [x,z]=world(u,v)
  stops.push([name,new V(x,y??Route.floorAt(x,z),z),new V(44070,1489,20940),{fly:!!y}])
 }
 return stops.concat(Longmen.stops(),[
  ['桥南听笛',A(-58,-28,138),A(-21,28,141),{fly:true,fov:46}],
  ['月下东望',A(7,-52),A(143,-21,163),{fov:42}]
 ],Shangyang.stops(),[
   ['秋思寄书',NorthMarket.at(.3,3.55),NorthMarket.at(-.08,.35,1.2),{fov:43}],
   ['桥北市集',NorthMarket.at(15,6),NorthMarket.at(-9,1,1.8),{fov:53}],
   ['上阳东院',Shangyang.at(59.88,-40.65),Shangyang.at(58, -38.2,136.33),{fov:42}],
   ['东院廊前',Shangyang.at(54.9,-27.9),Shangyang.at(55.4,-36,137.25),{fov:60}]
 ])
}
class RegionSet {
 constructor(){this.rows=new Map()}
 register(id,{center,radius,create,distance}){
  if(this.rows.has(id))throw Error('区域重复 '+id)
  this.rows.set(id,{center,radius,create,distance})
 }
 update(camera,state){
  for(const entry of this.rows.values()){
   let d=entry.distance?entry.distance(camera.position):entry.center.distanceTo(camera.position)
   if(d<entry.radius&&!entry.live)entry.live=entry.create()
   if(d>entry.radius*1.18&&entry.live){entry.live.dispose();entry.live=null}
   entry.live?.update(camera,state)
  }
 }
 dispose(){for(const e of this.rows.values()){e.live?.dispose();e.live=null}}
}

const regionFiles=new Map()
function loadRegionScript(path){
 if(!regionFiles.has(path))regionFiles.set(path,new Promise((resolve,reject)=>{
  const file=document.createElement('script')
  file.src=path+(/\/shangyang\/|\/(relief|caves)\.js$/.test(path)?'?v=courtyard1':'?v=yong1')
  file.onload=resolve
  file.onerror=()=>{regionFiles.delete(path);reject(Error('区域资源不可用 '+path))}
  document.head.append(file)
 }))
 return regionFiles.get(path)
}
function registerRegions(regions,{life,light,garden,disposeTree,stops,lake,city}){
 regions.register('weiwangdi',{center:Pond.at(475,15),radius:1850,distance:p=>Math.min(p.distanceTo(Pond.at(475,15)),p.distanceTo(Shangyang.perch)),create(){
  return {update(camera,state){garden.update(camera,state.quality)},dispose(){garden.clear()}}
 }})
 regions.register('river-bank',{center:Pond.at(475,15),radius:550,create(){
  const bank=new T.Group()
  let stones,alive=true
  life.add(bank)
  loadRegionScript('engine/rocks.js').then(()=>{
   if(alive)stones=shoreline(bank,light.U)
  }).catch(e=>console.warn(e.message))
  return {update(camera,state){stones?.update(camera,state.quality)},
   dispose(){alive=false;life.remove(bank);disposeTree(bank)}}
 }})
 const base='worlds/tang-luoyang/regions/longmen/'
 function area(id,x,z,radius,files,distance,resolve=()=>Longmen[id]){
  regions.register(id,{center:new T.Vector3(x,168,z),radius,distance,create(){
   const group=new T.Group();life.add(group)
   let alive=true,api
   Promise.all(files.map(file=>loadRegionScript((file.startsWith('/')?file.slice(1):base+file)+'.js'))).then(()=>{
    if(alive){
     api=resolve()({group,light,lake,city})
     group.name=id
     group.userData.ready=true
    }
   }).catch(e=>console.error('区域加载失败',id,e))
   return {update(cam,S){if(api)api.update?.(cam,S)},dispose(){
    alive=false;api?.dispose?.();life.remove(group)
    group.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==light.city&&m.material!==light.land)m.material.dispose();m.dispose?.()})
   }}
  }})
 }
 area('river',0,0,6500,['river'],p=>Math.abs(Longmen.margin(p.x,p.z))/Math.max(1,Longmen.width(p.z)/130))
 area('southRoad',720,6870,6570,['forest','road'])
 area('gorge',1430,12475,3650,['forest','gorge'])
 area('caves',1390,11960,2150,['limestone','carving','votive','caves'])
 area('shrine',1264,12480,980,['limestone','carving','caves','relief'])
 area('monastery',1070,13476,1790,['forest','temple','carving','votive','timber','altar','garden'])
 const palace='/worlds/tang-luoyang/regions/shangyang/'
 area('shangyang',Shangyang.perch.x,Shangyang.perch.z,1150,['timber','forest',palace+'palace',palace+'basins',palace+'oriole',palace+'chamber',palace+'court-lady'],null,()=>Shangyang.build)
 const market='/worlds/tang-luoyang/regions/market/'
 const p=NorthMarket.at(0,0)
 area('northMarket',p.x,p.z,315,['timber',market+'street',market+'letter'],null,()=>NorthMarket.build)
 // Register additional regions here. Load large geometry only from create().
}
