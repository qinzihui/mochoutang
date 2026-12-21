// Geometry in millimetres. Local +X is the beak. The camera and actor sample the same cue.
Shangyang.oriole=group=>{
 const anchor=new T.Group(),root=new T.Group(),body=new T.Group(),twig=new T.Group()
 group.add(anchor,root);anchor.add(twig);root.add(body)
 anchor.position.copy(Shangyang.perch);anchor.rotation.y=-Math.PI/2
 anchor.scale.setScalar(.001);root.scale.setScalar(.001)
 const V=T.Vector3,black=0x191828,lemon=0xffc22c,gold=0xffae10,bark=0x594034
 const sphere=new T.SphereGeometry(1,24,16),materials=new Map()
 function mesh(parent,geometry,col,x,y,z){
  if(!materials.has(col)){
   const mat=new T.MeshStandardMaterial({color:col,roughness:col===0x130f0a?.23:.77,side:T.DoubleSide})
   // Fine diffuse feather variation and soft rim response at dusk.
   mat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
     float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
     outgoingLight*=.62+.53*max(0.,dot(normal,normalize(vec3(.4,.86,.26))))+.36*rim*rim;
     outgoingLight+=diffuseColor.rgb*.085*rim;
     #include <opaque_fragment>
    `)
   }
   materials.set(col,mat)
  }
  const m=new T.Mesh(geometry,materials.get(col));parent.add(m);m.position.set(x,y,z);return m
 }
 function oval(parent,col,x,y,z,w,h,d,r=0){
  const m=mesh(parent,sphere,col,x,y,z);m.scale.set(w,h,d);m.rotation.z=r;return m
 }
 function rod(parent,col,a,b,r,R){
  const d=new V(...b).sub(new V(...a)),v=d.clone().multiplyScalar(.5).add(new V(...a))
  const m=mesh(parent,new T.CylinderGeometry(R,r,d.length(),9),col,...v.toArray())
  m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return m
 }
 function plumage(parent,col,sections){
  const xyz=[],index=[]
  sections.forEach(([x,y,ry,rz],i)=>{
   for(let k=0;k<32;k++){
    const a=k*Math.PI/16
    xyz.push(x,y+ry*Math.cos(a),rz*Math.sin(a))
    const j=i*32+k,h=i*32+(k+1)%32
    if(i)index.push(j-32,h-32,j,h-32,h,j)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals()
  return mesh(parent,g,col,0,0,0)
 }
 plumage(body,lemon,[[-98,-12,1,1],[-63,-7,19,18],[-24,-2,31,30],[4,1,36,34],[25,6,34,33],[49,16,28,28],[69,21,14,18],[77,23,1,1]])
 const head=new T.Group();body.add(head);head.position.set(55,28,0)
 oval(head,lemon,0,0,0,36,31,31)
 oval(head,black,-26,1,0,11,10,23)
 for(const s of [-1,1]){
  oval(head,black,0,2,s*24,31,9,7,.09)
  oval(head,0xaa4c1c,11,4,s*30,6.9,6.9,2.6)
  oval(head,0x130f0a,11,4,s*31,5.6,5.6,3.1)
  oval(head,0xfffdeb,13.5,6,s*33.8,1.42,1.42,.8)
  oval(head,black,22,3,s*18,15,6,6).rotation.y=s*.6
 }
 plumage(head,0xde7350,[[24,-3,11,11],[38,-3,8,9],[56,-5,5,5],[73,-8,.5,.5]])
 plumage(head,0x83352a,[[28,-9,3,10],[51,-9,2,6],[71,-9,.25,.25]])
 const wings=[],feet=new T.Group();root.add(feet)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const feather=oval(body,i===3?gold:black,-100,-12,s*(3+4*i),64,3,5,.1)
   feather.rotation.y=s*i*.036
   oval(body,lemon,-158,-17,s*(3+i*6),9,2.8,4,.1)
  }
  const pivot=new T.Group();body.add(pivot);pivot.position.set(13,14,23*s)
  const wing=new T.Group();pivot.add(wing);wings.push({s,pivot,wing})
  oval(wing,black,-17,0,s*36,28,9,54)
  oval(wing,lemon,-7,3,s*20,25,9,30)
  for(let j=0;j<11;j++){
   const f=j/10,z=(40+f*71)*s,x=-67+f*39
   const feather=oval(wing,j%2?black:0x302d36,x,-2+f*4,z,8,3.6,43+13*f)
   feather.rotation.y=-s*(.81-.54*f)
   const bar=oval(wing,j<3?gold:0xf5d446,x+23,3+f*4,z*.69,6,2,9)
   bar.rotation.y=feather.rotation.y
  }
  rod(feet,0x66544c,[-8,-18,13*s],[2,-52,14*s],3.5,2.2)
  for(let j=-1;j<=1;j++){
   rod(feet,0x59403b,[2,-52,14*s],[13,-57,14*s+5*j],2,1.3)
   rod(feet,black,[13,-57,14*s+5*j],[10,-67,14*s+6*j],1.4,.45)
  }
 }
 const flower=new T.Group(),branchFlowers=new T.Group();group.add(flower);twig.add(branchFlowers)
 function blossom(parent,x,y,z,size){
  for(let j=0;j<5;j++){
   const a=j*2*Math.PI/5
   const p=oval(parent,j%2?0xff838d:0xffbec2,x+Math.cos(a)*size*.58,y+Math.sin(a)*size*.58,z,size*.71,size*.57,size*.22,a)
   p.rotation.y=.45*Math.cos(a)+.55
  }
  oval(parent,0xef865e,x,y,z+size*.18,size*.4,size*.4,size*.25)
  for(let i=0;i<7;i++)oval(parent,0xffdf85,x+size*.27*Math.cos(i),y+size*.27*Math.sin(i),z+size*.42,size*.074,size*.074,size*.1)
 }
 blossom(flower,17,-14,0,21)
 rod(flower,0x687128,[-6,3,0],[16,-14,0],1,1.6)
 const joint=[121,-45,0]
 for(const [a,b,r,R] of [
  [[-520,-2640,-680],[-423,-380,-530],105,52],[[-423,-380,-530],[-210,-124,-307],52,32],
  [[-210,-124,-307],[-65,-93,-82],32,17],[[-65,-93,-82],[0,-64,0],17,12],[[0,-64,0],[112,-87,37],12,5],
  [[112,-87,37],joint,5,2],[[112,-87,37],[256,-38,54],5,1], [[-210,-124,-307],[-120,144,-218],17,2],
  [[-120,144,-218],[30,127,-152],5,1],[[-65,-93,-82],[-127,-48,10],7,2]
 ]){
  rod(twig,bark,a,b,r,R)
  if(R<=5){
   for(const q of [.38,.74,1]){
    const [x,y,z]=a.map((v,i)=>mix(v,b[i],q))
    if(b!==joint)blossom(branchFlowers,x,y,z,13+q*6)
    if(b!==joint)oval(branchFlowers,0x7f9f3d,x-8,y+9,z,20,6,3,q*2)
   }
  }
 }
 return (camera,S)=>{
  const t=S.birdTime,{pos,dir,f}=Shangyang.bird(t)
  const active=pos.distanceTo(camera.position)<90
  anchor.visible=Shangyang.perch.distanceTo(camera.position)<75
  branchFlowers.visible=S.plants.peach>.09
  root.visible=active&&f<1&&(S.plants.willow>.25||S.followTime!=null)
  flower.visible=root.visible&&branchFlowers.visible&&t>=134
  if(!root.visible)return
  root.position.copy(pos)
  const spread=Pond.smooth(145.8,146.35,t),peck=Pond.smooth(142,143.6,t)*Pond.smooth(145.2,144,t)
  root.rotation.y=mix(-Math.PI/2,Math.atan2(-dir.z,dir.x),spread)
  body.rotation.z=-.52*peck+spread*(dir.y*.63+.046*Math.sin(29*t))
  head.rotation.y=(1-spread)*(1-peck)*(.33*Math.sin(t*2)+.15)
  head.rotation.z=(1-peck)*.055*Math.sin(4*t)
  feet.visible=spread<.54
  const stroke=.19+.93*Math.sin(t*31)*(.65+.35*Math.sin(t*2))
  for(const {s,pivot,wing} of wings){
   pivot.rotation.x=-s*mix(-.18,stroke,spread)
   wing.rotation.y=-s*(1-spread)*1.35
   wing.scale.set(.245+.755*spread,1,.71+.29*spread)
  }
  if(t<143.75)anchor.localToWorld(flower.position.set(...joint))
  else head.localToWorld(flower.position.set(72,-8,0))
  flower.scale.setScalar(.001);flower.rotation.y=root.rotation.y+.21
 }
}
