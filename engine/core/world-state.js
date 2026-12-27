class WorldState {
 constructor(mobile){
  this.view={point:new T.Vector3(),yaw:0,pitch:0,fov:57,eye:1.65,speed:65,moveRate:1,pace:1,mode:0,
   mounted:false,auto:false,lead:false,crouch:false,velocity:0,graze:false,scope:false,photo:false}
  this.sound={sound:false,music:false,recite:false,volume:.75}
  this.quality=mobile?0:1
  this.epoch=null;this.followTime=null;this.birdEpoch=0
  this.rate=1;this.paused=false;this.scrubbing=false;this.clock=0;this.time=0;this.settle=0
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
    const [at,date,type,snow=0]=keys[i]
    this.epoch=i;this.weather=type;this.initialWeather=null
    this.seek(Date.parse(date+':00Z')/1000+this.clock-at)
    this.history=null;this.settle=0
    Object.assign(this.memory,{snow,wet:type==='雨'?1:0,ice:0,heat:snow?-5:12})
    Climate.update(this,0,0)
    return sim
   }
  }
  if(elapsed){
   this.time+=elapsed
   this.calendar=Sky.calendar(this.time,this.calendar)
  }
  Climate.update(this,elapsed,dt)
  return sim
 }
 observe(position){Sky.update(this,position)}
 restore(p){
  this.epoch=null;this.followTime=null;this.birdEpoch=0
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
