Longmen.southRoad=({group,light})=>{
 const woods=Longmen.forest(group,light,1224),trees=[],R=woods.rand
 const villages=new T.Group();group.add(villages)
 build(villages,light.city,{construct({set,flush,box,roof,beam}){
  for(let z=520;z<11100;z+=15+R()*22){
   for(const side of [-1,1]){
    const x=Longmen.road(z)+side*((z<3700?16:6)+R()*11)
    if(Math.abs(z-3611)>54&&R()>.16)trees.push([x,z,6+R()*8])
    if(z<3900)continue
    if(R()<.34){
     const x1=x+side*(41+R()*56),y=ground(x1,z)
     if(Longmen.margin(x1,z)<26)continue
     set('南郊村落',x1,z,y+6,y)
     box(x1,y-2,z,13,5.5,8,1,.7);roof(x1,y+3.46,z,15,9.9,2.5)
     box(x1-side*6.51,y,z, .12,2.57,1.76,3)
     for(const b of [-1,1])box(x1-side*6.51,y+.92,z+b*2.3,.14,1.48,1.25,4,.55)
     for(let j=0;j<5;j++)trees.push([x1+(R()-.5)*39,z+11+R()*15,8+R()*5])
    }
    for(let k=0;k<3;k++)trees.push([x+side*(77+R()*246),z+R()*27,6+R()*11])
   }
   if(z%454<35)flush()
  }
 }})
 woods.plant(trees)
 return {update(cam,S){woods.update(cam,S);villages.visible=S.city&&cam.position.z<12200},dispose:woods.dispose}
}
