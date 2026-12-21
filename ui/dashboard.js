function dashboard(S,context){
 const {ui,$,camera,controls,film,guide,stops,qualitySet,audio}=context
 const rig=S.view,groups=Array.from($('groups').children),readouts=[],fmt=Sky.format
 const overlay=observation(S,context)
 const text=(id,t)=>{if($(id).textContent!==String(t))$(id).textContent=t}
 const set=(id,v)=>{if(document.activeElement!==$(id)||$(id).type==='range'||$(id).tagName==='SELECT')$(id).value=v}
 const on=(id,f)=>$(id).onclick=()=>{f();ui.dirty=true}
 const input=(id,f)=>$(id).oninput=e=>{f(e.target.value);ui.dirty=true}
 const option=(id,label,v)=>$(id).add(new Option(label,v))
 const button=(id,label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();ui.dirty=true};$(id).append(b)}
 const toggle=(id,v)=>$(id).classList.toggle('active',v)
 function panel(i){
  $('panel').hidden=!i
  $('hud').classList.toggle('open',!!i)
  if(i){
   controls.release();if(i===5)mapView.locate()
   groups.forEach((el,k)=>el.open=i===k+1)
   $('groups').scrollTop=0
   if(i>0)groups[i-1].scrollIntoView({block:'start'})
  }
  ui.dirty=true
 }
 ui.panel=panel
 ui.hide=v=>{$('hud').hidden=v;ui.dirty=true}
 const close=()=>panel()
 for(const group of groups)group.querySelector('summary').onclick=()=>{for(const el of groups)if(el!==group)el.open=false;ui.dirty=true}
 for(const [id,i] of [['map',5],['poems',7],['place',5],['time',1],['more',-1]])on(id,()=>panel(!$('panel').hidden&&(i<0||groups[i-1].open)?0:i))
 on('close',close);on('hide',()=>ui.hide(!$('hud').hidden))
 on('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())
 let freeze=false
 on('photo',()=>{
  if(!rig.photo){freeze=S.paused;S.paused=true;rig.photo=true;controls.stop();ui.hide(true)}
  else{S.paused=freeze;rig.photo=false;ui.hide(false)}
  close()
 })
 on('shot',()=>ui.capture=true)
 on('fly',()=>{controls.fly(camera.position);close()})
 on('high',()=>{controls.fly(new T.Vector3(26100,camera.aspect>=1?30000:43100,9000));rig.yaw=0;rig.pitch=-1.569;rig.fov=61;close()})
 for(const [i,[name]] of stops.entries())button('stops',name,()=>controls.go(i))
 const mapView=atlas(S,context)
 groups[4].ontoggle=()=>{if(groups[4].open)mapView.locate()}
 function fields(id,specs,get,put){
  for(const [key,title,min,max,step=1,unit=''] of specs){
   const label=document.createElement('label'),el=document.createElement('input'),out=document.createElement('output')
   el.id=key;el.type=min==null?'checkbox':id==='position'?'number':'range'
   if(min!=null)Object.assign(el,{min,max,step})
   label.append(title,el,out);$(id).append(label)
   el.oninput=()=>{
    if(el.type==='number'&&(!el.value||!el.validity.valid))return
    put(key,min==null?el.checked:+el.value);ui.dirty=true
   }
   readouts.push(()=>{
    const v=get(key)
    if(min==null)el.checked=!!v
    else{set(key,v);out.value=el.type==='number'?unit:(+v).toFixed(step<.1?2:step<1?1:0)+unit}
   })
  }
 }
 const world=k=>S[k],write=(k,v)=>S[k]=v
 fields('mansions',[['xiu','二十八宿距星'],['dipper','北斗七星']],world,write)
 const labels=[]
 function constellations(){
  const taken=[]
  S.sky.stars.forEach(({dir,name,alt},i)=>{
   if(i<6)return
   const el=labels[i]??=document.createElement('span')
   el.hidden=true
   if(!(i<34?S.xiu:S.dipper)||alt<2||S.sky.daylight>.45)return
   const p=dir.clone().multiplyScalar(10000).add(camera.position).project(camera)
   if(p.z>1||p.z<0||Math.abs(p.x)>.92||Math.abs(p.y)>.84)return
   const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
   if(taken.some(([a,b])=>Math.abs(a-x)<45&&Math.abs(b-y)<20))return
   taken.push([x,y])
   if(!el.parentNode){el.textContent=name;$('starNames').append(el)}
   el.style.left=x+'px';el.style.top=y+'px';el.hidden=false
  })
 }
 fields('geography',[['city','历史建筑与榆柳'],['tags','地标标注'],['pick','点击测量'],['curve','地球曲率'],['refraction','标准折射']],world,write)
 fields('optics',[['lamps','灯火',0,200,1,'%'],['adapt','暗适应',0,100,1,'%'],['snowline','雪线',300,1700,10,' m']],world,write)
 fields('lens',[['fov','视场角',1,100,.1,'°'],['eye','视高',.5,5,.05,' m'],['speedFly','飞行速度',2,1500,1,' m/s']],
  k=>rig[k==='speedFly'?'speed':k],(k,v)=>rig[k==='speedFly'?'speed':k]=v)
 fields('position',[['x','向东',-18000,72000,1,'m'],['z','向南',-24000,42000,1,'m'],['y','海拔',80,100000,1,'m']],
  k=>Math.round(camera.position[k]),(k,v)=>{controls.fly(camera.position);rig.point[k]=v})
 fields('sounds',[['sound','环境声'],['music','琴声'],['volume','音量',0,1,.01],['recite','随诗吟诵']],
  k=>S.sound[k],(k,v)=>{S.sound[k]=v;if(k==='sound')muted=!v;audio.start();if(k==='recite')audio.read(presets[S.preset].lines)})
 on('read',()=>{S.sound.recite=true;audio.read(presets[$('poetry').value].lines)})
 for(const type of ['自动',...Object.keys(Climate.kinds)])option('weather',type,type)
 function weather(v){S.initialWeather=null;S.weather=v;S.manual={};S.history=null;S.settle=v==='雪'?1.6:0}
 input('weather',weather);on('autoWeather',()=>weather('自动'))
 fields('climate',[['temp','气温',-30,46,.5,' ℃'],['humidity','湿度',0,100,1,'%'],['wind','风速',0,14,.1,' m/s'],
  ['angle','风向',0,360,1,'°'],['cloud','云量',0,1,.01],['rain','降水',0,25,.1,' mm/h'],['fog','近地雾',0,100],
  ['vis','能见度',3,300,1,' km'],['snow','地面积雪',0,80,1,' cm'],['peak','山地积雪',0,120,1,' cm'],['ice','岸冰',0,1,.01],['wet','湿润度',0,1,.01]],
  k=>S.memory[k]??S.air[k],(k,v)=>{if(k in S.memory){S.memory[k]=v;S.settle=0}else {S.manual[k]=v;S.history=null}})
 on('real',()=>S.art=false);on('art',()=>S.art=true)
 on('free',()=>S.unlock());on('natural',()=>S.free=null)
 on('starAim',()=>{
  const star=S.sky.stars[$('star').selectedIndex]
  controls.stop();rig.yaw=star.az*D;rig.pitch=star.alt*D;rig.scope=true;rig.fov=24;close()
 })
 const angle=k=>k.endsWith('Alt')?'alt':'az'
 const body=k=>k.startsWith('sun')?'sun':'moon'
 fields('celestial',[['sunAz','日方位',0,360,.1,'°'],['sunAlt','日高',-90,90,.1,'°'],['moonAz','月方位',0,360,.1,'°'],['moonAlt','月高',-90,90,.1,'°'],['phase','月面照亮',0,100,.1,'%']],
  k=>k==='phase'?S.sky.phase*100:S.sky[body(k)][angle(k)],(k,v)=>{const a=S.unlock();if(k==='phase')a.phase=v/100;else a[body(k)][angle(k)]=v})
 const rates=[.1,1,10,60,360,1440,3600,86400],moves=[.25,.5,1,2,4,8,12]
 for(const n of [0,...rates])option('speed',n?n+'×':'暂停',n)
 for(const n of moves){
  option('moveRate',n+'×',n)
  option('pace',n===1?'常速':'赶路 '+n+'×',n)
 }
 $('pace').value=rig.pace
 function step(values,v,d){
  return d>0?values.find(n=>n>v)??values.at(-1):values.findLast(n=>n<v)??values[0]
 }
 function moveRate(n){
  if(guide.trip){rig.pace=n;$('pace').value=n}
  else rig.moveRate=n
  ui.dirty=true
 }
 input('moveRate',v=>moveRate(+v))
 ui.stepMove=d=>moveRate(step(moves,guide.trip?rig.pace:rig.moveRate,d))
 function adjustTime(d){
  ui.rise?.()
  S.rate=step(rates,S.rate,d)
  ui.dirty=true
 }
 on('slower',()=>adjustTime(-1));on('faster',()=>adjustTime(1))
 for(const [id,change] of [['speed',adjustTime],['moveRate',ui.stepMove]]){
  $(id).onwheel=e=>{e.preventDefault();if(e.deltaY)change(-Math.sign(e.deltaY))}
 }
 input('speed',v=>{S.paused=!+v;if(+v)S.rate=+v})
 on('pause',()=>S.paused=!S.paused)
 input('clock',v=>{if(v)S.at(v.split(':').reduce((a,n,i)=>a+n*[3600,60,1][i],0))})
 $('dateInput').onchange=e=>{if(e.target.validity.valid)S.date(e.target.value);ui.dirty=true}
 on('prev',()=>S.seek(S.time-86400));on('next',()=>S.seek(S.time+86400));on('midnight',()=>S.at(0))
 for(const k of ['rise','set','noon'])on(k,()=>S.at(S.events[k]))
 on('play',()=>{
   if(S.rate>86400){S.rate=1;return}
   S.rate=S.calendar.length*86400/Number($('seconds').value);S.paused=false;close()
 })
 const dial=timeDrum(S,ui,$('axis')),sideDial=timeDrum(S,ui,$('seasonDial'),true)
 let yearAxis=false,year=0
 input('day',v=>{
  if(v&&$('day').validity.valid)S.seek(S.calendar.start+(Number(v)-1)*86400+S.calendar.seconds)
 })
 $('day').onblur=()=>$('day').value=S.calendar.doy
 on('axisMode',()=>{
  yearAxis=!yearAxis;dial.setSeason(yearAxis)
  text('axisMode',yearAxis?'时刻':'季节')
 })
 input('quality',()=>qualitySet($('quality').selectedIndex))
 for(const p of Object.values(presets))option('poetry',p.author+' · '+p.title,p.id)
 function poem(){
   const p=presets[$('poetry').value]
   $('tour').disabled=!p.shots?.length;text('title',p.title);text('verse',p.lines.join('\n'))
   text('poemNote',p.author+' · '+p.era+' · '+p.phenology+'\n'+p.note+'\n'+p.landmarks.map(i=>stops[i][0]).join(' → '))
 }
 input('poetry',poem)
 function launch(id,restore){
  controls.preset(id,restore)
  if(restore&&presets[id].flute&&!muted)listen(true)
  if(restore){$('poetry').value=id;poem();audio.read(presets[id].lines)}
 }
 on('restore',()=>launch($('poetry').value,true));on('reset',()=>launch(S.preset,true));on('visit',()=>launch($('poetry').value,false))
 let muted=false
 function listen(on){
  S.sound.sound=on;muted=!on
  if(on)audio.start()
 }
 for(const id of ['listenFilm','listenFlute'])on(id,()=>listen(!S.sound.sound))
 on('followBird',()=>{launch('yong',true);if(!muted)listen(true);film.start(135);close()})
 on('tour',()=>{if(film.running)film.take();else{launch($('poetry').value,true);if(!muted)listen(true);film.start()}close()})
 function timeline(c,e){
  if(year!==c.year){
   year=c.year;$('terms').replaceChildren()
   for(const term of c.terms)button('terms',term.name,()=>S.seek(S.calendar.start+(term.at-1)*86400+1))
  }
  text('reading',yearAxis?c.date:fmt(c.seconds))
  text('solar','升 '+fmt(e.rise,false)+'　落 '+fmt(e.set,false))
  dial.paint()
  if(!$('panel').hidden&&groups[1].open)sideDial.paint()
 }
 ui.sync=t=>{
  if(!ui.last){$('poetry').value=S.preset;poem()}
  ui.last=t
  if($('hud').hidden)return
  const c=S.calendar,a=S.air,e=S.events,h=S.sky,o=S.observer
  const [u,v]=local(rig.point.x,rig.point.z),[x,d]=Pond.uv(rig.point)
  const place=Shangyang.name(rig.point)||Longmen.name(rig.point)||(Math.abs(u+56)<44&&Math.abs(v+166)<19?'桥北市集':null)||(Route.onDike(rig.point)?'魏王堤':Math.abs(u)<11&&Math.abs(v)<112?'天津桥':Math.hypot(u,v)<5500?'东都洛阳':camera.position.x>38000?(camera.position.x<49200?'少室山':'太室山') :'洛阳盆地')
  $('trip').hidden=!guide.trip
  text('trip',(guide.road==='west'?'洛水北岸　':'古道　')+(guide.remaining/1000).toFixed(2)+' km　·　停止')
  $('west').hidden=guide.trip&&guide.road!=='west'
  $('south').hidden=guide.trip&&guide.road!=='south'
  text('west',guide.trip?'停止赶路':rig.point.distanceTo(Shangyang.perch)<110?'骑回魏王堤':'骑往上阳宫')
  text('south',guide.trip?'停止赶路':rig.point.z>13250?'骑回魏王堤':'骑往龙门')

  constellations()
  text('place',place);text('date',c.date);text('term',c.term)
  text('sky',a.type+' '+Math.round(a.temp)+'°')
  $('freeFlag').hidden=!S.free
  text('time',fmt(c.seconds));text('pause',S.paused?'▷':'Ⅱ')
  if(S.rate>0&&!$('speed').querySelector('[value="'+S.rate+'"]'))option('speed','延时',S.rate)
  $('speed').value=S.rate
  $('moveRate').value=guide.trip?rig.pace:rig.moveRate
  $('slower').disabled=S.rate<=rates[0]
  $('faster').disabled=S.rate>=rates.at(-1)
  text('play',S.rate>86400?'结束延时':'延时演变')
  text('ride',rig.mounted?'下马':'上马')
  text('mode',rig.scope?'望远镜':['第一人称','第三人称','飞行'][rig.mode])
  text('photo',rig.photo?'结束摄影':'摄影');text('walkToBridge',guide.label(rig.point))
  $('followBird').hidden=!presets[S.preset].oriole||film.running
  $('listenFlute').hidden=!presets[S.preset].flute||film.running||camera.position.z>=3000
  text('listenFlute',S.sound.sound?'停笛':'听笛')
  text('listenFilm',S.sound.sound?'静音':'听声')
  text('tour',film.running?'接管':'情景演绎')
  $('hud').classList.toggle('fly',rig.mode===2)
  timeline(c,e)
  text('orbits','☉ '+h.sun.alt.toFixed(1)+'°　☾ '+h.moon.alt.toFixed(1)+'°')
  overlay()
  if($('panel').hidden)return
  if(groups[4].open)mapView.sync()
  set('clock',fmt(c.seconds));set('dateInput',c.date);set('weather',S.weather)
  $('quality').selectedIndex=S.quality;$('day').max=c.length;set('day',c.doy)
  text('ordinal',c.doy+' / '+c.length)
  for(const f of readouts)f()
  if(!$('star').length)h.stars.forEach((s,i)=>option('star',s.name,i))
  const star=h.stars[$('star').selectedIndex]
  text('starAngle','方位 '+star.az.toFixed(2)+'°　高度 '+star.alt.toFixed(2)+'°')
  text('flora',Object.entries({willow:'柳叶',peach:'桃花',peony:'牡丹',reed:'芦苇',red:'红叶',litter:'落叶'}).map(([k,v])=>v+' '+Math.round(S.plants[k]*100)+'%').join('　'))
  text('water','水位 '+S.water.level.toFixed(2)+' m　积温均值 '+S.memory.heat.toFixed(1)+' ℃')
  text('times',h.stage+'　昼长 '+fmt(e.duration,false)+'\n地方平太阳时 '+fmt(h.mean)+'\n真太阳时 '+fmt(h.apparent)+'　恒星时 '+fmt(h.sidereal*3600))
  text('events',(S.free?'自由模拟 · 升落仍按真实天文':'真实天文 · 地形地平线')+'\n日出 '+fmt(e.rise)+'　日落 '+fmt(e.set)+'\n月出 '+fmt(e.moonrise)+'　月落 '+fmt(e.moonset)+'\n太阳'+(h.sun.visible?'在地平线上':'被遮挡')+'　月亮'+(h.moon.visible?'在地平线上':'被遮挡'))
  text('coord',o.latitude.toFixed(5)+'° N　'+o.longitude.toFixed(5)+'° E\n海拔 '+o.altitude.toFixed(2)+' m　朝向 '+Sky.wrap(rig.yaw/D,360).toFixed(1)+'°')
  for(const [id,b] of [['real',!S.art],['art',S.art],['natural',!S.free],['free',S.free],['lead',rig.lead],['low',rig.crouch],['wander',rig.auto]])toggle(id,!!b)
  text('fps',(window.stats?.fps||0).toFixed(1)+' fps　'+S.movement+'　视场 '+camera.fov.toFixed(1)+'°')
 }
}
