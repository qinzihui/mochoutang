// The simulation clock encodes proleptic Gregorian wall seconds at UTC+08.
const Sky=(()=>{
 const A=Astronomy, day=86400, zone=28800
 const terms='小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' ')
 const instant=s=>new Date((s-zone)*1000)
 const direction=(az,alt)=>new T.Vector3(Math.sin(az*D)*Math.cos(alt*D),Math.sin(alt*D),-Math.cos(az*D)*Math.cos(alt*D))
 const wrap=(n,m)=>(n%m+m)%m
 const pad=n=>String(n).padStart(2,'0')
 function format(t,seconds=true){
   if(!Number.isFinite(t))return '—'
   t=Math.floor(wrap(t,day))
   return [t/3600,t/60%60,t%60].slice(0,seconds?3:2).map(x=>pad(Math.floor(x))).join(':')
 }
 // Adjacent year labels are needed on either side of the fixed index.
 const years=new Map()
 function yearInfo(year){
   if(years.has(year))return years.get(year)
   const start=Date.UTC(year,0,1)/1000,length=(Date.UTC(year+1,0,1)/1000-start)/day
   const result={year,start,length,terms:terms.map((name,i)=>{
    const event=A.SearchSunLongitude((285+15*i)%360,instant(start+(i*15-4)*day),24)
    return {name,at:(event.date/1000+zone-start)/day+1}
   })}
   if(years.size>=5)years.delete(years.keys().next().value)
   years.set(year,result)
   return result
 }
 function calendar(t,prev){
   const date=new Date(t*1000),year=date.getUTCFullYear()
   const info=prev?.year===year?prev:yearInfo(year)
   const ordinal=(t-info.start)/day+1
   return {...info,date:date.toISOString().slice(0,10),month:date.getUTCMonth()+1,day:date.getUTCDate(),
    ordinal,doy:Math.floor(ordinal),seconds:wrap(t,day),term:info.terms.findLast(a=>a.at<=ordinal)?.name||'冬至'}
 }
 function horizontal(body,date,obs,refract){
   const eq=A.Equator(body,date,obs,true,true)
   const h=A.Horizon(date,obs,eq.ra,eq.dec,refract?'normal':null)
   return {az:h.azimuth,alt:h.altitude,distance:eq.dist}
 }
 // Local tangent-plane horizon. Terrain samples only; buildings are picked by measure().
 function horizon(p,az,bend){
   const x=Math.sin(az*D),z=-Math.cos(az*D)
   let high=-Infinity
   for(let r=4;r<95000;r+=clamp(r*.025,3,90)){
    const X=p.x+x*r,Z=p.z+z*r
    if(Math.abs(X-27000)>45000||Math.abs(Z-9000)>33000)break
    high=Math.max(high,(Route.ground(X,Z)-p.y-drop(r,bend))/r)
   }
   return Math.atan(high)/D
 }
 function events(mid,obs,S,p){
   const start=instant(mid),toSeconds=t=>t.date/1000+zone-mid
   function crossing(body,sign){
    const time=A.SearchRiseSet(body,obs,sign,start,1)
    if(!time)return null
    // Refine the upper limb crossing against the local DEM instead of a flat horizon.
    const centre=toSeconds(time)
    function visible(t){
      const h=horizontal(body,instant(mid+t),obs,S.refraction)
      return sign*(h.alt+.266-horizon(p,h.az,S.bend))
    }
    let lo=centre-900,hi=centre+900
    while(lo>-18000&&visible(lo)>0)lo-=900
    while(hi<day+18000&&visible(hi)<0)hi+=900
    for(let i=0;i<12;i++){
     let m=(lo+hi)/2
     if(visible(m)>0)hi=m;else lo=m
    }
    return hi>=0&&hi<day?hi:null
   }
   const rise=crossing('Sun',1),set=crossing('Sun',-1)
   return {rise,set,noon:toSeconds(A.SearchHourAngle('Sun',obs,0,start).time),
    duration:rise!=null&&set!=null?set-rise:null,moonrise:crossing('Moon',1),moonset:crossing('Moon',-1)}
 }
 // Approximate J2000 coordinates, https://www.astropixels.com/stars/brightstars.html
 const catalog=[['织女一',18+37/60,38.8],['河鼓二',19+51/60,8.9],['天津四',20+41/60,45.3],
  ['天狼',6.75,-16.7],['大角',14+16/60,19.2],['五车二',5+17/60,46]]
 catalog.push(...[["角宿",-10.580119999999999,-11.1613],["亢宿",-9.785073333333335,-10.2737],["氐宿",-9.152026666666666,-16.0418],["房宿",-8.019133333333334,-26.1141],["心宿",-7.6468533333333335,-25.5928],["尾宿",-7.135493333333333,-38.0474],["箕宿",-5.9032,-30.4241],["斗宿",-5.239059999999999,-26.9908],["牛宿",-3.6498133333333334,-14.7814],["女宿",-3.2054,-9.4958],["虚宿",-2.4740200000000003,-5.5712],["危宿",-1.9036,-0.3199],["室宿",-0.9206533333333333,15.2053],["壁宿",0.22060000000000002,15.1836],["奎宿",0.78898,24.2672],["娄宿",1.9106666666666667,20.808],["胃宿",2.7242,27.7071],["昴宿",3.7479266666666664,24.1133],["毕宿",4.476946666666667,19.1804],["觜宿",5.585633333333333,9.9342],["参宿",5.533446666666666,-0.2991],["井宿",6.382673333333333,22.5136],["鬼宿",8.526593333333333,18.0944],["柳宿",8.6276,5.7038],["星宿",9.459786666666668,-8.6586],["张宿",9.857973333333332,-14.8466],["翼宿",10.99624,-18.2988],["轸宿",-11.736566666666667,-17.5419],["天枢",11.062133333333332,61.751],["天璇",11.030686666666666,56.3824],["天玑",11.897179999999999,53.6948],["天权",-11.742899999999999,57.0326],["玉衡",-11.099513333333334,55.9598],["开阳",-10.601239999999999,54.9254],["摇光",-10.207653333333333,49.3133]])
 function starsAt(rotation){
  const basis=new T.Matrix3().fromArray(rotation.flat())
  return catalog.map(([name,h,dec])=>{
   const r=h*15*D,a=dec*D
   const v=new T.Vector3(Math.cos(r)*Math.cos(a),Math.sin(r)*Math.cos(a),Math.sin(a)).applyMatrix3(basis)
   return {name,dir:new T.Vector3(-v.y,v.z,-v.x),az:wrap(Math.atan2(-v.y,v.x)/D,360),alt:Math.asin(v.z)/D}
  })
 }
 function update(S,p){
   // Inverse azimuthal equidistant projection on the same reference sphere as drop().
   const lat0=34.6655*D,b=Math.atan2(p.x,-p.z),arc=Math.hypot(p.x,p.z)/6371000
   const latitude=Math.asin(Math.sin(lat0)*Math.cos(arc)+Math.cos(lat0)*Math.sin(arc)*Math.cos(b))/D
   const longitude=112.4562+Math.atan2(Math.sin(b)*Math.sin(arc)*Math.cos(lat0),Math.cos(arc)-Math.sin(lat0)*Math.sin(latitude*D))/D
   S.observer={latitude,longitude,altitude:p.y}
   const date=instant(S.time),obs=new A.Observer(latitude,longitude,p.y)
   const mid=Math.floor(S.time/day)*day
   const key=[mid,Math.round(p.x/40),Math.round(p.z/40),Math.round(p.y/5),S.bend,S.refraction].join()
   if(S.eventKey!==key){S.events=events(mid,obs,S,p);S.eventKey=key}
   const sun=horizontal('Sun',date,obs,S.refraction),moon=horizontal('Moon',date,obs,S.refraction)
   let phase=A.Illumination('Moon',date).phase_fraction
   const sidereal=wrap(A.SiderealTime(date)+longitude/15,24)
   const mean=wrap(S.time-zone+longitude*240,day),apparent=wrap((A.HourAngle('Sun',date,obs)+12)*3600,day)
   if(S.free){
    Object.assign(sun,S.free.sun);Object.assign(moon,S.free.moon);phase=S.free.phase
   }
   for(const body of [sun,moon]){
    body.dir=direction(body.az,body.alt)
    body.ridge=horizon(p,body.az,S.bend)
    body.visible=Pond.smooth(-.27,.27,body.alt-body.ridge)
   }
   const alt=sun.alt,morning=apparent<43200
   const stage=alt< -18?'深夜':alt< -12?(morning?'黎明':'天文暮光'):alt< -6?(morning?'晨曦':'航海暮光'):alt< -.27?(morning?'晨光':'民用暮光'):alt<1?(morning?'日出':'日落'):Math.abs(apparent-43200)<1800?'正午':morning?'上午':'下午'
   const rotation=A.Rotation_EQJ_HOR(date,obs).rot
   S.sky={sun,moon,phase,sidereal,mean,apparent,stage,daylight:Pond.smooth(-12,8,alt),
    rotation,stars:starsAt(rotation)}
 }
 return {update,calendar,format,day,wrap,yearInfo}
})()
