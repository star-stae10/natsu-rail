import * as T from 'three'

export const TAU = 2 * Math.PI
export const clamp = (n,l,h)=> Math.min(h,Math.max(l,n))
export const vec = (x,y,z)=>new T.Vector3(x,y,z)
export function random(seed=241){
  return (a=0,b=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return a+(b-a)*seed/4294967296
  }
}
export function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d')
  return {c,g}
}
export function tex(c,linear=true){
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  if(linear)t.anisotropy=4
  return t
}
export function mesh(parent,geometry,mat,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,mat)
  obj.position.set(x,y,z);parent.add(obj)
  return obj
}
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group()
  parent.add(obj);obj.position.set(x,y,z)
  return obj
}
export const mat=(c,opts={})=>new T.MeshBasicMaterial({color:c,...opts})
export function picture(parent,c,x,y,z,w,h,ry=0,rx=0,opts={}){
  const p=mesh(parent,new T.PlaneGeometry(w,h),mat(0xffffff,{map:tex(c),transparent:true,side:T.DoubleSide,...opts}),x,y,z)
  p.rotation.order='YXZ';p.rotation.set(rx,ry,0)
  return p
}
export function label(parent,text,x,y,z,w,h,fg,bg='',ry=0,font='serif'){
  const {c,g}=canvas(768,Math.max(52,Math.round(768*h/w)))
  if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}
  g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center'
  g.font='bold '+Math.round(c.height*.73)+'px '+font
  g.fillText(text,c.width/2,c.height*.51,c.width*.9)
  return picture(parent,c,x,y,z,w,h,ry)
}
export function glow(parent,x,y,z,color,size,opacity=.6){
  const {c,g}=canvas(96,96)
  const grad=g.createRadialGradient(48,48,0,48,48,48)
  ;[[0,1],[.12,.8],[.38,.24],[.7,.05],[1,0]].forEach(([p,a])=>grad.addColorStop(p,'rgba(255,255,255,'+a+')'))
  g.fillStyle=grad;g.fillRect(0,0,96,96)
  const s=new T.Sprite(new T.SpriteMaterial({map:tex(c),color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s
}
// Store hand-coloured faces as a single static buffer. Light is baked in linear space.
const cube=new T.BoxGeometry(),sphere=new Map(),columns=new Map()
const temp=new T.Matrix4(),q=new T.Quaternion(),dir=vec(0,0,0),p=vec(0,0,0),co=new T.Color()
const unit=vec(0,1,0),scl=vec(1,1,1),rot=new T.Euler()
export class Ink {
  constructor(light=[-0.55,0.8,0.43],shade='#afc7ee'){
    this.pos=[];this.col=[];this.light=vec(...light).normalize();this.shade=new T.Color(shade)
  }
  point(x,y,z,c){this.pos.push(x,y,z);this.col.push(c.r,c.g,c.b)}
  tri(a,b,c,color){
    co.set(color)
    for(const v of [a,b,c])this.point(v[0],v[1],v[2],co)
  }
  quad(a,b,c,d,color){
    this.tri(a,b,c,color);this.tri(a,c,d,color)
  }
  form(geom,x,y,z,w,h,d,color,rotation=null,flat=false){
    if(rotation?.isQuaternion)q.copy(rotation)
    else q.setFromEuler(rot.set(...(rotation||[0,0,0]),'YXZ'))
    temp.compose(p.set(x,y,z),q,scl.set(w,h,d))
    const v=geom.attributes.position,n=geom.attributes.normal,idx=geom.index?.array
    co.set(color)
    const count=idx?idx.length:v.count
    for(let i=0;i<count;i++){
      const j=idx?idx[i]:i
      p.fromBufferAttribute(v,j).applyMatrix4(temp)
      const k=flat?1:Math.min(1,.42+.57*dir.fromBufferAttribute(n,j).applyQuaternion(q).dot(this.light)+.18*dir.y)
      const s=Math.max(.02,k),t=1-s
      this.pos.push(p.x,p.y,p.z)
      this.col.push(co.r*(s+this.shade.r*t),co.g*(s+this.shade.g*t),co.b*(s+this.shade.b*t))
    }
  }
  box(x,y,z,w,h,d,c,r,flat){this.form(cube,x,y,z,w,h,d,c,r,flat)}
  ball(x,y,z,w,h,d,c,res=0,r,flat){
    if(!sphere.has(res))sphere.set(res,new T.IcosahedronGeometry(1,res))
    this.form(sphere.get(res),x,y,z,w,h,d,c,r,flat)
  }
  tube(x,y,z,rt,rb,h,c,sides=10,r,flat){
    const ratio=rt/rb
    const id=sides+'_'+ratio
    if(!columns.has(id))columns.set(id,new T.CylinderGeometry(ratio,1,1,sides))
    this.form(columns.get(id),x,y,z,rb,h,rb,c,r,flat)
  }
  rod(a,b,r,c,sides=7,r2=r){
    const a1=vec(...a),b1=vec(...b)
    const v=b1.clone().sub(a1),len=v.length()
    if(!len)return
    const quat=new T.Quaternion().setFromUnitVectors(unit,v.normalize())
    a1.lerp(b1,.5)
    this.tube(a1.x,a1.y,a1.z,r2,r,len,c,sides,quat)
  }
  line(a,b,sag,r,c,steps=16){
    let from=a
    for(let i=1;i<=steps;i++){
      const t=i/steps
      const to=a.map((v,j)=>v+(b[j]-v)*t-(j===1?4*t*(1-t)*sag:0))
      this.rod(from,to,r,c,4)
      from=to
    }
  }
  disc(x,y,z,w,d,c,n=12){
    for(let i=0;i<n;i++){
      const a=TAU*i/n,b=a+TAU/n
      this.tri([x,y,z],[x+w*Math.cos(a),y,z+d*Math.sin(a)],[x+w*Math.cos(b),y,z+d*Math.sin(b)],c)
    }
  }
  build(parent,opts={}){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
    const obj=mesh(parent,geom,mat(0xffffff,{vertexColors:true,side:T.DoubleSide,...opts}))
    this.pos.length=0;this.col.length=0
    return obj
  }
}
export function shutters(parent,x,y,z,w,h,d,color,alpha=.35){
  const i=new Ink()
  i.box(x,y,z,w,h,d,color)
  return i.build(parent,{opacity:alpha,transparent:true,depthWrite:false})
}
export function clearScene(root){
  const resources=new Set()
  root.traverse(obj=>{
    if(obj.geometry&&!obj.isSprite)resources.add(obj.geometry)
    const m=obj.material
    if(!m)return
    if(m.map)resources.add(m.map)
    if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value?.isTexture)resources.add(u.value)
    resources.add(m)
  })
  resources.forEach(r=>r.dispose())
  root.clear()
}
