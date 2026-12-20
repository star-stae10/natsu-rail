// Snow at daybreak. Cold shadows are baked into the ground, and the warm
// pool around the fire only becomes visible after the player lights it.
import * as T from 'three'
import {Ink,random,TAU,group,glow,clamp} from './art.js'
import {atmosphere} from './sky.js'
import {drift} from './garden.js'

const snow='#e4eeff',ice='#a9c6e2',pine='#234d5a',wood='#653c38'
function fir(a,x,z,h){
  a.tube(x,h*.224,z,h*.037,h*.061,h*.5,wood,7)
  for(let i=0;i<3;i++){
    const y=h*(.382+i*.221),r=h*(.246-i*.043)
    a.tube(x,y,z,.015,r,h*.42,pine,8)
    a.tube(x,y+.063*h,z,.014,r*.89,h*.385,snow,8)
  }
}
const firs=[[-8.4,7.32,6.8],[-5.37,9.22,4.9],[7.7,7.45,7.44],[6.94,-3.09,5.7],[-6.81,-7.82,6.32],[8.19,-8.24,4.6]]
const seating=[[-1.49,3.472,1.157,'#207979'],[3.36,3.331,-1.113,'#db6246']]
const poles=[[-7.87,3.35],[5.884,2.42]]
const obstacles=[
  [-7.72,-2.71,-2.617,2.581],[.271,1.649,2.777,4.162],
  ...firs.map(([x,z,h])=>[x-h*.068,x+h*.068,z-h*.068,z+h*.068]),
  ...seating.map(([x,z])=>[x-.524,x+.524,z-.502,z+.502]),
  ...poles.map(([x,z])=>[x-.132,x+.132,z-.132,z+.132]),
  [3.782,5.691,1.228,2.181],[-4.996,-3.034,3.068,3.787]
]
function mountains(a,R){
  // A ring of alternating near and distant ridges, with an uneven snow line.
  for(let i=0;i<21;i++){
    const q=i*TAU/21
    if(Math.cos(q)<-.84)continue
    const x=47*Math.sin(q),z=47*Math.cos(q),h=R(6,15)
    a.tube(x,h*.5-1,z,.3,17,h,'#6684ae',8)
    a.tube(x,h*.829-1,z,.31,6.448,h*.381,snow,8)
  }
  const ridges=['#686c9c','#797bae','#8c8cbe','#9ba2d1','#8794c3']
  const cap=['#ffe5d5','#ffede2','#ffdcd6','#e4e0ff','#e1eefc']
  for(const [x,z,h,width] of [[-23,-40,9,18],[20,-39,8,20],[2.4,-36,14.24,21.56]]){
    const edge=[],line=[],crown=[]
    for(let j=0;j<38;j++){
      const q=j*TAU/38,u=Math.sin(q),v=Math.cos(q),d=R(.54,.759)
      const point=(y,r)=>[x+r*width*u,y*h,z+r*width*v*.776]
      edge.push(point(-.048,R(.93,1.078)))
      line.push(point(d,.082+(1-d)*.847))
      crown.push(point(R(.977,1.003),.088))
    }
    for(let j=0;j<38;j++){
      const k=(j+1)%38
      a.quad(edge[j],edge[k],line[k],line[j],ridges[j%5])
      a.quad(line[j],line[k],crown[k],crown[j],cap[j%5])
    }
  }
  a.box(0,-.019,-22.611,65,.058,21.061,'#86b9d3')
  for(let j=0;j<175;j++){
    const x=R(-27,27),z=R(-31,-12.78)
    a.disc(x,.017,z,R(.491,2.84),R(.042,.267),j%3?'#b3e0ea':'#fff7ec',7)
  }
}
function landscape(a,R,low){
  a.box(0,-.391,0,60,.781,56,snow)
  mountains(a,R)
  for(const [x,z,h] of firs){
    a.disc(x+.298,.008,z+.241,h*.337,h*.213,ice)
    fir(a,x,z,h)
  }
  for(let j=0;j<64;j++){
    const u=j*TAU/64
    const x=13.758*Math.sin(u),z=(Math.cos(u)<0?11.05:14.816)*Math.cos(u)
    a.ball(x,.12,z,R(1.025,2.568),R(.273,.94),R(.828,1.354),j%2?snow:'#c8d9ef',1)
  }
  for(let j=0;j<(low?86:152);j++){
    const x=R(-11,11),z=R(-10,13)
    if(Math.abs(x)<1.36&&z>2.58)continue
    a.disc(x,.003,z,R(.052,.263),R(.024,.073),j%3?'#c4d9ef':'#fdfafa',6)
  }
  for(let i=0;i<(low?48:83);i++){
    const q=R(0,TAU),r=R(17,27)
    if(Math.cos(q)<-.81)continue
    fir(a,Math.sin(q)*r,Math.cos(q)*r,R(3,9))
  }
  for(let i=0;i<14;i++){
    const k=i%2?1:-1
    a.disc(k*.163,.004,11.226-i*.554,.112,.207,ice,9)
  }
  // A warm canvas ridge tent on the western edge of the clearing.
  for(const s of [-1,1]){
    const ridge=[-5.214,3.285,2.5],base=[-5.214+s*2.451,0,2.5]
    a.quad(ridge,base,[base[0],0,-2.57],[-5.214,3.285,-2.57],s>0?'#ec7138':'#bc4042')
    a.tri(ridge,base,[-5.214,0,2.5],'#f4af4e')
    a.rod(ridge,base,.059,wood)
  }
  a.tri([-7.665,0,-2.57],[-5.214,3.285,-2.57],[-2.763,0,-2.57],'#ac4733')
  a.tri([-6.507,0,2.527],[-5.214,2.668,2.527],[-3.921,0,2.527],'#ffdc7f')
  a.tube(.96,.217,3.471,.566,.432,.376,'#414961',12)
}
function lantern(a,scene,x,y,z){
  const brass='#ce7b36',metal='#3a4560'
  a.tube(x,y+.083,z,.17,.139,.166,brass,10)
  a.tube(x,y+.304,z,.114,.128,.302,'#ffe993',10,null,true)
  a.tube(x,y+.499,z,.075,.189,.117,metal,10)
  for(const s of [-1,1])a.rod([x+s*.153,y+.09,z],[x+s*.143,y+.467,z],.013,metal,5)
  glow(scene,x,y+.329,z,'#ffc458',1.294,.57)
}
function equipment(scene,a,low){
  const brass='#ce915c',iron='#38475b',white='#fff1cd'
  for(const [x,z,angle,color] of seating){
    const p=(u,y,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle)]
    a.disc(x,.006,z,.665,.541,ice)
    for(const s of [-1,1]){
      a.rod(p(s*.423,.031,.37),p(s*.423,1.083,-.499),.043,iron,6)
      a.rod(p(s*.423,.031,-.336),p(s*.423,.612,.369),.043,iron,6)
      a.rod(p(s*.422,.607,-.146),p(s*.422,.607,.385),.053,brass,6)
    }
    a.quad(p(-.414,.45,-.241),p(.414,.45,-.241),p(.414,.424,.396),p(-.414,.424,.396),color)
    for(let j=0;j<7;j++){
      const u=-.407+j*.116
      a.quad(p(u,.452,-.207),p(u+.116,.452,-.207),p(u+.116,1.041,-.504),p(u,1.041,-.504),j%2?color:white)
    }
  }
  a.disc(4.731,.006,1.712,1.156,.684,ice)
  for(let i=0;i<6;i++)a.box(4.72,.717,1.341+.144*i,1.824,.095,.129,i%2?brass:'#ac6942')
  for(const s of [-1,1])for(const k of [-1,1]){
    a.rod([4.72+s*.756,0,1.719+k*.411],[4.72+s*.694,.668,1.719-k*.319],.048,iron,6)
  }
  lantern(a,scene,5.282,.781,1.648)
  for(let x of [4.061,4.459]){
    a.tube(x,.904,1.768,.121,.106,.267,'#318d95',10)
    a.tube(x,1.038,1.768,.116,.12,.038,white,10)
    a.disc(x,1.062,1.768,.092,.092,wood)
    a.rod([x+.119,.968,1.776],[x+.217,.963,1.776],.023,white)
    a.rod([x+.217,.967,1.776],[x+.123,.86,1.776],.023,white)
  }
  // Folded tent flaps, seams, and a rack of split pine logs.
  a.disc(-5.114,.007,.032,3.426,3.141,ice)
  for(const s of [-1,1]){
    a.tri([-5.214,2.683,2.542],[-5.214+s*.809,0,2.541],[-5.214+s*1.383,0,2.54],'#ca4728')
    a.rod([-5.214,2.652,2.568],[-5.214+s*.818,0,2.562],.021,white)
    for(let h of [.323,2.874]){
      const x=-5.214+s*(3.285-h)*.756
      a.rod([x,h,-2.56],[x,h,2.517],.037,white)
    }
  }
  a.rod([-5.214,3.294,-2.582],[-5.214,3.294,2.526],.081,snow)
  glow(scene,-5.214,1.015,2.619,'#ffbb68',3.061,.47)
  for(let i=0;i<3;i++)for(let j=0;j<5-i;j++){
    const x=-4.751+j*.314+.157*i,y=.152+i*.241
    a.tube(x,y,3.419,.154,.144,.652,wood,8,[Math.PI/2,0,0])
    a.tube(x,y,3.75,.123,.117,.021,brass,8,[Math.PI/2,0,0])
  }
  for(const [x,z] of poles){
    a.tube(x,2.197,z,.057,.089,4.395,iron,8)
    a.ball(x,4.422,z,.116,.145,.116,brass)
  }
  const at=t=>[-7.87+13.754*t,4.385-4*t*(1-t)*.976,3.35-.93*t]
  a.line(at(0),at(1),.976,.014,iron,28)
  for(let j=1;j<24;j++){
    const [x,y,z]=at(j/24)
    a.tube(x,y-.054,z,.036,.045,.129,iron,6)
    a.ball(x,y-.184,z,.079,.119,.079,j%3?white:'#ffb145',1,null,true)
    if(!low||j%2)glow(scene,x,y-.184,z,'#ffb95d',.746,.484)
  }
  // Snow-covered fence marks the walkable edge of the frozen lake.
  for(let j=-5;j<=5;j++){
    a.tube(2*j,.539,-9.824,.091,.112,1.119,wood,8)
    a.ball(2*j,1.127,-9.824,.135,.074,.145,snow)
    if(j<5)a.line([2*j,.939,-9.824],[2*j+2,.939,-9.824],.282,.022,brass,7)
  }
}
function hearth(scene){
  const a=new Ink(),x=.96,z=3.471
  for(let i=0;i<11;i++){
    const q=i*TAU/11
    a.ball(x+.665*Math.cos(q),.092,z+.665*Math.sin(q),.206,.176,.183,i%2?'#677593':'#777789')
  }
  for(let s of [-1,1]){
    a.rod([x-.417,.408,z+s*.306],[x+.402,.463,z-s*.306],.12,wood,8)
    a.rod([x-.395,.508,z+s*.238],[x+.381,.508,z+s*.238],.099,'#b9653e',7)
  }
  a.build(scene)
  const heat=group(scene,x,0,z),fire=new Ink(),pool=new Ink()
  for(let i=0;i<7;i++){
    const angle=TAU*i/7,dx=.211*Math.cos(angle),dz=.211*Math.sin(angle)
    fire.tube(dx,.374,dz,.009,.154,.517+(i%3)*.097,i%2?'#ffa032':'#ff6b30',6,[dz,0,-dx],true)
  }
  fire.tube(0,.451,0,.02,.215,.943,'#ffefa0',7,null,true)
  const flame=fire.build(heat)
  flame.position.y=.419
  for(let i=0;i<5;i++)pool.disc(0,.009+i*.002,0,2.02-i*.282,1.879-i*.244,'#ff973f',28)
  pool.build(heat,{transparent:true,opacity:.152,depthWrite:false})
  const halo=glow(heat,0,.916,0,'#ff812d',3.97,.568)
  heat.visible=false
  return (age,calm)=>{
    heat.visible=age>=0
    if(!heat.visible)return
    const light=calm?1:clamp(age*2.733,.12,1)
    flame.scale.y=light*(calm?1:1+.093*Math.sin(age*6.22)+.052*Math.sin(age*11.217))
    halo.material.opacity=light*(calm?.594:.574+.06*Math.sin(age*4.41))
  }
}
export const camp={
  id:'camp',name:'雪岭营地',time:'06:12',stamp:'暖焰',pin:'营火炉',action:'点燃营火',
  description:'松枝落雪，火光暖亮了帐篷前的空地。',
  ref:'《摇曳露营△》 · 冬日山野露营的气氛',
  start:[0,11.381,.035,.099],point:[.96,1.862,3.471],focus:[.96,.957,3.471],reach:3.03,
  bounds:[-9.31,9.31,-9.316,12.121],floor:()=>0,
  obstacles,
  build(scene,low){
    scene.fog=new T.FogExp2('#c6cde9',.0163)
    const sky=atmosphere(scene,'dusk',low),a=new Ink([-.56,.811,.39],'#9299c1'),R=random(701)
    landscape(a,R,low);equipment(scene,a,low);a.build(scene)
    const flakes=drift(scene,R,low?88:213,'#fffaff',.078,[-10,10,-11,13,.152,11.8],true)
    const firelight=hearth(scene)
    let litAt=Infinity
    return {
      fire(t,calm){litAt=t;firelight(0,calm)},
      update(t,calm){sky(calm?0:t);flakes(t,calm);firelight(t-litAt,calm)},
      get lit(){return litAt!==Infinity}
    }
  }
}
