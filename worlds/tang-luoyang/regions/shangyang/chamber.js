// A conjectural east court. All placement, seasons and movement share the palace frame.
Shangyang.chamber=(pools,architecture,light)=>{
 const V=(...p)=>new T.Vector3(...p),{PI,sin,cos}=Math, tau=2*PI
 const {x:X,z:Z}=Shangyang.room,H=Shangyang.H
 const node=(g,x=0,y=0,z=0)=>{const obj=new T.Group();obj.position.set(x,y,z);g.add(obj);return obj}
 const mat=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
 function mesh(g,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z)
  o.castShadow=o.receiveShadow=true;g.add(o);return o
 }
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,18,12)
 function box(g,m,x,y,z,w,h,d){
  const b=mesh(g,cube,m,x,y,z);b.scale.set(w,h,d);return b
 }
 function ball(g,m,x,y,z,w,h,d){
  const b=mesh(g,sphere,m,x,y,z);b.scale.set(w,h,d);return b
 }
 function rod(g,m,a,b,r,R=r,n=10){
  const p=V(...a),q=V(...b),v=q.clone().sub(p)
  const tube=mesh(g,new T.CylinderGeometry(R,r,v.length(),n),m)
  tube.position.lerpVectors(p,q,.5)
  tube.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return tube
 }
 function curve(g,m,points,r){
  return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),Math.max(12,points.length*2),r,6,false),m)
 }
 const ring=(g,m,x,y,z,r,d)=>mesh(g,new T.TorusGeometry(r,d,8,44),m,x,y,z)
 // Bake rigid subassemblies by material; head, lids, doors, wheels and drapes keep separate pivots.
 function batch(g){
  const parts=new Map()
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{
   if(!o.isMesh)return
   const geo=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   if(!parts.has(o.material))parts.set(o.material,{p:[],n:[],uv:[],idx:[]})
   const {p,n,uv,idx}=parts.get(o.material),start=p.length/3
   for(const [a,key] of [[p,'position'],[n,'normal'],[uv,'uv']]){
    const attr=geo.attributes[key]
    if(attr)for(const x of attr.array)a.push(x)
    else for(let i=0;i<geo.attributes.position.count*2;i++)a.push(0)
   }
   for(const x of geo.index.array)idx.push(start+x)
   geo.dispose()
  })
  g.clear()
  for(const [m,data] of parts){
   const geo=new T.BufferGeometry()
   for(const [key,a,d] of [['position',data.p,3],['normal',data.n,3],['uv',data.uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(a,d))
   geo.setIndex(data.idx);mesh(g,geo,m)
  }
 }
 const kit={node,mesh,box,mat,ball,rod,curve,ring,batch}
 const red=mat(0x7b241d),dark=mat(0x381d19),gold=mat(0xe5ac57,.32,.4),cream=mat(0xedc994)
 const jade=mat(0x215657),paper=mat(0xf0d4a3),wood=mat(0x663520),bronze=mat(0x9d723b,.43,.43)
 const silk=mat(0xa9452b),pine=mat(0x211d17)
 const room=node(pools,X,0,Z),shell=node(room),decor=node(room)
 let seed=891
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 build(architecture,light.city,{project:Shangyang.project,construct(kit){
  kit.set('上阳东院',X,Z,H+7,H)
  Longmen.timber(kit).hip(X,H+4.4,Z,16,12,2.94)
  kit.box(X,H-.13,Z,13,.255,9,0)
  for(let j=-3;j<=3;j++)kit.box(X-3.1,H-.02,Z+8+j,2.45,.05,.988,0)
 }})
 const maps=[]
 function patterned(color,cloth=false){
  const m=mat(color),c=document.createElement('canvas');c.width=512;c.height=256
  const ctx=c.getContext('2d')
  ctx.fillStyle='#e3cebb';ctx.fillRect(0,0,512,256)
  for(let i=0;i<3500;i++){
   ctx.fillStyle=i%2?'#531c0d20':'#fff5dc27'
   ctx.fillRect(rand()*512,rand()*256,cloth?2:5+rand()*100,.3+rand())
  }
  if(cloth){
   ctx.lineWidth=2;ctx.strokeStyle='#a48263'
   for(let i=0;i<9;i++)for(let j=0;j<5;j++)for(let k=0;k<8;k++){
    const a=k*PI/4
    ctx.beginPath();ctx.ellipse(i*64+11*sin(a),j*64+11*cos(a),5,12,-a,0,tau);ctx.stroke()
   }
  }
  m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;maps.push(m.map);return m
 }
 const grain=patterned(0x8a5a3f),damask=patterned(0xc1513f,true)
 for(let i=0;i<26;i++)box(shell,grain,0,.105,(i-12.5)*.31,12,.058,.307)
 box(shell,red,0,4.08,0,12.2,.32,8.3)
 for(let i=-5;i<=5;i++)box(shell,dark,i,3.86,0,.18,.23,8)
 for(const s of [-1,1]){
  box(shell,cream,6*s,2,0,.18,4,8.1)
  box(shell,red,5.9*s,.55,0,.1,1.1,8)
  for(let j=-2;j<=2;j++)rod(shell,red,[5.89*s,0,j*1.95],[5.89*s,4,j*1.95],.14)
  for(let i=-3;i<=3;i++)if(i||s<0)rod(shell,red,[2*i,0,s*4],[2*i,4.38,s*4],.144)
  for(const h of [.25,.86,3.16,3.66]){
   if(h>3)box(shell,dark,0,h,4,12,.16,.25)
   box(shell,red,0,h,-3.86,12,.12,.18)
  }
 }
 box(shell,cream,0,2,-4,12,4,.18)
 for(let i=-3;i<=3;i++)box(shell,red,i*2,2,-3.86,.145,4,.19)
 // One open bay is the door. The centre window looks onto the flowering courtyard.
 for(let j=-3;j<3;j++){
  if(j===-2)continue
  const x=j*2+1
  box(shell,wood,x,.49,4,2,.98,.17)
  box(shell,red,x,3.58,4,2,.82,.23)
  for(const h of [.86,1,3.14])box(shell,dark,x,h,4,2,.095,.29)
  if(Math.abs(x)>1){
   for(let i=-7;i<=7;i++)box(shell,dark,x+i*.122,2.08,4,.032,2.16,.08)
   for(let i=0;i<8;i++)box(shell,dark,x,1.14+i*.265,4,2,.033,.092)
  }else{
   for(let i=0;i<10;i++)box(shell,red,x+.17*i-.76,2.955,4,.036,.4,.06)
   box(shell,dark,x,2.77,4,2,.055,.12)
  }
 }
 batch(shell)
 box(decor,jade,0,.151,1.01,3.98,.028,3.87)
 for(let i=0;i<3;i++){
  const a=1.94-.06*i
  for(let s of [-1,1]){
   box(decor,gold,a*s,.167,1.01,.014,.005,a*2-.1)
   box(decor,gold,0,.167,1.01+s*(a-.05),a*2,.005,.014)
  }
 }
 box(decor,damask,0,.187,1.88,1.5,.044,1.05)
 // A low lacquered table, rolled paper, bronze footed lamp and hanging gauze.
 box(decor,wood,.39,.624,.99,1.89,.1,.62)
 box(decor,red,.39,.68,.99,1.93,.025,.64)
 box(decor,gold,.39,.65,.99,1.9,.012,.64)
 for(const s of [-1,1])for(const k of [-1,1])box(decor,dark,.39+s*.83,.38,.99+k*.21,.086,.42,.083)
 Shangyang.furnish(kit,decor,maps,{red,dark,gold,cream,jade,paper,wood,bronze,damask,pine})
 const lx=.78,lz=1.03
 for(const [a,b,r,R] of [[.69,.716,.117,.115],[.716,.76,.109,.022],[.76,.959,.019,.02],[.959,1,.046,.127],[1,1.024,.127,.128]])
  rod(decor,bronze,[lx,a,lz],[lx,b,lz],r,R,24)
 ball(decor,gold,lx,.853,lz,.043,.049,.043)
 rod(decor,pine,[lx,1.02,lz],[lx,1.06,lz],.009)
 const flame=ball(room,new T.MeshBasicMaterial({color:0xffe3a0}),lx,1.087,lz,.019,.052,.019)
 const lamp=new T.PointLight(0xffa34d,2.2,5.7,1.83)
 lamp.position.set(lx,1.13,lz);room.add(lamp)
 const lampShadow=ball(room,new T.MeshBasicMaterial({color:0x271308,opacity:.42,transparent:true,depthWrite:false}),-.46,.17,2.14,.76,.002,.61)
 const warm=new T.PointLight(0xffcf8b,0,3.5,1.76)
 pools.add(warm)
 const curtains=[]
 for(const s of [-1,1]){
  const geo=new T.PlaneGeometry(1,1,34,44),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+.5,v=p.getY(i)+.5,w=.14+1.24*(v-.41)**2+.8*(1-v)**7
   p.setXYZ(i,s*(1.94+w*(u-.82)),.24+v*3.53+.031*sin(u*22),3.53+(.05+w*.115)*cos(u*31))
  }
  geo.computeVertexNormals();curtains.push(mesh(room,geo,damask))
  box(decor,gold,s*1.91,1.69,3.54,.224,.086,.235)
  rod(decor,gold,[s*1.87,1.67,3.425],[s*1.81,1.33,3.388],.012)
  rod(decor,red,[s*1.81,1.33,3.388],[s*1.81,1.1,3.388],.021,.055)
 }
 batch(decor)
 const breeze=Shangyang.windowGarden(room,kit,rand)
 const ride=Shangyang.coachwork(pools,kit)
 const lady=Shangyang.courtLady(pools,kit)
 const centre=Shangyang.at(X,Z)
 return {dispose(){maps.forEach(m=>m.dispose());lamp.dispose();warm.dispose()},update(camera,S){
  const t=S.clock,film=S.epoch!=null
  const near=camera.position.distanceTo(centre)<52
  const cues=presets[S.preset].carriage
  const seated=film&&cues&&t>=cues[0]&&t<cues[1]
  decor.visible=near;lamp.visible=flame.visible=lampShadow.visible=near
  for(const curtain of curtains){curtain.visible=near;curtain.rotation.x=.012*sin(t*.9)}
  warm.visible=!!seated
  if(seated){
   warm.position.set(.78,2.48,Shangyang.coach(t)-.79)
   warm.intensity=1.58*S.lamps/100
  }
  ride.update(film&&!!cues,t,seated,cues)
  lady.root.visible=near||seated
  if(seated){
   lady.root.position.set(0,.61,Shangyang.coach(t))
   lady.root.rotation.y=2.75
  }else{
   lady.root.position.set(X,0,Z+1.8)
   lady.root.rotation.y=2.84
  }
  const age=clamp((S.portraitYear-755)/44,0,1)
  if(lady.root.visible)lady.update(t,age)
  const flicker=1+.063*sin(t*13)+.047*sin(t*24.6)
  lamp.intensity=(1.35+1.25*(1-S.sky.daylight))*flicker*S.lamps/100
  flame.scale.y=.053*flicker;flame.rotation.z=.13*sin(t*4)
  breeze(S,near)
 }}
}

Shangyang.windowGarden=(room,{mat,node,rod,ball,box,batch},rand)=>{
 const garden=node(room),tree=node(garden),wood=mat(0x523326)
 const frost=mat(0xe6e9ed)
 const snow=ball(garden,frost,-.9,.035,8,2.1,.11,2.8)
 const tips=[]
 function fork(a,b,r,level){
  // Keep the canopy above the full width of the path to the doorway.
  b[1]=Math.max(b[1],2.74-1.22*Math.max(0,Math.abs(b[0]+3.1)-1.14))
  b[2]=Math.max(5.02,b[2])
  rod(tree,wood,a,b,r,r*.61)
  if(level===0){tips.push(b);return}
  for(let i=0;i<3;i++){
   const angle=rand()*2+i*2.09,len=level*(.22+.15*rand())
   fork(b,[b[0]+len*Math.cos(angle),b[1]+len*(rand()-.42),b[2]+len*Math.sin(angle)],r*.54,level-1)
  }
 }
 rod(tree,wood,[-4.6,0,7.1],[-4.63,1.86,7.25],.22,.135)
 fork([-4.63,1.86,7.25],[-3.54,2.94,7.1],.128,4)
 fork([-4.63,1.86,7.25],[-1.63,2.56,7.4],.088,4)
 batch(tree)
 const leaf=mat(0x6d973e),pink=mat(0xffc6c3)
 const count=tips.length*13,obj=new T.Object3D()
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1,0),leaf,count)
 // Five cupped petals, a carmine throat and a small ochre centre, one instanced draw.
 const positions=[],colors=[],indices=[]
 for(let j=0;j<5;j++){
  const a=j*Math.PI*.4,c=Math.cos(a),s=Math.sin(a),start=positions.length/3
  const point=(x,z,y,col)=>{
   positions.push(x*c-z*s,y,x*s+z*c)
   colors.push(...new T.Color(col).toArray())
  }
  point(.51,0,.04,0xffc1ca)
  for(const [x,z,y] of [[0,0,0],[.27,-.27,.12],[.79,-.34,.26],[1,-.13,.27],[.91,0,.22],[1,.13,.27],[.79,.34,.26],[.27,.27,.12]]){
   point(x,z,y,x<.3?0xcf3d59:0xfff9f0)
  }
  for(let k=0;k<8;k++)indices.push(start,start+k+1,start+(k+1)%8+1)
  point(.19,-.12,.095,0xffce56);point(.19,.12,.095,0xffce56);point(0,0,.24,0xf7ad36)
  indices.push(start+9,start+10,start+11)
 }
 const bloom=new T.BufferGeometry()
 bloom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 bloom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 bloom.setIndex(indices);bloom.computeVertexNormals();pink.vertexColors=true
 const flowers=new T.InstancedMesh(bloom,pink,count)
 for(let i=0;i<count;i++){
  const [x,y,z]=tips[i%tips.length]
  obj.position.set(x+rand()*.42-.21,y+rand()*.27-.13,z+rand()*.4-.2)
  obj.rotation.set(rand()*6,rand()*6,rand()*6)
  obj.scale.set(.043,.016,.105);obj.updateMatrix();leaves.setMatrixAt(i,obj.matrix)
  obj.scale.setScalar(.035+rand()*.043);obj.updateMatrix();flowers.setMatrixAt(i,obj.matrix)
  leaves.setColorAt(i,new T.Color().setScalar(.45+rand()*.8))
  flowers.setColorAt(i,new T.Color(0xff9ba6).lerp(new T.Color(0xfffbf1),rand()))
 }
 garden.add(leaves,flowers)
 const drops=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffe4ce,transparent:true,opacity:.39,depthWrite:false,side:T.DoubleSide}),450)
 const particles=Array.from({length:450},()=>[rand()*8-5,rand()*5,4.38+rand()*4,rand()])
 garden.add(drops)
 return (S,near)=>{
  garden.visible=near
  if(!near)return
  leaves.count=Math.round(count*S.plants.maple)
  leaf.color.setHex(0x66813d).lerp(new T.Color(0xed912d),S.plants.gold)
  flowers.count=Math.round(count*S.plants.peach)
  snow.visible=S.memory.snow>.01; snow.scale.y=.11*Pond.smooth(0,6,S.memory.snow)
  const ice=S.air.temp<1,rain=S.air.rain>.05
  drops.count=rain?Math.round(450*Math.min(1,S.air.rain)):Math.round(S.plants.petals*95)
  drops.material.color.setHex(ice?0xffffff:rain?0xaac4ea:0xffafaf)
  const t=S.clock
  for(let i=0;i<drops.count;i++){
   const [x,y,z,r]=particles[i],fast=rain&&!ice
   const h=((y+t*(.57+r*.6)*(fast?6:1))%5+5)%5
   obj.position.set(x+(fast?.11*h:.44*Math.sin(t+r*30)),5-h,z)
   obj.rotation.set(0,0,fast?.11:t+r*5)
   obj.scale.set(fast?.006:.032,fast?.171:.038,1);obj.updateMatrix()
   drops.setMatrixAt(i,obj.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}

Shangyang.coachwork=(pools,{node,box,mat,ball,rod,ring,curve,batch})=>{
 const red=mat(0x92261b),wood=mat(0x401d12),gold=mat(0xe0a350,.45,.38),silk=mat(0xca6133)
 const glow=new T.MeshBasicMaterial({color:0xffbb6a}),cart=node(pools),cab=node(cart)
 const street=node(pools),wheels=[],doors=[]
 function lantern(g,x,y,z){
  ball(g,glow,x,y,z,.157,.21,.157)
  for(const s of [-1,1])box(g,gold,x,y+s*.205,z,.16,.055,.16)
  rod(g,red,[x,y-.22,z],[x,y-.49,z],.017,.05)
 }
 box(cab,wood,0,.84,0,1.94,.19,2.25)
 box(cab,red,0,1.19,.91,1.76,.66,.09)
 box(cab,silk,0,1.99,.92,1.76,1.04,.07)
 for(let i=-16;i<=16;i++){
  const x=i*.052
  rod(cab,i%3?red:silk,[x,1.41,.87],[x,2.57,.87],.032)
 }
 for(const y of [1.54,2.37,2.42])box(cab,gold,0,y,.825,1.69,.021,.03)
 for(let i=-6;i<=6;i++)ring(cab,gold,.123*i,2.315,.817,.034,.004)
 box(cab,red,0,1.13,-.96,1.75,.38,.07)
 box(cab,wood,0,2.61,0,2.09,.13,2.45)
 box(cab,red,0,2.72,0,1.94,.12,2.24)
 for(const s of [-1,1]){
  const x=s*.86
  box(cab,red,x,1.22,0,.08,.56,1.94)
  for(const y of [.93,1.48,2.48,2.64])box(cab,gold,x*1.06,y,0,.068,.049,2.12)
  for(const d of [-1,1]){
   box(cab,red,x,1.98,.94*d,.1,1.07,.1)
   box(cab,silk,x,2.01,.81*d,.05,1,.225)
   box(cab,gold,x,1.91,.81*d,.09,.066,.24)
   box(cab,gold,0,2.54,d*1.14,2.08,.043,.04)
  }
  lantern(cab,x,2.29,-1.19)
  rod(cab,wood,[s*.51,.8,-.98],[s*.51,1.06,-3.5],.056)
  const wheel=node(cart,s*1.05,.82,.18);wheels.push(wheel)
  for(let i=0;i<9;i++){
   const a=i*Math.PI/9
   box(wheel,wood,0,0,0,.052,.055,1.34).rotation.x=a
  }
  ring(wheel,wood,0,0,0,.655,.062).rotation.y=Math.PI/2
  ring(wheel,gold,0,0,0,.598,.013).rotation.y=Math.PI/2
  ball(wheel,gold,0,0,0,.129,.136,.136);batch(wheel)
  const door=node(pools,s*3.26,.14,Shangyang.gate.z)
  doors.push({door,s})
  box(door,red,-s*1.63,2.43,0,3.26,4.86,.2)
  for(let j=0;j<7;j++){
   const y=.39+.68*j
   for(let k=0;k<6;k++)ball(door,gold,-s*(.33+.52*k),y,-.105,.057,.057,.052)
  }
  for(const y of [.12,4.7])box(door,gold,-s*1.63,y,-.112,3.22,.075,.048)
  ring(door,gold,-s*.55,2,-.22,.16,.028)
  ball(door,gold,-s*.55,2.15,-.14,.127,.122,.106)
  batch(door)
  for(const z of [66,70,74,78,82,94,98,102,106]){
   box(street,red,s*3.72,1.79,z,.094,3.58,.094)
   box(street,gold,s*3.39,3.38,z,.92,.079,.071)
   lantern(street,s*3.12,3.08,z)
  }
 }
 batch(cab);batch(street)
 return {update(film,t,seated,cues){
  cart.visible=!!seated
  street.visible=film&&t>=cues[0]&&t<cues[2]+3
  if(cart.visible){
   cart.position.z=Shangyang.coach(t)
   for(const w of wheels)w.rotation.x=cart.position.z/.717
  }
  for(const {door,s} of doors){
   door.visible=film&&t>=cues[1]&&t<cues[2]+3
   if(door.visible)door.rotation.y=-s*Math.PI*.5*(1-Pond.smooth(cues[2]-6,cues[2],t))
  }
 }}
}

// All fittings join the room's existing static batches, including the five-panel screen.
Shangyang.furnish=(kit,decor,maps,palette)=>{
 const {node,mesh,mat,box,rod,ball,ring}=kit
 const {red,dark,gold,cream,jade,paper,wood,bronze,damask,pine}=palette
 const {sin,cos,PI:pi}=Math,tau=pi*2
 // One continuous ink landscape across five hinged leaves. The artwork is
 // generated once per visit. Texture coordinates turn with each physical leaf.
 const silk=new T.MeshStandardMaterial({color:0xfff7e2,side:T.DoubleSide,roughness:.95})
 const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=640
 const ctx=canvas.getContext('2d')
 let seed=57
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 ctx.fillStyle='#e7cca1';ctx.fillRect(0,0,1600,640)
 ctx.fillStyle='#ab5e43';ctx.beginPath();ctx.arc(1060,164,43,0,tau);ctx.fill()
 for(let layer=0;layer<6;layer++){
  const high=layer===5
  const base=high?662:286+layer*51
  const tint=['#aa9c7f','#898f80','#687e74','#516e65','#38574e','#213935'][layer]
  for(let x=0;x<1600;x++){
   const u=x+layer*312
   const slope=.47+.21*sin(.011*u)+.21*cos(.024*u)+.08*sin(.043*u)+.03*cos(.108*u)
   const island=high?1:1-.93*Math.exp(-((x-990)**2)/102000)
   const peak=base-(high?155:242-layer*20)*slope*island-rand()*5
   const g=ctx.createLinearGradient(0,peak,0,base)
   g.addColorStop(0,tint);g.addColorStop(.85,tint+'48');g.addColorStop(1,tint+'00')
   ctx.fillStyle=g;ctx.fillRect(x,peak,1,base-peak)
   if(rand()<.085){
    ctx.fillStyle=tint+'80';ctx.fillRect(x,peak+rand()*17,1,rand()*58)
   }
   if((high||layer===4)&&rand()>.966){
    const height=9+rand()*(high?63:24)
    ctx.fillStyle=tint;ctx.fillRect(x,peak-height,1.5,height)
    for(let j=0;j<15;j++){
     const dy=rand()*height*.75,w=2+dy*.27
     ctx.fillRect(x-w+rand()*4,peak-height+dy,1.7*w,2+rand()*3)
    }
   }
  }
 }
 for(let i=0;i<740;i++){
  ctx.fillStyle=i%2?'#774a252a':'#fff7db45'
  ctx.fillRect(rand()*1600,435+rand()*124,rand()*65,1)
 }
 for(let i=0;i<39000;i++){
  ctx.fillStyle=i%2?'#fff3cc25':'#543c2721'
  ctx.fillRect(rand()*1600,rand()*640,rand()*3,1)
 }
 silk.map=new T.CanvasTexture(canvas);silk.map.colorSpace=T.SRGBColorSpace;silk.map.anisotropy=4;maps.push(silk.map)
 for(let i=-2;i<=2;i++){
  const panel=node(decor,-4.2,0,i*1.18);panel.rotation.y=i%2?.23:-.23
  box(panel,jade,0,1.4,0,.11,2.6,1.21)
  box(panel,paper,.059,1.55,0,.012,2.09,1.11)
  const sheet=new T.PlaneGeometry(1.044,1.98),uv=sheet.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+2-i)/5)
  mesh(panel,sheet,silk,.069,1.55,0).rotation.y=pi/2
  for(const z of [-.55,.55])box(panel,gold,.076,1.54,z,.021,2.12,.018)
  for(const y of [.49,2.61])box(panel,gold,.076,y,0,.021,.023,1.13)
  for(let j=0;j<8;j++)box(panel,dark,.09,.31,j*.135-.49,.02,.31,.026)
 }
 // Writing implements, inkstone and the bronze mirror on a separate stand.
 const celadon=mat(0x7dafa1,.32),ink=mat(0x292122,.42),ochre=mat(0xb78850)
 function vessel(g,m,x,y,z,h,r){
  const profile=[[0,.63],[.07,.64],[.15,.75],[.38,1],[.59,.83],[.72,.4],[.9,.31],[.97,.44],[1,.43],[1,.31],[.85,.23],[.81,.02]]
  const geo=new T.LatheGeometry(profile.map(([v,w])=>new T.Vector2(w*r,v*h)),28)
  mesh(g,geo,m,x,y,z)
 }
 function cabinet(g,x,z,w){
  const shelf=node(g,x,.14,z)
  for(const s of [-1,1])for(const k of [-1,1])box(shelf,dark,s*(w*.5-.09),.36,k*.31,.092,.72,.086)
  box(shelf,red,0,.737,0,w+.04,.095,.81)
  box(shelf,gold,0,.71,0,w+.053,.012,.82)
  box(shelf,wood,0,.43,0,w-.15,.5,.68)
  for(let j=-1;j<=1;j++){
   const a=(w-.17)/3
   box(shelf,dark,j*a,.45,.352,a-.022,.45,.041)
   box(shelf,red,j*a,.45,.377,a-.088,.38,.026)
   ball(shelf,bronze,j*a,.48,.405,.06,.06,.02)
   ring(shelf,gold,j*a,.435,.43,.049,.008)
  }
  return shelf
 }
 const stand=cabinet(decor,1,-3.34,2.91)
 box(stand,dark,0,.87,0,.68,.16,.34)
 for(const s of [-1,1])rod(stand,bronze,[s*.239,.91,0],[s*.381,1.38,0],.027)
 rod(stand,bronze,[0,1.36,-.027],[0,1.36,.027],.38,.38,52)
 ring(stand,gold,0,1.36,.037,.368,.021)
 ring(stand,bronze,0,1.36,.036,.277,.017)
 for(let j=0;j<18;j++){
  const a=j*tau/18
  ball(stand,gold,.327*cos(a),1.36+.327*sin(a),.052,.009,.009,.008)
 }
 vessel(stand,celadon,-.91,.79,0,.47,.16)
 for(let i=0;i<2;i++){
  box(stand,red,.93,.868+i*.15,0,.53,.139,.376)
  box(stand,gold,.93,.918+i*.15,0,.542,.014,.385)
 }
 const side=cabinet(decor,5.41,1,3.28);side.rotation.y=-pi/2
 vessel(side,celadon,.77,.79,0,.66,.226)
 vessel(side,cream,.25,.79,.07,.36,.13)
 for(const x of [-3,3,5]){
  box(decor,jade,x,2.09,-3.775,1.12,2.04,.035)
  for(const s of [-1,1])rod(decor,gold,[x-.625,2.09+s*1.02,-3.76],[x+.625,2.09+s*1.02,-3.76],.024)
  const cloth=new T.PlaneGeometry(.944,1.67),uv=cloth.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+(x===5?4:x===3?3:1))/5)
  mesh(decor,cloth,silk,x,2.09,-3.747)
 }
 for(const s of [-1,1]){
  // Draped valance and tassels.
  box(decor,damask,3*s,3.54,3.793,5.95,.48,.087)
  for(let j=0;j<30;j++){
   const x=s*(j+.5)*.2
   rod(decor,bronze,[x,3.3,3.708],[x,3.24,3.708],.01,.024)
  }
 }
 for(let i=-1;i<=1;i++){
  const z=1.079+i*.091
  rod(decor,paper,[-.43,.733,z],[-.094,.733,z],.039)
  rod(decor,ochre,[-.45,.733,z],[-.08,.733,z],.015)
  rod(decor,red,[-.275,.733,z],[-.24,.733,z],.041)
 }
 // Shallow gold inlay and soft contact darkening, baked into the lacquer.
 const painted=(w,h,x,y,z,width,depth,paint)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'))
  const m=mat(0xffffff,.61)
  m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;maps.push(m.map)
  mesh(decor,new T.PlaneGeometry(width,depth),m,x,y,z).rotation.x=-pi/2
 }
 painted(1024,340,.39,.693,.99,1.925,.636,p=>{
  p.fillStyle='#76241d';p.fillRect(0,0,1024,340)
  for(let i=0;i<2700;i++){
   p.fillStyle=i%2?'#fee2aa17':'#20060b1e'
   p.fillRect(rand()*1024,rand()*340,rand()*86,.56)
  }
  for(const i of [6,10,21]){
   p.strokeStyle=i===10?'#321911':'#cca361';p.lineWidth=i===10?4:1.6
   p.strokeRect(i,i,1024-i*2,340-i*2)
  }
  for(let i=0;i<110;i++)for(const y of [16,324]){
   p.fillStyle='#c28e50';p.fillRect(21+9*i,y,3,2)
  }
  for(const [x,z,w,h] of [[1.13,1.185,.116,.1],[1.099,.911,.181,.196],[.78,1.03,.179,.172],[-.27,1.08,.303,.226],[.225,1.03,.41,.274]]){
   p.save();p.translate(512+(x-.39)*531,170+(z-.99)*534);p.scale(w*530,h*530)
   const shade=p.createRadialGradient(0,0,.37,0,0,1)
   shade.addColorStop(0,'#150806e0');shade.addColorStop(1,'#15080600')
   p.fillStyle=shade;p.fillRect(-1,-1,2,2);p.restore()
  }
 })
 box(decor,paper,.225,.696,1.03,.483,.004,.339)
 painted(768,540,.225,.6984,1.03,.482,.338,p=>{
  p.fillStyle='#f3dcad';p.fillRect(0,0,768,540)
  for(let i=0;i<5400;i++){
   p.fillStyle='#a0663025';p.fillRect(rand()*768,rand()*540,7*rand(),1)
  }
  p.strokeStyle='#b76f4366';p.lineWidth=2
  p.strokeRect(28,29,712,482)
  for(let x=48;x<730;x+=60){p.beginPath();p.moveTo(x,34);p.lineTo(x,501);p.stroke()}
  p.fillStyle='#473025';p.font='42px KaiTi,STKaiti,serif';p.textAlign='center'
  const lines=['宿空房秋夜長','夜長無寐天不明','耿耿殘燈背壁影','蕭蕭暗雨打窗聲']
  lines.forEach((line,i)=>[...line].forEach((c,j)=>p.fillText(c,678-i*60+rand()*3,92+j*54+rand()*4)))
 })
 painted(768,768,0,.166,1.01,3.82,3.76,p=>{
  p.fillStyle='#234a48';p.fillRect(0,0,768,768)
  for(let i=0;i<768;i+=3){
   p.fillStyle='#14231e40';p.fillRect(i,0,1,768);p.fillRect(0,i,768,1)
  }
  for(let a=0;a<4;a++){
   p.fillStyle='#984539';p.fillRect(8,8,752,40)
   p.fillStyle='#c19458';p.fillRect(8,8,752,2);p.fillRect(8,46,752,2)
   for(let i=0;i<22;i++){
    p.save();p.translate(29+i*34,28);p.fillStyle='#e5be80'
    for(let j=0;j<6;j++){p.rotate(pi/3);p.beginPath();p.ellipse(8,0,6,2.9,0,0,tau);p.fill()}
    p.restore()
   }
   p.translate(768,0);p.rotate(pi/2)
  }
 })
 box(decor,ink,1.099,.713,.911,.18,.038,.242)
 ball(decor,pine,1.1,.736,.927,.069,.006,.081)
 rod(decor,ochre,[-.27,.709,.776],[.147,.709,.788],.009)
 rod(decor,ink,[.147,.709,.788],[.198,.708,.79],.009,.001)
 vessel(decor,celadon,1.13,.693,1.185,.154,.086)
 // Pierced apron under the low table and repeated inlay along its outer edge.
 for(const s of [-1,1]){
  box(decor,dark,.39,.532,.99+s*.232,1.731,.081,.04)
  for(let i=-8;i<=8;i++)ring(decor,gold,.39+i*.095,.53,.99+s*.256,.021,.004)
 }
}
