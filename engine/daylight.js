// Approximate solar time. Longitude correction is included in displayed civil time.
function solar(season,minutes){
 const day=38+season*115,lat=34.6655*D
 const dec=23.44*D*Math.sin((day-81)*2*Math.PI/365)
 const end=Math.acos(-Math.tan(lat)*Math.tan(dec))
 const h=end+minutes*.25*D
 const sun=new T.Vector3(-Math.cos(dec)*Math.sin(h),
 Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(h),
 Math.sin(lat)*Math.cos(dec)*Math.cos(h)-Math.cos(lat)*Math.sin(dec))
 const b=(day-81)*2*Math.PI/364
 const time=720+4*(h/D+120-112.4562)-9.87*Math.sin(2*b)+7.53*Math.cos(b)+1.5*Math.sin(b)
 return {sun,alt:Math.asin(sun.y)/D,time,day}
}
function daylight(scene,renderer,camera,maps){
 const V=T.Vector3,C=T.Color
 const U={...maps,snow:{value:0},lineH:{value:940},bend:{value:0},lamps:{value:1},sunDir:{value:new V()},haze:{value:new C()},zenith:{value:new C()},
  spring:{value:0},tick:{value:0},gold:{value:0},daylightK:{value:1},wind:{value:new T.Vector2(1,0)},
  vp:{value:new T.Matrix4()},mirrorTex:{value:null},mistK:{value:0},rings:{value:Array.from({length:10},()=>new T.Vector4(0,0,10,0))}}
 const common=noiseGLSL+`
 uniform vec3 sunDir,haze,zenith;
 uniform float snow,lineH,lamps;
 uniform float spring,tick,gold,daylightK,mistK;
 uniform vec2 wind;
 vec3 sunColor(){return mix(vec3(1.,.91,.72),vec3(1.,.34,.08),gold);}
 `
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 ray;
 void main(){ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(position.xy,.999999,1.);}`,
 fragmentShader:common+`varying vec3 ray;
 void main(){
 vec3 r=normalize(ray);float t=max(0.,r.y),a=length(r-sunDir);
 vec3 col=mix(haze,zenith,1.-exp(-t*4.6));
 vec2 p=r.xz/(t+.045)*vec2(.85,2.2)-tick*wind*.003;
 float n=clouds(p+clouds(p*2.))+noise(p*16.)*.063+noise(p*47.)*.024;
 float cover=smoothstep(.4,.79,n+mistK*.21)*smoothstep(.01,.2,t);
 vec3 glow=sunColor()*(.09+gold*.55)*exp(-a*3.2);
 col=mix(col,mix(haze*.72,vec3(1.,.98,.92)*daylightK+glow,n),cover*.78);
 col+=glow+sunColor()*(.48*exp(-a*19.)+2.15*exp(-a*72.)+5.*(1.-smoothstep(.0042,.0053,a)))*(1.-.73*cover)*(1.-mistK*.66);
 col+=vec3(.45)*smoothstep(.9992,1.,hash(floor(r.xy*560.)))*(1.-smoothstep(.04,.25,daylightK))*t;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb=mix(linearToOutputTexel(vec4(haze,1.)).rgb,gl_FragColor.rgb,max(smoothstep(-.018,.075,r.y),1.-smoothstep(.012,.065,a)));
 }`}))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 scene.fog=new T.FogExp2(0xffffff,.0022)
 const hemi=new T.HemisphereLight(0xd9e8ff,0xe6c7a3,1.35),key=new T.DirectionalLight(0xffe4be,3)
 scene.add(hemi,key,key.target);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.3,far:125})
 key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00022;key.shadow.normalBias=.026
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.94
 const post=atmosphere(renderer,scene,camera,key,U)
 const clip=new T.Plane(new V(0,1,0),-127.49)
 function surface(city){
  const m=new T.MeshStandardMaterial({side:T.DoubleSide})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,U)
   let vars='varying vec3 coord; varying vec2 code;\n'
   sh.vertexShader='uniform float bend;\n'+vars+(city?'attribute vec2 tone;\n':'')+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coord=position;vec2 off=position.xz-cameraPosition.xz;transformed.y-=dot(off,off)*bend;code='+(city?'tone;':'uv;'))
   sh.fragmentShader='uniform sampler2D soilBase,soilData,stoneBase,stoneData,woodBase,woodData;\n'+vars+common+sh.fragmentShader.replace('#include <color_fragment>',city?`
    float i=code.x;
    vec3 tint=i<.5?vec3(.32,.30,.26):i<1.5?vec3(.65,.51,.34):i<2.5?vec3(.087,.09,.097):i<3.5?vec3(.189,.075,.036):i<4.5?vec3(.25,.125,.045):vec3(.102,.078,.047);
    if(abs(i-4.)<.1)totalEmissiveRadiance+=vec3(3.,.97,.22)*lamps*code.y*(1.-smoothstep(.08,.5,daylightK+hash(floor(coord.xz))*.2));
    vec3 axes=abs(cross(dFdx(coord),dFdy(coord)));
    vec2 st=(axes.y>max(axes.x,axes.z)?coord.xz:vec2(axes.x>axes.z?coord.z:coord.x,coord.y))*.46;
    Relief detail=sampleRelief(stoneBase,stoneData,st,vec2(0.),0.);
    if(i>2.5&&i<4.5)detail=sampleRelief(woodBase,woodData,st.yx,vec2(0.),0.);
    detail.slope*=i<.5?.45:.24;
    vec3 variation=clamp(detail.color*3.9,.39,1.57);
    diffuseColor.rgb=tint*code.y*mix(vec3(1.),variation,i<.5?.61:.48)*(.83+.26*noise(coord.xz*3.+coord.y));
   `:`
    vec2 p=coord.xz;float n=clouds(p*.65);float grit=mix(noise(p*66.)+.6*noise(p*22.)+.22*noise(p*181.),.91,smoothstep(2.,17.,distance(cameraPosition,coord)));
    float road=1.-smoothstep(1.0,1.95,abs(code.y)+n*.94-.45+grit*.17);
    float green=smoothstep(.1,.78,spring+.5*n-.25);
    vec3 grass=mix(vec3(.39,.27,.11),vec3(.115,.158,.043),green);
    vec3 dirt=mix(vec3(.19,.111,.06),vec3(.53,.39,.25),n*.66+grit*.26);
    vec2 st=p*.455+vec2(noise(p*.16),noise(p*.29))*.15;
    vec3 viewV=cameraPosition-coord;
    Relief detail=sampleRelief(soilBase,soilData,st,viewV.xz/max(.5,viewV.y),.021);
    float patchy=clouds(p*.32);
    float moss=smoothstep(.52,.69,patchy+.12*noise(p*4.))*green;
    float damp=1.-smoothstep(127.51,128.56,coord.y+.24*n);
    detail.rough=mix(detail.rough,.48,damp*.75);
    vec3 earth=detail.color*(1.03+.64*patchy);
    grass=mix(grass,vec3(.061,.118,.026),moss);
    grass*=mix(vec3(.51),clamp(earth*3.,.13,2.3),.68)+.35;
    dirt=mix(dirt,earth,.84);
    vec3 col=mix(grass*(.59+n),dirt,road)*(.82+.24*grit);
    col*=1.-damp*.3;
    vec2 hoof=vec2(fract(code.x*1.08)-.5,abs(code.y+.1*sin(code.x*.8))-.25);
    float printK=abs(length(hoof*vec2(.84,1.1))-.073);
    col*=1.-.36*(1.-smoothstep(.005,.023,printK))*step(hoof.x,.041)*road*(1.-smoothstep(2.,11.,distance(cameraPosition,coord)));
    col=mix(col,vec3(.86,.88,.87),1.-smoothstep(.45,.62,spring*2.+n+road*.32));
    col*=.45+.55*smoothstep(127.5,128.2,coord.y);
    if(coord.y>275.){
     float ridge=clouds(p*.0027)+.25*noise(p*.048);
     float white=smoothstep(lineH-80.,lineH+115.,coord.y+170.*(ridge-.63))*smoothstep(0.,32.,snow);
     vec3 rock=mix(vec3(.041,.062,.071),vec3(.22,.24,.254),ridge*.72);
     col=mix(rock,vec3(.95,.97,1.),white);
     totalEmissiveRadiance+=vec3(.24,.26,.32)*white*daylightK;
    }
    diffuseColor.rgb=col;`)
   finishSurface(sh)
  }
  m.customProgramCacheKey=()=>city?'architecture':'bank'
  return m
 }
 const target=new T.WebGLRenderTarget(896,512,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}),mirror=camera.clone()
 U.mirrorTex.value=target.texture
 const water=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 point; varying vec4 tex; varying float waterDepth,pondMask; uniform mat4 vp;
  void main(){point=position;waterDepth=uv.x;pondMask=uv.y;tex=vp*vec4(point,1.);gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  #include <logdepthbuf_vertex>
  }`,
 fragmentShader:common+`varying vec3 point; varying vec4 tex; varying float waterDepth,pondMask; uniform sampler2D mirrorTex;
 uniform sampler2D soilBase;
 uniform vec4 rings[10];
 #include <logdepthbuf_pars_fragment>
 void main(){
  #include <logdepthbuf_fragment>
  vec2 p=point.xz;
  float river=1.-pondMask;
  vec3 v=normalize(cameraPosition-point);
  float dist=length(cameraPosition-point);
  float dt=tick*(.14+.51*river);vec2 q=p-wind*tick*.055-vec2(dt,-dt*.15);
  float wave=sin(q.y*13.+noise(q*1.2)*8.)*.31+noise(q*8.+dt)*.47+noise(q*3.)+.17*noise(q*26.);
  vec2 ripple=vec2(0.);
  for(int i=0;i<10;i++){
    vec4 r=rings[i];float d=length(p-r.xy);
    ripple+=(p-r.xy)/max(.001,d)*r.w*sin(d*43.-r.z*26.)*exp(-abs(d-r.z*.61)*8.-r.z*1.45);
  }
  vec2 slopes=vec2(wave-1.32,noise(q*vec2(3.,12.)-dt)-.5)+ripple;
  slopes+=vec2(.29*sin(dot(q,vec2(9.,4.))+dt),.18*sin(dot(q,vec2(-4.,15.))-dt));
  slopes*= (.02+.048*river+.009*length(wind))/(1.+dist*.018);
  vec3 N=normalize(vec3(slopes.x,1.,slopes.y));
  vec2 st=tex.xy/tex.w*.5+.5+slopes*vec2(.26,.39);
  vec3 ref=texture2D(mirrorTex,clamp(st,.001,.999)).rgb;
  float f=.021+.979*pow(1.-max(.0,dot(v,N)),5.);
  float depth=clamp(waterDepth+.07*(noise(p*3.)-.5),.012,3.4);
  vec3 refracted=refract(-v,N,.752);
  vec2 floorP=p+depth*refracted.xz/max(.1,-refracted.y);
  float gravel=noise(floorP*26.)*.34+noise(floorP*8.)*.52+noise(floorP*92.)*.14;
  float caustic=pow(1.-abs(noise(floorP*3.5+wave*.45)-.5),22.);
  vec3 stone=texture2D(soilBase,floorP*.62).rgb*(.53+.74*gravel+caustic*.47)*daylightK;
  vec3 transmission=exp(-depth*vec3(2.6,1.1,1.5)/max(v.y,.12));
  vec3 bed=mix(vec3(.058,.09,.081),vec3(.022,.095,.072),spring);
  bed=mix(bed,vec3(.086,.14,.14),river*.55)*daylightK;
  bed=mix(bed,stone,transmission);
  float spec=pow(max(0.,dot(reflect(-v,N),sunDir)),1600.);
  vec3 col=mix(bed*(.79+.21*wave),ref,clamp(f+.075,.0,.975))+sunColor()*spec*3.2*daylightK;
  gl_FragColor=vec4(mix(col,haze,1.-exp(-dist*.00051)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const city=surface(true),land=surface(false)
 function update(state,s){
  U.snow.value=s.snow;U.lineH.value=s.snowline;U.bend.value=s.curve?.87/12742000:0;U.lamps.value=s.lamps/100
  renderer.toneMappingExposure=.87*(.5+.6*s.adapt/100)
  let {season,minutes,clock,wind,angle,weather}=state
  let {sun,alt}=solar(season,minutes),k=Pond.smooth(-7,8,alt),g=1-Pond.smooth(0,16,alt),fog=weather
  U.tick.value=clock;U.spring.value=season;U.sunDir.value.copy(sun);U.gold.value=g;U.daylightK.value=.065+.935*k;U.mistK.value=fog
  U.wind.value.set(Math.cos(angle*D),Math.sin(angle*D)).multiplyScalar(wind)
  let cold=1-season
  U.haze.value.set(0x73678c).lerp(new C(0xffbb8a),Pond.smooth(-8,-1,alt)).lerp(new C(0xf9efe1),1-g).lerp(new C(0xbfcdd6),fog*.65+cold*.13)
  U.zenith.value.set(0x243957).lerp(new C(0x69a8dc),k).lerp(new C(0xc0cbd6),.44*cold+fog*.56)
  scene.fog.color.copy(U.haze.value).multiplyScalar(.17+.83*k);scene.fog.density=(.0000085*205/s.vis)*(1+(s.humidity-32)*.006)*(1+s.fog*.012)+fog**3*.00005
  key.color.set(0xff8040).lerp(new C(0xffedcf),1-g)
  key.intensity=(1-fog*.93)*Pond.smooth(-2,6,alt)*3.5
  hemi.intensity=(.41+1.48*k)*(1-.19*fog)
  key.target.position.copy(camera.position);key.target.position.y=129
  key.position.copy(key.target.position).addScaledVector(sun,64)
 }
 function draw(lake,refresh){
  if(refresh){
   renderer.shadowMap.needsUpdate=true
   mirror.copy(camera);mirror.position.y=255-camera.position.y
   const dir=camera.getWorldDirection(new V());dir.y*=-1
   mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld()
   U.vp.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   lake.visible=false;renderer.clippingPlanes=[clip];renderer.setRenderTarget(target)
   renderer.render(scene,mirror);renderer.clippingPlanes=[];renderer.setRenderTarget(null);lake.visible=true
  }
  post.draw()
 }
 return {post,U,city,land,water,update,draw,target,key,sky,hemi}
}
