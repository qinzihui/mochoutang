// u points downriver. d is measured from the old south bank, in metres.
const Pond=(()=>{
 const water=127.5, bank=u=>river(u)+width(u)
 const path=u=>mix(115-bank(u),12+1.35*Math.sin(u*.082)+.65*Math.cos(u*.037),smooth(18,56,u))
 const lip=u=>path(u)+6.7+1.05*Math.sin(u*.21)+.45*Math.cos(u*.52)
 const far=u=>155+12*Math.sin(u*.043)+24*Math.sin(u*.015)
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
 function at(u,d,y){let [x,z]=world(u,bank(u)+d);return new T.Vector3(x,y??height(u,d),z)}
 function uv(p){let [u,v]=local(p.x,p.z);return [u,v-bank(u)]}
 function height(u,d){
   const base=ground(...world(u,bank(u)+d))
   const k=smooth(48,120+smooth(22,95,d)*(32+17*Math.sin(.041*d)),u)*smooth(990,924,u)*smooth(-15,0,d)*smooth(225,195,d)
   if(!k)return base
   const edge=Math.min(lip(u)-d,d-path(u)+7), t=Math.abs(path(u)-d)
   const rough=.11*Math.sin(d*1.3+u*.55)*Math.cos(u*.87)+.075*Math.sin(u*2+d*.85)
   const dam=water-1.8+3.28*smooth(-3.5,3.2,edge)+rough*smooth(1.3,4,t)+.06*Math.cos(u*.38)
   const pool=water-2+8*smooth(-5,17,d-far(u))
   return mix(base,Math.max(dam,pool),k)
 }
 const eras={bai:{floors:3},wei:{floors:4}}
 function profile(){
   return {
    omit(name,u,v){
     // Leave a passage through the stepped western rampart at the bank path.
     if(name==='外郭城墙'&&u< -1400&&Math.abs(v-river(u)+width(u)+32)<36)return true
     if(Math.abs(u-Shangyang.U)<126&&Math.abs(v-Shangyang.V)<105)return true
     if(u< -20&&u> -2000&&v<river(u)&&['榆树','垂柳'].includes(name))return true
     let d=v-bank(u)
     return (name==='岸边枯草'&&Math.abs(u)<12)||(u>=8&&u<=50&&Math.abs(d-path(u))<3.5)||u>50&&u<1008&&d>-6&&d<far(u)+26 && name!=='池南楼阁'
    },
    landmarks(hall){
     for(const [x,d,f] of [[140,23,2],[252,29,1],[348,28,null],[450,29,2],[665,30,2],[820,28,1]]){
       if(x===348){
        for(let [key,e] of Object.entries(eras))hall(x,bank(x)+far(x)+d,19,12,e.floors,'分期-'+key,'bank')
       }else hall(x,bank(x)+far(x)+d,19,12,f,'池南楼阁','bank')
     }
    },
    tile(x,z,scene,material){
     // Extend the detailed mesh across tile edges. Other central slots are empty.
     if(x||z)return new T.Mesh(new T.BufferGeometry())
     const axis=entries=>{let a=[];for(let [start,end,step] of entries)for(let i=start;i<end;i+=step)a.push(i);return a}
     let U=axis([[-3800,-220,20],[-220,50,4],[50,1008,1],[1008,3801,16]])
     let V=axis([[-4400,-380,30],[-380,-40,5],[-40,0,2],[0,32,.5],[32,212,3],[212,4800,28]])
     const group=new T.Group();scene.add(group)
     for(let i=0;i<U.length-1;i+=80)for(let j=0;j<V.length-1;j+=56){
       let p=[],idx=[],uv=[],n=Math.min(57,V.length-j)
       for(let a=i;a<=Math.min(i+80,U.length-1);a++)for(let b=j;b<j+n;b++){
         let u=U[a],d=V[b],v=at(u,d),k=p.length/3
         p.push(v.x,v.y,v.z);uv.push(u,d-path(u))
         if(a>i&&b>j)idx.push(k-n-1,k,k-n,k-n-1,k-1,k)
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
       const m=new T.Mesh(g,material);m.userData.terrain=true;m.receiveShadow=true;group.add(m)
     }
     return group
    }
   }
 }
 function surface(mat){
  let group=new T.Group();group.add(waterMesh(mat,height))
  const p=[],indices=[],depth=[]
  for(let u=49;u<=1000;u++){
    let rows=[4,5,6,7,8,9,10,13,15,16,17,18,19,20,21,22,24,26,30,50,far(u)-10,far(u)-3,far(u),far(u)+3,far(u)+6,208]
    for(let j=0;j<rows.length;j++){
      let d=rows[j],k=p.length/3,n=rows.length
      p.push(...at(u,d,water).toArray());depth.push(Math.max(0,water-height(u,d)),smooth(4,10,d))
      if(u>49&&j)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
    }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(depth,2));g.setIndex(indices)
  group.add(new T.Mesh(g,mat));return group
 }
 return {water,bank,path,lip,far,at,uv,height,profile,surface,smooth}
})()
