// A continuous channel from the south edge of the DEM to the north-east flood plain.
// Split for frustum culling, with an identical cross-section at every shared endpoint.
Longmen.river=({lake})=>{
 const stream=new T.Group();stream.name='伊水';lake.add(stream)
 const bands=[-1.06,-1,-.958,-.82,0,.82,.958,1,1.06]
 for(let start=-24000;start<42000;start+=1000){
  const p=[],indices=[],uv=[]
  const step=start>=9000&&start<16000?4:20
  for(let z=start;z<=start+1000;z+=step){
   const x=Longmen.yi(z),r=Longmen.width(z),h=Longmen.waterAt(z)
   bands.forEach((u,j)=>{
    const i=p.length/3,n=bands.length
    p.push(x+r*u,h,z);uv.push(clamp((1-Math.abs(u))*r*.31,.03,5.8),0)
    if(j&&z>start)indices.push(i-n-1,i-1,i,i-n-1,i,i-n)
   })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
  stream.add(new T.Mesh(geo,lake.children[0].material))
 }
 return {dispose(){lake.remove(stream);for(const m of stream.children)m.geometry.dispose()}}
}
