// Integrate weather in half-hour steps. Date jumps rebuild recent history and ease into it.
const Climate=(()=>{
 const smooth=Pond.smooth
 const kinds={晴:[.12,0,42,195,1.2],多云:[.55,0,64,108,2.4],薄雾:[.48,0,93,22,.7],雨:[.9,4,92,14,3],雷雨:[.99,15,96,8,7],雪:[.84,2,87,21,2.2]}
 function plants(c){
   const d=(c.ordinal-1)*365/c.length+1
   const span=(a,b,e,f)=>smooth(a,b,d)*smooth(f,e,d)
   return {willow:span(51,118,284,340),peach:span(69,102,110,132),
    peachLeaf:span(87,133,268,311),peony:span(99,112,123,143),reed:span(104,164,245,320),
    grass:span(43,124,231,300),maple:span(77,129,298,332),red:span(246,293,312,335),
    gold:span(256,300,320,347),litter:span(279,318,343,365),petals:span(86,105,118,138),
    summer:span(117,162,227,271),evergreen:1}
 }
 function forcing(S,t){
   const d=(t-S.calendar.start)/86400+1,heat=Math.cos((d-201)*2*Math.PI/S.calendar.length)
   const hour=Sky.wrap(t,86400)/3600
   const wave=Math.sin(t/86400*1.27)+Math.sin(t/86400*.47)
   let temp=12.1+14.6*heat+4.5*Math.cos((hour-14)*Math.PI/12)+wave*1.9
   // Weights preserve light continuity as fronts arrive, including across midnight.
   const air={cloud:0,rain:0,humidity:0,vis:0,wind:0,temp:0,fog:0,angle:Sky.wrap(25+wave*34,360)}
   let dominant=-1
   function add(type,weight,extra){
    if(weight<=0)return
    const [cloud,rain,humidity,vis,wind]=kinds[type]
    const part={cloud,rain,humidity,wind,vis:vis*(1+.31*S.plants.gold),
     temp:type==='雪'?Math.min(-1,temp):type==='雷雨'?temp-3:temp,
     fog:type==='薄雾'?73:4+10*smooth(2,-2,temp),...extra}
    if(weight>dominant){air.type=type;dominant=weight}
    for(const k of Object.keys(part))air[k]+=part[k]*weight
   }
   if(S.weather!=='自动')add(S.weather,1)
   else{
    const initial=S.initialWeather
    const blend=initial?smooth(4,18,Math.abs(t-initial.at)/3600):1
    if(initial)add(initial.type,1-blend,initial.air)
    const winter=smooth(-.58,-.96,heat),wet=smooth(-1.14+winter*.55,-1.58+winter*.5,wave),cold=smooth(2,-1,temp),storm=smooth(.45,.68,heat)
    const cloudy=smooth(-.34,-.88,wave)
    const mist=smooth(1.32,1.86,wave)*smooth(6,3,Math.abs(Sky.wrap(hour+7,24)-12))
    add('雪',blend*wet*cold)
    add('雷雨',blend*wet*(1-cold)*storm)
    add('雨',blend*wet*(1-cold)*(1-storm))
    add('多云',blend*(1-wet)*cloudy)
    add('薄雾',blend*(1-cloudy)*mist)
    add('晴',blend*(1-cloudy)*(1-mist))
    // Short overnight flurries can leave a thin cover even between wet fronts.
    const flurry=blend*winter*smooth(1,-3,air.temp)*smooth(.02,.82,Math.cos(t/86400*1.68))*(1-wet)
    air.rain+=.98*flurry;air.cloud=mix(air.cloud,.73,flurry)
    if(flurry>.4)air.type='雪'
    const p=S.view.point
    const valley=smooth(10600,11800,p.z)*smooth(15100,13800,p.z)*smooth(1500,180,Math.abs(p.x-Longmen.yi(p.z)))
    const coldAir=valley*smooth(7,1,Math.abs(hour-4))*smooth(350,169,p.y)
    air.temp-=coldAir*2.6;air.humidity=Math.min(100,air.humidity+coldAir*13)
    air.fog+=coldAir*14;air.vis*=1-.26*coldAir
   }
   return Object.assign(air,S.manual)
 }
 function integrate(S,m,total){
   for(let left=total;left>0;left-=1800){
    const h=Math.min(1800,left)/3600
    const {temp,rain,humidity}=forcing(S,S.time-left+1800*h)
    m.heat=mix(m.heat,temp,1-Math.exp(-h/18))
    const gain=temp<1?rain*.24:0,thaw=Math.max(0,temp*.027)
    m.snow=clamp(m.snow*Math.exp(-h/228)+(gain-thaw)*h,0,85)
    m.peak=clamp(m.peak*Math.exp(-h/750)+((temp<9?rain:0)*.38-Math.max(0,temp-8)*.04)*h,0,120)
    m.ice=clamp(m.ice+(Math.max(0,-m.heat)*.006-Math.max(0,m.heat)*.012)*h,0,1)
    m.wet=clamp(m.wet+h*((temp>0?rain:0)*.16+Math.min(thaw,m.snow)*.14-(100-humidity)*.00064),0,1)
   }
 }
 function update(S,elapsed,real){
   S.plants=plants(S.calendar)
   S.air=forcing(S,S.time)
   const m=S.memory
   // Do not repeatedly add the same storm while the seasonal dial is moving.
   if(S.settle>0&&!S.scrubbing){
    if(!S.history){
     S.history={snow:0,ice:0,heat:S.air.temp,peak:0,wet:0}
     integrate(S,S.history,S.weather==='自动'?14*86400:86400)
    }else integrate(S,S.history,elapsed)
    const w=Math.min(1,real/S.settle)
    for(const key in S.history)m[key]=mix(m[key],S.history[key],w)
    S.settle=Math.max(0,S.settle-real)
    if(!S.settle)S.history=null
   }else if(elapsed>0)integrate(S,m,elapsed)
   S.water={level:127.5+.18*S.plants.peach+.085*S.plants.summer+.06*m.wet,ice:m.ice}
   S.frost=smooth(2,-4,S.air.temp)*smooth(4,-3,m.heat)
 }
 return {update,kinds}
})()
