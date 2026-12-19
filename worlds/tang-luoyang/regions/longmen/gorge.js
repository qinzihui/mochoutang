Longmen.gorge=({group,light,lake})=>{
 const woods=Longmen.forest(group,light,761),R=woods.rand,trees=[]
 const p=[],idx=[],uv=[]
 for(let z=10200;z<=14600;z+=5){
  const r=Longmen.width(z)
  let n=0
  for(const a of [-1.16,-1,-.97,-.86,-.6,0,.6,.86,.97,1,1.16]){
   const k=p.length/3
   p.push(Longmen.yi(z)+a*r,Longmen.level,z);uv.push(Math.max(.04,5*(1-Math.abs(a))),0)
   if(n++&&k>=11)idx.push(k-12,k-11,k,k-12,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const yi=new T.Mesh(geo,light.water);lake.add(yi)
 for(let i=0;i<9800;i++){
  const x=520+R()*1740,z=11100+R()*2560
  if(Math.abs(x-Longmen.yi(z))<Longmen.width(z)+8||Math.abs(x-Longmen.road(z))<6||
    Math.abs(x-1070)<186&&z>13300||x>1240&&x<1380&&Math.abs(z-12480)<65||
    Math.abs(ground(x+3,z)-ground(x-3,z))>5.6)continue
  trees.push([x,z,4+R()*10])
 }
 woods.plant(trees)
 const cliff=new T.Group();group.add(cliff)
 const rock=new T.MeshStandardMaterial({map:light.U.stoneBase.value,roughness:.97,color:0xf0e9dc})
 const blocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),rock,1450),obj=new T.Object3D()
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
 blocks.receiveShadow=true;cliff.add(blocks)
 build(cliff,light.city,{construct({set,flush,box,roof,beam}){
  for(let z=11650;z<12510;z+=8+R()*15){
   if(Math.abs(z-12480)<55)continue
   const x=Longmen.road(z)-67+11*Math.sin(z*.024)
   for(let j=0;j<3;j++){
    if(R()<.34)continue
    const h=160+j*9+R()*4,a=x-R()*3,k=.43+R()*.77
    const Z=z+R()*4
    const block=(u,b,v,w,H,d,m,t)=>box(a+u*k,h+b*k,Z+v*k,w*k,H*k,d*k,m,t)
    const rod=(b,v,r,t)=>beam([a+k,h+b*k,Z],[a+k,h+v*k,Z],r*k,t*k,0,9)
    block(-1,-.66,0,5.8,.71,6.6,0,.74)
    for(let n=0;n<12;n++){
     const q=n*Math.PI/12
     block(.41,3.22+2.09*Math.sin(q),2.2*Math.cos(q),1.94,.72,.72,0,.81+R()*.3)
    }
    set('西山窟龛',a,z,h+6,h)
    block(0,0,0,1.7,4.26,4.4,5,.095)
    for(const s of [-1,1])block(.6,0,s*2.48,1.83,3.41,.69,0,.81)
    rod(.1,.78,1.39,.86);rod(.78,2.44,.89,.61);rod(2.44,2.76,.61,.32);rod(2.76,3.45,.48,.46);rod(3.45,3.77,.44,.19)
   }
   flush()
  }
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
 return {update(cam,S){woods.update(cam,S)},dispose(){lake.remove(yi);geo.dispose();woods.dispose()}}
}
