// Seated figure, metres above the courtyard. The same rig travels in the carriage.
// Lofted sections follow the cheekbones, the neckline and the folds of the skirt.
Shangyang.courtLady=(parent,kit)=>{
 const {node,mesh,mat,ball,rod,curve,ring,batch}=kit
 const {sin,cos,PI,exp}=Math
 const root=node(parent),torso=node(root,0,.79,0),head=node(torso,0,.64,0)
 const skin=mat(0xf1bc94),rouge=mat(0xab4941),hair=mat(0x241b20),strand=mat(0x423332)
 const ink=mat(0x33232a),lid=mat(0xbf7762),cream=mat(0xffe3b9),silk=mat(0xb43e36),skirt=mat(0x2b726d)
 const trim=mat(0xe5ae58,.31,.37),jade=mat(0x86b8a4,.35),rose=mat(0xd16a54),fold=mat(0x863130)
 const V=(...p)=>new T.Vector3(...p)
 function loft(g,m,rows,deform,n=52){
  const v=[],idx=[]
  rows.forEach(([y,w,d,z=0,x=0],i)=>{
   for(let j=0;j<n;j++){
    const a=j*2*PI/n,pt=V(x+w*sin(a),y,z+d*cos(a))
    if(deform)deform(pt,a,i)
    v.push(...pt.toArray())
    if(i){
     const p=(i-1)*n+j,q=(i-1)*n+(j+1)%n
     idx.push(p,q,p+n,q,q+n,p+n)
    }
   }
  })
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(idx);geom.computeVertexNormals()
  return mesh(g,geom,m)
 }
 const complexion=mat(0xffffff);complexion.vertexColors=true
 const cheeks=loft(head,complexion,[[-.143,.014,.025,.048],[-.135,.043,.06,.034],[-.11,.073,.083,.017],[-.078,.094,.097,.009],[-.042,.105,.105,.005],[-.014,.108,.108,0],[.02,.108,.108,-.003],[.075,.112,.118,-.011],[.121,.087,.106,-.01],[.152,.04,.05,-.01],[.159,.001,.001]],(p,a)=>{
  const x=Math.abs(p.x),y=p.y
  if(cos(a)>0)p.z+=.006*exp(-((x-.058)**2+(y+.04)**2)/.00065)-.005*exp(-((x-.045)**2+y*y)/.00045)
 },72)
 // Pigment beneath the eyes and along the cheekbones, shadow below the hairline.
 const attr=cheeks.geometry.attributes.position,tones=[]
 for(let i=0;i<attr.count;i++){
  const x=Math.abs(attr.getX(i)),y=attr.getY(i),z=attr.getZ(i)
  const shade=.83+.16*Math.min(1,z*10)+.085*attr.getX(i)*8
  const pigment=new T.Color(0xffcfaa)
  pigment.lerp(new T.Color(0xd85f50),.48*exp(-((x-.064)**2+(y+.044)**2)/.00073))
  pigment.lerp(new T.Color(0xb7715b),.44*exp(-((x-.044)**2+y*y)/.00035))
  pigment.multiplyScalar(shade-.29*Pond.smooth(.03,.09,y)-.24*Pond.smooth(-.096,-.139,y))
  tones.push(...pigment.toArray())
 }
 cheeks.geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 loft(torso,skin,[[.392,.095,.08],[.46,.057,.054],[.565,.055,.051],[.59,.071,.065]])
 const face=node(head)
 loft(face,skin,[[-.061,.004,.004,.104],[-.055,.017,.009,.111],[-.045,.016,.014,.117],[-.024,.011,.011,.113],[.009,.009,.007,.104],[.03,.006,.003,.102]],null,24)
 const eyes=node(head,0,-.013,0)
 for(const s of [-1,1]){
  ball(face,skin,s*.104,-.034,-.007,.017,.033,.022)
  ball(face,trim,s*.112,-.06,.007,.006,.006,.006)
  rod(face,trim,[s*.112,-.061,.008],[s*.112,-.088,.008],.0014)
  ball(face,jade,s*.112,-.091,.008,.005,.011,.005)
  const arc=(y,bend,z)=>Array.from({length:13},(_,i)=>{
   const f=i/12,x=.021+f*.053
   return [s*x,y+sin(f*PI)*bend+f*.006,z-.023*f**1.45]
  })
  curve(face,ink,arc(.012,.009,.108),.0028)
  curve(face,lid,arc(-.009,.006,.108),.0016)
  const eye=node(eyes,s*.045,0,.099)
  eye.rotation.y=s*.38
  ball(eye,cream,0,0,.002,.024,.0068,.0048)
  ball(eye,ink,-.001,-.0005,.006,.0074,.0068,.003)
  ball(eye,cream,.001,.001,.009,.0016,.0016,.001)
  curve(eye,ink,[[-s*.025,-.001,.002],[-s*.008,.006,.007],[s*.01,.006,.007],[s*.029,.005,.002]],.0024)
  curve(eye,lid,[[-s*.022,-.001,.003],[0,-.006,.006],[s*.02,.001,.004]],.0014)
  ball(face,lid,s*.009,-.054,.119,.003,.0014,.002)
  curve(face,rouge,[[0,-.086,.108],[s*.007,-.084,.109],[s*.022,-.089,.104]],.0031)
 }
 ball(face,rouge,0,-.092,.108,.0155,.0047,.003)
 ball(face,rouge,0,.048,.106,.0034,.006,.0024)
 // Swept-back side hair leaves a high curved brow and a low nape.
 loft(face,hair,[[0,.117,.125,-.01],[.055,.13,.139,-.014],[.104,.123,.134,-.02],[.144,.086,.099,-.024],[.169,.01,.02,-.041]],(p,a,i)=>{
  p.y+=(.074-.205*(1-cos(a))*.5-.012*exp(-((sin(a)*6)**2)))*(1-i*.25)
  if(!i)p.z-=.009
 })
 ball(face,hair,0,.014,-.086,.125,.152,.092)
 for(const s of [-1,1]){
  ball(face,hair,s*.106,.038,-.026,.03,.094,.094)
  for(let i=0;i<10;i++)curve(face,strand,[[s*(.008+i*.009),.074-i*.003,.099-i*.003],
   [s*(.04+i*.009),.128-i*.009,.061-i*.003],[s*(.063+i*.007),.134-i*.007,-.047],[s*.031,.156,-.117]],.0015)
 }
 const bun=node(face,0,.154,-.067)
 bun.rotation.z=-.14
 ball(bun,hair,0,.046,0,.115,.104,.107)
 ball(bun,hair,.03,.119,-.012,.096,.067,.078)
 for(let i=0;i<26;i++){
  const a=i*.242
  curve(bun,strand,[[.04*sin(a),0,.074],[.112*sin(a),.083,.101*cos(a)],[.033+.08*sin(a),.151,.065*cos(a)],[.035,.184,-.01]],.002)
 }
 rod(face,trim,[-.176,.109,-.026],[.161,.153,-.024],.004)
 for(let j=0;j<2;j++){
  const x=j?.103:-.133,y=j?.147:.112,z=.022
  for(let i=0;i<6;i++){
   const a=i*PI/3
   ball(face,j?trim:rose,x+.016*cos(a),y+.016*sin(a),z,.015,.014,.007)
  }
  ball(face,trim,x,y,z+.009,.01,.01,.01)
  for(let i=0;i<3;i++){
   const end=y-.06-i*.016
   rod(face,trim,[x,y,z],[x-.014+i*.014,end,z],.00095)
   ball(face,cream,x-.014+i*.014,end,z,.0045,.007,.0045)
  }
 }
 for(let i=0;i<3;i++){
  const x=-.113-i*.018,y=.128+i*.012,z=.048
  rod(face,trim,[-.072,.121,.021],[x,y,z],.002)
  for(let j=0;j<5;j++)ball(face,i===1?jade:cream,x+.011*cos(j*1.257),y+.011*sin(j*1.257),z,.007,.007,.004)
  ball(face,trim,x,y,z+.005,.006,.006,.004)
 }
 const gown=node(torso)
 loft(gown,silk,[[0,.138,.119],[.17,.147,.115],[.25,.18,.125],[.343,.208,.105],[.393,.143,.083],[.418,.067,.067]])
 for(const s of [-1,1]){
  const Vneck=[[s*.055,.443,-.032],[s*.063,.435,.029],[s*.073,.398,.07],[s*.048,.317,.121],[0,.265,.136]]
  if(s>0)Vneck.push([-.067,.216,.122],[-.124,.149,.081])
  curve(gown,cream,Vneck,.011)
  curve(gown,trim,Vneck.map(([x,y,z])=>[x+s*.014,y,z-.003]),.004)
  for(let i=0;i<4;i++){
   const x=s*(.103+.019*i),y=.344-.027*i,z=.096-.009*i
   for(let j=0;j<5;j++){
    const a=j*PI*.4
    ball(gown,trim,x+.009*sin(a),y+.009*cos(a),z-s*.006*sin(a),.004,.005,.004)
   }
  }
  const sleeve=node(gown,s*.17,.36,0)
  sleeve.rotation.z=s*.26
  loft(sleeve,silk,[[-.512,.06,.048,.193,-s*.107],[-.45,.112,.113,.164,-s*.073],[-.34,.13,.156,.135,-s*.034],[-.19,.092,.103,.041],[-.07,.086,.089],[.012,.055,.067],[.037,.01,.013]],(p,a)=>p.z+=.009*sin(7*a))
  curve(gown,fold,[[s*.085,.396,-.025],[s*.174,.376,.018],[s*.203,.34,.07],[s*.275,.077,.236],[s*.212,-.079,.31],[s*.138,-.107,.35]],.033)
  curve(gown,trim,[[s*.12,.402,-.005],[s*.18,.394,.027],[s*.21,.35,.09],[s*.279,.078,.268],[s*.208,-.055,.342],[s*.13,-.1,.376]],.005)
  ball(gown,cream,s*.15,-.038,.303,.076,.052,.065)
  ball(gown,skin,s*.083,-.045+s*.014,.347,.085,.031,.039)
  for(let k=0;k<4;k++)ball(gown,skin,s*.045,-.046+s*.014,.321+k*.016,.061,.018,.011)
 }
 const pleat=(p,a,i)=>{const r=1+(.036*sin(24*a)+.015*cos(43*a))*(1-i*.12);p.x*=r;p.z*=r}
 loft(root,skirt,[[.178,.56,.72,.17],[.212,.541,.71,.16],[.341,.442,.523,.13],[.608,.337,.398,.14],[.74,.288,.32,.112],[.81,.208,.186,.044],[.926,.158,.136,.01]],pleat,112)
 loft(root,trim,[[.19,.558,.73,.169],[.212,.551,.721,.16]],pleat,112)
 loft(gown,fold,[[.04,.161,.144,.009],[.152,.161,.14,.005]])
 for(const dy of [.048,.137])loft(gown,trim,[[dy,.164,.147,.01],[dy+.01,.164,.147,.01]])
 for(let j=-4;j<=4;j++)ball(gown,trim,.163*sin(j*.31),.097,.149*cos(j*.31)+.01,.007,.009,.007)
 batch(face);batch(gown);batch(eyes)
 const young=new T.Color(0x231b21),old=new T.Color(0xd4cec1),cool=new T.Color(0x777067)
 const ageLines=node(head)
 for(const s of [-1,1])for(let i=0;i<2;i++)curve(ageLines,lid,[[.062*s,-.024-i*.005,.09],[.075*s,-.021-i*.003,.081],[.083*s,-.018-i*.008,.07]],.0009)
 return {root,update(t,age){
  const gray=Pond.smooth(.2,.99,age)
  hair.color.copy(young).lerp(old,gray)
  strand.color.set(0x443435).lerp(new T.Color(0xf0eada),gray)
  ink.color.set(0x312025).lerp(cool,gray*.45)
  silk.color.set(0xb84136).lerp(new T.Color(0x724947),age)
  skirt.color.set(0x236b67).lerp(new T.Color(0x445257),age)
  ageLines.visible=age>.68
  complexion.color.set(0xffffff).lerp(new T.Color(0xe3dace),age)
  torso.rotation.x=.012*sin(t*1.89)+.1*age
  head.rotation.y=.23*sin(t*.39)+.48*Pond.smooth(129,140,t)
  head.rotation.x=.087+.071*sin(t*.65)+age*.133
  eyes.scale.y=1-.915*Math.pow(Math.max(0,cos(1.67*t+.26*sin(t*2))),75)
 }}
}
