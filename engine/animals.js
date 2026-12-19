function animals(scene,garden,light){
 const V=T.Vector3,vec=(...v)=>new V(...v),sin=Math.sin,cos=Math.cos
 const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 const mats=new Map(),ball=new T.SphereGeometry(1,24,16)
 function mesh(parent,geo,color){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.76,side:T.DoubleSide}))
  const m=new T.Mesh(geo,mats.get(color));parent.add(m);m.castShadow=m.receiveShadow=true;return m
 }
 function oval(parent,color,x,y,z,w,h,l,angle=0){
  let m=mesh(parent,ball,color);m.position.set(x,y,z);m.scale.set(w,h,l);m.rotation.x=angle;return m
 }
 // Sweep variable elliptical sections in the sagittal plane.
 function body(parent,color,sections){
  const curve=new T.CatmullRomCurve3(sections.map(([y,z,w])=>vec(w,y,z)))
  const radii=new T.CatmullRomCurve3(sections.map((s,i)=>vec(s[3],i,0)))
  let p=[],idx=[]
  const n=32,N=sections.length*5
  for(let i=0;i<=N;i++){
   let t=i/N,o=curve.getPoint(t),dir=curve.getTangent(t),r=radii.getPoint(t).x
   let d=Math.hypot(dir.y,dir.z)||1
   for(let j=0;j<n;j++){
    let q=j*2*Math.PI/n,k=p.length/3,b=i*n+(j+1)%n
    p.push(o.x*cos(q),o.y+sin(q)*dir.z*r/d,o.z-sin(q)*dir.y*r/d)
    if(i)idx.push(k-n,b-n,k,b-n,b,k)
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  return mesh(parent,g,color)
 }
 function cord(parent,color,r,...path){
  const curve=new T.CatmullRomCurve3(path.map(p=>vec(...p)))
  return mesh(parent,new T.TubeGeometry(curve,16,r,6),color)
 }
 const horse=group(scene),coat=0x723c24,black=0x271917,leather=0x42221a,brass=0xc49853
 const torso=group(horse),legs=[],tail=group(torso,0,1.35,.77)
 body(torso,coat,[[1.16,-.91,.01,.01],[1.19,-.79,.247,.29],[1.23,-.55,.337,.428],[1.14,-.13,.381,.427],[1.15,.26,.356,.377],[1.22,.56,.35,.39],[1.18,.79,.256,.31],[1.2,.9,.02,.04]])
 const neck=group(torso,0,1.32,-.5)
 body(neck,coat,[[-.16,.14,.22,.22],[.11,-.04,.256,.311],[.36,-.217,.19,.276],[.556,-.436,.125,.197],[.607,-.621,.1,.113]])
 const head=group(neck,0,.602,-.554)
 body(head,coat,[[.042,.106,.038,.063],[.02,.004,.139,.154],[-.092,-.131,.155,.163],[-.19,-.224,.115,.119],[-.263,-.36,.092,.088],[-.31,-.452,.112,.083],[-.352,-.516,.066,.042]])
 oval(head,0x3b2421,0,-.328,-.44,.118,.093,.112)
 for(let k of [-1,1]){
  oval(head,black,k*.092,-.31,-.49,.024,.025,.037)
  const ear=group(head,k*.083,.095,-.06);ear.rotation.z=-k*.24
  body(ear,coat,[[0,0,.036,.043],[.09,-.009,.043,.052],[.17,-.037,.026,.034],[.22,-.058,.002,.002]])
  oval(ear,0x38201a,0,.111,-.058,.026,.077,.011,-.19)
  cord(head,leather,.014,[0,.149,-.009],[k*.081,.125,.025],[k*.133,.046,.022],[k*.154,-.05,-.078])
  oval(head,brass,k*.133,.046,.031,.015,.015,.01)
  oval(head,0x150e0c,k*.14,-.042,-.174,.021,.027,.031)
  oval(head,0xffebc8,k*.159,-.032,-.185,.004,.005,.005)
  cord(head,leather,.015,[k*.086,.1,.04],[k*.15,-.063,-.084],[k*.114,-.279,-.373])
  cord(head,leather,.014,[k*.12,-.321,-.389],[k*.103,-.232,-.394],[0,-.189,-.435])
  oval(head,brass,k*.122,-.294,-.381,.022,.031,.031)
  cord(neck,leather,.011,[k*.122,.31,-.954],[k*.17,.217,-.691],[k*.27,.25,-.284],[k*.252,.39,.138])
  for(let j of [-1,1]){
   let leg=group(horse,k*.205,1.163,j*.549),lower=group(leg,0,-.547,j*.038)
   body(leg,coat,[[.14,0,.085,.103],[-.031,0,.14,.177],[-.237,j*.019,.117,.152],[-.435,j*.053,.065,.078],[-.562,j*.038,.055,.06]])
   body(lower,0x47231a,[[.05,0,.06,.061],[-.01,0,.061,.068],[-.299,-.016,.037,.046],[-.41,-.026,.049,.057],[-.51,-.097,.043,.051]])
   oval(lower,0x302622,0,-.555,-.122,.068,.068,.094)
   legs.push({leg,lower,k,j})
  }
  oval(torso,0x77332a,k*.32,1.325,.05,.081,.26,.389)
  cord(torso,brass,.012,[k*.38,1.46,-.31],[k*.406,1.27,.02],[k*.371,1.38,.396])
 }
 oval(torso,leather,0,1.577,.03,.335,.113,.409)
 for(let j of [-1,1])oval(torso,0x562918,0,1.662,j*.332,.317,.153,.073)
 // The mane follows the poll and crest, then falls to one side of the neck.
 body(neck,black,[[.71,-.605,.025,.022],[.758,-.53,.061,.042],[.728,-.39,.071,.056],[.595,-.164,.067,.066],[.391,.047,.056,.052],[.284,.13,.019,.019]])
 for(let i=0;i<64;i++){
  const f=i/63,b=.014*sin(i*3.9),x=.052+.025*f
  const y=.787-.48*f*f-.025*f,z=-.557+.678*f
  cord(neck,[0x321f18,0x231615,0x493026,0x39231b][i%4],.009,
   [-.02,y-.044,z],[x*.54,y+b*.33,z+.013],[x+.027,y-.034+b,z+.048],
   [.155+f*.1,y-.19+b,z+.128],[.16+f*.11,y-.265+b*2,z+.19])
 }
 for(let i=0;i<38;i++){
  cord(tail,black,.013,[0,0,0],[.067*cos(i*2),-.22,.208],[.11*sin(i),-.66,.245], [.093*cos(i),-.96-.17*sin(i*3),.328])
 }
 const pairs=[]
 function duck(male){
  let g=group(scene),head=group(g,0,.181,-.128),wings=[]
  let tan=male?0x9f5425:0x847464,cream=0xf6e4bd
  oval(g,cream,0,.043,0,.118,.105,.229)
  oval(g,male?0x572633:0x6f6253,0,.082,-.118,.115,.128,.124)
  oval(head,male?0x194839:0x695947,0,.042,0,.082,.084,.088)
  oval(head,male?0xab3435:0x675048,0,.026,-.099,.032,.018,.059)
  for(let k of [-1,1]){
   oval(head,cream,k*.066,.047,.004,.016,.032,.091,-.28)
   oval(head,0x0e0c09,k*.077,.052,-.033,.009,.011,.012)
   oval(head,0xffffff,k*.085,.056,-.037,.002,.002,.002)
   if(male){
    oval(head,0xbc6723,k*.063,.002,.019,.026,.069,.05,-.66)
    oval(head,0x32212e,k*.03,.093,.064,.037,.027,.106,.32)
   }
   const w=group(g,k*.088,.112,.017);wings.push(w)
   oval(w,tan,0,-.021,.041,.033,.063,.159,-.19)
   for(let n=0;n<7;n++)oval(w,n%2?0x483d31:0x655448,k*.018,-n*.006,.115-n*.013,.016,.023,.106,-.22)
   oval(w,male?0x163744:0x3d5050,k*.026,-.004,.07,.016,.031,.089,-.14)
   if(male){
    oval(w,0xf3c576,k*.008,.053,.066,.016,.099,.054,-.54)
    oval(w,0xde6521,k*.018,.058,.071,.013,.09,.049,-.54)
   }
   oval(g,0xcf723b,k*.06,-.05,.09,.035,.01,.055)
  }
  pairs.push({g,head,wings,male})
 }
 duck(true);duck(false)
 // Short river traffic and travellers, shared across the two periods.
 const boat=group(scene)
 body(boat,0x563421,[[.41,-3.8,.012,.02],[.17,-2.75,.61,.24],[.09,-.3,.96,.32],[.16,2.5,.72,.27],[.34,3.54,.01,.04]])
 for(let k of [-1,1]){
  cord(boat,0x996335,.063,[0,.44,-3.8],[.69*k,.35,-2.6],[.93*k,.31,0],[.73*k,.34,2.46],[0,.4,3.55])
  cord(boat,0x59361f,.042,[.76*k,.29,-.84],[.76*k,1.65,-.84])
  cord(boat,0x59361f,.042,[.76*k,.29,1.68],[.76*k,1.65,1.68])
 }
 oval(boat,0x9a6d3d,0,1.57,.46,1.11,.31,1.76)
 let oar=cord(boat,0x79543a,.052,[.25,1.11,-2.04],[1.05,.48,-1.9],[2.09,-.23,-1.56])
 function figure(parent,color){
  let g=group(parent),feet=[]
  body(g,color,[[.21,0,.235,.19],[.43,0,.227,.169],[.97,0,.142,.137],[1.27,0,.227,.143],[1.4,0,.12,.094]])
  oval(g,0xba8a67,0,1.525,0,.111,.152,.114)
  oval(g,black,0,1.617,.012,.123,.086,.131)
  oval(g,black,0,1.7,.043,.069,.067,.057)
  oval(g,leather,0,1.003,0,.162,.051,.142)
  for(let k of [-1,1]){
   oval(g,color,k*.206,1.039,-.084,.097,.292,.142,.41)
   feet.push(oval(g,black,k*.091,.132,0,.067,.17,.096))
  }
  return {g,feet}
 }
 figure(boat,0x42545a).g.position.set(0,.33,-1.93)
 const walkers=[0x605343,0x907051,0x485958,0xa17b66].map(c=>figure(scene,c))
 const self=figure(scene,0x5c5750)
 const birds=Array.from({length:7},()=>{
   let g=group(scene),w=[]
   oval(g,0x46352e,0,0,0,.048,.044,.112)
   for(let k of [-1,1]){
    const wing=group(g)
    oval(wing,0x302923,.118*k,0,0,.143,.019,.052)
    w.push(wing)
   }
   return {g,w}
 })
 const petals=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshLambertMaterial({color:0xffb5bd}),480)
 petals.frustumCulled=false;scene.add(petals)
 const temp=new T.Object3D()
 // Vary the diffuse response across the coat and the smaller feather groups.
 for(let [color,material] of mats){
   if(color===brass)continue
   material.onBeforeCompile=shader=>{
    shader.fragmentShader=noiseGLSL+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 w=(vec4(-vViewPosition,1.)*viewMatrix).xyz;
      vec2 uvF=vec2(w.x+w.z*.52,w.y);
      float brush=noise(uvF*vec2(195.,63.))*.29+noise(uvF*vec2(36.,16.))*.24;
      diffuseColor.rgb*=.76+brush;
    `)
   }
 }
 let stride=0,escape=0,impact=6
 const floating=new Uint8Array(480)
 function update(state,dt,camera){
  let t=state.clock,vel=state.view.velocity||0
  stride+=dt*vel*3.46
  boat.position.copy(Pond.at(74+t*.93%750,-52+7*sin(t*.07),state.water.level+.045*sin(t*1.48)))
  boat.rotation.y=-1.37;boat.rotation.z=.028*sin(t*1.05);oar.rotation.x=.145*sin(t*1.66)
  walkers.forEach(({g,feet},i)=>{
    let u=130+(t*.89+69*i+16)%730
    g.visible=state.plants.willow>.32+.118*i&&state.sky.daylight>.42+i*.1&&Math.abs(Pond.uv(camera.position)[0]-u)<200
    g.position.copy(Pond.at(u,Pond.path(u)-.81))
    g.lookAt(Pond.at(u-1,Pond.path(u-1)-.81))
    feet.forEach((f,j)=>f.position.z=(j?1:-1)*.157*sin(t*5))
  })
  birds.forEach(({g,w},i)=>{
    const u=298-(t*6.1+i*3.8)%200
    g.visible=!i||state.plants.willow>.12*i
    g.position.copy(Pond.at(u,-7-i*1.75+sin(i*4)*2,131+sin(.9*t+i)*.55+i*.47))
    g.rotation.y=1.4
    w.forEach((v,k)=>v.rotation.z=(k?1:-1)*(.32+.67*sin(16*t+i)))
  })
  if(state.plants.willow<.35){
    let {g,w}=birds[0];g.position.copy(garden.subjects.perch||Pond.at(224.1,14.91,130.62));g.position.y+=.064;g.rotation.y=sin(t*.8)
    w.forEach((v,k)=>v.rotation.z=k?1.51:-1.51)
  }
  const speed=Math.min(1,vel)
  torso.position.y=.01*sin(t*1.4)+.024*speed*sin(stride*2)
  const nod=.036*sin(t*.78)+speed*.029*cos(stride)-(state.view.graze?.87:0)
  neck.rotation.x=mix(neck.rotation.x,nod,1-Math.exp(-5*dt))
  head.rotation.y=.095*sin(.88*t)
  tail.rotation.z=.18*sin(t*2)*sin(t*.56)
  for(let {leg,lower,k,j} of legs){
   let q=stride+(k<0?Math.PI:0)+(j<0?1.42:0)
   leg.rotation.x=sin(q)*speed*.38
   lower.rotation.x=-Math.max(0,cos(q))*speed*.54
  }
  const u=232,shore=Pond.lip(u)
  const close=camera.position.distanceTo(Pond.at(u,shore+2,127.5))<1.9
  escape=clamp(escape+dt*(close?1:-.23),0,4)
  pairs.forEach(({g,head,wings,male},i)=>{
   g.visible=state.memory.ice<.88&&(!i||state.plants.willow>.33)
   const a=t*.24-i*.53,x=u+1.15*sin(a),d=shore+3.55+.66*cos(a)+i*.63+escape
   g.position.copy(Pond.at(x,d,state.water.level+.012*sin(t*3+i)))
   g.rotation.y=Math.atan2(-1.15*cos(a),.66*sin(a))
   head.rotation.x=-1.9*Math.pow(Math.max(0,sin(.73*t+i*3)),12)
   head.rotation.y=sin(t+i)*.49
   wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.pow(Math.max(0,sin(t*.42+i)),18)*(.76+.73*sin(t*17)))
   for(let j=0;j<3;j++){
    let age=(t+j*.5)%1.5
    light.U.rings.value[i*3+j].set(g.position.x-.24*age*cos(a),g.position.z+.18*age*sin(a),age,g.visible?3.7:0)
   }
  })
  let n=0
  for(let i=6;i<10;i++)light.U.rings.value[i].z+=dt
  if(state.plants.petals>.01)for(let {o,h} of garden.peaches){
   if(o.distanceTo(camera.position)>62)continue
   for(let i=0;i<48&&n<480;i++){
    let age=(t*.126+i*.618)%1,q=i*24.35
    let sz=.026*state.plants.petals
    temp.position.copy(o);temp.position.x+=sin(q)*3.4+.59*sin(t+q)+age*light.U.wind.value.x
    temp.position.z+=cos(q)*3.2+age*light.U.wind.value.y+.74*sin(t*.7+i)
    let [x,d]=Pond.uv(temp.position)
    temp.position.y=Math.max(state.water.level+.015,Pond.height(x,d)+.025,o.y+h*.77-age*age*11)
    const onWater=temp.position.y<=state.water.level+.016
    if(onWater&&!floating[n]){
     light.U.rings.value[impact].set(temp.position.x,temp.position.z,0,.71)
     impact=impact===9?6:impact+1
    }
    floating[n]=+onWater
    temp.rotation.set(onWater?0:t+i,q,onWater?0:2*t+q);temp.scale.set(sz,.003,sz*.71);temp.updateMatrix();petals.setMatrixAt(n++,temp.matrix)
   }
  }
  petals.count=n;petals.instanceMatrix.needsUpdate=true
 }
 return {horse,update,pairs,self}
}
