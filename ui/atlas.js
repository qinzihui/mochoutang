// The projection uses the same east/south metres as movement. North is always up.
function atlas(S,{$,stops,controls}){
 const svg=$('atlas'),list=$('stops'),tabs=$('regions'),search=$('findStop')
 const groups=[
  ['洛阳',100,45,666,[0,1,2,3,8,9,6,34,35,10,36,42,43],[ [42,-44,22],[0,-30,-30],[34,-40,30],[9,32,42],[10,47,-2] ]],
  ['魏王堤',254,94,367,[0,1,2,3,4,7,5],[[4,-23,-39],[1,46,-35],[2,-30,36],[5,-25,40]]],
  ['伊阙',1420,12170,1920,[12,13,14,21,23,24,25,26,27,28,29,30,31],[[30,-62,2],[26,-55,-6],[13,-61,3],[21,41,22]]],
  ['奉先寺',1070,13480,206,[15,16,17,18,19,20,22,32,33],[[22,5,-20],[16,-5,-16],[15,37,-1],[18,-22,12],[17,30,4]]],
  ['古道',1600,6500,21500,[0,1,11,12,13,15,16],[[0,-52,4],[11,53,0],[12,-55,-12],[16,54,6]]],
  ['上阳宫',-1757,507,388,[37,38,39,40,41,36,44,45],[[44,42,-30],[37,-52,15],[38,-47,-28],[39,56,-14],[41,52,0]]]
 ]
 let current=-1,project
 const make=(tag,attrs={},parent=svg)=>{
  const el=document.createElementNS(svg.namespaceURI,tag)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
  parent.append(el);return el
 }
 const meters=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
 const range=p=>Math.hypot(p.x-S.view.point.x,p.z-S.view.point.z)
 const nearest=()=>range(stops[37][1])<620?5:S.view.point.z>13250&&range(stops[16][1])<200?3:S.view.point.z>11000&&S.view.point.z<12800?2:S.view.point.z>500?4:Route.onDike(S.view.point)?1:0

 function filter(){
  const q=search.value.trim()
  let hits=0
  stops.forEach(([name],i)=>{
   const aliases=Object.values(presets).filter(p=>p.landmarks.includes(i)).map(p=>p.author+p.title).join('')+(i<11?'洛阳':i<34?'龙门':i<36?'李白':i>=44?'白居易上阳宫东院':i<42?'雍陶上阳宫':'张籍桥北秋思')
   const b=list.children[i]
   b.hidden=q?!(name+aliases).includes(q):!groups[current][4].includes(i)
   if(!b.hidden)hits++
  })
  $('noStop').hidden=!!hits
 }
 function show(index){
  current=index;search.value=''
  for(const [i,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',i===index)
  const [,x,z,span,,pins]=groups[index],scale=342/span
  project=(X,Z)=>[171+(X-x)*scale,119+(Z-z)*scale]
  svg.replaceChildren()
  const path=(d,stroke,width,fill='none')=>make('path',{d,stroke,'stroke-width':width,fill,'stroke-linejoin':'round'})
  const poly=(pts,col,w,fill)=>path('M'+pts.map(p=>project(...p).join(',')).join('L'),col,w,fill)
  const rect=(x,z,w,h,fill)=>{const [u,v]=project(x-w/2,z-h/2);make('rect',{x:u,y:v,width:w*scale,height:h*scale,fill,stroke:'#b6945a','stroke-width':.8})}
  const sample=(a,b,fn)=>Array.from({length:101},(_,j)=>fn(mix(a,b,j/100)))
  const label=(x,y,t,color='#d9d0af',size=12,parent=svg)=>{
   const el=make('text',{x,y,fill:color,'text-anchor':'middle','font-size':size},parent)
   el.textContent=t
  }
  const water='#306263',bank='#578484',road='#deb572'
  if(index<2){
   for(let i=-4;i<=9;i++)for(let j=-4;j<=5;j++){
    const v=river(i*72)+j*72
    if(Math.abs(j)<2||j>0&&i>0&&v<Pond.bank(i*72)+180)continue
    poly([[-29,-28],[29,-28],[29,28],[-29,28],[-29,-28]].map(([a,b])=>world(i*72+a,v+b)),'#635e48',.7,'#343d34')
   }
   const shore=sign=>sample(-450,750,u=>world(u,river(u)+sign*width(u)))

   poly(shore(-1).concat(shore(1).reverse()),bank,1,water)
   const pool=fn=>sample(74,700,u=>world(u,Pond.bank(u)+fn(u)))
   poly(pool(Pond.lip).concat(pool(Pond.far).reverse()),bank,1,water)
   if(!index)poly([world(-110,-162),world(0,-162)],road,2)
   poly([world(0,-380),world(0,480)],road,3)
   poly(sample(0,600,u=>world(u,Pond.bank(u)+Pond.path(u))),road,2)
   label(index?87:257,67,'洛　水','#a9d8cf',13)
   label(index?206:269,167,'魏 王 池','#a9d8cf')
  }else if(index===5){
   const shore=sign=>sample(-2100,-1500,u=>world(u,river(u)+sign*width(u)))
   poly(shore(-1).concat(shore(1).reverse()),bank,1,water)
   const outline=(x,z,w,d,fill)=>poly([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>Shangyang.project(x+a*w/2,z+b*d/2)),'#bf9659',1,fill)
   outline(0,11,210,152,'#384b39');outline(58,-40,12,8,'#c68f53')
   for(const side of [-1,1]){
    outline(67*side,0,49,19,'#825038');outline(25*side,45.5,26,19,water)
   }
   outline(0,Shangyang.gate.z,26,14,'#975835')
   outline(0,0,62,32,'#9b5031')
   poly(sample(-1800,-1480,u=>world(u,river(u)-width(u)-32)),road,2)
   poly([Shangyang.project(0,115),Shangyang.project(0,16)],road,3)
   label(118,209,'洛 水','#a9d8cf')
  }else if(index===3){
   rect(1070,13473,102,110,'#394034')
   for(const [X,Z,w,h] of [[1070,13446,45,28],[1070,13528,26,12],[1031,13485,15,13],[1098,13493,11,11],[1036,13446,16,12],[1104,13446,16,12]])rect(X,Z,w,h,'#995e40')
   poly([[1070,13460],[1070,13558],[1139,13558],[1139,13410]],road,2)
   poly([[1031,13485],[1070,13485],[1098,13493]],'#b59f74',1)
   for(let k=0;k<35;k++){const [cx,cy]=project(1070+(k%2?1:-1)*(60+27*Math.sin(k*5)**2),13412+k*4);make('circle',{cx,cy,r:3+k%4,fill:'#415c47'})}
  }else{
   for(let j=0;j<24;j++)path('M'+sample(0,245,v=>[j*15+9*Math.sin(v*.034+j*.4)+14*Math.cos(v*.025+j*.67),v]).join('L'),'#445248',.6)
   const from=index===2?11300:-1500,to=index===2?13000:14500
   const shore=s=>sample(from,to,Z=>[Longmen.yi(Z)+s*Longmen.width(Z),Z])
   poly(shore(-1).concat(shore(1).reverse()),bank,1,water)
   poly(sample(from,Math.min(to,13546),Z=>[Longmen.road(Z),Z]),road,2.5)
   if(index===2)poly(sample(11520,12730,Z=>[Longmen.scarp(Z),Z]),'#bd9166',4)
   else poly(sample(-10800,14500,u=>world(u,river(u))),bank,3)
   label(223,107,'伊 水','#b6d3c8')
  }
  const unit=[100,50,250,25,3000,50][index]
  path('M16 217v4h'+unit*scale+'v-4','#d3c5a3',1)
  label(16+unit*scale/2,212,meters(unit),'#d3c5a3',10)
  path('M313 38l5 -16 5 16 -5 -4Z','none',0,road);label(318,16,'北',road,11)
  for(const [i,dx,dy] of pins){
   const [name,p]=stops[i],[a,b]=project(p.x,p.z)
   const tag=make('g',{role:'button','aria-label':'前往'+name,tabindex:0,class:'pin'})
   const W=name.length*12+12,X=clamp(a+dx,W/2+3,339-W/2),Y=clamp(b+dy,15,221)
   make('path',{d:'M'+a+' '+b+'L'+X+' '+Y,stroke:'#cfb887'},tag)
   make('circle',{cx:a,cy:b,r:3.4,fill:road},tag)
   make('rect',{x:X-W/2,y:Y-13,width:W,height:26,rx:4,stroke:'#8a7858',fill:'#192426'},tag)
   label(X,Y+4,name,'#f4dec0',12,tag)
   tag.onclick=()=>controls.go(i)
   tag.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();tag.onclick()}}
  }
  const marker=make('g',{id:'here','pointer-events':'none'})
  make('circle',{r:9,fill:'#b34230',stroke:'#fff2cc','stroke-width':1.5},marker)
  make('path',{d:'M0 -7L5 5 0 2 -5 5Z',fill:'#fff1d4'},marker)
  filter();sync()
 }
 function sync(){
  if(!project)return
  const p=S.view.point,[x,y]=project(p.x,p.z)
  $('here').setAttribute('transform','translate('+x+' '+y+') rotate('+S.view.yaw/D+')')
  stops.forEach(([,point],i)=>{
   const el=list.children[i].lastChild,t=meters(range(point))
   if(el.textContent!==t)el.textContent=t
  })
 }
 groups.forEach(([name],i)=>{
  const tab=document.createElement('button');tab.textContent=name;tab.onclick=()=>show(i);tabs.append(tab)
 })
 for(const button of list.children)button.append(document.createElement('small'))
 search.oninput=filter
 const locate=()=>show(nearest())
 $('locate').onclick=locate
 return {sync,locate}
}
