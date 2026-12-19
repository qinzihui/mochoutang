// A rest changes posture and the shared clock's rate, never creates a second simulation.
function lodging(S,{ui,$,controls,audio,camera}){
 const rig=S.view,day=86400
 const near=()=>Longmen.name(rig.point)==='奉先寺'
 const sunrise=()=>S.events.rise??21600
 const chime=()=>sunrise()-1200
 const midnight=()=>Math.floor(S.time/day)*day
 function open(){
  $('shut').classList.remove('asleep')
  if(S.waiting){S.waiting=null;S.rate=1;S.paused=false}
  ui.dirty=true
 }
 function rise(){if(!rig.rest&&!S.waiting)return;open();rig.rest=null}
 ui.rise=rise
 function sound(){S.sound.sound=true;audio.start()}
 function strike(){S.bellAge=0;audio.ring(camera)}
 function repose(posture){
  controls.go(18);rig.rest=posture;rig.pitch=posture==='lie'?.15:.014
  if(posture==='lie')rig.point.x=1029.96
  ui.dirty=true
 }
 function wait(bell){
  repose('lie');sound()
  const at=bell?chime():sunrise()
  S.waiting={bell,date:midnight()+(at<=S.calendar.seconds?day:0)}
  S.paused=false;S.rate=2400
  $('shut').classList.toggle('asleep',bell)
 }
 $('sit').onclick=()=>repose('sit')
 $('lie').onclick=()=>repose('lie')
 $('ring').onclick=()=>{sound();strike();ui.panel()}
 $('sleep').onclick=()=>wait(true)
 $('dawn').onclick=()=>wait(false)
 $('stand').onclick=()=>{rise();ui.panel()}
 $('lodge').onclick=()=>S.waiting||rig.rest?rise():ui.panel(6)
 for(const id of ['mode','low','lead','wander','tour','pause','photo','wide','walkToBridge','prev','next','midnight','rise','noon','set','play']){
  $(id)?.addEventListener('click',rise,true)
 }
 for(const id of ['clock','dateInput','day','speed','axis'])$(id)?.addEventListener('input',rise,true)
 return {
  interval(dt){
   if(!S.waiting)return dt
   const to=S.waiting.date>midnight()?S.waiting.date:S.waiting.date+(S.waiting.bell?chime():sunrise())
   if(S.time>=to){open();return dt}
   return Math.min(dt,(to-S.time)/S.rate)
  },
  update(prev,dt){
   const here=near(),b=midnight()+chime()
   S.bellAge=(S.bellAge??100)+dt
   if(prev<b&&S.time>=b&&camera.position.distanceToSquared(new T.Vector3(1098,171,13493))<1500**2)strike()
   if(S.waiting&&S.time>=S.waiting.date+(S.waiting.bell?chime():sunrise())-.0001)open()
   $('guest').hidden=!here
   $('lodge').hidden=!here||rig.photo||rig.mode===2||!!rig.mounted
   if(!here)return
   const label=S.waiting?'睁眼 · 结束等待':rig.rest?'僧舍 · 起身':'夜宿 · 晨钟'
   if($('lodge').textContent!==label)$('lodge').textContent=label
   const times='僧舍　·　晨钟 '+Sky.format(chime())+'　日出 '+Sky.format(sunrise())
   if($('chime').textContent!==times)$('chime').textContent=times
  }
 }
}
