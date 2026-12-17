(async()=>{
 const $=id=>document.getElementById(id),canvas=$('view')
 const mobile=matchMedia('(pointer:coarse)').matches
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.075,86000),V=T.Vector3
 const A=Pond.at,L=Pond.path,along=(u,y)=>A(u,L(u),y)
 const S={season:.69,minutes:-31,clock:0,wind:1.1,angle:25,weather:0,era:'wei',velocity:0}
 const light=daylight(scene,R,camera),audio=soundscape()
 await load()
 const profile=Pond.profile(S.era),lod=terrain(scene,light.land,profile)
 const city=new T.Group(),phases=[];scene.add(city);build(city,light.city,profile)
 for(let m of city.children){
   let name=m.userData.groups[0]?.name||''
   if(name.startsWith('分期-'))phases.push([m,name.slice(3)])
   m.receiveShadow=true;m.castShadow=true;delete m.userData.groups
 }
 const lake=Pond.surface(light.water);scene.add(lake)
 const garden=grove(scene,light),actors=animals(scene,garden,light),horse=actors.horse
 let pixel=1,quality=mobile?1:2,frame=0,stamp=0,count=0,last=0,raf
 let entered=false,mounted=false,auto=false,lead=false,crouch=false,mode=0,dir=-1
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
  quality=i;$('quality').selectedIndex=i
  pixel=Math.min([.73,.91,1.12,1.58][i],Math.sqrt([650000,1050000,1720000,3150000][i]/(innerWidth*innerHeight)))
  let w=[448,640,896,1336][i]
  light.target.setSize(w,Math.round(w*innerHeight/innerWidth))
  let size=[768,1024,2048,3072][i],sun=light.key
  sun.shadow.mapSize.set(size,size)
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  resize()
 }
 window.onresize=()=>qualitySet(quality);qualitySet(quality)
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
  entered=false;hide(true);$('cover').hidden=false
  audio.pause();window.speechSynthesis?.cancel()
  preset('wei');S.minutes=-28;horse.visible=false
  point=along(243);look(point,along(222));pitch=-.08;fov=57;mode=0
  auto=mounted=pause=lead=crouch=false;tour=-1;keys={};$('line').textContent=''
 }
 function enter(id){
  entered=true;$('cover').hidden=true;hide(false);panel()
  preset(id==='bai'?'bai':'wei')
  point=along(243);look(point,A(225,L(225)+4,129));pitch=-.082
  mounted=auto=id==='bai';dir=-1;held=0;horse.visible=mounted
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
 $('switch').onclick=()=>{take();auto=false;preset(S.era==='wei'?'bai':'wei');audio.read(scrolls[S.era].lines)}
 function stopMove(){take();auto=false;play=0}
 const bind=(id,fn)=>$(id).oninput=e=>{stopMove();fn(+e.target.value);force=true;sync()}
 bind('season',v=>S.season=v);bind('day',v=>S.season=(v-38)/115)
 bind('fov',v=>fov=v)
 for(let key of ['minutes','wind','angle','weather'])bind(key,v=>S[key]=v)
 $('quality').onchange=()=>qualitySet($('quality').selectedIndex)
 $('pause').onclick=$('time').onclick=()=>{pause=!pause;sync()}
 $('play').onclick=()=>{
  take();auto=false
  if(play)play=0
  else{S.season=0;play=1/Number($('seconds').value);pause=false;panel()}
  sync()
 }
 function floor(p){
  let [u,d]=Pond.uv(p)
  return Math.abs(u)<=9.65&&Math.abs(d+Pond.bank(u))<=110?133.55:Pond.height(u,d)
 }
 function ground(){point.y=Math.max(127.52,floor(point))}
 function saddle(){
   take();auto=lead=crouch=false;mounted=!mounted;mode=0;ground()
   if(mounted){horse.position.copy(point);horse.rotation.y=-yaw;horse.visible=true}
   else{point.x+=Math.cos(yaw)*1.25;point.z+=Math.sin(yaw)*1.25;ground()}
   sync()
 }
 $('ride').onclick=saddle
 $('wander').onclick=()=>{
   take()
   if(auto)auto=false
   else{
    let [x]=Pond.uv(point);x=clamp(x,122,922);dir=x<155?1:-1
    point=along(x);mode=0;auto=mounted=true;lead=crouch=false;held=0
   }
   sync()
 }
 $('lead').onclick=()=>{take();if(mounted)saddle();lead=!lead;horse.visible=true;mode=0;ground();sync()}
 $('mode').onclick=()=>{take();mode=(mode+1)%3;if(mode===2){point=camera.position.clone();auto=mounted=lead=false}else ground();sync()}
 $('low').onclick=()=>{take();if(mounted)saddle();mode=0;ground();crouch=!crouch;sync()}
 const stops=[
 ['天津桥',A(0,-64,133.55),A(0,24,134.5)],
 ['堤西柳径',along(243),A(225,L(225)+3,128.6)],
 ['桃花岸',A(228,18.4),A(224,15,131.45)],
 ['鸳鸯汀',A(232,Pond.lip(232)-.92),A(232,Pond.lip(232)+3.9,127.6)],
 ['洛水残照',A(179,L(179)-6),A(-40,-61,137)],
 ['全景俯瞰',A(390,88,221),A(207,25,128)]]
 for(let [i,[title,p,to]] of stops.entries()){
  let b=document.createElement('button');b.textContent=title;$('stops').append(b)
  b.onclick=()=>{
   stopMove();mode=i===5?2:0;mounted=lead=horse.visible=false;crouch=i===3
   point=p.clone();if(!mode)ground()
   look(point.clone().add(new V(0,mode?0:crouch?.53:1.65,0)),to)
   if(i===4)S.minutes=-13
   fov=i===3?(camera.aspect<1?72:32):58;force=true;panel()
  }
 }
 $('tour').onclick=()=>{
  if(tour>=0)return take()
  panel();preset(S.era);mounted=auto=lead=crouch=pause=false;tour=0;mode=0;sync()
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
   if(i===2){pos.copy(horse.position);pos.y+=2.39;focus=along(x-15,130.15)}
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
  dragged=true;take()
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
  if(!entered||e.repeat)return
  let k=e.key.toLowerCase()
  if(k==='escape'){panel();hide(false);take();return}
  if(k==='h'){hide(!$('hud').hidden);return}
  if(k==='p'){light.draw(lake,true);let a=document.createElement('a');a.download='魏王堤.png';a.href=canvas.toDataURL();a.click();return}
  let action={r:'ride',v:'mode',f:'wander',c:'low',' ':'pause'}[k]
  if(action){e.preventDefault();$(action).click();return}
  if('wasdeq'.includes(k)){take();auto=false}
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
  if(side||ahead)auto=false
  if(auto&&!pause){
   let [x]=Pond.uv(point);held+=dt
   if(held>27)held=0
   S.graze=held>23
   if(!S.graze){
    if(x<121)dir=1;if(x>924)dir=-1
    x+=dir*dt*1.06;point=along(x);S.velocity=1.06
   }
   horse.position.copy(point);horse.lookAt(along(x-dir))
  }else if(!auto){
   let next=point.clone()
   next.x+=(side*Math.cos(yaw)+ahead*Math.sin(yaw))*speed*dt
   next.z+=(side*Math.sin(yaw)-ahead*Math.cos(yaw))*speed*dt
   if(mode===2){
    next.y+=((keys.e||0)-(keys.q||0)+lift+ahead*Math.sin(pitch))*speed*dt
    next.y=clamp(next.y,Math.max(127.64,floor(next)+.14),4500);point=next
   }else{
    let [u,d]=Pond.uv(next)
    if(floor(next)>127.48&&!(Math.abs(d+Pond.bank(u))<110&&Math.abs(u)>9.45&&Math.abs(u)<10.4)){
     point=next;ground()
     if(mounted||lead)S.velocity=Math.hypot(side,ahead)*speed
    }
    if(mounted){horse.position.copy(point);if(S.velocity)horse.rotation.y=-yaw}
    if(lead){
     let to=point.clone().add(new V(-Math.cos(yaw)-1.6*Math.sin(yaw),0,-Math.sin(yaw)+1.6*Math.cos(yaw)))
     horse.position.lerp(to,Math.min(1,dt*6));horse.position.y=floor(horse.position);horse.rotation.y=-yaw
    }
   }
  }
  if(mounted)horse.visible=true
  camera.position.copy(point);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.fov=fov
  if(mode!==2)camera.position.y+=mounted?2.396+.025*Math.sin(S.clock*7)*Math.min(1,S.velocity):crouch?.54:1.66
  if(mode===1){
   camera.position.addScaledVector(camera.getWorldDirection(new V()),-4.1);camera.position.y+=.74
   camera.position.y=Math.max(camera.position.y,floor(camera.position)+.33)
  }
 }
 function animate(t){
  let dt=last?Math.min(.13,(t-last)*.001):0;last=t
  let sim=pause?0:dt
  S.clock+=sim
  if(tour>=0)film(sim)
  else{
   if(entered&&!play)S.minutes=Math.min(90,S.minutes+sim*Number($('speed').value)/60)
   if(play){S.season=Math.min(1,S.season+play*sim);if(S.season>=1)play=0}
   explore(dt)
  }
  camera.far=camera.position.y>370?86000:1800
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  lod(camera.position.x,camera.position.z)
  garden.update(camera,quality);light.update(S);actors.update(S,sim,camera)
  actors.self.g.visible=mode===1&&tour<0
  if(actors.self.g.visible){
    actors.self.g.position.copy(point);actors.self.g.rotation.y=-yaw
    if(mounted)actors.self.g.position.y+=.97
    actors.self.feet.forEach((f,j)=>f.position.z=(j?1:-1)*.15*Math.sin(S.clock*6)*(keys.w||keys.s||0))
  }
  if(entered&&!pause)audio.update(S,camera,sim)
  light.draw(lake,force||frame++%[6,5,4,2][quality]===0);force=false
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
  light.target.dispose();light.key.shadow.dispose();garden.depth.dispose();R.dispose()
 })
 cover();raf=requestAnimationFrame(animate)
})().catch(e=>{document.getElementById('wait').textContent='加载失败 · '+e.message;console.error(e)})
