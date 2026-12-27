(async()=>{
 const $=id=>document.getElementById(id),canvas=$('view')
 const mobile=matchMedia('(pointer:coarse)').matches
 const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
 const R=gl?new T.WebGLRenderer({canvas,context:gl,logarithmicDepthBuffer:true}):null
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.075,190000)
 const S=new WorldState(mobile),audio=soundscape(S),ui={dirty:true}
 const [,surfaces]=await Promise.all([load(),loadSurfaces(R)])
 const guide=Route.guide(),profile=Pond.profile(),stops=landmarks()
 const city=new T.Group(),forest=new T.Group(),life=new T.Group(),landRoot=new T.Group(),halls=[]
 const light=R?daylight(scene,R,camera,surfaces.uniforms):software(canvas,scene,camera,city)
 const lake=Pond.surface(light.water)
 scene.add(landRoot,city,lake,forest,life)
 build(city,light.city,profile)
 for(const m of city.children){
   if(m.userData.alternate)halls.push(m)
   m.receiveShadow=m.castShadow=true
 }
 const lod=terrain(landRoot,light.land,profile),regions=new RegionSet()
 const garden=R?grove(forest,light):{subjects:{}}
 const actors=R?animals(life,garden,light):{horse:new T.Group(),pairs:[{g:new T.Group()},{g:new T.Group()}]}
 const rain=R?precipitation(scene):null
 if(R){
  registerRegions(regions,{life,light,garden,disposeTree,stops,lake,city})
 }
 const film=filmDirector(S,camera,actors,garden,guide,$)
 const controls=roaming(S,{camera,guide,actors,film,ui,$,canvas,stops})
 let pixel=1,stamp=0,count=0,frame=0,last=0,raf=0,disposed=false
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  R?.setPixelRatio(pixel);R?.setSize(innerWidth,innerHeight);ui.dirty=true
 }
 function qualitySet(i){
  S.quality=i
  if(R){
   light.post.quality(i)
   pixel=Math.min([.86,1.12,1.5][i],Math.sqrt([710000,1650000,3150000][i]/(innerWidth*innerHeight)))
   let w=[480,832,1280][i]
   light.target.setSize(w,Math.round(w*innerHeight/innerWidth))
   let size=[768,1536,3072][i],shadow=light.key.shadow
   if(shadow.mapSize.x!==size){
    shadow.mapSize.set(size,size);shadow.map?.dispose();shadow.map=null
   }
  }
  resize()
 }
 window.onresize=()=>qualitySet(S.quality);qualitySet(S.quality)
 dashboard(S,{ui,$,camera,controls,film,guide,stops,qualitySet,audio,city})
 const stay=lodging(S,{ui,$,controls,audio,camera})
 const id=new URLSearchParams(location.search).get('preset')||location.hash.slice(1)
 controls.preset(Object.hasOwn(presets,id)?id:id==='spring'?'wei':'meng')
 S.observe(camera.position)
 const rig=S.view
 function updateTerrain(){
  const {x,y,z}=camera.position
  city.visible=S.city&&z<9200;forest.visible=S.city&&z<2800
  lake.children[0].visible=lake.children[1].visible=z<9000
  lod(x,z)
  const radius=[76,126,235][S.quality]*Math.max(1,48/camera.fov)
  for(const m of halls){
   const {alternate,groups}=m.userData,b=groups[0]
   const show=!b.name.startsWith('分期-')||S.layer===b.name.slice(3)
   const near=Math.hypot(b.x-x,b.z-z,y-b.y)<radius
   m.visible=show&&near;alternate.visible=show&&!near
  }
  regions.update(camera,S)
 }
 function animate(t){
  const elapsed=last?Math.max(0,(t-last)*.001):0,dt=Math.min(.13,elapsed);last=t
  const previous=S.time,sim=S.advance(film.running?elapsed*S.filmRate:stay.interval(elapsed))
  if(film.running)film.film(sim)
  else controls.explore(dt)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  S.observe(camera.position)
  stay.update(previous,elapsed)
  updateTerrain()
  light.update(S);actors.update?.(S,Math.min(.13,sim),camera);rain?.update(S,camera)
  if(actors.self){
   const {g,feet}=actors.self
   g.visible=rig.mode===1&&!film.running&&!rig.scope
   if(g.visible){
    g.position.copy(rig.point);g.rotation.y=rig.mounted?actors.horse.rotation.y:-rig.yaw
    if(rig.mounted)g.position.y+=.97
    feet.forEach((f,j)=>f.position.z=(j?1:-1)*.15*Math.sin(S.clock*6)*Math.min(1,rig.velocity))
   }
  }
  audio.update(S,camera,dt)
  frame++
  light.draw(lake,ui.dirty||S.rate>=360||frame%[7,5,3][S.quality]===0)
  if(film.running)film.afterDraw(canvas)
  if(ui.capture){
   const a=document.createElement('a');a.download='洛阳-'+S.calendar.date+'.png';a.href=canvas.toDataURL();a.click();ui.capture=false
  }
  if(t-stamp>1000){
   const fps=count*1000/(t-stamp)
   window.stats={fps,pixel,frame,...R?.info.memory,tri:R?.info.render.triangles,calls:R?.info.render.calls}
   if(count>5&&fps<(mobile?25:34)&&pixel>.82){pixel=Math.max(.82,pixel*.9);resize()}
   count=0;stamp=t
  }
  count++
  if(ui.dirty||t-ui.last>=100)ui.sync(t)
  ui.dirty=false;$('wait').hidden=true
  raf=requestAnimationFrame(animate)
 }
 function disposeTree(node){node.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.dispose?.()})}
 function suspend(){cancelAnimationFrame(raf);audio.pause();controls.release();last=0}
 function resume(){suspend();if(!document.hidden&&!disposed){if(S.sound.sound||S.sound.music)audio.start();raf=requestAnimationFrame(animate)}}
 document.onvisibilitychange=resume
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()})
 window.addEventListener('pagehide',e=>{
  suspend();if(e.persisted)return
  disposed=true;audio.stop();regions.dispose();disposeTree(scene)
  surfaces?.dispose();light.post?.dispose();light.target?.dispose();light.key?.shadow.dispose();garden.depth?.dispose();R?.dispose()
 })
 window.worldState=()=>({scene:scene.uuid,city:city.uuid,terrain:landRoot.uuid,camera:camera.uuid,
  uv:local(camera.position.x,camera.position.z),y:camera.position.y,night:S.sky.sun.alt<0,observing:rig.scope,mounted:rig.mounted,
  walking:guide.running,willows:garden.trees?.filter(t=>!t.peach).length,frame,trip:guide.trip,remaining:guide.remaining,areas:[...regions.rows].filter(([id,e])=>e.live).map(([id])=>id),state:structuredClone(S)})
 resume()
})().catch(e=>{document.getElementById('wait').textContent='加载失败 · '+e.message;console.error(e)})
