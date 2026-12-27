// A conjectural riverside court, using the common tile profiles and surface shaders.
Shangyang.build=({group,light})=>{
 const {H,project,at}=Shangyang,B=H+2.4
 const architecture=new T.Group()
 group.add(architecture)
 build(architecture,light.city,{project,construct(kit){
  const {box,beam,roof,set,flush,hall,rand}=kit,{hip,dou}=Longmen.timber(kit)
  const post=(x,y,z,h,r)=>{
   beam([x,y,z],[x,y+.28,z],r*1.6,r*1.32,0,12,1.26)
   beam([x,y+.27,z],[x,y+h,z],r,r*.83,6,14,.88)
   for(const dy of [.32,h-.37,h-.26])beam([x,y+dy,z],[x,y+dy+.067,z],r*1.04,r*1.04,8,14)
  }
  set('上阳宫',0,0,B+20,H)
  box(0,H-1,11,210,1,152,5,1.42)
  for(let i=-3;i<=3;i++)for(let j=0;j<64;j++)
   box(i*1.67,H-.02,23.5+j,1.65,.028,.979,0,.7+rand()*.28)
  box(0,H,0,64,2.38,34,0,1.08)
  for(const y of [H+.17,B-.37,B-.19])box(0,y,0,64.5,.16,34.36,0,1.37)
  for(let i=0;i<15;i++)box(0,H+i*.16,22.8-i*.4,12,.16,.414,0,1.1+rand()*.33)
  for(const s of [-1,1]){
   beam([s*6,H+.08,23],[s*6,B+.08,17],.32,.32,0,8,1.42)
   for(let j=0;j<=10;j++){
    const x=s*(6.5+j*2.51)
    box(x,B,16.7,.3,1.2,.3,0,1.18)
    beam([x,B+1.2,16.7],[x,B+1.53,16.7],.24,.04,0,8,1.35)
    if(j<10){
     box(x+s*1.25,B+.83,16.7,2.51,.16,.22,0,1.42)
     box(x+s*1.25,B+.13,16.7,2.51,.51,.12,0,1.17)
    }
   }
  }
  flush()
  set('上阳正殿',0,0,B+20,B)
  box(0,B,0,48,8.8,18,3,.45)
  for(const s of [-1,1]){
   for(let i=-4.5;i<=4.5;i++){
    const x=i*5.48
    post(x,B,s*11.5,7.24,.427)
    dou(x,B+6.95,s*11.5,s,1.28)
    if(i<4.5)dou(x+2.74,B+7.41,s*11.5,s,.94)
   }
   for(const [y,h,m,z] of [[6.35,.47,6,11.5],[6.77,.16,8,11.56],[6.91,.43,7,11.52],[8.27,.32,6,13],[8.73,.25,7,14.1]])
    box(0,B+y,s*z,51,h,.7,m)
  }
  box(0,B+7.39,0,51,1.89,24,3,.64)
  hip(0,B+9.31,0,60,31,8.9,true)
  flush()
  set('金殿朱扉',0,9,B+7,B)
  post(-23.85,B,9.2,6.78,.28)
  for(let i=-4;i<=4;i++){
   const x=i*5.3
   post(x+2.65,B,9.2,6.78,.28)
   box(x,B+.05,9.19,5.1,6.8,.36,3,.66)
   for(const s of [-1,1]){
    const u=x+s*1.2
    box(u,B+.23,9.41,2.35,5.66,.13,6,.8+rand()*.24)
    for(const y of [.26,5.75,6.32])box(u,B+y,9.49,2.39,.11,.083,8,.87)
    for(const dx of [-1.11,1.11])box(u+dx,B+.3,9.49,.075,5.47,.082,8)
    if(Math.abs(i)>1){
     box(u,B+1.5,9.5,2.12,3.94,.08,4,.45)
     for(let j=-5;j<=5;j++)box(u+j*.188,B+1.49,9.57,.052,4,.07,3,1.24)
     for(let j=0;j<=4;j++)box(u,B+1.55+j*.936,9.61,2.16,.074,.065,6)
     continue
    }
   }
   box(x,B+6,9.51,5.2,.29,.18,7,1.54)
   for(let j=-6;j<=6;j++)beam([x+j*.373,B+6.14,9.61],[x+j*.373,B+6.14,9.66],.112,.032,8,6)
  }
  flush()
  for(const s of [-1,1]){
   hall(67*s,0,48,18,2,'配殿','bank',H)
   if(s<0)hall(59*s,-42,32,14,1,'后苑',false,H)
   set('长廊',s*92,42,H+6,H)
   for(let i=0;i<17;i++)for(const j of [-1,1])post(s*92+j*2,H,11+i*4,4,.23)
   box(s*92,H+3.85,43,5,.34,66,3)
   // The ridge follows the colonnade. Rotate all eaves, rafters and caps together.
   const turn=([x,y,z])=>[s*92-z,y,43+x]
   const gallery=Longmen.timber({rand,
    box:(x,y,z,w,h,d,...args)=>box(s*92-z,y,43+x,d,h,w,...args),
    beam:(a,b,...args)=>beam(turn(a),turn(b),...args),
    tri:(a,b,c,...args)=>kit.tri(turn(a),turn(b),turn(c),...args),
    quad:(a,b,c,d,...args)=>kit.quad(turn(a),turn(b),turn(c),turn(d),...args)})
   gallery.hip(0,H+4.48,0,68,8,2)
   box(s*92,H,43,5,.098,65,0,.86)
   for(const j of [-1,1]){
    box(s*92+j*2,H+4,43,.29,.42,66,6)
    for(let i=0;i<16;i++)box(s*92+j*2,H+3.35,13+i*4,.22,.38,4,7)
   }
   box(s*105,H-1,11,1.4,5.5,153,6,.76)
   box(s*105,H+4.5,11,2.25,.42,154,2)
   box(s*57.5,H-1,Shangyang.gate.z,95,6,1.52,6,.71)
   box(s*57.5,H,87,95,1,1.74,0)
   roof(s*57.5,H+5,Shangyang.gate.z,96,3,.84,'bank')
   for(let x=14;x<105;x+=8)box(s*x,H,Shangyang.gate.z,1.04,5,1.92,6)
   for(let x of [12,38])box(x*s,H,45.5,.53,.46,19,0)
   for(let z of [36,55])box(25*s,H,z,26,.46,.53,0)
   flush()
  }
  hall(0,-42,37,15,2,'后殿',false,H)
  // A through passage on the wall centreline. Both leaves open into the court.
  const {z,clear,bay}=Shangyang.gate
  set('上阳宫门',0,z,H+13,H)
  box(0,H-.62,z,21,.76,10,0,1.28)
  for(let j=0;j<14;j++)for(let i=-2;i<=2;i++)
   box(i*1.56,H-.57,z+5.5+j*1.42,1.545,.59,1.41,0,.87+.34*rand())
  for(const s of [-1,1]){
   // Solid side bays abut the wall. Deep reveals and a pair of red lacquer doors.
   box(s*(10+clear)/2,H,z,10-clear,5.58,5.7,6,.84)
   box(s*6.62,H,z,6.7,.71,6,0,1.06)
   box(s*(clear-.09),H+.16,z-1.58,.19,4.99,3.19,6,1.21)
   for(const h of [.35,1.7,3.6,4.91])box(s*(clear-.21),H+h,z-1.58,.09,.105,3.16,8,1.23)
   for(const f of [-1,1]){
    for(const x of [bay,9.6]){
     post(s*x,H+.14,z+f*3.44,5.69,.379)
     dou(s*x,H+5.69,z+f*3.44,f,1.04)
    }
    dou(s*6.6,H+6.06,z+f*3.44,f,.78)
    box(s*6.65,H+1.51,z+f*2.91,4.52,2.71,.2,3,.43)
    for(let i=-9;i<=9;i++)box(s*6.65+i*.219,H+1.6,z+f*3.05,.086,2.48,.13,6,1.28)
    for(const y of [1.51,1.94,3.64,4.04])box(s*6.65,H+y,z+f*3.12,4.63,.097,.11,3,1.73)
    for(const h of [.95,4.61])box(s*6.65,H+h,z+f*2.95,5.62,.13,.15,8)
   }
  }
  box(0,H+5.24,z,19.9,2.05,7.1,3,.67)
  for(const f of [-1,1]){
   for(const [h,d,m] of [[5.19,.43,6],[5.61,.105,8],[5.71,.46,7],[6.16,.11,8]])
    box(0,H+h,z+f*3.67,20.35,d,.51,m,1.22)
   box(0,H+6.88,z+f*5.4,21.8,.33,.48,6)
   for(let x=-9;x<=9;x+=1.5)beam([x,H+5.93,z+f*3.9],[x,H+5.93,z+f*3.965],.13,.023,8,8)
  }
  box(0,H+7.06,z,21,.48,10.8,3,.54)
  box(0,H+5.21,z+4.21,4.75,1.63,.33,3,.55)
  hip(0,H+7.54,z,26,14,4.58,true)
  flush()
  set('后墙',0,-65,H+6,H)
  box(0,H-1,-65,210,6,1.6,6,.77)
  roof(0,H+5,-65,211,3,1)
 }})
 const pools=new T.Group()
 pools.position.copy(at(0,0));pools.rotation.y=6.45*D;group.add(pools)
 const disposeFittings=palaceFittings(pools)
 const basin=new T.MeshStandardMaterial({color:0x456962,roughness:.2})
 for(const s of [-1,1]){
  const pond=new T.Mesh(new T.PlaneGeometry(26,19),basin)
  pond.rotation.x=-Math.PI/2;pond.position.set(25*s,.28,45.5);pools.add(pond)
  for(let j=0;j<9;j++){
   const rock=new T.Mesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x706758,flatShading:true}))
   rock.scale.set(1.09,1+Math.sin(j*12.3)*.8,.87)
   rock.position.set(s*(29+Math.sin(j*5)*3),.22,41+j*.81)
   rock.rotation.z=j*.75;pools.add(rock)
  }
 }
 // Cluster the outer windbreaks clear of the riverside riding lane.
 const pines=Longmen.forest(group,light,834),stand=[]
 const {rand}=pines
 for(let i=0;i<52;i++){
  const cx=rand()*740-370,cz=-85-rand()*293
  for(let j=0;j<24;j++)stand.push([...project(cx+rand()*42,cz-rand()*30),10+rand()*20])
 }
 for(const sign of [-1,1])for(let i=0;i<53;i++){
  stand.push([...project(sign*(109+rand()*23),-67+rand()*141),8+rand()*11])
  if(i%3===0)stand.push([...project(sign*(48+rand()*31),24+rand()*38),5+rand()*8])
 }
 pines.plant(stand)
 // Fine lawn borders and irregular stone courses around the basins.
 const turf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x82994b}),620)
 const sprig=new T.Object3D()
 for(let i=0;i<turf.count;i++){
  const x=(i%2?1:-1)*(10+rand()*32),z=rand()>.5?31+rand()*4:56+rand()*4
  sprig.position.set(x,.06,z)
  sprig.scale.set(.34+rand()*.82,.13+rand()*.49,.32+rand()*.8)
  sprig.rotation.y=rand()*6.28;sprig.updateMatrix();turf.setMatrixAt(i,sprig.matrix)
  turf.setColorAt(i,new T.Color().setScalar(.42+rand()*.57))
 }
 pools.add(turf)
 const lobe=new T.Shape()
 lobe.moveTo(0,0)
 lobe.bezierCurveTo(-.022,.015,-.009,.035,0,.028)
 lobe.bezierCurveTo(.01,.036,.022,.014,0,0)
 const petals=new T.InstancedMesh(new T.ShapeGeometry(lobe,4),new T.MeshStandardMaterial({side:T.DoubleSide}),2600)
 for(let j=0;j<petals.count;j++){
  const a=rand()*2*Math.PI,r=rand()*6
  const x=(j%2?1:-1)*(18+Math.cos(a)*r),z=(j%4<2?25:65)+Math.sin(a)*r
  sprig.position.set(x,.017+rand()*.013,z)
  sprig.scale.setScalar(.68+rand());sprig.rotation.set(-1.54,.16*rand(),a)
  sprig.updateMatrix();petals.setMatrixAt(j,sprig.matrix)
  petals.setColorAt(j,new T.Color(0xf1889b).lerp(new T.Color(0xffdfd7),rand()))
 }
 pools.add(petals)
 const oldPaint=new T.Color(0x8c774a),springTurf=new T.Color(0x82994b),white=new T.Color(0xe4e3df)
 const oriole=Shangyang.oriole(group),chamber=Shangyang.chamber(pools,architecture,light)
 return {dispose(){disposeFittings();pines.dispose();chamber.dispose()},update(camera,S){
  pines.update(camera,S)
  turf.material.color.copy(oldPaint).lerp(springTurf,S.plants.grass).lerp(white,light.U.coverSnow.value)
  petals.count=Math.round(2600*S.plants.petals*(1-light.U.coverSnow.value))
  group.visible=S.city||S.followTime!=null
  basin.roughness=.19+.09*Math.sin(S.clock*1.8)
  oriole(camera,S);chamber.update(camera,S)
 }}
}

// Local metres, +Z faces the river. Repeated fittings share one draw per profile.
function palaceFittings(root){
 const brass=new T.MeshStandardMaterial({color:0xe5a344,roughness:.37,metalness:.26})
 const bronze=new T.MeshStandardMaterial({color:0x965021,roughness:.48,metalness:.22})
 // Reflected light from the courtyard and eaves, scaled by the scene's illumination.
 for(const mat of [brass,bronze])mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float line=exp(-pow(abs(R.y-.26)*8.,2.));
   float sky=smoothstep(-.14,.39,R.y);
   outgoingLight*=.41+.87*sky+1.5*line+.45*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   #include <opaque_fragment>
  `)
 }
 const batches=new Map(),tool=new T.Object3D()
 const dome=new T.SphereGeometry(1,16,10),rim=new T.TorusGeometry(1,.115,9,32)
 const hoop=new T.TorusGeometry(1,.165,12,48),boss=new T.SphereGeometry(1,20,14)
 function place(g,x,y,z,w,h,d,angle=0){
  tool.position.set(x,y,z);tool.rotation.z=angle;tool.scale.set(w,h,d);tool.updateMatrix()
  if(!batches.has(g))batches.set(g,[])
  batches.get(g).push(tool.matrix.clone())
 }
 for(const bay of [-5.3,0,5.3])for(const sign of [-1,1]){
  const x=bay+sign*.46,y=4.69
  for(let j=-2;j<=2;j++)for(let k=0;k<9;k++){
   const a=bay+sign*1.2+j*.436,b=2.4+.65+.59*k
   if(Math.hypot(a-x,b-y+.14)<.42)continue
   place(dome,a,b,9.473,.083,.083,.071)
  }
  // A recessed bronze rosette, raised lobes, pivot and hanging ring.
  place(boss,x,y,9.478,.302,.302,.062)
  place(rim,x,y,9.522,.248,.248,.185)
  for(let i=0;i<12;i++){
   const k=i*Math.PI/6
   place(dome,x+.158*Math.cos(k),y+.158*Math.sin(k),9.54,.087,.039,.031,k)
  }
  place(dome,x,y,9.578,.104,.102,.11)
  place(hoop,x,y-.197,9.663,.189,.218,.179)
 }
 for(const [g,list] of batches){
  const mesh=new T.InstancedMesh(g,g===boss?bronze:brass,list.length)
  list.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 }
 const board=document.createElement('canvas');board.width=1024;board.height=332
 const p=board.getContext('2d')
 p.fillStyle='#102927';p.fillRect(0,0,1024,332)
 for(const d of [7,19,31]){
  p.strokeStyle=d===19?'#957031':'#efc16e';p.lineWidth=d===7?11:3
  p.strokeRect(d,d,1024-2*d,332-2*d)
 }
 p.font='242px KaiTi, STKaiti, serif';p.textAlign='center';p.textBaseline='middle'
 p.fillStyle='#ffdb86'
 Array.from('宮陽上').forEach((glyph,i)=>p.fillText(glyph,228+284*i,170))
 const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const plaque=new T.Mesh(new T.PlaneGeometry(4.58,1.48),new T.MeshStandardMaterial({map,roughness:.59}))
 plaque.position.set(0,6.021,Shangyang.gate.z+4.382);root.add(plaque)
 return ()=>map.dispose()
}
