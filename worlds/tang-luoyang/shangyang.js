// Metres in the city's rotated grid. Heavy meshes load only near the palace.
const Shangyang=(()=>{
 const U=-1800,V=268,H=135
 const gate={z:87,clear:3.35,bay:3.65}
 const project=(x,z)=>world(U+x,V+z)
 const at=(x,z,y=H)=>{const [a,b]=project(x,z);return new T.Vector3(a,y,b)}
 const room={x:58,z:-40,w:6,d:4}
 function inside(u,v){return Math.abs(u-U-room.x)<room.w&&Math.abs(v-V-room.z)<room.d}
 function name(p){
  const [u,v]=local(p.x,p.z)
  if(inside(u,v))return '上阳东院'
  if(Math.abs(u-U)<134&&Math.abs(v-V)<104)return '上阳宫'
  if(u<-240&&u>-2040&&Math.abs(v-river(u)+width(u))<49)return '洛水北岸'
 }
 function floor(u,v){
  const x=Math.abs(u-U),z=v-V
  if(inside(u,v))return H+.13
  if(x<10.5&&Math.abs(z-gate.z)<5)return H+.14
  if(x<3.9&&z>gate.z+4.8&&z<gate.z+24.67)return H+.02
  if(x>105||z< -65||z>gate.z)return
  if(x<32&&z>=-17&&z<=17)return H+2.4
  if(x<6&&z>17&&z<23)return H+(23-z)*.4
  return H
 }
 function blocked(u,v){
  const x=Math.abs(u-U),z=v-V
  const rx=u-U-room.x,rz=z-room.z
  if(Math.abs(rx)<6.32&&Math.abs(rz)<4.32){
   if(Math.abs(rx)>5.68||rz< -3.68||rz>3.68&&Math.abs(rx+3.1)>1.02)return true
   if(rx>4.76&&rz>-.95&&rz<2.96||rz< -2.67&&rx>-.69&&rx<2.69||Math.abs(rx+4.2)<.43&&Math.abs(rz)<3.23)return true
   if(rx> -1.38&&rx<1.53&&rz>.55&&rz<2.64)return true
  }
  if(Math.hypot(rx+4.6,rz-7.1)<.53)return true
  if(u<U&&Math.abs(x-59)<16.4&&Math.abs(z+42)<7.4)return true
  if(x>107||z< -67||z>92)return false
  if(Math.abs(z-gate.z)<4.12&&x>gate.clear-.54&&x<10.4)return true
  if(z>89)return false
  return (Math.abs(z-gate.z)<1.2&&x>=10)||z< -64||x>104||
   (x<24.4&&Math.abs(z)<9.97)||(Math.abs(z-11.5)<.71&&x<25.4&&Math.abs(x-5.48*(Math.floor(x/5.48)+.5))<.71)||(x<18&&Math.abs(z+42)<7)||(x>41&&x<93&&Math.abs(z)<10.5)||
   (x>12&&x<38&&z>36&&z<55)
 }
 const stops=()=>[
  ['津桥春水',at(-8.4-U,12-V,133.55),at(-420-U,-86-V,141),{fov:49}],
  ['上阳宫',at(0,77),at(0,0,144),{fov:49}],
  ['金殿闭',at(0,16,137.4),at(0,9,140.3),{fov:56}],
  ['宫莺花枝',at(28,31),at(27,29,137.6),{fov:30}],
  ['上阳暮色',at(82,158,188),at(0,30,140),{fly:true,fov:54}],
  ['烟柳岸',at(53,147),at(0,153,132),{fov:55}]
 ]
 // Absolute cue time in the film. Free exploration loops independently of time of day.
 const perch=at(27,29,137.6)
 const flight=new T.CatmullRomCurve3([perch,at(25,31,139),at(19,38,141),at(13,56,144),at(9,74,150),
  at(6,90,151),at(12,110,144),at(26,137,142),at(45,176,138),at(89,207,136)])
 function bird(t){
  const f=clamp((t-146)/24,0,1)
  const pos=flight.getPoint(f),dir=flight.getTangent(f)
  pos.y+=Math.sin(f*35)*Math.min(1,f*16)*.32
  return {f,pos,dir}
 }
 const coach=t=>108-1.38*clamp(t-12,0,34)
 return {coach,U,V,H,room,inside,gate,at,project,name,floor,blocked,stops,perch,bird}
})()
