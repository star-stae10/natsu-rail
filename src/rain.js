import * as T from 'three'
import {Ink,group,random,TAU,clamp,label,glow,vec,mesh,mat,picture,canvas,tex} from './art.js'
import {atmosphere} from './sky.js'
import {Grove,grass} from './garden.js'

const bark='#1e3032',roof='#112737',timber='#6d4331',ochre='#eba64d',lamp='#fff0a6'
function giantTree(a,g,R){
  const x=4.76,z=-3.2
  const c='#293737',warm='#503e32'
  a.rod([x+.05,-.31,z],[x-.61,4,z+.3],1.83,c,14,1.08)
  a.rod([x-.61,3.9,z+.3],[x+.2,8.1,z-.61],1.18,c,11,.85)
  for(let j=0;j<14;j++){
    const q=j*TAU/14,X=Math.cos(q),Z=Math.sin(q)
    a.rod([x+1.21*X,.91,z+1.21*Z],[x+X*R(2.15,3.88),-.105,z+Z*R(2.29,3.68)],.524,c,7,.13)
    a.rod([x+1.68*X,-.218,z+1.68*Z],[x-.575+1.04*X,4.01,z+.3+1.04*Z],R(.088,.211),j%3?bark:warm,6,.112)
  }
  for(let j=0;j<11;j++){
    const q=j*TAU/11,X=Math.cos(q),Z=Math.sin(q),h=R(6,9.79)
    const m=[x+3.1*X,h,z+3*Z],v=[x+7.2*X,h+R(1.1,2.4),z+7.2*Z]
    a.rod([x-.43,4.813,z],m,.753,c,8,.45)
    a.rod(m,v,.49,bark,8,.13)
    g.leaves('night',v[0],v[1],v[2],7.24,4.36)
    for(let i=0;i<5;i++)g.leaves('night',v[0]+R(-2.4,2.4),v[1]+R(-.79,1.912),v[2]+R(-1.64,1.64),3.95,2.98)
  }
  // Straw cord with folded slips of paper wrapped around the old tree.
  const part=u=>[x-.329+1.756*Math.cos(u),2.61+.15*Math.sin(u*5),z+.19+1.756*Math.sin(u)]
  for(let i=0;i<48;i++){
    const u=i*TAU/48,p=part(u),b=part(u+TAU/48)
    a.rod(p,b,.075,i%2?'#956e41':'#ba975c',6)
    if(i%4===0){
      for(let j=0;j<3;j++)a.box(p[0]+.05*(j%2),p[1]-.157-j*.15,p[2],.132,.16,.02,'#ffe7ae',[0,Math.PI/2-u,j%2?-.39:.25],true)
    }
  }
}
function waitingRoom(a,scene){
  const x=-3.4,z=-1.65
  a.box(x,.127,z,5.22,.239,2.68,'#68746a')
  a.box(x,.302,z,5.07,.103,2.58,'#925835')
  for(let j=0;j<13;j++)a.box(x,.371,z-1.212+j*.196,4.965,.074,.175,'#ad7245')
  for(let sx of [-2.38,2.38])for(let sz of [-1.186,1.186]){
    a.box(x+sx,1.776,z+sz,.156,3.16,.169,timber)
    a.box(x+sx,.477,z+sz,.243,.41,.241,roof)
    a.rod([x+sx,2.321,z+sz],[x+sx*.747,3.196,z+sz],.064,timber)
  }
  a.box(x,1.816,z-1.198,4.7,2.885,.145,'#8e5938')
  for(let j=0;j<14;j++)a.box(x-2.241+j*.344,1.71,z-1.104,.316,2.66,.058,j%2?'#c17e49':'#bf743e')
  for(let k=-1;k<=1;k++){
    const xx=x+k*1.513
    a.box(xx,2.115,z-1.04,1.405,1.83,.113,timber)
    a.box(xx,2.15,z-.963,1.253,1.64,.064,'#ffcb76',null,true)
    for(let j=0;j<3;j++)a.box(xx-.349+.349*j,2.155,z-.91,.023,1.652,.031,'#985d36')
    a.box(xx,2.378,z-.89,1.244,.038,.03,'#985d36')
  }
  for(let side of [-1,1]){
    const r=[side*.32,0,0],zz=z+side*.93
    a.box(x,3.586,zz,5.86,.23,2.085,roof,r)
    for(let j=0;j<29;j++)a.box(x-2.866+j*.204,3.747,zz,.134,.138,2.066,'#214457',r)
    a.box(x,3.278,z+side*1.897,5.966,.191,.139,'#132b38')
    a.box(x,3.127,z+side*1.367,5.792,.154,.16,timber)
    a.box(x+side*2.43,1.207,z,.081,.099,2.416,timber)
    a.box(x+side*2.43,.81,z,.055,.086,2.416,timber)
  }
  a.box(x,4,z,5.97,.214,.271,roof)
  for(let i=0;i<4;i++)a.box(x-.23,.85,z-.631+i*.137,3.827,.102,.124,'#683929')
  for(let xx of [x-1.893,x+1.423])a.box(xx,.63,z-.433,.156,.498,.44,timber)
  for(let j=0;j<3;j++)a.box(x-.23,1+j*.175,z-.699,3.832,.158,.089,timber)
  for(let xx of [x-1.62,x+1.62]){
    a.rod([xx,3.14,z+.976],[xx,2.84,z+.976],.027,roof)
    a.tube(xx,2.623,z+.976,.208,.207,.439,lamp,12,null,true)
    for(let h of [2.397,2.816])a.tube(xx,h,z+.976,.229,.215,.069,timber,12)
    glow(scene,xx,2.583,z+1.19,'#ff9c33',2.6,.81)
  }
  a.box(x,2.976,z+1.57,1.992,.551,.144,timber)
  label(scene,'雨 森 待 合 所',x,2.977,z+1.661,1.796,.429,'#ffe29e','#553c2e')
  // Rolled-up parasol, handle and wet umbrella tips
  a.tube(x+1.63,.992,z+.35,.209,.034,1.19,'#ab3a32',10,[0,0,-.16])
  a.rod([x+1.721,1.492,z+.35],[x+1.791,1.925,z+.35],.023,'#ffe3a7')
  a.rod([x+1.791,1.925,z+.35],[x+1.638,1.92,z+.35],.029,'#ffe3a7')
}
function busStop(a,scene){
  const x=.925,z=1.349
  a.tube(x,.117,z,.278,.389,.23,'#6b7d73')
  a.tube(x,1.238,z,.045,.065,2.366,'#be4834')
  a.tube(x,2.327,z,.486,.486,.128,'#ac4a2c',32,[Math.PI/2,0,0])
  a.tube(x,2.327,z+.076,.427,.427,.042,'#ffedb3',32,[Math.PI/2,0,0],true)
  const {c,g}=canvas(384,384)
  g.fillStyle='#a64026';g.fillRect(0,0,384,129)
  g.textBaseline='middle';g.textAlign='center'
  g.font='bold 70px serif';g.fillStyle='#fff3cb';g.fillText('バス',192,86)
  g.font='bold 88px serif';g.fillStyle='#193e41';g.fillText('雨 森',192,206)
  g.font='bold 36px sans-serif';g.fillText('AMEMORI',192,290)
  g.globalCompositeOperation='destination-in'
  g.beginPath();g.arc(192,192,191,0,TAU);g.fill()
  picture(scene,c,x,2.327,z+.101,.848,.848)
  a.box(x,1.321,z,.521,.81,.115,'#235453')
  a.box(x,1.319,z+.068,.443,.706,.051,'#efd792',null,true)
  for(let j=0;j<7;j++)for(let k=0;k<3;k++){
    a.box(x-.14+k*.135,1.528-j*.078,z+.101,.087,.017,.01,'#846035')
  }
  label(scene,'末 班',x,1.605,z+.104,.412,.13,'#ffe9ac','#8f3d2b')
  a.rod([x,1.852,z],[x+.623,1.852,z],.038,timber)
  a.rod([x+.574,1.849,z],[x+.574,1.683,z],.024,timber)
  a.tube(x+.576,1.459,z,.136,.166,.447,lamp,8,null,true)
  for(let h of [1.207,1.699])a.tube(x+.576,h,z,.191,.191,.064,timber)
  return glow(scene,x+.576,1.459,z+.174,'#ffd562',1.8,.42)
}
function lantern(a,scene,x,z){
  a.box(x,.099,z,.66,.188,.63,'#345055')
  a.tube(x,.484,z,.191,.247,.741,'#435a58',6)
  a.box(x,.851,z,.657,.116,.657,'#58635e')
  a.box(x,1.076,z,.426,.375,.43,lamp,null,true)
  for(let dx of [-.22,.22])for(let dz of [-.22,.22])a.box(x+dx,1.076,z+dz,.056,.418,.056,'#344948')
  a.tube(x,1.396,z,.239,.631,.256,'#476352',4,[0,Math.PI/4,0])
  a.ball(x,1.636,z,.126,.17,.126,'#526d5a',1)
  glow(scene,x,1.077,z+.169,'#ffc154',2.72,.49)
  a.disc(x,.006,z,.843,.752,'#505845')
}
const lamps=[[-2.29,-6.92],[2.05,-10.66],[2.44,5.13],[-2.645,8.66],[-7.1,1.66],[8.651,2.18]]
const trunks=[[-7.38,6.59],[-5.22,-8.275],[7.13,9.19],[6.329,-9.376],[-8.742,-4.96]]
function land(a,g,R,low,scene){
  a.box(0,-.134,0,84,.242,84,'#173837')
  a.box(0,-.066,0,4.899,.135,51,'#27454b')
  for(let z=-20;z<=20;z++){
    for(let j=0;j<5;j++){
      const x=-2+j
      a.box(x,.004,z,.977,.014,.976,['#2a4650','#2b4b52','#2c4752','#2f5157'][Math.floor(R(0,4))])
    }
  }
  for(let i=0;i<(low?100:220);i++){
    const x=R(-2.215,2.221),z=R(-13.4,13.41)
    const c=R()>.5?'#527177':'#3d5f67'
    a.disc(x,.014,z,R(.12,.46),R(.023,.137),c,7)
  }
  for(let i=0;i<159;i++){
    const k=R(-1,1),x=-1.626+1.5*k,z=R(.13,5.44)
    const c=Math.abs(k)<.43?'#f3b468':'#966546'
    a.disc(x,.019,z,R(.07,.337),R(.014,.057),c,6)
  }
  for(const x of [-2.6,2.6])for(let j=-17;j<17;j++)a.box(x,.018,j,.203,.071,.986,'#52655a')
  for(let i=0;i<(low?46:71);i++){
    const q=TAU*i/(low?46:71),r=R(13,29)
    const x=Math.sin(q)*r,z=Math.cos(q)*r
    a.ball(x*1.51,-.669,z*1.51,R(4,9),R(1.4,5.8),R(4,6),'#173b36',0)
    a.tube(x,5.73,z,.26,.697,13.96,bark,7)
    g.leaves('night',x,R(4,7),z,R(4,8),R(5,9))
    g.leaves('moss',x,2.22,z,R(3,7),4.5)
  }
  for(let i=0;i<49;i++){
    const q=i/49*TAU
    g.leaves('night',Math.sin(q)*16,9.45,Math.cos(q)*16,10,12)
  }
  for(let [x,z] of trunks)g.tree(a,'night',x,0,z,R(8,13),R(5,8),bark)
  for(let i=0;i<160;i++){
    const sign=i%2?1:-1
    const x=sign*R(3.2,12.936),z=R(-15.8,15.8)
    if(x<0&&z>-4.1&&z<1.03)continue
    if(Math.abs(z-2.15)<1.46)continue
    if(Math.abs(x)<9.24){
      grass(a,R,x,.003,z,R(.093,.41),'#41835a',5)
      continue
    }
    g.leaves(i%3?'moss':'moon',x,.613,z,R(1.94,3.48),R(1.49,2.37))
  }
  for(let i=0;i<76;i++){
    const sign=i%2?1:-1,z=R(-13,13),x=sign*R(2.96,3.564)
    if(sign<0&&z>-3.7&&z<1.1||Math.abs(z-2.03)<1.14)continue
    grass(a,R,x,.019,z,R(.163,.42),'#518661')
    if(i%3===0){
      g.leaves('moon',x,.351,z,1.31,1.064)
      for(let k=0;k<8;k++){
        const xx=x+R(-.39,.39),zz=z+R(-.37,.37),yy=R(.61,.89)
        a.ball(xx,yy,zz,.154,.146,.146,R()>.48?'#7396c7':'#7775bd')
        a.ball(xx-.041,yy+.062,zz+.046,.1,.099,.103,R()>.5?'#abceeb':'#a7a4e5')
      }
    }
  }
  for(let k=0;k<36;k++){
    const u=TAU*k/36
    g.leaves(k%3?'night':'moss',Math.cos(u)*11.18,1.06,Math.sin(u)*14.82,3.71,3.166)
  }
  for(let [x,z] of lamps)lantern(a,scene,x,z)
}
function showers(scene,R,low){
  const drops=low?490:1190,geometry=new T.BufferGeometry()
  const origins=[]
  for(let i=0;i<drops;i++){
    const x=R(-10,10),y=R(.2,11.3),z=R(-12,12)
    if(x<-.7&&x>-6.41&&z>-3.7&&z<.4)continue
    origins.push([x,y,z])
  }
  const arr=new T.BufferAttribute(new Float32Array(origins.length*6),3)
  geometry.setAttribute('position',arr)
  const lines=new T.LineSegments(geometry,new T.LineBasicMaterial({color:'#bbf0ff',transparent:true,opacity:.25,depthWrite:false}))
  lines.frustumCulled=false;scene.add(lines)
  const geom=new T.BufferGeometry(),ripples=low?15:39,segments=11
  const data=new T.BufferAttribute(new Float32Array(ripples*segments*6),3)
  const seeds=Array.from({length:ripples},()=>[R(-2.42,2.42),R(-10.9,11.9)])
  geom.setAttribute('position',data)
  const rings=new T.LineSegments(geom,new T.LineBasicMaterial({color:'#b2e0dc',transparent:true,opacity:.41,depthWrite:false}))
  rings.frustumCulled=false;scene.add(rings)
  return (t,calm)=>{
    rings.visible=lines.visible=!calm
    if(calm)return
    for(let [i,[x,y,z]] of origins.entries()){
      const h=11.4-(11.4-y+t*(5.4+i%5*.477))%11.4
      arr.setXYZ(i*2,x+h*.074,h,z)
      arr.setXYZ(i*2+1,x+h*.074-.027,h-.32,z)
    }
    arr.needsUpdate=true
    for(let j=0;j<ripples;j++){
      const [x,z]=seeds[j],r=(t*.87+j*.271)%1*.261
      for(let k=0;k<segments;k++){
        const q=k/segments*TAU,p=q+TAU/segments,idx=(j*segments+k)*2
        data.setXYZ(idx,x+Math.cos(q)*r,.027,z+Math.sin(q)*r)
        data.setXYZ(idx+1,x+Math.cos(p)*r,.027,z+Math.sin(p)*r)
      }
    }
    data.needsUpdate=true
  }
}
function fireflies(scene,R,low){
  const n=low?47:93
  const {c,g}=canvas(64,64)
  const gradient=g.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#fffce7')
  gradient.addColorStop(.13,'#fffec9')
  gradient.addColorStop(.24,'#e8ff69ac')
  gradient.addColorStop(.58,'#adff561e')
  gradient.addColorStop(1,'#deff6f00')
  g.fillStyle=gradient;g.fillRect(0,0,64,64)
  const seeds=Array.from({length:n},()=>[R(-5.42,6.29),R(.77,5.97),R(-6.1,6.1),R(.31,1.53)])
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3)
  geo.setAttribute('position',pos)
  const mat=new T.PointsMaterial({map:tex(c),size:.483,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const dots=new T.Points(geo,mat)
  dots.frustumCulled=false;scene.add(dots)
  return (t,dt,calm)=>{
    const light=calm?Number(dt>=0):clamp(Math.min(dt,16-dt)*.64,0,1)
    geo.setDrawRange(0,Math.ceil(8+(n-8)*light))
    const u=calm?0:t
    for(let [i,[x,y,z,s]] of seeds.entries()){
      const q=u*.486*s+i*.94
      pos.setXYZ(i,x+Math.sin(q)*.971,y*(i<8?1:.19+light*.81)+Math.cos(q*.84)*.578,z+Math.sin(q*.68)*.687)
    }
    pos.needsUpdate=true
    mat.size=.276+.259*light
    return light
  }
}
export const rain={
  focus:[.3,2.07,-1.82],id:'rain',name:'雨森小径',time:'20:17',action:'点亮候车灯',stamp:'萤火',pin:'萤火灯',
  description:'长明灯照见林间的小径，成群的萤火虫从雨里浮起来。',
  ref:'《龙猫》 · 林间雨夜候车',
  start:[-.192,9.86,.016,.069],
  bounds:[-9.29,9.29,-12.48,12.26],
  obstacles:[[3,6.48,-5.03,-1.31],[-5.97,-.851,-3.09,-2.51],[-5.91,-5.64,-2.79,-.39],[-1.14,-.889,-2.79,-.39],[-5.6,-1.51,-2.57,-1.739],[-1.948,-1.548,-1.623,-1.009],[.644,1.21,1.074,1.67],...lamps.map(([x,z])=>[x-.34,x+.34,z-.34,z+.34]),...trunks.map(([x,z])=>[x-.58,x+.58,z-.58,z+.58])],
  floor(x,z){return x<-1&&x>-5.85&&z<-.39&&z>-2.876?clamp((-.39-z)*1.68,0,.401):0},
  point:[1.504,2.889,1.349],reach:3.21,
  build(scene,low){
    scene.fog=new T.FogExp2('#306078',.0593)
    const sky=atmosphere(scene,'rain',low)
    const a=new Ink([-.53,.91,.43],'#567896'),R=random(697),g=new Grove(31)
    land(a,g,R,low,scene);giantTree(a,g,R);waitingRoom(a,scene)
    const light=busStop(a,scene)
    a.build(scene);g.build(scene)
    const rain=showers(scene,R,low),flies=fireflies(scene,R,low)
    const ambient=new T.Color("#54998b")
    let start=Infinity
    return {fire(t){start=t},update(t,calm){
      sky(calm?0:t)
      rain(t,calm)
      const amount=flies(t,t-start,calm)
      light.material.opacity=.32+.41*amount
      light.scale.setScalar(1.07+amount*1.31)
      scene.fog.color.set('#306078').lerp(ambient,amount*.55)
    }}
  }
}
