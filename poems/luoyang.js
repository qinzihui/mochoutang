(async()=>{
 const $=id=>document.getElementById(id),canvas=$('view')
 const mobile=matchMedia('(pointer:coarse)').matches
 const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
 const R=gl?new T.WebGLRenderer({canvas,context:gl,logarithmicDepthBuffer:true}):null
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.075,190000),V=T.Vector3
 const A=Pond.at,L=Pond.path,along=(u,y)=>A(u,L(u),y)
 const S={season:.69,minutes:-31,clock:0,wind:1.1,angle:25,weather:0,era:'wei',velocity:0}
 const audio=soundscape()
 await load()
 const root=$('observatory').attachShadow({mode:'open'})
 root.append($('observationUI').content.cloneNode(true))
 const guide=Route.guide(),profile=Pond.profile(S.era)
 const city=new T.Scene(),forest=new T.Group(),life=new T.Group(),landRoot=new T.Group(),phases=[],halls=[]
 const surfaces=await loadSurfaces(R)
 const light=R?daylight(scene,R,camera,surfaces.uniforms):null,dayFog=scene.fog
 const lake=Pond.surface(light?.water)
 scene.add(landRoot,city,lake,forest,life)
 build(city,light?.city,profile)
 for(let m of city.children){
   let name=m.userData.groups[0]?.name||''
   if(name.startsWith('分期-'))phases.push([m,name.slice(3)])
   if(m.userData.alternate)halls.push(m)
   m.receiveShadow=true;m.castShadow=true
 }
 let observing=false,night=false
 const obs=observation({root,canvas,scene,camera,renderer:R,city,lake,guide,
  actions:{isNight:()=>night,dayTime:()=>format(solar(S.season,S.minutes).time),roam:returnToSpring,light:changeLight,
   settings:settings=>{S.eye=settings.eye;forest.visible=settings.city},lod:updateTerrain,day:drawDay}})
 const lod=terrain(landRoot,(light||obs.sun).land,profile)
 let stones
 if(R)try{stones=shoreline(life,light.U)}catch(e){console.warn('Shore detail unavailable',e.message)}
 const garden=R?grove(forest,light):null,actors=R?animals(life,garden,light):null,horse=actors?.horse
 function updateTerrain(x,z){
  lod(x,z)
  const radius=[76,126,235][quality]*Math.max(1,48/camera.fov)
  for(const m of halls){
   const {alternate,groups}=m.userData
   const b=groups[0]
   const show=!b.name.startsWith('分期-')||S.era===b.name.slice(3)
   const near=Math.hypot(b.x-x,b.z-z,camera.position.y-b.y)<radius
   m.visible=show&&near;alternate.visible=show&&!near
  }
  if(night||force){
   const mat=(night?obs.sun:light).land
   landRoot.traverse(m=>{if(m.isMesh)m.material=mat})
  }
  garden?.update(camera,quality)
  if(!night)stones?.update(camera,quality)
 }
 function changeLight(v){
  night=v||!R
  const style=night?obs.sun:light
  for(const m of city.children)m.material=night?style.cityMat:style.city
  for(const m of lake.children)m.material=style.water
  if(R){
   light.sky.visible=life.visible=!night
   obs.sun.sky.visible=night
   scene.fog=night?null:dayFog
   R.shadowMap.enabled=!night
   R.toneMapping=night?T.NoToneMapping:T.ACESFilmicToneMapping
   if(night){
    light.U.spring.value=0;light.U.daylightK.value=0;light.U.wind.value.set(0,0)
    light.key.intensity=0;light.hemi.intensity=.05
   }
  }
  force=true;obs.refresh(night)
 }
 function drawDay(dt){
  let sim=pause?0:dt;S.clock+=sim
  light.update(S,obs.settings);actors.update(S,sim,camera)
  light.draw(lake,force||frame++%[7,5,3][quality]===0);force=false
 }
 function observe(moon,tool,first=false){
  take();guide.stop();pointers.clear()
  if(mounted&&mode===0){camera.position.copy(point);camera.position.y+=S.eye}
  auto=mounted=lead=false
  if(horse)horse.visible=actors.self.g.visible=false
  canvas.onclick=canvas.onlostpointercapture=null
  observing=true;entered=false;audio.pause();window.speechSynthesis?.cancel()
  $('cover').hidden=$('hud').hidden=true;$('observatory').hidden=false
  changeLight(moon);obs.start(first,tool)
 }
 function returnToSpring(){
  if(!R)return
  guide.stop();observing=false;entered=true;changeLight(false)
  $('observatory').hidden=true
  for(const [obj,handlers] of bindings)Object.assign(obj,handlers)
  keys={};stick.fill(0);turn.fill(0);lift=0
  point=camera.position.clone();yaw=-camera.rotation.y;pitch=camera.rotation.x
  mode=Math.abs(point.y-floor(point)-S.eye)<.65?0:2
  if(!mode)ground()
  fov=camera.fov<17?57:clamp(camera.fov,17,90);crouch=false
  qualitySet(quality);panel();hide(false);audio.start()
 }
 let pixel=1,quality=mobile?0:1,frame=0,stamp=0,count=0,last=0,raf
 let entered=false,mounted=false,auto=false,lead=false,crouch=false,mode=0
 let tour=-1,pause=false,play=0,photo=false,freeze=false,force=true
 let yaw,pitch,fov=57,keys={},stick=[0,0],turn=[0,0],lift=0
 let point=along(243),held=0
 const look=(p,to)=>{
   let v=to.clone().sub(p);yaw=Math.atan2(v.x,-v.z);pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  R.setPixelRatio(pixel);R.setSize(innerWidth,innerHeight);force=true
 }
 function qualitySet(i){
  quality=i;light.post.quality(i);$('quality').selectedIndex=i
  pixel=Math.min([.86,1.12,1.5][i],Math.sqrt([710000,1650000,3150000][i]/(innerWidth*innerHeight)))
  let w=[480,832,1280][i]
  light.target.setSize(w,Math.round(w*innerHeight/innerWidth))
  let size=[768,1536,3072][i],sun=light.key
  sun.shadow.mapSize.set(size,size)
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  resize()
 }
 window.onresize=()=>qualitySet(quality);if(R)qualitySet(quality)
 const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':')
 function sync(){
  $('hud').classList.toggle('cinema',tour>=0)
  const poem=scrolls[S.era],{time,alt,day}=solar(S.season,S.minutes)
  $('title').textContent=poem.title;$('verse').textContent='唐 · '+poem.author+'\n\n'+poem.lines.join('\n')
  $('switch').textContent=poem.author+'　⇄'
  $('time').textContent=(pause?'▷ ':'')+format(time)
  $('season').value=S.season;$('day').value=day
  const date=new Date(2025,0,Math.round(day))
  $('date').value=(date.getMonth()+1)+' 月 '+date.getDate()+' 日'
  $('alt').value=Math.round(S.minutes)+' 分 · 日高 '+alt.toFixed(1)+'°'
  for(let [id,v,unit] of [['fov',fov,'°'],['wind',S.wind,' m/s'],['angle',S.angle,'°']]){
   $(id).value=v;$(id+'Out').value=Math.round(v*10)/10+unit
  }
  $('minutes').value=S.minutes;$('weather').selectedIndex=S.weather===0?0:S.weather>.7?2:1
  $('walkToBridge').textContent=guide.label(point)
  $('ride').textContent=mounted?'下马':'上马'
  $('wander').classList.toggle('on',auto);$('low').classList.toggle('on',crouch)
  $('lead').classList.toggle('on',lead);$('mode').textContent=['第一人称','第三人称','飞行'][mode]
  $('hud').classList.toggle('fly',mode===2)
  $('tour').textContent=tour>=0?'接管':'观赏'
  $('pause').textContent=pause?'继续':'暂停';$('play').textContent=play?'停止延时':'延时演变'
  let [x,d]=Pond.uv(camera.position)
  $('here').setAttribute('cx',clamp(45+x*.26,6,294))
  $('here').setAttribute('cy',clamp(96+d*.22-x*.022,6,198))
 }
 function preset(era){
   const p=scrolls[era];S.era=era;S.season=p.season;S.minutes=p.minutes;S.weather=p.weather
   for(let [m,key] of phases)m.visible=era===key
   play=0;force=true;sync()
 }
 function panel(id){
  $('panel').hidden=!id
  for(let n of ['settings','atlas','history'])$(n).hidden=n!==id
  $('panel').scrollTop=0;keys={};sync()
 }
 function hide(v){
  $('hud').hidden=v
  if(!v&&photo){photo=false;pause=freeze}
 }
 function cover(){
  guide.stop();entered=false;hide(true);$('cover').hidden=false
  audio.pause();window.speechSynthesis?.cancel()
  preset('wei');S.minutes=-28;horse.visible=false
  point=along(243);look(point,along(222));pitch=-.08;fov=57;mode=0
  auto=mounted=pause=lead=crouch=false;tour=-1;keys={};$('line').textContent=''
 }
 function enter(id){
  entered=true;$('cover').hidden=true;hide(false);panel()
  preset(id==='bai'?'bai':'wei')
  point=along(243);look(point,A(225,L(225)+4,129));pitch=-.082
  mounted=auto=id==='bai';held=0;horse.visible=mounted;if(auto)guide.start(point)
  if(id==='free'){S.season=.44;S.minutes=-48}
  audio.start();audio.read(scrolls[S.era].lines);sync()
 }
 document.querySelectorAll('[data-enter]').forEach(el=>el.onclick=()=>enter(el.dataset.enter))
 $('home').onclick=cover
 $('info').onclick=$('notes').onclick=()=>panel('history')
 $('map').onclick=()=>panel($('atlas').hidden?'atlas':null)
 $('more').onclick=()=>panel($('settings').hidden?'settings':null)
 $('close').onclick=()=>panel()
 $('hide').onclick=()=>{panel();hide(true)}
 $('photo').onclick=()=>{panel();photo=true;freeze=pause;pause=true;auto=false;hide(true)}
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
 $('recite').onchange=()=>audio.read(scrolls[S.era].lines)
 function take(){
  if(tour<0)return
  tour=-1;point=camera.position.clone();look(point,point.clone().add(camera.getWorldDirection(new V())))
  fov=camera.fov;mode=2;auto=mounted=false;$('line').textContent='';sync()
 }
 $('switch').onclick=()=>{take();guide.stop();auto=false;preset(S.era==='wei'?'bai':'wei');audio.read(scrolls[S.era].lines)}
 function stopMove(){take();guide.stop();auto=false;play=0}
 const bind=(id,fn)=>$(id).oninput=e=>{stopMove();fn(+e.target.value);force=true;sync()}
 bind('season',v=>S.season=v);bind('day',v=>S.season=(v-38)/115)
 bind('fov',v=>fov=v)
 for(let key of ['minutes','wind','angle','weather'])bind(key,v=>S[key]=v)
 $('quality').onchange=()=>qualitySet($('quality').selectedIndex)
 $('pause').onclick=$('time').onclick=()=>{pause=!pause;sync()}
 $('play').onclick=()=>{
  take();guide.stop();auto=false
  if(play)play=0
  else{S.season=0;play=1/Number($('seconds').value);pause=false;panel()}
  sync()
 }
 const floor=p=>Route.floorAt(p.x,p.z)
 function ground(){point.y=Math.max(127.52,floor(point))}
 function saddle(){
   take();guide.stop();auto=lead=crouch=false;mounted=!mounted;mode=0;ground()
   if(mounted){horse.position.copy(point);horse.rotation.set(0,-yaw,0);horse.visible=true}
   else{
    const x=point.x+Math.cos(yaw)*1.25,z=point.z+Math.sin(yaw)*1.25
    if(Route.canStep(point,x,z)){point.x=x;point.z=z;ground()}else horse.visible=false
   }
   sync()
 }
 $('ride').onclick=saddle
 function follow(ride){
  take()
  if(guide.running&&(!ride||auto)){guide.stop();auto=false}
  else if(guide.start(point)){
    auto=ride;mode=0;lead=crouch=false;held=0
    if(ride)mounted=horse.visible=true
    pause=false
  }else{panel('atlas');return}
  sync()
 }
 $('wander').onclick=()=>follow(true)
 $('walkToBridge').onclick=()=>follow(false)
 $('observe').onclick=$('settingsObs').onclick=()=>observe(false,'settings')
 function fromBridge(moon){
  const [u,v]=local(camera.position.x,camera.position.z)
  if(Math.abs(u)>9.45||Math.abs(v)>110||camera.position.y>139){
   take();mounted=false;camera.position.set(0,133.55+S.eye,0)
  }
  observe(moon,'peak')
 }
 $('peaks').onclick=()=>fromBridge(false)
 $('nightPeak').onclick=()=>fromBridge(true)
 $('winter').onclick=()=>observe(true)
 $('lead').onclick=()=>{take();guide.stop();auto=false;if(mounted)saddle();lead=!lead;horse.visible=true;mode=0;ground();sync()}
 $('mode').onclick=()=>{take();guide.stop();auto=false;mode=(mode+1)%3;if(mode===2){point=camera.position.clone();auto=mounted=lead=false}else ground();sync()}
 $('low').onclick=()=>{take();guide.stop();auto=false;if(mounted)saddle();mode=0;ground();crouch=!crouch;sync()}
 const stops=[
 ['天津桥',new V(0,133.55,0),new V(44070,1489,20940)],
 ['堤西柳径',along(243),A(225,L(225)+3,128.6)],
 ['桃花岸',A(228,18.4),A(224,15,131.45)],
 ['鸳鸯汀',A(232,Pond.lip(232)-.92),A(232,Pond.lip(232)+3.9,127.6)],
 ['洛水残照',A(179,L(179)-6),A(-40,-61,137)],
 ['全景俯瞰',A(390,88,221),A(207,25,128)],
 ['桥南楼阁',A(4,111-Pond.bank(4)),A(21,126-Pond.bank(21),140.7)],
 ['近岸浅滩',A(201,Pond.lip(201)-1.95),A(204,Pond.lip(204)+1.1,127.88)]]
 for(let [i,[title,p,to]] of stops.entries()){
  let b=document.createElement('button');b.textContent=title;$('stops').append(b)
  b.onclick=()=>{
   stopMove();mode=i===5?2:0;mounted=lead=horse.visible=false;crouch=i===3||i===7
   point=p.clone();if(!mode)ground()
   look(point.clone().add(new V(0,mode?0:crouch?.53:1.65,0)),to)
   if(i===4)S.minutes=-13
   fov=i===3?(camera.aspect<1?72:32):58;force=true;panel()
  }
 }
 $('tour').onclick=()=>{
  if(tour>=0)return take()
  guide.stop();panel();preset(S.era);mounted=auto=lead=crouch=pause=false;tour=0;mode=0;sync()
 }
 function film(dt){
  tour+=dt
  let p=scrolls[S.era],i=p.shots.findIndex(a=>tour<a[0])
  if(i<0)return take()
  let [end,a,b,target,zoom]=p.shots[i],start=i?p.shots[i-1][0]:0
  let q=Pond.smooth(start,end,tour)
  let pos=A(...a).lerp(A(...b),q)
  S.minutes=mix(p.minutes,S.era==='wei'?29:2,tour/120)
  let focus=target==='ducks'?actors.pairs[0].g.position.clone().lerp(actors.pairs[1].g.position,.5):
   target==='sun'?pos.clone().add(solar(S.season,S.minutes).sun):A(...target)
  horse.visible=S.era==='bai'&&(i===2||i===3)
  if(S.era==='bai'&&(i===1||i===4)){
   const target=i===1?garden.subjects.perch:garden.subjects.bud
   if(target){
    focus=target.clone()
    pos.copy(focus).add(new V(.61,.075,1).multiplyScalar(i===1?2.4-q*.91:1.9-q*1.02))
   }
  }
  if(horse.visible){
   let x=i===2?mix(a[0],b[0],q):214.5-3*q
   horse.position.copy(along(x));horse.lookAt(along(x+1));S.velocity=i===2?1.1:.45
   if(i===2){pos.copy(horse.position);pos.y+=2.59;focus=along(x-15,130.15)}
   else {focus=horse.position.clone().add(new V(-.5,.32,0));pos.copy(focus).add(new V(.06,.13,2.28))}
  }
  camera.position.copy(pos);camera.lookAt(focus);camera.fov=(target==='ducks'&&camera.aspect<1?62:zoom)-2*q
  const marks=S.era==='bai'?[0,40,65,90,120]:[0,10,20,31,40,60,80,105,120]
  const index=marks.findIndex(a=>a>tour)-1
  $('line').textContent=$('caption').checked?p.lines[index]:''
  $('line').style.opacity=Math.min(1,Math.sin(Math.PI*((tour-marks[index])/(marks[index+1]-marks[index])))*4)
 }
 let dragged=false
 const pointers=new Map()
 function gap(){let [a,b]=[...pointers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{if(!entered)return;dragged=false;panel();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  let prev=pointers.get(e.pointerId);if(!prev)return
  dragged=true;take();guide.freeLook()
  let z=pointers.size===2?gap():0
  pointers.set(e.pointerId,e)
  if(z)fov=clamp(fov*z/Math.max(1,gap()),17,90)
  else{yaw-=(e.clientX-prev.clientX)*fov*D/innerHeight;pitch=clamp(pitch+(e.clientY-prev.clientY)*fov*D/innerHeight,-1.52,1.52)}
  force=true
 }
 canvas.onclick=()=>{if(entered&&$('hud').hidden&&!dragged)hide(false)}
 canvas.onwheel=e=>{take();fov=clamp(fov+e.deltaY*.028,17,90);force=true}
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
 Array.from($('lift').children).forEach((b,i)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift=i?-1:1};b.onlostpointercapture=()=>lift=0})
 window.onkeydown=e=>{
  if(!entered||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  let k=e.key.toLowerCase()
  if(k==='escape'){panel();hide(false);take();return}
  if(k==='h'){hide(!$('hud').hidden);return}
  if(k==='p'){light.draw(lake,true);let a=document.createElement('a');a.download='魏王堤.png';a.href=canvas.toDataURL();a.click();return}
  let action={r:'ride',v:'mode',f:'wander',c:'low',' ':'pause'}[k]
  if(action){e.preventDefault();$(action).click();return}
  if('wasdeq'.includes(k)){take();guide.stop();auto=false}
  keys[k]=1
 }
 window.onkeyup=e=>keys[e.key.toLowerCase()]=0
 window.onblur=()=>keys={}
 window.addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden){suspend();if(entered)audio.start();raf=requestAnimationFrame(animate)}})
 function explore(dt){
  const side=(keys.d||0)-(keys.a||0)+stick[0],ahead=(keys.w||0)-(keys.s||0)+stick[1]
  yaw+=turn[0]*dt*1.6;pitch=clamp(pitch+turn[1]*dt*1.2,-1.52,1.52)
  let speed=(mode===2?15:mounted?2.1:1.72)*(keys.shift?mode===2?7:2.2:1)
  S.velocity=0;S.graze=false
  if(side||ahead){guide.stop();auto=false}
  if(turn[0]||turn[1])guide.freeLook()
  if(guide.running){
   held+=dt
   S.graze=auto&&held%27>23
   if(!pause&&!S.graze){
    S.velocity=keys.shift?10:auto?1.06:3.1
    let target=guide.advance(point,S.velocity*dt)
    if(target!=null){
     yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*Math.min(1,dt*6)
     pitch+=(-.084-pitch)*Math.min(1,dt*5)
    }
    if(!guide.running)auto=false
   }
   if(mounted){horse.position.copy(point);horse.rotation.set(0,-guide.heading,0)}
  }else{
   let next=point.clone()
   next.x+=(side*Math.cos(yaw)+ahead*Math.sin(yaw))*speed*dt
   next.z+=(side*Math.sin(yaw)-ahead*Math.cos(yaw))*speed*dt
   if(mode===2){
    next.y+=((keys.e||0)-(keys.q||0)+lift+ahead*Math.sin(pitch))*speed*dt
    next.y=clamp(next.y,Math.max(127.64,floor(next)+.14),4500);point=next
   }else{
    if(Route.canStep(point,next.x,next.z)){
     point=next;ground()
     if(mounted||lead)S.velocity=Math.hypot(side,ahead)*speed
    }
    if(mounted){
     horse.position.copy(point)
     if(S.velocity)horse.rotation.set(0,-yaw,0)
    }
    if(lead){
     let to=point.clone().add(new V(-Math.cos(yaw)-1.6*Math.sin(yaw),0,-Math.sin(yaw)+1.6*Math.cos(yaw)))
     horse.position.lerp(to,Math.min(1,dt*6));horse.position.y=floor(horse.position);horse.rotation.y=-yaw
    }
   }
  }
  if(mounted)horse.visible=true
  if(entered&&tour<0&&count%8===0){
   const [u,v]=local(point.x,point.z)
   $('home').textContent=Math.abs(u)<10&&Math.abs(v)<111?'‹　天津桥':'‹　魏王堤'
  }
  camera.position.copy(point);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.fov=fov
  if(mode!==2)camera.position.y+=mounted?2.59+.025*Math.sin(S.clock*7)*Math.min(1,S.velocity):crouch?.54:S.eye
  if(mounted)camera.position.addScaledVector(new V(Math.sin(horse.rotation.y),0,Math.cos(horse.rotation.y)),.13)
  if(mode===1){
   camera.position.addScaledVector(camera.getWorldDirection(new V()),-4.1);camera.position.y+=.74
   camera.position.y=Math.max(camera.position.y,floor(camera.position)+.33)
  }
 }
 function animate(t){
  let dt=last?Math.min(.13,(t-last)*.001):0;last=t
  if(observing){
   obs.tick(t);$('wait').hidden=true;raf=requestAnimationFrame(animate);return
  }
  let sim=pause?0:dt
  S.clock+=sim
  if(tour>=0)film(sim)
  else{
   if(entered&&!play)S.minutes=Math.min(90,S.minutes+sim*Number($('speed').value)/60)
   if(play){S.season=Math.min(1,S.season+play*sim);if(S.season>=1)play=0}
   explore(dt)
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  updateTerrain(camera.position.x,camera.position.z)
  light.update(S,obs.settings);actors.update(S,sim,camera)
  actors.self.g.visible=mode===1&&tour<0
  if(actors.self.g.visible){
    actors.self.g.position.copy(point);actors.self.g.rotation.y=mounted?horse.rotation.y:-yaw
    if(mounted)actors.self.g.position.y+=.97
    actors.self.feet.forEach((f,j)=>f.position.z=(j?1:-1)*.15*Math.sin(S.clock*6)*(keys.w||keys.s||0))
  }
  if(entered&&!pause)audio.update(S,camera,sim)
  light.draw(lake,force||frame++%[7,5,3][quality]===0);force=false
  if(t-stamp>1000){
   const fps=count*1000/(t-stamp)
   window.stats={fps,position:camera.position.toArray(),direction:camera.getWorldDirection(new V()).toArray(),fov:camera.fov,season:S.season,era:S.era,tri:R.info.render.triangles,calls:R.info.render.calls,pixel,geometries:R.info.memory.geometries}
   if(count>5&&fps<(mobile?25:34)&&pixel>.82){pixel=Math.max(.82,pixel*.9);resize()}
   count=0;stamp=t
  }
  if(count++%8===0&&entered)sync()
  $('wait').hidden=true
  raf=requestAnimationFrame(animate)
 }
 function suspend(){cancelAnimationFrame(raf);audio.pause();last=0}
 document.onvisibilitychange=()=>{suspend();if(!document.hidden){if(entered)audio.start();raf=requestAnimationFrame(animate)}}
 window.addEventListener('pagehide',e=>{
  suspend();if(e.persisted)return
  audio.stop();scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.dispose?.()})
  obs.sun.dispose?.();surfaces?.dispose();light?.post.dispose();light?.target.dispose();light?.key.shadow.dispose();garden?.depth.dispose();R?.dispose()
 })
 const bindings=[[canvas,['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture','onclick','onwheel']],
  [window,['onkeydown','onkeyup','onblur','onresize']]].map(([el,list])=>[el,Object.fromEntries(list.map(key=>[key,el[key]]))])
 window.worldState=()=>({scene:scene.uuid,city:city.uuid,terrain:landRoot.uuid,camera:camera.uuid,
  uv:local(camera.position.x,camera.position.z),y:camera.position.y,night,observing,mounted,walking:guide.running,
  willows:garden?.trees.filter(t=>!t.peach).length})
 if(R){cover();changeLight(false)}
 else{root.getElementById('return').hidden=root.getElementById('light').hidden=true}
 if(!R||location.hash!=='#spring')observe(true,null,true)
 raf=requestAnimationFrame(animate)
})().catch(e=>{document.getElementById('wait').textContent='加载失败 · '+e.message;console.error(e)})
