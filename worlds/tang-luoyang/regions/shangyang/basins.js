// The twin basins share a water plane, lighting uniforms and one reflection.
Shangyang.basins=(root,light)=>{
 const {cos,sin,PI}=Math,tau=2*PI,U=light.U
 let seed=7195
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const water=new T.Group(),garden=new T.Group()
 root.add(water,garden)
 const mirror=light.addReflector?.(Shangyang.H+.28,water)
 const surface=mirror?new T.ShaderMaterial({
  uniforms:{...U,vp:mirror.vp,reflection:mirror.reflection},
  vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   uniform mat4 vp;
   varying vec4 proj; varying vec3 point; varying vec2 pool;
   void main(){
    pool=(uv-.5)*vec2(26.,19.);
    point=(modelMatrix*vec4(position,1.)).xyz;
    proj=vp*vec4(point,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:noiseGLSL+`
   #include <logdepthbuf_pars_fragment>
   uniform sampler2D reflection,stoneBase;
   uniform vec3 sunDir,moonDir,haze,zenith;
   uniform vec2 wind;
   uniform float tick,ice,daylightK,moonK,coverSnow,cloudK;
   varying vec4 proj; varying vec3 point; varying vec2 pool;
   void main(){
    #include <logdepthbuf_fragment>
    vec3 V=normalize(cameraPosition-point);
    vec2 p=point.xz;
    float edge=min(13.-abs(pool.x),9.5-abs(pool.y));
    vec2 current=(vec2(.11,.07)+wind*.028)*tick;
    vec2 q=vec2(noise(p*vec2(2.5,6.)-current),noise(p*vec2(7.,2.5)+current.yx));
    vec2 wave=q-.5+.43*(vec2(noise(p*16.-current*2.),noise(p*12.+current))-.5);
    float frozen=smoothstep(.13,.58,ice+.325*coverSnow+.16*noise(p*.57));
    wave*=1.-frozen*.96;
    vec3 N=normalize(vec3(.067*wave.x,1.,.067*wave.y));
    float fresnel=.044+.88*pow(1.-max(0.,dot(N,V)),4.);
    vec2 coord=.5+.5*proj.xy/proj.w+wave*vec2(.012,.034);
    float mask=smoothstep(.0,.014,min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y)));
    vec3 sky=mix(haze,zenith,smoothstep(0.,.9,V.y))*(daylightK+.04);
    vec3 refl=mix(sky,texture2D(reflection,clamp(coord,.002,.998)).rgb,mask);
    float depth=.11+smoothstep(.0,3.45,edge)*(.89+.26*noise(p*.54));
    vec2 bedUV=(p-V.xz*.32*depth+wave*.08)*.71;
    vec3 bed=texture2D(stoneBase,bedUV).rgb*vec3(.85,1.04,.88);
    vec3 base=mix(vec3(.025,.105,.087),bed,exp(-depth*2.6));
    float shine=pow(max(0.,dot(reflect(-V,N),sunDir)),1100.);
    vec3 color=mix(base*(daylightK+.1*moonK),refl,clamp(.24+.85*fresnel,.18,.96));
    color+=vec3(1.,.85,.58)*shine*daylightK*(1.-cloudK)*4.;
    color+=vec3(.68,.81,1.)*moonK*pow(max(0.,dot(reflect(-V,N),moonDir)),580.);
    color=mix(color,vec3(.47,.59,.65)*daylightK*(.6+noise(p*1.9)*.56)+.14*refl,frozen);
    gl_FragColor=vec4(color*mix(.49,1.,smoothstep(.0,.44,edge)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }):new T.MeshStandardMaterial({color:0x456962})
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide})
 stone.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{stoneBase:U.stoneBase,stoneData:U.stoneData,coverSnow:U.coverSnow})
  sh.vertexShader='varying vec3 Q;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nQ=position;')
  sh.fragmentShader='varying vec3 Q;uniform sampler2D stoneBase,stoneData;uniform float coverSnow;\n'+noiseGLSL+sh.fragmentShader.replace('#include <color_fragment>',`
   vec2 st=vec2(Q.x*.89+Q.z*.7,Q.y*1.44+Q.z*.24);
   Relief detail=sampleRelief(stoneBase,stoneData,st,vec2(0.),0.);
   float seam=clouds(st*vec2(1.2,4.3)),damp=smoothstep(.28,.52,Q.y+.075*seam);
   float vein=noise(st*vec2(11.,38.)+.25*noise(st*38.));
   float mineral=dot(detail.color,vec3(.29,.59,.12));
   vec3 c=(.31*detail.color+.84*mineral+.077)*(.53+.86*seam+.38*vein)*vec3(.88,.97,1.);
   c*=1.-.42*smoothstep(.62,.76,clouds(st*vec2(3.2,.59)));
   c+=vec3(.15,.135,.112)*smoothstep(.79,.97,vein);
   float up=abs(normalize(cross(dFdx(Q),dFdy(Q))).y);
   c=mix(c,vec3(.066,.096,.036),smoothstep(.35,.78,clouds(Q.xz*1.87))*(.23+up*.78));
   detail.slope*=1.5;
   diffuseColor.rgb=mix(c*mix(.26,1.,damp),vec3(.79,.8,.81),coverSnow*up*up)*vColor.rgb;
  `)
  finishSurface(sh)
 }
 const positions=[],colors=[],indices=[]
 function outcrop(x,z,w,h,d,phase){
  const n=h>1?44:20,m=h>1?32:12
  const start=positions.length/3
  for(let j=0;j<=m;j++){
   const v=j/m,tilt=v*.39*sin(phase)
   for(let i=0;i<n;i++){
    const a=tau*i/n,ripple=sin(5*a+phase+v*4)*.11+sin(11*a+phase+v*2)*.039
    const ledge=.068*Math.tanh(7*sin(v*22+phase+sin(a*3)*.49))+.11*Math.tanh(6*sin(4*a+phase+v))+.05*sin(8*a+v*37)
    const radius=(1.07-.49*v+ledge+ripple+.13*cos(3*a-phase))*(1-v**6)**.43
    const y=(h+.22)*v*(1+.149*sin(a*2+phase)*(1-v**5)+.02*sin(11*a+v*23)*(1-v))
    positions.push(x+w*(tilt+radius*cos(a)),y,z+d*(radius*sin(a)+v*.28*cos(phase)))
    const c=.97+ledge*.72+ripple+.12*sin(phase)+.16*sin(a*7+phase+v*6)
    colors.push(c,c,c)
    const k=start+j*n+i,l=start+j*n+(i+1)%n
    if(j)indices.push(k-n,k,l-n,k,l,l-n)
   }
  }
 }
 const pads=[],blades=[]
 for(const s of [-1,1]){
  const pond=new T.Mesh(new T.PlaneGeometry(26,19),surface)
  pond.rotation.x=-PI/2;pond.position.set(25*s,.28,45.5);water.add(pond)
  const group=(x,z,h,w)=>{
   outcrop(s*x,z,w,h,w*.83,random()*tau)
   for(let j=0;j<14;j++){
    const a=j*2.4,r=.71+random()*.95,size=w*(.21+.41*random())
    outcrop(s*(x+w*r*cos(a)),z+w*r*sin(a),size,.26+(h*.55+.13)*random()*(1.65-r*.73),size*.81,random()*tau)
   }
  }
  group(29,43.1,3.34,1.19);outcrop(s*28.3,43.65,.63,2.43,.66,1.7);group(31.3,44.2,1.82,.88);group(27.25,42.15,1.32,.76)
  group(18.3,51.8,.87,.71);group(34.62,39.31,1.04,.74)
  for(let j=0;j<15;j++){
   const x=13.75+random()*22.65,z=j<5?37.84:53.25
   for(let i=0;i<19;i++)pads.push([s*(x+2.28*cos(i*2.4)*random()),z+1.26*sin(i*2.4)*random(),.085+random()*.188])
  }
  for(let i=0;i<95;i++){
   const x=s*(10+random()*31.6),z=random()<.5?32+random()*3.7:55.5+random()*3.6
   blades.push([x,z,.35+.44*random()])
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
 const rocks=new T.Mesh(geo,stone)
 rocks.receiveShadow=rocks.castShadow=true;root.add(rocks)
 // Cup-shaped leaves with a radial notch, and narrow bent sedges outside the coping.
 const obj=new T.Object3D()
 function plants(data,grass){
  const p=[],idx=[]
  if(grass){
   for(let i=0;i<48;i++){
    const a=i*2.4,r=.08+.64*random(),h=.23+.66*random(),base=p.length/3
    for(let j=0;j<=4;j++){
     const f=j/4,k=base+j*2
     for(const side of [-1,1]){
      const x=r*(.39+f*f),z=side*.04*(1-f*.9)
      p.push(x*cos(a)-z*sin(a),h*f-r*f**3*.29,x*sin(a)+z*cos(a))
     }
     if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
    }
   }
  }else{
   p.push(0,0,0)
   for(let j=0;j<=24;j++){
    const a=j*(tau-.32)/24
    p.push(cos(a),.09+.036*sin(a*5),sin(a))
    if(j)idx.push(0,j+1,j)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.73}),data.length)
  data.forEach(([x,z,r],i)=>{
   obj.position.set(x,grass?.012:.29+random()*.016,z)
   obj.rotation.y=random()*tau;obj.scale.setScalar(r);obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
   m.setColorAt(i,new T.Color().setScalar(.38+random()*.63))
  })
  m.receiveShadow=true;garden.add(m);return m
 }
 const lotus=plants(pads,false),reeds=plants(blades,true),center=Shangyang.at(0,45)
 const green=new T.Color(0x719149),snow=new T.Color(0xdde4e4)
 return {dispose(){mirror?.dispose()},update(camera,S){
  const distance=center.distanceTo(camera.position)
  water.visible=S.city&&distance<385
  garden.visible=distance<139
  lotus.count=Math.round(pads.length*Pond.smooth(88,154,S.calendar.doy)*Pond.smooth(283,242,S.calendar.doy)*(1-S.water.ice))
  lotus.material.color.set(0xb49150).lerp(green,S.plants.grass)
  reeds.material.color.set(0xad8c58).lerp(green,S.plants.grass).lerp(snow,U.coverSnow.value)
 }}
}
