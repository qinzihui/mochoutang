// Decoder for our two trusted, uncompressed GLB primitives, not a general glTF loader.
function shoreline(parent,U){
 const bytes=Uint8Array.from(atob(shoreGLB),c=>c.charCodeAt(0))
 const header=new DataView(bytes.buffer),length=header.getUint32(12,true)
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.length)throw Error('Invalid shoreline GLB')
 const data=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)))
 function array(id,Type,width){
  const a=data.accessors[id],v=data.bufferViews[a.bufferView]
  return new Type(bytes.buffer,28+length+v.byteOffset,a.count*width)
 }
 function mesh(p,indices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(Array.from(indices));g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 // Vertex clustering for small stones, preserving scan silhouettes.
 function simplify(g){
  const groups=new Map(),verts=[],out=[],lookup=[],a=g.attributes.position
  const cell=g.boundingSphere.radius/5
  for(let i=0;i<a.count;i++){
   const v=new T.Vector3().fromBufferAttribute(a,i),key=v.clone().divideScalar(cell).round().toArray().join()
   if(!groups.has(key)){groups.set(key,verts.length);verts.push({sum:new T.Vector3(),n:0})}
   const index=groups.get(key)
   verts[index].sum.add(v);verts[index].n++;lookup.push(index)
  }
  const old=g.index.array
  for(let i=0;i<old.length;i+=3){
   let a=lookup[old[i]],b=lookup[old[i+1]],c=lookup[old[i+2]]
   if(a!==b&&b!==c&&c!==a)out.push(a,b,c)
  }
  return mesh(verts.flatMap(v=>v.sum.divideScalar(v.n).toArray()),out)
 }
 const material=new T.MeshStandardMaterial({roughness:.94})
 material.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,U)
  sh.vertexShader='varying vec3 rockPos;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n rockPos=(instanceMatrix*vec4(transformed,1.)).xyz;')
  sh.fragmentShader='uniform sampler2D stoneBase,stoneData; varying vec3 rockPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=rockPos.xz+vec2(.54,.72)*rockPos.y;
   Relief detail=sampleRelief(stoneBase,stoneData,st*2.,vec2(0.),0.);
   float dry=smoothstep(127.48,127.77,rockPos.y);
   detail.rough=mix(.28,detail.rough,dry);
   diffuseColor.rgb*=detail.color*(.48+dry*.93);`)
  finishSurface(sh)
 }
 const pools=data.meshes.map(({primitives:[prim]})=>{
  const full=mesh(array(prim.attributes.POSITION,Float32Array,3),array(prim.indices,Uint16Array,1))
  return [simplify(full),full].map((geo,i)=>{
   const m=new T.InstancedMesh(geo,material,i?22:750)
   m.castShadow=!!i;m.receiveShadow=true;m.count=0;m.frustumCulled=true
   parent.add(m);return m
  })
 })
 let last=''
 const obj=new T.Object3D(),color=new T.Color()
 function update(camera,quality){
  const [u,v]=Pond.uv(camera.position),center=Math.round(u/3)*3
  const key=[center,Math.round(v/3),Math.round(camera.position.y/4),quality].join()
  if(key===last)return
  last=key
  const batches=pools.flat()
  for(const m of batches)m.count=0
  const range=[7,11,17][quality]
  for(let x=Math.max(110,center-range);x<Math.min(944,center+range);x++){
   let state=(x+372)*1121
   const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<16;i++){
    const k=x+rnd(),lane=i<6,offset=lane?Pond.path(k)+(rnd()-.5)*3.4:
     i%2?Pond.lip(k)+rnd()*2.6-1.35:Pond.path(k)-6.5+rnd()*1.9
    const p=Pond.at(k,offset),variant=i%2,scale=lane?.15+.17*rnd():.4+2.5*rnd()**3
    const turn=rnd()*6.28,tint=.63+rnd()*.39
    if(p.y<127.34||Math.abs(camera.position.y-p.y)>10)continue
    const [low,high]=pools[variant]
    const m=quality&&scale>1&&p.distanceTo(camera.position)<[0,3,5][quality]&&high.count<high.instanceMatrix.count?high:low
    obj.position.copy(p);obj.position.y-=(lane?.004:.026)*scale
    obj.rotation.set(.14*Math.sin(turn),turn,.1*Math.cos(turn));obj.scale.setScalar(scale)
    obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix)
    m.setColorAt(m.count++,color.setRGB(tint,tint*.91,tint*.76))
   }
  }
  for(const m of batches){
   m.visible=!!m.count
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
   m.computeBoundingSphere()
  }
 }
 return {update}
}
