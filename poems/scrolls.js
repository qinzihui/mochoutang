// Cinematic paths run on the same clock and camera as free exploration.
function filmDirector(S,camera,actors,garden,guide,$){
 const V=T.Vector3,A=Pond.at,along=u=>A(u,Pond.path(u)),horse=actors.horse,rig=S.view
 let tour=-1,savedRate=1
 function take(){
  if(tour<0)return
  S.rate=savedRate;tour=-1;rig.point=camera.position.clone();rig.yaw=-camera.rotation.y;rig.pitch=camera.rotation.x
  rig.fov=camera.fov;rig.mode=2;horse.visible=rig.auto=rig.mounted=false;$('line').textContent=''
 }
 function film(dt){
  tour+=dt
  let p=presets[S.preset],i=p.shots.findIndex(a=>tour<a[0])
  if(i<0)return take()
  let [end,a,b,target,zoom]=p.shots[i],start=i?p.shots[i-1][0]:0
  let q=Pond.smooth(start,end,tour)
  const from=p.origin==="world"?((x,z,y)=>new V(x,y,z)):A
  let pos=from(...a).lerp(from(...b),q)

  let focus=target==='ducks'?actors.pairs[0].g.position.clone().lerp(actors.pairs[1].g.position,.5):
   target==='sun'?pos.clone().add(S.sky.sun.dir):p.origin==='world'?from(...target):p.targetFrame==='world'?new V(...target):A(...target)
  const horseShot=p.horseShots?.[i],subject=p.subjects?.[i]
  horse.visible=!!horseShot
  if(subject){
   const target=garden.subjects[subject]
   if(target){
    focus=target.clone()
    pos.copy(focus).add(new V(.61,.075,1).multiplyScalar(subject==='perch'?2.4-q*.91:1.9-q*1.02))
   }
  }
  if(horse.visible){
   let x=horseShot==='saddle'?mix(a[0],b[0],q):214.5-3*q
   horse.position.copy(along(x));horse.lookAt(along(x+1));rig.velocity=horseShot==='saddle'?1.1:.45
   if(horseShot==='saddle'){pos.copy(horse.position);pos.y+=2.59;focus=along(x-15,130.15)}
   else {focus=horse.position.clone().add(new V(-.5,.32,0));pos.copy(focus).add(new V(.06,.13,2.28))}
  }
  camera.position.copy(pos);camera.rotation.order="YXZ";camera.lookAt(focus);camera.fov=(target==='ducks'&&camera.aspect<1?62:zoom)-2*q
  rig.point.copy(pos);rig.yaw=-camera.rotation.y;rig.pitch=camera.rotation.x;rig.fov=camera.fov
  const marks=p.marks??Array.from({length:p.lines.length+1},(_,j)=>p.shots.at(-1)[0]*j/p.lines.length)
  const index=marks.findIndex(a=>a>tour)-1
  $('line').textContent=$('caption').checked?p.lines[index]:''
  $('line').style.opacity=Math.min(1,Math.sin(Math.PI*((tour-marks[index])/(marks[index+1]-marks[index])))*4)
 }
 return {take,film,get running(){return tour>=0},start(){
  guide.stop();rig.mounted=rig.auto=rig.lead=rig.crouch=S.paused=false;rig.mode=0;rig.scope=false;tour=0;savedRate=S.rate;const p=presets[S.preset];if(p.durationHours)S.rate=p.durationHours*3600/p.shots.at(-1)[0]
 }}
}
