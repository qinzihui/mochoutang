// Compact seated figure for the side niches and the monastery altar. Height 2.48 units.
Longmen.votive=(torso=false)=>{
 const {loft,oval,surface,line,mesh}=Longmen.carving(),{sin,cos,PI,exp}=Math
 loft([[-.34,.85,.77],[.02,.86,.78],[.12,.73,.67],[.26,.86,.69],[.35,.69,.6]],22,9,.77)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  oval(.78*sin(a),.224,.62*cos(a),.131,.095,.102,.92,8)
 }
 oval(0,.53,0,.912,.269,.59,.91,24)
 loft([[.4,.72,.37],[.66,.54,.407],[1.12,.46,.32],[1.41,.599,.37],[1.56,.536,.31],[1.7,.221,.186],[1.87,.153,.159]],22,16)
 for(let j=0;j<5;j++)line(t=>{
  const a=(t-.5)*1.72
  return [.436*sin(a),.89+j*.135+(.43-.047*j)*(1-cos(a))+.065*sin(a),(.326+.031*sin(1.1*j))*cos(a)]
 },.023,.88,14,5)
 for(const s of [-1,1]){
  line(t=>[s*(.45+.158*sin(t*PI)-.33*t**4),1.445-.74*sin(t*1.73),.44*t],t=>.18-.094*t**2,.98,15,8)
  oval(s*.13,.755,.447,.16,.069,.102,.96,10)
  if(!torso)oval(s*.249,1.943,.012,.061,.163,.068,.87,10)
 }
 if(torso)return mesh()
 surface(54,42,(u,v)=>{
  const a=2*PI*u,b=PI*(v-.5),x=.275*sin(a)*cos(b),y=2.014+.334*sin(b)
  let z=.276*cos(a)*cos(b)+.015,k=1
  if(z>0){
   const q=(Math.abs(x)-.108)/.084
   const lid=exp(-q*q-((y-2.019)/.025)**2),mouth=exp(-((x/.089)**2)-((y-1.858)/.02)**2)
   z+=.076*exp(-((x/.049)**2)-((y-1.977)/.121)**2)+.033*mouth-.039*lid+.034*exp(-(((y-2.104)/.048)**2))
   k-=.79*lid+.62*mouth
  }
  return [x,y,z,k]
 })
 for(let s of [-1,1]){
  line(t=>[s*(.042+.146*t),2.02+.015*sin(PI*t),.273-.075*t*t],.011,.37,9,5)
  line(t=>[s*(.041+.158*t),2.073+.048*sin(PI*t),.281-.089*t*t],.011,.53,8,5)
 }
 oval(0,2.194,-.041,.287,.198,.294,.69,18)
 oval(0,2.371,-.054,.146,.12,.153,.71,12)
 return mesh()
}
