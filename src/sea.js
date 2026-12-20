import * as T from 'three'
import {Ink,group,label,random,glow,TAU,clamp} from './art.js'
import {Grove} from './garden.js'
import {localTrain} from './train.js'
import {atmosphere} from './sky.js'

const dark='#244963',steel='#467083',timber='#934e38',cream='#fff0cd',vermilion='#e05838'
function rails(a){
  for(let sign of [-1,1]){
    a.box(4.9+sign*.8,-.49,0,.175,.176,236,dark)
    a.box(4.9+sign*.8,-.395,0,.166,.036,236,'#a2bab8')
  }
  for(let j=-90;j<90;j++)a.box(4.9,-.664,j*.8,2.85,.18,.287,'#846557')
  for(let j=-7;j<=7;j++){
    const z=7+j*12
    a.tube(7.14,2.43,z,.088,.16,6.85,dark,10)
    a.tube(7.14,.25,z,.21,.21,1.9,steel,10)
    a.box(5.7,4.96,z,3.62,.112,.116,dark)
    a.rod([7.14,4.07,z],[5.6,4.96,z],.047,dark)
    a.rod([7.14,5.61,z],[4.71,4.96,z],.029,dark)
    for(let x of [4.89,6.43,7.14]){
      a.tube(x,5.13,z,.065,.101,.278,cream)
      if(j<7)a.line([x,5.28,z],[x,5.28,z+12],.45,.018,dark)
    }
    a.box(4.9,4.807,z,.05,.457,.05,steel)
    a.box(4.9,4.574,z,.029,.027,12.1,dark)
    for(const x of [4.33,5.52])a.tube(x,-.842,z,.3,.35,.7,steel)
  }
}
function greenCorner(a,scene){
  const g=new Grove(278),R=random(142)
  const x=-3.46,z=7.69
  a.box(x,.326,z,1.056,.652,1.36,'#a56543')
  a.box(x,.629,z,1.166,.154,1.406,'#d38751')
  a.box(x,.719,z,1.013,.093,1.251,'#654c39')
  a.rod([x,.72,z],[x+.11,2.93,z],.192,'#674838',8,.132)
  a.rod([x+.11,2.78,z],[x+.69,3.621,z-.79],.144,'#674838',8,.081)
  a.rod([x+.51,3.407,z-.7],[x+1.72,3.92,z-1.04],.081,'#674838',6,.036)
  for(let i=0;i<16;i++){
    const t=R(),dx=t*1.958-.4
    g.leaves('ocean',x+dx,3.467+t*.83+R(-.297,.34),z+R(-1.27,.528),R(1.216,2.373),R(1.2,1.95))
  }
  for(let i=0;i<8;i++)g.leaves('ocean',x+R(-.38,.39),.81,z+R(-.49,.49),.724,.684)
  const shadow=new Ink()
  for(let i=0;i<77;i++){
    const xx=R(-3.94,-.3),zz=z+R(-1.518,1.642)+(xx+3.9)*.218
    shadow.disc(xx,.027,zz,R(.084,.437),R(.059,.267),'#504a64',7)
  }
  shadow.build(scene,{transparent:true,depthWrite:false,opacity:.127})
  g.tree(a,'ocean',-3.02,.401,-12.027,4.4,3.7,'#674838')
  a.box(-3.02,.362,-12.027,1.386,.721,1.386,'#a56543')
  g.build(scene)
}
function deck(a,R){
  a.box(-.52,-.45,0,7.1,.84,34,'#766b61')
  for(let z=-16;z<=16;z+=2){
    for(let i=0;i<5;i++){
      const x=-3.355+i*1.42
      a.box(x,-.049,z,1.407,.096,1.978,['#e4c693','#daba89','#e2c799','#eacb99'][Math.floor(R(0,4))])
    }
    a.box(2.37,.009,z,.388,.016,1.982,'#ffd058')
    a.box(2.826,.018,z,.096,.016,1.985,cream)
    for(let j=0;j<9;j++){
      a.box(2.369,.019,z-.86+j*.211,.29,.012,.058,'#dfa542')
    }
    a.box(-3.967,.038,z,.213,.192,1.98,'#d0b692')
    a.box(-3.969,.52,z,.068,.82,.068,steel)
    a.box(-3.969,.903,z,.069,.069,2.01,steel)
    a.box(-3.969,.47,z,.034,.035,2.01,steel)
  }
  for(let j=0;j<520;j++){
    const x=R(-3.85,2.13),z=R(-16.99,16.99)
    a.disc(x,.005,z,R(.008,.07),R(.015,.045),R()>.5?'#c79e73':'#f1d9a5',5)
  }
  for(let z of [-16.85,16.85]){
    for(let i=0;i<=4;i++)a.box(-3.95+i*1.45,.466,z,.065,.87,.064,dark)
    a.box(-1.046,.916,z,5.9,.08,.08,steel)
    a.box(-1.046,.477,z,5.9,.034,.034,steel)
  }
}
function shelter(a,scene,R){
  const x=-2.63
  for(const z of [-7.9,-4.4,-.9]){
    for(const xx of [-3.71,-1.4]){
      a.box(xx,1.63,z,.167,3.27,.175,timber)
      a.box(xx,.176,z,.278,.34,.28,steel)
      a.box(xx,1.66,z,.178,.14,.189,cream)
      a.rod([xx,2.2,z],[xx+(xx===-3.71?.65:-.65),2.96,z],.073,timber)
    }
    a.box(x,3.008,z,3.16,.18,.22,timber)
  }
  for(let i=0;i<16;i++)a.box(-3.7,.63+i*.123,-4.4,.092,.108,6.97,'#a86746')
  a.box(x,3.276,-4.4,3.67,.129,8.17,'#236171',[0,0,-.06])
  for(let i=0;i<42;i++)a.box(x,3.38,-8.4+i*.194,3.671,.088,.04,'#40858a',[0,0,-.06])
  for(let i=0;i<16;i++)a.box(x,3.13,-8.15+i*.505,3.64,.131,.083,timber,[0,0,-.06])
  a.box(x,3.242,-.298,3.85,.234,.121,'#265368',[0,0,-.06])
  a.box(-.824,3.132,-4.4,.099,.179,8.26,dark)
  for(const xx of [-3.37,-1.91])a.box(xx,2.79,-.676,.042,.595,.044,dark)
  a.box(x,2.373,-.677,2.02,.823,.122,steel)
  a.box(x,2.374,-.595,1.956,.747,.048,cream)
  label(scene,'海 灯 駅',x,2.485,-.56,1.76,.437,'#174354','#fff0cd')
  label(scene,'U M I A K A R I',x,2.157,-.556,1.93,.194,cream,'#158589',0,'sans-serif')
  // Slatted bench along the sheltered side.
  for(let i=0;i<4;i++)a.box(-3.273+i*.146,.51,-4.65,.137,.089,4.24,'#cb7840')
  for(let i=0;i<4;i++)a.box(-3.314,.667+i*.15,-4.65,.069,.124,4.24,'#d28a4e')
  for(let z of [-6.61,-4.65,-2.69]){
    a.box(-3.04,.24,z,.429,.479,.123,dark)
    a.box(-3.329,.599,z,.069,1.135,.111,dark)
  }
  a.quad([-3.64,.017,-8.1],[-.166,.017,-8.148],[.47,.017,.566],[-3.73,.017,.242],'#998b84')
  for(let j=0;j<2;j++){
    const z=-.91-j*7
    a.quad([-1.45,.022,z],[-1.235,.022,z],[.403,.022,z+.891],[.22,.022,z+.925],'#928075')
  }
  // Pots of yellow sea daisies
  for(let j=0;j<4;j++){
    const z=1.25-j*.57,x=-3.29
    a.tube(x,.235,z,.304,.224,.46,'#c26741')
    a.tube(x,.439,z,.325,.325,.088,'#e4935a')
    for(let i=0;i<21;i++){
      const xx=x+R(-.31,.31),zz=z+R(-.24,.24),h=R(.68,1.35)
      a.rod([x,.45,z],[xx,h,zz],.013,'#54794c',4)
      a.ball(xx,h-.161,zz,.118,.039,.099,'#72a553',0,[R(-.7,.7),0,R(-.73,.73)])
      if(i%2===0){
        a.ball(xx,h,zz,.093,.087,.069,i%4?'#ffbc23':'#fff5ac',0,null,true)
        a.ball(xx,h+.022,zz+.054,.048,.042,.023,'#a3522a')
      }
    }
  }
}
function island(a,R,x,z,w,h){
  a.ball(x,-.97,z,w,h,.73*w,'#559788',1)
  for(let j=0;j<24;j++){
    const k=R(-.94,.94)
    const r=h*(1-k*k)*R(.31,.72)
    a.ball(x+w*k,h*.84*Math.sqrt(1-k*k)-1,z+R(-.26,.26)*w,r*.98,r*1.08,r,'#428775',0)
  }
}
function distance(scene,a,R,low){
  for(let i=0;i<21;i++){
    const ang=i*TAU/21
    const d=R(76,140)
    island(a,R,Math.sin(ang)*d,Math.cos(ang)*d,R(10,31),R(2,7.4))
  }
  island(a,R,-16,-27,8.5,2.7)
  a.tube(-16,4.48,-27,.684,1.14,6.27,cream)
  a.tube(-16,5.142,-27,.91,.978,1.14,vermilion)
  a.tube(-16,7.47,-27,1.08,1.08,.32,dark)
  a.tube(-16,8.135,-27,.66,.67,1.14,'#ffe092')
  a.tube(-16,8.97,-27,0,.911,.719,vermilion)
  a.rod([-16,9,-27],[-16,10.18,-27],.056,dark)
  glow(scene,-16,8.1,-26.41,0xffd287,2.7)
  for(let j=0;j<(low?12:26);j++){
    const x=R(-60,20),z=R(-46,54)
    if(x>-6&&x<8)continue
    a.box(x,-.621,z,.21,.39,.182,vermilion)
    a.rod([x,-.64,z],[x,.16,z],.021,dark)
  }
}
function makeBell(a,scene,x,z){
  a.disc(x+.135,.027,z+.068,.46,.29,'#a58265')
  a.tube(x,.155,z,.223,.33,.288,steel)
  a.tube(x,1.142,z,.069,.099,1.978,vermilion)
  a.tube(x,1.096,z,.107,.107,.113,gold())
  a.ball(x,2.158,z,.126,.13,.126,gold(),1)
  a.rod([x,2.06,z],[x+.699,2.06,z],.054,dark)
  a.rod([x,1.778,z],[x+.326,2.05,z],.039,dark)
  a.box(x,1.559,z,.376,.45,.136,dark)
  label(scene,'鈴',x,1.56,z+.077,.3,.314,cream,dark)
  const bell=group(scene,x+.566,2.056,z)
  const b=new Ink()
  b.rod([0,0,0],[0,-.194,0],.027,dark)
  b.ball(0,-.255,0,.144,.136,.144,gold(),1)
  b.tube(0,-.356,0,.135,.222,.257,gold(),18)
  b.tube(0,-.494,0,.222,.266,.065,'#ffb34a',18)
  b.tube(0,-.528,0,.21,.21,.012,'#703e2a',18)
  b.ball(0,-.575,0,.067,.067,.067,timber,1)
  b.rod([0,-.575,0],[0,-.912,0],.022,vermilion)
  b.tube(0,-.989,0,.022,.056,.166,vermilion)
  b.build(bell)
  return bell
}
function gold(){return '#eab34e'}

export const sea={
  focus:[4.9,2.3,-2.5],id:'sea',name:'海灯车站',time:'14:08',action:'敲响铜铃',stamp:'海风',pin:'站台铜铃',
  description:'远处的灯塔亮了一下，列车循着铃声驶向云里。',
  ref:'《千与千寻》 · 海上铁路',
  start:[-.62,12.21,.176,.084],
  bounds:[-3.69,2.68,-16.48,16.48],
  point:[-.051,2.34,3.54],reach:2.95,
  obstacles:[[-3.98,-2.851,6.981,8.397],[-3.78,-2.23,-12.762,-11.276],[-3.65,-2.48,-7.22,-2.26],[-3.91,-2.64,-1.42,1.83],[-.84,-.375,3.24,3.86],...[-7.9,-4.4,-.9].map(z=>[-1.56,-1.23,z-.14,z+.14])],
  build(scene,low){
    scene.fog=new T.FogExp2('#c9e9fb',.0124)
    const sky=atmosphere(scene,'sea',low)
    const a=new Ink(),R=random(32)
    deck(a,R);greenCorner(a,scene);rails(a);shelter(a,scene,R);distance(scene,a,R,low)
    const bell=makeBell(a,scene,-.61,3.54)
    a.build(scene)
    const train=localTrain(scene,.4)
    const birds=[]
    for(let i=0;i<7;i++){
      const b=new Ink()
      for(let side of [-1,1]){
        b.tri([0,0,0],[side*.31,.185,0],[side*.229,.04,.12],dark)
        b.tri([side*.229,.04,.12],[side*.31,.185,0],[side*.558,.007,-.08],dark)
      }
      birds.push(b.build(scene))
    }
    let started=-1e4
    return {
      fire(t){started=t},
      update(t,calm){
        sky(calm?0:t)
        let dt=t-started
        train.position.z=calm?.4:dt<8?.4-Math.pow(dt,2)*2.6:dt<15?.4-(15-dt)**2*3.26:.4
        bell.rotation.z=calm?0:Math.sin(dt*13)*.79*Math.exp(-dt*1.6)
        for(let [j,b] of birds.entries()){
          const u=calm?0:t
          b.position.set(((u*1.24+j*1.76+22)%58)-33,5.1+j*.41+Math.sin(u*.73+j),-15-3*Math.cos(j*.9))
          b.rotation.y=-.45;b.scale.y=.6+Math.sin(u*3+j)*.68
        }
      }
    }
  }
}
