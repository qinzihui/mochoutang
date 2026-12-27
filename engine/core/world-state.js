class WorldState {
 constructor(mobile){
  this.view={point:new T.Vector3(),yaw:0,pitch:0,fov:57,eye:1.65,speed:65,moveRate:1,pace:1,mode:0,
   mounted:false,auto:false,lead:false,crouch:false,velocity:0,graze:false,scope:false,photo:false}
  this.sound={sound:false,music:false,recite:false,volume:.75}
  this.quality=mobile?0:1
  this.clearCue();this.followTime=null;this.birdEpoch=0
  this.filmRate=1;this.rate=1;this.paused=false;this.scrubbing=false;this.clock=0;this.time=0;this.settle=0
  this.curve=true;this.refraction=true;this.city=true;this.tags=false;this.art=false
  this.adapt=82;this.lamps=86;this.snowline=940
  this.weather='自动';this.manual={};this.free=null
  this.memory={snow:0,ice:0,heat:10,wet:0,peak:0}
 }
 get birdTime(){return this.followTime??(135+(this.clock-this.birdEpoch)%42)}
 get bend(){return this.curve?(this.refraction?.87:1):0}
 get layer(){return this.calendar.year<850?'bai':'wei'}
 get movement(){const v=this.view;return v.mode===2?'飞行':v.mounted?'骑马':v.lead?'牵马':v.crouch?'蹲下':v.velocity>2?'奔跑':'步行'}
 seek(t){
  if(!Number.isFinite(t))return
  if(Math.abs(t-this.time)>=86400){this.settle=1.6;this.history=null}
  this.time=t;this.calendar=Sky.calendar(t,this.calendar)
 }
 date(str){
  const date=Date.parse(str+'T00:00:00Z')
  if(Number.isFinite(date))this.seek(date/1000+this.calendar.seconds)
 }
 at(s){if(Number.isFinite(s))this.seek(Math.floor(this.time/86400)*86400+s)}
 advance(dt){
  const sim=this.paused||this.scrubbing?0:dt,elapsed=sim*this.rate
  this.clock+=sim
  if(this.epoch!=null){
   const keys=presets[this.preset].epochs
   const i=keys.findLastIndex(k=>this.clock>=k[0])
   if(i!==this.epoch){
    this.epoch=i;this.seasonTarget=null;this.seasonMix=0
    this.setCue(keys[i],this.clock-keys[i][0])
    this.cueMemory={...this.memory}
   }else{
    this.time+=elapsed
    this.calendar=Sky.calendar(this.time,this.calendar)
    if(this.seasonTarget)Object.assign(this.memory,this.cueMemory)
    Climate.update(this,this.seasonTarget?0:elapsed,dt)
   }
   this.blendSeason(keys,i)
   return sim
  }
  if(elapsed){
   this.time+=elapsed
   this.calendar=Sky.calendar(this.time,this.calendar)
  }
  Climate.update(this,elapsed,dt)
  return sim
 }
 // A seasonal dissolve samples the next cue once. The world clock remains authoritative:
 // the samples are read-only lighting and phenology targets, never a second simulation.
 setCue([at,date,type,snow=0],offset=0){
  this.weather=type;this.initialWeather=null
  this.seek(Date.parse(date+':00Z')/1000+offset)
  this.history=null;this.settle=0
  Object.assign(this.memory,{snow,wet:type==='雨'?1:0,ice:0,heat:snow?-5:12})
  Climate.update(this,0,0)
 }
 blendSeason(keys,i){
  const range=presets[this.preset].dissolve,at=keys[i][0],next=keys[i+1]
  if(!range||!next||at<range[0]||next[0]>range[1])return
  if(!this.seasonTarget){
   const sample=Object.create(this)
   sample.memory={...this.memory}
   sample.setCue(next)
   this.seasonTarget={air:sample.air,plants:sample.plants,memory:sample.memory,
    water:sample.water,frost:sample.frost,year:sample.calendar.year,time:sample.time}
  }
  const f=this.seasonMix=Pond.smooth(at+.14*(next[0]-at),next[0],this.clock)
  const target=this.seasonTarget
  for(const field of ['air','plants','water'])for(const [key,v] of Object.entries(target[field])){
   if(typeof v==='number')this[field][key]=mix(this[field][key],v,f)
  }
  for(const key of ['snow','wet','ice','heat'])this.memory[key]=mix(this.cueMemory[key],target.memory[key],f)
  this.frost=mix(this.frost,target.frost,f)
 }
 get portraitYear(){return this.seasonTarget?mix(this.calendar.year,this.seasonTarget.year,this.seasonMix):this.calendar.year}
 clearCue(){this.epoch=null;this.seasonTarget=null;this.seasonMix=0;this.cueMemory=null}
 observe(position){
  Sky.update(this,position)
  const target=this.seasonTarget,f=this.seasonMix
  if(!target||!f)return
  if(!target.sky){
   const sample=Object.create(this)
   sample.time=target.time
   Sky.update(sample,position)
   target.sky=sample.sky
  }
  const a=this.sky,b=target.sky
  for(const k of ['daylight','phase'])a[k]=mix(a[k],b[k],f)
  for(const key of ['sun','moon']){
   const x=a[key],y=b[key]
   for(const k of ['alt','visible','distance'])x[k]=mix(x[k],y[k],f)
   x.dir.lerp(y.dir,f).normalize()
  }
 }
 restore(p){
  this.clearCue();this.followTime=null;this.birdEpoch=0
  this.preset=p.id;this.view.photo=false;this.clock=0
  this.seek(Date.parse(p.date+'T'+p.time+'Z')/1000)
  this.weather='自动';this.manual={}
  this.initialWeather={at:this.time,type:p.weather,air:p.air}
  Object.assign(this.memory,{snow:0,peak:0,ice:0,wet:0,heat:10},p.memory)
  this.settle=0;this.history=null;this.free=p.astronomy?structuredClone(p.astronomy):null
  this.rate=1;this.paused=false
  Climate.update(this,0,0)
 }
 unlock(){
  const {sun,moon,phase}=this.sky
  this.free??={sun:{az:sun.az,alt:sun.alt},moon:{az:moon.az,alt:moon.alt},phase}
  return this.free
 }
}
