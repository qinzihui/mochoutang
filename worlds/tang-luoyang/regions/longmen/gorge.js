Longmen.gorge=({group,light,lake})=>{
 const woods=Longmen.forest(group,light,761),R=woods.rand,trees=[]
 for(let i=0;i<16000;i++){
  const x=500+R()*2010,z=10300+R()*4720
  if(Math.abs(x-Longmen.yi(z))<Longmen.width(z)+8||Math.abs(x-Longmen.road(z))<6||
    Math.abs(x-1070)<186&&z>13300||x>1240&&x<1380&&Math.abs(z-12480)<65||
    Math.abs(ground(x+3,z)-ground(x-3,z))>5.6)continue
  trees.push([x,z,4+R()*10])
 }
 // Small groves trace the banks and the eroded breaks below the rock face.
 for(let i=0;i<2670;i++){
  const z=9250+R()*7330,side=i%2?1:-1
  const x=Longmen.yi(z)+side*(Longmen.width(z)+13+R()**2*145)
  if(Math.abs(x-1070)<170&&Math.abs(z-13476)<155||side<0&&Math.abs(z-12480)<61)continue
  if(Math.abs(ground(x+3,z)-ground(x-3,z))<4.1)trees.push([x,z,3.6+R()*8])
 }
 woods.plant(trees)
 const cliff=new T.Group();group.add(cliff)
 const bush=new T.BufferGeometry(),leaves=[],color=[]
 for(let k=0;k<42;k++){
  const a=R()*6.28,f=.19+R()*.87,c=Math.cos(a),s=Math.sin(a),w=.023+R()*.069
  const x=f*c,z=f*s,y=(1-f*.67)*(.38+R()*.89)
  leaves.push(0,-.12,0,x*.64+w*s,y,z*.64-w*c,x*.64-w*s,y,z*.64+w*c,
   x*.64+w*s,y,z*.64-w*c,x*.64-w*s,y,z*.64+w*c,x,y*.81,z)
  const q=R(),v=.71+R()*.52
  for(const t of [.15,v,v,v,v,v*1.34])color.push((.085+.085*q)*t,(.142+.075*q)*t,.041*t)
 }
 bush.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
 bush.setAttribute('color',new T.Float32BufferAttribute(color,3));bush.computeVertexNormals()
 const sedge=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const thickets=[]
 for(let z0=11520;z0<12800;z0+=80){
  const o=new T.Object3D(),m=new T.InstancedMesh(bush,sedge,350)
  m.count=0
  for(let j=0;j<350;j++){
   const z=z0+80*R()
   if(Math.abs(z-12480)<38)continue
   const x=j%3===0?Longmen.yi(z)-Longmen.width(z)-3-R()*5:Longmen.scarp(z)+3+R()*27
   const y=ground(x,z),h=.24+R()**2*1.72
   if(Math.abs(x-Longmen.trail(z))<2.5||Longmen.margin(x,z)<2.2||y<Longmen.waterAt(z)+.86||Math.abs(x-Longmen.road(z))<4)continue
   if(Math.abs(ground(x+1,z)-ground(x-1,z))>1.3)continue
   o.position.set(x,y-.068,z);o.rotation.y=R()*6.28;o.scale.set(h,h*(.48+R()*.62),h)
   o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,new T.Color().setScalar(.58+R()*.65))
  }
  m.receiveShadow=true;cliff.add(m);thickets.push([m,z0+40])
 }
 const rock=new T.MeshStandardMaterial({map:light.U.stoneBase.value,roughness:.97,color:0xfffde4})
 const blocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),rock,3000),obj=new T.Object3D()
 blocks.count=0
 for(let j=0;j<1450;j++){
  const z=11550+R()*1330,west=j%3===0
  const x=Longmen.yi(z)+(west?-1:1)*(Longmen.width(z)+(west?1:18)+R()*12)
  if(Math.abs(z-12480)<60&&west)continue
  const size=R()**3*4+.4
  if(Math.abs(x-Longmen.road(z))<5+size*1.5)continue
  obj.position.set(x,ground(x,z)-size*.4,z)
  obj.rotation.set(R()*.4,R()*6,R()*.47);obj.scale.set(size,size*(.45+R()),size*(1+R()))
  obj.updateMatrix();blocks.setMatrixAt(blocks.count++,obj.matrix)
 }
 for(let i=0;i<1550;i++){
  const z=11570+R()*1170,x=Longmen.scarp(z)+3+R()**2*11
  if(Math.abs(z-12480)<85||Math.abs(x-Longmen.trail(z))<2.8)continue
  const h=.13+R()**3*1.28,y=ground(x,z)
  obj.position.set(x,y-h*.24,z);obj.scale.set(h,h*.78,h*(.9+R()*.9));obj.rotation.set(R()*.39,R()*6,R()*.29)
  obj.updateMatrix();blocks.setMatrixAt(blocks.count++,obj.matrix)
 }
 blocks.receiveShadow=true;cliff.add(blocks)
 build(cliff,light.city,{construct({set,flush,box,roof,beam}){
  for(let j=0;j<110;j++)box(1302.2+j*.4,173.8-j*.176,12480,.413,.34,7,0,.86+R()*.18)
  for(let s of [-1,1]){
   beam([1302,174.84,12480+3.62*s],[1346,155.48,12480+3.62*s],.12,.12,3)
   for(let i=0;i<23;i++)box(1302+i*2,173.93-i*.88,12480+3.62*s,.22,1.06,.22,0)
  }
  for(let j=0;j<4;j++){
   const x=1770+j*28,z=12344+j*19,y=ground(x,z)
   box(x,y-6,z,21,11,15,1);roof(x,y+5,z,25,19,5,'bank')
  }
 }})
 return {update(cam,S){woods.update(cam,S);for(const [m,z] of thickets)m.visible=Math.hypot(Longmen.scarp(z)+25-cam.position.x,z-cam.position.z)<[110,186,320][S.quality];sedge.color.set(0xc2a075).lerp(new T.Color(0xffffff),S.plants.grass)},dispose(){woods.dispose()}}
}
