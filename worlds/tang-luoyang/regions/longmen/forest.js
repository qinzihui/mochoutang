// Seeded pine silhouettes with tapered, bent spines and cutout sprays of needles.
Longmen.forest=(root,light,seed)=>{
 const cell=seed===413?42:175,V=T.Vector3,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const sheet=document.createElement('canvas');sheet.width=512;sheet.height=384
 const g=sheet.getContext('2d')
 function spray(x,y,a,len,n){
  const dx=Math.cos(a)*len,dy=Math.sin(a)*len
  g.strokeStyle=n?'#483d24':['#456037','#60773c','#829349','#344b33'][Math.floor(rand()*4)]
  g.lineWidth=n?2*n:1.5+rand()*2
  g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke()
  if(n)for(let j=0;j<11;j++){
   const f=.11+j*.079
   spray(x+dx*f,y+dy*f,a+(j%2?1:-1)*(.53+rand()*.62),len*(.22+rand()*.32)*(1-f*.57),n-1)
  }
 }
 for(let i=-4;i<=4;i++)spray(256,375,-Math.PI/2+.32*i,239+rand()*116,3)
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
 const leaf=new T.MeshStandardMaterial({map:tex,alphaTest:.35,roughness:1,side:T.DoubleSide})
 leaf.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,light.U)
  sh.fragmentShader='uniform float coverSnow,daylightK;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.8,.89),coverSnow*.54);
    totalEmissiveRadiance+=diffuseColor.rgb*(.18*daylightK+.035);`)
 }
 const trunk=new T.MeshStandardMaterial({color:0x4c3626,roughness:.97})
 const batches=[]
 function geometry(kind,far){
  const wood=[],blades=[],uv=[]
  function stem(a,b,r,t){
   const dir=b.clone().sub(a).normalize(),u=dir.clone().cross(new V(.03,0,1)).normalize(),v=dir.clone().cross(u)
   let lo,hi
   const count=far?3:6
   for(let i=0;i<=count;i++){
    const s=i*2*Math.PI/count,p=u.clone().multiplyScalar(Math.cos(s)).addScaledVector(v,Math.sin(s))
    const bot=a.clone().addScaledVector(p,r),top=b.clone().addScaledVector(p,t)
    if(i)for(let pt of [lo,hi,top,lo,top,bot])wood.push(pt.x,pt.y,pt.z)
    lo=bot;hi=top
   }
  }
  function fan(base,dir,side){
   const a=base.clone().sub(side),b=base.clone().add(side),c=b.clone().add(dir),d=a.clone().add(dir)
   for(let pt of [a,b,c,a,c,d])blades.push(pt.x,pt.y,pt.z)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  const lean=(kind-1)*.075
  let prev=new V(0,-.11,0)
  for(let j=1;j<=6;j++){
   let f=j/6,p=new V(lean*f+.034*Math.sin(f*4),f,.014*Math.sin(f*8))
   stem(prev,p,.021*(1.18-(j-1)/6),.021*(1.18-f));prev=p
  }
  const count=far?13:31
  for(let j=0;j<count;j++){
   const f=j/count,k=.32+f*.66,angle=j*2.4+rand()*.6
   const base=new V(lean*k+.034*Math.sin(k*4),k,.014*Math.sin(k*8))
   const axis=new V(Math.cos(angle),0,Math.sin(angle)),side=new V(-axis.z,0,axis.x)
   const length=(.18+rand()*.16)*(1-.79*f)
   const tip=base.clone().addScaledVector(axis,length);tip.y+=(rand()-.35)*.1
   if(!far)stem(base,tip,.009*(1-f*.7),.0027)
   for(let i=0;i<(far?2:5);i++){
    const q=base.clone().lerp(tip,i*.17)
    const dir=axis.clone().multiplyScalar(length*(far?1.36:.72)).addScaledVector(side,(i%2?1:-1)*.077*(1-.68*f))
    dir.y=(far?.23:.096)*(rand()+.4)
    const cross=side.clone().multiplyScalar((far?.194:.114)*(1-.57*f));cross.y=(rand()-.5)*.105
    fan(q,dir,cross)
   }
  }
  return [wood,blades].map((pos,i)=>{
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   if(i)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.computeVertexNormals();return geo
  })
 }
 // Distant canopy cards use the same branch atlas baked into a tree silhouette.
 const card=document.createElement('canvas');card.width=192;card.height=320
 const ctx=card.getContext('2d')
 ctx.fillStyle='#423527';ctx.fillRect(92,62,7,258)
 for(let j=0;j<26;j++){
  const w=(85-2.8*j)*(1+.13*Math.sin(j*41))
  ctx.save();ctx.translate(95,226-8*j);ctx.scale(j%2?-1:1,1);ctx.rotate(-.32+j*.041)
  ctx.drawImage(sheet,-w,-w*.47,w*2,w*.72);ctx.restore()
 }
 const distant=new T.CanvasTexture(card);distant.colorSpace=T.SRGBColorSpace
 const billboard=new T.MeshLambertMaterial({map:distant,alphaTest:.3,side:T.DoubleSide})
 const cards=new T.BufferGeometry(),cp=[],cu=[]
 for(let a of [0,1.571]){
  let x=Math.sin(a)*.31,z=Math.cos(a)*.31
  cp.push(-x,0,-z,x,0,z,x,1,z,-x,0,-z,x,1,z,-x,1,-z)
  cu.push(0,0,1,0,1,1,0,0,1,1,0,1)
 }
 cards.setAttribute('position',new T.Float32BufferAttribute(cp,3))
 cards.setAttribute('uv',new T.Float32BufferAttribute(cu,2));cards.computeVertexNormals()
 const models=Array.from({length:3},(_,j)=>[geometry(j,false),geometry(j,true),[cards]])
 function plant(trees){
  const groups=new Map()
  for(const tree of trees){
   if(!Longmen.dry(...tree))continue
   if(tree[1]>9000&&Math.abs(ground(tree[0]+3,tree[1])-ground(tree[0]-3,tree[1]))>4.8)continue
   const [x,z]=tree,k=cell,key=[Math.floor(x/k),Math.floor(z/k)].join()
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(tree)
  }
  const obj=new T.Object3D()
  for(const [key,list] of groups){
   const mats=list.map(([x,z,h])=>{
    obj.position.set(x,ground(x,z)-.035*h,z);obj.rotation.y=rand()*6.283;obj.scale.setScalar(h);obj.updateMatrix()
    return obj.matrix.clone()
   })
   const pair=models[Math.floor(rand()*3)].map((model,i)=>model.map((geo,j)=>{
    const m=new T.InstancedMesh(geo,i===2?billboard:j?leaf:trunk,list.length)
    mats.forEach((mat,k)=>{m.setMatrixAt(k,mat);m.setColorAt(k,new T.Color().setScalar(.62+rand()*.8))})
    m.computeBoundingSphere();m.castShadow=!i;m.receiveShadow=true;root.add(m);return m
   }))
   batches.push(pair)
  }
 }
 return {plant,rand,update(cam,S){
  for(const pair of batches){
   const sphere=pair[0][0].boundingSphere,d=cam.position.distanceTo(sphere.center)-sphere.radius
   const detail=d<[19,38,76][S.quality]
   for(const m of pair[0])m.visible=detail
   const mid=d<[110,230,460][S.quality]
   for(const m of pair[1])m.visible=!detail&&mid
   pair[2][0].visible=!mid&&d<[930,1720,2500][S.quality]
  }
 },dispose(){tex.dispose();distant.dispose();billboard.dispose();leaf.dispose();trunk.dispose()}}
}
