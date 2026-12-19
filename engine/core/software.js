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
    let ice=u.ice*(iceMap[j]>>8)/255,iv=iceMap[j]&255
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

 return {land:material,city:material,water:material,
 update(S){
  const {sun,moon,phase,daylight:k}=S.sky
  Object.assign(u,{clockT:S.clock,moon:moon.dir.clone().lerp(sun.dir,k).normalize(),moonR:.0047,phase:mix(phase,1,k),
   art:+S.art,bend:S.bend/12742000,lightLevel:.15+.7*phase*moon.visible+1.6*k,
   mist:S.air.fog*.006,air:3.912/(S.air.vis*1000),lamps:S.lamps/100*(1-k),
   snow:S.memory.peak,lineH:S.snowline,adapt:S.adapt/100,ice:S.memory.ice})
 },draw:lake=>draw(lake,u.clockT,true)}
}
