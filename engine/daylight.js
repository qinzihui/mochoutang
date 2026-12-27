function daylight(scene,renderer,camera,maps){
 const V=T.Vector3,C=T.Color
 const U={...maps,moonDir:{value:new V()},eq:{value:new T.Matrix3()},
  ...Object.fromEntries('paintAge cloudK phase moonR moonK discK frost wet coverSnow ice level grass goldLeaf bloom leafPeach litter petals peony reed maple redLeaf'.split(' ').map(k=>[k,{value:0}])),snow:{value:0},lineH:{value:940},bend:{value:0},lamps:{value:1},sunDir:{value:new V()},haze:{value:new C()},zenith:{value:new C()},
  spring:{value:0},tick:{value:0},gold:{value:0},daylightK:{value:1},wind:{value:new T.Vector2(1,0)},
  vp:{value:new T.Matrix4()},mirrorTex:{value:null},mistK:{value:0},rings:{value:Array.from({length:10},()=>new T.Vector4(0,0,10,0))}}
 const common=noiseGLSL+`
 uniform vec3 sunDir,haze,zenith;
 uniform float paintAge,snow,lineH,lamps,phase,moonR,moonK,discK,cloudK,frost,wet,coverSnow,ice,level,grass,goldLeaf;
 uniform vec3 moonDir;
 uniform mat3 eq;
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
 float cover=smoothstep(.4,.79,n+(cloudK-.21)*.68)*smoothstep(.01,.2,t);
 vec3 glow=sunColor()*(.09+gold*.55)*discK*exp(-a*3.2);
 col=mix(col,mix(haze*.72,vec3(1.,.98,.92)*daylightK+glow,n),cover*.78);
 // Thin warm cloud streaks near sunset and sunrise, independent of the active poem.
 float rouge=gold*discK*exp(-a*1.8)*smoothstep(.012,.095,t)*(1.-smoothstep(.23,.56,t));
 float silk=smoothstep(.38,.72,clouds(vec2(r.x+r.z,t*6.)*6.+tick*.007*wind)+.38*(n-.5));
 col=mix(col,vec3(1.17,.054,.075)+vec3(.44,.16,.086)*silk,min(.93,rouge*(.51+.83*silk))*min(1.,cloudK*3.4));
 col+=glow+sunColor()*discK*(.48*exp(-a*19.)+2.15*exp(-a*72.)+5.*(1.-smoothstep(.0042,.0053,a)))*(1.-.87*cover)*(1.-mistK*.66);
 // Transform the view ray from horizontal north-west-up back to equatorial J2000.
 vec3 stars=vec3(-r.z,-r.x,r.y)*eq;
 float gal=abs(dot(stars,vec3(-.867666,-.198076,.455984)));
 float point=(1.-smoothstep(.014,.24,gal))*(.003+.026*clouds(stars.xy*13.+stars.z*4.))*(1.-moonK*.76);
 float d=length(r-moonDir),radius=moonR;
 vec3 east=normalize(cross(moonDir,vec3(0.,1.,0.)));
 vec2 uv=vec2(dot(r,east),dot(r,cross(east,moonDir)))/radius;
 vec3 face=vec3(uv,sqrt(max(0.,1.-dot(uv,uv))));
 vec2 axis=normalize(vec2(dot(sunDir,east),dot(sunDir,cross(east,moonDir)))+vec2(.00001));
 float lit=smoothstep(-.04,.04,dot(face,vec3(axis*sqrt(max(0.,4.*phase*(1.-phase))),phase*2.-1.)));
 float lunar=(1.-smoothstep(.96,1.04,d/radius))*(.028+lit*(1.25+clouds(uv*4.)*.8));
 col+=(1.-cover*.96)*(vec3(1.,.96,.81)*(lunar+.16*moonK*exp(-d*24.)+.045*moonK*exp(-d*4.))+
 vec3(.85,.89,1.)*point*(1.-smoothstep(.08,.4,daylightK))*smoothstep(0.,.15,t));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb=mix(linearToOutputTexel(vec4(haze,1.)).rgb,gl_FragColor.rgb,max(smoothstep(-.018,.075,r.y),1.-smoothstep(.012,.065,a)));
 }`}))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 const dots=firmament(scene,U)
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
    if(i>5.5)tint=i<6.5?vec3(.38,.042,.014):i<7.5?vec3(.031,.142,.132):i<8.5?vec3(.69,.368,.098):vec3(.26,.095,.023);
    if(i>8.5)totalEmissiveRadiance+=vec3(2.9,.76,.14)*lamps*code.y*(1.-.978*daylightK);
    if(abs(i-4.)<.1)totalEmissiveRadiance+=vec3(3.,.97,.22)*lamps*code.y*(1.-smoothstep(.08,.5,daylightK+hash(floor(coord.xz))*.2));
    if(coord.z>13300.&&coord.z<13600.&&coord.x>970.&&coord.x<1170.){
     if(abs(i-6.)<.2)tint=vec3(.338,.084,.033);
     if(abs(i-3.)<.2)tint=vec3(.139,.066,.029);
     if(abs(i-2.)<.2)tint=vec3(.104,.119,.133);
    }
    // Conjectural lacquer weathering in the west court, driven by the historical year.
    if(coord.x< -1620.&&coord.x> -1890.&&coord.z>375.&&coord.z<575.&&i>5.5&&i<8.5){
     float age=paintAge*smoothstep(.29,.85,noise(coord.xz*2.+coord.y*.72)+.19*noise(coord.xy*17.));
     tint=mix(tint,vec3(.187,.108,.063),age*.56);
    }
    vec3 axes=abs(cross(dFdx(coord),dFdy(coord)));
    vec2 st=(axes.y>max(axes.x,axes.z)?coord.xz:vec2(axes.x>axes.z?coord.z:coord.x,coord.y))*.46;
    Relief detail=sampleRelief(stoneBase,stoneData,st,vec2(0.),0.);
    if((i>2.5&&i<4.5)||i>5.5)detail=sampleRelief(woodBase,woodData,st.yx,vec2(0.),0.);
    detail.slope*=i<.5?.45:.24;
    vec3 variation=clamp(detail.color*3.9,.39,1.57);
    diffuseColor.rgb=tint*code.y*mix(vec3(1.),variation,i<.5?.61:.48)*(.83+.26*noise(coord.xz*3.+coord.y));
   `:`
    vec2 p=coord.xz;float n=clouds(p*.65);float grit=mix(noise(p*66.)+.6*noise(p*22.)+.22*noise(p*181.),.91,smoothstep(2.,17.,distance(cameraPosition,coord)));
    float road=(1.-smoothstep(1.0,1.95,abs(code.y)+n*.94-.45+grit*.17))*(1.-smoothstep(13540.,13547.,p.y));
    if(coord.y>131.&&p.y>140.&&p.y<10000.){
     float x=p.x-.113054*p.y-smoothstep(4200.,5400.,p.y)*(45.*sin(p.y*.002)+17.*sin(p.y*.004));
     road=max(road,1.-smoothstep(2.7,3.8,abs(x)+n));
    }
    vec2 town=vec2(.99367*p.x-.11234*p.y,.11234*p.x+.99367*p.y);
    if(coord.y>131.&&abs(town.x)<5100.&&abs(town.y)<3660.){
     vec2 blocks=abs(mod(vec2(abs(town.x)-50.,town.y)+vec2(274.,258.),vec2(548.,516.))-vec2(274.,258.));
     float lanes=min(min(blocks.x,blocks.y),abs(town.x)*.43);
     if(town.x> -158.&&town.x<81.)lanes=min(lanes,abs(town.y+161.));
     if(abs(town.x+1800.)>122.||abs(town.y-266.)>105.)
      road=max(road,1.-smoothstep(2.5,5.5,lanes+n*1.15));
    }
    float green=smoothstep(.1,.78,grass+.5*n-.25);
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
    col=mix(col,vec3(.78,.84,.89),clamp(frost*.24+coverSnow*smoothstep(.06,.57,n+.33-road*.36),0.,1.));
    col*=.45+.55*smoothstep(127.5,128.2,coord.y);
    if(p.y>10000.&&p.y<15100.&&p.x>300.&&p.x<2500.){
     vec3 slope=normalize(cross(dFdx(coord),dFdy(coord)));
     float rockK=1.-smoothstep(.52,.92,abs(slope.y));
     vec2 rockUV=vec2(p.x+p.y,coord.y)*.144;
     float grain=clouds(rockUV*1.2);
     rockUV+=grain*.31;
     detail.slope*=1.-.92*rockK;
     vec3 stone=texture2D(stoneBase,rockUV).rgb*mix(vec3(.97,.87,.7),vec3(.35,.41,.33),clouds(p*.11));
     stone=(stone*1.94+vec3(.08,.08,.074))*(.6+.71*grain+.27*noise(rockUV*vec2(5.,36.)));
     col=mix(col,stone,rockK);
     col*=.66+.51*clouds(p*.038);
    }
    if(abs(p.x-1070.)<50.&&abs(p.y-13476.)<54.){
     float bed=smoothstep(5.,9.,abs(p.x-1070.));
     col=mix(col,vec3(.073,.099,.027)*(.39+1.17*n+.21*grit),bed*.82);
    }
    if(p.y>6000.&&p.y<19000.&&p.x<6000.){
     float k=smoothstep(580.,1900.,distance(p,cameraPosition.xz));
     col=mix(col,col*vec3(.6,.81,.66),k*.49);
    }
    if(coord.y>275. && (coord.x>6000.||coord.y>520.||coord.z<9000.)){
     float ridge=clouds(p*.0027)+.25*noise(p*.048);
     float white=smoothstep(lineH-80.,lineH+115.,coord.y+170.*(ridge-.63))*smoothstep(0.,32.,snow);
     vec3 rock=mix(vec3(.041,.062,.071),vec3(.22,.24,.254),ridge*.72);
     col=mix(rock,vec3(.95,.97,1.),white);
     totalEmissiveRadiance+=vec3(.24,.26,.32)*white*(daylightK+.68*moonK);
    }
    diffuseColor.rgb=col;`+`
    const bool architecture=${city?'true':'false'};
    float topFace=smoothstep(.34,.78,abs(normalize(cross(dFdx(coord),dFdy(coord))).y));
    diffuseColor.rgb*=1.-wet*.22*topFace;
    detail.rough=mix(detail.rough,.42,wet*topFace*.65);
    if(architecture && coord.y<270.){
      float roof=step(1.9,code.x)*step(code.x,2.1);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.88,.97),topFace*coverSnow*(.64+.36*roof));
    }`)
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
  varying vec3 point; varying vec4 tex; varying float waterDepth,pondMask; uniform mat4 vp;uniform float level;
  void main(){point=position;point.y+=level;waterDepth=uv.x+level;pondMask=uv.y;tex=vp*vec4(point,1.);gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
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
  float dt=tick*(.14+.51*river);vec2 q=p-wind*tick*.055-(p.y>9000.?vec2(.12*dt,-1.7*dt):vec2(dt,-dt*.15));
  float wave=sin(q.y*13.+noise(q*1.2)*8.)*.31+noise(q*8.+dt)*.47+noise(q*3.)+.17*noise(q*26.);
  vec2 ripple=vec2(0.);
  for(int i=0;i<10;i++){
    vec4 r=rings[i];float d=length(p-r.xy);
    ripple+=(p-r.xy)/max(.001,d)*r.w*sin(d*43.-r.z*26.)*exp(-abs(d-r.z*.61)*8.-r.z*1.45);
  }
  vec2 slopes=vec2(wave-1.32,noise(q*vec2(3.,12.)-dt)-.5)+ripple;
  slopes+=vec2(.29*sin(dot(q,vec2(9.,4.))+dt),.18*sin(dot(q,vec2(-4.,15.))-dt));
  slopes*= (.02+.048*river+.009*length(wind))/(1.+dist*.018);
  float frozen=ice*(1.-smoothstep(.25,1.98,waterDepth+.42*noise(p*1.6)-ice*.7));
  if(ice>.001&&abs(p.x)<80.&&abs(p.y)<111.){
   vec2 bridge=vec2(dot(p,vec2(.99367,-.11234)),dot(p,vec2(.11234,.99367)));
   float edgeIce=abs(bridge.x)-10.+6.*(noise(p*.46)-.5)+.55*noise(p*4.);
   frozen=max(frozen,smoothstep(0.,.62,ice)*(1.-smoothstep(0.,ice*27.,edgeIce))*(1.-smoothstep(98.,109.,abs(bridge.y))));
  }
  slopes*=1.-.94*frozen;
  vec3 N=normalize(vec3(slopes.x,1.,slopes.y));
  vec2 st=tex.xy/tex.w*.5+.5+slopes*vec2(.26,.39);
  vec3 ref=texture2D(mirrorTex,clamp(st,.001,.999)).rgb;
  float edge=smoothstep(.37,.5,max(abs(st.x-.5),abs(st.y-.5)));
  if(abs(point.y-127.5)>.41)ref=mix(ref,haze*.77,max(edge,smoothstep(830.,3100.,dist)));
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
  float path=pow(max(.0,dot(normalize(v.xz+vec2(.00001)),-normalize(sunDir.xz+vec2(.00001)))),114.);
  col+=vec3(1.,.192,.065)*path*gold*discK*(.16+1.3*pow(clamp((wave-.65)*.82,0.,1.),4.))*smoothstep(.05,.9,f);
  col+=vec3(.65,.8,1.)*moonK*pow(max(0.,dot(reflect(-v,N),moonDir)),1200.);
  col=mix(col,ref*.32+vec3(.56,.7,.76)*(.56+.36*clouds(p*1.5))*(daylightK+.18*moonK),frozen);
  gl_FragColor=vec4(mix(col,haze,1.-exp(-dist*.00051)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const city=surface(true),land=surface(false)
function update(S){
  const {sun,moon,phase,daylight:k,rotation}=S.sky
  const {clock,plants:p,air:a,memory:m}=S
  const g=1-Pond.smooth(0,16,sun.alt),fog=clamp(a.fog/100+.32*a.cloud,0,1)
  const lunar=moon.visible*phase*(1-k)*(1-.8*a.cloud)*(.22+.78*Math.sqrt(Math.max(0,moon.dir.y)))*(S.art?1.7:1)
  const flash=a.type==='雷雨'?Math.pow(Math.max(0,Math.sin(clock*.94)),320):0
  const day=.025+.069*lunar+.975*k+.38*flash
  const values={moonK:lunar,moonR:.000011613/Math.max(.001,moon.distance),phase,discK:Pond.smooth(-4,1,sun.alt),
   paintAge:Pond.smooth(760,880,S.calendar.year),cloudK:a.cloud,snow:Math.max(m.peak,m.snow),coverSnow:Pond.smooth(0,3.8,m.snow),lineH:S.snowline,bend:S.bend/12742000,
   lamps:S.lamps/100,ice:S.water.ice,level:S.water.level-127.5,frost:S.frost,wet:m.wet,grass:p.grass,
   tick:clock,spring:p.willow,gold:g,daylightK:day,mistK:fog,leafPeach:p.peachLeaf,bloom:p.peach,
   goldLeaf:p.gold,litter:p.litter,petals:p.petals,peony:p.peony,reed:p.reed,maple:p.maple,redLeaf:p.red}
  for(const name in values)U[name].value=values[name]
  U.eq.value.fromArray(rotation.flat())
  dots.visible=S.sky.daylight<.4
  U.sunDir.value.copy(sun.dir);U.moonDir.value.copy(moon.dir)
  U.wind.value.set(Math.cos(a.angle*D),Math.sin(a.angle*D)).multiplyScalar(a.wind)
  const civil=Pond.smooth(-7,0,sun.alt)
  U.haze.value.set(0x565276).lerp(new C(0xffbb8a),civil).lerp(new C(0xf9efe1),1-g).lerp(new C(0xbfcdd6),fog*.8)
  U.haze.value.lerp(new C(0x27344b),1-Pond.smooth(-16,-5,sun.alt)).multiplyScalar(1.4-.4*k+.48*lunar+flash)
  U.zenith.value.set(0x0c1933).lerp(new C(0x69a8dc),k).lerp(U.haze.value,.66*a.cloud)
  U.haze.value.lerp(new C(0xff7a68),.44*g*civil*(1-fog))
  scene.fog.color.copy(U.haze.value)
  scene.fog.density=(.0000085*205/a.vis)*(1+(a.humidity-32)*.004)*(1+a.fog*.013)*(S.art?.69:1)
  renderer.toneMappingExposure=.87*(.5+.6*S.adapt/100)*(1+.54*(1-k))
  key.color.set(0xff8040).lerp(new C(0xffedcf),1-g).lerp(new C(0xb3c9ff),1-civil)
  key.intensity=(1-a.cloud*.85)*sun.visible*Pond.smooth(-1,6,sun.alt)*3.55+.47*lunar
  hemi.intensity=(.34+.35*lunar+1.59*k)*(1-.36*fog)+1.2*flash
  const extent=camera.position.z>11000?58:23
  const frustum=key.shadow.camera
  if(frustum.right!==extent){Object.assign(frustum,{left:-extent,right:extent,top:extent,bottom:-extent,far:extent+116});frustum.updateProjectionMatrix()}
  key.target.position.copy(camera.position);key.target.position.y=camera.position.z>850?Math.max(129,camera.position.y-1.6):129
  // Move the shadow camera via the zenith while the direct beams are faint.
  const axis=moon.dir.clone().lerp(sun.dir,civil)
  axis.y=Math.max(.045,axis.y+2*civil*(1-civil))
  key.position.copy(key.target.position).addScaledVector(axis.normalize(),extent+41)
  clip.constant=.01-S.water.level-(camera.position.z>8050||Math.abs(Longmen.margin(camera.position.x,camera.position.z))<900?Longmen.waterAt(camera.position.z)-127.5:0)
 }

 // Pools at different altitudes cannot use the river's projection. Both palace
 // pools share one offscreen pass, and only when visible in the main frustum.
 const surfaces=new Set(),frustum=new T.Frustum(),matrix=new T.Matrix4()
 function addReflector(height,waterGroup){
  const tex=new T.WebGLRenderTarget(640,384,{type:target.texture.type})
  const vp={value:new T.Matrix4()},reflection={value:tex.texture}
  const item={height,waterGroup,tex,vp,reflection,active:false,
   dispose(){surfaces.delete(item);tex.dispose()}}
  surfaces.add(item)
  return item
 }
 function reflect(y,out,vp){
  mirror.copy(camera);mirror.position.y=2*y-camera.position.y
  if(out!==target){mirror.zoom*=.88;mirror.updateProjectionMatrix()}
  const dir=camera.getWorldDirection(new V());dir.y*=-1
  mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld()
  vp.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  clip.constant=.01-y
  renderer.setRenderTarget(out)
  renderer.render(scene,mirror)
 }
 function draw(lake,refresh){
  if(refresh){
   renderer.shadowMap.needsUpdate=true
   const y=.01-clip.constant
   if(surfaces.size)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const old=lake.visible
   lake.visible=false;renderer.clippingPlanes=[clip]
   for(const item of surfaces){
    item.active=item.waterGroup.visible;item.waterGroup.visible=false
   }
   try{
    reflect(y,target,U.vp)
    for(const item of surfaces){
     if(item.active&&camera.position.y>item.height&&item.waterGroup.children.some(m=>frustum.intersectsObject(m)))
      reflect(item.height,item.tex,item.vp)
    }
   }finally{
    clip.constant=.01-y
    for(const item of surfaces)item.waterGroup.visible=item.active
    renderer.clippingPlanes=[];renderer.setRenderTarget(null);lake.visible=old
   }
  }
  post.draw()
 }
 return {addReflector,post,U,city,land,water,update,draw,target,key,sky,hemi}
}
