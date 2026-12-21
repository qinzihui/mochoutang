// Deterministic skeletons and buds. Growth displaces real vertices, including in the shadow pass.
function grove(scene,light){
 const V=T.Vector3,vec=(...a)=>new V(...a),up=vec(0,1,0)
 const polar=(a,r,h)=>vec(Math.cos(a)*r,h,Math.sin(a)*r)
 let seed=1909
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const trees=[],slots=new Map(),peaches=[],subjects={}
 const vertex=`
 attribute vec3 delta;
 attribute vec4 info;
 uniform float spring,tick,leafPeach,bloom,petals,litter,grass,reed,peony,maple;
 uniform vec2 wind;
 varying vec4 vAttr;
 varying vec3 vCoord;
 `
 const deform=`
 float kind=info.x,phase=info.y;
 float growth=kind==7.?leafPeach:kind==8.?reed:kind==9.?peony:kind==10.?maple:kind==11.?1.:kind==4.?grass:spring;
 float g=smoothstep(phase*.29,.68+.28*phase,growth);
 float flower=smoothstep(phase*.39,.6+.36*phase,bloom);
 float scale=kind<1.5?1.:kind==3.?flower:kind==4.?.45+.58*g:kind==5.?1.:kind==6.?max(petals,litter):g;
 vec3 transformed=position+delta*scale;
 float gust=dot(position.xz,vec2(.46,.29))+.42*position.y;
 transformed.xz+=wind*info.z*(.42*sin(tick*1.4+gust)+.29*sin(.72*tick+gust*.62)+.17*sin(tick*2.4+gust*1.6));
 vAttr=vec4(kind,phase,info.w,g);vCoord=transformed;
 `
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide})
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 for(let m of [mat,depth])m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,light.U)
  sh.vertexShader=vertex+sh.vertexShader.replace('#include <begin_vertex>',deform)
  if(m===depth)return
  sh.fragmentShader=noiseGLSL+`
   uniform sampler2D barkBase,barkData;
   varying vec4 vAttr; varying vec3 vCoord; uniform float spring,daylightK,goldLeaf,litter,redLeaf,coverSnow;uniform vec3 sunDir;
   `+sh.fragmentShader.replace('#include <color_fragment>',`
   float i=vAttr.x,r=vAttr.y,g=vAttr.w;
   vec3 col;
   vec3 grad=abs(cross(dFdx(vCoord),dFdy(vCoord)));
   vec2 st=vec2(grad.x>grad.z?vCoord.z:vCoord.x,vCoord.y)*vec2(.67,.44);
   Relief detail=Relief(vec3(1.),vec2(0.),.86,1.);
   if(i<.5){
    detail=sampleRelief(barkBase,barkData,st,vec2(0.),0.);
    float moss=smoothstep(.55,.8,clouds(st*4.))*(1.-smoothstep(128.,131.,vCoord.y));
    col=mix(detail.color*1.1,vec3(.069,.108,.019),moss*.65);
   }else if(i<1.5)col=mix(vec3(.19,.107,.044),vec3(.31,.36,.061),spring);
   else if(i<2.5)col=mix(vec3(.62,.68,.145),mix(vec3(.027,.123,.016),vec3(.205,.335,.048),r),g);
   else if(i<3.5)col=mix(vec3(1.,.16,.25),vec3(1.,.78,.75),r);
   else if(i<4.5)col=mix(vec3(.56,.357,.125),mix(vec3(.055,.147,.027),vec3(.32,.42,.089),r),g);
   else if(i>5.5)col=mix(vec3(.62,.21,.12),vec3(.98,.65,.57),r);
   else col=vec3(.21,.157,.105);
   if(i==2.||i==7.)col=mix(mix(vec3(.59,.71,.15),mix(vec3(.027,.123,.016),vec3(.205,.335,.048),r),g),vec3(.89,.43,.046),goldLeaf*(.62+.38*r));
   if(i==6.)col=mix(col,vec3(.48,.15,.019),litter);
   if(i==8.)col=vec3(.18,.27,.05);
   if(i==9.)col=mix(vec3(.84,.046,.12),vec3(1.,.72,.65),r);
   if(i==10.){
    float autumn=clamp(.54+.41*sin(vCoord.x*.51+vCoord.z*.17)+.3*(r-.5),0.,1.);
    col=mix(vec3(.06,.18,.028),mix(vec3(.49,.075,.011),vec3(.88,.455,.058),autumn),redLeaf*(.67+.33*r));
   }
   if(i==11.)col=mix(vec3(.02,.091,.041),vec3(.7,.77,.85),coverSnow*r);
   col*=vAttr.z;
   diffuseColor.rgb=col;
   if(i>1.5&&i<4.5){
     float back=pow(max(0.,dot(sunDir,normalize(vCoord-cameraPosition))),4.);
     totalEmissiveRadiance+=col*(.135+.7*back)*daylightK;
   }`)
  finishSurface(sh)
 }
 // Reuse staging capacity when the camera crosses a streaming boundary.
 function staging(Type,capacity){
  let buffer=new Type(capacity)
  return {length:0,push(...v){
   if(this.length+v.length>buffer.length){const next=new Type(buffer.length*2);next.set(buffer);buffer=next}
   for(let i=0;i<v.length;i++)buffer[this.length++]=v[i]
  },view(){return buffer.subarray(0,this.length)}}
 }
 const p=staging(Float32Array,240000),d=staging(Float32Array,240000),a=staging(Float32Array,320000),idx=staging(Uint32Array,270000)
 function begin(){p.length=d.length=a.length=idx.length=0}
 function vert(pos,delta,type,r,flex,shade){
   let k=p.length/3;p.push(pos.x,pos.y,pos.z);d.push(delta.x,delta.y,delta.z);a.push(type,r,flex,shade);return k
 }
 function commit(){
   let g=new T.BufferGeometry()
   for(let [name,arr,n] of [['position',p,3],['delta',d,3],['info',a,4]])g.setAttribute(name,new T.Float32BufferAttribute(arr.view(),n))
   // Compute normals on mature leaves.
   const pos=g.attributes.position.array
   const delta=d.view()
   for(let i=0;i<pos.length;i++)pos[i]+=delta[i]
   g.setIndex(new T.BufferAttribute(pos.length>=196605?new Uint32Array(idx.view()):new Uint16Array(idx.view()),1));g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=1
   pos.set(p.view())
   const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=depth;scene.add(m)
   return m
 }
 const zero=vec()
 function wood(A,B,r1,r2,facets=5,kind=0,f0=0,f1=0){
   const dir=B.clone().sub(A).normalize(),X=dir.clone().cross(Math.abs(dir.y)>.96?vec(1,0,0):up).normalize(),Y=X.clone().cross(dir)
   let first=p.length/3
   for(let j=0;j<facets;j++){
    let q=j*6.283185/facets,rad=X.clone().multiplyScalar(Math.cos(q)).addScaledVector(Y,Math.sin(q))
    let k=vert(A.clone().addScaledVector(dir,-r1*.48).addScaledVector(rad,r1),zero,kind,.5,f0,1)
    vert(B.clone().addScaledVector(dir,r2*.39).addScaledVector(rad,r2),zero,kind,.5,f1,1)
    let n=first+2*((j+1)%facets);idx.push(k,k+1,n,n,k+1,n+1)
   }
 }
 function blade(O,tip,side,type,r,flex,shade=1){
   if(type===4&&tip.y>.13){
    const k=vert(O,zero,type,r,0,.52)
    for(let f of [.34,.69]){
     const v=tip.clone().multiplyScalar(f)
     v.y+=tip.length()*.14*Math.sin(f*Math.PI)
     for(let sign of [-1,1])vert(O,v.clone().addScaledVector(side,sign*(1.13-f*.73)),type,r,flex*f,shade*(.64+.48*f))
    }
    vert(O,tip,type,r,flex,shade*1.13)
    idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4)
    return
   }
   if(type===2&&tip.length()<.216){
    let k=vert(O,zero,type,r,flex,shade*.64)
    for(let j=1;j<=3;j++){
      let f=j*.25,v=tip.clone().multiplyScalar(f)
      v.y+=Math.sin(f*Math.PI)*.026
      for(let sign of [-1,1])vert(O,v.clone().addScaledVector(side,sign*(j===2?1:.67)),type,r,flex+f*.028,shade*(sign===1?1.14:.78))
    }
    vert(O,tip,type,r,flex+.029,shade*1.24)
    idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4,k+4,k+5,k+6,k+5,k+7,k+6)
    return
   }
   let k=vert(O,zero,type,r,flex,shade*.58)
   vert(O,tip.clone().multiplyScalar(.4).add(side),type,r,flex+.012,shade)
   vert(O,tip,type,r,flex+.029,shade*1.3)
   vert(O,tip.clone().multiplyScalar(.42).sub(side),type,r,flex+.012,shade*.85)
   idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function blossom(O,size,detail,orchard=false){
   let angle=R()*6.28,X=polar(angle,size,0),Y=X.clone().cross(polar(angle+1.57,R(),R()-.5).normalize())
   let r=.12+.83*R(),f=.062
   if(!detail&&orchard){
    // At courtyard distances retain the five lobes without the close-up stamens.
    const k=vert(O,zero,3,r,f,.4)
    for(let j=0;j<15;j++){
     const a=j*2*Math.PI/15,w=j%3?1:.48
     const v=X.clone().multiplyScalar(w*Math.cos(a)).addScaledVector(Y,w*Math.sin(a))
     v.y+=size*(j%3?.29:.12)
     vert(O,v,3,r,f,1+.29*w)
     idx.push(k,k+j+1,k+(j+1)%15+1)
    }
    return
   }
   if(!detail){blade(O,X.clone().multiplyScalar(2),Y,3,r,f);return}
   for(let j=0;j<5;j++){
    let t=1.2566*j
    let tip=X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y,Math.sin(t)),side=Y.clone().multiplyScalar(Math.cos(t)*.62).addScaledVector(X,-Math.sin(t)*.62)
    let k=vert(O,zero,3,r,f,.38)
    for(let q of [-1,-.65,.15,.8,1]){
     let v=tip.clone().multiplyScalar(.52+.47*Math.sqrt(1-q*q)).addScaledVector(side,q)
     v.y+=size*.18;vert(O,v,3,r,f,1.23)
    }
    for(let l=1;l<5;l++)idx.push(k,k+l,k+l+1)
    let st=tip.multiplyScalar(.25);st.y+=size*.25
    vert(O,st,3,.35,f,1.9);vert(O,st.clone().addScaledVector(side,.17),3,.36,f,2)
    idx.push(k,k+6,k+7)
   }
 }
 // Parallel transport along a bent spine keeps uneven, fluted growth rings continuous.
 function limb(points,radii,edges,steps){
   const curve=new T.CatmullRomCurve3(points),axis=vec(1,0,0)
   const phi=points[0].x*7+points[0].z
   for(let j=0;j<=steps;j++){
    const t=j/steps,at=curve.getPoint(t),tangent=curve.getTangent(t)
    if(Math.abs(tangent.dot(axis))>.999)axis.set(0,0,1)
    axis.addScaledVector(tangent,-axis.dot(tangent)).normalize()
    const y=tangent.clone().cross(axis),k=t*(radii.length-1),l=Math.min(radii.length-2,Math.floor(k))
    const radius=mix(radii[l],radii[l+1],k-l)
    for(let f=0;f<edges;f++){
     let q=f*2*Math.PI/edges
     let r=radius*(1+.12*Math.cos(q*3+phi+t*2)+.067*Math.cos(q*7-phi+t*5))
     let P=at.clone().addScaledVector(axis,Math.cos(q)*r).addScaledVector(y,Math.sin(q)*r)
     let u=vert(P,zero,0,.5,0,.9+.1*t),v=u+(f===edges-1?1-edges:1)
     if(j)idx.push(u-edges,v-edges,u,u,v-edges,v)
    }
   }
 }
 function tree(t,detail){
   seed=t.seed
   const {o,h,peach}=t
   let root=o.clone();root.y-=.34
   const turn=R()*6.28,lean=.04+R()*.073
   let crown=root.clone(),spine=[root]
   for(let i=0;i<5;i++){
    let next=crown.clone().add(polar(turn+Math.sin(i*1.6),h*lean*.25,h*.065))
    spine.push(next);crown=next
    if(detail)limb([root.clone().add(polar(i*1.26,.9,.24)),root.clone().add(polar(i*1.26+.16,.47,.38)),spine[1]], [.015,.115,.17],7,6)
   }
   limb(spine,[.058,.035,.028,.024,.022,.023].map(x=>x*h),detail?22:9,detail?18:7)
   for(let i=0;i<6;i++){
    let dir=turn+2.4*i+R()*.7,scale=.7+.47*R()
    let mid=crown.clone().add(polar(dir,h*.14*scale,h*(.09+R()*.15)))
    let joint=mid.clone().add(polar(dir+.5-R(),h*.08,h*(.11+R()*.1)))
    limb([spine[i%3+3],mid,joint],[h*.017,h*.012,h*.007],detail?10:5,detail?9:4)
    for(let j=0;j<(detail?4:3);j++){
     let ang=dir+(R()-.5)*2.95,arm=joint.clone().add(polar(ang,h*(.065+R()*.135),h*(R()*.28-.055)))
     limb([joint,joint.clone().lerp(arm,.48).add(polar(ang+.8,h*.023,h*.042)),arm],[.074,.048,.026],5,detail?5:3)
     for(let k=0;k<(detail?5:3);k++){
      let rot=ang+R()*3-1.5,tip=arm.clone().add(polar(rot,h*(.04+.13*R()),h*(R()*.19-.045)))
      wood(arm,tip,.03,.007,3,0,0,.062)
      if(detail&&Math.abs(t.u-224.1)<.5&&(!subjects.perch||arm.z>subjects.perch.z))subjects.perch=arm.clone()
      if(peach){
       for(let b=0;b<(detail?4:2);b++){
        let v=arm.clone().lerp(tip,.18+R()*.82),end=v.clone().add(polar(rot+R()*4-2,.22+R()*.37,R()*.53))
        wood(v,end,.009,.002,3,0,.045,.062)
        for(let l=0;l<4;l++){
          let O=v.clone().lerp(end,R())
          blossom(O,(detail?.049:t.u<0?.089:.133)*(.69+R()*.8),detail,t.u<0)
          blade(O,polar(l*4,.145,.08),polar(l*4+1.57,.035,.012),7,.86,.06,.7)
        }
       }
      }else{
       let l=h*(t.u<0?.38+R()*.45:.135+R()*.49),sway=.11+R()*.4
       let count=detail?10:t.u<0?8:5,prev=tip
       for(let b=1;b<=count;b++){
        let q=b/count,O=tip.clone().add(polar(rot,.36*Math.sin(q*2.3)+q*sway,-l*q))
        let flex=.062+q*q*.27
        if(detail&&Math.abs(t.u-203.7)<.4&&O.y>129.8&&O.y<130.75&&(!subjects.bud||subjects.bud.z<O.z))subjects.bud=O.clone()
        wood(prev,O,.013-.009*q,.012-.009*q,3,1,.062+(q-1/count)**2*.27,flex)
        for(let j=0;j<4;j++){
         let r=R(),rot2=rot+j*2.4+b*1.1,size=(t.u<0?.434:detail?.161:.345)*(.55+R()*.8)
         let B=prev.clone().lerp(O,R())
         blade(B,polar(rot2,size*(.35+.64*r),-size*(.51+.6*R())),polar(rot2+1.57,size*(t.u<0?.19:.105),.012),2,(t.u>199&&t.u<208?r*.44:r),flex,.75+.23*q)
        }
        prev=O
       }
      }
     }
    }
   }
 }
 function add(u,offset,peach,h){
  if(Math.abs(u-224)<1||Math.abs(u-213)<1){peach=true;h=5.2}
  const o=Pond.at(u,offset),t={u,o,peach,h,seed:Math.floor(R()*1e8)}
  // Keep a low canopy on the two lines of sight from the original bridge viewpoint.
  const v=offset+Pond.bank(u)
  if(u<153&&[.621,.45].some(slope=>Math.abs(v-61-slope*(u-8.2))<7+u*.07))
   t.h=Math.min(h,Math.max(1.4,134.7+.017*u-o.y))
  if(u<34&&v>116)return
  trees.push(t);if(peach)peaches.push(t)
 }
 for(let u=116;u<931;u+=8+R()*8){
  add(u,Pond.path(u)-3.1-R()*1.25,false,7+R()*4.4)
  let x=u+4+R()*5
  add(x,Pond.path(x)+3.45+R()*.85,R()<.47,6.8+R()*2.9)
 }
 for(let u=124;u<930;u+=14+R()*17)add(u,Pond.far(u)+12+R()*4,false,9+R()*6)
 for(let u=117;u<936;u+=7+R()*8)add(u,Pond.far(u)+4+R()*7,true,5.4+R()*4)
 // A staggered second line on the water side, with gaps for the bridge sightlines.
 for(let u=31;u<930;u+=9+R()*5){
  if(Math.abs(u-228)<6||Math.abs(u-179)<4)continue
  const d=Pond.path(u)-(u<110?3.15:5.1)-R()*.55
  if(Pond.height(u,d)>127.64)add(u,d,false,6.4+R()*4.8)
 }
 for(let u=26;u<112;u+=6+R()*4)add(u,Pond.path(u)+3.9+R(),false,7.3+R()*3.4)
 for(let u=121;u<934;u+=11+R()*6)add(u,Pond.lip(u)-1.7-R()*.8,false,5.9+R()*3.4)
 // Group remote crowns in 80-metre sections so the whole avenue remains visible from the bridge.
 function companion(x,ever,root=Pond.at(x,Pond.far(x)+8)){
   const h=5+R()*3,tip=root.clone().add(vec(0,h,0))
   wood(root,tip,.176,.032,7)
   for(let i=0;i<32;i++){
    const a=i*2.4,k=i/32,v=root.clone().lerp(tip,.38+.6*k)
    const end=v.clone().add(polar(a,(ever?2.25*(1-k):1.7)*(.6+R()*.5),ever?.21:1.2))
    wood(v,end,.056,.018,4)
    for(let j=0;j<24;j++)blade(end.clone().lerp(v,R()*.84),polar(j,.59,.12+R()*.68),polar(j+1.57,.18,.23),ever?11:10,R(),.03)
   }
 }
 // Roadside trees use denser small leaf sprays near the street and simpler crowns across a ward.
 function streetTree(root,h,near){
  const fork=root.clone().add(vec(.16,h*.38,.06)),top=root.clone().add(vec(-.18,h*.86,.23))
  wood(root,fork,h*.036,h*.023,7);wood(fork,top,h*.023,.026,6)
  for(let j=0;j<(near?15:7);j++){
   const k=j/(near?15:7),a=2.4*j+R()*.7
   const joint=fork.clone().lerp(top,k),b=joint.clone().add(polar(a,h*(.16+.19*R())*(1-.48*k),h*(.1+R()*.12)))
   wood(joint,b,h*.012,.021,4)
   for(let i=0;i<(near?6:3);i++){
    const end=b.clone().add(polar(a+i*2.29,(.04+.14*R())*h,h*(.19*R()-.07)))
    if(near)wood(b,end,.029,.009,3)
    for(let l=0;l<(near?17:7);l++){
     const angle=l*2.39+R(),p=end.clone().lerp(b,R()).add(polar(angle,.13+R()*.35,R()*.62-.28))
     const r=near?.18+R()*.19:.58+R()*.52
     blade(p,polar(angle,r,r*(R()-.42)),polar(angle+1.57,r*.55,r*.19),10,R(),.047,.71+R()*.39)
    }
   }
  }
 }
 function skyline(t){
  seed=t.seed
  const {o,h,peach}=t
  let top=o.clone().add(vec(.04*h,.4*h,0))
  wood(o.clone().add(vec(0,-.35,0)),top,h*.031,h*.018,4)
  for(let i=0;i<7;i++){
    const a=2.4*i+R(),r=h*(.16+.17*R())
    const tip=top.clone().add(polar(a,r,h*(.15+.36*R())))
    wood(top,tip,.095,.026,3)
    for(let j=0;j<4;j++){
     const v=tip.clone().add(polar(a+j*1.6,r*.38,(R()-.28)*h*.17))
     wood(tip,v,.033,.009,3)
     if(peach)blade(v,polar(a,.62,.24),polar(a+1.57,.33,.19),3,R(),0)
     for(let k=0;k<3;k++){
      const b=a+k*2.4
      blade(v,polar(b,.39,-h*(peach?.11:.19+.27*R())),polar(b+1.57,peach?.26:.13,.09),peach?7:2,R(),.12)
     }
    }
  }
 }
 // Keep these separate from the Wei embankment's animal and blossom anchors.
 const west=[]
 for(let u=-35;u> -1970;u-=6+R()*4){
  if(Math.abs(u-Shangyang.U)<9)continue
  const v=river(u)-width(u)-.6-R()*3,[x,z]=world(u,v)
  west.push({u,o:new T.Vector3(x,ground(x,z),z),h:9+R()*4,peach:false,seed:Math.floor(1e8*R())})
 }
 for(const sign of [-1,1])for(const z of [-32,25,63,77]){
  for(const x of [16,39,69,89]){
   const o=Shangyang.at(sign*((x===89?81:x)+R()*4),z+R()*4)
   west.push({u:Shangyang.U+sign*x,o,h:6+R()*5,peach:x<60||z<0,seed:Math.floor(1e8*R())})
  }
 }
 const bands=new Map()
 for(const tree of [...trees,...west]){
  const id=(tree.u<0?Math.floor(tree.o.z/58)*1000:0)+Math.floor(tree.u/80)*2+(Pond.uv(tree.o)[1]>60?1:0)
  if(!bands.has(id))bands.set(id,[])
  bands.get(id).push(tree)
 }
 function verge(u,quality){
  const count=[790,1350,2100][quality]
  for(let i=0;i<count;i++){
   let x=u+R()*16,sg=R()<.5?-1:1,l=1.12+R()*6.2,offset=Pond.path(x)+sg*l
   let O=Pond.at(x,offset);if(O.y<127.22)continue
   O.y-=.05
   let h=(.14+R()**2*.37)*Math.min(1,l-.7)*(O.y<127.9?1.85:1)
   for(let j=0;j<6;j++){
    let an=j*2.4+R(),r=R()
    blade(O.clone().add(polar(an,r*.085,0)),polar(an,h*r*.84,h*(1.-r*.57)),polar(an+1.57,.003+R()*.006,.003),4,r,.011,.74+R()*.35)
   }
  }
  for(let j=0;j<24;j++){
   const x=u+R()*16,edge=Pond.at(x,Pond.lip(x)-.59-R()*.92)
   if(edge.y<127.16)continue
   for(let i=0;i<7;i++)blade(edge,polar(i,.32,.8+R()*.74),polar(i+1.57,.024,0),8,R(),.048)
   if(j>4)continue
   const root=Pond.at(x,Pond.path(x)+2+R()*1.5),bud=root.clone().add(vec(0,.38,0))
   wood(root,bud,.007,.005,3)
   for(let i=0;i<15;i++){
    const a=i*2.4
    blade(bud,polar(a,.1-i*.004,.04+R()*.062),polar(a+1.57,.043,0),9,R(),.003)
    if(i<6)blade(root,polar(a,.18,.24+R()*.18),polar(a+1.57,.035,0),7,R(),.004)
   }
  }
  for(let j=0;j<160;j++){
   const x=u+R()*16,offset=Pond.path(x)+(R()-.5)*3.8,O=Pond.at(x,offset)
   O.y+=.012
   let angle=R()*6.28
   blade(O,polar(angle,.034,.003),polar(angle+1.57,.012,.004),6,R(),0,.93)
  }
 }
 // Stable high detail close to the viewer, reduced meshes for the outer band.
 let last=''
 function update(camera,quality){
  const pos=camera.position,[x]=Pond.uv(pos)
  const narrow=camera.fov<26,forward=camera.getWorldDirection(vec())
  const key=[Math.round(x/5),Math.round(pos.z/12),Math.round(pos.y/15),quality,
   narrow?Math.round(camera.fov/3):0,...(narrow?forward.toArray().map(n=>Math.round(n*22)):[])].join()
  if(last===key)return
  last=key
  let live=new Set()
  const ensure=(id,f)=>{live.add(id);if(!slots.has(id)){begin();f();slots.set(id,commit())}}
  for(const [id,list] of bands){
   const middle=list[Math.floor(list.length/2)].o
   const dist=middle.distanceTo(pos)
   if(dist>1800)continue
   const projection=middle.clone().sub(pos).dot(forward)
   const inLens=narrow&&projection>0&&dist<720&&Math.sqrt(Math.max(0,dist*dist-projection*projection))<95+dist*camera.fov*.022
   if(!inLens&&dist>[72,106,183][quality]){
    ensure('sky'+id,()=>list.forEach(skyline))
    continue
   }
   for(const t of list){
    const d=t.o.distanceTo(pos)
    let near=d<[8,13,19][quality]
    ensure(t.seed+'_'+near,()=>tree(t,near))
   }
  }
  if(Math.abs(pos.y-130)<100&&Math.abs(Pond.uv(pos)[1]-Pond.path(x))<100)
  for(let u=96;u<945;u+=16)if(Math.abs(u+8-x)<[16,28,42][quality])ensure('g'+quality+'_'+u,()=>{seed=u;verge(u,quality)})
  const marketDist=pos.distanceTo(NorthMarket.at(0,0))
  if(marketDist<570)ensure('marketTrees'+(marketDist<96),()=>{
   seed=421
   for(let i=-4;i<=8;i++){
    const x=10*i+1.4*R()
    if(x>41&&x<70)continue
    streetTree(NorthMarket.at(x,10.5+R(),-.12),6+R()*3,marketDist<96)
    streetTree(NorthMarket.at(x,-15.8+R(),-.12),7+R()*5,false)
   }
   for(let j=0;j<22;j++)streetTree(NorthMarket.at(-42-R()*37,15-R()*35,-.12),6+R()*6,false)
  })
  // Stream planted courtyards by ward. Leave both street axes and all house lots clear.
  const [cu,cv]=local(pos.x,pos.z)
  for(const {u,v,pattern} of wards){
   if(Math.hypot(u-cu,v-cv)>(quality===0?680:1050)||Math.abs(v)<510)continue
   ensure('gardens:'+u+','+v,()=>{
    seed=(u*71+v*97)>>>0
    for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){
     if(!a||!b||!gardenPlot(a,b,pattern))continue
     const count=3+Math.floor(3*R())
     for(let k=0;k<count;k++){
      const i=u+a*56+R()*32-16,j=v+b*43+R()*23-11
      if(Math.abs(j-river(i))<width(i)+18)continue
      const [x,z]=world(i,j)
      streetTree(vec(x,ground(x,z)-.28,z),7+R()*9,false)
     }
    }
   })
  }
  if(marketDist<1100)ensure('avenue',()=>{
   seed=144
   for(const sign of [-1,1])for(let j=0;j<33;j++){
    const u=sign*(18+R()*6),v=165+j*12.5+R()*3
    const [x,z]=world(u,v)
    streetTree(vec(x,ground(x,z)-.3,z),6+R()*5,false)
   }
  })
  if(pos.distanceTo(Pond.at(418,143))<1150)ensure('grove',()=>{seed=184;for(let x=113;x<916;x+=10+R()*16)companion(x,R()<.44)})
  for(let [id,m] of slots)if(!live.has(id)){scene.remove(m);m.geometry.dispose();slots.delete(id)}
 }
 return {update,trees,peaches,depth,subjects,clear(){for(const m of slots.values()){scene.remove(m);m.geometry.dispose()}slots.clear();last=""}}
}
