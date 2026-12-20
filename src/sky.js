import * as T from 'three'
import {canvas, mesh,random,TAU} from './art.js'

const palettes={
  garden:['#3162b7','#2c91d4','#56c7dd','#9ee8ed','#ffeebf','#92c3dc','#b2d8ee','#edfafc','#fffcef'],
  port:['#465fb3','#408ac8','#64bee3','#ffd9af','#fff1ba','#9facdc','#bfc8e6','#ffe4c9','#fff9db'],
  sea:['#174692','#1a64c7','#258edf','#68cbed','#ffebcf','#759dd4','#9bc8f2','#d1ebfe','#fffdf1'],
  dusk:['#151743','#403a89','#935baf','#fb8e96','#ffd68c','#8f568d','#cd6792','#ffae8e','#ffe79e'],
  rain:['#07112b','#162644','#1e4763','#478391','#9dc2aa','#2c596c','#3d7482','#569596','#96c3b6']
}
function cloud(g,R,X,Y,s,colors){
  const shapes=[]
  for(let i=0;i<13;i++){
    const x=R(-.93,.93)
    shapes.push([x,-(.12+R(.04,.36)*(1-x*x)),R(.16,.48),R(.1,.36)*(1-x*x*.45)])
  }
  shapes.push([-.08,-.53,.32,.39],[.16,-.4,.25,.27],[.08,-.74,.17,.16],[-.14,-.85,.21,.205])
  const puffs=[]
  for(let [x,y,w,h] of shapes){
    puffs.push([x,y,w,h])
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      const r=R(.11,.46)
      puffs.push([x+w*Math.cos(a)*.92,y+h*Math.sin(a)*.91,w*r,h*r])
    }
  }
  g.save();g.translate(X,Y);g.scale(s,s*.92)
  function puff(a,c){
    g.fillStyle=c;g.beginPath();g.ellipse(a[0],a[1],a[2],a[3],0,0,TAU);g.fill()
  }
  puff([0,-.1,1.21,.12],colors[5])
  for(const t of puffs)puff(t,colors[5])
  for(const [x,y,w,h] of puffs){
    puff([x-.025,y-.038,w*.95,h*.94],colors[6])
  }
  for(const [x,y,w,h] of puffs){
    if(y<-.19+.08*x||R()<.12)puff([x-w*.13,y-h*.21,w*.89,h*.72],colors[7])
  }
  for(const [x,y,w,h] of puffs){
    if(y<-.29+.16*x||R()<.062)puff([x-.18*w,y-.38*h,w*.86,h*.613],colors[8])
  }
  // Broad cool shadows break into thin brush strokes at cloud base.
  for(let j=0;j<43;j++){
    const x=R(-.8,.86),y=R(-.21,-.049)
    g.globalAlpha=R(.2,.71)
    puff([x,y,R(.041,.29),R(.007,.037)],colors[j%3?6:5])
  }
  // Shaded ledges and wisps growing out of the tower.
  for(let i=0;i<20;i++){
    const x=R(-1.48,1.44),y=R(-.2,.04)
    g.globalAlpha=R(.45,.96)
    puff([x,y,R(.03,.48),R(.004,.024)],colors[Math.floor(R(6,9))])
  }
  g.restore()
}
function skyArt(type,low){
  const R=random(type==='sea'?24:58),C=palettes[type],w=low?2048:4096,h=w/4
  const {c,g}=canvas(w,h)
  const bg=g.createLinearGradient(0,0,0,h)
  ;[0,.31,.63,.86,1].forEach((a,i)=>bg.addColorStop(a,C[i]))
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  if(type==='rain'||type==='dusk'){
    for(let i=0;i<820;i++){
      g.globalAlpha=R(.16,.94)
      g.beginPath();g.arc(R(0,w),R(0,h*.69),R(.2,1.35),0,TAU)
      g.fillStyle='#fff8df';g.fill()
    }
  }
  for(let i=0;i<140;i++){
    g.globalAlpha=R(.04,.33)
    g.save();g.translate(R(0,w),R(h*.37,h*.95));g.rotate(R(-.055,.055))
    g.beginPath();g.ellipse(0,0,R(.008,.09)*w,R(.0006,.005)*h,0,0,TAU)
    g.fillStyle=C[8];g.fill();g.restore()
  }
  for(let i=0;i<23;i++){
    g.globalAlpha=R(.48,.9)
    cloud(g,R,i*w/22,h*R(.90,1),h*R(.045,.12),C)
  }
  if(['sea','garden','port'].includes(type)){
    for(const [x,y,s] of [[.067,.958,.26],[.154,.901,.18],[.24,.972,.33],[.324,.962,.17],[.40,.95,.215],[.456,.952,.257],[.549,.936,.145],[.618,.967,.339],[.754,.946,.165],[.852,.96,.39],[.93,.91,.175]]){
      g.globalAlpha=.951;cloud(g,R,w*x,h*y,h*s,C)
    }
  }else{
    for(let i=0;i<18;i++){
      g.globalAlpha=type==='dusk'?R(.36,.76):R(.19,.45)
      g.save();g.scale(1,.43)
      cloud(g,R,i*w/17,h*R(.82,1)/.43,h*R(.14,.31),C)
      g.restore()
    }
  }
  g.globalAlpha=1
  if(type==='sea'){
    g.save();g.translate(w*.5,h*.696);g.rotate(.33)
    const mist=g.createLinearGradient(-.42*h,0,.6*h,0)
    mist.addColorStop(0,'#ffffff07');mist.addColorStop(.65,'#fffdecbe');mist.addColorStop(1,'#fffcf7')
    g.fillStyle=mist;g.beginPath();g.moveTo(-h*.42,-4);g.lineTo(h*.61,0);g.lineTo(-h*.42,5);g.fill()
    g.restore()
  }
  const texture=new T.CanvasTexture(c)
  texture.wrapS=T.RepeatWrapping
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.anisotropy=2
  return texture
}
const glsl=`
  varying vec3 v;
  uniform sampler2D artwork;
  uniform vec3 lightDir;
  uniform float t;
  const float PI=3.14159265;
  vec3 sky(vec3 dir){
    float x=0.5+atan(dir.x,-dir.z)/(2.*PI)+t*.00021;
    float y=clamp(.027+asin(clamp(dir.y,-1.,1.))*.69,0.,1.);
    vec3 col=texture2D(artwork,vec2(x,y)).rgb;
    float d=length(dir-lightDir);
    #if WEATHER == 1
      col+=vec3(.21,.122,.062)*exp(-d*4.);
      col=mix(col,vec3(1.,.97,.73),1.-smoothstep(.058,.061,d));
    #else
      col+=max(vec3(0.),1.-col)*vec3(.88,.686,.37)*exp(-d*4.5);
      col=mix(col,vec3(1.,1.,.94),1.-smoothstep(.034,.037,d));
    #endif
    return col;
  }
  float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`
export function atmosphere(scene,type,low){
  const uniforms={
    artwork:{value:skyArt(type,low)},t:{value:0},
    lightDir:{value:new T.Vector3(...(type==='dusk'?[-.117,.176,-1]:type==='sea'?[-.419,.465,-1]:type==='port'?[-.33,.275,-1]:[.5,.55,-1])).normalize()}
  }
  const defines={WEATHER:['sea','dusk','rain','garden','port'].indexOf(type)}
  const dome=mesh(scene,new T.BoxGeometry(600,600,600),new T.ShaderMaterial({
    uniforms,defines,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
    fragmentShader:glsl+`void main(){vec3 col=sky(normalize(v));gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.009,1.);}`
  }))
  dome.frustumCulled=false;dome.renderOrder=-100
  if(type==='sea'||type==='port'){
    const water=mesh(scene,new T.PlaneGeometry(660,660),new T.ShaderMaterial({
      uniforms,defines,
      vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader:glsl+`
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      void main(){
        vec3 dir=normalize(v-cameraPosition);
        float z=-dir.y;
        vec2 uv=v.xz*vec2(.446,2.812);
        float n=noise(uv+vec2(t*.43,t*.64))*.57+noise(uv*1.7-t*.57)*.43;
        float glint=noise(uv*vec2(2.,2.)+vec2(t*.7,-t*1.9));
        vec3 refl=reflect(dir,vec3(0,1,0));
        vec3 skyColor=sky(normalize(refl+vec3(.07,.18,0.)*(n-.5)));
        vec3 deep=mix(vec3(.05,.42,.72),vec3(.07,.78,.8),smoothstep(.02,.48,z));
        vec3 col=mix(deep,skyColor,clamp(.51-z*.87+(n-.55)*.614,.042,.769));
        col+=vec3(.072,.151,.156)*smoothstep(.62,.7,n);
        col+=vec3(.78,.81,.76)*smoothstep(.736,.82,n*.65+glint*.35)*smoothstep(.003,.04,z);
        #if WEATHER == 4
        col=mix(col,vec3(.04,.62,.68),.23);
        col+=vec3(.63,.39,.05)*exp(-17.*abs(dir.x+.33))*smoothstep(.3,.72,n);
        #else
        float nearRail=1.-smoothstep(1.1,1.88+1.3*n,abs(v.x-4.9));
        float nearPier=(1.-smoothstep(3.,4.5+n,abs(v.x+.55)))*(1.-smoothstep(17.,18.5,abs(v.z)));
        col*=1.-.37*max(nearPier,nearRail);
        #endif
        col=mix(col,vec3(.75,.91,.95),1.-smoothstep(.002,.032,z));
        gl_FragColor=vec4(col,1.);
      }`
    }),0,-.84,0)
    water.rotation.x=-Math.PI/2
  }
  return t=>{uniforms.t.value=t}
}
