// Procedural soundscape, only started after an explicit user gesture.
function soundscape(){
 let ac,master,air,filter,stream,flow,next=0,beat=0,bell=0,music=0,note=0
 const el=k=>document.getElementById(k)
 function start(){
  if(!window.AudioContext)return
  if(ac){ac.resume();return}
  ac=new AudioContext()
  master=ac.createGain();master.connect(ac.destination)
  let buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const source=ac.createBufferSource();source.buffer=buffer;source.loop=true
  filter=ac.createBiquadFilter();air=ac.createGain();air.gain.value=0
  source.connect(filter).connect(air).connect(master);source.start()
  stream=ac.createPanner();stream.refDistance=3;stream.rolloffFactor=.67
  flow=ac.createBiquadFilter();flow.type='bandpass';flow.frequency.value=860
  const gain=ac.createGain();gain.gain.value=.084
  source.connect(flow).connect(gain).connect(stream).connect(master)
 }
 function tone(f,end,dur,vol,pan=0,delay=0,mus=false){
  let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner()
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.00001,t+dur)
  p.pan.value=pan;o.connect(g).connect(p).connect(mus?ac.destination:master)
  o.start(t);o.stop(t+dur)
 }
 function update(S,camera,dt){
  if(!ac)return
  let [u,d]=Pond.uv(camera.position),t=ac.currentTime
  master.gain.setTargetAtTime(el('sound').checked?1:0,t,.035)
  const a=camera.position,b=camera.getWorldDirection(new T.Vector3()),r=Pond.at(u,-4,127.6)
  ac.listener.setPosition(a.x,a.y,a.z);ac.listener.setOrientation(b.x,b.y,b.z,0,1,0)
  stream.setPosition(r.x,r.y,r.z);flow.frequency.value=730+155*Math.sin(t*.54)
  air.gain.setTargetAtTime(.016*S.wind+.054/(1+Math.abs(d)*.22),t,.1)
  filter.frequency.value=450+S.season*750+100*Math.sin(t)
  if(next<t){
    let pan=Math.cos(camera.rotation.y+t)
    for(let j=0;j<2+S.season*3;j++)tone(1950+j*170,3260-j*120,.15,.017,pan,j*.21)
    next=t+2+Math.random()*4+(1-S.season)**3*32
  }
  if(S.velocity>.15&&beat<t){
    tone(Math.abs(u)<11?365:149,54,.133,.12);tone(79,38,.16,.1,0,.046);beat=t+.51/S.velocity
  }
  if(S.minutes>0&&bell<t){
    for(let r of [1,2.05,2.62,4.07])tone(154*r,153.9*r,9/r,.055/r,-.6)
    bell=t+26
  }
  if(el('music').checked&&music<t){
    let f=110*2**([0,7,12,14,9,7,4,2][note++%8]/12)
    for(let r of [1,2,3,5])tone(f*r,f*r*.996,4/r,.034/r,0,0,true)
    music=t+1.8
  }
 }
 function read(lines){
  if(!window.speechSynthesis)return
  speechSynthesis.cancel()
  if(el('recite').checked){let speech=new SpeechSynthesisUtterance(lines.join('。'));speech.lang='zh-CN';speech.rate=.78;speechSynthesis.speak(speech)}
 }
 return {start,read,update,pause:()=>ac?.suspend(),stop:()=>{ac?.close();window.speechSynthesis?.cancel()}}
}
