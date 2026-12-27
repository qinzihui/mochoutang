// Cinematic paths run on the same clock and camera as free exploration.
function filmDirector(S,camera,actors,garden,guide,$){
 const V=T.Vector3,A=Pond.at,along=u=>A(u,Pond.path(u)),horse=actors.horse,rig=S.view
 let tour=-1,savedRate=1,shot=-1
 // Freeze only the last rendered picture of a date-changing shot. The incoming
 // scene stays live; no second scene graph or additional render loop is needed.
 let hold=null,heldAt=-1,captureAt=-1
 function afterDraw(view){
  if(captureAt<0||heldAt===captureAt)return
  if(!hold){
   hold=document.createElement('canvas')
   hold.style.cssText='display:block;width:100%;height:100%'
   $('veil').append(hold)
  }
  const scale=Math.min(1,1500/Math.max(view.width,view.height))
  hold.width=Math.round(view.width*scale);hold.height=Math.round(view.height*scale)
  hold.getContext('2d',{alpha:false}).drawImage(view,0,0,hold.width,hold.height)
  heldAt=captureAt
 }
 function transition(p,start,end,dt){
  const duration=p.crossfade?.includes(start)?1.28:0
  captureAt=p.crossfade?.includes(end)&&end-tour<=Math.min(.7,Math.max(.1,dt*1.8))?end:-1
  const cross=duration>0&&tour-start<duration&&heldAt===start
  if(hold)hold.hidden=!cross
  const fromCut=p.linked?.includes(start)||duration?1:tour-start
  const toCut=p.linked?.includes(end)||p.crossfade?.includes(end)?1:end-tour
  const fade=p.dissolve ? .85 : .48
  $('veil').style.opacity=cross?1-Pond.smooth(0,duration,tour-start):.82*(1-Pond.smooth(0,fade,Math.min(fromCut,toCut)))
 }
 function take(){
  if(tour<0)return
  // Hand the flight back to the simulation at the current position.
  if(S.followTime>=135)S.birdEpoch=S.clock-(S.followTime-135)
  if(S.epoch!=null){
   S.clearCue()
   S.initialWeather={type:S.weather,at:S.time}
   S.weather='自动'
  }
  S.followTime=null;S.rate=savedRate;S.paused=false;tour=shot=-1;setStage(false);rig.point=camera.position.clone();rig.yaw=-camera.rotation.y;rig.pitch=camera.rotation.x
  rig.fov=camera.fov;rig.mode=2;horse.visible=rig.auto=rig.mounted=false;$('line').textContent=''
 }
 function setStage(on){
  if(!on){
   hold?.remove();hold=null;heldAt=captureAt=-1
  }
  $('hud').classList.toggle('cinema',on)
  $('reel').hidden=!on
  $('veil').style.opacity=0
 }
 function setRate(p,i){
  if(p.minutes)S.rate=60*(p.minutes[i+1]-p.minutes[i])/(p.shots[i][0]-(p.shots[i-1]?.[0]||0))
 }
 $('filmRate').value=String(S.filmRate)
 $('filmRate').onchange=()=>{S.filmRate=Number($('filmRate').value)||1}
 $('leaveFilm').onclick=take
 $('pauseFilm').onclick=()=>S.paused=!S.paused
 function film(dt){
  tour+=dt
  let p=presets[S.preset],i=p.shots.findIndex(a=>tour<a[0])
  if(i<0)return take()
  let [end,a,b,target,zoom]=p.shots[i],start=i?p.shots[i-1][0]:0
  let q=Pond.smooth(start,end,tour)
  if(shot!==i){
   shot=i;setRate(p,i)
   $('chapter').textContent=p.scenes?.[i]||p.title
  }
  $('pauseFilm').textContent=S.paused?'继续':'暂停'
  $('filmBar').style.transform='scaleX('+tour/p.shots.at(-1)[0]+')'
  transition(p,start,end,dt)
  const palace=([x,h,z])=>Shangyang.at(x,z,Shangyang.H+h)
  const from=p.origin==='palace'?((...args)=>palace(args)):p.origin==='world'?((x,y,z)=>new V(x,y,z)):p.origin==='city'?((u,v,y)=>{const [x,z]=world(u,v);return new V(x,y,z)}):A
  let pos=from(...a).lerp(from(...b),q)

  if(p.oriole)S.followTime=tour
  if(p.birdTrack){
   const j=p.birdTrack.findIndex(k=>k[0]>tour)
   const [x,y]=p.birdTrack[j-1],[X,Y]=p.birdTrack[j]
   S.followTime=mix(y,Y,(tour-x)/(X-x))
  }
  if(p.ageTrack&&S.epoch!=null){
   const [first,last,birth]=p.ageTrack
   if(tour>=first&&tour<last)$('chapter').textContent=p.scenes[i]+'　'+(Math.round(S.portraitYear)-birth)+' 岁'
  }
  const coach=target==='coach'||target==='passenger'
  if(coach){
   const z=Shangyang.coach(tour)
   pos=palace([mix(a[0],b[0],q),mix(a[1],b[1],q),z+mix(a[2],b[2],q)])
   target=target==='passenger'?[0,2.01,z]:[0,1.6,z-1.22]
  }
  const flight=target==='oriole'?Shangyang.bird(S.followTime):null
  if(flight){
   const padding=camera.aspect<1?Math.max(1,.65/camera.aspect):1
   pos.set(...a).lerp(new V(...b),q).multiplyScalar(padding).add(flight.pos)
  }
  let focus=flight?flight.pos:target==='ducks'?actors.pairs[0].g.position.clone().lerp(actors.pairs[1].g.position,.5):
   target==='sun'||target==='moon'?pos.clone().addScaledVector(S.sky[target].dir,800).add(new V(0,target==='moon'?-108:0,0)):
   target==='song'?new V(44070,1489-S.bend*186,20940):from(...target)
  if(p.linked?.includes(start))focus=from(...p.shots[i-1][3]).lerp(focus,q)
  const horseShot=p.horseShots?.[i],subject=p.subjects?.[i]
  horse.visible=!!horseShot||coach
  if(!horse.visible)rig.velocity=0
  if(coach){
   horse.position.copy(Shangyang.at(0,Shangyang.coach(tour)-3.08,135.14))
   horse.rotation.set(0,6.45*D,0);rig.velocity=1.1
  }
  if(subject){
   const target=garden.subjects[subject]
   if(target){
    focus=target.clone()
    pos.copy(focus).add(new V(.61,.075,1).multiplyScalar(subject==='perch'?2.4-q*.91:1.9-q*1.02))
   }
  }
  if(horseShot){
   let x=horseShot==='saddle'?mix(a[0],b[0],q):214.5-3*q
   horse.position.copy(along(x));horse.lookAt(along(x+1));rig.velocity=horseShot==='saddle'?1.1:.45
   if(horseShot==='saddle'){pos.copy(horse.position);pos.y+=2.59;focus=along(x-15,130.15)}
   else {focus=horse.position.clone().add(new V(-.5,.32,0));pos.copy(focus).add(new V(.06,.13,2.28))}
  }
  // Each two-person shot can reserve a minimum horizontal field on narrow screens.
  const framing=p.minAspect?.[i]
  if(framing>camera.aspect)pos.sub(focus).multiplyScalar(framing/camera.aspect).add(focus)
  camera.position.copy(pos);camera.rotation.order="YXZ";camera.lookAt(focus);camera.fov=target==='ducks'&&camera.aspect<1?62:mix(zoom,p.shots[i][5]??zoom-2,q)
  if(camera.aspect<1&&p.scenes)camera.fov=Math.min(96,camera.fov*1.35)
  rig.point.copy(pos);rig.yaw=-camera.rotation.y;rig.pitch=camera.rotation.x;rig.fov=camera.fov
  const marks=p.marks??Array.from({length:p.lines.length+1},(_,j)=>p.shots.at(-1)[0]*j/p.lines.length)
  const index=marks.findIndex(a=>a>tour)-1
  $('line').textContent=$('caption').checked?p.lines[index]:''
  $('line').style.opacity=Math.min(1,Math.sin(Math.PI*((tour-marks[index])/(marks[index+1]-marks[index])))*4)
 }
 return {take,film,afterDraw,get running(){return tour>=0},start(cue=0){
  guide.stop();rig.mounted=rig.auto=rig.lead=rig.crouch=S.paused=false;rig.mode=0;rig.scope=false;tour=cue;savedRate=S.rate;const p=presets[S.preset];rig.velocity=0;if(p.epochs){S.rate=1;S.epoch=-1;S.clock=cue;S.advance(0)}setRate(p,0);if(cue&&p.minutes)S.seek(S.time+60*p.minutes[p.shots.findIndex(a=>cue<a[0])]);setStage(true)
 }}
}
