const D=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t
const c=Math.cos(6.45*D),s=Math.sin(6.45*D)
const world=(u,v)=>[u*c+v*s,v*c-u*s],local=(x,z)=>[x*c-z*s,z*c+x*s]
const peaks=[{name:'少室山',x:44070,z:20940,y:1489,base:500},{name:'太室山',x:53670,z:17010,y:1472,base:500}]
const river=u=>-0.105*u-340*Math.tanh((u/1050)**3)+670*Math.tanh((u/2700)**3)-220*Math.sin(u/1090)**3
const width=u=>98+60*(1-Math.exp(-u*u/480000))+25*Math.sin(u/800)
// Keep the reserved garden lots and their trees on the same ward plan.
const wards=(()=>{
 const rows=[]
 for(let i=-4;i<9;i++)for(let j=-6;j<7;j++){
  let u=(i+.5)*548+(i>=0?50:-50),v=(j+.5)*516
  if(u<-1038&&v<1400||u<1160&&j<0||Math.abs(v-river(u))<width(u)+230)continue
  rows.push({u,v,pattern:(i*137+j*47)&7})
 }
 return rows
})()
const gardenPlot=(a,b,k)=>((a*37+b*17+a*b*3+k*31)&15)===0||k===1&&a===3||k===4&&b===-2
function dem(x,z){
 let a=clamp((x+18000)/30,0,2999.99999),b=clamp((z+24000)/30,0,2199.99999),i=Math.floor(b)*3001+Math.floor(a)
 return mix(mix(data[i],data[i+1],a%1),mix(data[i+3001],data[i+3002],a%1),b%1)
}
function ground(x,z){
 let h=Longmen.height(x,z,dem(x,z))
 if(x<-6500||x>6700||Math.abs(z)>4500)return h
 let [u,v]=local(x,z),a=Math.abs(v-river(u))-width(u)
 let blend=clamp((Math.max(Math.abs(u-1000)-4500,Math.abs(v)-3350))/700,0,1)
 let flat=133.5+Math.max(0,Math.abs(v)-220)*(v<0?.008:.0016)-u*.00065
 if(a<8)flat=mix(125.4,flat,clamp((a+5)/13,0,1))
 return mix(flat,Math.max(h,flat-4),blend)
}
function floorAt(x,z,city=true){
 let [u,v]=local(x,z)
 return city&&Math.abs(u)<10&&Math.abs(v)<115?133.55:Math.max(ground(x,z),Math.abs(u)<5600&&Math.abs(v-river(u))<width(u)+2?127.5:0)
}
function terrain(scene,material,profile){
 let tiles=[]
 function tile(x,z,step){
  if(step===15 && profile?.tile && Math.abs(x+1500)<1600 && Math.abs(z+1500)<1600)return profile.tile(x,z,scene,material)
  if(step===3)return gorgeTile(x,z,scene,material)
  let n=3000/step,m=n+1,p=[],idx=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   let X=x+i*step,Z=z+j*step,k=j*m+i
   p.push(X,ground(X,Z),Z)
   if(i*j)idx.push(k-m-1,k-1,k,k-m-1,k,k-m)
  }
  for(let f of [i=>i,i=>n*m+i,i=>m*i,i=>m*i+n]){
   for(let i=0;i<=n;i++){
    let a=f(i),b=p.length/3;p.push(p[a*3],p[a*3+1],p[a*3+2],p[a*3],p[a*3+1]-Math.max(22,step*.65),p[a*3+2])
    if(i)idx.push(b-2,b,b+1,b+1,b-1,b-2)
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  const uv=[];for(let i=0;i<p.length;i+=3)uv.push(p[i+2],100)
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
  let obj=new T.Mesh(g,material);obj.userData.terrain=true;scene.add(obj);return obj
 }
 for(let z=-24000;z<42000;z+=3000)for(let x=-18000;x<72000;x+=3000)tiles.push({x,z})
 let px=-1e6,pz=-1e6
 return (X,Z)=>{
  if(Math.hypot(X-px,Z-pz)<850)return
  px=X;pz=Z
  for(let t of tiles){
   let {x,z}=t,d=Math.hypot(x+1500-X,z+1500-Z)
   let step=x===0&&(z===9000||z===12000)&&d<4650?3:(Math.abs(x+1500)<1600&&Math.abs(z+1500)<1600&&Math.abs(Z)<6200?15:
    d<4700||(x>=39000&&x<60000&&z>=12000&&z<24000)?30:
    d<11000||x>=27000&&x<63000&&z>=9000&&z<=27000?60:
    d<20500?120:300)
   if(step===t.step)continue
   if(t.o){scene.remove(t.o);t.o.traverse(m=>m.geometry?.dispose())}
   t.o=tile(x,z,step);t.step=step
  }
 }
}
const drop=(d,curved)=>Number(curved)*d*d/12742000
function build(city,mat,profile){
 const project=profile?.project||(profile?.construct?((x,z)=>[x,z]):world)
 let lights=city.userData.lights=[]
 let seed=806,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let p=[],a=[],items=[],item,kind='建筑'
 const set=(name,x,z,y,base)=>{let [X,Z]=project(x,z);item={name,x:X,z:Z,y,base,skip:profile?.omit?.(name,x,z)}}
 function flush(){
  if(!p.length)return
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(a,2));g.computeVertexNormals();g.computeBoundingSphere()
  let mesh=new T.Mesh(g,mat);mesh.userData={kind,groups:items};city.add(mesh)
  p=[];items=[];a=[];item=null
 }
 function tri(A,B,C,m=0,t=1){
  if(item?.skip)return
  for(let v of [A,B,C]){let [x,z]=project(v[0],v[2]);p.push(x,v[1],z);a.push(m,t)}
  items.push(item)
 }
 function quad(A,B,C,E,m,t){tri(A,B,C,m,t);tri(C,E,A,m,t)}
 function box(x,y,z,w,h,d,m=0,t=1,topOnly=false){
  let A=[x-w/2,y,z-d/2],B=[x+w/2,y,z-d/2],C=[x+w/2,y,z+d/2],E=[x-w/2,y,z+d/2]
  let [U,V,W,H]=[A,B,C,E].map(([i,j,k])=>[i,j+h,k])
  quad(U,H,W,V,m,t);if(topOnly)return
  quad(A,U,V,B,m,t);quad(C,W,H,E,m,t);quad(E,H,U,A,m,t);quad(B,V,W,C,m,t);quad(A,B,C,E,m,t)
 }
 function beam(A,B,r,R,m=3,n=5,t=1){
  let x=new T.Vector3(...A),y=new T.Vector3(...B),v=y.clone().sub(x).normalize(),u=v.clone().cross(Math.abs(v.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),w=v.clone().cross(u)
  let last,bottom
  for(let i=0;i<=n;i++){
   let k=i*2*Math.PI/n,dr=u.clone().multiplyScalar(Math.cos(k)).addScaledVector(w,Math.sin(k))
   let b=x.clone().addScaledVector(dr,r).toArray(),h=y.clone().addScaledVector(dr,R).toArray()
   if(i)quad(bottom,b,h,last,m,t)
   last=h;bottom=b
  }
 }
 function roof(x,y,z,w,d,h,detail=false,t=1){
  if(!detail&&d>w){
   const r=d*.5-w*.36
   for(const j of [-1,1]){
    quad([x+j*w/2,y,z-d/2],[x+j*w/2,y,z+d/2],[x,y+h,z+r],[x,y+h,z-r],2,t)
    tri([x-w/2,y,z+j*d/2],[x+w/2,y,z+j*d/2],[x,y+h,z+j*r],2,t)
   }
   return
  }
  let l=Math.max(.1,w/2-d*.36),n=detail==='bank'?5:detail?8:1,k=detail==='bank'?2:detail?4:1
  for(let sign of [-1,1]){
   for(let side=0;side<2;side++){
    function pt(i,j){
     let f=j/k,b=i/n*2-1,W=w/2*(1-f)+l*f,Z=d/2*(1-f)
     return [x+(side?sign*W:b*W),y+h*(.66*f+.34*f*f+.095*Math.pow(b,4)*(1-f)),z+(side?b*Z:sign*Z)]
    }
    for(let i=0;i<n;i++){
     for(let j=0;j<k;j++)quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),2,t)
     if(detail){
      let b=pt(i,0),e=pt(i+1,0);beam(b,e,.115,.115,3,5)
      for(let ii=0;ii<6;ii++){
       let v=i+ii/6,edge=pt(v,0),end=pt(v,1)
       let U=edge.map((a,i)=>a+(a-end[i])*.073),V=edge.map((a,i)=>a+(end[i]-a)*.61)
       U[1]-=.064;V[1]-=.16
       beam(U,V,.064,.079,3,4,1.48)
       for(let jj=0;jj<k;jj++)beam(pt(v,jj),pt(v,jj+1),.065,.049,2,5,1.28)
       if(detail==='bank')continue
       // Solid tile-end discs below the rolls on each roof slope.
       let outer=U.slice();outer[side?0:2]+=sign*.14;outer[1]+=.061
       beam(edge,outer,.084,.09,2,7,1.35)
       let cap=outer.slice();cap[side?0:2]+=sign*.006
       for(let f=0;f<7;f++){
        const rim=q=>{let p=cap.slice();p[1]+=Math.cos(q)*.089;p[side?2:0]+=Math.sin(q)*.089;return p}
        tri(rim(f*2*Math.PI/7),rim((f+1)*2*Math.PI/7),cap,2,1.44)
       }
      }
     }
    }
   }
   if(detail){beam([x+sign*l,y+h,z],[x+sign*(l+.27),y+h+.65,z],.22,.10,2,6)
    for(let side of [-1,1])for(let j=0;j<k;j++){
     let end=f=>[x+sign*(l*f+(1-f)*w/2),y+h*(.66*f+.34*f*f+.095*(1-f)),z+side*d/2*(1-f)]
     beam(end(j/k),end((j+1)/k),.118,.118,2,5,1.26)
    }
   }
  }
  if(detail)box(x,y+h-.06,z,l*2+.36,.27,.38,2,1.28)
 }
 function hall(x,z,w,d,floors,name,detail=true,base=ground(...world(x,z))){
  const before=city.children.length
  let h=4.45,top=base+.9+floors*(h+1.42)+d*.31
  set(name,x,z,top,base)
  box(x,base-1.5,z,w+3,2.4,d+3,0,.86)
  let y=base+.9
  for(let i=0;i<floors;i++){
   let W=w-i*1.5,Z=d-i*.95
   box(x,y,z,W-2.1,h+.15,Z-1.8,1,.84)
   box(x,y+h-.45,z,W+1.45,.55,Z+1.45,3,1.36)
   if(detail){
    if(!i){
     box(x,y-.83,z,W+3.32,.18,Z+3.32,0,.76)
     box(x,y-.31,z,W+3.23,.16,Z+3.23,0,1.02)
     for(let sign of [-1,1])for(let j=0;j<13;j++)
      box(x+(W+3)*((j+.5)/13-.5),y-.65,z+sign*(Z+3)/2,(W+3)/13-.013,.332,.055,0,.76+.13*Math.cos(j*2.7))
    }
    box(x,y-.17,z,W+2.28,.22,Z+2.22,0,1.05)
    box(x,y+h-.69,z,W+1.15,.22,Z+1.12,3,1.19)
    box(x,y+h-.28,z,W+3.43,.27,Z+3.19,3,1.48)
    if(!i)for(let side of [-1,1])for(let k=0;k<5;k++)box(x,y-.9+k*.17,z+side*(Z/2+3.2-k*.38),6.3,.18,.64,0,1)
   }
   for(let s of [-1,1]){
    for(let j=0;j<=6;j++){
     let u=x+(j/6-.5)*W
     if(detail){
      beam([u,y,z+s*Z/2],[u,y+h,z+s*Z/2],.229,.174,3,10,1.37)
      let front=z+s*Z/2
      box(u,y,front,.82,.13,.82,0,1.12)
      for(const [dy,a,b] of [[.13,.39,.32],[.19,.32,.36],[.25,.36,.245]])
       beam([u,y+dy,front],[u,y+dy+.064,front],a,b,0,12,1.18)
      // Superposed bearing blocks and paired projecting arms at the column head.
      box(u,y+h-1.24,front,.55,.24,.57,3,1.08)
      for(let tier=0;tier<2;tier++){
       const cy=y+h-1.02+tier*.32,cz=front+s*(.28+tier*.42),reach=.48+.21*tier
       box(u,cy,cz,reach*2,.15,.23,3,1.46)
       box(u,cy-.025,cz,.245,.195,1.02+tier*.44,3,.87)
       for(let sign of [-1,1]){
        beam([u+sign*reach*.5,cy+.04,cz],[u+sign*(reach+.12),cy+.205,cz],.117,.12,3,4,1.56)
        box(u+sign*reach,cy+.16,cz,.325,.135,.335,3,.87)
       }
      }
      for(let k of [-1,1])beam([u,y+h-1.15,z+s*Z/2],[u+k*.73,y+h-.46,z+s*(Z/2+.5)],.143,.166,3,4,1.29)
     }else box(u,y,z+s*Z/2,.36,h,.36,3,1.35)
     if(detail){
      box(u,y+h-.85,z+s*Z/2,.69,.32,1.55,3,1.65)
      box(u,y+h-.55,z+s*Z/2,1.35,.28,2.35,3)
     }
     if(j>0&&j<6){
      let lit=rand()<.17
      let lum=lit?.48+rand()*.5:.55
      box(u,y+1,z+s*(Z/2-.88),W/8,2,.12,lit?4:3,lum)
      if(detail){
       for(let q of [1,1.43,2,2.57,3])box(u,y+q,z+s*(Z/2-.78),W/8+.13,.063,.11,3)
       if(lit){
        let [X,Z0]=world(u,z+s*(Z/2-.36))
        lights.push(new T.Vector4(X,y+2,Z0,lum))
       }
      }
      if(detail)for(let k=-4;k<=4;k++)box(u+k*W/82,y+1,z+s*(Z/2-.8),.06,2,.07,3)
     }
    }
    for(let j=-1;j<=1;j++)box(x+s*W/2,y,z+j*Z/4,.35,h,.35,3)
    if(i){
     for(let height of [.11,.42,.975]){
      box(x,y+height,z+s*(Z/2+.6),W+1.6,.125,.16,3,1.4)
      box(x+s*(W/2+.72),y+height,z,.18,.125,Z+1.35,3,1.4)
     }
     for(let q=-7;q<=7;q++)box(x+q*(W+1.44)/14,y,z+s*(Z/2+.6),.126,1.18,.14,3,1.31)
     for(let q=-4;q<=4;q++)box(x+s*(W/2+.72),y,z+q*(Z+1.2)/8,.14,1.18,.126,3,1.31)
    }
   }
   roof(x,y+h,z,W+4.6,Z+4,i===floors-1?d*.31:2.8,detail)
   if(i+1<floors)box(x,y+h,z,W-1,1.8,Z-.8,3)
   y+=h+1.42
  }
  flush()
  if(detail&&city.children.length>before&&city.children.at(-1).userData.groups[0]?.name===name){
   const near=city.children.at(-1),save=seed
   hall(x,z,w,d,floors,name,false,base)
   seed=save
   const far=city.children.at(-1)
   near.userData.alternate=far
   far.visible=false
  }
 }
 if(profile?.construct){
  profile.construct({set,flush,box,tri,quad,beam,roof,hall,rand})
  flush()
  for(const m of city.children)m.castShadow=m.receiveShadow=true
  return
 }
 profile?.landmarks?.(hall)
 const Y=133.55
 kind='桥体'
 set('天津桥',0,0,Y,127.5)
 box(0,Y-1.2,0,20,1.15,220,0,.7)
 for(let i=-16;i<=16;i++){
  let z=i*6.6
  box(0,125,z,19,7.4,1.7,0,.68)
  for(let s of [-1,1]){
   let A=[s*9.5,125,z-.85],B=[s*9.5,125,z+.85],C=[s*11.3,125,z]
   for(let [a,b] of [[A,C],[C,B]])quad(a,b,[b[0],132.3,b[2]],[a[0],132.3,a[2]],0,.82)
  }
 }
 for(let i=-110;i<110;i++)for(let j=-5;j<5;j++)box(j*2+1,Y-.06,i+.5,1.987,.06,.987,0,.82+rand()*.18,true)
 // Chamfered stone courses, recessed rails and bud-shaped carved finials.
 function ring(x,z,y,r,cut=.16){
  let d=r*(1-cut)
  return [[r,d],[d,r],[-d,r],[-r,d],[-r,-d],[-d,-r],[d,-r],[r,-d]].map(([u,v])=>[x+u,Y+y,z+v])
 }
 function pier(x,z,rows){
  let prev
  for(let [y,r,t] of rows){
   let row=ring(x,z,y,r)
   if(prev)for(let j=0;j<8;j++)quad(prev[j],row[j],row[(j+1)%8],prev[(j+1)%8],0,t)
   prev=row
  }
 }
 function hand(x,z,w,d,top,shade){
  let v=[[w,top-.17],[w+.017,top-.14],[w,top-.113],[w+.002,top-.049],[w-.015,top-.02],[w-.047,top-.004],[0,top]]
  for(let side of [-1,1])for(let j=1;j<v.length;j++){
   let q=(k,t)=>[x+side*v[k][0],Y+v[k][1],z+t*d/2]
   quad(q(j-1,-1),q(j-1,1),q(j,1),q(j,-1),0,shade*(j===2?.7:1))
  }
 }
 function lotus(x,z,full){
  let n=full?32:12,prev
  for(let [height,r,lobe,t] of [[1.113,.16,0,.77],[1.151,.105,0,.81],[1.173,.096,0,1],[1.192,.121,.012,.95],[1.244,.143,.027,.94],[1.293,.124,.022,1],[1.342,.078,.009,1.03],[1.387,.008,0,1.02],[1.39,0,0,1.05]]){
   let row=[]
   for(let j=0;j<n;j++){
    let a=j*Math.PI*2/n,k=Math.pow(.5+.5*Math.cos(8*a),.53),w=r+lobe*k
    row.push([x+w*Math.cos(a),Y+height+lobe*.46*k,z+w*Math.sin(a)])
   }
   if(prev)for(let j=0;j<n;j++)quad(prev[j],row[j],row[(j+1)%n],prev[(j+1)%n],0,t)
   prev=row
  }
 }
 flush()
 for(let s of [-1,1]){
  let x=9.78*s
  for(let i=-44;i<=44;i++){
   let z=i*2.5
   set('天津桥石栏',x,z,Y+1.39,Y)
   let full=s===1&&Math.abs(z-61)<22
   pier(x,z,[[.02,.221,1],[.193,.221,.8],[.211,.183,.87],[.272,.178,.92],[.308,.143,.92],[.922,.143,.98],[.944,.157,.9],[.96,.15,.85],[.993,.17,1],[1.014,.194,.80],[1.07,.194,.97],[1.089,.206,1.18],[1.114,.189,1.1],[1.128,.106,1.02]])
   lotus(x,z,full)
   if(i!==44){
    box(x,Y,z+1.25,.42,.161,2.51,0,.81)
    hand(x,z+1.25,.109,2.29,1.012,1.07)
    hand(x,z+1.25,.096,2.24,.427,.85)
    for(let a of [.75,1.75]){
     box(x,Y+.405,z+a,.122,.461,.12,0,.88)
     box(x,Y+.77,z+a,.167,.085,.23,0,1)
     box(x,Y+.42,z+a,.15,.071,.19,0,1)
    }
   }
   if(i%6===0)flush()
  }
  flush()
 }
 kind='建筑'
 for(let s of [-1,1])for(let l of [-1,1])hall(s*21,l*126,16,11,2,'桥头楼阁')
 for(let [x,z,w,d,f,name] of [[0,-1285,52,18,2,'应天门'],[0,-460,40,14,2,'端门'],[2240,3634,38,14,2,'长夏门'],[-1080,3634,30,12,2,'厚载门'],[0,-1740,57,35,2,'宫城正殿'],[356,145,24,13,2,'临水楼阁'],[177,126,17,10,1,'河畔堂屋'],[108,143,21,12,1,'河畔堂屋'],[-121,161,19,13,2,'临水楼阁'],[590,120,19,13,3,'坊中楼阁'],[815,50,23,14,2,'坊中楼阁']])hall(x,z,w,d,f,name,Math.abs(z)<300)
 // Three passable gate bays above the continuous imperial avenue.
 const gateY=ground(...world(0,3634))
 set('定鼎门',0,3634,gateY+8,gateY)
 for(const sign of [-1,1]){
  box(18.5*sign,gateY-2,3634,12,10,17,1,.8)
  box(6.6*sign,gateY-2,3634,4,10,17,1,.88)
  for(const side of [-1,1])for(const u of [4.8,8.4,12.7,19,23])
   beam([u*sign,gateY,3634+side*8.6],[u*sign,gateY+7,3634+side*8.6],.33,.29,3,8)
 }
 box(0,gateY+6.6,3634,48,1.8,17.5,3)
 box(0,gateY+8,3634,49,1.2,18.4,0)
 flush()
 hall(0,3634,41,14,2,'定鼎门城楼','bank',gateY+9)
 // Clip the entire wall run against the wet footprint, including the tile cap
 // and enough space on the north bank to ride past the western rampart.
 function wall(x,z,X,Z,h,name,w=3){
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
  const ward=name==='里坊围墙',cap=ward?.25:.44
  function dry(t){
   const u=x+t*dx,v=z+t*dz,offset=v-river(u),d=offset-width(u)
   const reserve=offset<0&&u<0&&u>=-1820?40:12
   if(Math.abs(offset)-width(u)<reserve+w*.8)return false
   if(u>42&&u<1010&&d>0&&d<Pond.far(u)+16)return false
   return true
  }
  function course(a,b,y,rise,r,material,tint){
   const pt=(t,k,Y)=>[x+dx*t-dz*k*r,Y,z+dz*t+dx*k*r]
   const A=pt(a,-1,y),B=pt(a,1,y),C=pt(b,1,y),E=pt(b,-1,y)
   const P=pt(a,-1,y+rise),Q=pt(a,1,y+rise),R=pt(b,1,y+rise),L=pt(b,-1,y+rise)
   quad(P,Q,R,L,material,tint);quad(A,B,Q,P,material,tint);quad(B,C,R,Q,material,tint)
   quad(C,E,L,R,material,tint);quad(E,A,P,L,material,tint)
  }
  let start=null
  const n=Math.ceil(length/3)
  for(let i=0;i<=n;i++){
   const t=length*i/n
   if(i<n&&dry(t)&&dry(length*(i+1)/n)){
    if(start===null)start=t
    if(t-start<54)continue
   }
   if(start===null)continue
   const mid=(start+t)/2,u=x+dx*mid,v=z+dz*mid,y=ground(...world(u,v))
   set(name,u,v,y+h,y)
   course(start,t,y-2,h+2,w/2,1,ward?.92:.74)
   course(start,t,y+h,cap,w/2+.31,2,1)
   start=i<n&&dry(t)&&dry(length*(i+1)/n)?t:null
  }
  if(!ward)flush()
 }
 for(let [x,z,X,Z] of [[-2190,3634,-1105,3634],[-1055,3634,-25,3634],[25,3634,2215,3634],[2265,3634,5100,3634],[5100,3634,5100,-3678],[5100,-3678,-1038,-3240],[-1038,-3240,-1038,-400],[-2190,3634,-2190,2000],[-2190,2000,-1038,-400]])wall(x,z,X,Z,7,'外郭城墙',9)
 for(let z of [-1285,-460,-2330])for(let s of [-1,1])wall(s*32,z,s*1020,z,7,'宫城与皇城',7)
 for(let x of [-565,565,1040])wall(x,-2330,x,-460,7,'内城垣',7)
 for(const {u,v,pattern} of wards){
  for(let s of [-1,1])for(let b of [-1,1]){
   wall(u+s*258,v+b*12,u+s*258,v+b*246,3.3,'里坊围墙',2.4)
   wall(u+b*12,v+s*245,u+b*258,v+s*245,3.3,'里坊围墙',2.4)
  }
  // Shared ward axes, different plot depths, side wings and garden clearings.
  for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){
   if(!a||!b||rand()<.11)continue
   const lot=(a*103+b*97+pattern*23)&15
   let x=u+a*56+rand()*12-6,z=v+b*43+rand()*7-3
   if(gardenPlot(a,b,pattern))continue
   if(Math.abs(z-river(x))<width(x)+30)continue
   let base=ground(...world(x,z)),h=3.1+rand()*2.5,w=13+rand()*17,d=8+rand()*6
   if(lot===3||lot===8){h+=3.45;w+=6}
   set('坊内宅院',x,z,base+h+3,base)
   box(x,base-1,z,w,h+1,d,1,.6+rand()*.36)
   roof(x,base+h,z,w+3,d+3,3,false,.7+rand()*.6)
   if(lot%4===0||lot===6||lot===13){
    const side=a<0?1:-1
    box(x+side*(w/2+4),base-.25,z+3,4,3.6,19,1,.82)
    roof(x+side*(w/2+4),base+3.35,z+3,5,20,1.6)
    box(x,base-.25,z+14,w+12,2,.6,1)
    if(lot===6||lot===13)roof(x,base+1.75,z+14,w+12,1.1,.38)
   }else if(lot===3||lot===8){
    roof(x,base+h-3.2,z,w+4,d+4,1.48)
   }
   // Dense mixed frontage near the bridge, more open lots at the outskirts.
   if(Math.abs(u)<1600&&Math.abs(v)<1800&&lot!==5){
    const split=lot%3===1,rear=z-15
    if(split||lot===3){
     box(x,base-.3,rear,w*.86,3.55,5,1,.76)
     roof(x,base+3.25,rear,w*.86+2,6.5,1.75,false,.83)
    }
    const extent=Math.min(22,w/2+6)
    for(const side of [-1,1]){
     if(!split&&side===(a<0?1:-1)&&(lot%4===0||lot===6||lot===13))continue
     const px=x+side*extent
     box(px,base-.3,z,.63,2.45,31,1,.82)
     box(px,base+2.15,z,.85,.23,31,2)
    }
    if(lot%4!==0&&lot!==6&&lot!==13){
     if(lot%2===1){
      box(x,base-.3,z+14,10,3.39,4,1,.79)
      roof(x,base+3.09,z+14,12,5.5,1.9)
     }
     for(const side of [-1,1])box(x+side*(extent+3)/2,base-.3,z+15,extent-3,2.35,.68,1)
    }
   }
   if(rand()<.06)box(x,base+1,z-d/2-.02,2,1.5,.05,4,.5)
  }
  flush()
 }
 for(let s of [-1,1])for(let i=-29;i<=58;i++){
  let u=i*74+rand()*14,v=river(u)+s*(width(u)+55+rand()*45)
  if(Math.abs(u)<90||s>0&&u>0&&u<210)continue
  let y=ground(...world(u,v))
  const w=18+7*((i+31)%4),h=i%5===0?8.8:4.15+.7*((i+30)%3)
  set('临河院落',u,v,y+h+3.5,y)
  box(u,y-1,v,w,h+1,14,1,.73+.07*((i+30)%3))
  roof(u,y+h,v,w+4,18,3.5,'bank')
  if(h>8)roof(u,y+4.2,v,w+5,19,2)
  for(let j=-3;j<=3;j++){
   const x=u+j*w/7.1
   box(x,y+1.2,v-s*7.05,1.6,1.9,.1,4,.54)
   beam([x,y,v-s*8],[x,y+4,v-s*8],.16,.14,3,5)
  }
  if(rand()<.25)box(u,y+1,v-s*7.1,3,1.8,.13,4,.65)
 }
 flush()
 kind='榆柳'
 function tree(u,v,h,willow,depth=4){
  let y=ground(...world(u,v))
  if(depth===4&&u>25&&u<55)h*=1.30
  set(willow?'垂柳':'榆树',u,v,y+h,y)
  function branch(A,len,r,theta,tilt,level){
   let B=[A[0]+len*Math.sin(tilt)*Math.cos(theta),A[1]+len*Math.cos(tilt),A[2]+len*Math.sin(tilt)*Math.sin(theta)]
   if(depth===4&&Math.abs(u)<245){
    let seg=level>1?4:2,prev=A
    for(let j=1;j<=seg;j++){
     let f=j/seg,sway=(.12*len*Math.sin(f*3.14159))*(.52+.44*Math.sin(A[1]*13+A[2]))
     let C=[A[0]+(B[0]-A[0])*f+sway*Math.sin(theta+.76*j),A[1]+(B[1]-A[1])*f+sway*.33,A[2]+(B[2]-A[2])*f+sway*Math.cos(theta-.7*j)]
     beam(prev,C,r*(1-.46*(f-1/seg)),r*(1-.46*f),5,level>2?6:3)
     prev=C
    }
    if(!level){
     for(let m of [-1,1]){
      let tt=theta+.59*m,amp=.41+.33*Math.sin(B[2]*3+tt)
      let E=[B[0]+amp*Math.cos(tt),B[1]+len*(willow?.075:.29),B[2]+amp*Math.sin(tt)]
      if(willow){
       const tx=Math.cos(tt),tz=Math.sin(tt)
       let bud=[B[0]+.57*amp*tx,B[1]+len*.131,B[2]+.57*amp*tz]
       beam(B,bud,.014,.011,5,3)
       beam(bud,E,.011,.01,5,3)
       let neck=[E[0]+.13*tx,E[1]-.22,E[2]+.13*tz]
       let tip=[E[0]+.21*tx+.017,E[1]-.61,E[2]+.21*tz]
       beam(E,neck,.011,.009,5,3)
       beam(neck,tip,.009,.008,5,3)
       beam(tip,[tip[0]+.18,tip[1]-1.94*amp,tip[2]-.05],.008,.002,5,3)
      }else beam(B,E,.014,.005,5,3)
     }
    }
   }else beam(A,B,r,r*.63,5,level>2?6:3)
   if(level>0){
    for(let i=0;i<(level>2?4:3);i++){
     let dir=theta+i*2.28+rand()*.86,tip=tilt*.58+.14+rand()*.88
     if(depth===4&&level<4){
      dir=theta+(i-1)*.9+.29*Math.cos(dir*4)
      tip=tilt*.64+.67*(tip-.35)+(willow?.18:0)
     }
     branch(B,len*(.57+rand()*.3),r*(.44+rand()*.28),dir,tip,level-1)
    }
   }else if(willow){
    let l=rand()*h*.3
    let t=Math.sin(theta)*.28,q=Math.cos(theta)*.28
    let C=[B[0]+q,B[1]-l*.18,B[2]+t]
    let M=[B[0]+q*.78,B[1]-l*.05,B[2]+t*.78]
    beam(B,M,.015,.012,5,3)
    beam(M,C,.012,.009,5,3)
    beam(C,[B[0]+q+.13,B[1]-l,B[2]+t-.06],.009,.002,5,3)
   }
  }
  branch([u,y-.3,v],h*.38,h*.034,rand()*6,.14,depth)
 }
 for(let s of [-1,1]){
  for(let x of [-140,-75,-39,35,41,109,155,239,280,301,412,425]){
   tree(x,river(x)+s*(width(x)+13+rand()*6),6+rand()*8,x%2===1,4)
   flush()
  }
  for(let i=-44;i<72;i++){
   let x=i*48+rand()*14
   if(x>-150&&x<440)continue
   tree(x,river(x)+s*(width(x)+18),6+rand()*8,false,2)
   if(i%10===0)flush()
  }
  for(let i=0;i<24;i++)tree(s*58,203+i*36,8+rand()*6,false,2)
  flush()
 }
 // A few slender bank trees break the rhythm of the distant roofline.
 let saveSeed=seed
 for(let u of [132,151,186,201,222,257,327,344,361,437,480,505,537,551,573,621,787]){
  let z=river(u)+width(u)+16+rand()*15
  tree(u,z,4.4+rand()*6.6,u%3===0,3);flush()
 }
 seed=saveSeed
 kind='石堤'
 for(let s of [-1,1]){
  for(let j=-110;j<260;j++){
   let u=j*1.88,v=river(u)+s*(width(u)+3.5)
   let a=ground(...world(u,v))
   set('洛水石堤',u,v,133.5,a)
   for(let t=0;t<7;t++){
    let x=u+(t%2)*.94,z=river(x)+s*(width(x)-1+t*.88)
    box(x,126.4+t*.94,z,1.855,1.45,1.4,0,.45+rand()*.32)
   }
   if(j%20===0)flush()
  }
  flush()
  kind='冬草'
  for(let j=0;j<240;j++){
   let u=rand()*420-92,v=river(u)+s*(width(u)+7.4+rand()*4)
   let a=ground(...world(u,v)),h=rand()*.6+.24
   set('岸边枯草',u,v,a+h,a)
   for(let i=0;i<12;i++){
    let x=u+rand()*1.8,z=v+rand()*.85
    tri([x,a-.55,z],[x+.06,a-.55,z+.09],[x+rand()*.42-.12,a+rand()*h,z+rand()*.2],5,.96)
   }
  }
  flush();kind='石堤'
 }
 kind='建筑'
 for(let s of [-1,1]){
  for(let x=48;x<420;x+=6){
   let z=s*(width(x)+103)+river(x),y=ground(...world(x,z))
   set('沿河院墙',x,z,y+2.58,y)
   box(x,y-.2,z,6.2,2.7,.81,1,.74)
   box(x,y+2.5,z,6.24,.25,1.03,2)
  }
  flush()
 }
 // Smaller residential compounds on the central avenue and near the river.
 function compound(x,z,w,d){
  let y=ground(...world(x,z))
  set('坊内宅院',x,z,y+8,y)
  const plan=Math.abs(Math.floor(x*7+z*13))%7
  for(let side of [-1,1]){
   box(x+side*w*.5,y-.48,z,.67,2.88,d,1,.83)
   box(x+side*w*.5,y+2.4,z,1.02,.26,d+.2,2)
   box(x,y-.48,z+side*d*.5,w,2.88,.68,1,.82)
   box(x,y+2.4,z+side*d*.5,w+.2,.26,1,2)
   if(plan===0||plan===2&&side===1||plan===3&&side===-1)continue
   box(x+side*(w*.5-5),y-.22,z+5,6,3.7,d*.47,1,.74)
   roof(x+side*(w*.5-5),y+3.48,z+5,8,d*.47+1,1.8)
  }
  const rise=plan===4?8.4:4.3+plan*.27,span=w*(.46+.036*plan)
  box(x,y-.25,z-d*.26,span,rise+.25,11,1,.95)
  roof(x,y+rise,z-d*.26,span+3,14,3,false,.73+.06*plan)
  if(plan===4)roof(x,y+4.6,z-d*.26,span+4,15,1.6)
  if(plan===0||plan===5){
   box(x,y-.2,z+d*.38,15,3.65,5.4,1,.95)
   roof(x,y+3.45,z+d*.38,17,7,1.85)
  }
  if(rand()<.17)box(x,y+1.8,z-d*.26+5.57,2.4,1.62,.23,4,.47)
  if(rand()<.5)tree(x+7,z+6,8+rand()*2,false,2)
 }
 for(let i=-14;i<16;i++){
  let x=Math.sign(i+.5)*(99+Math.floor(Math.abs(i+.5))*57)
  for(let j=0;j<5;j++){
   let z=263+j*52
   if(z-width(x)-river(x)<123)continue
   compound(x,z,46+rand()*6,44)
  }
  flush()
 }
 for(let i=-10;i<11;i++){
  if(!i)continue
  let x=Math.sign(i)*(92+Math.abs(i)*66)
  for(let j=0;j<4;j++)if(235+j*50>width(x)-river(x)+94)compound(x,-235-j*50,51,40)
  flush()
 }
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   let x=s*(111+i*122),z=-570-j*140,y=ground(...world(x,z))
   hall(x,z,43,16,1,'皇城官署',false,y)
   for(let r of [-1,1])compound(x+25*r,z-45,45,40)
   flush()
  }
 }
}
function waterMesh(mat,profile){
 let p=[],idx=[],uv=[]
 for(let u=-5600;u<=5600;u+=profile&&u>=40&&u<1010?1:10){
  let w=width(u)
  for(let d of [-w-4,-w+2,-w+10,0,w-10,w-2,w+4]){
   const [x,z]=world(u,river(u)+d),k=p.length/3
   p.push(x,127.5,z);uv.push(Math.max(0,127.5-(profile?profile(u,d-w):ground(x,z))),0)
   if(u>-5600&&k%7)idx.push(k-8,k-7,k-1,k-1,k-7,k)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 return new T.Mesh(g,mat)
}
