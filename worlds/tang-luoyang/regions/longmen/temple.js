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
 build(precinct,light.city,{construct({set,flush,box,beam,roof,rand}){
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
  function column(x,y,z,h,r){
   box(x,y,z,r*3,.16,r*3,0)
   beam([x,y+.14,z],[x,y+.35,z],1.45*r,1.19*r,0,12,1.3)
   beam([x,y+.31,z],[x,y+h,z],r,.82*r,6,12,.86)
   bracket(x,y+h-.8,z,r/.32)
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
   for(let s of [-1,1]){
    for(let i=0;i<=n;i++)column(x-w/2+i*w/n,y,z+s*d/2,h,h*.057)
    for(let j=1;j<4;j++)if(name!=="僧舍"||j!==2)column(x+s*w/2,y,z+d*(j/4-.5),h,h*.057)
    box(x,y+h-.62,z+s*d/2,w+.94,.36,.43,6)
    box(x,y+h-.62,z+(d/2+.25)*s,w+.94,.082,.06,8)
    box(x+s*w/2,y+h-.5,z,.43,.3,d,7)
    box(x,y+h-.08,z+s*(d/2+.43),w+2,.3,.4,7)
    for(let i=1;i<n;i+=2)lightBox(x-w/2+w*i/n,y+h-1.38,z+s*(d/2+.96),h*.18)
   }
   box(x,y+h,z,w+2.8,.38,d+2.4,3,1.36)
   for(let i=0;i<=n;i++)box(x-w/2+w*i/n,y+h-.41,z,.35,.49,d+1.7,6)
   if(cover)roof(x,y+h+.35,z,w+5.5,d+5.4,h*.76,true,1.24)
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
  for(let j=-8;j<9;j++)for(let i=-38;i<=38;i++)
   box(1070+1.26*i,168.009,13479+j*.96,1.24,.042,.945,0,.72+rand()*.3)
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
  frame('奉先寺正殿',1070,13446,169.22,42,20,6.55,9)
  for(let i=-5;i<=5;i++){
   if(i)screen(1070+i*3.55,169.22,13454,3.55,6)
   screen(1070+i*3.55,169.22,13438,3.55,6)
  }
  for(let s of [-1,1])box(1070+s*19.5,169.22,13446,.3,6.1,16,1)
  box(1070,169.22,13441,12,1.1,4,3)
  box(1070,170.25,13441,12.3,.13,4.2,8)
  for(let i of [-4,-2,0,2,4]){
   box(1070+i,170.39,13442.7,.16,.55,.16,8)
   beam([1070+i,170.94,13442.7],[1070+i,171.13,13442.7],.072,.006,9,8,4)
  }
  // Golden votive plaques and central lotus mandorla.
  for(let i=-2;i<=2;i++){
   const x=1070+i*2.55,y=172.6-Math.abs(i)*.28,z=13440.5
   for(let j=0;j<28;j++){
    const q=j*.2244
    beam([x+.55*Math.sin(q),y+.83*Math.cos(q),z],[x+.98*Math.sin(q),y+1.42*Math.cos(q),z-.15],.079,.018,8,5)
   }
   for(let [a,b,r,t] of [[-1.86,-1.49,.94,.73],[-1.49,-.57,.73,.44],[-.57,-.13,.44,.59],[-.13,.17,.59,.16],[.17,.38,.2,.3],[.38,.73,.3,.27],[.73,.91,.27,.07]])
    beam([x,y+a,z+.1],[x,y+b,z+.1],r,t,8,18)
  }
  // Pierced eave panels, brass bosses and hanging temple streamers.
  for(let side of [-1,1]){
   for(let i=0;i<4;i++){
    const x=1070+side*(i+1)*4.66
    box(x,174.51,13456.44,3.68,.36,.15,7,1.42)
    for(let j=-5;j<=5;j++)box(x+j*.32,174.62,13456.55,.16,.13,.11,8,1.31)
   }
   const x=1070+side*4.24
   beam([x,169.24,13457.3],[x,174.97,13457.3],.058,.043,3)
   box(x,174.57,13457.3,1.12,.084,.12,8)
   box(x,171.02,13457.39,.84,3.55,.046,7,1.3)
   for(const d of [-1,1])box(x+d*.36,171,13457.42,.043,3.56,.031,8)
   for(let j=0;j<6;j++)box(x-.3+j*.12,170.46+.14*Math.sin(j*2),13457.4,.075,.86,.04,8)
   for(let j=0;j<3;j++)for(let d of [-1,1]){
    let b=171.34+j*1.04
    beam([x,b,13457.47],[x+.235*d,b+.36,13457.47],.031,.028,8)
    beam([x+.235*d,b+.36,13457.47],[x,b+.72,13457.47],.028,.031,8)
   }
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
   for(let z of [13433,13511]){
    for(let k=-2;k<=2;k++)column(1070+s*46,168,z+k*5,3.26,.17)
    box(1070+s*48,171.28,z,6,.33,25,2)
    box(1070+s*48,168,z,6,.17,25,0)
   }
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
  for(let z of [13465,13474,13487,13500,13514,13534,13545])for(let s of [-1,1]){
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
 const lamps=Array.from({length:4},()=>{const l=new T.PointLight(0xff993e,0,8,1.7);precinct.add(l);return l})
 const forest=Longmen.forest(group,light,413)
 for(let i=0;i<1160;i++){
  const x=1070+(forest.rand()-.5)*382,z=13476+(forest.rand()-.5)*316
  if(Math.abs(x-1070)<56&&Math.abs(z-13476)<59||Math.abs(x-1070)<10&&z>13501||Math.abs(x-Longmen.road(z))<6||z>13540&&z<13565&&x>1060&&x<1145)continue
  if(z<13354&&x>1100)continue
  trees.push([x,z,6+forest.rand()*12])
 }
 for(const [x,z,h] of [[1053,13471,14],[1088,13468,12],[1051,13496,17],[1046,13513,13],[1056,13519,11],[1085,13513,16],[1093,13519,13],[1091,13477,12],[1043,13467,17],[1083,13492,10],[1054,13484,12],[1042,13494,12],[1033,13508,15]])trees.push([x,z,h])
 forest.plant(trees)
 return {update(cam,S){
  precinct.visible=S.city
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
 },dispose:forest.dispose}
}
