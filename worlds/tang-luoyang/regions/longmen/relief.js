// Sculptural reconstruction. No photograph, projected material or camera-facing geometry.
Longmen.shrine=({group,light})=>{
 const {sin,cos,PI,max,min,exp,abs,sqrt}=Math,tau=PI*2
 const {mesh,loft,oval,line,profile,surface,head}=Longmen.carving()
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide,color:0xb3a591})
 stone.onBeforeCompile=sh=>{
  sh.uniforms.lime=light.U.stoneBase
  sh.vertexShader='varying vec3 rockP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockP=position;')
  sh.fragmentShader='varying vec3 rockP; uniform sampler2D lime;\n'+noiseGLSL+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vec2(rockP.x+.53*rockP.z,rockP.y-.33*rockP.z);
   vec2 q=vec2(rockP.z-.35*rockP.y,rockP.x+rockP.y*.72);
   float weather=clouds(q*vec2(6.4,1.2)+clouds(p*2.7)*.45);
   float fissure=smoothstep(2.,4.,abs(rockP.x))*(1.-smoothstep(.002,.013,abs(noise(q*1.83+clouds(p*3.)*.44)-.49)));
   float layer=clouds(p*vec2(.9,.75));
   float stains=clouds(p*vec2(3.4,.43));
   float patina=.48+.38*stains+.49*layer+.16*noise(p*62.);
   vec3 chalk=mix(texture2D(lime,p*.43+layer*.14).rgb,texture2D(lime,q*.92).rgb,.46);
   diffuseColor.rgb*=patina*mix(vec3(.82,.81,.79),vec3(.53)+chalk*2.3,.76);
   diffuseColor.rgb*=1.-.42*smoothstep(.58,.84,stains);
   diffuseColor.rgb*=.79+.42*weather-.17*fissure*smoothstep(.4,.7,layer);
   diffuseColor.rgb*=mix(vec3(.77,.81,.82),vec3(1.06,1.02,.97),smoothstep(.16,.72,layer));
   `)
 }
 const root=new T.Group();root.name="龙门 · 卢舍那造像群";root.position.set(1265,174,12480);root.rotation.y=PI/2;group.add(root)
 function place(geo,x=0,y=0,z=0,scale=1,yaw=0){
  const m=new T.Mesh(geo,stone)
  m.position.set(x,y,z);m.rotation.y=yaw;m.scale.setScalar(scale)
  m.castShadow=m.receiveShadow=true;root.add(m)
  return m
 }
 function band(y,r,d,z,k,h=.07){
  line(t=>[sin(t*tau)*r,y,z+cos(t*tau)*d],h,k,96)
 }
 function lotus(y,w,d,z,h,n){
  for(let i=0;i<n;i++){
   const a=tau*i/n
   surface(10,14,(u,v)=>{
    const f=sin(v*PI)**.68,b=a+(u-.5)*f*tau/n*1.3
    const r=.93+.12*f*(1-(2*u-1)**2)+.035*v
    return [w*sin(b)*r,y+h*v,z+d*cos(b)*r,.67+.55*f]
   },.98)
  }
 }
 function robe(rows,folds,tall=false){
  surface(126,148,(u,v)=>{
   const y=mix(rows[0][0],rows.at(-1)[0],v)
   const [,w,r,z]=profile(rows,y),a=tau*(u-.5),x=w*sin(a)
   const ca=cos(a),b=abs(a)
   let off=0,k=.98
   if(ca>0){
    for(const [h,sag,tilt,strength] of folds){
     const q=y-h-sag*(1-ca)*(tall?1.17:1.49)-tilt*sin(a)-.072*sin(3*a+h)+.16*sin(h*1.35+a*2.2)
     const f=exp(-q*q/.023)*strength
     off+=f-.46*strength*exp(-((q+.132)**2)/.042)
     k-=.24*exp(-((q+.132)**2)/.022)
    }
    if(tall)off+=.082*sin(a*17+.4*y)*min(1,(13-y)/4)
    k*=.8+.2*ca
    if(!tall&&y<6.5){off+=.41*sin(2*a)**2*exp(-((y-4.1)**2)/1.7)+.08*sin(21*a+y)*exp(-((y-4.1)**2)/1.4)}
   }
   return [x+off*sin(a),y,z+(r+off)*ca,k]
  })
 }
 // Seated Vairocana. A continuous mantle gathers at a broad lap.
 loft([[.01,5.1,3.81,.49],[.35,5,3.78,.49],[.74,4.32,3.19,.49],[1.47,4.56,3.43,.49],[2.68,5.14,3.71,.49],[3.32,4.32,3.19,.49]],84,30,.7)
 for(const [y,r] of [[.19,5.12],[.44,4.92],[1.38,4.56],[2.69,5.12]])band(y,r,r*.735,.49,.93,.126)
 lotus(1.39,5.1,3.7,.49,1.23,29)
 const seated=[[2.75,3.78,2.82,.45],[3.06,4.8,3.09,.52],[3.7,5.23,3.34,.61],[4.51,5.07,3.12,.8],[5.33,4.33,2.69,.63],[6.15,3.46,2.16,.24],[7.39,3.12,1.98,0],[9.11,3.25,2.05,0],[10.6,3.51,2.07,0],[11.61,3.41,1.81,0],[12.13,3,1.62,0],[12.52,1.77,1.18,.02],[12.74,.95,.92,.03]]
 robe(seated,[[3.25,.48,-.2,.066],[3.9,.71,.56,.057],[4.39,1.71,-.69,.081],[5.11,1.5,-.81,.107],[6.17,4.61,.91,.146],[7.17,4.23,.85,.143],[8.14,3.59,.81,.136],[9.08,2.96,.8,.121],[9.97,2.36,.59,.137],[10.77,1.86,.45,.117],[11.57,1.02,.24,.102],[11.89,.73,.28,.106]])
 for(let s of [-1,1]){
  const sleeve=[[4.76,.23,.47,1.57,3.32],[5.11,1.01,1.25,1.36,3.46],[6.21,1.09,1.54,1.04,3.5],[7.86,.91,1.47,.63,3.23],[9.54,.88,1.35,.15,3.11],[10.92,.91,1.24,.02,2.93],[11.78,.66,.91,0,2.76],[12.16,.08,.23,0,2.51]]
  surface(57,84,(u,v)=>{
   const y=mix(4.76,12.16,v),[,w,d,z,x]=profile(sleeve,y),a=tau*u
   const f=sin(a*10+v*4+sin(6*v)*.49)*.053+sin(a*5-v*3)*.042
   return [s*x+sin(a)*(w+f),y,z+cos(a)*(d+f),.88+f*1.35]
  })
  // Resting hands on the raised knees, individual knuckles and thumbs.
  line(t=>[s*(3.47-.54*t),5.98-.42*t,2.19+1.06*t],t=>.49-.126*t,.9,19,16)
  for(let j=0;j<4;j++){
   line(t=>[s*(3.32-j*.224-t*.34),5.71-.51*t*t-.072*sin(PI*j/3),3.12+.52*t+.082*sin(PI*t)+.13*sin(PI*j/3)],t=>.119*(1-.17*t)*min(1,6*(1-t)),.94,19,10)
  }
  line(t=>[s*(2.85-.44*t),5.91-.43*t,3.08+.47*t],t=>.149*min(1,5*(1-t)),.93,22,10)
 }
 loft([[11.98,1.26,1.19,0],[12.58,1.09,1,.05],[13.27,.94,.96,.07],[14,1.19,1.17,0]],70,30)
 for(let j=0;j<3;j++)line(t=>{let a=(t-.5)*2.43;return [1.024*sin(a),12.59+j*.177+.19*(1-cos(a)),.068+cos(a)*1.005]},.033,.72)
 place(mesh()).name="卢舍那 · 佛身与莲台"
 head()
 const main=mesh()
 main.translate(0,-14.2,0);main.rotateX(.123);main.translate(0,14.2,.051)
 place(main).name="卢舍那 · 佛首"
 // Standing attendants, with shaven heads or high crowns. Each is a solid statue.
 for(const crowned of [false,true]){
  loft([[0,2,1.88,0],[.4,2.2,1.99,0],[.93,1.86,1.67,0],[1.2,1.75,1.68,0]],46,15,.81)
  lotus(.28,2.21,2,0,.72,16)
  const gown=[[1.08,1.86,1.22,0],[1.5,1.93,1.39,0],[5.4,1.43,1.34,0],[8.8,1.53,1.15,0],[10.42,1.82,1.24,0],[11.51,1.86,1.11,0],[12.02,1.35,.89,0],[12.44,.64,.58,0]]
  robe(gown,Array.from({length:8},(_,i)=>[2.7+1.03*i,1.73,.76,.099]),true)
  for(let s of [-1,1]){
   line(t=>[s*(1.29+.6*sin(t*PI)-.91*t**3),11.41-t*3.48,.05+1.36*t*t],t=>.46+.24*t,.97,35,19)
   oval(s*.49,7.99,1.51,.46,.38,.32)
  }
  if(crowned){
   for(let j=0;j<3;j++)line(t=>[1.52*sin(PI*(t-.5)),9.21+.38*j+2.39*(1-sin(PI*t)),.28+1.19*sin(PI*t)],.065,.83)
   for(let i=-5;i<=5;i++)oval(i*.249,9.13+.8*(i/5)**2,1.48-.4*(i/5)**2,.091,.164,.123,1.15,12)
  }
  oval(0,12.42,0,.65,1,.65)
  const body=mesh();head(crowned,false);const face=mesh()
  for(const s of [-1,1]){
   const k=crowned?.85:.67,x=s*(crowned?11.72:7.64),z=crowned?1.15:-.98,angle=-s*(crowned?.42:.26)
   place(body,x,0,z,k,angle).name=crowned?"菩萨":"弟子"
   const m=place(face,x,4.4*k,z,k*.63,angle)
   m.name=crowned?"菩萨 · 宝冠":"弟子 · 头像"
   m.rotation.x=.066;m.position.z-=.54*k
  }
 }
 // One continuous escarpment. Its returns curl back into the west slope instead
 // of ending as flat sheets beside the attendants. Coordinates are local metres.
 const smooth=Pond.smooth
 function ledge(t,y){
  const bed=y+.38*sin(t*.27)+.065*sin(t*1.7)+.13*cos(t*.91+y*.59)
  const strata=.16*Math.tanh(5*sin(2.25*bed+sin(bed*1.45)))+.067*sin(5.17*bed)
  const joint=sin(t*1.34+.27*sin(.64*y)+.052*y+sin(t*.49))
  const split=exp(-joint*joint*76)*smooth(-.5,.9,cos(t*.62+y*.37))
  const chip=.054*sin(t*7.28+bed*1.6)*cos(bed*6.32)+.046*cos(t*4.93+bed*8.27)
  return [strata+.2*Math.tanh(3*joint)+chip-.27*split,split]
 }
 surface(600,180,(u,v)=>{
  const t=(u-.5)*100,a=abs(t),s=t<0?-1:1
  const side=smooth(10,16,a),shoulder=smooth(28,37,a),back=smooth(34,50,a)
  const top=26.2+1.04*sin(t*.42)+.51*cos(1.08*t)+.23*sin(t*3.12)-4.35*side-5.84*shoulder
  const h=v*(top+8)-1.5,cap=smooth(top-2.4,top+6,h),crust=smooth(top-6,top,h)
  const [r,split]=ledge(t,h)
  const rough=.26+.6*side+.33*crust
  const relief=r*rough+.37*sin(.97*t+h*.19)+.19*cos(2.35*t-.25*h)
  const inset=.81*smooth(1.6,0,h)+.56*smooth(1.4,0,abs(h-.67))
  let x=mix(a,16.25+.64*sin(h*.34+t*.62)+.28*sin(h*1.14),smooth(12,18,a))
  let z=-2.81+.12*r
  const cut=smooth(11,18,a)
  z+=cut*(a-13.4)+3.15*smooth(18.2,22,h)*(1-side)
  x+=side*(2.45*crust-relief-inset)
  z+=relief*(.16+.72*crust)*(1-side)
  // Round the outer buttress and turn it back into the main cliff.
  x+=smooth(27,37,a)*7.6+back*10
  z-=smooth(28,39,a)*12.8+back*41+cap*22
  const flank=smooth(22,31,a)
  z-=flank*(crust*3.9+smooth(1,18,h)*(4+s*1.1)+.77*sin(h*.65+s)+.24*cos(h*2.72+t*.34))
  x+=flank*(.28*sin(h*.96+t*.49)+.89*smooth(6,0,h)+.81*s*crust)
  const y=h-cap*11.7
  const stain=.94+.07*sin(1.96*t)+.16*r-.35*split-.29*smooth(1.7,0,h)
  const shade=stain*(.66+.21*side+.15*crust)
  return [s*x,y,z,shade]
 })
 // Weathered bedrock under the sculpture group, plus fallen limestone at
 // the buttresses. These share the cliff's coordinates, draw and material.
 surface(160,44,(u,v)=>{
  const x=(u-.5)*35,z=-3+v*9.1
  const r=ledge(x,z)[0],lip=smooth(1,.79,v+.027*r+.016*cos(x))
  return [x,-.08+lip*(.18+.089*r+.046*sin(1.64*x+z)),z,.81+.19*r]
 })
 let seed=1691
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(const side of [-1,1])for(let i=0;i<93;i++){
  const z=3+rnd()*15,w=.13+.78*rnd()**3,x=side*(z>14?16+(z-14)*.84+rnd()*2:13.44+rnd()*1.94)
  const scale=.35+rnd()*.61,h=w*(.24+.82*rnd()),phase=rnd()*tau
  surface(9,6,(u,v)=>{
   const a=u*tau,r=w*cos((v-.5)*PI)*(.97+.19*sin(5*a+phase)+.073*cos(3*a+v*6))
   return [x+r*cos(a),h*(sin((v-.5)*PI)+.18*cos(2*a+phase)*sin(v*PI)),z+scale*r*sin(a),.74+.21*v+.09*sin(a+phase)]
  })
 }
 const cliff=place(mesh())
 cliff.name='奉先寺 · 石灰岩龛壁'
 const quarry=Longmen.acquireLimestone?.()
 if(quarry){
  const rock=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.91,vertexColors:true})
  rock.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{cliffBase:{value:quarry.base},cliffData:{value:quarry.packed},coverSnow:light.U.coverSnow,wet:light.U.wet})
   sh.vertexShader='varying vec3 P;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nP=position;')
   sh.fragmentShader='varying vec3 P;uniform sampler2D cliffBase,cliffData;uniform float coverSnow,wet;\n'+noiseGLSL+sh.fragmentShader.replace('#include <color_fragment>',`
    float side=smoothstep(11.,16.,abs(P.x));
    vec2 face=vec2(mix(abs(P.x),13.5+P.z,side)*sign(P.x),P.y);
    float bed=P.y+.25*noise(face*.31)+.07*noise(face*1.72);
    float dark=clouds(face*vec2(.53,.068)+.15*noise(face*.24));
    vec2 st=vec2(face.x,bed)*vec2(.139,.189)+.035*noise(face*.61);
    Relief detail=sampleRelief(cliffBase,cliffData,st,vec2(0.),0.);
    vec3 broad=texture2D(cliffBase,face*.056+.03*noise(face*.26)).rgb;
    vec3 grain=texture2D(cliffBase,vec2(face.x,bed)*vec2(.7,1.4)).rgb;
    vec3 c=mix(detail.color,broad,.29)*(.67+grain*2.6);
    c=mix(c,vec3(dot(c,vec3(.26,.55,.19))),.74)*1.43;
    float seam=1.-smoothstep(.012,.095,abs(sin(3.05*bed+sin(bed*.86))));
    float fissure=1.-smoothstep(.012,.04,abs(noise(face*vec2(.65,.11)+.07*noise(face*1.9))-.46));
    c*=mix(vec3(1.13,1.05,.96),vec3(.38,.4,.41),smoothstep(.42,.83,dark));
    c*=1.-.33*seam-.34*fissure*smoothstep(.27,.61,dark);
    float up=abs(normalize(cross(dFdx(P),dFdy(P))).y);
    float lichen=smoothstep(.51,.88,clouds(face*.35))*(.23+.62*up);
    c=mix(c,vec3(.068,.083,.031),lichen);
    c*=1.-wet*.25;
    diffuseColor.rgb=mix(c,vec3(.78,.81,.83),coverSnow*up*up)*vColor.rgb;
    detail.slope*=.9;
   `)
   finishSurface(sh)
  }
  cliff.material=rock
 }
 // Circular nimbus in low relief. Concentric lotus leaves and flame tips.
 oval(0,14.36,-2.48,6.08,6.08,.69,.65,88)
 for(let r of [2.62,2.82,4.35,4.63,5.81])line(t=>[r*sin(tau*t),14.36+r*cos(tau*t),-1.73],r===4.35?.119:.073,.94,142)
 for(let k=0;k<2;k++)for(let j=0;j<32;j++){
  surface(8,12,(u,v)=>{
   const b=sin(PI*v)**.65,a=tau*(j+(u-.5)*b+(k?.41*v*v:0))/32,r=(k?4.65:2.85)+1.43*v
   return [r*sin(a),14.36+r*cos(a),-1.86+b*(.25-.18*abs(u-.5)),.63+.39*b]
  })
 }
 place(mesh()).name="莲瓣背光"
 build(group,light.city,{construct({box,set,beam}){
  set('大像龛前庭',1284,12480,174.1,174)
  for(let i=-6;i<=6;i++)for(let j=0;j<16;j++)box(1271+2*j,173.83,12480+i*1.86,1.991,.22,1.852,0,.84+.096*sin(i*31+j))
  for(let s of [-1,1])for(let i=0;i<6;i++){
   const x=1271+i*5,z=12480+s*12
   box(x,173.9,z,.38,1.07,.38,0)
   if(i<5)beam([x,174.65,z],[x+5,174.65,z],.095,.095,3)
  }
 }})
 return {dispose(){quarry?.dispose()},update(camera,S){
  const d=root.position.distanceTo(camera.position)*camera.fov/57
  for(const obj of root.children){
   const g=obj.geometry,{full,far}=g.userData
   const near=obj===cliff?d<[28,69,141][S.quality]:d<([40,82,154][S.quality])*(obj.name.startsWith("卢舍那")?1:.61)
   g.setDrawRange(near?0:full,near?full:far)
   obj.castShadow=d<102
  }
 }}
}
