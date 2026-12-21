// The story is sampled from the world's clock. Pausing or skipping never advances a separate animation.
NorthMarket.letter=lane=>{
 const V=T.Vector3,vec=(...args)=>new V(...args),{sin,cos,PI}=Math,soft=Pond.smooth
 const materials=new Map(),sphere=new T.SphereGeometry(1,22,16)
 const skin=0xd59872,ink=0x231e21,cloth=0xdab988,leather=0x58382b
 function part(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(parent,g,c,x=0,y=0,z=0){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.86,side:T.DoubleSide}))
  const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);parent.add(m)
  m.castShadow=m.receiveShadow=true;return m
 }
 function oval(parent,c,x,y,z,a,b,d){
  const m=mesh(parent,sphere,c,x,y,z);m.scale.set(a,b,d);return m
 }
 function sweep(parent,c,pts,r){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>vec(...p))),12,r,6),c)
 }
 // Horizontal ellipses for tailoring, with small flutes where the robe gathers.
 function form(parent,c,rows,fold=0,n=28){
  const p=[],idx=[]
  rows.forEach(([y,w,d,z=0],j)=>{
   for(let i=0;i<n;i++){
    const a=2*PI*i/n,f=1+fold*(.66*sin(11*a+.41*j)+.33*cos(7*a-j*.6))
    p.push(w*f*sin(a),y,z+d*f*cos(a))
    const k=j*n+i,l=j*n+(i+1)%n
    if(j)idx.push(k-n,l-n,k,l-n,l,k)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  return mesh(parent,g,c)
 }
 function human(parent,robe,hat,detail){
  const g=part(parent),trunk=part(g),legs=[],arms=[]
  form(trunk,robe,[[.18,.254,.215],[.24,.269,.215],[.6,.203,.176],[.94,.166,.126],[1.01,.155,.117],[1.19,.197,.142],[1.34,.234,.127],[1.39,.209,.114],[1.446,.103,.09]],.066,detail?48:20)
  form(trunk,leather,[[.933,.177,.137],[1.007,.169,.134]])
  form(trunk,skin,[[1.39,.07,.072],[1.56,.059,.056]])
  form(trunk,0xe9d7ad,[[1.389,.163,.139],[1.427,.149,.127],[1.46,.082,.086],[1.46,.063,.067]])
  sweep(trunk,cloth,[[.099,1.433,.092],[.032,1.331,.139],[-.103,1.21,.13],[-.132,1.01,.087]],.008)
  for(const s of [-1,1])oval(trunk,robe,s*.199,1.314,.001,.113,.103,.115)
  const head=part(trunk,0,1.58,.012)
  form(head,skin,[[-.121,.017,.041,.037],[-.106,.059,.068,.027],[-.068,.084,.086,.011],[-.019,.096,.099,.005],[.031,.093,.101,.003],[.083,.086,.094],[.122,.064,.069],[.143,.012,.025]])
  oval(head,ink,0,.054,-.031,.103,.107,.094)
  for(const s of [-1,1]){
   const foot=part(g,.088*s,.52,0);legs.push(foot)
   form(foot,0x585056,[[-.46,.047,.051],[-.215,.069,.064],[0,.087,.086]])
   oval(foot,ink,0,-.458,.037,.06,.052,.132)
   if(!detail)continue
   oval(head,skin,s*.094,-.019,-.004,.016,.03,.018)
   oval(head,ink,s*.085,.045,.031,.013,.062,.034)
   oval(head,0x381f19,s*.038,.001,.098,.013,.0043,.0038)
   sweep(head,ink,[[s*.016,.015,.106],[s*.04,.022,.098],[s*.07,.02,.077]],.0041)
  }
  if(detail){
   form(head,0xd29370,[[-.044,.009,.006,.103],[-.035,.016,.014,.109],[-.012,.011,.01,.106],[.02,.006,.005,.101]])
   sweep(head,0x874e3b,[[-.023,-.07,.095],[0,-.069,.102],[.023,-.07,.095]],.0032)
   if(!hat){
    for(const s of [-1,1])sweep(head,0x36211d,[[s*.002,-.051,.109],[s*.026,-.057,.1],[s*.044,-.072,.083]],.005)
    form(head,0x352626,[[-.157,.003,.002,.086],[-.111,.036,.021,.081],[-.094,.021,.008,.095]])
   }
  }
  if(hat){
   form(head,0xc8924d,[[.086,.267,.26],[.102,.27,.265],[.174,.114,.111],[.24,.013,.014],[.241,.001,.001]],.017,44)
   form(head,0x7b542e,[[.086,.268,.261],[.098,.273,.267]])
   for(const s of [-1,1])sweep(head,leather,[[s*.116,.095,0],[s*.089,-.051,.041],[0,-.122,.065]],.0026)
   mesh(trunk,new T.BoxGeometry(.355,.442,.185),0x80552f,0,1.143,-.21)
   for(const s of [-1,1])sweep(trunk,0x825338,[[s*.13,.98,.104],[s*.17,1.33,.11],[s*.154,1.425,-.04],[s*.14,1.31,-.28]],.019)
   oval(trunk,cloth,0,1.393,-.21,.246,.081,.109)
  }else{
   form(head,ink,[[.054,.106,.121],[.11,.109,.124],[.18,.082,.092,-.024],[.2,.018,.032,-.029],[.2,.001,.001,-.029]])
   for(const s of [-1,1])sweep(head,ink,[[s*.07,.083,-.047],[s*.143,.071,-.14],[s*.139,-.114,-.198]],.014)
  }
  if(detail)for(const s of [-1,1]){
   const upper=form(parent,robe,[[0,.03,.03],[.14,.097,.102],[.55,.109,.109],[.97,.114,.122],[1.15,.078,.089],[1.23,.001,.001]],.052)
   const lower=form(parent,robe,[[-.23,.001,.001],[-.13,.091,.094],[.04,.125,.133],[.71,.113,.122],[.91,.094,.106],[1,.081,.082],[1,.061,.061]],.055)
   const cuff=form(parent,cloth,[[0,.077,.077],[1,.051,.047]])
   const hand=part(parent)
   oval(hand,skin,0,.02,0,.047,.061,.029)
   for(let i=-1;i<3;i++)oval(hand,skin,.019*(i-.48),.078,0,.011,.041,.013)
   oval(hand,skin,-s*.041,.033,.019,.016,.041,.017).rotation.z=.63*s
   arms.push({s,upper,lower,cuff,hand})
  }else for(const s of [-1,1])oval(trunk,robe,s*.214,1.123,.038,.082,.268,.097).rotation.x=-.26
  const up=vec(0,1,0)
  function align(m,a,b){
   const dir=b.clone().sub(a)
   m.position.copy(a);m.scale.y=dir.length();m.quaternion.setFromUnitVectors(up,dir.normalize())
  }
  function reach(i,target){
   const {s,upper,lower,cuff,hand}=arms[i]
   const shoulder=vec(s*.206,1.336,0).applyQuaternion(trunk.quaternion).add(trunk.position).applyQuaternion(g.quaternion).add(g.position)
   const axis=target.clone().sub(shoulder).normalize()
   const elbow=shoulder.clone().lerp(target,.48),bend=vec(s*.21,-1,-.08).applyQuaternion(g.quaternion)
   bend.addScaledVector(axis,-bend.dot(axis)).normalize()
   elbow.addScaledVector(bend,Math.sqrt(Math.max(.004,.33**2-shoulder.distanceToSquared(target)*.21)))
   const palm=elbow.clone().sub(target).normalize()
   const wrist=target.clone().addScaledVector(palm,.112),end=target.clone().addScaledVector(palm,.157)
   align(upper,shoulder,elbow);align(lower,elbow,end);align(cuff,end,wrist)
   hand.position.copy(wrist);hand.quaternion.setFromUnitVectors(up,target.clone().sub(wrist).normalize())
  }
  function stride(phase,amplitude){
   legs[0].rotation.x=sin(phase)*amplitude;legs[1].rotation.x=-legs[0].rotation.x
   trunk.position.y=amplitude*.047*sin(phase*2)
  }
  return {g,head,trunk,reach,stride}
 }
 const poet=human(lane,0x385868,false,true),courier=human(lane,0x9e5734,true,true)
 const paper=part(lane),folds=[],maps=[]
 for(const i of [-1,0,1]){
  const hinge=part(paper,i*.08)
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=384
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#f5ddae';ctx.fillRect(0,0,256,384)
  ctx.fillStyle='#452f23';ctx.font='bold 38px KaiTi, STKaiti, serif'
  const words=[['秋風又起','承歡未得','珍重珍重'],['洛陽秋深','霜寒添衣','平安勿念'],['家中安否','客中無恙','惟念故園']][i+1]
  for(let j=0;j<3;j++)Array.from(words[j]).forEach((c,k)=>ctx.fillText(c,181-j*72,67+k*44))
  if(i===-1){ctx.fillStyle='#b75437';ctx.fillRect(32,281,23,25)}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;maps.push(map)
  const leaf=new T.Mesh(new T.PlaneGeometry(.159,.228),new T.MeshStandardMaterial({map}))
  hinge.add(leaf);leaf.position.set(i*.08,.001,0);leaf.rotation.x=-PI/2
  mesh(hinge,new T.BoxGeometry(.159,.0016,.228),0xedca95,i*.08,-.0004,0)
  if(i)folds.push(hinge)
 }
 const tie=part(paper)
 mesh(tie,new T.BoxGeometry(.166,.012,.008),0x8d3821,0,.003,0)
 oval(tie,0x8a2314,0,.011,0,.018,.005,.018)
 const brush=part(lane)
 mesh(brush,new T.CylinderGeometry(.004,.006,.29,9),0x59331e,0,.165,0)
 mesh(brush,new T.ConeGeometry(.007,.035,8),ink,0,.017,0).rotation.z=PI
 // Collapse static parts of each walker to a coloured mesh so a crowd has few draw calls.
 const linen=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92})
 function combine(g){
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert(),pos=[],rgb=[],indices=[]
  g.traverse(m=>{
   if(!m.isMesh)return
   const tr=inv.clone().multiply(m.matrixWorld),geo=m.geometry,offset=pos.length/3
   const p=geo.attributes.position,c=m.material.color,o=vec()
   for(let i=0;i<p.count;i++){
    o.fromBufferAttribute(p,i).applyMatrix4(tr);pos.push(o.x,o.y,o.z);rgb.push(c.r,c.g,c.b)
   }
   for(const i of geo.index.array)indices.push(offset+i)
   if(geo!==sphere)geo.dispose()
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const m=new T.Mesh(geo,linen);m.castShadow=m.receiveShadow=true
  g.clear();g.add(m)
 }
 const people=[]
 for(let i=0;i<18;i++){
  const person=human(lane,[0x8d7655,0x50624c,0x755052,0x465061,0x98724b][i%5],i%3===0,false)
  if(i%4===2){
   const load=person.trunk
   sweep(load,leather,[[.18,1.33,-.76],[.18,1.43,0],[.18,1.33,.76]],.019)
   for(const s of [-1,1]){
    form(part(load,.18,0,.76*s),0xb37a3c,[[.46,.132,.132],[.72,.2,.2],[.73,.176,.176]])
    for(const j of [-1,1])sweep(load,leather,[[.18,1.33,.76*s],[.18+j*.19,.72,.76*s]],.008)
   }
  }
  combine(person.trunk)
  person.g.scale.setScalar(.89+(i%5)*.036);people.push(person)
 }
 for(const x of [-26,-16,-10,-6,8,13,23,31]){
  const {g}=human(lane,x>0?0x5b666a:0x61483a,false,false)
  g.position.set(x,0,.032);combine(g)
 }
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xeabe55}),220)
 const sprig=new T.Object3D();lane.add(leaves)
 const near=NorthMarket.at(0,0)
 return {dispose(){maps.forEach(m=>m.dispose())},update(camera,S){
  const t=S.clock%80,dist=camera.position.distanceTo(near),daylight=S.sky.daylight
  lane.visible=dist<220&&daylight>.13
  if(!lane.visible)return
  people.forEach(({g,stride},i)=>{
   const phase=i*1.81+t*PI/40,walk=sin(phase)
   g.position.set(34*walk+4,0,4.9+i%3*1.66+.31*sin(i+phase*2))
   if(i>=12){
    g.position.set(56+(i%2?4:-4),0,47+walk*53)
    g.rotation.y=cos(phase)>0?0:PI
    stride(t*7+i,.37*Math.abs(cos(phase)))
    return
   }
   g.rotation.y=cos(phase)>0?PI/2:-PI/2
   stride(t*7+i,.43*Math.abs(cos(phase)))
  })
  leaves.count=Math.round(220*S.plants.litter)
  for(let j=0;j<leaves.count;j++){
   const a=j*143.11,wind=.23+S.air.wind*.11
   const h=(j*.571+S.clock*.22)%1
   sprig.position.set(18*sin(a)+2*h*wind,5.2*(1-h),3.9+3.6*cos(a*7)+sin(a+5*h))
   sprig.rotation.set(a+h*8,11*h,a);sprig.scale.set(.049,.007,.024)
   sprig.updateMatrix();leaves.setMatrixAt(j,sprig.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
  const writing=soft(15,21,t)*soft(35,31,t),fold=soft(34,39,t)*soft(71,66,t)
  const pass=soft(40,45,t)*soft(67.8,64.9,t),sent=soft(46,49,t)*soft(61,58,t)
  const away=soft(48,53,t)*soft(61,56,t),turn=soft(46,49,t)*soft(57,54,t)
  const read=soft(64.9,67.8,t)*soft(80,76,t)
  const lift=Math.max(pass,read)
  poet.g.position.set(-.57,0,0);poet.g.rotation.y=.16+pass*.41+away*.71
  poet.head.rotation.set(.28+.21*writing-.38*away,.12+.25*sin(t*.8)+away*.33,0)
  poet.trunk.rotation.x=.065*writing
  const cx=.69+away*2.05
  courier.g.position.set(cx,0,.37)
  courier.g.rotation.y=-1.15+turn*2.71
  courier.head.rotation.y=-.17-.69*soft(52,54,t)*soft(56,54,t)
  courier.stride(t*6,.42*4*away*(1-away))
  const handoff=vec(.04,1.15,.46).lerp(vec(cx+.19*sin(courier.g.rotation.y),1.14,.705),sent)
  paper.position.set(-.55,.895,.53).lerp(handoff,pass).lerp(vec(-.49,1.12,.422),read)
  paper.rotation.set(.23*pass+.75*read,.09*lift,0)
  folds[0].rotation.z=-3.123*fold;folds[1].rotation.z=3.101*fold
  tie.visible=fold>.98
  const tip=vec(-.48+.056*sin(t*1.91),.901,.541+.057*cos(t*2.71))
  brush.position.set(-1.14,.898,.337).lerp(tip,writing)
  brush.rotation.z=mix(-1.55,.48+.09*sin(t*4),writing)
  const edge=side=>vec(side*(.241-.16*fold),-.016,.015).applyQuaternion(paper.quaternion).add(paper.position)
  const left=vec(-.91,.948,.31).lerp(edge(-1),soft(63,64.7,t)*soft(80,76,t))
  left.lerp(tip.clone().add(vec(-.066,.124,0)),writing)
  const right=vec(-.29,.923,.477).lerp(edge(-1),soft(39.5,40.8,t)*soft(65.1,64.8,t)*(1-sent))
  right.lerp(vec(-.038,1.36,.28),away).lerp(edge(1),soft(64.8,65.1,t)*soft(80,76,t))
  poet.reach(0,left);poet.reach(1,right)
  const holding=Math.max(sent,soft(42.5,44.7,t)*soft(65.5,64.9,t))
  const palm=(x,y,z)=>vec(x,y,z).applyQuaternion(courier.g.quaternion).add(courier.g.position)
  courier.reach(1,palm(.16,.84,.22).lerp(edge(1),holding))
  courier.reach(0,palm(-.13,1.21,.167))
 }}
}
