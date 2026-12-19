// Inferred courtyard superstructure. The standing hall, dormitory and belfry share the city timber kit.
Longmen.monastery=({group,light})=>{
 const V=T.Vector3,precinct=new T.Group(),trees=[],lanterns=[]
 group.add(precinct)
 const bronze=new T.MeshStandardMaterial({color:0xaa8557,metalness:.35,roughness:.48,side:T.DoubleSide})
 function turn(points,x,y,z,mat=bronze){
  const g=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),48)
  const mesh=new T.Mesh(g,mat);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;precinct.add(mesh);return mesh
 }
 const bell=turn([[.1,0],[.23,-.1],[.62,-.22],[.77,-.44],[.83,-.91],[.86,-1.32],[.94,-1.93],[1.08,-2.12],[1.08,-2.21],[.99,-2.21],[.8,-1.55],[.7,-.48]],1098,172.54,13493)
 for(let h of [.35,.52,.95,1.02,1.75,1.96,2.13]){
  const band=new T.Mesh(new T.TorusGeometry(h<.45?.73:h<.9?.8:h<1.1?.86:h<1.9?.95:h<2?.99:1.085,.029,6,48),bronze)
  band.position.y=-h;band.rotation.x=Math.PI/2;bell.add(band)
 }
 const mallet=new T.Group();mallet.position.set(1098,172.93,13494.2);precinct.add(mallet)
 const log=new T.Mesh(new T.CylinderGeometry(.175,.18,2.85,20),new T.MeshStandardMaterial({color:0x623723}))
 log.rotation.x=Math.PI/2;log.position.set(0,-2.07,1.49);mallet.add(log)
 for(let z of [.44,2.51]){
  const rope=new T.Mesh(new T.CylinderGeometry(.026,.026,2.1,6),bronze)
  rope.position.set(0,-1.05,z);mallet.add(rope)
 }
 build(precinct,light.city,{construct(kit){
  const {set,flush,box,beam,roof,quad,rand}=kit,{hip,dou}=Longmen.timber(kit)
  function label(name,x,z,h){flush();set(name,x,z,h,168)}
  function bracket(x,y,z,k=1){
   for(let i=0;i<3;i++){
    let a=(.54+i*.31)*k,b=y+i*.3*k
    box(x,b,z,.48*k,.34*k,.49*k,6)
    for(const j of [0,1]){
     box(x,b+.125*k,z,j?.24*k:a*2,.18*k,j?a*2:.24*k,i===1?7:3,1.36)
     for(const side of [-1,1])box(x+(j?0:side*a),b+.27*k,z+(j?side*a:0),.26*k,.18*k,.26*k,6,1.22)
    }
   }
  }
  function column(x,y,z,h,r,full=false){
   box(x,y,z,r*3,.16,r*3,0)
   beam([x,y+.14,z],[x,y+.35,z],1.45*r,1.19*r,0,12,1.3)
   beam([x,y+.31,z],[x,y+h,z],r,.86*r,6,14,.68)
   if(!full)bracket(x,y+h-.8,z,r/.32)
  }
  function lightBox(x,y,z,size=.86){
   const r=.29*size
   beam([x,y+.36*size,z],[x,y+.87*size,z],.028,.026,5)
   beam([x,y-.39*size,z],[x,y+.39*size,z],r,r,9,8,1.8)
   for(let i=0;i<8;i++){
    let u=x+r*Math.sin(i*Math.PI/4),v=z+r*Math.cos(i*Math.PI/4)
    beam([u,y-.4*size,v],[u,y+.4*size,v],.018,.018,3,4)
   }
   for(let s of [-1,1])beam([x,y+s*.38*size,z],[x,y+s*.48*size,z],r*1.13,.19*size,3,8)
   beam([x,y-.49*size,z],[x,y-.76*size,z],.025,.035,6,5)
   lanterns.push(new V(x,y,z))
  }
  function frame(name,x,z,y,w,d,h,n,cover=true){
   label(name,x,z,y+h+4)
   const main=name==="奉先寺正殿",grand=main||name==="山门",e=main?1.22:.81
   for(let s of [-1,1]){
    for(let i=0;i<=n;i++){
     const u=x-w/2+i*w/n,v=z+s*d/2
     column(u,y,v,h,h*.061,grand)
     if(grand){
      dou(u,y+h-1.25*e,v,s,e)
      if(i<n)dou(u+w/n/2,y+h-1.03*e,v,s,e*.849)
     }
    }
    for(let j=1;j<4;j++)if(name!=="僧舍"||j!==2)column(x+s*w/2,y,z+d*(j/4-.5),h,h*.057)
    box(x,y+h-.62,z+s*d/2,w+.94,.36,.43,6)
    box(x,y+h-.62,z+(d/2+.25)*s,w+.94,.082,.06,8)
    box(x+s*w/2,y+h-.5,z,.43,.3,d,7)
    box(x,y+h-.08,z+s*(d/2+.43),w+2,.3,.4,3)
    if(grand)box(x,y+h+.13,z+s*(d/2+2.1*e),w+3.3*e,.3,.35,3,1.27)
    if(!grand)for(let i=1;i<n;i+=2)lightBox(x-w/2+w*i/n,y+h-1.38,z+s*(d/2+.96),h*.18)
   }
   box(x,y+h,z,w+2.8,.38,d+2.4,3,1.36)
   for(let i=0;i<=n;i++)box(x-w/2+w*i/n,y+h-.41,z,.35,.49,d+1.7,6)
   if(cover)hip(x,y+h+(main?.5:.37),z,w+(main?9.8:6.1),d+(main?9.6:5.8),main?7.26:h*.88,main)
  }
  function screen(x,y,z,w,h,turn=false){
   const bar=(u,b,W,H,D,m,k=1)=>box(x+(turn?0:u),y+b,z+(turn?u:0),turn?D:W,H,turn?W:D,m,k)
   bar(0,0,w,h,.15,3)
   bar(0,.88,w-.23,h-1.24,.175,4,.42)
   for(let i=0;i<w/.19;i++)bar(-w/2+i*.19,.86,.044,h-1.2,.23,3,.9)
   for(let b=.9;b<h-.35;b+=.36)bar(0,b,w,.04,.225,3,1.26)
   for(let i of [-1,1])bar(i*w*.47,0,.14,h,.28,6,.93)
  }
  label('院落',1070,13475,168.1)
  for(let x=-4;x<=4;x++)for(let i=0;i<95;i++)
   box(1070+1.32*x,168.017,13461.98+i*.969,1.306,.075,.957,0,.74+rand()*.29)
  for(let j=-3;j<=3;j++)for(let i=-38;i<=38;i++)
   if(Math.abs(i)>4)box(1070+1.26*i,168.009,13479+j*.96,1.24,.042,.945,0,.72+rand()*.3)
  for(let s of [-1,1]){
   const x=1070+s*6.06
   box(x,168.01,13490,.27,.129,56,0,1.14)
   box(1070+s*27.8,168.01,13475.43,43,.087,.29,0,1.16)
   box(1070+s*27.8,168.01,13482.58,43,.087,.29,0,1.16)
   for(let i=0;i<6;i++)box(x+s*.11,168.01,13462+i*.84,.49,.19,.77,0)
  }
  box(1070,167.73,13446,50,1.47,26,0)
  box(1070,169,13446,50.8,.22,26.6,0,1.33)
  for(let j=0;j<7;j++)box(1070,168,13461.8-.43*j,12,(j+1)*.174,.5,0,.96)
  for(let side of [-1,1]){
   const x=1070+side*6.3
   beam([x,168.32,13462],[x,169.49,13459],.28,.28,0,6)
   for(let j=0;j<9;j++){
    const u=1070+side*(6.6+j*2.29)
    box(u,169.22,13458,.29,1.05,.29,0)
    if(j<8)box(u+side*1.14,169.97,13458,2.31,.17,.17,0,1.24)
   }
  }
  // Seven bays, deep front porch, raised sill walls and timber doors.
  frame('奉先寺正殿',1070,13446,169.22,36.4,18,7.1,7)
  for(let s of [-1,1]){
   const z=13446+s*7.84
   for(let j=-3;j<=3;j++){
    const x=1070+j*5.2
    box(x,174.23,z,5.23,1.78,.41,1,.91)
    for(let i=0;i<8;i++)box(x-2.29+i*.66,174.31,z+.21*s,.113,1.48,.23,3)
    for(let h of [174.22,175.72])box(x,h,z+s*.26,5.21,.24,.27,3,1.22)
    if(Math.abs(j)>1){
     box(x,169.22,z,5.23,1.53,.51,1,.97)
     for(let i=0;i<8;i++)box(x,169.22+i*.19,z+.26*s,5.19,.17,.06,0,1.29)
     screen(x,169.92,z,5.21,4.73)
    }else if(j!==0||s<0){
     for(let k=0;k<14;k++)box(x-2.4+k*.37,169.22,z,.364,5.14,.24,6,.42+rand()*.21)
     for(let t of [-1,1]){
      for(let h of [169.55,173.95])box(x+t*1.31,h,z+.17*s,2.46,.21,.14,3,1.31)
      for(let a=0;a<5;a++)for(let b=0;b<5;b++)beam([x+t*(.29+a*.49),170+b*.83,z+s*.12],[x+t*(.29+a*.49),170+b*.83,z+s*.21],.055,.033,8,6,.7)
     }
    }else{
     for(let t of [-1,1])for(let a=0;a<9;a++)box(x+t*2.4,169.22,z-.16-a*.263,.22,5.12,.26,6,.6)
    }
   }
   for(let i=-3.5;i<=3.5;i++)box(1070+i*5.2,169.22,z,.27,6.59,.64,3)
   const u=1070+s*18.18
   box(u,169.22,13446,.42,6.86,15.77,1)
   box(u,169.22,13446,.45,1.37,15.77,0)
   box(u,170.59,13446,.44,3.76,15.77,6,.72)
   for(let j=0;j<4;j++){
    const y=168.17+j*.255
    box(1070+s*15.9,y,13459.02,19.1,.242,.12,0,.97+j*.09)
   }
   for(let i=0;i<4;i++)box(1070,168.05+.22*i,13459.39,12,.14,.2,0)
  }
  // Lacquered screen, gilt borders and carved altar skirt.
  for(let j=-1;j<=1;j++){
   const x=1070+3.57*j
   box(x,170.32,13439.25,3.53,5.28,.24,3,.52)
   for(const side of [-1,1])box(x+side*1.68,170.32,13439.4,.036,5.28,.04,8)
   for(const y of [170.46,175.48])box(x,y,13439.4,3.4,.039,.045,8)
  }
  for(const y of [169.23,169.42,170.1])box(1070,y,13443,12.1,.055,.09,8)
  for(let j=-5;j<=5;j++){
   box(1070+j*1.06,169.48,13443,.95,.54,.04,6,.58)
   beam([1070+j*1.06,169.75,13443.04],[1070+j*1.06,169.75,13443.08],.116,.083,8,8)
  }
  box(1070,169.22,13441,12,1.1,4,3)
  box(1070,170.25,13441,12.3,.13,4.2,8)
  for(let i of [-4,-2,0,2,4]){
   box(1070+i,170.39,13442.7,.16,.55,.16,8)
   beam([1070+i,170.94,13442.7],[1070+i,171.13,13442.7],.072,.006,9,8,4)
  }
  // Continuous mouldings beneath the eave line.
  for(const s of [-1,1]){
   for(const y of [174.66,174.94])box(1070,y,13446+s*9.19,36.98,.095,.22,3,1.45)
   for(let i=-3;i<=3;i++)box(1070+i*5.2,175.02,13446+s*9,4.91,.79,.35,1,.74)
  }
  frame('山门',1070,13528,168.09,19.8,7,5,3)
  for(let s of [-1,1]){
   box(1070+s*6.6,168,13528,6.4,4.62,.48,6)
   for(let i=0;i<8;i++){
    const x=1070+s*(3.85+i*.77)
    for(let j=0;j<5;j++)beam([x,168.6+j*.74,13528.24],[x,168.6+j*.74,13528.34],.081,.049,8,8)
   }
   box(1070+s*30.3,167.5,13528,41,3.1,.58,1)
   roof(1070+s*30.3,170.5,13528,41.2,1.53,.5)
   box(1070+s*51,167.7,13473,.59,2.96,110,1)
   box(1070+s*51,170.6,13473,1.31,.38,110,2)
   for(let z of [13436,13509]){
    for(let k=-2;k<=2;k++)column(1070+s*46,168,z+k*5,3.26,.17)
    for(let k=-13;k<13;k++){
     const x=1070+s*48
     for(let d of [-1,1]){
      quad([x,173,z+k],[x,173,z+k+1],[x+d*3.91,171.51,z+k+1],[x+d*3.91,171.51,z+k],2)
      for(let a=0;a<3;a++)beam([x,173,z+k+a/3],[x+d*3.91,171.51,z+k+a/3],.066,.068,2,5,1.3)
     }
    }
    box(1070+s*48,171.26,z,6,.3,26,3)
    box(1070+s*48,172.96,z,.38,.3,26.4,2)
    box(1070+s*48,168,z,6,.17,25,0)
   }
  }
  for(const s of [-1,1]){
   frame('配殿',1070+s*34,13446,168.46,12.6,8.55,4.6,3)
   box(1070+s*34,167.99,13446,15.91,.47,11.16,0)
   box(1070+s*34,168.46,13446,11.55,4.58,6.69,1,.77)
   for(let i=-1;i<=1;i++)screen(1070+s*34+3.75*i,168.46,13449.39,3.6,4.3)
  }
  box(1070,167.5,13418,103,3.5,.56,1);roof(1070,171,13418,104,1.5,.48)
  frame('晨钟',1098,13493,168.1,8,8,5.33,1)
  for(const s of [-1,1])lightBox(1098+s*2.54,171.95,13495.5,1.24)
  box(1098,167.94,13493,9.77,.162,9.77,0,.84)
  beam([1098,172.4,13493],[1098,173.52,13493],.15,.18,5)
  frame('僧舍',1031,13485,168.42,13,10,3.55,3)
  box(1031,167.86,13485,15.2,.56,13,3)
  for(let s of [-1,1]){
   box(1031,168.42,13485+s*5,13,3.41,.22,1)
   screen(1037.5,168.42,13485+s*3.42,3.08,3.3,true)
  }
  box(1024.5,168.42,13485,.24,3.55,10,1)
  for(let i=-3;i<=3;i++)box(1031+i*.54,168.43,13485,.53,.38,2.42,5)
  box(1031,168.8,13485,3.75,.083,2.33,1,.79)
  box(1029.62,168.9,13485,.55,.18,1.37,1,.6)
  lightBox(1033,170.44,13482,.63)
  for(const [y,z,k] of [[175.71,13457.4,4.25],[172.69,13533.08,3.52]]){
   box(1070,y,z-.12,k+.28,.12,.29,3)
   for(let s of [-1,1])box(1070+s*k*.37,y-.56,z-.27,.124,1.55,.24,3)
  }
  for(let z of [13468,13492,13514,13540])for(let s of [-1,1]){
   let x=1070+s*6.7
   box(x,167.97,z,.87,.32,.87,0);box(x,168.27,z,.32,.92,.32,0)
   box(x,169.16,z,.79,.13,.79,0);box(x,169.28,z,.43,.6,.43,9,.74)
   for(let a of [-1,1])for(let b of [-1,1])box(x+a*.224,169.26,z+b*.224,.062,.65,.062,5)
   box(x,169.86,z,.74,.084,.74,0)
   beam([x,170.15,z],[x,170.45,z],.106,.025,0,8)
   roof(x,169.9,z,1.16,1.16,.29,false);lanterns.push(new V(x,169.55,z))
  }
 }})
 // Bronze tripod censer with concentric mouldings.
 turn([[0,0],[.42,0],[.38,.09],[.26,.17],[.28,.57],[.49,.66],[.54,.78],[.87,1.01],[.98,1.39],[1.08,1.42],[1.08,1.51],[.91,1.5],[.78,1.1],[0,1.1]],1070,168.1,13466)
 for(let i=0;i<3;i++){
  const a=i*2.0944
  turn([[.105,0],[.079,.29],[.148,.91],[.06,1.06]],1070+.67*Math.cos(a),168.1,13466+.67*Math.sin(a))
 }
 for(let j=0;j<9;j++)turn([[.013,0],[.012,.97+.14*Math.cos(j*3)]],1069.8+.05*j,169.22,13466+.07*Math.cos(j))
 const garden=Longmen.garden({precinct,turn,bronze,lanterns,light})
 const lamps=Array.from({length:4},()=>{const l=new T.PointLight(0xff993e,0,8,1.7);precinct.add(l);return l})
 const forest=Longmen.forest(group,light,413)
 for(let i=0;i<1160;i++){
  const x=1070+(forest.rand()-.5)*382,z=13476+(forest.rand()-.5)*316
  if(Math.abs(x-1070)<56&&Math.abs(z-13476)<59||Math.abs(x-1070)<10&&z>13501||Math.abs(x-Longmen.road(z))<6||z>13540&&z<13565&&x>1060&&x<1145)continue
  if(z<13354&&x>1100)continue
  trees.push([x,z,6+forest.rand()*12])
 }
 for(const [x,z,h] of [[1050,13470,17],[1088,13468,15],[1051,13496,17],[1046,13513,13],[1056,13519,11],[1085,13513,16],[1093,13519,13],[1094,13471,11],[1040,13469,17],[1083,13492,13],[1057,13485,13],[1042,13494,12],[1033,13508,15]])trees.push([x,z,h])
 forest.plant(trees)
 return {update(cam,S){
  precinct.visible=S.city
  garden.update(cam,S)
  const t=S.bellAge??20
  bell.rotation.z=t<12?.034*Math.sin(12*t)*Math.exp(-t*.37):0
  mallet.rotation.x=t<10?.26*Math.cos(t*3.3)*Math.exp(-t*.41):0
  const near=cam.position.distanceToSquared(new V(1070,170,13473))<260**2
  lamps.forEach(l=>l.visible=near)
  if(near){
   lanterns.sort((a,b)=>a.distanceToSquared(cam.position)-b.distanceToSquared(cam.position))
   lamps.forEach((l,i)=>{l.position.copy(lanterns[i]);l.intensity=(1-S.sky.daylight)*S.lamps*.078*(1+.047*Math.sin(12*S.clock+i))})
  }
  forest.update(cam,S)
 },dispose(){forest.dispose();garden.dispose()}}
}
