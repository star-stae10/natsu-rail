import * as T from 'three'
import {canvas,tex,random,TAU,mesh} from './art.js'

const colors={
  ocean:['#144f51','#236850','#34885b','#74b944','#a6d549','#deec76'],
  sakura:['#713e68','#9f4973','#ce6384','#ee8290','#ffaba2','#ffddae'],
  ivy:['#222744','#393854','#514455','#735054','#c26a5a','#f0a253'],
  night:['#071c2c','#0a2f37','#104347','#185556','#358378','#72b499'],
  moon:['#113a3d','#165654','#28715b','#3e9270','#59b982','#a6dc85'],
  moss:['#0b3234','#11483e','#195744','#347153','#64a863','#b2cd6c']
}
function leafTexture(type){
  const {c,g}=canvas(384,384)
  const R=random(584),C=colors[type]
  function leaf(x,y,w,h,a,color){
    g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=color;g.fill()
  }
  for(let i=0;i<110;i++){
    const a=R(0,TAU),r=Math.sqrt(R())*144,x=192+Math.cos(a)*r,y=189+Math.sin(a)*r
    const level=Math.max(0,Math.min(4,Math.floor(3.8-(y/384)*3.3-.47*x/384+R(-.68,.98))))
    const size=R(14,39)
    leaf(x,y,size*.89,size*.67,0,C[Math.max(0,level-1)])
    for(let j=0;j<33;j++){
      const dx=R(-1,1),dy=R(-1,1)
      if(dx*dx+dy*dy>1.05)continue
      const shine=dy<-.5&&R()>.31?1:0
      leaf(x+dx*size,y+dy*size*.88,R(4.5,12),R(2.6,6),R(-1.28,1.28),C[Math.max(0,level+shine-(dy>.4?1:0))])
    }
  }
  for(let j=0;j<155;j++){
    const a=R(0,TAU),r=R(128,180)
    leaf(192+r*Math.cos(a),192+r*Math.sin(a),R(3,9),R(1.8,5),R(-1.4,1.4),C[Math.floor(R(1,6))])
  }
  const t=tex(c);t.anisotropy=1;return t
}
// A pair of intersecting foliage planes per cluster, batched by leaf colour.
export class Grove {
  constructor(seed=392){this.parts={};this.R=random(seed)}
  leaves(type,x,y,z,w,h=w,d=w){
    const {v,uv}=this.parts[type]??={v:[],uv:[]}
    const a=this.R(-.24,.24)
    for(let k=0;k<2;k++){
      const q=a+Math.PI*.5*k
      const corners=[[-1,0],[-1,1],[1,1],[-1,0],[1,1],[1,0]]
      for(const [l,j] of corners){
        const dx=Math.cos(q)*w*.5*l,dz=Math.sin(q)*d*.5*l
        v.push(x+dx,y+h*(j-.5)+l*a*.23,z+dz+h*(j-.5)*.12)
        uv.push((l+1)/2,j)
      }
    }
  }
  tree(a,type,x,y,z,h,w,trunk='#48353e'){
    const R=this.R,lean=R(-.14,.14)*h
    const end=[x+lean,y+h*.65,z+.1]
    a.rod([x,y-.28,z],end,.055*h,trunk,8,.026*h)
    for(let j=0;j<8;j++){
      const q=j*TAU/8,r=w*R(.27,.48)
      const middle=[x+lean+Math.cos(q)*r*.67,y+h*R(.63,.78),z+Math.sin(q)*r*.67]
      const tip=[x+lean+Math.cos(q)*r,y+h*R(.72,.92),z+Math.sin(q)*r]
      a.rod([x+lean*.78,y+h*.52,z],middle,h*.021,trunk,6,.011*h)
      a.rod(middle,tip,h*.012,trunk,5,.004*h)
      this.leaves(type,...tip,w*R(.46,.73),h*R(.25,.39))
    }
    this.leaves(type,x+lean,y+h*.926,z,w*.92,h*.42)
  }
  build(scene){
    for(const [type,{v,uv}] of Object.entries(this.parts)){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      mesh(scene,g,new T.MeshBasicMaterial({map:leafTexture(type),side:T.DoubleSide,alphaTest:.42}))
    }
  }
}
export function grass(a,R,x,y,z,h,color,n=6){
  for(let j=0;j<n;j++){
    const dx=R(-.19,.19),dz=R(-.19,.19)
    a.tri([x+dx-.039,y,z+dz-.03],[x+dx+.039,y,z+dz+.035],[x+dx*1.87,y+h*R(.67,1.4),z+dz*1.87],color)
  }
}
export function drift(scene,R,count,color,size,bounds,vertical=false){
  const g=new T.BufferGeometry(),v=[]
  const [x0,x1,z0,z1,y0,y1]=bounds
  for(let i=0;i<count;i++)v.push(R(x0,x1),R(y0,y1),R(z0,z1))
  const pos=new T.Float32BufferAttribute(v,3)
  g.setAttribute('position',pos)
  const spr=new T.Points(g,new T.PointsMaterial({color,size,sizeAttenuation:true,transparent:true,opacity:.88,depthWrite:false}))
  spr.frustumCulled=false;scene.add(spr)
  return (t,calm)=>{
    const dt=calm?0:t
    for(let i=0;i<count;i++){
      const y=y0+((v[3*i+1]-y0+(y1-y0)*1000-dt*(vertical?.7:.32))%(y1-y0))
      pos.setXYZ(i,v[i*3]+Math.sin(dt*.8+i)*.64,y,v[i*3+2]+Math.sin(dt*1.27+i*.8)*.54)
    }
    pos.needsUpdate=true
  }
}
