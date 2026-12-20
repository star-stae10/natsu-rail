import * as T from 'three'
import {Ink,group,TAU,clamp,random,glow} from './art.js'
import {atmosphere} from './sky.js'
import {drift} from './garden.js'

const ink='#162138',night='#182c4f',panel='#273e61',wood='#82454b',amber='#d58a53'
const velvet='#992444',silk='#dd4755',wine='#581b3b',gilt='#e6aa52',ivory='#ffedba',lamp='#fff4b1'
const jet='#101727',lacquer='#26324e',azure='#60dded',pink='#ffacbf'
const deck=.48,keysZ=-4.414
const floor=(_,z)=>deck*clamp(1-z/1.6,0,1)
const brush=()=>new Ink([.45,.89,.31],'#937591')
const blocks=[
  [-1.53,-.771,5.231,5.969],[-1.478,1.478,-7.674,-4.319],[-.634,.634,-3.97,-3.386],
  ...[-1,1].flatMap(s=>Array.from({length:6},(_,i)=>[s*4.995-2.779,s*4.995+2.779,1.996+1.526*i,2.91+1.526*i]))
]
const encore={action:'奏响月光曲',pin:'三角钢琴',point:[0,2.39,keysZ],focus:[0,3.824,-8.953],reach:2.86,allowed:(x,z)=>!(Math.abs(x)>5.968&&z<.931&&z>-1.67)}
function circle(a,x,y,z,r,d,c,n=44){
  for(let i=0;i<n;i++){
    const p=(k,h)=>[x+Math.cos(k*TAU/n)*h,y+Math.sin(k*TAU/n)*h,z]
    a.quad(p(i,r),p(i+1,r),p(i+1,r-d),p(i,r-d),c)
  }
}
function hall(a,R,low){
  a.box(0,-.183,7.81,20,.365,15.64,wood)
  a.box(0,deck-.448,-6.23,20,.885,12.45,amber)
  const p=(x,z,y)=>[x,floor(x,z)+y,z]
  const rug=(x,b,f,k,y,c)=>a.quad(p(x,f,y),p(b,f,y),p(b,k,y),p(x,k,y),c)
  rug(-10,10,0,1.6,0,wood)
  for(let j=0;j<33;j++){
    const z=-12.44+j*.375
    rug(-10,10,z,z+.366,.005,['#bc7051','#bc6849','#c4784e','#cf8252'][j%4])
  }
  for(const [l,h] of [[0,1.6],[1.6,15.56]]){
    rug(-2.11,2.11,l,h,.01,wine)
    rug(-1.872,1.872,l,h,.014,'#af3244')
    for(let s of [-1,1])for(let x of [1.91,2.049])rug(x*s-.018,x*s+.018,l,h,.023,gilt)
  }
  for(let i=0;i<11;i++){
    const z=1.96+1.233*i
    for(let s of [-1,1])a.box(s*1.662,.026,z,.146,.009,.146,gilt,[0,.785,0])
  }
  a.disc(0,deck+.018,-6.08,4.21,3.836,'#864543',60)
  a.disc(0,deck+.023,-6.08,4.037,3.706,gilt,60)
  a.disc(0,deck+.025,-6.08,3.982,3.651,'#c87550',60)
  a.box(0,7.114,-12.41,20.72,15.42,.35,night)
  a.box(0,7.114,15.261,20.72,15.42,.35,night)
  a.box(0,14.323,1.52,21,.28,28.1,ink)
  for(let s of [-1,1]){
    const x=s*9.815
    a.box(x,7.02,1.42,.379,14.3,27.69,night)
    for(let h of [1.216,4.881,5.287,9.731,13.719])a.box(x-s*.293,h,1.42,.43,.106,27.644,gilt)
    a.box(x-s*.878,5.073,2.911,1.836,.467,23.28,wood)
    a.box(x-s*1.75,5.944,2.911,.146,1.54,23.28,panel)
    for(const y of [5.314,6.446,6.732])a.box(x-s*1.75,y,2.911,.215,.112,23.32,gilt)
    for(let k=0;k<7;k++){
      const z=-10.21+k*3.887
      a.tube(x-s*.5,6.987,z,.285,.314,13.97,panel,8)
      for(const y of [1.1,4.795,9.61,13.751])a.tube(x-s*.502,y,z,.363,.369,.223,amber,8)
      a.box(x-s*.56,3.34,z+1.62,.315,1.41,.419,lamp,null,true)
      for(let y of [2.586,4.064])a.box(x-s*.57,y,z+1.62,.464,.116,.574,gilt)
      for(let j=0;j<5;j++)a.box(x-s*1.748,5.946,z+.68*j,.238,1.158,.071,amber)
      a.rod([x-s*.476,9.664,z],[s*6.436,14.018,z],.18,amber,6)
      a.box(0,14.086,z,13.11,.21,.295,wood)
    }
    for(let j=0;j<6;j++)for(let n=0;n<6;n++){
      const u=s*(2.727+n*.918),z=2.491+j*1.526
      a.box(u,.351,z,.736,.723,.503,ink)
      a.box(u,.567,z-.142,.786,.214,.618,silk)
      a.box(u,.898,z+.223,.806,.843,.199,wine,[-.114,0,0])
      a.box(u,.969,z+.323,.741,.677,.151,velvet,[-.114,0,0])
      a.box(u,1.336,z+.35,.734,.069,.218,amber)
      if(!low)a.box(u,.895,z+.416,.132,.067,.022,gilt)
      a.box(u+s*.446,.748,z,.112,.139,.843,amber)
    }
    for(let j=0;j<6;j++)a.box(s*2.319,.332,2.482+j*1.526,.193,.108,.438,lamp,null,true)
    for(let k=0;k<9;k++){
      const u=s*(4.33+.526*k),h=4.143+2.34*Math.abs(Math.sin(k*.593))
      a.tube(u,deck+h*.5,-11.59,.218,.218,h,gilt,9)
      a.tube(u,deck+h-.626,-11.59,.23,.23,.34,ink,9)
      a.tube(u,deck+h,-11.59,.264,.264,.158,ivory,9)
    }
    a.box(1.236*s,2.1,14.991,2.359,4.194,.327,wood)
    a.box(1.236*s,2.724,14.793,1.574,1.916,.101,'#e5a557')
    a.box(.347*s,1.438,14.762,.091,.555,.127,gilt)
    a.box(5.21*s,4.819,14.94,.342,9.621,.592,gilt)
  }
  for(let k=0;k<22;k++)a.box(R(-8.8,8.8),13.848,R(-11.3,14.3),.125,.08,.12,ivory,null,true)
}
function foyer(a,scene){
  // Two jewel-coloured fanlights face the aisle behind the starting camera.
  for(const s of [-1,1]){
    const x=s*1.236,y=2.715
    for(const sign of [-1,1]){
      a.box(x+sign*.827,y,14.684,.102,2.122,.075,gilt)
      a.box(x,y+sign*1.014,14.684,1.742,.099,.077,gilt)
      a.box(x+sign*.654,.944,14.743,.042,.984,.072,amber)
      a.box(x,.944+sign*.467,14.743,1.31,.044,.073,amber)
    }
    a.box(x,y,14.711,1.551,1.919,.031,night)
    const point=(i,r,z)=>[x+Math.cos(i*TAU/16)*r,y+Math.sin(i*TAU/16)*r*1.234,z]
    const hues=['#25749d','#4d61a3','#8260ab','#d16f91','#f2a080','#c25c81','#4f5492','#2494aa']
    for(let j=0;j<16;j++){
      const u=point(j,.732,14.664),v=point(j+1,.732,14.664)
      a.tri(u,v,point(j+.5,.331,14.637),hues[j%8])
      a.tri(u,point(j-.5,.336,14.644),point(j+.5,.336,14.644),j%2?'#50c9c4':'#f5c878')
      a.rod(u,v,.019,gilt,5)
      a.ball(...point(j+.5,.592,14.608),.029,.039,.026,ivory,0,null,true)
    }
    circle(a,x,y,14.576,.362,.027,ivory,32)
    for(const d of [-1,1])a.tri([x,y+.311,14.57],[x,y-.317,14.57],[x+d*.239,y,14.57],d===1?azure:ivory)
    glow(scene,x,y,14.521,'#ffbb85',2.345,.406)
    a.ball(x,.948,14.693,.142,.142,.062,gilt,1)
    for(const u of [2.534,4.91,7.441]){
      a.box(s*u,2.434,14.719,.165,4.841,.225,amber)
      a.ball(s*u,2.81,14.485,.218,.535,.192,lamp,1,null,true)
      glow(scene,s*u,2.81,14.164,'#ff9d4e',1.991,.57)
    }
  }
}
function curtains(scene){
  const wings=[]
  for(const s of [-1,1]){
    const node=group(scene,s*9.46,0,-.715),a=brush()
    for(let j=0;j<28;j++){
      const x=-s*(j+.5)*.335,z=.154*Math.cos(j*Math.PI*.691)
      a.box(x,5.985,z,.374,10.89,.328,[wine,velvet,'#b6324b',silk,'#bd304b',velvet][j%6])
      for(const h of [.812,1.037])a.box(x,h,z+.176,.378,.064,.043,gilt)
    }
    a.box(-s*9.311,5.98,.276,.119,10.91,.129,gilt)
    a.build(node);wings.push(node)
  }
  return t=>{for(const node of wings)node.scale.x=.874-.608*t}
}
function musicStand(a,scene){
  const x=-1.164,z=5.617
  a.tube(x,.071,z,.348,.414,.125,jet,10)
  a.tube(x,.701,z,.043,.057,1.244,gilt,8)
  a.box(x,1.314,z,1.124,.742,.118,wood,[-.37,0,0])
  for(const s of [-1,1]){
    a.box(x+s*.244,1.337,z+.076,.47,.613,.03,ivory,[-.37,0,.026*s])
    for(let i=0;i<8;i++){
      const y=.187-i*.054
      a.box(x+s*.245,1.34+y,z+.105-y*.38,.378,.009,.016,wood)
      a.box(x+s*.23+.141*Math.sin(i*4.51),1.34+y,z+.12-y*.38,.061,.023,.015,jet)
    }
  }
  return glow(scene,x,1.481,z+.171,'#ffd678',1.295,.54)
}

function rosette(a,scene){
  const cy=7.583,z=-12.169
  const p=(k,r,d=0)=>[r*Math.sin(k*TAU/16),cy+r*Math.cos(k*TAU/16),z+d]
  const glass=['#322969','#2b4599','#4161bb','#456bd2','#9a69ca','#5a52ac']
  for(let i=0;i<16;i++){
    a.tri(p(i,0),p(i,5.581),p(i+1,5.581),glass[i%6])
    a.quad(p(i,1.21,.032),p(i+.5,3.176,.032),p(i+1,1.21,.032),p(i+.5,.82,.032),i%2?azure:'#8baafa')
    for(let s of [0,1]){
      a.tri(p(i+s,3.354,.038),p(i+.5,5.177,.038),p(i+.5,3.351,.038),s?'#76caff':'#7d84db')
      a.rod(p(i+s,1.269,.055),p(i+.5,3.222,.055),.041,gilt,5)
    }
    a.rod(p(i,1.069,.046),p(i,5.565,.046),.064,night,6)
    a.ball(...p(i+.5,4.068,.086),.085,.11,.072,ivory,0,null,true)
  }
  for(let [r,d,c] of [[5.776,.194,amber],[5.545,.081,gilt],[5.168,.054,ivory],[3.31,.088,gilt],[1.313,.121,night],[1.193,.077,ivory]]){
    circle(a,0,cy,z+.148,r,d,c,64)
  }
  a.tube(0,cy,z+.209,1.145,1.145,.08,ivory,44,[Math.PI/2,0,0],true)
  a.tube(.393,cy+.193,z+.296,.974,.974,.07,'#424497',44,[Math.PI/2,0,0],true)
  return glow(scene,0,cy,z+.62,'#8af1ff',9,.33)
}
function rig(a,scene){
  const flares=[]
  for(const s of [-1,1]){
    const x=7.884*s
    a.box(x,5.92,-.27,3.716,11.974,.869,wood)
    for(let u of [6.434,7.155,8.616,9.192]){
      a.tube(s*u,5.684,.226,.356,.416,11.16,amber,10)
      for(let h of [1.18,1.552,9.92,10.27])a.tube(s*u,h,.226,.483,.49,.217,gilt,10)
    }
    for(const h of [3.684,7.77]){
      a.ball(x,h,.419,.46,.732,.432,lamp,1,null,true)
      flares.push(glow(scene,x,h,.983,'#ffb964',3,.52))
    }
    for(let k=0;k<7;k++){
      const v=s*(.58+k*.867),y=9.84+.021*k*k
      a.ball(v,y,-.17,1.77,1.043,.781,velvet,1)
      a.ball(v,y-.529,-.132,1.683,.689,.73,gilt,1)
      a.ball(v,y-.394,.082,1.81,.739,.782,'#ac2647',1)
      a.ball(v,y-.44,.972,.114,.129,.111,lamp,0,null,true)
    }
  }
  a.box(0,12.256,-.619,19.23,3.738,1.315,wine)
  for(const y of [10.891,11.22,13.588])a.box(0,y,.17,19.53,.094,.181,gilt)
  for(const z of [-4.51,3.168,10.085]){
    const h=z<0?11.674:9.36
    a.tube(0,(14+h)/2,z,.033,.033,14-h,gilt)
    for(let j=0;j<12;j++){
      const q=j*TAU/12,x=1.352*Math.sin(q),v=z+1.352*Math.cos(q)
      a.rod([0,h+.713,z],[x,h-.632,v],.039,gilt,5)
      a.ball(x,h-.543,v,.126,.324,.123,lamp,0,null,true)
    }
    a.ball(0,h-.652,z,.384,.619,.387,ivory,1,null,true)
    flares.push(glow(scene,0,h-.611,z+.261,'#ffcf93',3.18,.541))
  }
  return flares
}
function piano(scene,a){
  const y=deck+.031,z=keysZ
  const body=[[-1.394,.042],[1.394,.042],[1.394,-1.206],[1.226,-1.504],[.543,-1.787],[.181,-2.102],[-.209,-2.794],[-.618,-3.097],[-1.072,-3.054],[-1.394,-2.767]]
  for(const [x,v] of [[-1.189,-.391],[1.189,-.391],[-.888,-2.694]]){
    a.tube(x,y+.466,z+v,.126,.067,.85,jet,8)
    a.tube(x,y+.127,z+v,.091,.091,.205,gilt,9)
    a.disc(x,y+.012,z+v,.301,.206,wood)
  }
  const lid=(p,d)=>[p[0]-.182*(1.394+p[0]),y+1.45+.578*(1.394+p[0])+d,z+Math.min(p[1],-.695)]
  const base=(p,h)=>[p[0],y+h,z+p[1]]
  for(let i=0;i<body.length;i++){
    const u=body[i],v=body[(i+1)%body.length]
    a.quad(base(u,.873),base(v,.873),base(v,1.062),base(u,1.062),jet)
    if(i>0)a.quad(base(u,1.045),base(v,1.045),base(v,1.405),base(u,1.405),i%2?lacquer:jet)
    a.tri([-.644,y+1.054,z-1.372],base(u,1.054),base(v,1.054),amber)
    a.tri(lid([-.67,-1.382],0),lid(u,0),lid(v,0),jet)
    a.quad(lid(u,0),lid(v,0),lid(v,.063),lid(u,.063),lacquer)
    a.rod(lid(u,-.004),lid(v,-.004),.017,gilt,5)
  }
  a.rod([1.147,y+1.167,z-1.13],[.706,y+2.89,z-1.126],.035,gilt)
  for(let j=0;j<16;j++)a.rod([-1.175+j*.147,y+1.097,z-.576],[-1.172+j*.11,y+1.108,z-1.683],.009,ivory,4)
  a.box(0,y+1.341,z-.516,2.741,.52,.22,jet)
  a.box(0,y+1.209,z-.386,2.711,.033,.024,gilt)
  for(let s of [-1,1]){
    a.box(.301*s,y+1.765,z-.41,.578,.721,.061,ivory,[-.174,0,0])
    for(let j=0;j<11;j++){
      const h=j*.05
      a.box(.308*s,y+1.51+h,z-.334-h*.177,.483,.009,.012,wood)
      a.box(.308*s+.155*Math.sin(j*3.88),y+1.511+h,z-.316-h*.177,.046,.024,.024,ink)
    }
  }
  a.box(0,y+.532,z+.734,1.268,.172,.545,wine)
  for(let s of [-1,1])a.box(.52*s,y+.23,z+.734,.087,.471,.376,jet)
  for(let j=-1;j<=1;j++)a.box(.087*j,y+.13,z-.11,.059,.039,.233,gilt)
  const keylights=[]
  for(let j=0;j<28;j++){
    const x=(j-13.5)*.093
    a.box(x,y+1.106,z-.138,.088,.103,.473,ivory,null,true)
    if(![2,6].includes(j%7))a.box(x+.047,y+1.191,z-.239,.049,.071,.295,jet)
    if(j>=10&&j<18){
      const key=group(scene,x,y+1.129,z-.079),k=brush()
      k.box(0,.037,0,.089,.033,.369,azure,null,true)
      k.ball(0,.091,.162,.04,.046,.045,j%2?pink:azure,1,null,true)
      k.build(key);keylights.push(key)
    }
  }
  return keylights
}
function constellation(scene){
  return Array.from({length:8},(_,i)=>{
    const a=brush(),star=group(scene)
    for(let s of [-1,1]){
      const edge=[s*.342,0,0]
      a.tri([0,.534,0],[0,0,.12],edge,ivory)
      a.tri([0,-.534,0],[0,0,.12],edge,i%2?pink:azure)
      a.tri([0,.534,0],[0,0,-.12],edge,i%2?pink:azure)
      a.tri([0,-.534,0],[0,0,-.12],edge,ivory)
    }
    a.ball(0,0,0,.132,.141,.15,lamp,1,null,true)
    a.build(star)
    return star
  })
}
export const hallWorld={
  id:'hall',name:'月弦剧场',time:'21:09',action:'翻开乐谱',pin:'开幕谱架',stamp:'琴音',next:encore,
  description:'彩窗映上月亮，琴声化作星光。',
  ref:'《四月是你的谎言》 · 舞台灯光与钢琴独奏',
  start:[0,12.341,-.024,.157],point:[-1.164,2.178,5.617],reach:3.046,focus:[0,4.214,-6.341],
  bounds:[-8.693,8.693,-10.927,14.225],floor,obstacles:blocks,
  allowed:(x,z)=>z>=1.682,
  build(scene,low,resume=false){
    const a=brush(),R=random(661)
    scene.fog=new T.FogExp2('#584a71',.0137)
    const sky=atmosphere(scene,'rain',low)
    hall(a,R,low);foyer(a,scene)
    const lamps=rig(a,scene),moon=rosette(a,scene),pages=musicStand(a,scene)
    const curtain=curtains(scene),keys=piano(scene,a)
    const dust=drift(scene,R,low?52:137,'#ffdda5',.042,[-8,8,-10,14,1.17,10])
    const stars=constellation(scene),shower=group(scene)
    const spark=drift(shower,R,low?47:128,'#ffbbd6',.119,[-5.7,5.7,-9,-1,1.18,9.11])
    a.build(scene)
    let opened=resume,ready=resume,start=-100,recital=Infinity
    const hits=keys.map(()=>-100)
    return {
      get next(){return opened?{...encore,allowed:(x,z)=>ready?encore.allowed(x,z):hallWorld.allowed(x,z)}:null},
      busy:()=>opened&&!ready,
      fire(t,calm){
        if(!opened){
          opened=true;ready=calm;start=t
          return {next:'帷幕开启了，沿中央坡道上台弹琴。'}
        }
        recital=t
      },
      play(i,t){if(ready)hits[i]=t},
      update(t,calm){
        const age=t-recital,wind=calm?0:t
        let u=opened?(ready||calm?1:clamp((t-start)/1.397,0,1)):0
        if(u===1)ready=true
        curtain(u*u*(3-2*u))
        sky(wind);dust(t,calm);spark(wind,calm)
        pages.material.opacity=opened?.088:.588
        const played=Math.max(...hits),live=t-played<2.1
        shower.visible=age>=0||live
        const pulse=age>=0?(calm?.65:.5+.36*Math.sin(age*3.084)):live?.54:0
        moon.material.opacity=.291+pulse*.452
        for(const glow of lamps)glow.material.opacity=.43+.279*pulse
        for(let i=0;i<8;i++){
          const active=t-hits[i]>=0&&t-hits[i]<.546
          keys[i].visible=active||(age>=0&&(calm||age>=2.41||i===Math.floor(age/.293)))
          keys[i].scale.y=calm?1:active?1.36:1+.279*Math.sin(wind*2+i)
          const j=stars[i],delay=calm?0:i*.293
          const dt=t-Math.max(hits[i],age>=delay?recital+delay:-100)
          j.visible=(dt>=0&&dt<2.81)||age>=delay
          if(!j.visible)continue
          const f=calm?1:clamp(dt/1.36,0,1),v=f*f*(3-2*f),angle=(i-3.5)*.423
          j.position.set((i-3.5)*.093*(1-v)+3.67*Math.sin(angle)*v,
            1.919+v*(3.889+2.363*Math.cos(angle))+.935*Math.sin(f*Math.PI),
            keysZ+.12-6.401*v)
          j.rotation.y=calm?0:wind*.91
          j.scale.setScalar(.293+v*.683)
        }
      }
    }
  }
}
export {hallWorld as hall}
