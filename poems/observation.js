// The original Luoqiao instruments render the same terrain, city, camera and river as the spring poems.
function observation({root,canvas,scene,camera,renderer,city,lake,guide,actions}){
const moonTable=[[1.26201, 0.11459, 99.83008, 0.55329], [1.27324, 0.13076, 99.82846, 0.55346], [1.28441, 0.14704, 99.82681, 0.55363], [1.29553, 0.16341, 99.82512, 0.5538], [1.3066, 0.17986, 99.8234, 0.55397], [1.31763, 0.1964, 99.82164, 0.55414], [1.32862, 0.21301, 99.81985, 0.55431], [1.33959, 0.22968, 99.81802, 0.55449], [1.35053, 0.24641, 99.81615, 0.55466], [1.36146, 0.2632, 99.81425, 0.55483], [1.37237, 0.28004, 99.81232, 0.555], [1.38328, 0.29693, 99.81036, 0.55517], [1.39419, 0.31386, 99.80835, 0.55534], [1.4051, 0.33083, 99.8063, 0.55551], [1.41603, 0.34785, 99.80423, 0.55568], [1.42698, 0.3649, 99.80212, 0.55585], [1.43795, 0.38199, 99.79997, 0.55601], [1.44896, 0.39911, 99.79779, 0.55618], [1.46001, 0.41626, 99.79557, 0.55635], [1.47111, 0.43344, 99.79331, 0.55651], [1.48226, 0.45065, 99.79102, 0.55668], [1.49348, 0.46788, 99.7887, 0.55684], [1.50477, 0.48513, 99.78634, 0.557], [1.51615, 0.5024, 99.78394, 0.55716], [1.52761, 0.51969, 99.78152, 0.55732], [1.53918, 0.53699, 99.77905, 0.55748], [1.55086, 0.5543, 99.77654, 0.55764], [1.56266, 0.57163, 99.77401, 0.55779], [1.57459, 0.58896, 99.77143, 0.55795], [1.58666, 0.60629, 99.76883, 0.5581], [1.5989, 0.62363, 99.76618, 0.55825], [1.6113, 0.64096, 99.7635, 0.5584], [1.6239, 0.65829, 99.76079, 0.55854], [1.63669, 0.67562, 99.75803, 0.55869], [1.64969, 0.69293, 99.75525, 0.55883], [1.66293, 0.71023, 99.75243, 0.55897], [1.67642, 0.72752, 99.74957, 0.55911], [1.69019, 0.74478, 99.74668, 0.55925], [1.70424, 0.76202, 99.74375, 0.55939], [1.71861, 0.77922, 99.74079, 0.55952], [1.73332, 0.7964, 99.73779, 0.55965], [1.7484, 0.81354, 99.73476, 0.55978], [1.76387, 0.83063, 99.73168, 0.5599], [1.77976, 0.84767, 99.72858, 0.56002], [1.79611, 0.86466, 99.72544, 0.56015], [1.81295, 0.88159, 99.72226, 0.56026], [1.83033, 0.89845, 99.71905, 0.56038], [1.84827, 0.91523, 99.71581, 0.56049], [1.86684, 0.93193, 99.71252, 0.5606], [1.88607, 0.94854, 99.7092, 0.56071], [1.90603, 0.96504, 99.70585, 0.56081], [1.92677, 0.98143, 99.70246, 0.56091], [1.94835, 0.99769, 99.69904, 0.56101], [1.97085, 1.01381, 99.69557, 0.56111], [1.99433, 1.02977, 99.69208, 0.5612], [2.01889, 1.04557, 99.68855, 0.56129], [2.04461, 1.06117, 99.68497, 0.56138], [2.07159, 1.07657, 99.68137, 0.56146], [2.09993, 1.09174, 99.67773, 0.56154], [2.12975, 1.10665, 99.67406, 0.56162], [2.16116, 1.12127, 99.67036, 0.56169], [2.19429, 1.13559, 99.66661, 0.56176], [2.22928, 1.14955, 99.66283, 0.56183], [2.26627, 1.16313, 99.65901, 0.56189], [2.30539, 1.17629, 99.65516, 0.56195], [2.3468, 1.18897, 99.65128, 0.56201], [2.39063, 1.20113, 99.64735, 0.56206], [2.43702, 1.21271, 99.64339, 0.56212], [2.48607, 1.22366, 99.6394, 0.56216], [2.53788, 1.2339, 99.63537, 0.56221], [2.59248, 1.24338, 99.63131, 0.56225], [2.6499, 1.25202, 99.6272, 0.56228], [2.71007, 1.25975, 99.62307, 0.56232], [2.77285, 1.2665, 99.6189, 0.56235], [2.83804, 1.27221, 99.61469, 0.56237], [2.90533, 1.27681, 99.61045, 0.56239], [2.97435, 1.28025, 99.60617, 0.56241], [3.04462, 1.28249, 99.60186, 0.56243], [3.11563, 1.28349, 99.59751, 0.56244], [3.18682, 1.28325, 99.59312, 0.56245], [3.25762, 1.28177, 99.58871, 0.56245], [3.32748, 1.27907, 99.58425, 0.56245], [3.39589, 1.27518, 99.57976, 0.56245], [3.46243, 1.27014, 99.57523, 0.56245], [3.52674, 1.26402, 99.57067, 0.56244], [3.58855, 1.25688, 99.56608, 0.56242], [3.64769, 1.24879, 99.56144, 0.56241], [3.70405, 1.23981, 99.55678, 0.56239], [3.75759, 1.23003, 99.55207, 0.56236], [3.80834, 1.21949, 99.54733, 0.56234], [3.85637, 1.20829, 99.54256, 0.56231], [3.90177, 1.19646, 99.53774, 0.56227], [3.94466, 1.18408, 99.5329, 0.56224], [3.98518, 1.1712, 99.52802, 0.5622], [4.02348, 1.15786, 99.5231, 0.56215], [4.05968, 1.14411, 99.51815, 0.5621], [4.09394, 1.12998, 99.51316, 0.56205], [4.1264, 1.11553, 99.50813, 0.562], [4.15718, 1.10076, 99.50307, 0.56194], [4.18641, 1.08573, 99.49798, 0.56188], [4.21421, 1.07045, 99.49285, 0.56182], [4.24068, 1.05494, 99.48769, 0.56175], [4.26593, 1.03923, 99.48248, 0.56168], [4.29006, 1.02334, 99.47725, 0.56161], [4.31315, 1.00728, 99.47198, 0.56153], [4.33527, 0.99107, 99.46667, 0.56145], [4.3565, 0.97473, 99.46133, 0.56137], [4.37692, 0.95826, 99.45595, 0.56129], [4.39657, 0.94168, 99.45053, 0.5612], [4.41552, 0.925, 99.44508, 0.56111], [4.43383, 0.90823, 99.4396, 0.56101], [4.45152, 0.89138, 99.43407, 0.56092], [4.46867, 0.87445, 99.42852, 0.56082], [4.48529, 0.85745, 99.42293, 0.56072], [4.50143, 0.84039, 99.4173, 0.56061], [4.51713, 0.82328, 99.41164, 0.56051], [4.53242, 0.80612, 99.40594, 0.5604], [4.54732, 0.78892, 99.40021, 0.56028], [4.56187, 0.77168, 99.39443, 0.56017], [4.57608, 0.75441, 99.38863, 0.56005], [4.58999, 0.73711, 99.38279, 0.55994], [4.60362, 0.71978, 99.37691, 0.55981], [4.61697, 0.70243, 99.371, 0.55969], [4.63009, 0.68507, 99.36506, 0.55957], [4.64297, 0.66769, 99.35907, 0.55944], [4.65565, 0.6503, 99.35306, 0.55931], [4.66813, 0.6329, 99.347, 0.55918], [4.68042, 0.6155, 99.34091, 0.55905], [4.69255, 0.59809, 99.33479, 0.55891], [4.70453, 0.58069, 99.32863, 0.55878], [4.71637, 0.56329, 99.32243, 0.55864], [4.72808, 0.5459, 99.31621, 0.5585], [4.73966, 0.52851, 99.30994, 0.55836], [4.75114, 0.51114, 99.30363, 0.55822], [4.76252, 0.49378, 99.2973, 0.55807], [4.77382, 0.47644, 99.29093, 0.55793], [4.78503, 0.45911, 99.28452, 0.55778], [4.79617, 0.44181, 99.27808, 0.55763], [4.80725, 0.42452, 99.2716, 0.55748], [4.81828, 0.40727, 99.26508, 0.55734], [4.82926, 0.39003, 99.25854, 0.55719], [4.8402, 0.37283, 99.25195, 0.55703], [4.85111, 0.35567, 99.24533, 0.55688], [4.86199, 0.33853, 99.23868, 0.55673], [4.87285, 0.32143, 99.23199, 0.55658]]
;

function measure(p,t,curved,city,profile=false){
 let dx=t.x-p.x,dz=t.z-p.z,d=Math.max(.001,Math.hypot(dx,dz)),dy=t.y-p.y-drop(d,curved)
 let angle=Math.atan2(dy,d)/D,bearing=(Math.atan2(dx,-dz)/D+360)%360
 let samples=[],block=null,worst=0,at=0,n=Math.max(80,Math.ceil(d/12))
 for(let i=0;i<=n;i++){
  let f=i/n,r=f*d,y=Route.ground(p.x+dx*f,p.z+dz*f)-drop(r,curved),line=p.y+dy*f
  if(profile)samples.push({r,y,line})
  if(i&&i<n&&r<d-.3&&y-line>worst+.02){worst=y-line;at=r;block='地形'}
 }
 let obs=[]
 if(city.visible){
  // Restrict straight ray segments to the city, applying the same curvature as the vertex shader.
  let a=0,b=d
  for(let [q,v,bound] of [[p.x,dx/d,6500],[p.z,dz/d,4800]]){
   if(Math.abs(v)<1e-10){if(Math.abs(q)>bound)b=-1;continue}
   let l=(-bound-q)/v,h=(bound-q)/v;a=Math.max(a,Math.min(l,h));b=Math.min(b,Math.max(l,h))
  }
  const point=r=>new T.Vector3(p.x+dx*r/d,p.y+dy*r/d+drop(r,curved),p.z+dz*r/d)
  for(let r=a;r<b;r+=650){
   let l=point(r),v=point(Math.min(r+650,b)).sub(l),len=v.length()
   let hits=new T.Raycaster(l,v.normalize(),.02,len).intersectObjects(city.children.filter(m=>m.visible),false)
   for(let h of hits){
    let dist=r+Math.hypot(h.point.x-l.x,h.point.z-l.z)
    if(dist>=d-.16||dist<.06)continue
    if(h.object.userData.groups?.[h.faceIndex]===t.item&&t.item)continue
    let kind=h.object.userData.kind||'建筑'
    obs.push({r:dist,kind})
    if(!block||dist<at){block=kind;at=dist}
    break
   }
   if(obs.length&&!profile)break
  }
 }
 let bottom=(t.base??t.y)-p.y-drop(d,curved)
 return {d,angle,bearing,straight:Math.hypot(d,t.y-p.y),size:Math.abs(angle-Math.atan2(bottom,d)/D),block,at,worst,samples,obs}
}

;


;
// CPU path for clients without WebGL. Projects the same triangles using a
// perspective reciprocal-depth buffer and clips them at the camera near plane.


const sat=t=>Math.min(1,Math.max(0,t))
function hash(x,z){
 let i=Math.imul(x|0,134775813)^Math.imul(z|0,1597334677)
 i=Math.imul(i^(i>>>16),2246822519)
 return ((i^(i>>>13))>>>0)/4294967296
}
function noise(x,z){
 let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
function cloud(x,z){return noise(x,z)*.55+noise(x*2.14,z*2.14)*.27+noise(x*4.2,z*4.2)*.13+noise(x*8.1,z*8.1)*.05}
const rgb=(r,g,b)=>0xff000000|Math.min(255,Math.max(0,b))<<16|Math.min(255,Math.max(0,g))<<8|Math.min(255,Math.max(0,r))
function software(canvas,scene,camera,city){
 const ctx=canvas.getContext('2d',{alpha:false}),u={},material=new T.MeshBasicMaterial({side:T.DoubleSide})
 let last=null,w,h,F,iceMap,lampSet=[],buffer,pix,Z,tag,pts=new Float32Array(0),right=new T.Vector3(),up=new T.Vector3(),dir=new T.Vector3(),cx,cy,cz,L
 const renderer={setPixelRatio(){},setSize(){}}
 function triangle(x1,y1,z1,x2,y2,z2,x3,y3,z3,color,k){
  let x0=Math.max(0,Math.ceil(Math.min(x1,x2,x3))),xEnd=Math.min(w-1,Math.floor(Math.max(x1,x2,x3)))
  if(x0>xEnd)return
  let y0=Math.max(0,Math.ceil(Math.min(y1,y2,y3))),yEnd=Math.min(h-1,Math.floor(Math.max(y1,y2,y3)))
  if(y0>yEnd)return
  let a=x2-x1,b=y2-y1,c=x3-x1,d=y3-y1,det=a*d-b*c
  if(Math.abs(det)<1e-7)return
  let inv=1/det,dx=d*inv,dy=-c*inv,ex=-b*inv,ey=a*inv
  for(let y=y0;y<=yEnd;y++){
   let j=y*w+x0,m=(x0-x1)*dx+(y-y1)*dy,n=(x0-x1)*ex+(y-y1)*ey
   for(let x=x0;x<=xEnd;x++,j++,m+=dx,n+=ex){
    if(m<-.00001||n<-.00001||m+n>1.00001)continue
    let iz=z1+(z2-z1)*m+(z3-z1)*n
    if(iz>Z[j]){Z[j]=iz;pix[j]=color;tag[j]=k}
   }
  }
 }
 function clipped(a,b,c,color,k){
  let list=[]
  for(let [i,j] of [[a,b],[b,c],[c,a]]){
   let z=pts[i+2],Z=pts[j+2]
   if(z>=.07)list.push([pts[i],pts[i+1],1/z])
   if((z<.07)!==(Z<.07)){
    let t=(.07-z)/(Z-z)
    list.push([w/2+mix(pts[i+3],pts[j+3],t)*F/.07,h/2-mix(pts[i+4],pts[j+4],t)*F/.07,1/.07])
   }
  }
  for(let i=2;i<list.length;i++)triangle(...list[0],...list[i-1],...list[i],color,k)
 }
 function mesh(o,type){
  let g=o.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  let C=g.boundingSphere.center,R=g.boundingSphere.radius
  let X=C.x-cx,Y=C.y-cy,Zc=C.z-cz
  Y-=(X*X+Zc*Zc)*u.bend
  let dist=X*dir.x+Y*dir.y+Zc*dir.z
  if(dist<-R||Math.abs(X*right.x+Zc*right.z)>dist*w/(2*F)+R*(1+w/F)||Math.abs(X*up.x+Y*up.y+Zc*up.z)>dist*h/(2*F)+R*(1+h/F))return
  let p=g.attributes.position.array,n=g.attributes.normal?.array,tones=g.attributes.tone?.array,idx=g.index?.array
  if(pts.length<p.length*2)pts=new Float32Array(p.length*2)
  for(let i=0,j=0;i<p.length;i+=3,j+=6){
   let x=p[i]-cx,z=p[i+2]-cz,y=p[i+1]-cy-u.bend*(x*x+z*z)
   let a=x*right.x+z*right.z,b=x*up.x+y*up.y+z*up.z,c=x*dir.x+y*dir.y+z*dir.z
   let xx=w*.5+F*a/c,yy=h*.5-F*b/c
   pts[j]=xx;pts[j+1]=yy;pts[j+2]=c;pts[j+3]=a;pts[j+4]=b
   pts[j+5]=c<.07?16:(xx<0?1:xx>=w?2:0)|(yy<0?4:yy>=h?8:0)
  }
  let count=idx?idx.length:p.length/3
  for(let i=0;i<count;i+=3){
   let a=(idx?idx[i]:i)*6,b=(idx?idx[i+1]:i+1)*6,c=(idx?idx[i+2]:i+2)*6
   if(pts[a+5]&pts[b+5]&pts[c+5])continue
   let x=pts[a],y=pts[a+1],x2=pts[b],y2=pts[b+1],x3=pts[c],y3=pts[c+1],az=pts[a+2],bz=pts[b+2],dz=pts[c+2]
   let clip=az<.07||bz<.07||dz<.07
   if(!clip&&(Math.ceil(Math.min(x,x2,x3))>Math.max(x,x2,x3)||Math.ceil(Math.min(y,y2,y3))>Math.max(y,y2,y3)))continue
   let color=0,k=type
   if(type!==2){
    let j=a/2,s=type===0?(n[j+1]<0?-1:1):((x2-x)*(y3-y)-(y2-y)*(x3-x)>0?-1:1)
    let lit=Math.max(0,s*(n[j]*L.x+n[j+1]*L.y+n[j+2]*L.z)),ny=Math.max(0,s*n[j+1])
    let d=Math.max(.1,(az+bz+dz)/3),alpha=u.lightLevel
    let r,g,b0
    if(type===0){
     let snow=sat(((p[j+1]+p[b/2+1]+p[c/2+1])/3-u.lineH+80)/190)*sat(u.snow/12)*sat(ny*1.6)
     let value=(.84+.16*noise(p[j]/410,p[j+2]/410))*(.22+alpha*.78)*(19+lit*40)
     if(cy>1800)value*=1+sat((cy-1800)/6500)*(.65+Math.min(1,p[j+1]/1650))
     if(Math.abs(p[j])<250&&p[j+2]>160&&p[j+2]<3600&&Math.abs(p[j]*.99367-p[j+2]*.11233)<54)value*=1.31
     if(snow>0){
      let rock=cloud(p[j]*.035,p[j+2]*.012)
      snow*=sat((ny+.38*rock-.27)*2.1)
      value=mix(value,(192+lit*70)*(.49+.51*alpha)*(1+u.art*.37)*(.84+u.snow*.002)*(.85+.27*rock),snow)
     }
     r=value*(.73+.15*snow);g=value*(.87+.07*snow);b0=value*1.05;if(d<1500&&snow>.01)k=4
    }else{
     let m=tones[i*2],tone=tones[i*2+1],kd=[1.02,1.02,.7,.63,1,.23][m]
     let value=tone*kd*((15+ny*17)*(.5+.5*alpha)+lit*alpha*(74+25*u.art))
     r=value*.72;g=value*.88;b0=value*1.1
     if(m===4){r=312*tone*u.lamps;g=r*.59;b0=r*.25}
     else if(m<4&&d<375&&p[j+1]>129){
      let glow=0
      for(let v of lampSet){
       let dx=v.x-p[j],dy=v.y-p[j+1],dz=v.z-p[j+2],rr=dx*dx+dy*dy+dz*dz
       if(rr<100)glow+=v.w*(1-rr*.01)/(1+.42*rr)
      }
      r+=glow*76*u.lamps;g+=glow*35*u.lamps;b0+=glow*12*u.lamps
     }
     if(m===0&&ny>.68&&p[j+1]>133.64){r+=6*alpha;g+=7*alpha;b0+=9*alpha}
     if(m===0&&d<80)k=3
    }
    let T=Math.exp(-u.air*d*(1-u.art*.28)*Math.exp(-Math.max(0,cy+p[j+1]-300)*.000105)-u.mist*Math.min(d/800,2))
    let fog=(.52+.48*alpha)*(1-.6*Math.exp(-d*.000056))
    let v=(.76+.29*u.adapt)
    let mist=d<4400?(1-Math.exp(-d*.0037))*Math.exp(-Math.max(0,p[j+1]-130)*.056-d*.00044)*(.55+.45*alpha):0
    color=rgb((mix(89*fog,r,T)+mist*8)*v,(mix(107*fog,g,T)+mist*10)*v,(mix(129*fog,b0,T)+mist*14)*v)
   }
   if(clip)clipped(a,b,c,color,k);else triangle(x,y,1/az,x2,y2,1/bz,x3,y3,1/dz,color,k)
  }
 }
 function draw(water,stamp,fast=false){
  let scale=Math.min(fast?.72:1.7,Math.sqrt((fast?255000:1850000)/(innerWidth*innerHeight)))
  let W=Math.round(innerWidth*scale),H=Math.round(innerHeight*scale)
  if(W!==w||H!==h){
   w=canvas.width=W;h=canvas.height=H;buffer=ctx.createImageData(w,h);pix=new Uint32Array(buffer.data.buffer);Z=new Float32Array(w*h);tag=new Uint8Array(w*h);iceMap=new Uint16Array(w*h)
  }
  F=h*.5*camera.projectionMatrix.elements[5]
  right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);dir.setFromMatrixColumn(camera.matrixWorld,2).negate()
  cx=camera.position.x;cy=camera.position.y;cz=camera.position.z;L=u.moon
  let key=stamp+":"+w+"x"+h,cached=!fast&&key===last;last=fast?null:key
  if(!cached){
  const dist=l=>(cx-l.x)**2+(cz-l.z)**2
  lampSet=[...city.userData.lights].sort((a,b)=>dist(a)-dist(b)).slice(0,12)
  Z.fill(0);tag.fill(0)
  scene.traverse(t=>{if(t.userData.terrain)mesh(t,0)})
  if(city.visible)for(let t of city.children)if(t.visible)mesh(t,1)
  for(const t of water.children)mesh(t,2)
  }
  let light=u.lightLevel,t=u.clockT,bright=.76+.29*u.adapt
  for(let j=0,y=0;y<h;y++)for(let x=0;x<w;x++,j++){
   let a=(x-w*.5)/F,b=(h*.5-y)/F
   if(cached?tag[j]!==2:Z[j]&&tag[j]<2)continue
   let dx=dir.x+right.x*a+up.x*b,dy=dir.y+up.y*b,dz=dir.z+right.z*a+up.z*b
   let len=1/Math.sqrt(1+a*a+b*b)
   if(!Z[j]){
    dx*=len;dy*=len;dz*=len
    let q=Math.max(0,dy),m=Math.sqrt(Math.max(0,2-2*(dx*L.x+dy*L.y+dz*L.z)))
    let hor=Math.exp(-q*7),s=Math.exp(-q*2.7),l=(.46+.54*light)
    let scatter=39*Math.exp(-4*m*m)
    let r=mix(6+23*s,77+scatter,hor)*l,g=mix(13+36*s,93+scatter*.94,hor)*l,B=mix(28+47*s,114+scatter*.84,hor)*l
    let v=dx/(q+.115)*1.9,f=dz/(q+.115)*4.6
    let warp=.58*noise(f*.66,v*.37)
    let haze=(cloud(v+warp,f+warp)-.42+.14*(noise(v*11,f*13)-.5))*sat(q*8)*39
    let moon=u.phase*sat(L.y*40)
    let added=moon*(17*Math.exp(-m*3.9)+39*Math.exp(-m*14)+74*Math.exp(-m*67)+70*Math.exp(-m*200))
    let ax=Math.atan2(dx,dz)*154,ay=dy*154
    let star=hash(Math.floor(ax),Math.floor(ay))
    if(star>.978){
     let radius=Math.max(72,Math.min(6200,F*F*.000065))
     added+=Math.exp(-((ax-Math.floor(ax)-.5)**2+(ay-Math.floor(ay)-.5)**2)*radius)*sat(q*4)*sat(m*4)*(star-.978)*6870
    }
    if(m<u.moonR&&dx*L.z-dz*L.x<u.moonR*(u.phase*2-1))added=220
    let value=haze+added+(hash(x,y)-.5)*2.2
    pix[j]=rgb((r+value)*bright,(g+value)*bright,(B+value)*bright)
   }else{
    let X=cx+dx/Z[j],Z0=cz+dz/Z[j],Y=cy+dy/Z[j]
    let U=X*.99367-Z0*.11233,V=Z0*.99367+X*.11233
    if(tag[j]===4){
     let k=.73+.32*cloud(X*.36+Y*.14,Z0*.34)+.17*noise(X*5+Y,Z0*4)
     pix[j]=rgb((pix[j]&255)*k,((pix[j]>>8)&255)*k,((pix[j]>>16)&255)*k);continue
    }
    if(tag[j]===3){
     let bed=cloud(X*4.6+Y*7.43,Z0*3.15-Y*1.8),grain=noise((X+Y)*76,(Z0+Y)*83)
     let k=.54+bed*.49+grain*.30+hash(Math.floor((X-Y)*155),Math.floor((Z0+Y)*155))*.16
     if(Y>133.64&&Math.abs(U)<10.1&&Math.abs(V)<110.4){
      let delta=Math.abs(V/2.5-Math.round(V/2.5))*2.5
      k*=.79+sat((delta-.14)*6)*.21
      if((pix[j]&255)>17)k+=.55*sat((bed+.19*grain-.41)*2.8)
     }
     if(Math.abs(Y-133.55)<.02){
      k*=1-sat((Math.abs(U)-8.9)*1.27)*.45
      // Project the moon ray onto the bridge rail to estimate its shadow.
      let mx=L.x*.99367-L.z*.11233,mz=L.z*.99367+L.x*.11233
      if(Math.abs(mx)>.001&&L.y>0){
       let t=(Math.sign(mx)*9.78-U)/mx,p=t*L.y,r=(V+t*mz)/2.5,bar=Math.abs(r-Math.round(r))*2.5
       if(p<1.39&&t>0){
        let f=1/(.034+.008*t)
        let post=sat((.17-bar)*f),rail=sat((.10-Math.abs(p-.93))*f),base=sat((.082-Math.abs(p-.34))*f)
        k*=1-.43*Math.max(post,rail,base)
       }
      }
     }
     if(Math.abs(Y-133.55)<.02&&Math.min(Math.abs(U/2-Math.round(U/2)),Math.abs(V-Math.round(V)))<.009)k*=.6
     pix[j]=rgb((pix[j]&255)*k,((pix[j]>>8)&255)*k,((pix[j]>>16)&255)*k);continue
    }
    if(!cached){
     let off=V+.105*U+340*Math.tanh((U/1050)**3)-670*Math.tanh((U/2700)**3)+220*Math.sin(U/1090)**3
     let bank=98+60*(1-Math.exp(-U*U/480000))+25*Math.sin(U/800)-Math.abs(off)
     let v=cloud(U*.18,V*.27),q=cloud(U*1.42,V*2.37),grain=noise(U*14,V*12)
     let shore=bank-7-v*22-q*5-grain*.64,floe=v+.15*q+.036*grain
     let ice=Math.max(sat(.5-shore*3.8),sat((floe-.81)*37))
     let fringe=Math.max(1-sat((Math.abs(shore)-.08)*3),1-sat(Math.abs(floe-.82)*63))
     let crack=0
     if(ice>.04&&!fast){
      let u=U*.34+.27*noise(U,V)+.03*grain,v0=V*.34+q*.26
      let first=9,second=9
      for(let a=Math.floor(u)-1;a<=Math.floor(u)+1;a++)for(let b=Math.floor(v0)-1;b<=Math.floor(v0)+1;b++){
       let du=a+hash(a,b)-u,dv=b+hash(a+33,b)-v0,rr=du*du+dv*dv
       if(rr<first){second=first;first=rr}else if(rr<second)second=rr
      }
      crack=1-sat((second-first)*48)
     }
     iceMap[j]=(ice*255<<8)|Math.floor((17+v*34+q*31+grain*18+crack*39+fringe*29))
    }
    let ice=(iceMap[j]>>8)/255,iv=iceMap[j]&255
    let A=X+.07*Z0,B=Z0-.12*X,low=noise(A*.28-.08*t,B*.94-.075*t)-.5
    let a0=noise(A*.87-.22*t+low*.57,B*4.1-.18*t+low*.57)-.5
    let b0=noise(A*2.5+a0*.68-.31*t,B*11.8+a0*.68+.17*t)-.5
    let c0=noise(A*7.6+.4*t,B*22.7-.15*t)-.5
    let wave=.44*low+.6*a0+.59*b0+.44*c0
    let nx=.122*wave*(1-ice*.96),nz=(.054*low+.112*a0+.068*b0+.051*c0)*(1-ice*.96)
    let fres=Math.pow(1-sat(Math.abs(dy*len)),5)
    let hx=L.x-dx*len,hy=L.y-dy*len,hz=L.z-dz*len
    let align=(nx*hx+hy+nz*hz)/Math.sqrt((hx*hx+hy*hy+hz*hz)*(1+nx*nx+nz*nz))
    let glow=align>.949?Math.pow(align,4200)*310+Math.pow(align,470)*34:0
    let mirY=Math.round(h*.5-F*(-dy-dir.y+nz*.88/len)/Math.max(.15,up.y))
    let mir=clamp(mirY,0,h-1)*w+x,ref=tag[mir]===2?33:(pix[mir]>>8)&255
    let far=sat((140-1/Z[j])*.011)
    ref=mix(73+7*a0,ref,far)
    if(L.y<=0)glow=0
    let value=cy>2000?71:light*mix(12+wave*19+ref*(.14+.62*fres)+glow,iv+.1*ref+.56*glow,ice)
    pix[j]=rgb(value*.78,value,value*1.2+5)
   }
  }
  ctx.putImageData(buffer,0,0)
 }
 return {renderer,draw,U:(k,v)=>u[k]=v,land:material,cityMat:material,water:material,cpu:true}
}

;

const common=`
uniform vec3 moon;
uniform float phase,moonR,art,lightLevel,mist,air,lamps,snow,lineH,clockT,adapt;
${noiseGLSL}
vec3 night(vec3 col){
 float lum=dot(col,vec3(.21,.68,.11));return mix(col,vec3(lum)*vec3(.88,.98,1.09),adapt*.42)*(.76+.29*adapt);
}
vec3 horizon(vec3 d){
 return (vec3(.303,.366,.449)+vec3(.159,.145,.121)*pow(max(0.,dot(d,moon)),8.))*(.49+.51*lightLevel);
}
vec3 airlight(vec3 col,vec3 p){
 float r=length(p-cameraPosition);
 vec3 d=(p-cameraPosition)/max(.01,r);
 float k=exp(-max(0.,cameraPosition.y+p.y-300.)*.000105);
 float tr=exp(-air*r*k*(1.-.28*art)-mist*min(r/800.,2.)*k);
 vec3 fog=mix(vec3(.22,.278,.349)*(.55+.45*lightLevel),horizon(d)*.99,1.-exp(-r*.000046));
 float bankHaze=(1.-exp(-r*.0037))*exp(-max(0.,p.y-130.)*.056)*exp(-r*.00044);
 return night(mix(fog,col,tr)+vec3(.031,.041,.051)*bankHaze*(.55+.45*lightLevel));
}
`
const skyFrag=common+`
varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 float h=max(d.y,0.),m=length(d-moon);
 vec3 sky=mix(vec3(.036,.064,.121),vec3(.135,.215,.326),exp(-h*2.7))*(.58+.42*lightLevel);
 sky=mix(sky,horizon(d),exp(-h*6.9));
 vec2 uv=d.xz/(h+.115);
 vec2 sheet=uv*vec2(1.18,3.72)+vec2(3.,2.);
 float cloud=clouds(sheet+.59*clouds(sheet.yx*.42));
 cloud+=.14*(clouds(sheet*4.3)-.5);
 sky+=vec3(.035,.033,.031)*exp(-h*17.)*pow(max(0.,dot(moon,d)),16.);
 sky+=vec3(.074,.077,.082)*(smoothstep(.37,.86,cloud)-.33)*smoothstep(0.,.15,h)*(.7+lightLevel);
 vec2 q=vec2(atan(d.x,d.z),asin(d.y))*vec2(164.,164.);
 vec2 cell=floor(q);
 float star=hash(cell),size=length(fract(q)-.5);
 sky+=smoothstep(.979,1.,star)*exp(-size*size*94.)*.50*smoothstep(.02,.36,h)*smoothstep(.04,.39,m);
 float lit=clamp(phase*1.22,0.,1.)*smoothstep(-.03,.028,moon.y);
 sky+=vec3(.92,.94,.98)*lit*(.08*exp(-m*3.9)+.155*exp(-m*13.)+.28*exp(-m*73.)+.28*exp(-m*245.));
 vec3 right=normalize(cross(moon,vec3(0,1,0)));
 float x=dot(d,right)/moonR,y=dot(d,cross(right,moon))/moonR;
 float edge=clamp(fwidth(m)/moonR*.48,.006,.4);
 float disk=1.-smoothstep(1.-edge,1.+edge,m/moonR);
 float limb=(1.-2.*phase)*sqrt(max(0.,1.-y*y));
 float sun=smoothstep(limb-.035,limb+.035,x);
 sky=mix(sky,mix(vec3(.128,.15,.18),vec3(1.17,1.15,1.09)*(.72+.24*clouds(vec2(x,y)*3.4)+.10*noise(vec2(x,y)*16.)),sun),disk);
 sky+=.008*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(night(sky),1.);
}
`
const vert=`
uniform float bend;
varying vec3 pos,norm;
#ifdef CITY
attribute vec2 tone;
varying vec2 col;
#endif
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){
 pos=position;norm=normal;
 #ifdef CITY
 col=tone;
 #endif
 vec3 v=pos-cameraPosition;
 v.y-=dot(v.xz,v.xz)*bend;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*v,1.);
 #include <logdepthbuf_vertex>
}
`
const head=common+`
varying vec3 pos,norm;
uniform sampler2D shade;
uniform vec4 windows[12];
uniform float fire;
vec3 spill(vec3 point,vec3 n){
 float watts=0.;
 for(int i=0;i<12;i++){
  vec3 delta=windows[i].xyz-point;
  float d=dot(delta,delta);
  if(d<125.)watts+=windows[i].w*(.4+.6*max(0.,dot(n,delta*inversesqrt(d+.03))))*(1.-smoothstep(8.,125.,d))/(1.+d*.39);
 }
 return vec3(.36,.179,.052)*watts*lamps*fire;
}
uniform mat4 lightVP;
#include <logdepthbuf_pars_fragment>
float shadow(vec3 p){
 vec3 q=(lightVP*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.498||q.z>1.)return 1.;
 float avg=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  avg+=step(q.z-.00055,texture2D(shade,q.xy+vec2(float(i),float(j))*.00050).x);
 }
 return mix(.28+.72*avg/9.,1.,smoothstep(.40,.497,max(abs(q.x-.5),abs(q.y-.5))));
}
`
const land=head+`
#ifdef CITY
varying vec2 col;
#endif
void main(){
 #include <logdepthbuf_fragment>
 if(cameraPosition.y<127.5&&pos.y<127.55)discard;vec3 n=normalize(norm);if(!gl_FrontFacing)n=-n;
 float r=length(pos-cameraPosition);
 vec3 tint=vec3(.68,.805,1.);
 vec3 ambient=vec3(.077,.101,.139)*(.52+.48*lightLevel);
 vec3 light=tint*lightLevel*(.225+.06*art);
 vec3 c;
 #ifdef CITY
 float m=col.x;
 vec2 uv=abs(n.y)>.5?pos.xz:vec2(dot(pos.xz,vec2(n.z,-n.x)),pos.y);
 float kd=.78, frost=0.;
 vec2 gr=vec2(.99367*pos.x-.11233*pos.z,.11233*pos.x+.99367*pos.z);
 if(m<.5){
  kd=.99;
  if(r<180.){
   vec2 tex=uv+vec2(noise(uv*4.6)*.016,noise(uv*7.)*.012);
   float bed=clouds(tex*vec2(3.9,7.4));
   float grain=mix(noise(tex*88.),.5,smoothstep(.008,.05,length(fwidth(uv))));
   float vein=1.-smoothstep(.01,.045,abs(clouds(tex*vec2(1.29,3.04)+bed*.67)-.36));
   kd*=.54+.57*bed+.32*grain+.12*vein-.25*smoothstep(.79,.94,noise(tex*133.));
   n=normalize(n+vec3(grain-.5,0.,noise(tex*63.5)-.5)*.15);
   frost=smoothstep(.33,.84,bed+.17*grain)*smoothstep(.36,.94,n.y)*smoothstep(133.62,133.82,pos.y);
   if(abs(gr.x)<10.1&&abs(gr.y)<110.5){
    float delta=abs(fract(gr.y/2.5+.5)-.5)*2.5;
    if(pos.y>133.58)kd*=.74+.26*smoothstep(.14,.31,delta);
    if(pos.y<133.58){
     float curb=smoothstep(8.55,9.6,abs(gr.x));
     kd*=1.-.54*curb;
     frost=curb*.52*smoothstep(.47,.73,bed+.25*grain);
    }
   }
   vec2 g=vec2(.99367*pos.x-.11233*pos.z,.11233*pos.x+.99367*pos.z);
   if(abs(n.y)>.98&&abs(g.x)<9.6&&abs(g.y)<110.&&abs(pos.y-133.55)<.02){
    vec2 seam=abs(fract(g*vec2(.5,1.)+.5)-.5);
    kd*=.63+.37*smoothstep(.0,.014,min(seam.x*2.,seam.y));
   }
  }
 }else if(m<1.5){kd=1.09*(.87+.24*clouds(uv*.7));tint*=vec3(1.07,1.,.88);}
 else if(m<2.5){kd=.65;if(r<270.){
   float line=abs(n.x)>.55?gr.y:gr.x;
   float rib=cos(line*33.4),joint=fract(pos.y*7.5+.08*rib);
   kd*=(.91+.19*rib)*(.69+.31*smoothstep(.0,.23,joint))*(.83+.29*noise(gr*2.));
   frost=.13*max(n.y,0.)*clouds(gr*1.6);
  }}
 else if(m<3.5){kd=.61*(.68+.55*noise(uv*vec2(13.,.95)));tint*=vec3(1.34,.91,.69);}
 else if(m>4.5){kd=.24;tint*=vec3(.73,.68,.68);}
 float direct=max(dot(n,moon),0.)*shadow(pos);
 float spec=pow(max(0.,dot(n,normalize(moon+normalize(cameraPosition-pos)))),32.);
 float rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-pos))),3.);
 c=(ambient*(.63+.46*max(n.y,0.))+tint*lightLevel*(.31+.12*art)*direct)*kd*col.y+light*spec*(m<.5?.3:.19)*direct;
 c+=light*(.14*rim*kd+frost*(.68+.32*direct));
 if(r<380.&&m<4.5)c+=spill(pos,n);
 if(m>3.5&&m<4.5)c=vec3(1.25,.68,.242)*lamps*col.y*(.8+.32*noise(uv*1.25));
 #else
 if(n.y<0.)n=-n;
 float e=clouds(pos.xz*.0021),b=noise(pos.xz*.04);
 float coverage=smoothstep(lineH-90.,lineH+120.,pos.y+155.*(e-.5)+48.*b)*smoothstep(.05,.69,n.y)*smoothstep(0.,14.,snow);
 float kd=mix(.61,.98,e)*(.8+.27*b);
 float lit=clamp(dot(n,moon),0.,1.);
 float crag=clouds(pos.xz*vec2(.035,.012)+e*2.);
 coverage*=smoothstep(.0,.48,n.y+.38*crag-.27);
 c=(ambient*.84+light*lit*.64)*kd;
 if(r<330.)c=c*shadow(pos)+spill(pos,n);
 float u=pos.x*.99367-pos.z*.11233,v=pos.z*.99367+pos.x*.11233;
 if(abs(u)<56.&&v>142.&&v<3630.)c*=1.32;
 c*=1.+smoothstep(1800.,8300.,cameraPosition.y)*(.72+pos.y/1520.);
 vec3 white=(vec3(.459,.478,.50)+tint*(.35+.27*lit))*(.46+.54*lightLevel)*(.79+.12*b+.21*crag)*(1.+art*.37);
 c=mix(c,white,coverage*(.84+.16*snow/80.));
 if(r<1500.){
  vec2 soil=pos.xz+noise(pos.xz*.17)*.23;
  c*=.62+.48*clouds(soil*.4)+.25*noise(soil*4.)+.08*noise(soil*21.);
  if(abs(u)<55.&&v>142.&&v<3620.){
   float rut=abs(fract((u+.28*sin(v*.18))*.41)-.5);
   c*=1.-.22*(1.-smoothstep(.01,.084,rut))*noise(soil*.125);
  }
 }
 #endif
 gl_FragColor=vec4(airlight(c,pos),1.);
}
`
const water=head+`
uniform mat4 mirrorVP;
uniform sampler2D reflection;
void main(){
 #include <logdepthbuf_fragment>
 vec3 V=normalize(cameraPosition-pos);
 vec2 p=vec2(.99367*pos.x-.11233*pos.z,.11233*pos.x+.99367*pos.z);
 float u=p.x;
 float mid=-.105*u-340.*tanh(pow(abs(u/1050.),3.)*sign(u))+670.*tanh(pow(abs(u/2700.),3.)*sign(u))-220.*sin(u/1090.)*sin(u/1090.)*sin(u/1090.);
 float bank=98.+60.*(1.-exp(-u*u/480000.))+25.*sin(u/800.)-abs(p.y-mid);
 float t=clockT,dist=length(pos-cameraPosition);
 vec2 w=pos.xz;
 vec2 st=vec2(w.x+.07*w.y,w.y-.12*w.x);
 float broad=noise(st*vec2(.28,.94)-t*vec2(.08,.075))-.5;
 float a=noise(st*vec2(.87,4.1)+broad*.57-t*vec2(.22,.18))-.5;
 float b=noise(st*vec2(2.5,11.8)+a*.68+t*vec2(-.31,.17))-.5;
 float c=noise(st*vec2(7.6,22.7)+vec2(.4,-.15)*t)-.5;
 float small=1.-smoothstep(.03,.86,length(fwidth(pos.xz)));
 float h=clouds(p*vec2(.18,.27));
 float fracture=clouds(p*vec2(1.44,2.35));
 float shore=bank-7.-h*22.-fracture*5.-noise(p*5.4)*.7;
 float floe=h+.15*fracture+.036*noise(p*3.8);
 float ice=max(1.-smoothstep(-.12,.12,shore),smoothstep(.82,.843,floe));
 float fringe=max(1.-smoothstep(.08,.43,abs(shore)),1.-smoothstep(.003,.018,abs(floe-.83)));
 float waves=.44*broad+.6*a+.59*b+.44*c*small;
 vec3 N=normalize(vec3(.122*waves,1.,(.054*broad+.112*a+.068*b+.051*c*small)));
 N=normalize(mix(N,vec3(0.,1.,0.),.85*smoothstep(70.,270.,dist)));
 N=normalize(mix(N,vec3(0.,1.,0.),ice*.96));
 vec3 R=reflect(-V,N);
 vec4 uv=mirrorVP*vec4(pos,1.);
 vec2 q=uv.xy/max(.03,uv.w)*.5+.5+vec2(N.x*.185,N.z*.74);
 vec3 reflected=texture2D(reflection,clamp(q,.002,.998)).rgb;
 reflected=mix(reflected,horizon(R)*.78,smoothstep(120.,480.,dist));
 float f=.022+.978*pow(1.-max(dot(N,V),0.),5.);
 float sh=shadow(pos);
 vec3 hw=normalize(moon+V);
 float align=max(dot(N,hw),0.);
 float shine=(pow(align,4300.)*1.24+pow(align,470.)*.134)*sh*smoothstep(.005,.1,moon.y);
 vec3 base=vec3(.019,.043,.069)*(.79+waves*.56+lightLevel*.61);
 vec3 surface=mix(base,reflected,.155+f*.72)+vec3(.85,.92,1.)*shine*lightLevel*(1.+art*.28);
 vec2 grid=p*.34+noise(p*.95)*.24+.052*noise(p*4.);
 float m=9.,m2=9.;
 if(ice>.02){
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 l=floor(grid)+vec2(float(i),float(j));float v=length(l+vec2(hash(l),hash(l+13.))-grid);
   if(v<m){m2=m;m=v;}else m2=min(m2,v);
  }
 }
 float crack=1.-smoothstep(.002,.016,m2-m);
 float grain=noise(p*12.2);
 vec3 icy=vec3(.235,.30,.376)*(.156+.5*h+.42*fracture+.25*grain+crack*.57)*(.54+lightLevel*.58)*sh;
 surface=mix(surface,icy+.14*reflected+vec3(.57,.66,.72)*shine,ice)+vec3(.11,.14,.16)*fringe*sh*lightLevel;
 gl_FragColor=vec4(airlight(mix(surface,vec3(.18,.255,.325),smoothstep(800.,2200.,cameraPosition.y)),pos),1.);
}
`
function lighting(renderer,scene,camera,city){
 let uniforms={}
 for(let k of 'moon phase moonR art lightLevel mist air lamps snow lineH clockT adapt bend reflection shade lightVP mirrorVP windows fire'.split(' '))uniforms[k]={value:0}
 let U=(k,v)=>uniforms[k].value=v
 const make=(f,defs={})=>new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:f,defines:defs,side:T.DoubleSide})
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:`
 varying vec3 ray;
 void main(){ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(position.xy,.999999,1.);}`,fragmentShader:skyFrag}))
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky)
 let mobile=typeof window!=="undefined"&&window.matchMedia("(pointer:coarse)").matches
 let res=mobile?1280:2048
 let rt=new T.WebGLRenderTarget(mobile?832:1248,mobile?640:832),depth=new T.WebGLRenderTarget(res,res)
 depth.depthTexture=new T.DepthTexture(res,res)
 const sun=new T.OrthographicCamera(-98,98,98,-98,1,520),mirror=camera.clone()
 let dm=new T.MeshDepthMaterial({side:T.DoubleSide})
 U('shade',depth.depthTexture);U('reflection',rt.texture)
 const matrix=cam=>new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 U('windows',Array.from({length:12},()=>new T.Vector4(0,0,0,0)))
 let prev='',last=''
 function draw(water,stamp){
  let p=camera.position,m=uniforms.moon.value
  let key=[Math.round(p.x/36),Math.round(p.z/36),m.toArray().join(),city.visible].join()
  U('fire',city.visible?1:0)
  if(prev!==key){
   const delta=w=>(p.x-w.x)**2+(p.z-w.z)**2
   let sources=[...city.userData.lights].sort((a,b)=>delta(a)-delta(b))
   for(let i=0;i<12;i++)uniforms.windows.value[i].copy(sources[i]||new T.Vector4(0,0,0,0))
   let goal=new T.Vector3(p.x,134,p.z)
   sun.position.copy(goal).addScaledVector(m,255);sun.lookAt(goal);sun.updateMatrixWorld()
   city.overrideMaterial=dm
   renderer.setRenderTarget(depth);if(city.visible)renderer.render(city,sun);else renderer.clear();renderer.setRenderTarget(null);city.overrideMaterial=null
   U('lightVP',matrix(sun));prev=key
  }
  if(last!==stamp&&p.y>127.5&&Math.abs(p.z)<3500&&Math.abs(p.x)<6800&&p.y<2500){
   mirror.copy(camera);mirror.position.y=255-p.y
   let dir=camera.getWorldDirection(new T.Vector3());dir.y*=-1
   mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld()
   U('mirrorVP',matrix(mirror));water.visible=false
   renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null)
   last=stamp
  }
  water.visible=true;renderer.render(scene,camera)
 }
 U('mirrorVP',new T.Matrix4())
 return {draw,U,sky,dispose(){rt.dispose();depth.dispose();dm.dispose()},land:make(land),cityMat:make(land,{CITY:1}),water:make(water)}
}

;
const icons={
walk:'M12 2 5 7h14L12 2M10 7v2a2 2 0 0 0 4 0V7M10 11 7 14l-2 6h14l-2-6-3-3M12 12v8M17 11l4 10',
fly:'m2 11 20-8-8 19-3-8zM11 14 22 3',
map:'m2 7 7-4 6 4 7-4v14l-7 4-6-4-7 4zM9 3v14m6-10v14',
mount:'m1 19 7-12 3 5 4-8 8 15zM5 13l3-1 2 2 1-2m2-4 2 2 2-1',
chart:'M3 3v17h19M5 15l4-4 3 2 5-8 4 6M6 6l2-.3m3-.4 2-.3',
lens:'m2 13 5-3 2 4-5 3zm5-4 5-3 3 6-5 3zm5-4 7-3 4 8-7 3zM12 14l-4 8m4-8 5 8m-5-8v7',
sliders:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M7 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0m-6 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M9.4 10a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 0 0-5.2 0',
reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
info:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 11v6m0-10v.4',
close:'M6 6l12 12M18 6 6 18'}
const svg=id=>'<svg viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>'
for(let el of root.querySelectorAll('[data-i]')){el.innerHTML=svg(el.dataset.i);if(el.title)el.ariaLabel=el.title}

;
function instrument(){






const $=id=>id==="view"?canvas:root.getElementById(id),all=q=>root.querySelectorAll(q),fmt=(v,n=1)=>v.toFixed(n),dist=d=>d>999?fmt(d/1000,2)+' km':fmt(d)+' m'
const defaults={time:18.85,auto:true,azimuth:77,alt:14,phase:99.8,vis:205,humidity:32,fog:2,snow:42,snowline:940,lamps:80,adapt:83,eye:1.65,speed:65,city:true,curve:true,tags:true,art:false}
let S={...defaults},mode=0,focus=0,yaw=115.35,pitch=-3,zoom=1,dirty=true,rev=1,measureRev=0,profileIndex=0,selected=null,plot=null
let P=camera.position,baseFov,down={},stick=[0,0],lift=0,tipTimer
function hint(t){$('hint').textContent=t;$('hint').style.opacity=1;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('hint').style.opacity=0,3300)}
function close(){for(let p of all('.panel'))p.hidden=true;paintMode()}
function open(id){let hidden=$(id).hidden;close();if(hidden)$(id).hidden=false}
function mark(){rev++;dirty=true}
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(renderScale(false))
 renderer.setSize(w,h,false);camera.aspect=w/h
 baseFov=clamp(Math.atan(Math.tan(49*D)/camera.aspect)/D*2,42,76)
 optics(zoom);if(!$('profile').hidden)profile()
}
function optics(v){
 zoom=clamp(v,.7,42)
 camera.fov=2*Math.atan(Math.tan(baseFov*D/2)/zoom)/D;camera.updateProjectionMatrix()
 $('mag').textContent=fmt(zoom,zoom>=10?0:1)+'×';dirty=true
 if($('i-fov')){$('i-fov').min=2*Math.atan(Math.tan(baseFov*D/2)/42)/D;$('i-fov').max=2*Math.atan(Math.tan(baseFov*D/2)/.7)/D;$('i-fov').value=camera.fov;$('o-fov').textContent=fmt(camera.fov)+'°'}
}
function track(){
 let q=(S.time-18)*12,j=Math.min(143,Math.floor(q)),v=moonTable[j].map((x,i)=>mix(x,moonTable[j+1][i],q-j))
 if(S.auto){S.azimuth=v[0]/D;S.alt=v[1]/D;S.phase=v[2]}
 let a=S.azimuth*D,b=S.alt*D,L=S.phase/100
 let U=sun.U
 U('moon',new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)))
 U('moonR',v[3]*D/2);U('phase',L);U('art',+S.art);U('bend',S.curve?.87/12742000:0)
 U('lightLevel',(.12+.88*L**1.55)*clamp((Math.sin(b)+.04)*4.3,.12,1))
 U('mist',S.fog*.006);U('air',3.912/(S.vis*1000)*(1+.55*(S.humidity/100)**2));U('lamps',S.lamps/100)
 U('snow',S.snow);U('lineH',S.snowline);U('adapt',S.adapt/100)
 city.visible=S.city;actions.settings(S)
 $('real').classList.toggle('on',!S.art);$('poem').classList.toggle('on',S.art)
 $('localtime').textContent=actions.isNight()?time(S.time):actions.dayTime();mark()
}
function time(v){let i=Math.round(v*60)%1440;return [Math.floor(i/60),i%60].map(n=>String(n).padStart(2,'0')).join(':')}
function aim(t){
 let a=measure(P,t,S.curve,city)
 yaw=a.bearing;pitch=clamp(a.angle,-89.95,89.95);dirty=true
}
function paintMode(){Array.from($('modes').children).forEach((b,i)=>b.classList.toggle('on',i===($('profile').hidden?mode:4)))}
function go(i){
 guide.stop()
 if(i===4){if(!$('profile').hidden)return close();close();$('profile').hidden=false;profileIndex=selected&&selected!==peaks[0]&&selected!==peaks[1]?2:focus;profile();paintMode();return}
 close();mode=i;selected=null
 let [x,z]=world(8.2,61)
 if(i===0){P.set(x,133.55+S.eye,z);yaw=115.36;pitch=-2;optics(1);focus=0}
 if(i===1){if(P.y<160&&Math.hypot(P.x,P.z)<150){let [x,z]=world(-62,-94);P.set(x,195,z);pitch=-23;yaw=151}optics(1);hint('WASD 移动 · E 升 Q 降 · Shift 加速')}
 if(i===2){
  P.set(26100,camera.aspect>=1?30000:43100,9000);yaw=camera.aspect>=1?0:112;pitch=-89.95;optics(.9)
  hint('俯瞰洛阳至嵩山 · 可平移、升降或变焦')
 }
 if(i===3){let t=peaks[focus];P.set(t.x,t.y+S.eye,t.z);aim({x:0,z:0,y:133.55});optics(1.15);hint(t.name+'回望天津桥 · 调节焦距可放大远方城郭')}
 if(i===5){if(P.y>20000)P.set(x,133.55+S.eye,z);if(P.distanceTo(new T.Vector3(peaks[focus].x,peaks[focus].y,peaks[focus].z))<20)P.set(x,135.2,z);aim(peaks[focus]);optics(12);hint('已对准'+peaks[focus].name+' · 滚轮或双指调整倍率')}
 $('rise').classList.toggle('enable',i!==0)
 paintMode();mark()
}
function buildUI(){
 $('return').onclick=()=>actions.roam()
 $('desk').onclick=()=>location.href='index.html'
 $('light').onclick=()=>actions.light(!actions.isNight())
 $('walkTo').onclick=()=>{
   close()
   if(guide.running)guide.stop()
   else if(Math.abs(P.y-Route.floorAt(P.x,P.z)-S.eye)>.66||!guide.start(P))hint('请在天津桥或堤岸附近使用随行')
   else{mode=0;optics(1);paintMode();$('rise').classList.remove('enable')}
   mark()
 }
 let names=['诗人视角','自由飞行','高空俯瞰','嵩山回望','地理剖面','望远观察']
 names.forEach((n,i)=>{
  let b=document.createElement('button');b.innerHTML=svg(['walk','fly','map','mount','chart','lens'][i])+n;b.title=n+' · '+(i+1);b.onclick=()=>go(i);$('modes').append(b)
 })
 for(let i=-45;i<=45;i++){
  let tick=document.createElement('span'),a=(i*5+360)%360
  if(a%45===0){tick.style.height='12px';tick.innerHTML='<strong>'+['北','东北','东','东南','南','西南','西','西北'][a/45]+'</strong>'}
  else if(i%3===0)tick.style.height='9px'
  tick.dataset.a=i*5;$('rose').append(tick)
 }
 for(let [i,t] of [...peaks,{name:'天津桥',x:0,y:133.55,z:0,base:127.5}].entries()){
  let b=document.createElement('button');b.innerHTML='<span>'+t.name+'</span><small></small><i></i><b></b>';b.onclick=()=>inspect(t);b.hidden=true;$('tagLayer').append(b)
 }
 for(let b of all('[data-close]'))b.onclick=close
 $('tune').onclick=()=>{open('settings');sync()}
 $('verse').onclick=$('help').onclick=()=>open('about')
 $('show').onclick=$('hide').onclick=()=>{$('show').hidden=$('hud').hidden;$('hud').hidden=!$('hud').hidden}
 $('plus').onclick=()=>optics(zoom*1.45);$('minus').onclick=()=>optics(zoom/1.45)
 $('real').onclick=$('poem').onclick=e=>{S.art=e.target.id==='poem';track();hint(S.art?'艺术处理 · 增强月光、积雪反射与远景对比':'真实地理 · 恢复基准光照与大气衰减')}
 $('reset').onclick=()=>{S={...defaults};focus=0;track();go(0);sync();hint('已回到天津桥')}
 $('curveBtn').onclick=()=>{S.curve=!S.curve;track();profile()}
 $('cityBtn').onclick=()=>{S.city=!S.city;track();profile()}
 $('atBridge').onclick=()=>{let j=profileIndex;let t=selected;go(0);selected=t;profileIndex=j;if(j<2)focus=j;$('profile').hidden=false;paintMode();profile()}
 Array.from($('routes').children).forEach((b,i)=>b.onclick=()=>{profileIndex=i;if(i<2)focus=i;profile()})
 $('graph').onpointermove=$('graph').onpointerdown=e=>{let a=plot.samples[Math.round(clamp((e.offsetX-42)/($('graph').clientWidth-58),0,1)*(plot.samples.length-1))]
 $('readout').textContent=dist(a.r)+'  ·  地表 '+fmt(a.y+drop(a.r,S.curve))+' m  ·  视线净空 '+fmt(a.line-a.y)+' m';drawProfile(a)}
 controls()
}
const specs=['观测目标',['tags','地标标注'],['city','历史建筑与榆柳'],['curve','地球曲率与标准折射'],'月夜',['time','地方平时',18,30,1/60,''],['auto','按示例夜晚推算月位与月相'],['phase','月面照亮比例',0,100,.1,'%'],['alt','月亮高度',-5,89,.1,'°'],['azimuth','月亮方位',0,360,.1,'°'],'大气与积雪',['vis','气象能见度',5,300,1,' km'],['humidity','相对湿度',0,100,1,'%'],['fog','近地雾浓度',0,100,1,'%'],['snow','积雪厚度',0,80,1,' cm'],['snowline','积雪下限',300,1600,10,' m'],['lamps','城内灯火',0,200,1,'%'],['adapt','暗适应',0,100,1,'%'],'相机与位置',['fov','垂直视场角',1,100,.1,'°'],['eye','站立视高',.5,5,.05,' m'],['speed','飞行基础速度',2,1500,1,' m/s'],['x','向东偏移',-17000,71000,1,' m'],['z','向南偏移',-23000,41000,1,' m'],['y','相机海拔',85,100000,1,' m']]
function controls(){
 for(let a of specs){
  if(typeof a==='string'){
   $('controls').insertAdjacentHTML('beforeend','<h3>'+a+'</h3>'+(a==='观测目标'?'<div class="row"><button id="m0">少室山</button><button id="m1">太室山</button><button id="moon">月亮</button></div><h3>附近观测点</h3><div class="row" id="nearby"><button>桥心</button><button>桥南</button><button>南岸</button><button>城上</button></div>':''))
   continue
  }
  let [k,l,min,max,step]=a
  $('controls').insertAdjacentHTML('beforeend','<label for="i-'+k+'">'+l+(a.length===2?'<input id="i-'+k+'" type="checkbox"></label>':'<output id="o-'+k+'"></output></label><input type="range" id="i-'+k+'" min="'+min+'" max="'+max+'" step="'+step+'">'))
 }
 $('controls').insertAdjacentHTML('beforeend','<p>修改月相或月位会进入手动模拟。调节坐标将进入飞行模式。高程与桥址存在误差，详见操作指南。</p>')
 for(let i of [0,1])$('m'+i).onclick=()=>{focus=i;if(mode===3)go(3);else{aim(peaks[i]);close();inspect(peaks[i])}}
 Array.from($('nearby').children).forEach((b,i)=>b.onclick=()=>{
  let t=peaks[focus],u=[0,8.2,50,0][i],v=[0,61,116,260][i],[x,z]=world(u,v)
  mode=i===3?1:0;P.set(x,i===3?221:Route.floorAt(x,z)+S.eye,z)
  $('rise').classList.toggle('enable',mode===1);close();aim(t);optics(1);mark()
  let m=measure(P,t,S.curve,city)
  hint(b.textContent+' · '+t.name+' · '+(m.block?dist(m.at)+' 处有'+m.block+'遮挡':'模型内通视'))
 })
 $('moon').onclick=()=>{actions.light(true);yaw=S.azimuth;pitch=S.alt;close();optics(2);dirty=true}
 for(let a of specs.filter(Array.isArray)){
  let k=a[0],e=$('i-'+k)
  e.oninput=()=>{
   if(['time','alt','azimuth','auto','phase'].includes(k)&&!actions.isNight())actions.light(true)
   let v=a.length===2?e.checked:+e.value
   if(k==='fov')optics(Math.tan(baseFov*D/2)/Math.tan(v*D/2))
   else if(['x','y','z'].includes(k)){mode=1;paintMode();$('rise').classList.add('enable');P[k]=v;P.y=Math.max(Route.floorAt(P.x,P.z,S.city)+.4,P.y)}
   else{
    S[k]=v;if(['phase','alt','azimuth'].includes(k))S.auto=false
    if(k==='time')S.auto=true
    if(k==='eye')P.y=Route.floorAt(P.x,P.z,mode===0||S.city)+v
   }
   track();sync()
  }
 }
}
function sync(){
 for(let [k,l,min,max,step,unit] of specs.filter(Array.isArray)){
  let e=$('i-'+k),v=k==='fov'?camera.fov:['x','y','z'].includes(k)?P[k]:S[k]
  if(min===undefined)e.checked=v
  else{e.value=v;$('o-'+k).textContent=k==='time'?time(v):fmt(v,step===1||step===10?0:step===.05?2:1)+unit}
 }
}
function overlay(){
 let a=(yaw%360+360)%360
 $('az').textContent=Math.round(a)%360+'°'
 for(let tick of $('rose').children)tick.style.left=50+(+tick.dataset.a-(a>180?a-360:a))*1.12+'%'
 let [u,v]=local(P.x,P.z)
 $('walkTo').textContent=guide.label(P)
 $('place').textContent=mode===0&&Route.onDike(P)?'魏王堤':mode===2?'洛阳至嵩山':Math.abs(u)<11&&Math.abs(v)<112&&P.y<150?'天津桥':Math.hypot(P.x,P.z)<5500?'东都洛阳':P.x>38000&&P.z>10500&&P.z<26500?(P.x<49200?'少室山':'太室山'):'洛阳盆地'
 $('coord').textContent='海拔 '+fmt(P.y)+' m　·　视场 '+fmt(camera.fov,1)+'°'
 let ts=[...peaks,{x:0,z:0,y:133.55}]
 Array.from($('tagLayer').children).forEach((b,i)=>{
  let t=ts[i],d=Math.hypot(t.x-P.x,t.z-P.z)
  let q=new T.Vector3(t.x,t.y-drop(d,S.curve),t.z).project(camera)
  b.hidden=!S.tags||(1-q.y)*innerHeight*.5<(innerWidth<860?227:205)||q.z>1||q.z< -1||Math.abs(q.x)>.9||Math.abs(q.y)>.77||d<100||(i===2&&d<500)||(i<2&&i!==focus&&mode!==2&&zoom<2.5)||(mode===3&&i!==2)
  if(!b.hidden){b.style.left=(50+50*q.x)+'%';b.style.top=(50-50*q.y)+'%';b.querySelector('small').textContent=dist(d)}
 })
 if(!$('settings').hidden)sync()
 if(!$('inspect').hidden&&selected&&measureRev!==rev){showStats();measureRev=rev}
}
function inspect(t){
 if(peaks.includes(t))focus=peaks.indexOf(t)
 close();selected=t;$('inspect').hidden=false;showStats();dirty=true
}
function showStats(){
 let t=selected,r=measure(P,t,S.curve,city)
 $('targetName').textContent=t.name
 let stats=[['水平距离',dist(r.d)],['空间直线距离',dist(r.straight)],['目标海拔',fmt(t.y)+' m'],['方位角',fmt(r.bearing,2)+'°'],['仰角',fmt(r.angle,3)+'°'],['垂直张角',t.base!=null?fmt(r.size,3)+'°':'单点无尺寸'],['模型视线',r.block?dist(r.at)+' 处有'+r.block+'遮挡':'通视']]
 $('stats').innerHTML='<dl>'+stats.map(a=>'<dt>'+a[0]+'</dt><dd>'+a[1]+'</dd>').join('')+'</dl><p>'+(peaks.includes(t)||t.name==='山地测点'?'山地取 DEM 高程，张角以海拔 500 m 为底。地标表示方位，即使遮挡也会保留。':t.item?'建筑或植被为推拟。测量点取顶端，张角按模型底高计算。':'地表为插值高程。')+'</p><div class="row"><button id="look">对准目标</button><button id="cut">查看剖面</button></div>'
 $('look').onclick=()=>{aim(t);close()};$('cut').onclick=()=>go(4)
}
function profile(){
 let t=profileIndex===2?selected:peaks[profileIndex];plot=measure(P,t,S.curve,city,true)
 Array.from($('routes').children).forEach((b,i)=>{b.hidden=i===2&&(!selected||peaks.includes(selected));b.classList.toggle('on',profileIndex===i)})
 $('route').textContent='观测点 '+fmt(P.y)+' m　→　'+t.name+' '+fmt(t.y)+' m'
 $('curveBtn').textContent=S.curve?'关闭曲率':'开启曲率';$('cityBtn').textContent=S.city?'隐藏建筑':'显示建筑'
 $('summary').textContent=dist(plot.d)+'　方位 '+fmt(plot.bearing,2)+'°　仰角 '+fmt(plot.angle,3)+'°　'+(plot.block?dist(plot.at)+' 处受'+plot.block+'遮挡':'模型内通视')+(plot.worst?'　地形最高超出视线 '+fmt(plot.worst)+' m':'')
 $('readout').textContent='';drawProfile()
}
function drawProfile(cursor){
 let g=$('graph'),w=g.clientWidth,h=g.clientHeight,c=g.getContext('2d')
 g.width=w*2;g.height=h*2;c.scale(2,2)
 let {d,samples,obs}=plot,top=Math.max(...samples.map(v=>Math.max(v.y,v.line))),low=Math.min(...samples.map(v=>Math.min(v.y,v.line)))
 let span=Math.max(5,top-low);low-=span*.09;top+=span*.1
 let x=r=>42+r/d*(w-58),y=v=>h-25-(v-low)/(top-low)*(h-45)
 c.font='11px system-ui';c.fillStyle='#a2b6ca'
 for(let i=0;i<=4;i++){
  let a=mix(low,top,i/4),b=d*i/4
  c.fillText(Math.round(a),2,y(a)+3);c.fillText(d>1500?fmt(b/1000,1):fmt(b,0),x(b)-12,h-6)
  c.fillStyle='#ffffff21';c.fillRect(42,y(a),w-58,1);c.fillStyle='#a2b6ca'
 }
 c.fillText('m',3,10);c.fillText(d>1500?'km':'m',3,h-6)
 c.beginPath();for(let v of samples)c.lineTo(x(v.r),y(v.y));c.strokeStyle='#abcad6';c.stroke();c.lineTo(w-16,h-25);c.lineTo(42,h-25);c.closePath()
 let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#92b9cb9e');grad.addColorStop(1,'#65869e21');c.fillStyle=grad;c.fill()
 c.beginPath();c.moveTo(42,y(samples[0].line));c.lineTo(x(d),y(samples.at(-1).line));c.strokeStyle='#edcb8e';c.lineWidth=1.7;c.stroke()
 c.fillStyle='#ed9079'
 for(let v of samples)if(v.y>v.line+.05)c.fillRect(x(v.r),y(v.y),1,Math.max(2,y(v.line)-y(v.y)))
 for(let o of obs)c.fillRect(x(o.r)-1,h-55,3,31)
 if(cursor){c.fillStyle='#fff8';c.fillRect(x(cursor.r),15,1,h-39)}
}
function pick(x,y){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
 let hits=city.visible?ray.intersectObjects(city.children.filter(m=>m.visible),false):[]
 let dir=ray.ray.direction,step=Math.hypot(dir.x,dir.z)
 function diff(r){
  let X=P.x+r*dir.x,Z=P.z+r*dir.z
  return P.y+r*dir.y+drop(r*step,S.curve)-Route.ground(X,Z)
 }
 let limit=hits[0]?.distance??140000,r=0,prev=0
 while(r<limit&&diff(r)>0){
  prev=r;r+=clamp(diff(r)*.35,.25,28)
  if(Math.abs(P.x+dir.x*r-27000)>45000||Math.abs(P.z+dir.z*r-9000)>33000)break
 }
 if(hits.length&&limit<=r){
  let hit=hits[0],item=hit.object.userData.groups[hit.faceIndex];if(item)return inspect({...item,item})
 }
 if(diff(r)>0){hint('请点选地表、地标或建筑');return}
 for(let i=0;i<14;i++){let m=(prev+r)/2;if(diff(m)>0)prev=m;else r=m}
 let X=P.x+dir.x*r,Z=P.z+dir.z*r
 if(Math.abs(X-27000)>45000||Math.abs(Z-9000)>33000){hint("已超出高程覆盖区");return}
 let t=peaks.find(k=>Math.hypot(k.x-X,k.z-Z)<180)
 let Y=Route.ground(X,Z);inspect(t||{name:Y>500?'山地测点':'地形测点',x:X,z:Z,y:Y,base:Y>500?500:null})
}
function input(){
 let canvas=$('view'),pointers=new Map(),click=null
 function gap(){let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  guide.freeLook()
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});click=pointers.size===1?[e.clientX,e.clientY]:null
 }
 canvas.onpointermove=e=>{
  let o=pointers.get(e.pointerId);if(!o)return
  let old=pointers.size===2?gap():0
  let dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY
  if(old){optics(zoom*gap()/old);return}
  if(click&&Math.hypot(e.clientX-click[0],e.clientY-click[1])>5)click=null
  let sens=camera.fov/innerHeight*1.08
  yaw-=dx*sens;pitch=clamp(pitch+dy*sens,-89.95,89.95);dirty=true
 }
 canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(click){if(!$('about').hidden||!$('settings').hidden||!$('profile').hidden)close();else pick(...click)}click=null}
 canvas.onpointercancel=e=>{click=null;pointers.delete(e.pointerId)}
 canvas.onwheel=e=>{e.preventDefault();optics(zoom*Math.exp(-e.deltaY*.0015))}
 window.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  let k=e.key.toLowerCase();if(e.target.type==='range'&&k.length===1&&/[0-9]/.test(k))return
  if(k==='escape')close()
  if(k==='h'&&!e.repeat)$('hide').click()
  if(/^[1-6]$/.test(k)&&!e.repeat)go(+k-1)
  down[k]=true
 }
 window.onkeyup=e=>down[e.key.toLowerCase()]=false
 window.onblur=()=>{down={};stick=[0,0];lift=0}
 let pad=$('pad')
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
 pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return
  let b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,m=Math.max(Math.hypot(x,y),28)
  stick=[x/m,-y/m];$('knob').style.transform='translate('+28*x/m+'px,'+28*y/m+'px)'
 }
 pad.onlostpointercapture=()=>{stick=[0,0];$('knob').style.transform=''}
 for(let b of all('#rise button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift=+b.dataset.dir}
  b.onlostpointercapture=()=>lift=0
 }
}
function move(dt){
 let key=k=>down[k]?1:0,a=key('d')-key('a')+stick[0],b=key('w')-key('s')+stick[1],c=key('e')-key('q')+lift
 if(a||b||c)guide.stop()
 if(guide.running&&mode===0){
  let heading=guide.advance(P,dt*(down.shift?10:3.1))
  P.y=Route.floorAt(P.x,P.z)+S.eye
  if(heading!=null){yaw=heading/D;pitch=-4}
  mark();return
 }
 if(!a&&!b&&!c||!$('profile').hidden||!$('about').hidden)return
 let h=Route.floorAt(P.x,P.z,S.city),speed=(mode===0?3.1:Math.max(S.speed,(P.y-h)*.3))*dt*(down.shift?5:1)
 let x=P.x+(a*Math.cos(yaw*D)+b*Math.sin(yaw*D))*speed,z=P.z+(a*Math.sin(yaw*D)-b*Math.cos(yaw*D))*speed
 if(mode===0&&!Route.canStep(P,x,z))return
 P.x=clamp(x,-17000,71000);P.z=clamp(z,-23000,41000)
 let floor=Route.floorAt(P.x,P.z,mode===0||S.city)
 P.y=mode===0?floor+S.eye:clamp(P.y+c*speed,floor+.5,100000)
 mark()
}
function renderScale(moving){
 let target=moving?Math.min(devicePixelRatio,1.2):Math.max(1.48,Math.min(devicePixelRatio,2.35))
 return Math.min(target,Math.sqrt((moving?1550000:3680000)/(innerWidth*innerHeight)))
}
let last=0,frame=0,settle=false,lastMotion=0
function tick(t){
 let dt=clamp((t-last)*.001,0,.12);last=t
 move(dt)
 if(dirty)lastMotion=t
 let idle=t-lastMotion>(sun.cpu?190:150)
 if(!actions.isNight()||dirty||(settle&&idle)||(!settle&&t-frame>(sun.cpu?320:60)&&P.y<400&&Math.abs(P.x)<5500&&Math.abs(P.z)<3700&&!document.hidden)){
  let update=dirty,fast=dirty&&frame>0;frame=t;settle=fast
  if(!sun.cpu&&renderer.getPixelRatio()!==renderScale(fast))renderer.setPixelRatio(renderScale(fast))
  camera.rotation.set(pitch*D,-yaw*D,0,'YXZ');camera.updateMatrixWorld()
  if(update){actions.lod(P.x,P.z);overlay()}
  sun.U('clockT',t*.001)
  if(!actions.isNight())actions.day(dt)
  else sun.draw(lake,[rev,yaw,pitch,zoom,camera.aspect].join(),fast);dirty=false
 }

}

 function start(first,tool){
  let fov=camera.fov
  yaw=-camera.rotation.y/D; pitch=camera.rotation.x/D
  mode=Math.abs(P.y-Route.floorAt(P.x,P.z)-S.eye)<.65?0:1
  last=performance.now();down={};stick=[0,0];lift=0
  $('show').hidden=true;$('hud').hidden=false;close()
  $('rise').classList.toggle('enable',mode!==0)
  input();window.onresize=resize;resize();track();paintMode()
  if(first)go(0)
  else optics(Math.tan(baseFov*D/2)/Math.tan(fov*D/2))
  if(tool==='settings'){open('settings');sync()}
  if(tool==='peak')go(5)
  mark()
 }
 function refresh(night){
  $('light').textContent=night?'切至白昼':'切至月夜'
  root.querySelector('h1').textContent=night?'月明直见嵩山雪':'洛阳山河'
  $('verse').innerHTML=night?'孟郊《洛桥晚望》<span> · </span> 唐 · 元和元年冬':'天津桥 · 魏王堤　地理观测'
  track();mark()
 }
 buildUI()
 $('loading').hidden=true
 return {sun,start,tick,refresh,get settings(){return S},get mode(){return mode}}
}
const sun=renderer?lighting(renderer,scene,camera,city):software(canvas,scene,camera,city)
if(!renderer)renderer=sun.renderer
return instrument()
}
