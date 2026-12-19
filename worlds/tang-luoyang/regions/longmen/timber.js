// Hipped roofs, raised ridges, corner framing and exposed eaves. Dimensions in metres.
Longmen.timber=({box,beam,quad,tri,rand})=>{
 const {max,min,sin,cos,PI,abs,pow}=Math
 function hip(x,y,z,w,d,h,main=false){
  const X=w*.5,Z=d*.5,r=max(.26,X-.8*Z),k=main?1:.72
  // Build both tiles and the closed underside on the same meridian.
  function pt(s,side,u,f,dy=0){
   const wide=mix(X,r,f),deep=Z*(1-f)
   const rise=h*(.52*f+.48*f*f)+k*(.82*pow(abs(u),4)+.19*pow(abs(u),15))*(1-f)**2
   return [x+(side?s*wide:u*wide),y+rise+dy,z+(side?u*deep:s*deep)]
  }
  const rows=main?9:6
  for(const s of [-1,1])for(const side of [false,true]){
   const n=Math.ceil((side?d:w)/(main?.31:.37))
   for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    const p=(u,f,dy=0)=>pt(s,side,u,f,dy)
    const tint=.87+.25*rand()
    for(let j=0;j<rows;j++){
     const l=j/rows,t=(j+1)/rows
     quad(p(a,l),p(b,l),p(b,t),p(a,t),2,tint)
     if(j<3)quad(p(a,l,-.225*k),p(a,t,-.225*k),p(b,t,-.225*k),p(b,l,-.225*k),3,.67)
     const r1=.081*k*(1-l*(side?.92:.48)),r2=.081*k*(1-t*(side?.92:.48))
     beam(p(a,l,.008),p(a,t,.008),r1,r2,2,5,1.3*tint)
    }
    quad(p(a,0),p(b,0),p(b,0,-.26*k),p(a,0,-.26*k),3,.98)
    beam(p(a,0,-.19*k),p(b,0,-.19*k),.093*k,.093*k,6,5,.71)
    const rim=(q,offset)=>{const v=p(a,0,.013+.1*k*sin(q));v[side?2:0]+=.103*k*cos(q);v[side?0:2]+=s*offset;return v}
    const cap=p(a,0,.013);cap[side?0:2]+=s*.085
    for(let j=0;j<7;j++){
     const t=PI*2*j/7,q=t+PI*2/7
     tri(cap,rim(t,.085),rim(q,.085),2,1.84)
     quad(rim(t,.085),rim(q,.085),rim(q,0),rim(t,0),2,1.33)
    }
    if(i%2===0){
     const tail=p(a,0,-.318*k)
     tail[side?0:2]-=.11*s
     beam(tail,p(a,.34,-.39*k),.079*k,.144*k,3,6,1.63)
     beam(p(a,.071,-.43*k),p(a,.4,-.65*k),.113*k,.12*k,6,6,.69)
    }
   }
   if(side)continue
   for(const sign of [-1,1])for(let j=0;j<rows;j++){
    const l=j/rows,t=(j+1)/rows
    beam(pt(s,false,sign,l,.113),pt(s,false,sign,t,.113),.181*k,.181*k,2,8,1.41)
    beam(pt(s,false,sign,l,-.31*k),pt(s,false,sign,t,-.31*k),.202*k,.202*k,3,6)
   }
  }
  box(x,y+h-.13,z,2*r+.8*k,.51*k,.54*k,2,1.37)
  box(x,y+h+.29*k,z,2*r+1.22*k,.15*k,.74*k,2,1.89)
  for(const s of [-1,1]){
   // Curled ceramic chiwei, tapered and fluted, with contrasting cap mouldings.
   const tip=(f,t,q)=>[x+s*(r+k*(f*.7+1.09*f*f+t*(.95-.77*f))),y+h+k*(.06+1.86*f),z+q*k*(.39-.18*f)]
   for(let i=0;i<10;i++){
    const u=i*.1,v=u+.1
    for(let b of [-1,1]){
     quad(tip(u,-1,b),tip(u,1,b),tip(v,1,b),tip(v,-1,b),2,1.64)
     quad(tip(u,b,-1),tip(v,b,-1),tip(v,b,1),tip(u,b,1),2,1.41)
     beam(tip(u,-1,b),tip(u,1,b),.046*k,.055*k,2,5,2)
    }
   }
   for(const m of [-1,1]){
    const a=pt(s,false,m,0,-.33*k)
    beam(a,[a[0],a[1]-.36*k,a[2]],.024,.028,5,5)
    beam([a[0],a[1]-.36*k,a[2]],[a[0],a[1]-.61*k,a[2]],.065*k,.149*k,8,8,.79)
   }
  }
 }
 function dou(x,y,z,s,k){
  for(let i=0;i<4;i++){
   const b=y+i*.299*k,v=z+s*.52*i*k,r=(.49+.23*i)*k
   box(x,b,v,.51*k,.32*k,.53*k,3,.85)
   box(x,b+.18*k,v,r*2,.21*k,.28*k,3,1.5)
   box(x,b+.17*k,v+s*.115*k,.28*k,.25*k,1.36*k,i%2?3:6,.77)
   for(const sign of [-1,1]){
    box(x+sign*(r-.16*k),b+.33*k,v,.34*k,.18*k,.4*k,3,1.62)
    box(x+sign*(r-.16*k),b+.488*k,v,.47*k,.072*k,.52*k,7,.93)
   }
  }
  for(const m of [-1,1])beam([x+m*.15*k,y+1.47*k,z-.6*s*k],[x+m*.15*k,y+.72*k,z+s*2.43*k],.137*k,.09*k,3,5,1.18)
  box(x,y+1.24*k,z+2*s*k,2.81*k,.3*k,.32*k,3,1.2)
 }
 return {hip,dou}
}
