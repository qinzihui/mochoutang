Longmen.garden=({precinct,turn,bronze,lanterns,light})=>{
 const {PI,sin,cos}=Math
 let seed=658
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fine=new T.Group();precinct.add(fine)
 function place(g,m,x,y,z,scale=1){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.setScalar(scale)
  a.castShadow=a.receiveShadow=true;fine.add(a);return a
 }
 const fixture=new T.Object3D()
 Longmen.altar(place,light)
 const map=Longmen.tablet()
 const sign=new T.MeshStandardMaterial({map,roughness:.84,emissiveMap:map,emissive:0x987846})
 for(const [z,y,w] of [[13457.4,174.96,4.25],[13533.08,172.02,3.52]]){
  place(new T.BoxGeometry(w+.18,w*.32+.17,.15),bronze,1070,y,z-.1)
  place(new T.PlaneGeometry(w,w*.32),sign,1070,y,z)
 }
 const silk=new T.MeshStandardMaterial({color:0xdb9a5a,roughness:.85,emissive:0xff8a32})
 const p=[[.23,.55],[.38,.43],[.43,.21],[.44,0],[.43,-.24],[.37,-.45],[.24,-.54]]
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(([r,h])=>new T.Vector3(0,h,r))),8,.012,4)
 const ribs=new T.InstancedMesh(rib,bronze,120)
 ribs.castShadow=ribs.receiveShadow=true;fine.add(ribs)
 let ribIndex=0
 for(const [z,y,xs] of [[13457.46,173.9,[3.68,12.12,16.7]],[13533.13,171.13,[3.83,8.16]]]){
  for(const s of [-1,1])for(const dx of xs){
   const x=1070+s*dx
   turn(p,x,y,z,silk)
   turn([[.02,-.98],[.061,-.73],[.06,-.6],[.26,-.56],[.26,-.51],[.05,-.5]],x,y,z)
   turn([[.23,.52],[.26,.6],[.027,.64],[.022,2.02]],x,y,z)
   for(let b=0;b<12;b++){
    fixture.position.set(x,y,z);fixture.rotation.set(0,b*PI/6,0);fixture.scale.setScalar(1)
    fixture.updateMatrix();ribs.setMatrixAt(ribIndex++,fixture.matrix)
   }
   lanterns.push(new T.Vector3(x,y,z))
  }
 }
 // Underplant the two sides of the forecourt, leaving its circulation paths clear.
 const pebble=new T.MeshStandardMaterial({map:light.U.stoneBase.value,color:0xfff6eb,roughness:1})
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),pebble,460),o=new T.Object3D()
 // Keep even the tips of leaves clear of raised floors, stairs and doorways.
 const occupied=(x,z,pad)=>Math.abs(x-1098)<4.9+pad&&Math.abs(z-13493)<4.9+pad||
  Math.abs(x-1031)<7.6+pad&&Math.abs(z-13485)<6.5+pad||
  Math.abs(x-1070)<6.2+pad
 rocks.count=0
 const leaf=[],rgb=[]
 for(let j=0;j<460;j++){
  const s=j%2===0?-1:1,x=1070+s*(8+R()*33),z=(j%4<2?13461:13488)+R()*9
  const h=.11+R()**4*.66
  o.position.set(x,168.015,z);o.scale.set(1.32*h,h,.9*h);o.rotation.set(R(),R()*6,R());o.updateMatrix()
  if(!occupied(x,z,h*1.38))rocks.setMatrixAt(rocks.count++,o.matrix)
  for(let i=0;i<10;i++){
   const px=x+R()*3-1.5,pz=z+R()*1.8-.9
   if(pz>13470&&pz<13488||px>1092&&Math.abs(pz-13493)<5.6)continue
   const H=.13+R()**2*.62,keep=!occupied(px,pz,1.5*H+.09)
   for(let k=0;k<10;k++){
    const a=R()*6.28,l=H*(.4+R()),w=.021+R()*.064
    const u=l*cos(a),v=l*sin(a),b=w*sin(a),c=-w*cos(a),f=.54+R()*.41
    const root=[px,168,pz],left=[px+.42*u-b,168+l*.74,pz+.42*v-c],right=[px+.42*u+b,168+l*.74,pz+.42*v+c],tip=[px+u,168+l*f,pz+v]
    const t=.55+R()*.69
    if(!keep)continue
    leaf.push(...root,...left,...right,...right,...left,...tip)
    for(const v of [.23,t,t,t,t,1.18*t])rgb.push(.11*v,.17*v,.034*v)
   }
  }
 }
 rocks.castShadow=rocks.receiveShadow=true;fine.add(rocks)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(leaf,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const planting=place(g,grass,0,0,0)
 planting.castShadow=false;planting.name='寺院 · 地被'
 return {update(cam,S){
  fine.visible=Math.hypot(cam.position.x-1070,cam.position.z-13477)<320
  silk.emissiveIntensity=.06+S.lamps*.028*(1-S.sky.daylight)
  grass.color.set(0xd6a879).lerp(new T.Color(0xf7ffd8),S.plants.grass)
  grass.visible=S.memory.snow<6
 },dispose(){map.dispose()}}
}
