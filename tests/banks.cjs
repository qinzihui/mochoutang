// Exercise actual city triangles. The river and pond outline are independent of elevation data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const context=vm.createContext({console,assert})
for(const file of ['engine/three.r160','worlds/tang-luoyang/base','worlds/tang-luoyang/regions/longmen/land','worlds/tang-luoyang/pond','worlds/tang-luoyang/shangyang'])
 vm.runInContext(fs.readFileSync(file+'.js','utf8'),context)
vm.runInContext(`
dem=()=>133
const city=new T.Group()
build(city,null,Pond.profile())
const problems=new Map()
for(const m of city.children){
 const xyz=m.geometry.attributes.position
 for(let i=0;i<xyz.count;i++){
  const item=m.userData.groups[Math.floor(i/3)]
  if(!item||!(/墙|垣|院|坊|堂屋|楼阁/.test(item.name)))continue
  const [u,v]=local(xyz.getX(i),xyz.getZ(i))
  const gap=Math.abs(v-river(u))-width(u)
  if(gap<0||u>95&&u<938&&v>Pond.bank(u)+Pond.lip(u)+2&&v<Pond.bank(u)+Pond.far(u)-3){
   if(!problems.has(item)) problems.set(item,[item.name,...local(item.x,item.z).map(Math.round),Math.round(u),Math.round(v)])
  }
 }
}
console.log('Over water',problems.size,Array.from(problems.values()).slice(0,26))
assert.equal(problems.size,0)
`,context)