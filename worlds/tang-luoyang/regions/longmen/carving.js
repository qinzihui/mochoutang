// Parametric stone carving. Local x = viewer's right, y = height, z = towards the river.
// All profiles are in metres. No image coordinates or view-dependent billboards.
Longmen.carving=function(){
 const V=T.Vector3,{PI,sin,cos,exp,sqrt,abs,pow,max,min}=Math,tau=PI*2
 const buf=[],tri=[],colors=[],coarse=[]
 const G=(x,y)=>exp(-x*x-y*y)
 function surface(n,m,fn,tone=1){
  const base=buf.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,k=1]=fn(i/n,j/m),p=buf.length/3
   buf.push(x,y,z);colors.push(tone*k,tone*k,tone*k)
   if(i&&j)tri.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
  }
  // Sample both ends of each independent surface so seams stay closed in the distance.
  const dx=n>48?4:n>9?2:1,dy=m>40?4:m>9?2:1
  for(let j=0;j<m;j+=dy)for(let i=0;i<n;i+=dx){
   const a=base+j*(n+1)+i,b=a+min(dx,n-i),c=a+min(dy,m-j)*(n+1)
   coarse.push(a,b,c+b-a,a,c+b-a,c)
  }
 }
 function mesh(){
  const g=new T.BufferGeometry()
  for(const [name,a] of [['position',buf],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  g.setIndex(tri);g.computeVertexNormals()
  g.userData.full=tri.length
  g.userData.far=coarse.length
  g.setIndex(tri.concat(coarse));g.setDrawRange(0,tri.length)
  buf.length=tri.length=colors.length=coarse.length=0
  return g
 }
 function profile(rows,y){
  let i=1
  while(i<rows.length-1&&rows[i][0]<y)i++
  const b=rows[i-1],c=rows[i],a=rows[i-2]||b,d=rows[i+1]||c
  const span=c[0]-b[0],q=clamp((y-b[0])/span,0,1),t=q*q*(3-2*q)
  return b.map((v,k)=>mix(v,c[k],t)+span*q*(1-q)*((1-q)*(c[k]-a[k])/(c[0]-a[0])-q*(d[k]-v)/(d[0]-b[0])))
 }
 function loft(rows,n=64,m=45,tone=1,offset=0){
  surface(n,m,(u,v)=>{
   const y=mix(rows[0][0],rows.at(-1)[0],v),[,w,r,z=0,x=0]=profile(rows,y)
   return [offset+x+w*sin(tau*u),y,z+r*cos(tau*u)]
  },tone)
 }
 function oval(x,y,z,w,h,d,tone=1,n=32){
  surface(n,n/2,(u,v)=>{
   const b=PI*(v-.5)
   return [x+w*sin(tau*u)*cos(b),y+h*sin(b),z+d*cos(tau*u)*cos(b)]
  },tone)
 }
 // Sweep tapered ridges along the carved silhouette.
 function line(fn,r,tone=1,n=36,m=8){
  const a=Array.from({length:n+1},(_,i)=>new V(...fn(i/n)))
  let ref=new V(0,0,1)
  const frames=a.map((p,i)=>{
   const dir=a[min(i+1,n)].clone().sub(a[max(i-1,0)]).normalize()
   if(abs(dir.dot(ref))>.999)ref=new V(0,1,0)
   const side=dir.clone().cross(ref).normalize();ref=side.clone().cross(dir).normalize()
   return [side,ref]
  })
  surface(m,n,(u,v)=>{
   const i=Math.round(v*n),[s,t]=frames[i],w=typeof r==='function'?r(v):r
   return a[i].clone().addScaledVector(s,w*cos(tau*u)).addScaledVector(t,w*sin(tau*u)).toArray()
  },tone)
 }
 function head(crowned=false,detail=true){
  const rows=[[13.02,.04,.15,.61],[13.13,.49,.68,.48],[13.38,.96,1.11,.23],[13.83,1.25,1.32,.076],
   [14.35,1.40,1.44,.026],[14.88,1.43,1.49,0],[15.56,1.42,1.48,-.027],[16.05,1.33,1.39,-.08],[16.53,.93,1.04,-.14],[16.8,.02,.02,-.14]]
  function model(x,y,z){
   const u=abs(x),q=(u-.56)/.398,eye=14.746+.026*q+.038*(1-q*q)
   const socket=G(q*.83,(y-14.86)/.277)
   const cheek=G((u-.72)/.394,(y-14.33)/.38)
   const brow=G(q*.71,(y-(15.05+.19*(1-q*q)))/.134)
   const lid=G(q,(y-eye-.087)/.139)
   const slit=G(q**3,(y-eye)/.032)
   const nose=G(x/.18,(y-14.61)/.516)
   const tip=G(x/.235,(y-14.32)/.155)
   const wing=G((u-.21)/.129,(y-14.293)/.104)
   const hole=G((u-.151)/.058,(y-14.232)/.037)
   const width=u/.373,smile=13.923+.017*width*width
   const lips=G(width*width,(y-smile)/.17)
   const upper=G(width*width,(y-smile-.066-.039*sin(width*PI*1.49))/.05)
   const lower=G(x/.281,(y-smile+.079)/.091)
   const crease=G(width**3,(y-smile)/.025)
   const chin=G(x/.52,(y-13.48)/.202)
   const philtrum=G(x/.068,(y-14.113)/.064)
   const lift=.137*cheek-.103*socket+.105*brow+.116*lid-.046*slit+.044*G(q,(y-eye+.102)/.061)+.257*nose+.17*tip+.181*wing-.077*hole+
    .124*lips+.1*upper+.114*lower-.056*crease+.152*chin-.022*philtrum+.096*G(x/.74,(y-13.985)/.385)
   return [z+lift,1-.31*socket-.52*slit-.62*hole-.5*crease-.18*brow-.11*philtrum]
  }
  function point(x,y){
   const [,w,d,o]=profile(rows,y)
   return [x,y,model(x,y,o+d*sqrt(max(0,1-x*x/w/w)))[0]]
  }
  surface(detail?218:102,detail?144:82,(u,v)=>{
   const h=(2*u-1),a=PI*(.54*h+.46*h**3),y=13.02+3.78*v
   const [,w,d,o]=profile(rows,y),x=w*sin(a),z=o+d*cos(a)
   if(cos(a)<.2)return [x,y,z,.85]
   return [x,y,...model(x,y,z)]
  })
  for(const s of [-1,1]){
   for(const brow of [false,true])line(t=>{
    const q=t*2-1,x=.56+q*(brow?.475:.397)
    const pt=point(s*x,brow?15.047+.195*(1-q*q)+q*.045:14.746+.026*q+.038*(1-q*q))
    pt[2]+=brow?-.009:.008;return pt
   },t=>.004+(brow?.032:.017)*sin(t*PI)**.61,brow?.64:.25,35)
   oval(1.42*s,14.408,.016,.252,.937,.212,.9)
   oval(1.465*s,14.617,.184,.154,.465,.049,.48)
   line(t=>[s*(1.44+.217*cos(t*tau)),14.55+.72*sin(t*tau),.203+.033*sin(t*tau)],.064,.98,44)
   line(t=>[s*(1.44+.096*sin(t*PI)),14.26+.61*t,.236],.045,.86)
   oval(1.37*s,13.78,.146,.157,.337,.162,.96)
  }
  oval(0,15.38,1.466,.056,.054,.058,1.21)
  // Swept locks at the hairline and the ushnisha.
  const cap=(a,t,k=0)=>{
   const b=t*PI*.5,f=cos(b)*(1+.079*sin(t*PI*1.95)),q=a+t*.32
   const r=1.515*f+k
   return [r*sin(q),15.11+.814*cos(q)*(1-t)+1.72*sin(b),r*cos(q)-.064]
  }
  surface(112,32,(u,v)=>cap(tau*u,v),.63)
  for(let j=0;j<48;j++){
   const a=j*tau/48
   line(t=>cap(a+.031*sin(t*10),t,.028),t=>.013+.08*cos(t*1.55),.79,21,6)
   if(cos(a)>.03)line(t=>cap(a+.077*sin(t*PI*2),.077+.071*cos(t*PI*2),.069),t=>.022+.095*sin(t*PI),.9,13,7)
  }
  oval(0,16.553,-.28,.805,.586,.85,.8,48)
  if(crowned){
   loft([[16,.01,.01],[16.1,1.57,1.6],[16.43,1.39,1.4],[17.25,1.11,1.14],[17.76,.72,.79],[18,.01,.01]],46,24,.94)
   for(let i=-4;i<=4;i++){
    const a=i*.36
    oval(1.29*sin(a),16.91,1.33*cos(a),.25,.61+.24*cos(4*a),.24,1.04,16)
   }
  }
 }
 return {mesh,loft,oval,surface,line,profile,head}
}
