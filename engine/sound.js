// Procedural soundscape, only started after an explicit user gesture.
function soundscape(world){
 let instrument,ac,master,air,filter,stream,flow,next=0,beat=0,bell=0,music=0,note=0
 let songbird,trill=0,lastGate=-1
 let flute,breath,voice,playAt=0,phrase=0,heard=false,origin
 const prefs=world.sound
 function start(){
  if(!window.AudioContext)return
  if(ac){ac.resume();return}
  ac=new AudioContext()
  instrument=ac.createGain();instrument.connect(ac.destination);master=ac.createGain();master.connect(ac.destination)
  let buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const source=ac.createBufferSource();source.buffer=buffer;source.loop=true
  flute=ac.createGain();flute.gain.value=0
  origin=ac.createPanner();origin.refDistance=49;origin.rolloffFactor=.59
  const sourcePoint=Pond.at(-22,29,141)
  origin.setPosition(sourcePoint.x,sourcePoint.y,sourcePoint.z)
  flute.connect(origin).connect(master)
  const echo=ac.createDelay(.6),tail=ac.createGain()
  echo.delayTime.value=.21;tail.gain.value=.18
  flute.connect(echo).connect(tail).connect(master)
  voice=ac.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.28,.16,.07,.026,.018]))
  breath=ac.createBiquadFilter();breath.type='bandpass';breath.frequency.value=2120;breath.Q.value=1.7
  source.connect(breath)
  filter=ac.createBiquadFilter();air=ac.createGain();air.gain.value=0
  source.connect(filter).connect(air).connect(master);source.start()
  songbird=ac.createPanner();songbird.refDistance=7;songbird.rolloffFactor=.62;songbird.connect(master)
  stream=ac.createPanner();stream.refDistance=3;stream.rolloffFactor=.67
  flow=ac.createBiquadFilter();flow.type='bandpass';flow.frequency.value=860
  const gain=ac.createGain();gain.gain.value=.084
  source.connect(flow).connect(gain).connect(stream).connect(master)
 }
 function tone(f,end,dur,vol,pan=0,delay=0,mus=false,target=null){
  let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner()
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.00001,t+dur)
  p.pan.value=pan;o.connect(g).connect(p).connect(target??(mus?instrument:master))
  o.start(t);o.stop(t+dur)
 }
 // Modal bronze strike, direct path and two quieter reflections off the valley walls.
 function ring(camera){
  if(!ac||!prefs.sound)return
  const a=camera.position,d=Math.hypot(a.x-1098,a.y-171,a.z-13493)
  const inside=Math.abs(a.x-1031)<7&&Math.abs(a.z-13485)<6
  const bus=ac.createGain(),wall=ac.createBiquadFilter()
  wall.type='lowpass';wall.frequency.value=inside?720:2900
  bus.connect(wall)
  for(const [delay,volume,x] of [[0,1,1098],[.29,.27,1240],[.76,.15,964]]){
   const tap=ac.createDelay(6),pan=ac.createPanner(),gain=ac.createGain()
   pan.refDistance=35;pan.rolloffFactor=.81;pan.setPosition(x,171,13493)
   tap.delayTime.value=Math.min(5,d/343+delay);gain.gain.value=volume
   wall.connect(tap).connect(gain).connect(pan).connect(master)
  }
  const t=ac.currentTime
  for(const [f,v,span] of [[94,.28,18],[95.3,.12,16],[185.7,.21,14],[230,.13,11],[298,.095,9],[394,.064,8],[597,.049,6],[804,.04,3],[1382,.029,1.7]]){
   const o=ac.createOscillator(),env=ac.createGain()
   o.frequency.value=f;env.gain.setValueAtTime(0,t)
   env.gain.linearRampToValueAtTime(v,t+.012)
   env.gain.exponentialRampToValueAtTime(.00001,t+span)
   o.connect(env).connect(bus);o.start(t);o.stop(t+span)
  }
 }
 // Original pentatonic phrases. Breath noise, a short pitch scoop and delayed vibrato
 // are shaped independently, so sustained tones never sound like a static sine wave.
 const song=[[7,1.35],[9,.38],[7,.63],[4,1.51],[2,.48],[4,1.94],[-1,1.16],
  [2,.65],[4,.48],[7,1.22],[12,.94],[9,.44],[7,2.24],[-1,1.7],
  [9,1.18],[12,.47],[14,1.36],[12,.6],[9,.84],[7,1.7],[-1,.81],
  [7,.91],[4,.42],[2,.69],[4,1.2],[2,.62],[0,2.38],[-1,3.7]]
 function pipe(t,active){
  if(heard!==active){
   heard=active;flute.gain.setTargetAtTime(active?1:0,t,.054)
   if(active){playAt=t+.1;phrase=0}
  }
  if(!active||playAt>t+.18)return
  const [pitch,span]=song[phrase++%song.length],start=Math.max(t,playAt)
  playAt=start+span
  if(pitch<0)return
  const hz=392*2**(pitch/12),end=start+span,osc=ac.createOscillator()
  const lfo=ac.createOscillator(),depth=ac.createGain(),wind=ac.createGain(),amp=ac.createGain()
  osc.setPeriodicWave(voice)
  osc.frequency.setValueAtTime(hz*.955,start);osc.frequency.exponentialRampToValueAtTime(hz,start+.068)
  osc.frequency.setTargetAtTime(hz*.99,end-.094,.042)
  lfo.frequency.value=4.85+.22*Math.sin(phrase)
  depth.gain.setValueAtTime(0,start);depth.gain.linearRampToValueAtTime(hz*.0065,start+span*.68)
  lfo.connect(depth).connect(osc.frequency)
  wind.gain.value=.13;breath.connect(wind).connect(amp)
  osc.connect(amp).connect(flute)
  amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(.126,start+.063)
  amp.gain.linearRampToValueAtTime(.091,end-.14);amp.gain.exponentialRampToValueAtTime(.0001,end+.032)
  osc.onended=()=>{breath.disconnect(wind);amp.disconnect();wind.disconnect();depth.disconnect()}
  for(const o of [osc,lfo]){o.start(start);o.stop(end+.045)}
 }
 function update(S,camera,dt){
  if(!ac||ac.state!=="running")return
  let [u,d]=Pond.uv(camera.position),t=ac.currentTime
  pipe(t,prefs.sound&&!S.paused&&!!presets[S.preset]?.flute&&camera.position.z<3000)
  instrument.gain.setTargetAtTime(prefs.music?prefs.volume:0,t,.04)
  master.gain.setTargetAtTime(prefs.sound?prefs.volume:0,t,.035)
  const a=camera.position,b=camera.getWorldDirection(new T.Vector3()),r=Pond.at(u,-4,127.6)
  ac.listener.setPosition(a.x,a.y,a.z);ac.listener.setOrientation(b.x,b.y,b.z,0,1,0)
  if(a.z>10600)r.set(Longmen.yi(a.z)-Longmen.width(a.z),150,a.z)
  stream.setPosition(r.x,r.y,r.z);flow.frequency.value=730+155*Math.sin(t*.54)
  air.gain.setTargetAtTime(.016*S.air.wind+.006*S.air.rain+.054/(1+Math.abs(d)*.22),t,.1)
  filter.frequency.value=450+S.plants.willow*750+100*Math.sin(t)
  if(prefs.sound&&!S.paused&&a.distanceTo(Shangyang.perch)<270&&S.plants.willow>.25&&S.sky.daylight>.16){
   const {pos,f}=Shangyang.bird(S.birdTime)
   songbird.setPosition(pos.x,pos.y,pos.z)
   if(f<1&&trill<t&&a.distanceTo(pos)<100){
    for(const [start,end,dur,delay] of [[1260,1620,.13,0],[1760,1320,.24,.14],[1480,1970,.18,.45],[1920,1290,.29,.62]])
     tone(start,end,dur,.047,0,delay,false,songbird)
    trill=t+3.8+f
   }
  }
  if(next<t&&S.plants.summer>.4){
   const hz=S.sky.daylight>.46?4310:2800
   for(let i=0;i<6;i++)tone(hz,hz-360,.075,.008,.37,i*.096)
   next=t+1.35
  }
  if(next<t&&S.sky.daylight>.22){
    let pan=Math.cos(camera.rotation.y+t)
    for(let j=0;j<2+S.plants.willow*3;j++)tone(1950+j*170,3260-j*120,.15,.017,pan,j*.21)
    next=t+2+Math.random()*4+(1-S.plants.willow)**3*32
  }
  // A heavy latch, followed by footsteps receding down the east passage.
  const gate=presets[S.preset].carriage?.[2],elapsed=S.clock-gate
  if(S.epoch!=null&&Number.isFinite(elapsed)&&!S.paused&&prefs.sound){
   if(lastGate<0&&elapsed>=0&&elapsed<.3){
    tone(157,33,.62,.34);tone(392,74,.28,.13,-.1,.062)
   }
   if(elapsed>=.2&&elapsed<8&&beat<t){
    const v=.14*Math.exp(-elapsed*.38)
    tone(194,53,.21,v,elapsed*.09);tone(98,45,.12,v*.48,elapsed*.09,.042);beat=t+.55
   }
   lastGate=elapsed
  }else if(S.epoch==null)lastGate=-1
  if(S.view.velocity>.15&&!S.paused&&beat<t){
    tone(Math.abs(u)<11?365:149,54,.133,.12);tone(79,38,.16,.1,0,.046);beat=t+.51/S.view.velocity
  }
  if(a.z<10600&&S.sky.sun.alt<0&&S.sky.sun.alt>-9&&bell<t){
    for(let r of [1,2.05,2.62,4.07])tone(154*r,153.9*r,9/r,.055/r,-.6)
    bell=t+26
  }
  if(prefs.music&&music<t){
    let f=110*2**([0,7,12,14,9,7,4,2][note++%8]/12)
    for(let r of [1,2,3,5])tone(f*r,f*r*.996,4/r,.034/r,0,0,true)
    music=t+1.8
  }
 }
 function read(lines){
  if(!window.speechSynthesis)return
  speechSynthesis.cancel()
  if(prefs.recite){let speech=new SpeechSynthesisUtterance(lines.join('。'));speech.lang='zh-CN';speech.rate=.78;speechSynthesis.speak(speech)}
 }
 return {start,read,update,ring,pause:()=>ac?.suspend(),stop:()=>{ac?.close();window.speechSynthesis?.cancel()}}
}
