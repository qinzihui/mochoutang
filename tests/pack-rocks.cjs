// Repack Poly Haven's external glTF buffers into a local, self-contained GLB.
// Only POSITION and indices are needed: the app generates normals and maps rock in world space.
const fs=require('node:fs'),path=require('node:path')
const json={asset:{version:'2.0',generator:'Mochoutang rocks',copyright:'Poly Haven CC0'},buffers:[],bufferViews:[],accessors:[],meshes:[],nodes:[],scenes:[{nodes:[0,1]}],scene:0}
let chunks=[],offset=0
for(const name of ['rock_07','rock_09']){
 const file=path.resolve(process.argv[2],name),g=JSON.parse(fs.readFileSync(file+'.gltf')),data=fs.readFileSync(file+'.bin')
 const prim=g.meshes[0].primitives[0]
 function copy(id,expected){
  const a=g.accessors[id],v=g.bufferViews[a.bufferView]
  if(a.componentType!==expected||a.byteOffset||v.byteStride||v.byteLength%4||v.byteOffset+v.byteLength>data.length)throw Error(name)
  chunks.push(data.subarray(v.byteOffset,v.byteOffset+v.byteLength))
  const index=json.bufferViews.length
  json.bufferViews.push({...v,byteOffset:offset})
  json.accessors.push({...a,bufferView:index})
  offset+=v.byteLength
  return index
 }
 json.nodes.push({mesh:json.meshes.length})
 json.meshes.push({name,primitives:[{attributes:{POSITION:copy(prim.attributes.POSITION,5126)},indices:copy(prim.indices,5123)}]})
}
json.buffers.push({byteLength:offset})
let js=JSON.stringify(json)
js+=' '.repeat((4-js.length%4)%4)
function words(...nums){let buf=Buffer.alloc(nums.length*4);nums.forEach((n,i)=>buf.writeUInt32LE(n,i*4));return buf}
const glb=Buffer.concat([words(0x46546c67,2,28+js.length+offset,js.length,0x4e4f534a),Buffer.from(js),words(offset,0x004e4942),...chunks])
fs.writeFileSync(path.resolve(__dirname,'../engine/rocks.js'),'// Generated CC0 GLB. See ASSETS.md\nconst shoreGLB="'+glb.toString('base64')+'";\n')
