// One walkable surface, including the bridge deck. u/v are city coordinates.
const Route=(()=>{
 function ground(x,z){
  const [u,v]=local(x,z)
  return Pond.height(u,v-Pond.bank(u))
 }
 function deck(u,v){return Math.abs(u)<=9.45&&Math.abs(v)<=110}
 function floorAt(x,z,city=true){
  const [u,v]=local(x,z)
  if(city&&deck(u,v))return 133.55
  return Math.max(ground(x,z),127.5)
 }
 function canStep(p,x,z){
  const [u,v]=local(x,z),[a,b]=local(p.x,p.z)
  if(Math.abs(v)<=110){
   if(Math.abs(u)>9.45&&Math.abs(u)<10.3)return false
   if(Math.abs(b)<=110&&deck(a,b)!==deck(u,v))return false
   if(deck(u,v))return true
  }
  return ground(x,z)>127.49
 }
 const onDike=p=>{const [u,d]=Pond.uv(p);return u>92&&u<957&&Math.abs(d-Pond.path(u))<8}
 const at=(u,v)=>{let [x,z]=world(u,v);return new T.Vector3(x,floorAt(x,z),z)}
 function guide(){
  const nodes=[],center=110
  for(let v=-center;v<=110;v++)nodes.push(at(0,v))
  for(let i=1;i<=12;i++){
   let a=i*Math.PI/24
   nodes.push(at(5-5*Math.cos(a),110+5*Math.sin(a)))
  }
  for(let u=6;u<=930;u++)nodes.push(Pond.at(u,Pond.path(u)))
  const end=nodes.length-1-930+243
  let heading=0,index=0,step=0,goal=0,free=false
  const bridge=p=>local(p.x,p.z)[0]>75
  return {
   get heading(){return heading},
   get running(){return step!==0},
   label(p){return step?'停止随行':bridge(p)?'走到天津桥':'走到魏王堤'},
   stop(){step=0},
   freeLook(){free=true},
   start(p,west=bridge(p)){
    let min=Infinity
    nodes.forEach((o,i)=>{
      let r=Math.hypot(o.x-p.x,o.z-p.z)
      if(r<min){min=r;index=i}
    })
    if(min>12||ground(p.x,p.z)<127.49&&!deck(...local(p.x,p.z)))return false
    if(west&&index===center&&min<.1)return false
    goal=west?center:end
    step=index>goal?-1:1
    free=false
    return true
   },
   advance(p,meters){
    while(step){
      const b=nodes[index],dist=Math.hypot(b.x-p.x,b.z-p.z)
      p.lerp(b,Math.min(1,meters/Math.max(.000001,dist)))
      if(dist>meters)break
      if(index===goal){step=0;break}
      meters-=dist;index+=step
    }
    p.y=floorAt(p.x,p.z)
    if(!step)return null
    const target=nodes[step<0?Math.max(goal,index-6):Math.min(goal,index+6)]
    heading=Math.atan2(target.x-p.x,p.z-target.z)
    return free?null:heading
   }
  }
 }
 return {floorAt,ground,canStep,onDike,guide}
})()
