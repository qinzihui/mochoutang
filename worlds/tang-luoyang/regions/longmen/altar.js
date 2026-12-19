// Curved brush strokes on a lacquer ground. Paths are drawn right to left on the lintel.
Longmen.tablet=()=>{
 const board=document.createElement('canvas');board.width=2048;board.height=656
 const p=board.getContext('2d');p.scale(2,2)
 const wash=p.createLinearGradient(0,0,0,328)
 wash.addColorStop(0,'#08191a');wash.addColorStop(.58,'#123333');wash.addColorStop(1,'#0b1c1c')
 p.fillStyle=wash;p.fillRect(0,0,1024,328)
 for(const [inset,width,color] of [[5,12,'#512416'],[14,5,'#d4a14b'],[24,2,'#926529'],[31,1,'#e4bd79']]){
  p.lineWidth=width;p.strokeStyle=color;p.strokeRect(inset,inset,1024-2*inset,328-2*inset)
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
  p.save();p.translate(sx<0?1024:0,sy<0?328:0);p.scale(sx,sy)
  p.strokeStyle='#c3914b';p.lineWidth=3.5
  p.stroke(new Path2D('M31 102V57H55V31H117L97 43H71V65H43V90Z M53 105 Q72 77 100 71 Q78 89 53 105 M53 107Q75 111 76 91 M53 107Q50 86 69 85'))
  p.restore()
 }
 // Cubic strokes for 寺 先 奉. Width and taper vary over the stroke.
 const letters=[
 [[22,24,42,24,63,19,75,18,5],[49,7,53,15,49,23,48,35,7],[8,41,33,40,68,33,91,35,6],
 [13,58,28,58,67,51,87,52,5],[61,41,68,49,66,74,65,85,7],[65,85,64,96,58,89,47,83,6],[28,63,31,65,36,69,37,75,6]],
 [[31,11,32,19,25,32,15,39,7],[30,29,43,28,61,23,77,22,5],[47,6,53,14,49,27,48,45,7],
 [9,50,33,49,68,42,91,43,6],[39,51,38,71,25,85,7,92,8],[57,49,59,58,53,78,58,84,7],[58,84,62,89,84,88,91,83,8],[91,83,89,79,89,72,89,65,4]],
 [[20,21,32,21,65,15,80,15,5],[23,33,37,33,56,28,74,28,4],[9,45,35,44,64,38,91,39,5],
 [49,5,51,21,39,54,6,69,7],[59,39,68,50,82,57,97,59,7],
 [32,59,42,58,57,55,69,55,5],[22,74,40,73,60,68,80,69,5],[48,47,52,54,50,85,49,96,7]]]
 letters.forEach((strokes,j)=>{
  p.save();p.translate(104+j*281,43);p.scale(2.46,2.4);p.transform(1,0,-.05,1,3,0)
  const metal=p.createLinearGradient(0,0,13,95)
  ;['#b47b36','#fada82','#ffeaac','#d59b4b','#ffdc8b'].forEach((c,i)=>metal.addColorStop(i/4,c))
  for(const shade of [true,false]){
   p.save();if(shade)p.translate(.8,1.4)
   p.fillStyle=shade?'#040b0a':metal
   for(const [x,y,a,b,c,d,e,f,r] of strokes){
    p.beginPath()
    const at=(t,u,v,w,z)=>u*(1-t)**3+3*v*t*(1-t)**2+3*w*t*t*(1-t)+z*t**3
    for(const side of [-1,1])for(let i=0;i<=32;i++){
     const t=side===1?1-i/32:i/32,X=at(t,x,a,c,e),Y=at(t,y,b,d,f)
     const q=Math.atan2(at(t+.001,y,b,d,f)-Y,at(t+.001,x,a,c,e)-X)
     const w=side*r*(.42+.18*Math.cos(6*t))*Math.min(1,.58+4*t,.15+(1-t)*10)
     p.lineTo(X-w*Math.sin(q)+w*.38,Y+w*Math.cos(q))
    }
    p.fill()
   }
   p.restore()
  }
  p.restore()
 })
 const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}

// The sanctuary shares the large cliff carving's facial sculpture. The robe, head and
// embossed mandorla are separate solids so the silhouette survives oblique views.
Longmen.altar=(place,light)=>{
 const {PI,sin,cos}=Math
 const body=Longmen.votive(true),tool=Longmen.carving()
 tool.head(false,false)
 const face=tool.mesh()
 face.translate(0,-13.02,0);face.scale(.178,.173,.178)
 const gold=new T.MeshStandardMaterial({color:0xffcc69,metalness:.87,roughness:.36,vertexColors:true,side:T.DoubleSide})
 gold.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{daylightK:light.U.daylightK,lamps:light.U.lamps})
  sh.fragmentShader='uniform float daylightK,lamps;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=normalize(normal*mat3(viewMatrix));
   vec3 R=reflect(-normalize(vViewPosition)*mat3(viewMatrix),N);
   float altarLight=.072+.45*daylightK+.18*lamps;
   float window=pow(max(0.,dot(R,normalize(vec3(.52,.47,.75)))),10.);
   float edge=pow(max(0.,dot(R,normalize(vec3(-.84,.2,.4)))),14.);
   float glow=.14+.46*max(0.,dot(N,normalize(vec3(-.38,.62,.65))))+.16*max(0.,R.y);
   vec3 leaf=vec3(1.,.454,.095)*glow+vec3(1.,.78,.32)*(.95*window+.79*edge);
   leaf+=vec3(.58,.18,.021)*pow(max(0.,dot(R,normalize(vec3(.18,-.7,.69)))),8.);
   outgoingLight=outgoingLight*.31+altarLight*leaf*vColor.rgb;
   #include <opaque_fragment>`)
 }
 const jade=new T.MeshStandardMaterial({color:0x19514a,roughness:.66,emissive:0x08261e})
 const rim=new T.MeshStandardMaterial({color:0xd69a48,metalness:.45,roughness:.38,emissive:0x74400e})
 const plate=new T.CylinderGeometry(.81,.81,.046,72).rotateX(PI/2)
 for(let j=0;j<32;j++){
  const a=j*PI/16
  tool.surface(8,14,(u,t)=>{
   const w=(u-.5)*.153*sin(PI*t)**.78,r=.59+.241*t
   return [r*sin(a)+w*cos(a),r*cos(a)-w*sin(a),.018+.077*sin(PI*t)*sin(PI*u),.9]
  })
 }
 const lotus=tool.mesh()
 // Fine folds are displaced on continuous cloth, with a shawl covering each elbow.
 const rows=[[.60,.71,.43],[.83,.535,.425],[1.12,.534,.39],[1.41,.615,.385],
  [1.54,.575,.36],[1.62,.416,.298],[1.68,.258,.242],[1.74,.195,.21]]
 tool.surface(90,92,(u,v)=>{
  const a=(u-.5)*2*PI,y=.60+1.14*v,[,r,d]=tool.profile(rows,y)
  const x=r*sin(a),t=y-.35*x*x-.24*x+.035*sin(7*x+y*4.)
  const k=(.5+.5*cos(40*t))**3*sin(PI*v)
  return [x,y,(d+k*.026)*cos(a),.88+.12*k]
 })
 for(const s of [-1,1]){
  tool.surface(60,66,(u,v)=>{
   const a=2*PI*u,b=(v-.5)*PI
   const y=1.08+.445*sin(b)
   const f=sin(32*y+3*sin(a)+2.1*cos(a))
   const w=cos(b)*(.218+.012*f)
   return [s*(.528+w*sin(a)),y,.18-.15*sin(b)+w*cos(a),.86+.08*f]
  })
 }
 const drape=tool.mesh()
 const rings=[.52,.57,.76,.81].map(r=>new T.TorusGeometry(r,.013,6,80))
 for(let j=-1;j<=1;j++){
  const x=1070+3.57*j,k=j?1.36:1.77,y=170.42,z=13440.97,h=y+2*k
  const turn=-j*.128
  place(body,gold,x,y,z,k).rotation.y=turn
  place(drape,gold,x,y,z,k).rotation.y=turn
  place(face,gold,x,y+1.69*k,z,k).rotation.set(.07,turn,0)
  place(plate,jade,x,h,z-.38*k,k)
  place(lotus,gold,x,h,z-.36*k,k)
  for(const r of rings)place(r,rim,x,h,z-.345*k,k)
 }
}
