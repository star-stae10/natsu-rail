import * as T from 'three'
import {clamp,random} from './art.js'

// Portable renderer for machines where WebGL 2 cannot be created.
// It uses the same camera, triangles, textures and moving objects as the GPU path.
// Triangles are clipped at the eye and textured using perspective-correct UVs.
const byte=v=>Math.max(0,Math.min(255,v+.5))|0
const gamma=x=>byte(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055))
const pack=(r,g,b)=>0xff000000|r|g<<8|b<<16
const packed=c=>pack(gamma(c.r),gamma(c.g),gamma(c.b))
const near=.05
function shade(c,fog,a){
  const b=1-a
  return pack((a*(fog&255)+b*(c&255))|0,(a*((fog>>8)&255)+b*((c>>8)&255))|0,(a*((fog>>16)&255)+b*((c>>16)&255))|0)
}
export class PaperRenderer {
  constructor({canvas}){
    this.canvas=canvas
    this.ctx=canvas.getContext('2d',{alpha:false})
    if(!this.ctx)throw Error('Canvas 2D is unavailable')
    this.cpu=true
    this.debug={}
    this.textures=new WeakMap()
    this.geometry=new WeakMap()
    this.mv=new T.Matrix4()
    this.clips=new Float32Array(32)
    this.tile=new Float32Array(128*128)
    const R=random(212)
    for(let k=0;k<this.tile.length;k++)this.tile[k]=R()
  }
  setPixelRatio(r){this.ratio=Math.min(1,r)}
  setSize(w,h){
    const scale=Math.min(this.ratio,Math.sqrt((this.ratio<1?298000:512000)/(w*h)))
    this.w=this.canvas.width=Math.max(1,Math.round(w*scale))
    this.h=this.canvas.height=Math.max(1,Math.round(h*scale))
    this.bitmap=this.ctx.createImageData(this.w,this.h)
    this.color=new Uint32Array(this.bitmap.data.buffer)
    this.depth=new Float32Array(this.w*this.h)
    this.background=new Uint32Array(this.w*this.h)
    this.rays=new Float32Array(this.w*this.h*2)
    this.skyKey=''
  }
  texture(map){
    if(!map)return null
    const found=this.textures.get(map)
    if(found)return found
    const c=map.image,w=c.width,h=c.height
    const rgba=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer)
    const obj={rgba,w,h}
    this.textures.set(map,obj)
    return obj
  }
  prepare(obj){
    const g=obj.geometry
    let buf=this.geometry.get(g)
    if(buf)return buf
    const {position,color,uv}=g.attributes,num=position.count
    const a=color?.array
    const flat=a?new Uint32Array(num):null
    if(a)for(let i=0;i<num;i+=3){
      const c=pack(gamma(a[3*i]),gamma(a[3*i+1]),gamma(a[3*i+2]))
      flat[i]=flat[i+1]=flat[i+2]=c
    }
    const raw=position.isInterleavedBufferAttribute?Float32Array.from({length:num*3},(_,i)=>position.getComponent(Math.floor(i/3),i%3)):position.array
    const coords=uv?.isInterleavedBufferAttribute?Float32Array.from({length:num*2},(_,i)=>uv.getComponent(Math.floor(i/2),i%2)):uv?.array
    buf={raw,idx:g.index?.array,uv:coords,num,flat,xyz:new Float32Array(num*5)}
    this.geometry.set(g,buf)
    return buf
  }
  // Longitude/elevation are cached while standing still. The sea animates separately.
  sky(obj,camera,sea){
    const m=camera.matrixWorld.elements,u=obj.material.uniforms,t=u.t.value
    const tex=this.texture(u.artwork.value),light=u.lightDir.value
    const {w,h,rays,background,tile}=this
    const key=[obj.id,m[0],m[4],m[8],m[9],m[10],this.f].join(',')
    const changed=key!==this.skyKey
    const phase=Math.floor(t*8)
    if(!changed&&phase===this.skyPhase){this.color.set(background);return}
    this.skyKey=key;this.skyPhase=phase
    const {w:sw,h:sh,rgba}=tex
    const weather=obj.material.defines.WEATHER
    const f=this.f
    const lx=m[0]*light.x+m[1]*light.y+m[2]*light.z
    const ly=m[4]*light.x+m[5]*light.y+m[6]*light.z
    const lz=-m[8]*light.x-m[9]*light.y-m[10]*light.z
    const cx=w*.5+f*lx/lz,cy=h*.5-f*ly/lz
    const sun=f*(weather===1?.061:.036)/Math.max(.1,lz)
    let k=0
    for(let y=0;y<h;y++){
      const q=(h*.5-y)/f
      for(let x=0;x<w;x++,k++){
        if(changed){
          const p=(x-w*.5)/f
          const dx=m[0]*p+m[4]*q-m[8],dy=m[1]*p+m[5]*q-m[9],dz=m[2]*p+m[6]*q-m[10]
          rays[2*k]=.5+Math.atan2(dx,-dz)/6.2831853
          rays[2*k+1]=Math.asin(clamp(dy/Math.sqrt(1+p*p+q*q),-1,1))
        }
        const ang=rays[2*k+1],lon=rays[2*k]+t*.00021
        if(sea&&ang<-.001){
          const d=-ang
          const r=1/(.014+d),v=(r*7.55+phase*.391)|0
          const i=(lon*r*17+phase*.086)|0
          const n=tile[(i&127)+((v&127)<<7)]
          const glint=tile[(((lon*r*27)|0)&127)+((((r*12-phase*.58)|0)&127)<<7)]
          const c=rgba[clamp((sh*(.972-d*.69+.092*(n-.48)))|0,0,sh-1)*sw+(((lon+.009*(n-.4))*sw)&(sw-1))]
          const a=clamp(.54-d*.66+(n-.61)*.38,.06,.8)
          const sp=glint*.34+n*.66>.912?103:0
          const baseG=(weather===4?124:107)+Math.min(81,d*199)
          background[k]=pack(byte(14+((c&255)-14)*a+sp),byte(baseG+(((c>>8)&255)-baseG)*a+sp),byte(185+(((c>>16)&255)-185)*a+sp))
          continue
        }
        let color=rgba[clamp((sh*(.973-ang*.69))|0,0,sh-1)*sw+((lon*sw)&(sw-1))]
        if(lz>0){
          const d=(cx-x)*(cx-x)+(cy-y)*(cy-y)
          if(d<sun*sun)color=weather===1?0xffbaf7ff:0xffedffff
          else if(d<sun*sun*64)color=shade(color,0xffa0eaff,.27/(1+d/(sun*sun*9)))
        }
        background[k]=color
      }
    }
    this.color.set(background)
  }
  transform(obj,buf){
    const {xyz,uv,raw,num}=buf
    const m=this.mv.elements,w=this.w*.5,h=this.h*.5,f=this.f,sprite=obj.isSprite
    const sx=sprite?obj.scale.x:1,sy=sprite?obj.scale.y:1
    for(let i=0;i<num;i++){
      const j=i*3,k=i*5,x=raw[j],y=raw[j+1],z=raw[j+2]
      const d=sprite?-m[14]:-m[2]*x-m[6]*y-m[10]*z-m[14]
      const u=sprite?m[12]+x*sx:m[0]*x+m[4]*y+m[8]*z+m[12]
      const v=sprite?m[13]+y*sy:m[1]*x+m[5]*y+m[9]*z+m[13]
      xyz[k]=u*f+w*d;xyz[k+1]=h*d-v*f;xyz[k+2]=d
      if(uv){xyz[k+3]=uv[2*i];xyz[k+4]=1-uv[2*i+1]}
    }
  }
  clip(xyz,a,b,c,shadeColor){
    const out=this.clips
    let n=0,prev=c
    for(const cur of [a,b,c]){
      const d0=xyz[prev+2],d1=xyz[cur+2]
      if((d0>near)!==(d1>near)){
        const k=(near-d0)/(d1-d0)
        for(let i=0;i<5;i++)out[n++]=xyz[prev+i]+k*(xyz[cur+i]-xyz[prev+i])
      }
      if(d1>near)for(let i=0;i<5;i++)out[n++]=xyz[cur+i]
      prev=cur
    }
    for(let k=10;k<n;k+=5)this.triangle(out,0,k-5,k,shadeColor)
  }
  triangle(v,a,b,c,col){
    const {w,h,color,depth,textureMap:tex,writeDepth,opacity,add}=this
    const ia=1/v[a+2],ib=1/v[b+2],ic=1/v[c+2]
    const ax=v[a]*ia,ay=v[a+1]*ia,bx=v[b]*ib,by=v[b+1]*ib,cx=v[c]*ic,cy=v[c+1]*ic
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5))
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5))
    if(x0>x1||y0>y1)return
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if(Math.abs(det)<.0001)return
    const dx1=(by-cy)/det,dy1=(cx-bx)/det,dx2=(cy-ay)/det,dy2=(ax-cx)/det
    let qa=dx1*(x0+.5-cx)+dy1*(y0+.5-cy),qb=dx2*(x0+.5-cx)+dy2*(y0+.5-cy)
    const u0=ia*v[a+3],u1=ib*v[b+3],u2=ic*v[c+3],v0=ia*v[a+4],v1=ib*v[b+4],v2=ic*v[c+4]
    for(let y=y0;y<=y1;y++,qa+=dy1,qb+=dy2){
      let l=qa,r=qb,p=y*w+x0,inside=false
      for(let x=x0;x<=x1;x++,l+=dx1,r+=dx2,p++){
        const m=1-l-r
        if(l<-.000001||r<-.000001||m<-.000001){if(inside)break;continue}
        inside=true
        const z=ia*l+ib*r+ic*m
        if(z<=depth[p])continue
        let value=col,alpha=opacity
        if(tex){
          const u=clamp((tex.w*(u0*l+u1*r+u2*m)/z)|0,0,tex.w-1)
          const t=clamp((tex.h*(v0*l+v1*r+v2*m)/z)|0,0,tex.h-1)
          const pix=tex.rgba[t*tex.w+u],k=(pix>>>24)/255
          if(k<this.cut||k<.006)continue
          if(this.blend)alpha*=k
          if(!add)value=this.mist>0?shade(pix,this.fog,this.mist):pix
        }
        if(add){
          const old=color[p]
          value=pack(byte((old&255)+alpha*(col&255)),byte(((old>>8)&255)+alpha*((col>>8)&255)),byte(((old>>16)&255)+alpha*((col>>16)&255)))
        }else if(alpha<.999)value=shade(color[p],value,alpha)
        color[p]=value
        if(writeDepth)depth[p]=z
      }
    }
  }
  draw(obj){
    const b=this.prepare(obj),m=obj.material
    this.mv.multiplyMatrices(this.view,obj.matrixWorld)
    this.transform(obj,b)
    const {num,idx,flat,xyz}=b,n=idx?idx.length:num
    this.textureMap=this.texture(m.map)
    this.writeDepth=m.depthWrite
    this.opacity=m.opacity
    this.cut=m.alphaTest
    this.blend=m.transparent
    this.add=m.blending===T.AdditiveBlending
    const col=packed(m.color),fog=m.fog?this.density:0
    const w=this.w,h=this.h
    for(let j=0;j<n;j+=3){
      const a=(idx?idx[j]:j)*5,b=(idx?idx[j+1]:j+1)*5,c=(idx?idx[j+2]:j+2)*5
      const za=xyz[a+2],zb=xyz[b+2],zc=xyz[c+2]
      if(za<=near&&zb<=near&&zc<=near)continue
      if(xyz[a]<0&&xyz[b]<0&&xyz[c]<0||xyz[a]>za*w&&xyz[b]>zb*w&&xyz[c]>zc*w)continue
      if(xyz[a+1]<0&&xyz[b+1]<0&&xyz[c+1]<0||xyz[a+1]>za*h&&xyz[b+1]>zb*h&&xyz[c+1]>zc*h)continue
      const dist=(za+zb+zc)/3
      const base=flat?flat[a/5]:col
      this.mist=fog?1-Math.exp(-fog*dist*dist):0
      const value=this.mist?shade(base,this.fog,this.mist):base
      if(za<near||zb<near||zc<near)this.clip(xyz,a,b,c,value)
      else this.triangle(xyz,a,b,c,value)
    }
  }
  details(obj){
    const m=obj.material,b=this.prepare(obj),ctx=this.ctx
    this.mv.multiplyMatrices(this.view,obj.matrixWorld)
    this.transform(obj,b)
    const {num,xyz}=b
    const end=Math.min(num,obj.geometry.drawRange.count),line=obj.isLineSegments
    ctx.save();ctx.globalAlpha=m.opacity
    ctx.strokeStyle=ctx.fillStyle='#'+m.color.getHexString()
    if(line)ctx.beginPath()
    for(let j=0;j<end;j+=line?2:1){
      const i=j*5,z=xyz[i+2]
      if(z<.36)continue
      const x=xyz[i]/z,y=xyz[i+1]/z
      if(x<0||x>=this.w||y<0||y>=this.h||this.depth[(y|0)*this.w+(x|0)]>1/z)continue
      if(line){
        const d=xyz[i+7]
        if(d<.36)continue
        ctx.moveTo(x,y);ctx.lineTo(xyz[i+5]/d,xyz[i+6]/d)
      }else{
        const size=m.size*this.h*.5/z
        if(m.map)ctx.drawImage(m.map.image,x-size*.5,y-size*.5,size,size)
        else ctx.fillRect(x,y,size,size*.65)
      }
    }
    if(line)ctx.stroke()
    ctx.restore()
  }
  render(scene,camera){
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
    this.view=camera.matrixWorldInverse
    this.f=this.h*.5*camera.projectionMatrix.elements[5]
    this.fog=packed(scene.fog.color);this.density=scene.fog.density**2
    this.depth.fill(0)
    const opaque=[],clear=[],lines=[]
    let dome,sea=null
    scene.traverseVisible(o=>{
      if(!o.material)return
      if(o.material.isShaderMaterial){if(o.renderOrder===-100)dome=o;else sea=o;return}
      if(o.isLineSegments||o.isPoints){lines.push(o);return}
      if(o.material.transparent)clear.push(o)
      else opaque.push(o)
    })
    this.sky(dome,camera,sea)
    if(sea){
      // Camera roll is zero. All pixels in a row hit the sea plane at the
      // same view depth, so hide the submerged hulls and island foundations.
      const m=camera.matrixWorld.elements,height=m[13]-sea.position.y
      if(height>0)for(let y=0;y<this.h;y++){
        const inv=(m[9]-m[5]*(this.h*.5-y-.5)/this.f)/height
        if(inv>0)this.depth.fill(inv,y*this.w,(y+1)*this.w)
      }
    }
    for(const obj of opaque)this.draw(obj)
    for(const obj of clear)this.draw(obj)
    this.ctx.putImageData(this.bitmap,0,0)
    for(const obj of lines)this.details(obj)
  }
}
