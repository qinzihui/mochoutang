function roaming(S,{camera,guide,actors,film,ui,$,canvas,stops}){
 const V=T.Vector3,rig=S.view,horse=actors.horse,take=film.take
 let held=0,keys={},lift=0,stick=[0,0],turn=[0,0]
 const panel=id=>ui.panel(id),hide=v=>ui.hide(v),sync=()=>{ui.dirty=true}
 const floor=p=>Route.floorAt(p.x,p.z,S.city)
 function ground(){rig.point.y=Math.max(127.52,floor(rig.point))}
 function saddle(){
   ui.rise?.()
   take();guide.stop();rig.auto=rig.lead=rig.crouch=false;rig.mounted=!rig.mounted;rig.mode=0;ground()
   if(rig.mounted){horse.position.copy(rig.point);horse.rotation.set(0,-rig.yaw,0);horse.visible=true}
   else{
    const x=rig.point.x+Math.cos(rig.yaw)*1.25,z=rig.point.z+Math.sin(rig.yaw)*1.25
    if(Route.canStep(rig.point,x,z,S.city)){rig.point.x=x;rig.point.z=z;ground()}else horse.visible=false
   }
   sync()
 }
 $('ride').onclick=saddle
 function follow(ride){
  take()
  if(guide.running&&(!ride||rig.auto)){guide.stop();rig.auto=false}
  else if(guide.start(rig.point)){
    rig.auto=ride;rig.mode=0;rig.lead=rig.crouch=false;held=0
    if(ride)rig.mounted=horse.visible=true

  }else{panel(5);return}
  sync()
 }
 for(const road of ['west','south'])$(road).onclick=()=>{
  ui.rise?.()
  if(guide.trip){stop();sync();return}
  take();guide.stop()
  if(!guide[road](rig.point)){$('journey').textContent=road==='west'?'请先前往天津桥、堤西柳径或上阳宫中轴。':'请先前往堤西柳径、天津桥、定鼎门或山门。';return}
  rig.scope=rig.crouch=rig.lead=rig.auto=false;rig.mode=0;rig.fov=57
  rig.mounted=horse.visible=true
  rig.pace=+$('pace').value
  panel()
 }
 $('trip').onclick=()=>{stop();sync()}
 $('pace').onchange=()=>rig.pace=+$('pace').value
 $('wander').onclick=()=>follow(true)
 $('walkToBridge').onclick=()=>!guide.running&&(rig.point.z>500||Shangyang.name(rig.point))?panel(5):follow(false)
 $('lead').onclick=()=>{take();guide.stop();rig.auto=false;if(rig.mounted)saddle();rig.lead=!rig.lead;horse.visible=true;rig.mode=0;ground();sync()}
 $('mode').onclick=()=>{if(rig.scope){$('wide').click();return}take();guide.stop();rig.auto=false;rig.mode=(rig.mode+1)%3;if(rig.mode===2){rig.point=camera.position.clone();rig.auto=rig.mounted=rig.lead=horse.visible=false}else ground();sync()}
 $('low').onclick=()=>{take();guide.stop();rig.auto=false;if(rig.mounted)saddle();rig.mode=0;ground();rig.crouch=!rig.crouch;sync()}
 let dragged=false
 const pointers=new Map()
 function gap(){let [a,b]=[...pointers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{dragged=false;panel();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  let prev=pointers.get(e.pointerId);if(!prev)return
  dragged=true;take();guide.freeLook()
  let z=pointers.size===2?gap():0
  pointers.set(e.pointerId,e)
  if(z)rig.fov=clamp(rig.fov*z/Math.max(1,gap()),1,100)
  else{
   // Original bridge interaction: drag the scenery, with sensitivity tied to the lens.
   const sensitivity=1.08*rig.fov*D/innerHeight
   rig.yaw-=(e.clientX-prev.clientX)*sensitivity
   rig.pitch=clamp(rig.pitch+(e.clientY-prev.clientY)*sensitivity,-1.52,1.52)
  }
  ui.dirty=true
 }
 canvas.onclick=event=>{if($('hud').hidden&&!dragged)hide(false);else if(!dragged)ui.pick?.(event.clientX,event.clientY)}
 canvas.onwheel=e=>{take();rig.fov=clamp(rig.fov+e.deltaY*.028,1,100);ui.dirty=true}
 for(let [id,v] of [['left',stick],['right',turn]]){
  const el=$(id)
  function move(e){
   if(!el.hasPointerCapture(e.pointerId))return
   let rect=el.getBoundingClientRect()
   v[0]=clamp((e.clientX-rect.left-rect.width/2)/26,-1,1)
   v[1]=clamp((rect.top+rect.height/2-e.clientY)/26,-1,1)
   el.style.setProperty('--x',v[0]*22+'px');el.style.setProperty('--y',-v[1]*22+'px')
  }
  el.onpointerdown=e=>{take();el.setPointerCapture(e.pointerId);move(e)}
  el.onpointermove=move;el.onlostpointercapture=()=>{v.fill(0);el.removeAttribute('style')}
 }
 Array.from($('lift').children).forEach((b,i)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(rig.mode!==2)fly(camera.position);lift=i?-1:1};b.onlostpointercapture=()=>lift=0})
 function explore(dt){
  const side=(keys.d||0)-(keys.a||0)+stick[0],ahead=(keys.w||0)-(keys.s||0)+stick[1]
  rig.yaw+=turn[0]*dt*1.6;rig.pitch=clamp(rig.pitch+turn[1]*dt*1.2,-1.52,1.52)
  const speed=rig.moveRate*(rig.mode===2?Math.max(rig.speed,rig.point.y*.26):rig.mounted?2.1:1.72)*(keys.shift?rig.mode===2?7:2.2:1)
  rig.velocity=0;rig.graze=false
  if(side||ahead){ui.rise?.();guide.stop();rig.auto=false}
  if(turn[0]||turn[1])guide.freeLook()
  if(guide.running){
   held+=dt
   rig.graze=rig.auto&&held%27>23
   if(!rig.graze){
    rig.velocity=guide.trip?(keys.shift?13:8):rig.moveRate*(keys.shift?10:rig.auto?1.06:3.1)
    let target=guide.advance(rig.point,rig.velocity*dt*(guide.trip?(rig.pace||1):1))
    if(target!=null){
     rig.yaw+=Math.atan2(Math.sin(target-rig.yaw),Math.cos(target-rig.yaw))*Math.min(1,dt*6)
     rig.pitch+=(-.084-rig.pitch)*Math.min(1,dt*5)
    }
    if(!guide.running)rig.auto=false
   }
   if(rig.mounted){horse.position.copy(rig.point);horse.rotation.set(0,-guide.heading,0)}
  }else{
   let next=rig.point.clone()
   next.x+=(side*Math.cos(rig.yaw)+ahead*Math.sin(rig.yaw))*speed*dt
   next.z+=(side*Math.sin(rig.yaw)-ahead*Math.cos(rig.yaw))*speed*dt
   if(rig.mode===2){
    next.y+=((keys.e||keys[" "]||0)-(keys.q||0)+lift+ahead*Math.sin(rig.pitch)*(Math.abs(rig.pitch)>1.5?0:1))*speed*dt
    next.y=clamp(next.y,Math.max(127.64,floor(next)+.14),100000);rig.point=next
   }else{
    // Sample the entire movement at high speed, including thin parapets and walls.
    const distance=rig.point.distanceTo(next),steps=Math.ceil(distance/.32)
    let travelled=0
    for(let n=steps;n>0;n--){
     const x=mix(rig.point.x,next.x,1/n),z=mix(rig.point.z,next.z,1/n)
     if(!Route.canStep(rig.point,x,z,S.city))break
     rig.point.set(x,rig.point.y,z);ground();travelled+=distance/steps
    }
    if(dt)rig.velocity=travelled/dt
    if(rig.mounted){
     horse.position.copy(rig.point)
     if(rig.velocity)horse.rotation.set(0,-rig.yaw,0)
    }
    if(rig.lead){
     let to=rig.point.clone().add(new V(-Math.cos(rig.yaw)-1.6*Math.sin(rig.yaw),0,-Math.sin(rig.yaw)+1.6*Math.cos(rig.yaw)))
     horse.position.lerp(to,Math.min(1,dt*6));horse.position.y=floor(horse.position);horse.rotation.y=-rig.yaw
    }
   }
  }
  if(rig.mounted)horse.visible=true
  camera.position.copy(rig.point);camera.rotation.set(rig.pitch,-rig.yaw,0,'YXZ');camera.fov=rig.fov
  if(rig.mode!==2)camera.position.y+=rig.mounted?2.59+.025*Math.sin(S.clock*7)*Math.min(1,rig.velocity):rig.rest==='lie'?.84:rig.rest?1.44:rig.crouch?.54:rig.eye
  if(rig.mounted)camera.position.addScaledVector(new V(Math.sin(horse.rotation.y),0,Math.cos(horse.rotation.y)),.13)
  if(rig.mode===1&&!rig.scope){
   camera.position.addScaledVector(camera.getWorldDirection(new V()),-4.1);camera.position.y+=.74
   camera.position.y=Math.max(camera.position.y,floor(camera.position)+.33)
  }
 }

 function release(){
  keys={};stick.fill(0);turn.fill(0);lift=0;pointers.clear()
 }
 function aim(target){
  const v=target.clone().sub(camera.position)
  rig.yaw=Math.atan2(v.x,-v.z);rig.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 }
 function stop(){ui.rise?.();take();guide.stop();rig.auto=false}
 function fly(p){
  stop();rig.mode=2;rig.lead=rig.mounted=horse.visible=false
  rig.point.copy(p)
 }
 function go(i){
  stop();release()
  const [,p,to,options={}]=stops[i]
  rig.mode=options.fly?2:0
  rig.crouch=!!options.low
  rig.lead=rig.scope=rig.mounted=horse.visible=false
  rig.point.copy(p)
  if(!rig.mode)ground()
  rig.fov=options.fov?(camera.aspect<1?72:options.fov):57
  explore(0);aim(to);explore(0);panel()
 }
 function preset(id,restore=true){
  const p=presets[id]
  go(p.spawn)
  if(!restore)return
  S.restore(p)
  if(p.heading){rig.yaw=p.heading[0]*D;rig.pitch=p.heading[1]*D}
  if(p.ride)follow(true)
  explore(0)
 }
 window.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='escape'){ui.rise?.();panel();hide(false);take();return}
  if(e.target.matches('input:not([type=range]):not([type=checkbox]),textarea')&&k.length===1)return
  if(k==='['||k===']'){e.preventDefault();ui.stepMove(k==='['?-1:1);return}
  const action={h:'hide',p:'photo',m:'map',r:'ride',v:'mode',f:'wander',c:'low'}[k]
  if(action){e.preventDefault();$(action).click();return}
  if(k===' '||'wasdeq'.includes(k)){
   e.preventDefault();stop()
   if(rig.mode!==2&&(k===' '||k==='e'))fly(camera.position)
  }
  keys[k]=1
 }
 window.onkeyup=e=>keys[e.key.toLowerCase()]=0
 window.onblur=release
 return {go,aim,fly,preset,stop,release,explore}
}
