// Millimetres, with +X along the bill. Parts with the same motion share one vertex batch.
Shangyang.oriole=group=>{
 const {PI,sin,cos,sqrt,abs,pow,exp}=Math,tau=2*PI,smooth=Pond.smooth
 const V=T.Vector3,vec=(...p)=>new V(...p),color=c=>new T.Color(c)
 const part=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 const anchor=part(group),root=part(group),body=part(root),head=part(body,54,27,0)
 anchor.position.copy(Shangyang.perch);anchor.rotation.y=-PI/2
 anchor.scale.setScalar(.001);root.scale.setScalar(.001)
 const matte=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81})
 const down=matte.clone()
 // Faint, tapered barb markings in local coordinates follow the animated body.
 down.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 featherP;\n'+sh.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n featherP=position;')
  sh.fragmentShader='varying vec3 featherP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uvF=vec2(featherP.x*.125,(featherP.y+.24*abs(featherP.z))*.32-.056*featherP.x);
   uvF.y+=sin(uvF.x*.57+uvF.y*.34)*.37;
   float row=floor(uvF.y);
   float q=fract(uvF.x+fract(sin(row*13.7)*14.)+.32*abs(fract(uvF.y)-.5));
   float edge=smoothstep(.62,.97,q);
   float visible=1.-smoothstep(.11,.65,fwidth(uvF.y));
   diffuseColor.rgb*=1.+visible*(.1*edge-.024+.038*sin(uvF.y*19.+q*3.));
  `)
 }
 const gloss=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.23})
 function batch(parent,material=matte){
  const xyz=[],rgb=[],indices=[],open=[]
  // An optional second surface contains the same quills in their unfolded pose.
  function sheet(n,m,point,paint,flight){
   const base=xyz.length/3
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const u=i/n,v=j/m,p=point(u,v)
    xyz.push(p.x,p.y,p.z)
    if(flight){const q=flight(u,v);open.push(q.x,q.y,q.z)}
    const c=paint(u,v,p);rgb.push(c.r,c.g,c.b)
    const k=base+i*(m+1)+j
    if(i&&j)indices.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
   }
  }
  function lens(o,r,c,n=10,m=16){
   sheet(n,m,(u,v)=>vec(o.x+r.x*sin(PI*u)*cos(tau*v),o.y+r.y*cos(PI*u),o.z+r.z*sin(PI*u)*sin(tau*v)),
    (u,v,p)=>typeof c==='function'?c(u,v,p):color(c))
  }
  function stem(points,radii,shade,n=9,m=7){
   const path=new T.CatmullRomCurve3(points),basis=path.computeFrenetFrames(n,false)
   sheet(n,m,(u,v)=>{
    const j=Math.round(u*n),k=u*(radii.length-1),i=Math.min(radii.length-2,Math.floor(k))
    const r=mix(radii[i],radii[i+1],k-i)*(1+.048*sin(6*tau*v+8*u))
    return path.getPointAt(u).addScaledVector(basis.normals[j],r*cos(v*tau)).addScaledVector(basis.binormals[j],r*sin(v*tau))
   },(u,v)=>color(shade).multiplyScalar(.72+.14*cos(4*tau*v)+.17*sin(7*tau*v+u*5)+.14*u))
  }
  function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(indices);g.computeVertexNormals()
   if(open.length){
    const unfolded=new T.BufferGeometry()
    unfolded.setAttribute('position',new T.Float32BufferAttribute(open,3));unfolded.setIndex(g.index);unfolded.computeVertexNormals()
    g.morphAttributes.position=[unfolded.attributes.position];g.morphAttributes.normal=[unfolded.attributes.normal]
   }
   const mesh=new T.Mesh(g,material);parent.add(mesh);return mesh
  }
  return {sheet,lens,stem,finish}
 }
 // Smooth cross sections over the breast, nape and mandibles.
 function loft(mesh,sections,paint,n=48,m=48){
  const curve=new T.CatmullRomCurve3(sections.map(([x,y,r])=>vec(x,y,r)),false,'catmullrom',.46)
  const depth=new T.CatmullRomCurve3(sections.map(([x,,,r])=>vec(x,r,0)),false,'catmullrom',.46)
  mesh.sheet(n,m,(u,v)=>{
   const p=curve.getPoint(u)
   return vec(p.x,p.y+p.z*cos(v*tau),depth.getPoint(u).y*sin(v*tau))
  },paint)
 }
 const silk=(u,v)=>.97+.037*cos(v*253+18*u)+.03*sin(46*u+v*161)
 const breast=batch(body,down)
 loft(breast,[[-96,-11,.2,.2],[-78,-10,10,13],[-56,-8,19,21],[-26,-4,30,29],[4,0,36,33],
  [25,5,35,32],[42,13,31,28],[54,18,25,24],[67,20,13,17],[75,20,.2,.2]],(u,v,p)=>{
   const t=cos(v*tau)
   return color(0xffbc17).lerp(color(0xffdc39),smooth(-.65,.13,t)).lerp(color(0xd0910e),smooth(.02,1,t))
    .lerp(color(0xffe994),.68*smooth(-15,-39,p.y)*smooth(26,-40,p.x)).multiplyScalar(silk(u,v))
  },58,96)
 breast.finish()
 const crown=batch(head,down)
 loft(crown,[[-38,-6,.1,.1],[-29,-1,19,19],[-14,.6,29.2,28.5],[0,0,31,31],[13,-1,28,29],
  [26,-3,21,21],[35,-4,11,12],[38,-5,.1,.1]],(u,v,p)=>{
   const stripe=4.3-.093*(p.x-10)+.92*sin(p.x*.14)
   const band=6.3+2*smooth(12,-19,p.x)+.74*sin(48*u)
   const mask=smooth(band+1,band-1,abs(p.y-stripe))*smooth(32,28,p.x)
   return color(0xffbc17).lerp(color(0xffd936),smooth(-27,4,p.y)).lerp(color(0x211d25),mask).multiplyScalar(silk(u,v))
  },64,112)
 const eyes=batch(head,gloss)
 for(const s of [-1,1]){
  eyes.lens(vec(10,4,s*28.6),vec(6.25,6.25,2.96),0x211623)
  eyes.lens(vec(10,4,s*29.4),vec(5.36,5.36,2.82),0xbb572b)
  eyes.lens(vec(10,4,s*30.48),vec(4.24,4.24,2.56),0x110d13)
  eyes.lens(vec(11.45,5.7,s*32.63),vec(1.05,1.03,.51),0xfff8ec,6,9)
  eyes.lens(vec(8.2,2.2,s*32.64),vec(.46,.46,.29),0xe4b989,5,8)
 }
 eyes.finish()
 loft(crown,[[22,-4,7.5,9],[34,-5,6.35,8.4],[49,-6,4.75,5.51],[63,-7,3.08,3.19],[71,-7.7,1.5,1.5],[74,-10,.15,.14]],
  (u,v)=>color(0xc75647).lerp(color(0xff9982),smooth(-.55,.94,cos(v*tau))).lerp(color(0x573633),smooth(.7,1,u)),22,24)
 loft(crown,[[24,-11,3.1,8.7],[38,-11,3.1,7.69],[53,-11.45,2.24,5.46],[71,-10,.1,.1]],
  (u,v)=>color(0xbd503c).lerp(color(0x401f20),smooth(.18,.72,cos(v*tau))),16,20)
 for(const s of [-1,1])crown.lens(vec(38,-3.61,s*7.12),vec(3.1,1,.6),0x63312b,6,12)
 crown.finish()
 // Layered primaries, secondaries and coverts. The attachment line stays on the shoulder.
 const wings=[],tail=batch(body),legs=batch(root)
 for(const s of [-1,1]){
  const shoulder=part(body,18,11,s*21),wing=batch(shoulder)
  for(const [row,count] of [16,12,9].entries())for(let j=0;j<count;j++){
   const k=j/(count-1),length=[1,.65,.39][row]
   const tip=-89-38*sin(k*2.29)+k*22
   const form=extended=>(u,v)=>{
    const h=v*2-1,r=pow(Math.max(0,sin(u*PI)),.47)*(1-.18*u),ridge=(1-h*h)*r
    if(extended){
     const span=10+166*k+12*sin(k*PI)
     const x=mix(-18+21*k,(-82-28*sin(k*PI)+63*k**3)*length,u)
     const z=mix(5+k*length*58,span*length,u)
     return vec(x+12*h*r*k,6+row*3+.16*j+ridge*2.3-16*u*u+6*sin(k*PI),
      s*(z+13*h*r*(1.02-k*.84)))
    }
    const x=mix(6-13*k,tip*length,u)+5*sin(PI*u)*h
    const y=mix(-2+11*k,-26+31*k,u)+h*r*(row?5.4:4.5)+3.9*sin(PI*u)
    const z=mix(6,1,u)+11*sin(PI*u)+row*1.13+ridge*1.3+.17*j
    return vec(x,y,s*z)
   }
   wing.sheet(21,8,form(false),(u,v)=>{
    const h=abs(v*2-1),bar=row===2||row===1&&u>.66+.1*sin(k*5)||row===0&&k<.49&&u>.93
    const c=bar?color(0xe29b13).lerp(color(0xffdc4b),u):color(0x242331).lerp(color(0x45414b),k*.59+u*.24)
    return c.multiplyScalar((.44+.55*sin(u*2.7)+.42*(1-h)+.125*cos(PI*j))*(1+.12*cos(60*u+4*h)))
   },form(true))
  }
  wings.push({s,shoulder,mesh:wing.finish()})
  for(let i=0;i<5;i++){
   const f=i/4
   tail.sheet(18,6,(u,v)=>vec(-56-u*(113-12*f),-7-14*u+f*6+sin(PI*v)*2.9+4*(v-.5),
    s*(2+f*(5+17*u)+(v-.5)*15*pow(sin(PI*u),.38))),
    (u,v)=>color(0x282533).lerp(color(0xffcb32),smooth(.86-.19*f,.91-.19*f,u)).multiplyScalar(.69+.48*sin(v*PI)))
  }
  legs.stem([vec(-9,-20,12*s),vec(-12,-36,14*s),vec(0,-53,13*s)],[4.3,2.65,1.96],0xa08a7c)
  for(const j of [-1,0,1,2]){
   const x=j===2?-1:1,z=13*s+(j===2?0:j*5)
   legs.stem([vec(0,-53,13*s),vec(x*7,-54.7,z),vec(x*13,-58,z),vec(x*11,-65,z)],
    [1.92,1.61,1.16,.18],0x93755f)
  }
 }
 tail.finish()
 const feet=legs.finish()
 // Each flower has its own calyx, cupped blades, veins, filaments and pollen.
 const wood=batch(anchor),spray=batch(anchor),flower=part(group),carried=batch(flower)
 function blossom(mesh,o,r,normal,phase,hero=false){
  const N=normal.normalize(),X=N.clone().cross(vec(0,1,0)).normalize(),Y=N.clone().cross(X)
  const ray=a=>X.clone().multiplyScalar(cos(a)).addScaledVector(Y,sin(a))
  const at=(a,x,h)=>o.clone().addScaledVector(ray(a),r*x).addScaledVector(N,r*h)
  mesh.lens(at(0,0,-.08),vec(.2,.2,.2).multiplyScalar(r),0x989240,6,8)
  for(let j=0;j<5;j++){
   const a=phase+j*tau/5,side=ray(a+PI/2),curl=.26+.13*cos(j*4+phase)
   mesh.sheet(hero?19:10,hero?22:12,(u,v)=>{
    const h=2*v-1,f=pow(Math.max(0,sin(PI*u)),.63)
    const notch=.11*exp(-h*h*24)*u**4
    const rise=curl*u**2+.09*h*h*f+.045*sin(h*7+a)*u**2+.036*sin(phase+j)*u
    return at(a,u*(1+.07*cos(3*a))-.22*h*h*u-notch,rise)
     .addScaledVector(side,r*(.36+.48*u)*f*h)
   },(u,v)=>{
    const h=v*2-1,vein=sin(28*h+sin(u*4)+a)*.046+sin(66*h+u*5)*.027
    return color(0xbe3058).lerp(color(0xffa0b4),smooth(.04,.45,u))
     .lerp(color(0xffe6e1),smooth(.24,.96,u)).multiplyScalar(.92+vein+.1*abs(h))
   })
  }
  mesh.lens(at(0,0,.09),vec(.162,.155,.14).multiplyScalar(r),0xe18a40,7,11)
  for(let i=0;i<(hero?28:14);i++){
   const a=i*2.4+phase,l=.15+.18*abs(cos(i*4)),end=at(a,l,.29+.12*cos(i))
   mesh.stem([at(a,.06,.06),at(a,l*.55,.235),end],[r*.011,r*.008,r*.008],0xffedad,4,4)
   mesh.lens(end,vec(.039,.039,.037).multiplyScalar(r),0xffc43e,5,7)
  }
 }
 function leaf(o,axis,length){
  axis.normalize()
  const side=axis.clone().cross(vec(.13,.28,-1)).normalize()
  spray.sheet(14,6,(u,v)=>{
   const w=v*2-1,f=sin(u*PI)
   return o.clone().addScaledVector(axis,length*u).addScaledVector(side,w*length*.193*f)
    .add(vec(0,6*f,-2.9*abs(w)*f))
  },(u,v)=>color(v===.5?0xbcc765:0x57762e).lerp(color(0xb4ba52),.45*u))
 }
 const joint=vec(117.9,-47.67,0)
 wood.stem([vec(-520,-2660,-680),vec(-455,-890,-599),vec(-423,-380,-530),vec(-210,-124,-307)],[91,52,38,25],0x684634,41,13)
 wood.stem([vec(-210,-124,-307),vec(-65,-93,-82),vec(0,-64,0),vec(106,-89,35),vec(201,-48,58),vec(285,-33,73)],[25,16,13,10,6,2],0x684634,84,15)
 wood.stem([vec(106,-89,35),vec(122,-72,18),joint],[4,2.8,1.16],0x895832)
 const sprays=[
  [vec(-210,-124,-307),vec(-170,64,-238),vec(-123,127,-165),vec(-25,154,-126)],
  [vec(-65,-93,-82),vec(-124,-69,-52),vec(-181,-36,-28),vec(-232,-7,-46)],
  [vec(106,-89,35),vec(151,-73,46),vec(215,-43,61),vec(285,-33,73)],
  [vec(-170,64,-238),vec(-80,88,-220),vec(18,112,-199),vec(98,119,-152)]
 ]
 sprays.forEach((points,j)=>{
  if(j!==2)wood.stem(points,[12,6,3,1],0x694337,22,9)
  const curve=new T.CatmullRomCurve3(points)
  for(let i=0;i<6;i++){
   const phase=j*3+i*2.42,p=curve.getPoint(.31+.127*i)
   const n=vec(.77*cos(phase),.39+.79*sin(phase),-.68)
   const end=p.clone().addScaledVector(n,i%2?19:29)
   wood.stem([p,p.clone().lerp(end,.6).add(vec(1,-2,0)),end],[2.2,1.16,.72],0x835437,5,5)
   if(i===5){
    spray.lens(end,vec(5.5,8.5,6),(u,v)=>color(0xf37788).lerp(color(0xffcfca),1-u).multiplyScalar(.82+.15*sin(v*5*tau)))
    spray.lens(end.clone().addScaledVector(n,-3.9),vec(4.75,5,5.1),0x76853b)
   }else blossom(spray,end,16+3.6*sin(i+j*5),n,phase)
   leaf(p,vec(.65*cos(phase),.83*sin(phase),-.42),28+i*3)
  }
 })
 carried.stem([vec(-3,1,0),vec(11,-6,1),vec(22,-16,0)],[1.56,1.84,2.1],0xa0a93c)
 blossom(carried,vec(22,-16,0),23,vec(.43,.39,-1),.65,true)
 wood.finish();const flowers=spray.finish();carried.finish()
 flower.scale.setScalar(.001)
 return (camera,S)=>{
  const t=S.birdTime,{pos,dir,f}=Shangyang.bird(t)
  anchor.visible=Shangyang.perch.distanceTo(camera.position)<38
  flowers.visible=S.plants.peach>.09
  root.visible=pos.distanceTo(camera.position)<48&&f<1&&(S.plants.willow>.25||S.followTime!=null)
  flower.visible=root.visible&&flowers.visible
  if(!root.visible)return
  const incoming=S.epoch!=null&&S.clock<12
  if(incoming){dir.negate();flower.visible=false}
  root.position.copy(pos)
  const spread=smooth(145.82,146.41,t),peck=smooth(142,143.6,t)*smooth(145.18,144,t)
  root.rotation.y=mix(-PI/2,Math.atan2(-dir.z,dir.x),spread)
  body.rotation.z=-.52*peck+spread*(dir.y*.63+.046*sin(29*t))
  head.rotation.y=(1-spread)*(1-peck)*(.21*sin(t*2)+.09)
  head.rotation.z=(1-peck)*.055*sin(4*t)
  feet.visible=spread<.54
  const stroke=.19+.93*sin(t*31)*(.65+.35*sin(t*2))
  for(const {s,shoulder,mesh} of wings){
   shoulder.rotation.x=-s*stroke*spread
   mesh.morphTargetInfluences[0]=spread
  }
  if(t<143.75)anchor.localToWorld(flower.position.copy(joint))
  else head.localToWorld(flower.position.set(72,-9.8,0))
  flower.rotation.y=root.rotation.y+.08
  flower.rotation.z=smooth(143.8,145.5,t)*(.13*sin(t*6)+spread*.28)
 }
}
