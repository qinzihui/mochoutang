// One HDR scene pass. Reconstruct metric view distance from r160 logarithmic depth.
// Occlusion, atmosphere and the output conversion share the same color and depth.
function atmosphere(renderer,scene,camera,sun,U){
 const V=T.Vector3,size=new T.Vector2(),quadScene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 let tier=0
 const caps=renderer.extensions.has('EXT_color_buffer_float')
 const uniforms={...U,colorBuffer:{value:target.texture},depthBuffer:{value:target.depthTexture},
  invSize:{value:size},rays:{value:new T.Matrix3()},logFar:{value:0},
  tier:{value:1},shadeMap:{value:null},sunMatrix:{value:new T.Matrix4()},
  origin:{value:camera.position}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:noiseGLSL+`
  #include <packing>
  varying vec2 vUv;
  uniform sampler2D depthBuffer,colorBuffer,shadeMap;
  uniform float logFar,tier,daylightK,mistK,gold;
  uniform vec2 invSize;
  uniform vec3 origin,haze,sunDir;
  uniform mat3 rays;
  uniform mat4 sunMatrix;
  float depthAt(vec2 q){return exp2(texture2D(depthBuffer,q).x*logFar)-1.;}
  float occlusion(float z){
    float span=clamp(50./max(z,1.),2.,12.);
    vec2 offset=vec2(.92,.39);
    float ao=0.;
    for(int i=0;i<5;i++){
      vec2 delta=offset*invSize*(1.3+span*(float(i)+.5)*.2);
      vec2 diff=z-vec2(depthAt(vUv+delta),depthAt(vUv-delta));
      float m=max(.02,z*.009);
      vec2 k=smoothstep(vec2(.004),vec2(m),diff)*(1.-smoothstep(vec2(m*1.6),vec2(.42+m*2.),diff));
      ao+=max(0.,k.x+k.y-1.)+.21*max(k.x,k.y);
      offset=mat2(.309,.951,-.951,.309)*offset;
    }
    return 1.-min(.29,.093*ao)*(1.-smoothstep(13.,54.,z));
  }
  float lightAt(vec3 p){
    vec3 uvw=(sunMatrix*vec4(p,1.)).xyz;
    if(any(greaterThan(abs(uvw-.5),vec3(.5))))return 1.;
    return step(uvw.z-.0008,unpackRGBAToDepth(texture2D(shadeMap,uvw.xy)));
  }
  void main(){
    vec3 color=texture2D(colorBuffer,vUv).rgb;
    // Smooth high contrast foliage edges in linear light before display conversion.
    if(tier<1.5){
     vec3 l=texture2D(colorBuffer,vUv-vec2(invSize.x,0.)).rgb;
     vec3 r=texture2D(colorBuffer,vUv+vec2(invSize.x,0.)).rgb;
     vec3 t=texture2D(colorBuffer,vUv-vec2(0.,invSize.y)).rgb;
     vec3 b=texture2D(colorBuffer,vUv+vec2(0.,invSize.y)).rgb;
     vec3 lum=vec3(.21,.72,.07);
     vec3 mean=(l+r+t+b)*.25;
     float edge=abs(dot(color-mean,lum))/max(.06,dot(mean+color,lum));
     color=mix(color,mean,.32*smoothstep(.18,.8,edge));
    }
    float z=depthAt(vUv);
    vec3 ray=rays*vec3(vUv*2.-1.,1.);
    float dist=z*length(ray);
    ray=normalize(ray);
    if(z<120000.){
      if(z<54.)color*=occlusion(z);
      float mu=dot(ray,sunDir);
      float phase=.19/pow(max(.08,1.64-1.6*mu),1.5);
      float rayleigh=.75*(1.+mu*mu);
      vec3 air=mix(haze,vec3(.39,.55,.76),.51)*(.14+.83*daylightK);
      air*=.82+.18*rayleigh;
      vec3 sunlight=mix(vec3(1.,.94,.8),vec3(1.,.53,.23),gold)*daylightK;
      if(origin.z>6000.){
        float farAir=(1.-exp(-max(0.,dist-200.)*.000117))*smoothstep(6000.,10100.,origin.z);
        color=mix(color,air,farAir*.82);
      }
      float lengthM=min(dist,1000.);
      float veil=0.,beam=0.;
      float jitter=hash(floor(gl_FragCoord.xy));
      int steps=tier>1.5?7:3;
      for(int i=0;i<7;i++){
        if(i>=steps)break;
        float s=(float(i)+.5+(jitter-.5)*.68)/float(steps);
        vec3 p=origin+ray*(s*s*lengthM);
        float rho=exp(-max(p.y-(p.z>10500.?153.:128.),0.)*.066)*( .65+.55*noise(p.xz*.022));
        float tau=2.*s*lengthM/float(steps)*rho*(.00039+.0015*mistK);
        veil+=tau;
        beam+=tau*(tier>1.5?lightAt(p):.78);
      }
      float a=1.-exp(-veil);
      color=mix(color,air,a)+sunlight*min(.21,phase*.12)*min(.68,beam);
    }
    gl_FragColor=vec4(max(vec3(0.),color),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)/255.;
  }`})
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
 plane.frustumCulled=false;quadScene.add(plane)
 function draw(){
  if(!tier||!caps)return renderer.render(scene,camera)
  renderer.getDrawingBufferSize(size)
  if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
  size.set(1/size.x,1/size.y)
  uniforms.logFar.value=Math.log2(camera.far+1)
  uniforms.rays.value.setFromMatrix4(camera.matrixWorld).multiply(new T.Matrix3().set(
   1/camera.projectionMatrix.elements[0],0,0,0,1/camera.projectionMatrix.elements[5],0,0,0,-1))
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
  uniforms.shadeMap.value=sun.shadow.map?.texture
  uniforms.sunMatrix.value.copy(sun.shadow.matrix)
  const {calls,triangles}=renderer.info.render
  renderer.render(quadScene,lens)
  renderer.info.render.calls+=calls;renderer.info.render.triangles+=triangles
 }
 return {draw,quality(i){
  tier=i;uniforms.tier.value=i
  const samples=i===2?Math.min(4,renderer.capabilities.maxSamples):0
  if(target.samples!==samples||!i){target.dispose();target.samples=samples}
 },dispose(){target.dispose();material.dispose();plane.geometry.dispose()}}
}
