import * as T from 'three'
import {Ink,random,clamp,TAU,group,glow,label} from './art.js'
import {Grove,grass,drift} from './garden.js'
import {atmosphere} from './sky.js'

const cream='#efe1ba',stone='#b6b9a2',slate='#546c71',bronze='#ba7c41',gold='#f6c068'
const blue='#258682',dark='#194b50',sun='#fff7bb',cyan='#84fff0'
const floor=(_,z)=>clamp((5-z)/8,0,1)*1.24
const farCorners=(x,z)=>Math.max(0,Math.abs(x)-6.1)+Math.max(0,Math.abs(z+9.5)-4.3)<2.26
function surface(x,z){
  if(z>=5.31)return Math.abs(x)<6.56&&Math.max(0,Math.abs(x)-4.88)+Math.max(0,Math.abs(z-10.5)-3.6)<1.71
  if(z<=-3.31)return Math.abs(x)<8.52&&farCorners(x,z)
  return Math.abs(x)<1.665
}
function ring(a,x,y,z,r,thickness,depth,color,count=48,from=0,to=TAU){
  const p=(q,r,d)=>[x+r*Math.cos(q),y+r*Math.sin(q),z+d]
  for(let j=0;j<count;j++){
    const u=from+j/count*(to-from),v=from+(j+1)/count*(to-from),inner=r-thickness
    a.quad(p(u,r,depth),p(v,r,depth),p(v,inner,depth),p(u,inner,depth),color)
    a.quad(p(u,r,-depth),p(v,r,-depth),p(v,inner,-depth),p(u,inner,-depth),color)
    a.quad(p(u,r,-depth),p(v,r,-depth),p(v,r,depth),p(u,r,depth),bronze)
    a.quad(p(u,inner,-depth),p(v,inner,-depth),p(v,inner,depth),p(u,inner,depth),slate)
  }
}
function island(a,R,g,xc,y,zc,w,d){
  const points=[[-w+1.85,-d],[w-1.85,-d],[w,-d+1.85],[w,d-1.85],[w-1.85,d],[-w+1.85,d],[-w,d-1.85],[-w,-d+1.85]]
  const point=(i,s,dy)=>[xc+points[i%8][0]*s,y+dy,zc+points[i%8][1]*s]
  for(let j=0;j<8;j++){
    a.tri([xc,y,zc],point(j,1,0),point(j+1,1,0),'#8ec054')
    for(const [r1,r2,h1,h2,c] of [[1,1,0,-.35,'#567c45'],[1,.98,-.35,-.85,cream],[.98,.89,-.85,-1.26,slate],[.89,.72,-1.26,-3.39,'#8d866c'],[.72,.36,-3.39,-6.821,'#7d776a']]){
      a.quad(point(j,r1,h1),point(j+1,r1,h1),point(j+1,r2,h2),point(j,r2,h2),c)
    }
    for(let k=0;k<5;k++){
      const a1=point(j,.88,0),b1=point(j+1,.88,0)
      const x=a1[0]+(b1[0]-a1[0])*k/5,z=a1[2]+(b1[2]-a1[2])*k/5
      a.ball(x,y-2.36,z,R(.83,1.63),R(1.51,2.13),R(.66,1.47),'#868673')
      g.leaves('ocean',xc+(x-xc)*1.126,y-.39,zc+(z-zc)*1.126,1.593,R(.78,2.83))
    }
  }
  // Alternating cut stones lining the old road.
  for(let u=-2;u<=2;u++)for(let k=0;k<Math.round(d*2);k++){
    const x=xc+u*.78,z=zc-d+k+.5
    if(Math.abs(u)===2&&R()<.42)continue
    a.box(x,y+.018,z,.762,.063,.976,[cream,'#d3d6b6','#e8d3a7','#e9dbbc'][Math.floor(R(0,4))])
    for(let i=0;i<3;i++)a.disc(x+R(-.31,.31),y+.053,z+R(-.433,.433),R(.02,.081),R(.014,.056),'#cfb896',5)
  }
}
function column(a,x,y,z,h,r){
  a.box(x,y+.172,z,1.51*r,.344,1.51*r,slate)
  a.box(x,y+.356,z,1.387*r,.112,1.387*r,cream)
  a.tube(x,y+h/2,z,.449*r,.544*r,h-.647,stone,10)
  for(let k=0;k<8;k++){
    const q=k*TAU/8
    a.tube(x+.435*r*Math.cos(q),y+h*.5,z+.435*r*Math.sin(q),.054*r,.102*r,h-.984,'#cfc8a8',5)
  }
  for(const dy of [.524,h-.519])a.tube(x,y+dy,z,.597*r,.594*r,.112,bronze,12)
  a.box(x,y+h-.258,z,1.36*r,.36,1.36*r,stone)
  a.box(x,y+h-.056,z,1.47*r,.148,1.47*r,cream)
}
function terrace(a,g,R,low){
  island(a,R,g,0,0,10.5,7,5.5)
  island(a,R,g,0,1.24,-9.5,9,6.5)
  for(const [x,z,h] of [[-4.76,8.7,4.712],[4.76,8.7,2.43],[-3.55,14.8,3.56],[3.55,14.8,3.56],[-5.76,-5.285,3.15],[5.76,-5.285,5],[-7.016,-12.51,4.747],[7.016,-12.51,4.747]]){
    const y=floor(x,z)
    column(a,x,y,z,h,.897)
    g.leaves('ocean',x,y+h,z,1.553,.891)
    g.leaves('ocean',x-.46,y+h-.435,z+.43,.664,1.58)
    a.disc(x+.473,y+.018,z+.22,1.18,.713,'#609148')
  }
  for(let k=0;k<2;k++){
    const y=1.24,x=k===0?-5.98:6.16,z=-9.4
    g.tree(a,'ocean',x,y,z,k?5.916:7.48,k?5.55:7.713,'#514231')
  }
  g.tree(a,'ocean',-5.48,0,12.64,5.444,5.71,'#594334')
  for(let i=0;i<(low?100:190);i++){
    const x=(i%2?1:-1)*R(1.87,5.51),z=R()>.5?R(5.48,15.07):R(-15.23,-3.73)
    const y=floor(x,z)
    grass(a,R,x,y,z,R(.158,.468),R()>.5?'#729e37':'#53924b',4)
    if(i%3!==0){
      const h=R(.33,.672),c=['#ffca3c','#ff984c','#fff9c3','#fafbf9'][i%4]
      a.rod([x,y,z],[x+.048,y+h,z],.013,'#547948',4)
      a.ball(x+.05,y+h,z,.117,.069,.112,c,0,null,true)
      a.ball(x+.05,y+h+.042,z+.028,.052,.041,.046,'#ffa827')
    }
  }
  for(let i=0;i<5;i++){
    const xx=-5.65+i*2.825
    if(i!==0&&i!==4)column(a,xx,1.24,-14.768,5.4,.727)
    if(i<4){
      ring(a,xx+1.412,6.55,-14.766,1.61,.31,.399,'#e6dfb4',15,0,Math.PI)
      a.box(xx+1.412,8.227,-14.76,2.837,.237,.94,cream)
      g.leaves('ocean',xx+.76,8.367,-14.39,1.85,.79)
    }
  }
  // Returning through the vine arch reveals a weather vane instead of a blank edge.
  a.box(0,3.821,14.8,8.64,.388,1.194,stone)
  for(let j=-4;j<=4;j++)g.leaves('ocean',j*.894,4.066,14.83,1.966,R(.84,1.894))
}
function consoleStone(a,scene,x,y,z){
  a.disc(x,y+.054,z,.678,.631,stone,12)
  a.tube(x,y+.204,z,.421,.556,.328,slate,8)
  a.tube(x,y+.701,z,.272,.289,.833,dark,8)
  a.tube(x,y+1.064,z,.48,.285,.244,bronze,12)
  a.tube(x,y+1.205,z,.474,.474,.093,gold,12)
  a.tube(x,y+1.271,z,.37,.38,.072,blue,12)
  a.ball(x,y+1.392,z,.191,.224,.192,cyan,1,null,true)
  for(let j=0;j<4;j++){
    const u=j*TAU/4,dx=Math.cos(u),dz=Math.sin(u)
    a.rod([x+dx*.3,y+1.23,z+dz*.3],[x+dx*.239,y+1.524,z+dz*.239],.039,gold)
  }
  return glow(scene,x,y+1.487,z+.191,'#affff3',1.236,.7)
}
function floatingBridge(scene){
  const tiles=[]
  for(let i=0;i<10;i++){
    const z=4.6-i*.8,y=floor(0,z)
    const node=group(scene,0,y,z)
    const a=new Ink()
    const tilt=[Math.atan(1.24/8),0,0]
    a.box(0,-.166,0,3.758,.369,.774,i%2?cream:'#d7cfac',tilt)
    a.box(0,-.439,0,3.563,.184,.699,slate,tilt)
    for(let s of [-1,1]){
      a.box(s*1.68,.05,0,.261,.093,.762,gold,tilt)
      a.box(s*1.68,.107,0,.142,.032,.688,blue,tilt,true)
      a.box(s*1.089,.039,0,.079,.017,.752,bronze,tilt)
      a.rod([s*.312,.087,.118],[0,.132,-.195],.028,blue)
      if(i%3===0){
        a.tube(s*1.753,.32,0,.091,.132,.641,slate,6)
        a.ball(s*1.753,.696,0,.121,.127,.133,cyan,0,null,true)
      }
    }
    a.build(node)
    tiles.push({node,y})
  }
  return progress=>{
    tiles.forEach(({node,y},i)=>{
      const u=clamp((progress-i*.057)/.487,0,1)
      node.position.y=y-5.8*(1-u)**3
      node.rotation.z=(1-u)**2*(i%2?-.369:.369)
    })
  }
}
function orrery(scene,a){
  const z=-10.968,y=5.65
  for(const sx of [-1,1]){
    a.rod([sx*2.321,1.254,z],[sx*1.98,3.19,z],.302,slate,9,.15)
    a.rod([sx*2.321,1.254,z+.72],[sx*1.98,3.19,z],.103,bronze)
    a.box(sx*2.34,1.646,z,.876,.81,1.623,stone)
    a.box(sx*2.34,2.077,z,.963,.132,1.674,gold)
  }
  const rings=[]
  for(let i=0;i<3;i++){
    const obj=group(scene,0,y,z),b=new Ink()
    const r=3.57-i*.733
    ring(b,0,0,0,r,.171,.099,[bronze,dark,blue][i],56)
    ring(b,0,0,0,r-.034,.026,.111,[sun,gold,cyan][i],56)
    for(let j=0;j<24;j++){
      const u=j*TAU/24,h=j%3?.132:.346
      b.box((r-.13)*Math.cos(u),(r-.13)*Math.sin(u),.106,h,.055,.068,gold,[0,0,u],true)
      if(j%6===0)b.ball(r*Math.cos(u),r*Math.sin(u),0,.193,.206,.191,j%12?gold:cyan,1,null,true)
    }
    b.build(obj);rings.push(obj)
  }
  const crystal=group(scene,0,y,z),c=new Ink()
  for(let j=0;j<8;j++){
    const u=j*TAU/8,v=(j+1)*TAU/8
    const p=[.65*Math.cos(u),0,.65*Math.sin(u)],q=[.65*Math.cos(v),0,.65*Math.sin(v)]
    c.tri(p,q,[0,1.338,0],['#29b5b9',cyan,'#cbfffd','#35edda'][j%4])
    c.tri(p,q,[0,-1.049,0],['#0f788f','#3adbd0','#2f98b1','#128c99'][j%4])
  }
  c.build(crystal)
  const light=glow(scene,0,y,z+.723,'#85fff4',3.8,.668)
  const stars=new Ink()
  for(let i=0;i<33;i++){
    const u=i*TAU/33,r=2.6+Math.cos(i*7)*1.31
    stars.ball(Math.sin(u)*r,Math.cos(u)*r,Math.cos(i*2)*1.541,.066,.132,.062,i%2?cyan:sun,0,null,true)
  }
  const energy=stars.build(scene)
  energy.position.set(0,y,z)
  return (t,charge,calm)=>{
    for(let j=0;j<3;j++){
      rings[j].rotation.z=(calm?0:t)*(.093+j*.017)*(j%2?1:-1)
      rings[j].rotation.y=(.39+.17*j)*Math.sin(j*2.41+.52+(calm?0:t*.184))*(1-charge)
      rings[j].rotation.x=(j-1)*.343*(1-charge)
    }
    crystal.rotation.y=calm?0:t*.49+charge*1.41
    crystal.position.y=calm?y:y+.21*Math.sin(t*1.327)
    energy.visible=charge>.01
    energy.scale.setScalar(.91+charge*.579)
    energy.rotation.z=calm?0:t*.362
    light.scale.setScalar(3.1+charge*5.69)
    light.material.opacity=.49+.428*charge
  }
}
function archipelago(scene,a,g,R,low){
  const wheels=[],falls=[]
  const edge=[[17,-16,3.5,5.3],[-18.7,-17,1.29,6.4],[27,3,4.1,5.8],[-17,7,6.17,3.8],[0,34,6.2,5.3],[-1,-35,7.92,7.41]]
  for(let [k,[x,z,y,r]] of edge.entries()){
    a.tube(x,y-2.186,z,r,r*.33,4.34,'#908574',10)
    a.tube(x,y+.09,z,r*1.02,r*.988,.394,'#89bb57',11)
    for(let j=0;j<6;j++){
      const q=j*TAU/6
      g.leaves('ocean',x+.84*r*Math.sin(q),y+.1,z+.84*r*Math.cos(q),r*.686,r*.449)
      a.ball(x+.52*r*Math.sin(q),y-2.51,z+.52*r*Math.cos(q),r*.332,r*R(.55,1.25),r*.327,'#817b73')
    }
    // Distant gravity-fed channels and a pair of wind-powered observatories.
    const drop=group(scene,x,y,z+r*.93),cascade=new Ink()
    for(let j=0;j<7;j++){
      const xx=(j-3)*.196,h=R(8,15)
      cascade.quad([xx-.11,.12,0],[xx+.11,.12,0],[xx+.041,-h,.8],[xx-.046,-h,.8],['#7ad9d9','#b8f2eb','#e7fff2'][j%3])
    }
    cascade.build(drop,{transparent:true,opacity:.774,depthWrite:false})
    falls.push(drop)
    if(k===0||k===3||k===4){
      a.tube(x,y+2.678,z,1.19,1.871,5.36,cream,12)
      a.tube(x,y+5.908,z,.118,1.698,1.862,'#c9623d',12)
      const bl=new Ink(),rotor=group(scene,x,y+4.349,z+1.828)
      for(let j=0;j<4;j++){
        const q=j*TAU/4
        bl.rod([0,0,0],[3.649*Math.cos(q),3.649*Math.sin(q),0],.073,slate)
        bl.box(2.21*Math.cos(q)-.327*Math.sin(q),2.21*Math.sin(q)+.327*Math.cos(q),-.028,2.828,.603,.067,'#fff5cf',[0,0,q])
        for(const h of [1.04,1.83,2.62,3.414])bl.box(h*Math.cos(q)-.31*Math.sin(q),h*Math.sin(q)+.31*Math.cos(q),.036,.045,.608,.09,bronze,[0,0,q])
      }
      bl.ball(0,0,.187,.365,.364,.225,bronze,1)
      bl.build(rotor);wheels.push(rotor)
    }else{
      for(let j=-1;j<=1;j++){
        const h=j===0?8.665:5.071,xx=x+j*2.31
        a.tube(xx,y+h/2,z,1.136,1.341,h,cream,10)
        a.tube(xx,y+h,z,1.396,1.392,.673,slate,12)
        a.tube(xx,y+h+1.147,z,.076,1.64,2.419,blue,10)
        a.rod([xx,y+h+1.918,z],[xx,y+h+3.58,z],.043,gold)
        for(let i=0;i<6;i++)a.box(xx+(i-2.5)*.332,y+h-1.276,z+1.066,.13,.756,.23,slate)
      }
    }
  }
  for(let j=0;j<(low?76:148);j++){
    const q=j*2.39996,r=R(12,69),h=R(-16,-8)
    a.ball(Math.cos(q)*r,h,Math.sin(q)*r,R(6.4,14.3),R(3.5,6.83),R(6.7,13.7),['#eff9f4','#d8eff7','#fff6e1'][j%3],low?0:1)
  }
  return (t,calm)=>{
    wheels.forEach((w,i)=>w.rotation.z=.127*i+(calm?.448:t*(.284+i*.087)))
    falls.forEach((f,i)=>f.scale.y=calm?1:1+.056*Math.sin(t*1.739+i))
  }
}
const obstacles=[
  [-1.59,-.796,6.196,7.122],[-5.448,-4.021,8.049,9.37],[4.028,5.42,8.04,9.38],
  [-6.014,-4.883,12.01,13.337],[-4.231,-2.861,14.06,15.52],[2.861,4.231,14.06,15.52],
  [-6.416,-5.092,-5.966,-4.573],[5.091,6.466,-5.966,-4.572],[-6.65,-5.392,-9.96,-8.71],[5.64,6.826,-10.08,-8.743],
  [-7.71,-6.37,-13.171,-11.828],[6.37,7.71,-13.171,-11.828],[-.433,.445,-8.75,-7.798],
  [-2.855,-1.911,-11.881,-10.062],[1.911,2.855,-11.881,-10.062],
  ...[-2.825,0,2.825].map(x=>[x-.56,x+.56,-15.32,-14.184])
]
const second={action:'点亮星环',point:[0,3.328,-8.28],pin:'星环底座',focus:[0,5.658,-10.978],reach:3.38,allowed:surface}
export const aerie={
  id:'aerie',name:'云上花园',time:'08:16',stamp:'浮光',pin:'浮桥机关',action:'唤起浮桥',next:second,
  description:'星环转到同一片天空，金色的种子乘风而去。',
  ref:'《天空之城》 · 云中的古代花园',
  start:[.041,13.681,-.028,.128],point:[-1.19,2.165,6.653],reach:3.093,focus:[0,1.073,-2.31],
  bounds:[-8.48,8.48,-15.49,15.49],obstacles,floor,
  allowed:(x,z)=>z>=5.317&&surface(x,z),
  build(scene,low,resume=false){
    const a=new Ink([-.577,.888,.268],'#9fb4cf'),g=new Grove(227),R=random(142)
    scene.fog=new T.FogExp2('#c0eafa',.0182)
    const sky=atmosphere(scene,'garden',low)
    const clouds=archipelago(scene,a,g,R,low)
    terrace(a,g,R,low)
    const control=consoleStone(a,scene,-1.19,0,6.653)
    const heart=consoleStone(a,scene,0,1.24,-8.28)
    const gate=orrery(scene,a)
    const cross=floatingBridge(scene)
    const pollen=drift(scene,R,low?41:108,'#fff4a0',.057,[-6,6,-11,12,.49,6.58])
    a.build(scene);g.build(scene)
    let open=resume,opened=resume?-1000:Infinity,awaken=Infinity,ready=resume
    return {
      get next(){return open?{...second,allowed:(x,z)=>ready?surface(x,z):aerie.allowed(x,z)}:null},
      busy:()=>open&&!ready,
      fire(t,calm){
        if(!open){
          open=true;opened=t;ready=calm
          return {next:'石桥升起了，去对岸点亮星环。'}
        }
        awaken=t
      },
      update(t,calm){
        sky(calm?0:t);clouds(t,calm);pollen(t,calm)
        const progress=open?(ready||calm?1:clamp((t-opened)/1.496,0,1)):0
        if(progress>=1)ready=true
        cross(progress)
        const intensity=t>=awaken?(calm?1:clamp((t-awaken)/1.41,0,1)):0
        gate(t,intensity,calm)
        control.material.opacity=open?.175:.63
        heart.material.opacity=open?.87:.06
      }
    }
  }
}
