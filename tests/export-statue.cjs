// Export the same full-detail meshes as the browser, without textures or scene lighting.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const src=p=>fs.readFileSync(path.join(__dirname,'..',p+'.js'),'utf8')
const dir='worlds/tang-luoyang/regions/longmen/'
const context=vm.createContext({console,Math})
const root=vm.runInContext([src('engine/three.r160'),src('worlds/tang-luoyang/base'),src('worlds/tang-luoyang/pond'),src(dir+'land'),src(dir+'carving'),src(dir+'relief'),`
const group=new T.Group()
Longmen.shrine({group,light:{city:new T.MeshBasicMaterial()}})
group.children[0]`].join('\n'),context)
const doc={asset:{version:'2.0',generator:'Mochoutang · procedural carving'},scene:0,scenes:[{nodes:[]}],
 nodes:[],meshes:[],materials:[{name:'Limestone',doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[.57,.47,.37,1],metallicFactor:0,roughnessFactor:.93}}],
 buffers:[],bufferViews:[],accessors:[]}
const chunks=[]
let offset=0
function accessor(arr,scalar,bounds={}){
 const data=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
 const view=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:data.length,target:scalar?34963:34962})-1
 chunks.push(data);offset+=data.length
 return doc.accessors.push({bufferView:view,componentType:scalar?5125:5126,count:arr.length/(scalar?1:3),type:scalar?'SCALAR':'VEC3',...bounds})-1
}
for(const obj of root.children.slice(0,2)){
 const g=obj.geometry
 g.computeBoundingBox()
 const {min,max}=g.boundingBox
 assert(!g.attributes.uv)
 const {position,normal}=g.attributes
 const indices=new Uint32Array(g.index.array.slice(0,g.userData.full))
 assert(indices.every(x=>x<position.count))
 for(const arr of [position.array,normal.array])assert(arr.every(Number.isFinite))
 const attrs={POSITION:accessor(position.array,false,{min:min.toArray(),max:max.toArray()}),NORMAL:accessor(normal.array,false)}
 const mesh=doc.meshes.push({name:obj.name,primitives:[{attributes:attrs,indices:accessor(indices,true),material:0}]})-1
 doc.scenes[0].nodes.push(doc.nodes.push({name:obj.name,mesh})-1)
 console.log(obj.name,indices.length/3,'triangles',min.toArray(),max.toArray())
}
doc.buffers.push({byteLength:offset})
const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)])
const file=Buffer.concat([Buffer.from(new Uint32Array([0x46546c67,2,28+json.length+offset,json.length,0x4e4f534a]).buffer),
 json,Buffer.from(new Uint32Array([offset,0x004e4942]).buffer),...chunks])
assert.equal(file.length,file.readUInt32LE(8))
fs.writeFileSync(process.argv[2]||'vairocana.glb',file)
