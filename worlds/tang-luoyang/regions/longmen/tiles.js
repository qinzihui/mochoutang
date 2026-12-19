// Split near meshes into frustum-culled chunks and release the complete layer on exit.
function gorgeTile(x,z,scene,material){
 const group=new T.Group();scene.add(group)
 const axis=(start,ranges)=>{
  let a=[],v=start
  for(const [stop,step] of ranges)for(;v<stop;v=Math.min(stop,v+step))a.push(v)
  return [...a,start+3000]
 }
 const U=axis(x,[[840,15],[1210,5],[1570,2],[1740,4],[2200,5],[3000,20]])
 const W=axis(z,z===9000?[[10700,6],[11400,5],[12000,3]]:[[12380,3],[12555,2],[13350,5],[13600,3],[14000,5],[15000,6]])
 for(let i=0;i<U.length-1;i+=88)for(let j=0;j<W.length-1;j+=96){
  const pos=[],uv=[],idx=[],w=Math.min(97,W.length-j)
  for(let a=i;a<=Math.min(i+88,U.length-1);a++)for(let b=j;b<j+w;b++){
   const X=U[a],Z=W[b],n=pos.length/3
   pos.push(X,ground(X,Z),Z)
   const main=(X-Longmen.road(Z))*.63
   // Keep signed distances separate. Mixing opposite signs of the two paths draws a false third path.
   const trail=(Longmen.trail(Z)-X)*.9
   const onTrail=Z>11550&&Z<12430&&Math.abs(trail)<Math.abs(main)
   const value=onTrail?trail:main
   uv.push(Z,onTrail&&Math.min(Z-11550,12430-Z)<3?-Math.max(3,Math.abs(value)):value)
   if(a>i&&b>j)idx.push(n-w-1,n-w,n,n-w-1,n,n-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  // Decimate only interiors. Edge fans retain identical vertex positions at mixed detail.
  const far=[],nx=pos.length/(3*w)-1,nz=w-1
  for(let u=0;u<nx;u+=4)for(let v=0;v<nz;v+=4){
   const a=Math.min(nx,u+4),b=Math.min(nz,v+4)
   if(a-u<2||b-v<2){
    for(let p=u;p<a;p++)for(let q=v;q<b;q++){
     const k=p*w+q
     far.push(k,k+1,k+w+1,k,k+w+1,k+w)
    }
    continue
   }
   const l=u*w+v,r=a*w+v,t=u*w+b,f=a*w+b
   if(u>0&&v>0&&a<nx&&b<nz){far.push(l,t,f,l,f,r);continue}
   const center=((u+a)>>1)*w+((v+b)>>1)
   const edge=(p,q,h)=>{for(;p!==q;p+=h)far.push(center,p,p+h)}
   edge(l,t,u===0?1:t-l);edge(t,f,b===nz?w:f-t)
   edge(f,r,a===nx?-1:r-f);edge(r,l,v===0?-w:l-r)
  }
  g.setIndex(idx.concat(far));g.computeBoundingBox()
  const fullCount=idx.length,farCount=far.length
  const mesh=new T.Mesh(g,material);mesh.userData.terrain=true;mesh.receiveShadow=true
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
   const near=g.boundingBox.distanceToPoint(camera.position)*Math.min(1,camera.fov/57)<335
   g.setDrawRange(near?0:fullCount,near?fullCount:farCount)
  }
  group.add(mesh)
 }
 return group
}
