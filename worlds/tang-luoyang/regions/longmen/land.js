// Local survey anchors in the shared east/south metre grid. DEM is retained outside the banks and terraces.
const Longmen=(()=>{
 const V=T.Vector3,smooth=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)}
 const level=150,axis=z=>z*s/c
 const yi=z=>1463+188*smooth(12340,11520,z)+104*smooth(12800,13750,z)+9*Math.sin((z-12480)/131)
 const width=z=>93+23*smooth(12300,11670,z)+46*smooth(12600,13400,z)
 function road(z){
  const corridor=yi(z)-width(z)-19
  const straight=axis(z)+smooth(4200,5400,z)*(45*Math.sin(z*.002)+17*Math.sin(z*.004))
  return mix(mix(straight,corridor,smooth(9700,11300,z)),1139,smooth(12680,13380,z))
 }
 const grade=z=>z<11000?dem(road(z),z):mix(154.6+Math.sin(z*.019)*.42,168,smooth(12780,13380,z))
 const plateau=(x,z)=>smooth(105,66,Math.abs(x-1070))*smooth(111,77,Math.abs(z-13476))
 function height(x,z,h){
  if(z<9800||z>14900||x<420||x>2460)return h
  const dist=Math.abs(x-yi(z))-width(z)
  let y=mix(h,level+clamp(dist*.36,-5,8)+.26*Math.sin(z*.21+x*.32),smooth(56,4,dist))
  const g=plateau(x,z)
  y=mix(y,168,g)
  if(z>11300&&z<12850){
   // Scarp, pilgrim terrace and rising stair to the great niche.
   const cliff=road(z)-75+11*Math.sin(z*.024)+3*Math.sin(z*.17)
   const terrace=smooth(108,48,Math.abs(z-12480))
   const edge=mix(cliff,1260,terrace)
   const bank=mix(158+Math.sin(z*.032)*2,174,terrace)
   const wall=mix(Math.max(y,205+8*Math.sin(z*.013)),bank,smooth(edge-7,edge+3,x))
   y=mix(y,wall,smooth(edge-48,edge-8,x)*smooth(road(z)-5,mix(edge+9,1302,terrace),x)*smooth(11300,11600,z)*smooth(12850,12610,z))
   if(Math.abs(z-12480)<35&&x>1260&&x<1354){
    const stair=174-clamp((x-1302)*.44,0,19.4)
    y=mix(y,stair,smooth(28,16,Math.abs(z-12480)))
   }
  }
  y=mix(h,y,smooth(10000,10900,z)*smooth(14900,13900,z))
  const r=road(z)
  const target=mix(dem(r,z),grade(z),smooth(11000,11450,z))
  return mix(y,target,smooth(17,4,Math.abs(x-r))*smooth(9900,10800,z)*smooth(13600,13535,z))
 }
 function walk(x,z){
  if(Math.abs(z-12480)<3.5&&x>=1302&&x<1346)return 174.14-Math.floor((x-1302)/.4)*.176
  if(Math.abs(x-1070)<25&&Math.abs(z-13446)<13)return 169.22
  if(Math.abs(x-1070)<6&&z>=13459&&z<13462)return 168+Math.ceil((13462-z)/.43)*.174
  if(Math.abs(x-1098)<4.9&&Math.abs(z-13493)<4.9)return 168.102
  if(Math.abs(x-1031)<7.6&&Math.abs(z-13485)<6.5)return 168.42
  if(Math.abs(x-1070)<=6.4&&z>13462&&z<13554)return 168.09
  if(Math.abs(x-1070)<49&&Math.abs(z-13477)<53)return 168.055
  return null
 }
 function blocked(x,z){
  if(z<10200)return false
  if(Math.abs(z-12480)<16&&x<1269||Math.abs(z-12480)<18&&Math.abs(z-12480)>14&&x<1285)return true
  if(Math.abs(x-yi(z))<width(z)&&z<14800)return true
  const X=Math.abs(x-1070)
  if(X<1.15&&Math.abs(z-13466)<1.1)return true
  if(X<52&&X>50&&z>=13418&&z<=13528)return true
  if(X<51&&(Math.abs(z-13418)<.65||Math.abs(z-13528)<.65&&X>4))return true
  if(X<19&&Math.abs(z-13446)<9&&(X>18||z<13438||X>3.6&&z>13454))return true
  if(Math.abs(x-1031)<7&&Math.abs(z-13485)<5.4&&(x<1025||Math.abs(z-13485)>5||x>1037&&Math.abs(z-13485)>1.7))return true
  return false
 }
 function name(p){
  if(Math.abs(p.z-13476)<114&&Math.abs(p.x-1070)<116)return '奉先寺'
  if(Math.abs(p.z-12480)<100&&p.x<1350&&p.x>1190)return '大像龛'
  if(p.z>11100&&p.z<14600&&Math.abs(p.x-yi(p.z))<1300)return p.x>yi(p.z)+width(p.z)?'香山':'伊阙'
  if(p.z>3570&&p.z<=11100&&Math.abs(p.x-road(p.z))<100)return p.z<3650?'定鼎门':'龙门古道'
 }
 function stops(){
  const pt=(x,z,y)=>new V(x,y??walk(x,z)??ground(x,z),z)
  return [
   ['定鼎门',pt(road(3550),3550),pt(410,3612,147)],
   ['伊阙北望',pt(1358,12587,193),pt(1535,11900,163),{fly:true}],
   ['卢舍那大像龛',pt(1287,12479),pt(1264,12480,183.65)],
   ['伊水西岸',pt(road(12327)+5,12327),pt(1490,12627,168)],
   ['奉先寺山门',pt(1070,13551),pt(1070,13520,171.5)],
   ['奉先寺中庭',pt(1067,13486),pt(1070,13446,172.6)],
   ['钟楼',pt(1095,13504),pt(1098,13493,171.5)],
   ['僧舍',pt(1031,13485),pt(1045,13485,170)],
   ['月林',pt(1042,13505),pt(1080,13515,176)],
   ['奉先寺俯瞰',pt(1140,13582,228),pt(1070,13470,168),{fly:true}],
   ['香山回望',pt(1712,12500,246),pt(1266,12480,179),{fly:true}],
   ['佛殿',pt(1070,13453),pt(1070,13441,172)],
   ['大佛侧望',pt(1280,12469,184),pt(1265,12480,183.35),{fly:true}],
   ['卢舍那面相',pt(1272.8,12477,188.6),pt(1265,12480,189.01),{fly:true,fov:39}],
   ['石龛侧影',pt(1268,12473,188.87),pt(1265,12480,189),{fly:true,fov:45}]]
 }
 function path(){
  const nodes=[]
  const add=(x,z)=>nodes.push(new V(x,Route.floorAt(x,z),z))
  for(let z=115*c;z<13545;z+=3)add(road(z),z)
  for(const [x,z] of [[1139,13546],[1137,13552],[1128,13558],[1080,13558],[1073,13555],[1070,13550],[1070,13540],[1070,13532],[1070,13520],[1070,13508]])add(x,z)
  return nodes
 }
 return {yi,width,level,road,height,walk,blocked,stops,path,name,plateau}
})()
