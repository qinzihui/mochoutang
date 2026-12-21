// Tang Luoyang, the lanes north of the bridge. Shared surface shaders and local metre grid.
NorthMarket.build=({group,light})=>{
 const {at,project,H}=NorthMarket
 const buildings=new T.Group(),lane=new T.Group()
 group.add(buildings,lane);lane.position.copy(at(0,0));lane.rotation.y=6.45*D
 build(buildings,light.city,{project,construct(kit){
  const {box,beam,roof,hall,rand,set,flush}=kit,{hip,dou}=Longmen.timber(kit)
  for(const [x,w,h] of NorthMarket.shops){
   set('桥北店铺',x,-7,H+h+3,H)
   box(x,H-.6,-7,w,.79,11,0,.88)
   box(x,H,-7.2,w-.4,h,9.4,1,.85)
   for(const y of [3.15,h-.25])box(x,H+y,-2,w,.23,1.7,3,1.24)
   let bays=Math.round(w/3)
   for(let j=0;j<bays;j++){
    const d=w/bays,u=x-w/2+d*(j+.5),open=j===1&&x!==0
    box(u,H+.18,-2.42,d-.16,2.95,.21,3,.61)
    if(open)box(u,H+.21,-2.23,d-.33,2.78,.19,5,.23)
    else{
     box(u,H+1.06,-2.285,d-.35,1.75,.13,4,.59)
     for(let k=-7;k<=7;k++)box(u+k*(d-.45)/14,H+.96,-2.18,.041,1.96,.062,3,1.68)
     for(const y of [.96,1.16,2.57,2.85])box(u,H+y,-2.11,d-.18,.072,.098,3,1.32)
    }
    for(const s of [-1,1]){
     const p=u+s*(d/2-.086)
     box(p,H+.14,-2.17,.152,3.28,.28,6,.85)
     if(j&&s===-1)continue
     const a=u+s*d/2
     beam([a,H+.04,-1.08],[a,H+h-.35,-1.08],.147,.121,6,10,.7)
     beam([a,H,-1.08],[a,H+.28,-1.08],.245,.202,0,10)
     dou(a,H+h-.93,-1.08,1,.55)
    }
   }
   box(x,H+3.29,-1.48,w,.2,.65,7,1.2)
   if(x===0||x===-11||x===11)hip(x,H+h,-6,w+.75,12.9,2.66)
   else roof(x,H+h,-6,w+.75,13,3,'bank')
   flush()
  }
  for(const [x,w,n] of NorthMarket.inns){
   hall(x,20,w,8,n,'南街邸店','bank',H)
  }
  for(const x of NorthMarket.lodges)hall(x,-24,16,10,x===13?3:2,'北街客舍',false,H)
  for(const x of NorthMarket.eateries)hall(x,-5,18,12,x===99?2:1,'桥东食肆','bank',H)
  // Market tables, storage chests, low awning frames, lanterns and a writing desk.
  set('桥北茶肆',0,0,H+3.4,H)
  function desk(x,z,w,d,h){
   box(x,H+h-.09,z,w,.09,d,3,1.18)
   box(x,H+h-.182,z,w-.11,.096,d-.08,3,.8)
   for(const s of [-1,1])for(const j of [-1,1]){
    const u=x+s*(w*.5-.1),v=z+j*(d*.5-.093)
    box(u,H-.08,v,.079,h+.02,.079,3,.66)
    box(u,H+.08,v,.091,.042,.091,8,.74)
   }
  }
  desk(-.76,.55,1.41,.68,.89)
  box(-1.22,H+.895,.55,.22,.032,.14,5,.33)
  box(-1.22,H+.928,.55,.123,.005,.074,5,.05)
  for(let j=0;j<3;j++)beam([-.054,H+.94+j*.043,.38],[-.054,H+.94+j*.043,.72],.024,.024,1,10,1.3)
  for(const x of NorthMarket.stalls){
   desk(x,1.15,3.36,1,.81)
   for(const j of [-1,1]){
    beam([x+1.62*j,H,1.68],[x+1.62*j,H+2.85,1.68],.051,.041,3,7)
    beam([x+1.62*j,H+2.76,1.68],[x+1.62*j,H+3.32,-1.6],.062,.054,3,7)
   }
   for(let j=-3;j<=3;j++)kit.quad([x+j*.52-.26,H+2.82,1.85],[x+j*.52+.26,H+2.82,1.85],
    [x+j*.52+.26,H+3.37,-1.6],[x+j*.52-.26,H+3.37,-1.6],x<0?7:6,.85+rand()*.32)
   for(let j=0;j<11;j++){
    const a=x+rand()*2.9-1.45,z=1.19+rand()*.53-.26,b=H+.81,h=.17+rand()*.32,m=j%2?7:3
    beam([a,b,z],[a,b+h*.58,z],.094,.15,m,11,1.3)
    beam([a,b+h*.58,z],[a,b+h,z],.15,.064,m,11,1.2)
    beam([a,b+h,z],[a,b+h+.043,z],.077,.077,1,11)
   }
  }
  // Tea benches, baskets of fruit and the wheel rims of a parked handcart.
  for(let j=-4;j<=4;j++)if(Math.abs(j)>1){
   desk(j*7,9.25,2.8,.46,.43)
   for(let k=0;k<3;k++){
    const x=j*7-1+k*.49
    beam([x,H+.43,9.25],[x,H+.69,9.25],.14,.209,3,12,1.75)
    beam([x,H+.69,9.25],[x,H+.716,9.25],.218,.217,1,12)
    for(let i=-1;i<=1;i++)beam([x+i*.09,H+.68,9.25],[x+i*.09,H+.789,9.25],.07,.032,8,7)
   }
  }
  for(const x of [-20,18]){
   box(x,H+.47,9,1.9,.14,1.1,3)
   for(let j=-1;j<2;j++)box(x+j*.57,H+.61,9,.54,.45,.76,3,1.5)
   for(const s of [-1,1]){
    beam([x,H+.48,9+s*.38],[x+2.55,H+.21,9+s*.38],.046,.041,3)
    const pt=i=>[x+.48*Math.sin(i*Math.PI/12),H+.49+.48*Math.cos(i*Math.PI/12),9+s*.62]
    for(let i=0;i<24;i++){
     beam(pt(i),pt(i+1),.041,.041,3)
     if(i%2===0)beam([x,H+.49,9+s*.62],pt(i),.022,.015,3)
    }
   }
  }
  for(let j=-7;j<=9;j++){
   const x=j*4.2+.92
   beam([x,H+2.41,-.68],[x,H+3.68,-.68],.015,.015,3)
   for(const [lo,hi,r,R,m] of [[2.38,2.5,.012,.035,6],[2.5,2.57,.09,.09,3],[2.57,2.73,.09,.172,9],[2.73,2.94,.172,.172,9],[2.94,3.08,.172,.09,9],[3.08,3.13,.09,.09,3]])
    beam([x,H+lo,-.68],[x,H+hi,-.68],r,R,m,12,.86)
  }
  flush()
 }})
 const signs=[]
 for(const [x,word] of [[-26,'酒'],[-10,'茶'],[-4,'茶'],[6,'食'],[14,'布'],[23,'酒'],[32,'茶']]){
  const sheet=document.createElement('canvas');sheet.width=192;sheet.height=352
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#ebcc95';ctx.fillRect(0,0,192,352)
  ctx.strokeStyle='#883520';ctx.lineWidth=6;ctx.strokeRect(9,10,174,331)
  ctx.font='154px KaiTi,STKaiti,serif';ctx.textAlign='center';ctx.fillStyle='#37231c';ctx.fillText(word,96,225)
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;signs.push(map)
  const sign=new T.Mesh(new T.PlaneGeometry(.67,1.26),new T.MeshStandardMaterial({map,side:T.DoubleSide}))
  sign.position.set(x,2.13,1.83);lane.add(sign)
 }
 const actors=NorthMarket.letter(lane)
 return {update(camera,S){
  group.visible=S.city
  actors.update(camera,S)
 },dispose(){signs.forEach(t=>t.dispose());actors.dispose()}}
}
