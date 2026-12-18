// Four shared, compressed map pairs. RGB = albedo, A = height.
// Linear RG = OpenGL tangent normal XY, B = roughness, A = ambient occlusion.
async function loadSurfaces(renderer){
 const uniforms={},textures=[]
 if(!renderer)return
 await Promise.all(['soil','stone','wood','bark'].flatMap(key=>['Base','Data'].map(async suffix=>{
  const name=key+suffix,base=suffix==='Base'
  let tex
  try{
   const image=new Image()
   image.src=surfaceImages[name];await image.decode()
   tex=new T.Texture(image)
  }catch(error){
   console.warn('Fallback surface',name)
   tex=new T.DataTexture(new Uint8Array(base?[148,125,95,128]:[128,128,225,255]),1,1)
  }
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  if(base)tex.colorSpace=T.SRGBColorSpace
  tex.needsUpdate=true;textures.push(tex);uniforms[name]={value:tex}
 })))
 return {uniforms,dispose(){for(const tex of textures)tex.dispose()}}
}
const reliefGLSL=`
 struct Relief {vec3 color; vec2 slope; float rough; float ao;};
 Relief sampleRelief(sampler2D alb,sampler2D packedMap,vec2 st,vec2 viewSlope,float relief){
  vec4 b=texture2D(alb,st);
  vec2 coord=st+clamp(viewSlope,vec2(-1.6),vec2(1.6))*(b.a-.5)*relief;
  vec4 m=texture2D(packedMap,coord);
  vec3 albedo=texture2D(alb,coord).rgb;
  return Relief(albedo,m.xy*2.-1.,max(.44,m.b),m.a);
 }
 vec3 surfaceNormal(vec3 N,vec2 st,vec2 slope){
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec2 ux=dFdx(st),uy=dFdy(st);
  vec3 a=cross(dy,N),b=cross(N,dx);
  vec3 s=a*ux.x+b*uy.x,t=a*ux.y+b*uy.y;
  return normalize(N+(s*slope.x+t*slope.y)*inversesqrt(max(1.e-16,max(dot(s,s),dot(t,t)))));
 }
`
function finishSurface(sh){
 sh.fragmentShader=sh.fragmentShader
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=detail.rough;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=surfaceNormal(normal,st,detail.slope);')
  .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=detail.ao;reflectedLight.indirectSpecular*=detail.ao;')
  .replace('void main() {',reliefGLSL+'\nvoid main() {')
}
