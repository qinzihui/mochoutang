// Headless model checks are additional to the GL cycle test.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const src=['engine/three.r160','worlds/tang-luoyang/base','worlds/tang-luoyang/regions/longmen/land','worlds/tang-luoyang/pond','worlds/tang-luoyang/shangyang','worlds/tang-luoyang/regions','worlds/tang-luoyang/route','engine/astronomy/sky','engine/weather/climate','engine/core/world-state','presets/luoyang']
const context=vm.createContext({console,structuredClone,Astronomy:require('../engine/astronomy/astronomy.browser.min.js'),Date})
for(const id of src)vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../'+id+'.js'),'utf8'),context)
const {Sky,WorldState,presets}=vm.runInContext('({Sky,WorldState,presets})',context)
const S=new WorldState(false)
S.restore(presets.meng)
for(const [date,length] of [['0800-01-01',366],['0823-01-01',365],['0824-01-01',366],['0900-02-28',365]]){
 S.date(date);const c=S.calendar
 assert.equal(c.date,date);assert.equal(c.length,length);assert.equal(c.terms.length,24)
 assert(c.terms.every((t,i)=>t.at>=1&&t.at<length&&(!i||t.at>c.terms[i-1].at)))
}
S.restore(presets.wei)
for(const rate of [.1,1,10,60,360,1440,3600,86400]){
 S.rate=rate
 const before=S.time
 S.advance(1)
 assert(Math.abs(S.time-before-rate)<.0001)
}
S.paused=true
const mark=S.time
S.advance(8);assert.equal(S.time,mark)
S.restore(presets.wei)
S.date('0824-01-02');S.weather='雪';S.manual.temp=-6
assert.equal(S.memory.snow,0)
S.rate=3600;S.advance(12)
const cold={...S.memory}
assert(cold.snow>0&&cold.ice>0)
S.date('0824-07-01');S.weather='晴';S.manual.temp=32
assert.deepEqual(cold,{...S.memory})
S.advance(24);assert(S.memory.snow<cold.snow&&S.memory.ice<cold.ice)
S.restore(presets.wei);S.weather='自动';S.rate=86400
const weather=new Set(),season=new Set()
for(let i=0;i<365*4;i++){
 S.advance(.25);weather.add(S.air.type);season.add(S.calendar.term)
}
assert(weather.has('雷雨')&&weather.has('雪'));assert.equal(season.size,24)
console.log('Calendar and climate OK',Array.from(weather),cold)

for(const date of ['0807-01-02','0824-12-22','0834-01-12','0880-02-01']){
 S.restore(presets.wei);S.paused=true
 S.date(date);S.advance(.35)
 const dusting=S.memory.snow
 S.advance(2)
 assert(S.memory.snow>dusting&&S.memory.snow>1,date)
 const depth=S.memory.snow
 S.seek(S.time-86400);S.seek(S.time+86400);S.advance(2)
 assert(Math.abs(depth-S.memory.snow)<.001,'Repeated seeks must not duplicate snow')
 S.date(date.slice(0,4)+'-07-16');S.advance(2)
 assert.equal(S.memory.snow,0)
}
