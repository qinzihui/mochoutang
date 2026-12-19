// J2000 stellar directions in the same EQJ -> horizontal frame as the observation tools.
function firmament(scene,U){
 const g=new T.BufferGeometry(),p=[],color=[]
 for(let i=0;i<catalog6.length;i+=4){
  const ra=catalog6[i]*D*.0001,dec=catalog6[i+1]*D*.0001
  p.push(Math.cos(ra)*Math.cos(dec),Math.sin(ra)*Math.cos(dec),Math.sin(dec))
  color.push(catalog6[i+2]*.01,clamp(catalog6[i+3]*.006+.15,0,1))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('spectra',new T.Float32BufferAttribute(color,2))
 const stars=new T.Points(g,new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
  vertexShader:`uniform mat3 eq;uniform vec3 moonDir;
   uniform float daylightK,cloudK,moonK,moonR;attribute vec2 spectra;varying vec3 flux;
   void main(){
    vec3 a=eq*position,r=vec3(-a.y,a.z,-a.x);
    float k=(1.-smoothstep(.03,.39,daylightK))*smoothstep(.02,.25,r.y)*(1.-smoothstep(.19,.87,cloudK));
    k*=smoothstep(moonR,moonR+.02,length(r-moonDir))*(1.-.35*moonK);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*r,1.);
    gl_Position.z=gl_Position.w*.99999;
    gl_PointSize=clamp(4.7-.58*spectra.x,1.4,6.);
    flux=mix(vec3(.69,.83,1.),vec3(1.,.72,.45),spectra.y)*k*pow(1.53,3.7-spectra.x);
   }`,
  fragmentShader:`varying vec3 flux;void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(flux*exp(-r*r*21.),1.);
   }`
 }))
 stars.frustumCulled=false;stars.renderOrder=-99
 // Composite on the sky before opaque terrain (transparency pass would paint through roofs).
 stars.material.blending=T.AdditiveBlending
 scene.add(stars)
 return stars
}
