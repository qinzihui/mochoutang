// The large niche and the carved escarpment share a single pair of physical maps.
Longmen.acquireLimestone=(()=>{
 let current,refs=0
 function load(key){
  const tex=new T.TextureLoader().load(Longmen.limestone[key])
  if(key==='cliffBase')tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
  return tex
 }
 return ()=>{
  current??={base:load('cliffBase'),packed:load('cliffData')}
  refs++
  return {...current,dispose(){
   if(--refs===0){current.base.dispose();current.packed.dispose();current=null}
  }}
 }
})()
// The cave mouth, soffit, sill and back are one folded surface with the west cliff.
// No freestanding facades. The same tangent plane locates each carving and its plinth.
Longmen.caves=({group,light})=>{
 const {sin,cos,abs,max,min,hypot,PI}=Math,L=Longmen,fade=Pond.smooth
 let seed=1456
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const quarry=L.acquireLimestone(),{base,packed}=quarry
 const rock=new T.MeshStandardMaterial({roughness:.91,side:T.DoubleSide,vertexColors:true})
 rock.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{cliffBase:{value:base},cliffData:{value:packed},coverSnow:light.U.coverSnow})
  sh.vertexShader='varying vec3 P;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n P=position;')
  sh.fragmentShader='uniform sampler2D cliffBase,cliffData;uniform float coverSnow;varying vec3 P;\n'+noiseGLSL+sh.fragmentShader.replace('#include <color_fragment>',`
   vec3 weights=abs(normalize(vNormal*mat3(viewMatrix)));
   weights=weights*weights;weights/=max(.001,dot(weights,vec3(1.)));
   vec2 face=vec2(P.z+.15*P.x,P.y+.02*P.x);
   float damp=clouds(face*vec2(.43,.036)),moss=clouds(face*.27);
   vec2 st=face*.14+.041*noise(face*.43);
   vec3 blockUV=P*.145;
   Relief detail=sampleRelief(cliffBase,cliffData,st,vec2(0.),0.);
   vec3 triRock=detail.color*weights.x+texture2D(cliffBase,blockUV.zx).rgb*weights.y+texture2D(cliffBase,blockUV.xy).rgb*weights.z;
   vec3 macro=texture2D(cliffBase,face*.042+.057*noise(face*.18)).rgb;
   vec3 grit=texture2D(cliffBase,face*.83).rgb;
   vec3 c=mix(triRock,macro,.38)*(.76+grit*1.98);
   detail.slope*=weights.x;detail.ao=mix(.8,detail.ao,weights.x);
   c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.69)*1.34;
   c*=mix(vec3(1.12,1.05,.92),vec3(.33,.36,.37),smoothstep(.46,.78,damp));
   float up=abs(normalize(cross(dFdx(P),dFdy(P))).y);
   c=mix(c,vec3(.058,.077,.025),smoothstep(.56,.82,moss)*(.23+.52*up));
   diffuseColor.rgb=mix(c,vec3(.73,.78,.84),coverSnow*up*up)*vColor.rgb;
   detail.slope*=.61;
  `)
  finishSurface(sh)
 }
 const statue=L.votive()
 const limestone=new T.MeshStandardMaterial({color:0x9f998e,vertexColors:true,roughness:1,side:T.DoubleSide})
 limestone.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{cliffBase:{value:base}})
  sh.vertexShader='varying vec3 Q;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n Q=position;')
  sh.fragmentShader='uniform sampler2D cliffBase;varying vec3 Q;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=.46+2.35*texture2D(cliffBase,Q.xy+Q.z*.22).rgb;')
 }
 const bodies=[],tiles=[],pending=[]
 const A=11480,B=12760
 const spur=z=>mix(L.scarp(z)+1.23*sin(z*.215)+.34*cos(z*.57),1269+2*sin(z*.34),fade(111,42,abs(z-12480)))
 const hollow=(z,y,r,h,depth)=>{
  const slope=clamp((spur(z+r)-spur(z-r))/(2*r),-.84,.84)
  const x=spur(z)-.093*(y-161)
  return {z,y,r,h,depth,slope,x}
 }
 // Deliberately grouped chambers with smaller, offset votive niches.
 const cells=[]
 for(let j=0;j<64;j++){
  const start=A+20*j,mid=start+10
  if(j<4||j>60||j%7===1&&j!==36&&j!==8||j>=45&&j<55)continue
  const large=[6,7,8,19,30,36,39,45,51,54].includes(j)
  const r=large?4.3+R()*1.5:1.7+R()*1.42
  const z=mid+(R()-.5)*(large?1.5:4),y=large?159+R():160+R()*5
  const h=r*(1.98+R()*.65)
  cells.push(hollow(z,y,r,h,r*(large?1.1:.92)))
  if(!large){
   for(let k=0;k<2;k++){
    const size=.87+R()*.73
    cells.push(hollow(z-2.5+k*4.2,y+h+1.6+R()*2,size,size*2.37,size*.89))
   }
  }
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const size=.68+R()*.41
    if(R()<.28)continue
    cells.push(hollow(mid+s*8.36,159+k*5.2+R(),size,2.26*size,.93*size))
   }
  }
 }
 for(const cell of cells){
  const {z,y,r,h,depth,slope,x}=cell
  if(r<1.26&&R()<.22)continue
  const scale=min(h*.307,r*(r>4.1?.525:.74))
  const center=x-depth+.53*scale
  const obj=new T.Object3D()
  obj.position.set(center,y+.081*r,z)
  obj.rotation.y=PI/2+Math.atan(slope)
  obj.scale.set(scale,scale,.81*scale)
  obj.updateMatrix();bodies.push(obj.matrix.clone())
  if(r>4.1)for(const sign of [-1,1]){
   const dz=sign*.668*r/Math.hypot(1,slope)
   obj.position.set(center+slope*dz-.062*r,y+.121*r,z+dz)
   obj.scale.setScalar(.362*scale)
   obj.updateMatrix();bodies.push(obj.matrix.clone())
  }
 }
 // Each cliff segment has independent detail and culling, including in the water reflection.
 const figures=new T.Group(),batches=new Map()
 figures.name='西山 · 窟内造像';group.add(figures)
 const reduced=statue.clone()
 reduced.setDrawRange(statue.userData.full,statue.userData.far)
 const {loft,mesh}=L.carving()
 loft([[-.34,.83,.71],[.33,.81,.69],[.52,.88,.52],[.77,.53,.42],[1.45,.62,.36],
       [1.72,.18,.16],[2,.27,.27],[2.29,.24,.24],[2.45,.01,.01]],10,20)
 const remote=mesh()
 for(const m of bodies){
  const a=A+40*Math.floor((m.elements[14]-A)/40)
  if(!batches.has(a))batches.set(a,[])
  batches.get(a).push([m,new T.Color().setScalar(.51+R()*.28)])
 }
 function sculptures(a){
  const batch=batches.get(a)
  if(!batch)return []
  return [statue,reduced,remote].map(geometry=>{
   const obj=new T.InstancedMesh(geometry,limestone,batch.length)
   batch.forEach(([m,color],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,color)})
   obj.receiveShadow=true;figures.add(obj)
   return obj
  })
 }
 // Increasing resolution in the carved zone. Borders use identical samples on neighbouring tiles.
 const rows=[]
 for(let j=0;j<=125;j++)rows.push(154+j*.2)
 for(let j=1;j<=33;j++)rows.push(179+j*.83)
 for(let j=1;j<=12;j++)rows.push(206.39+j*1.9)
 for(let a=A;a<B;a+=40)pending.push(a)
 function section(a){
  const nearby=cells.filter(q=>q.z+q.r*1.6>=a&&q.z-q.r*1.6<=a+40)
  const pos=[],col=[],idx=[],far=[],n=rows.length
  for(let i=0;i<=200;i++){
   const z=a+.2*i,sp=spur(z),end=fade(A,A+32,z)*fade(B,B-35,z)
   const top=193+4*cos(z*.069)+2.1*sin(z*.194)+1.1*cos(z*.43)
   const strip=nearby.filter(q=>abs(q.z-z)<1.6*q.r)
   for(let j=0;j<n;j++){
    const y=rows[j],k=pos.length/3
    const fault=y+.63*sin(z*.15)+.42*cos(z*.72+y*.11)+.125*sin(z*1.27)
    const ridge=.25*Math.tanh(5*sin(fault*.98+cos(y*.71+z*.017)))+.128*sin(fault*2.18)+.065*sin(fault*6.9+z*.48)
    const grain=sin(4*z+y)*cos(1.75*y+sin(z))*.093+.055*sin(z*6.8+y*5)
    const fold=fade(top-3,top+10,y)
    let x=sp-.093*(y-161)+ridge+grain+1.3*sin(z*.31+y*.056)+.47*cos(z*.94-y*.082)+.29*sin(z*2.06+y*.18)
    let shade=.89+.06*ridge+.08*grain
    if(y<180)for(const q of strip){
     const u=(z-q.z)/q.r,v=(y-q.y)/q.r
     const d=max(-v,hypot(u,max(0,v-q.h/q.r+1))-1)
     if(d>.51)continue
     const face=q.x+q.slope*(z-q.z),blend=fade(.51,.09,d)
     const depth=fade(.04,-.19,d+.046*grain)
     const rim=.104*q.r*fade(.16,.05,abs(d-.09))
     x=mix(x,face+rim-q.depth*depth+grain*.51,blend)
     shade=mix(shade,.93-.75*depth+.075*grain,blend)
    }
    // Fold the upper edge down into the DEM behind the rim. No open back or end caps.
    const t=fade(top+10,229,y)
    const X=x-18*fold-33*(1-end)-12*t-19*fade(24,17,abs(z-12480))
    const Y=mix(y,151,t)-58*(1-end)-16*fade(28,11,abs(z-12480))*fade(179,202,y)
    pos.push(X,Y,z);col.push(shade,shade,shade)
    if(i&&j)idx.push(k-n-1,k-n,k,k-n-1,k,k-1)
    if(i&&j&&i%4===0&&(j%3===0||j===n-1)){
     const m=j%3||3
     // A shared vertical boundary must retain every original row even between different LODs.
     const l=k-4*n
     if(i===4)for(let o=0;o<m;o++)far.push(l-m+o,l-m+o+1,k)
     else far.push(l-m,l,k)
     if(i===200)for(let o=0;o<m;o++)far.push(l-m,k-o,k-o-1)
     else far.push(l-m,k,k-m)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeVertexNormals();g.setIndex(idx.concat(far));g.setDrawRange(0,idx.length)
  const wall=new T.Mesh(g,rock);wall.name='西山 · 石灰岩崖';wall.receiveShadow=true;group.add(wall)
  tiles.push({g,levels:sculptures(a),x:spur(a+20),z:a+20,full:idx.length,far:far.length})
 }
 return {update(cam,S){
  const {x,z}=cam.position
  if(pending.length){
   pending.sort((a,b)=>abs(b+20-z)-abs(a+20-z))
   const end=performance.now()+10
   do section(pending.pop());while(pending.length&&performance.now()<end)
   figures.userData.ready=!pending.length
  }
  const scale=min(1,cam.fov/57)
  for(const t of tiles){
   const d=hypot(t.x-x,t.z-z)*scale
   const near=d<[119,205,330][S.quality]
   t.g.setDrawRange(near?0:t.full,near?t.full:t.far)
   const level=d<[28,78,120][S.quality]?0:d<[95,184,290][S.quality]?1:2
   for(let i=0;i<t.levels.length;i++)t.levels[i].visible=i===level&&d<840
  }
 },dispose(){quarry.dispose()}}
}
