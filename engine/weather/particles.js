function precipitation(scene){
 const n=3200,geo=new T.BufferGeometry(),positions=new Float32Array(n*3)
 for(let i=0;i<positions.length;i++)positions[i]=Math.random()*26
 geo.setAttribute('position',new T.BufferAttribute(positions,3))
 const u={time:{value:0},snow:{value:0},wind:{value:new T.Vector2()},light:{value:1}}
 const mat=new T.ShaderMaterial({transparent:true,uniforms:u,depthWrite:false,
 vertexShader:`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 uniform float snow,time;uniform vec2 wind;
 void main(){
  vec3 v=position;v.y-=time*mix(12.,1.7,snow);
  v.xz+=wind*time*.52+snow*sin(position.zx+time);
  vec3 p=mod(v-cameraPosition,26.)-13.+cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(20./max(.1,gl_Position.w),2.,8.);
  #include <logdepthbuf_vertex>
 }`,fragmentShader:`
 #include <logdepthbuf_pars_fragment>
 uniform float snow,light;
 void main(){
  #include <logdepthbuf_fragment>
  vec2 d=gl_PointCoord-.5;d.x*=mix(3.,1.,snow);
  gl_FragColor=vec4(vec3(.84,.9,1.)*light,(1.-smoothstep(.1,.5,length(d)))*.68);
 }`})
 const batch=new T.Points(geo,mat);batch.frustumCulled=false;scene.add(batch)
 // Reuse the local weather volume for cottony seeds in the willow corridor.
 const fluff=mat.clone()
 fluff.uniforms=u
 fluff.vertexShader=mat.vertexShader.replace('mix(12.,1.7,snow)', '.38').replace('20./','16./')
 fluff.fragmentShader=mat.fragmentShader.replace('vec3(.84,.9,1.)','vec3(1.,.94,.78)')
 const seeds=new T.Points(geo.clone(),fluff)
 seeds.frustumCulled=false;scene.add(seeds)
 return {update(S,camera){
  const [x,z]=local(camera.position.x,camera.position.z)
  seeds.visible=x< -25&&x> -2000&&camera.position.y<155&&
    (Math.abs(z-river(x)+width(x))<42||Shangyang.name(camera.position)==='上阳宫')&&S.air.rain<.1&&S.plants.petals>.1
  seeds.geometry.setDrawRange(0,Math.round((235+90*S.quality)*S.plants.petals))

  const indoors=S.city&&camera.position.y<Shangyang.H+4.6&&Shangyang.inside(x,z)
  if(indoors)seeds.visible=false
  batch.visible=!indoors&&S.air.rain>0;geo.setDrawRange(0,Math.min(n,(S.quality+1)*190*S.air.rain))
  u.time.value=S.clock;u.snow.value=seeds.visible||S.air.temp<1?1:0;u.light.value=.46+.49*S.sky.daylight
  u.wind.value.set(Math.cos(S.air.angle*D),Math.sin(S.air.angle*D)).multiplyScalar(S.air.wind)
 }}
}
