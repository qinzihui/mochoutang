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
    for(let j=-2;j<=2;j++)for(let k=0;k<9;k++){
     const a=u+j*.436,y=B+.65+.59*k
     beam([a,y,9.475],[a,y,9.54],.083,.049,8,8,1.3)
    }
    const a=x+s*.45,y=B+2.83
    for(const [d,r,b] of [[9.48,.28,.22],[9.54,.15,.075]])
     beam([a,y,d],[a,y,d+.09],r,b,8,12,1.2)
    const pt=j=>[a+.174*Math.sin(j*Math.PI/8),y-.167+.2*Math.cos(j*Math.PI/8),9.655]
    for(let j=0;j<16;j++)beam(pt(j),pt(j+1),.034,.034,8,7,1.48)
   }
   box(x,B+6,9.51,5.2,.29,.18,7,1.54)
   for(let j=-6;j<=6;j++)beam([x+j*.373,B+6.14,9.61],[x+j*.373,B+6.14,9.66],.112,.032,8,6)
  }
  flush()
  for(const s of [-1,1]){
   hall(67*s,0,48,18,2,'配殿','bank',H)
   hall(59*s,-42,32,14,1,'后苑',false,H)
   set('长廊',s*92,42,H+6,H)
   for(let i=0;i<17;i++)for(const j of [-1,1])post(s*92+j*2,H,11+i*4,4,.23)
   box(s*92,H+3.85,43,5,.34,66,3)
   roof(s*92,H+4,43,8,69,2)
   box(s*105,H-1,11,1.4,5.5,153,6,.76)
   box(s*105,H+4.5,11,2.25,.42,154,2)
   box(s*55.5,H-1,87,99,6,1.52,6,.71)
   box(s*55.5,H,87,99,1,1.74,0)
   roof(s*55.5,H+5,87,100,3,.84,'bank')
   for(let x=10;x<105;x+=8)box(s*x,H,87,1.04,5,1.92,6)
   for(let x of [12,38])box(x*s,H,45.5,.53,.46,19,0)
   for(let z of [36,55])box(25*s,H,z,26,.46,.53,0)
   for(const j of [-1,1])for(const x of [3.5,7.6])post(x*s,H,74+j*3,4.55,.31)
   flush()
  }
  hall(0,-42,37,15,2,'后殿',false,H)
  set('临水亭',0,74,H+10,H)
  box(0,H,74,18,.32,9,0)
  box(0,H+4.43,74,16,.51,7,3)
  hip(0,H+4.92,74,21,12,4.55)
  box(0,H-1,-65,210,6,1.6,6,.77)
  roof(0,H+5,-65,211,3,1)
 }})
 const pools=new T.Group()
 pools.position.copy(at(0,0));pools.rotation.y=6.45*D;group.add(pools)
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
 const petals=new T.InstancedMesh(new T.PlaneGeometry(.065,.042),new T.MeshStandardMaterial({color:0xffbcb2,side:T.DoubleSide}),2600)
 for(let j=0;j<petals.count;j++){
  const a=rand()*2*Math.PI,r=rand()*6
  const x=(j%2?1:-1)*(18+Math.cos(a)*r),z=(j%4<2?25:65)+Math.sin(a)*r
  sprig.position.set(x,.017+rand()*.013,z)
  sprig.scale.setScalar(.68+rand());sprig.rotation.set(-1.54,.16*rand(),a)
  sprig.updateMatrix();petals.setMatrixAt(j,sprig.matrix)
 }
 pools.add(petals)
 const oldPaint=new T.Color(0x8c774a),springTurf=new T.Color(0x82994b),white=new T.Color(0xe4e3df)
 const oriole=Shangyang.oriole(group)
 return {dispose:pines.dispose,update(camera,S){
  pines.update(camera,S)
  turf.material.color.copy(oldPaint).lerp(springTurf,S.plants.grass).lerp(white,light.U.coverSnow.value)
  petals.count=Math.round(2600*S.plants.petals*(1-light.U.coverSnow.value))
  group.visible=S.city||S.followTime!=null
  basin.roughness=.19+.09*Math.sin(S.clock*1.8)
  oriole(camera,S)
 }}
}
