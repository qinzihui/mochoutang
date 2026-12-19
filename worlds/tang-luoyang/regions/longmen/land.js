// Local survey anchors in the shared east/south metre grid. DEM is retained outside the banks and terraces.
const Longmen=(()=>{
 const V=T.Vector3,smooth=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)}
 const level=150,axis=z=>z*s/c
 // Control points follow low ground in the project DEM. Reaches outside the pass are interpolated.
 // [south, east, water elevation, half-width], metres in the common Luoyang frame.
 const course=[[-24500,48600,95,310],[-10800,45700,99,260],[-6260,42900,102,220],
  [-3300,30800,106,219],[-2100,25600,109,177],[-1040,22500,111,165],[475,19300,114,161],
  [930,12300,119,133],[2950,9990,122,128],[4060,7900,126,113],[5540,7030,130,124],
  [6700,5180,134,147],[7640,3830,137,132],[8510,3080,139,112],[9150,3150,141,112],
  [9730,2350,143,99],[10530,2130,145,121],[11150,1740,147.8,122],[11520,1650,149,116],
  [12150,1518,150,102],[12480,1463,150,93],[12800,1463,150,104],[13400,1510,150,136],
  [14200,1320,152,113],[14820,1510,154,123],[15300,1200,155,129],[16600,720,159,125],
  [17300,890,160,104],[18130,340,162,112],[19100,452,165,112],[20000,625,167,116],
  [20800,397,169,121],[22340,807,172,116],[23900,645,176,121],[25500,-274,180,110],
  [27300,-980,184,115],[29500,-2470,190,115],[31900,-3650,199,113],[34500,-5230,207,102],
  [36100,-9080,218,103],[38700,-12200,229,110],[40100,-14500,234,112],[42500,-15400,245,109]]
 function sample(z,col){
  let l=0,r=course.length-1
  while(r-l>1){const k=(l+r)>>1;if(course[k][0]>z)r=k;else l=k}
  const a=course[l-1]||course[l],b=course[l],c=course[r],d=course[r+1]||c
  const span=c[0]-b[0],u=clamp((z-b[0])/span,0,1)
  const tangent=(a,b,c)=>(b[col]-a[col])*(c[col]-b[col])<=0?0:(c[col]-a[col])/(c[0]-a[0])
  return mix(b[col],c[col],u*u*(3-2*u))+u*(1-u)*span*((1-u)*tangent(a,b,c)-u*tangent(b,c,d))
 }
 const yi=z=>sample(z,1)+8*Math.sin((z-12480)/118)+2.6*Math.sin((z-12480)/43)
 const waterAt=z=>sample(z,2)
 const width=z=>(sample(z,3)+2.4*Math.sin(z*.062)+1.2*Math.sin(z*.153))*Math.hypot(1,(sample(z+8,1)-sample(z-8,1))/16)
 const margin=(x,z)=>Math.abs(x-yi(z))-width(z)
 const scarp=z=>road(z)-56+7*Math.sin(z*.024)+3.8*Math.sin(z*.069)+1.4*Math.sin(z*.157)
 function trail(z){return road(z)-40+6.1*Math.sin(z*.024)+1.88*Math.sin(z*.069)}
 function dry(x,z,h=0){
  const gap=margin(x,z)
  if(gap<Math.max(11,h*.55+5)||ground(x,z)<waterAt(z)+1.2)return false
  if(z>11400&&z<12770&&(Math.abs(x-trail(z))<4.3||Math.abs(x-scarp(z))<16||Math.abs(z-12480)<58&&x>1230&&x<1350))return false
  return Math.abs(x-road(z))>Math.max(5,h*.32)
 }
 function road(z){
  if(z<4200)return axis(z)
  const corridor=yi(z)-width(z)-19
  const straight=axis(z)+smooth(4200,5400,z)*(45*Math.sin(z*.002)+17*Math.sin(z*.004))
  return mix(Math.min(corridor,mix(straight,corridor,smooth(10400,11350,z))),1139,smooth(12680,13380,z))
 }
 const grade=z=>z<11000?dem(road(z),z):mix(154.6+Math.sin(z*.019)*.42,168,smooth(12780,13380,z))
 const plateau=(x,z)=>smooth(105,66,Math.abs(x-1070))*smooth(111,77,Math.abs(z-13476))
 function height(x,z,h){
  if(z<4500&&x<6720||z>4500&&z<15500&&(x<300||x>8500))return h
  const gap=margin(x,z),local=z>=9600&&z<13900
  if(!local&&gap>95)return h
  const stage=waterAt(z),w=width(z)/sample(z,3),dist=gap/w
  const shore=stage+clamp(dist*.34,-6.3,7.3)+.22*Math.sin(z*.21+x*.32)
  let y=mix(h,shore,smooth(62,6,dist))
  if(dist>5&&dist<80)y=Math.max(y,mix(h,stage+2.6,smooth(80,6,dist)))
  if(!local)return y
  const g=plateau(x,z)
  y=mix(y,168,g)
  if(z>11300&&z<12850){
   // Scarp, pilgrim terrace and rising stair to the great niche.
   const cliff=scarp(z)-14
   const terrace=smooth(96,38,Math.abs(z-12480))
   const edge=mix(cliff,1260,terrace)
   const bank=mix(157+Math.sin(z*.032)*1.1,174,terrace)
   const wall=mix(Math.max(y,199+7*Math.sin(z*.013)),bank,smooth(edge-10,edge+2,x))
   y=mix(y,wall,smooth(edge-48,edge-8,x)*smooth(road(z)-5,mix(edge+9,1302,terrace),x)*smooth(11300,11600,z)*smooth(12850,12610,z))
   if(Math.abs(z-12480)<35&&x>1260&&x<1354){
    const stair=174-clamp((x-1302)*.44,0,19.4)
    y=mix(y,stair,smooth(28,16,Math.abs(z-12480)))
   }
  }
  if(z>13596)return y
  const r=road(z)
  const target=Math.max(stage+3.85,mix(dem(r,z),grade(z),smooth(11000,11450,z)))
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
  if(margin(x,z)<1.6)return true
  if(z<10200)return false
  if(Math.abs(z-12480)<16&&x<1269||Math.abs(z-12480)<18&&Math.abs(z-12480)>14&&x<1285)return true
  if(z>11510&&z<12750&&Math.abs(z-12480)>90&&x<scarp(z)+4.5&&x>scarp(z)-12)return true
  const X=Math.abs(x-1070)
  if(X<1.15&&Math.abs(z-13466)<1.1)return true
  if(X<52&&X>50&&z>=13418&&z<=13528)return true
  if(X<51&&(Math.abs(z-13418)<.65||Math.abs(z-13528)<.65&&X>4))return true
  if(X>27&&X<41&&Math.abs(z-13446)<5)return true
  if(X<19&&Math.abs(z-13446)<9&&(X>17.7||z<13439||X>2.2&&z>13453))return true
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
   ['奉先寺中庭',pt(1068,13490),pt(1070,13446,174.25)],
   ['钟楼',pt(1095,13504),pt(1098,13493,171.5)],
   ['僧舍',pt(1031,13485),pt(1045,13485,170)],
   ['月林',pt(1042,13505),pt(1080,13515,176)],
   ['奉先寺俯瞰',pt(1140,13582,228),pt(1070,13470,168),{fly:true}],
   ['香山回望',pt(1712,12500,246),pt(1266,12480,179),{fly:true}],
   ['佛殿',pt(1070,13453),pt(1070,13441,172)],
   ['大佛侧望',pt(1280,12469,184),pt(1265,12480,183.35),{fly:true}],
   ['卢舍那面相',pt(1272.8,12477,188.6),pt(1265,12480,189.01),{fly:true,fov:39}],
   ['石龛侧影',pt(1268,12473,188.87),pt(1265,12480,189),{fly:true,fov:45}],
   ['西山沿崖',pt(scarp(12206)+24,12206,172),pt(scarp(12270),12270,166),{fly:true}],
   ['石窟近观',pt(scarp(12210)+18,12210,166),pt(scarp(12210),12210,165),{fly:true}],
   ['伊水下游',pt(yi(10640),10640,191),pt(yi(9950),9950,97),{fly:true}],
   ['伊水上游',pt(yi(14030),14030,204),pt(yi(15050),15050,58),{fly:true}],
   ['宾阳段北望',pt(scarp(11662)+28,11662,169),pt(scarp(11620),11620,165),{fly:true}],
   ['伊水远眺',pt(yi(14100),14100,496),pt(yi(12280),12280,15),{fly:true}],
   ['檐下',pt(1055,13466),pt(1068,13451,174.8)],
   ['寺院东南',pt(1090,13483),pt(1068,13447,174)]]
 }
 function path(){
  const nodes=[]
  const add=(x,z)=>nodes.push(new V(x,Route.floorAt(x,z),z))
  for(let z=115*c;z<13545;z+=3)add(road(z),z)
  for(const [x,z] of [[1139,13546],[1137,13552],[1128,13558],[1080,13558],[1073,13555],[1070,13550],[1070,13540],[1070,13532],[1070,13520],[1070,13508]])add(x,z)
  return nodes
 }
 return {yi,width,margin,waterAt,dry,scarp,trail,level,road,height,walk,blocked,stops,path,name,plateau}
})()
