// Split near meshes into frustum-culled chunks and release the complete layer on exit.
function gorgeTile(x,z,scene,material){
 const group=new T.Group();scene.add(group)
 const axis=(start,ranges)=>{
  let a=[],v=start
  for(const [stop,step] of ranges)for(;v<stop;v=Math.min(stop,v+step))a.push(v)
  return [...a,start+3000]
 }
 const U=axis(x,[[840,15],[1210,5],[1380,2],[1740,6],[2200,10],[3000,20]])
 const W=axis(z,z===9000?[[10700,15],[11400,6],[12000,5]]:[[12380,6],[12555,2],[13350,5],[13600,3],[14000,5],[15000,15]])
 for(let i=0;i<U.length-1;i+=88)for(let j=0;j<W.length-1;j+=96){
  const pos=[],uv=[],idx=[],w=Math.min(97,W.length-j)
  for(let a=i;a<=Math.min(i+88,U.length-1);a++)for(let b=j;b<j+w;b++){
   const X=U[a],Z=W[b],n=pos.length/3
   pos.push(X,ground(X,Z),Z)
   uv.push(Z,(X-Longmen.road(Z))*.63)
   if(a>i&&b>j)idx.push(n-w-1,n-w,n,n-w-1,n,n-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const mesh=new T.Mesh(g,material);mesh.userData.terrain=true;mesh.receiveShadow=true;group.add(mesh)
 }
 return group
}
