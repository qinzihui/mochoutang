// A horizontal drum. Its angle is unbounded and the index never leaves the centre.
// The projection and its inverse keep the engraved mark under the pointer.
function timeDrum(S,ui,canvas,season=false){
 const ctx=canvas.getContext('2d'),day=Sky.day
 const first=Date.UTC(100,0,1)/1000,last=Date.UTC(10000,0,1)/1000-1
 let drag=null,lastKey=''
 function geometry(){
  const {width:w,left}=canvas.getBoundingClientRect(),half=w/2
  const pitch=season?clamp(w/10,52,84)/15:clamp(w/12,45,76)/3600
  const radius=half/Math.sin(1.16),span=1.16*radius/pitch
  const unroll=x=>{
   const dx=x-left-half,inset=clamp(dx,-half,half)
   return (Math.asin(inset/radius)*radius+(dx-inset)/Math.cos(1.16))/pitch
  }
  return {w,half,pitch,radius,span,unroll}
 }
 function seek(t){
  S.seek(clamp(t,first,last))
  ui.dirty=true
 }
 function stop(e){
  if(!drag||e?.pointerId!=null&&e.pointerId!==drag.id)return
  const {id}=drag
  drag=null;S.scrubbing=false;ui.dirty=true
  if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||S.scrubbing)return
  ui.rise?.()
  const {unroll}=geometry()
  canvas.focus({preventScroll:true})
  canvas.setPointerCapture(e.pointerId)
  S.scrubbing=true
  drag={id:e.pointerId,start:S.time,unroll,x:unroll(e.clientX),delta:0}
  ui.dirty=true
 }
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const x=drag.unroll(e.clientX)
  drag.delta+=(drag.x-x)*(e.shiftKey ? .1 : 1)
  drag.x=x
  seek(drag.start+Math.round(drag.delta)*(season?day:1))
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=stop
 window.addEventListener('blur',()=>stop())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function nudge(dir,fine){
  if(S.scrubbing)return
  ui.rise?.()
  seek(S.time+dir*(season?day:fine?1:300))
 }
 canvas.onwheel=e=>{
  e.preventDefault()
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(d)nudge(Math.sign(d),e.shiftKey)
 }
 canvas.onkeydown=e=>{
  const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-12,PageUp:12}[e.key]
  if(dir){e.preventDefault();e.stopPropagation();nudge(dir,e.shiftKey)}
 }
 function paint(){
  const {w,half,pitch,radius,span}=geometry()
  if(!w)return
  const h=canvas.clientHeight,dpr=Math.min(3,devicePixelRatio||1)
  const c=S.calendar
  // Season steps are whole days. Only the engraving moves between day detents.
  const ordinal=drag?Math.floor(drag.start/day)+drag.delta:Math.floor(S.time/day)
  const t=season?clamp(ordinal,first/day,Math.floor(last/day)):S.time
  const key=[w,h,dpr,season,season?t:Math.floor(t),S.eventKey].join('/')
  if(key===lastKey)return
  lastKey=key
  const width=Math.round(w*dpr),height=Math.round(h*dpr)
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  ctx.setTransform(width/w,0,0,height/h,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.textAlign='center';ctx.textBaseline='middle'
  canvas.setAttribute('aria-label',season?'季节':'时刻')
  canvas.setAttribute('aria-valuemin',first)
  canvas.setAttribute('aria-valuemax',last)
  canvas.setAttribute('aria-valuenow',Math.floor(S.time))
  canvas.setAttribute('aria-valuetext',c.date+' '+(season?c.term:Sky.format(c.seconds)))
  const draw=(at,len,label,color,major=false)=>{
   const offset=at-t
   if(Math.abs(offset)>span)return
   const a=offset*pitch/radius,x=half+radius*Math.sin(a),depth=Math.cos(a)
   ctx.globalAlpha=clamp((half-Math.abs(x-half))/28,0,1)*(.27+.73*depth)
   ctx.fillStyle=color
   const y=6+5*(1-depth)
   ctx.fillRect(x-(major ? .8 : .5),y,major?1.6:1,len*depth)
   if(!label)return
   ctx.save()
   ctx.translate(x,h-11)
   ctx.scale(.65+.35*depth,.82+.18*depth)
   ctx.font=season?'14px KaiTi,STKaiti,serif':'500 12px system-ui'
   ctx.fillText(label,0,0)
   ctx.restore()
  }
  if(season){
   const years=[c]
   if(t-span<c.start/day&&c.year>100)years.unshift(Sky.yearInfo(c.year-1))
   if(t+span>=c.start/day+c.length&&c.year<9999)years.push(Sky.yearInfo(c.year+1))
   for(let d=Math.ceil(t-span);d<=t+span;d++){
    draw(d,d%5===0?10:5,null,'#93aaa4')
   }
   for(const year of years)for(const term of year.terms){
    const at=year.start/day+term.at-1
    draw(at,17,term.name,/^[立]|分$|至$/.test(term.name)?'#efc986':'#dce4d8',true)
   }
  }else{
   for(let i=Math.ceil((t-span)/600);i<=(t+span)/600;i++){
    const hour=i%6===0
    draw(i*600,hour?16:i%3===0?10:5,hour?Sky.format(i*600,false).slice(0,2):null,hour?'#e2e7df':'#9aafa9',hour)
   }
   for(const event of [S.events.rise,S.events.set]){
    if(event!=null)draw(Math.floor(t/day)*day+event,21,null,'#f6ad58',true)
   }
  }
  ctx.globalAlpha=1
 }
 return {paint,setSeason(value){stop();season=value;lastKey=''}}
}
