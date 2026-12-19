function measure(p,t,curved,city,profile=false){
 let dx=t.x-p.x,dz=t.z-p.z,d=Math.max(.001,Math.hypot(dx,dz)),dy=t.y-p.y-drop(d,curved)
 let angle=Math.atan2(dy,d)/D,bearing=(Math.atan2(dx,-dz)/D+360)%360
 let samples=[],block=null,worst=0,at=0,n=Math.max(80,Math.ceil(d/12))
 for(let i=0;i<=n;i++){
  let f=i/n,r=f*d,y=Route.ground(p.x+dx*f,p.z+dz*f)-drop(r,curved),line=p.y+dy*f
  if(profile)samples.push({r,y,line})
  if(i&&i<n&&r<d-.3&&y-line>worst+.02){worst=y-line;at=r;block='地形'}
 }
 let obs=[]
 if(city.visible){
  // Restrict straight ray segments to the city, applying the same curvature as the vertex shader.
  let a=0,b=d
  for(let [q,v,bound] of [[p.x,dx/d,6500],[p.z,dz/d,4800]]){
   if(Math.abs(v)<1e-10){if(Math.abs(q)>bound)b=-1;continue}
   let l=(-bound-q)/v,h=(bound-q)/v;a=Math.max(a,Math.min(l,h));b=Math.min(b,Math.max(l,h))
  }
  const point=r=>new T.Vector3(p.x+dx*r/d,p.y+dy*r/d+drop(r,curved),p.z+dz*r/d)
  for(let r=a;r<b;r+=650){
   let l=point(r),v=point(Math.min(r+650,b)).sub(l),len=v.length()
   let hits=new T.Raycaster(l,v.normalize(),.02,len).intersectObjects(city.children.filter(m=>m.visible),false)
   for(let h of hits){
    let dist=r+Math.hypot(h.point.x-l.x,h.point.z-l.z)
    if(dist>=d-.16||dist<.06)continue
    if(h.object.userData.groups?.[h.faceIndex]===t.item&&t.item)continue
    let kind=h.object.userData.kind||'建筑'
    obs.push({r:dist,kind})
    if(!block||dist<at){block=kind;at=dist}
    break
   }
   if(obs.length&&!profile)break
  }
 }
 let bottom=(t.base??t.y)-p.y-drop(d,curved)
 return {d,angle,bearing,straight:Math.hypot(d,t.y-p.y),size:Math.abs(angle-Math.atan2(bottom,d)/D),block,at,worst,samples,obs}
}
function observation(S,{camera,city,$,ui,controls}){
 const P=camera.position,rig=S.view,fmt=(v,n=1)=>v.toFixed(n),dist=d=>d>999?fmt(d/1000,2)+' km':fmt(d)+' m'
 let selected=peaks[0],plot,focus=0,last=''
 function aim(t){
  controls.stop()
  const dx=t.x-P.x,dz=t.z-P.z
  controls.aim(new T.Vector3(t.x,t.y-drop(Math.hypot(dx,dz),S.bend),t.z))
  ui.panel()
 }
 function inspect(t){
  selected=t
  if(peaks.includes(t))focus=peaks.indexOf(t)
  ui.panel(4);$('inspect').hidden=false;$('section').hidden=true
  showStats();$('inspect').scrollIntoView({block:'nearest'})
 }
 function showStats(){
 let t=selected,r=measure(P,t,S.bend,city)
 $('targetName').textContent=t.name
 let stats=[['水平距离',dist(r.d)],['空间直线距离',dist(r.straight)],['目标海拔',fmt(t.y)+' m'],['方位角',fmt(r.bearing,2)+'°'],['仰角',fmt(r.angle,3)+'°'],['垂直张角',t.base!=null?fmt(r.size,3)+'°':'单点无尺寸'],['模型视线',r.block?dist(r.at)+' 处有'+r.block+'遮挡':'通视']]
 $('stats').innerHTML='<dl>'+stats.map(a=>'<dt>'+a[0]+'</dt><dd>'+a[1]+'</dd>').join('')+'</dl><p>'+(peaks.includes(t)||t.name==='山地测点'?'山地取 DEM 高程，张角以海拔 500 m 为底。地标表示方位，即使遮挡也会保留。':t.item?'建筑或植被为推拟。测量点取顶端，张角按模型底高计算。':'地表为插值高程。')+'</p><div class="row"><button id="look">对准目标</button><button id="cut">查看剖面</button></div>'
  $('look').onclick=()=>aim(selected);$('cut').onclick=profile
 }
 function profile(){
  plot=measure(P,selected,S.bend,city,true)
  $('section').hidden=false
  $('route').textContent='观测点 '+fmt(P.y)+' m　→　'+selected.name+' '+fmt(selected.y)+' m'
   $('summary').textContent=dist(plot.d)+'　方位 '+fmt(plot.bearing,2)+'°　仰角 '+fmt(plot.angle,3)+'°　'+(plot.block?dist(plot.at)+' 处受'+plot.block+'遮挡':'模型内通视')+(plot.worst?'　地形最高超出视线 '+fmt(plot.worst)+' m':'')
  drawProfile();$('readout').textContent='沿途高程 · 视线 · 建筑遮挡'
 }
 const hint=t=>{$('targetName').textContent=t}
function drawProfile(cursor){
 let g=$('graph'),w=g.clientWidth,h=g.clientHeight,c=g.getContext('2d')
 g.width=w*2;g.height=h*2;c.scale(2,2)
 let {d,samples,obs}=plot,top=Math.max(...samples.map(v=>Math.max(v.y,v.line))),low=Math.min(...samples.map(v=>Math.min(v.y,v.line)))
 let span=Math.max(5,top-low);low-=span*.09;top+=span*.1
 let x=r=>42+r/d*(w-58),y=v=>h-25-(v-low)/(top-low)*(h-45)
 c.font='11px system-ui';c.fillStyle='#a2b6ca'
 for(let i=0;i<=4;i++){
  let a=mix(low,top,i/4),b=d*i/4
  c.fillText(Math.round(a),2,y(a)+3);c.fillText(d>1500?fmt(b/1000,1):fmt(b,0),x(b)-12,h-6)
  c.fillStyle='#ffffff21';c.fillRect(42,y(a),w-58,1);c.fillStyle='#a2b6ca'
 }
 c.fillText('m',3,10);c.fillText(d>1500?'km':'m',3,h-6)
 c.beginPath();for(let v of samples)c.lineTo(x(v.r),y(v.y));c.strokeStyle='#abcad6';c.stroke();c.lineTo(w-16,h-25);c.lineTo(42,h-25);c.closePath()
 let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#92b9cb9e');grad.addColorStop(1,'#65869e21');c.fillStyle=grad;c.fill()
 c.beginPath();c.moveTo(42,y(samples[0].line));c.lineTo(x(d),y(samples.at(-1).line));c.strokeStyle='#edcb8e';c.lineWidth=1.7;c.stroke()
 c.fillStyle='#ed9079'
 for(let v of samples)if(v.y>v.line+.05)c.fillRect(x(v.r),y(v.y),1,Math.max(2,y(v.line)-y(v.y)))
 for(let o of obs)c.fillRect(x(o.r)-1,h-55,3,31)
 if(cursor){c.fillStyle='#fff8';c.fillRect(x(cursor.r),15,1,h-39)}
}
function pick(x,y){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
 let hits=city.visible?ray.intersectObjects(city.children.filter(m=>m.visible),false):[]
 let dir=ray.ray.direction,step=Math.hypot(dir.x,dir.z)
 function diff(r){
  let X=P.x+r*dir.x,Z=P.z+r*dir.z
  return P.y+r*dir.y+drop(r*step,S.bend)-Route.ground(X,Z)
 }
 let limit=hits[0]?.distance??140000,r=0,prev=0
 while(r<limit&&diff(r)>0){
  prev=r;r+=clamp(diff(r)*.35,.25,28)
  if(Math.abs(P.x+dir.x*r-27000)>45000||Math.abs(P.z+dir.z*r-9000)>33000)break
 }
 if(hits.length&&limit<=r){
  let hit=hits[0],item=hit.object.userData.groups[hit.faceIndex];if(item)return inspect({...item,item})
 }
 if(diff(r)>0){hint('请点选地表、地标或建筑');return}
 for(let i=0;i<14;i++){let m=(prev+r)/2;if(diff(m)>0)prev=m;else r=m}
 let X=P.x+dir.x*r,Z=P.z+dir.z*r
 if(Math.abs(X-27000)>45000||Math.abs(Z-9000)>33000){hint("已超出高程覆盖区");return}
 let t=peaks.find(k=>Math.hypot(k.x-X,k.z-Z)<180)
 let Y=Route.ground(X,Z);inspect(t||{name:Y>500?'山地测点':'地形测点',x:X,z:Z,y:Y,base:Y>500?500:null})
}
 $('graph').onpointermove=e=>{
  if(!plot)return
  const x=e.clientX-$('graph').getBoundingClientRect().x
  const s=plot.samples[Math.round(clamp((x-42)/($('graph').clientWidth-58),0,1)*(plot.samples.length-1))]
  drawProfile(x);$('readout').textContent=dist(s.r)+'　地形 '+fmt(s.y)+' m　视线 '+fmt(s.line)+' m'
 }
 $('profile').onclick=()=>{profile();$('section').scrollIntoView({block:'nearest'})}
 $('scope').onclick=()=>{rig.scope=true;rig.fov=4.6;aim(selected)}
 $('peaks').onclick=()=>{selected=peaks[focus];$('scope').click()}
 $('wide').onclick=()=>{rig.scope=false;rig.fov=57;ui.panel()}
 $('reverse').onclick=()=>{
  const t=peaks[focus]
  controls.fly(new T.Vector3(t.x,t.y+rig.eye,t.z))
  controls.explore(0);rig.fov=44;aim({x:0,y:133.55,z:0})
 }
 for(const k of ['sun','moon'])$(k).onclick=()=>{
  controls.stop();rig.yaw=S.sky[k].az*D;rig.pitch=S.sky[k].alt*D;rig.fov=12;rig.scope=true;ui.panel()
 }
 const tags=[...peaks,{name:'天津桥',x:0,y:133.55,z:0},
  {name:'定鼎门',x:408,y:157,z:3611},{name:'大像龛',x:1266,y:191.14,z:12480},{name:'奉先寺',x:1070,y:181,z:13446}].map((t,i)=>{
  if(i<2)$('peak'+i).onclick=()=>inspect(t)
  const b=document.createElement('button');b.onclick=()=>inspect(t);$('tags').append(b)
  return {t,b}
 })
 ui.pick=(x,y)=>{if(S.pick)pick(x,y)}
 return ()=>{
  for(const {t,b} of tags){
   const d=Math.hypot(P.x-t.x,P.z-t.z)
   const q=new T.Vector3(t.x,t.y-drop(d,S.bend),t.z).project(camera)
   b.hidden=!S.tags||d<100||Math.abs(q.z)>1||Math.abs(q.x)>.86||Math.abs(q.y)>.65
   if(!b.hidden){
    b.textContent=t.name+' '+dist(d)
    b.style.left=(50+50*q.x)+'%';b.style.top=(50-50*q.y)+'%'
   }
  }
  if(!$('panel').hidden&&$('profile').closest('details').open){
   const key=[...P.toArray().map(v=>v.toFixed(1)),S.bend,S.city,innerWidth].join()
   if(last!==key){
    if(!$('inspect').hidden)showStats()
    if(!$('section').hidden)profile()
    last=key
   }
  }
 }
}
