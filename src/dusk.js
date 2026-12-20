import * as T from 'three'
import {Ink,group,random,TAU,clamp,label,glow,vec,mesh,mat} from './art.js'
import {atmosphere} from './sky.js'
import {Grove,drift} from './garden.js'

const iron='#362d4d',rail='#d94937',lit='#ffcd88',wood='#733749'
const floor=(_,z)=>.42*(clamp(z-1,0,7)+clamp(z+11,0,9))
const stairs=[[-11,-2],[1,8]]
function lanes(a,R){
  a.box(0,-.33,-14.5,14,.66,7,'#655169')
  a.box(0,3.46,-.5,13,.64,3,'#a77572')
  a.box(0,6.4,11,16,.64,6,'#a67476')
  for(let [first,last] of stairs){
    const count=Math.round((last-first)*2.5)
    const depth=(last-first)/count
    for(let j=0;j<count;j++){
      const z=first+(j+.5)*depth,y=floor(0,z)
      const color=['#ad7974','#a16f6c','#b47b73','#ae7871'][j%4]
      a.box(0,y-.188,z,4.66,.38,depth+.003,color)
      a.box(0,y+.007,z-depth*.485,4.64,.014,.036,'#ffb17c')
      for(let i=-2;i<=2;i++)a.box(i*.9+(j%2?.25:-.18),y+.004,z,.013,.004,depth*.91,'#80596a')
      for(let k=0;k<4;k++){
        const x=R(-2.2,2.2)
        a.disc(x,y+.012,z+R(-depth*.39,depth*.39),.035,.026,R()>.5?'#df928c':'#6a4958',5)
      }
    }
    for(let side of [-1,1]){
      const x=2.366*side,y=floor(0,first),top=floor(0,last)
      const length=Math.hypot(last-first,top-y),r=[-Math.atan(.42),0,0]
      a.box(x,(y+top)*.5-.28,(first+last)*.5,.45,.92,length,'#7e5058',r)
      a.box(x,(y+top)*.5+.19,(first+last)*.5,.5,.1,length,'#ffae76',r)
      for(let offset of [.62,1.19]){
        a.rod([x,y+offset,first],[x,top+offset,last],offset>.8?.079:.038,rail,9)
      }
      a.rod([x-.015,y+1.255,first],[x-.015,top+1.255,last],.019,'#ff9676',6)
      for(let j=0;j<=6;j++){
        const z=first+(last-first)*j/6,y=floor(0,z)
        a.tube(x,y+.698,z,.064,.064,1.05,rail)
        a.tube(x,y+.326,z,.116,.12,.164,iron)
        if(j===0||j===6)a.ball(x,y+1.218,z,.127,.131,.127,rail,1)
      }
    }
  }
  for(let z of [-17.75,13.91]){
    const y=floor(0,z)
    for(let i=-6;i<=6;i++)a.box(i,y+.52,z,.058,1.01,.058,iron)
    a.box(0,y+1.036,z,12.1,.058,.058,iron)
    a.box(0,y+.55,z,12.1,.042,.042,iron)
  }
  for(let z of [-16.9,-12.3,-1.84,.79,8.58,13.43]){
    for(let i=0;i<9;i++)a.box(i*1.82-7.28,floor(0,z)+.012,z,1.2,.012,.08,'#eaaa81')
  }
  for(let side of [-1,1]){
    for(let z of [-2,1,8,-11]){
      const y=floor(0,z)
      a.box(4.955*side,y-.66,z,4.87,1.43,.191,'#69506b')
      for(let j=0;j<6;j++){
        const x=side*(2.83+.74*j)
        a.box(x,y+.44,z,.079,.8,.089,iron)
      }
      a.box(4.79*side,y+.89,z,4.18,.064,.069,iron)
    }
  }
}
function city(a,R,low){
  const cities=['#7a5475','#645276','#463960','#524674','#8b5575','#584065']
  for(let j=0;j<(low?6:9);j++){
    const z=-28-j*9
    for(let k=-11;k<12;k++){
      const x=k*6+R(-1,1),w=R(3.8,6.45),h=R(3,9)+(j>1&&R()>.68?R(3,13):0)
      const y=h-6
      a.box(x,-6-h*.5+h,z,w,h,5,cities[Math.floor(R(0,cities.length))])
      if(k%2===0)a.box(x,y+.526,z,w*.46,1.12,3,'#624061')
      const n=Math.floor(h/1.84)
      for(let r=0;r<n;r++)for(let i=-1;i<=1;i++)if(R()>.42){
        const xp=x+i*w*.26,yp=y-.87-r*1.84
        a.quad([xp-.42,yp,z+2.51],[xp+.42,yp,z+2.51],[xp+.42,yp+.5,z+2.51],[xp-.42,yp+.5,z+2.51],R()<.28?'#ffeb93':'#f69c76')
      }
    }
  }
  for(let k=0;k<54;k++){
    const u=k/54*TAU,r=R(65,108)
    a.ball(Math.sin(u)*r,-6,Math.cos(u)*r,R(17,36),R(9,19),R(17,33),'#74517d',1)
  }
}
function spire(a,scene,x,z,y,scale){
  function p(dx,h,dz=0){return [x+dx*scale,y+h*scale,z+dz*scale]}
  for(let side of [-1,1]){
    for(let sz of [-1,1]){
      a.rod(p(side*3,0,sz*3),p(side*.77,10,sz*.77),.16*scale,'#c24642')
      a.rod(p(side*.77,10,sz*.77),p(side*.36,17,sz*.36),.1*scale,'#f59276')
    }
    for(let k=0;k<8;k++){
      const h=k*2,w=h<10?3-h*.223:.77-(h-10)*.058
      const w2=h<10?w-.445:w-.116
      a.rod(p(side*w,h,w),p(-side*w2,h+2,w2),.061*scale,'#fe9464')
      a.rod(p(-w,h,w),p(w,h,w),.072*scale,'#f4885d')
    }
  }
  for(let h of [9.86,16.9]){
    const w=h>14?1.42:3.12
    a.box(x,y+h*scale,z,w*scale,1.25*scale,w*scale,iron)
    a.box(x,y+(h+.16)*scale,z,(w+.08)*scale,.43*scale,(w+.08)*scale,lit,null,true)
  }
  for(let i=0;i<5;i++)a.tube(x,y+(18+i)*scale,z,.15*scale,.166*scale,scale,i%2?lit:rail)
  a.ball(x,y+22.68*scale,z,.22,.22,.22,lit,1,null,true)
  glow(scene,x,y+22.68*scale,z,'#ff6750',3.2)
}
function houses(a,R,scene,g){
  for(let side of [-1,1])for(let section=0;section<2;section++){
    const [start,end]=stairs[section]
    const x=side*5.68,z=(start+end)*.5,y=floor(0,z),d=end-start-.14
    const wall=side<0?'#a6595b':'#81506b'
    a.box(side*5.67,y-2.31,z,6.11,5.89,d,'#614458')
    for(let k=0;k<9;k++){
      const zz=start+(k+.55)*d/9
      for(let h=0;h<3;h++){
        const yy=floor(0,zz)+.27+h*.46
        a.box(side*2.797,yy,zz,.37,.441,d/9-.016,k%2?'#865364':'#794d62')
      }
    }
    a.box(x,y+2.82,z,4.71,5.3,d-.04,wall)
    for(let k=0;k<3;k++){
      const zz=z-1.9+k*1.9
      for(let h of [1.42,4.03]){
        const xx=side*3.28
        a.box(xx,y+h,zz,.135,1.56,1.58,wood)
        a.box(side*3.201,y+h,zz,.04,1.39,1.42,R()>.42?lit:'#87526a',null,true)
        for(let j=-1;j<=1;j++)a.box(side*3.16,y+h,zz+j*.45,.047,1.46,.049,wood)
        a.box(side*3.159,y+h+.17,zz,.049,.053,1.5,wood)
        a.box(side*3.018,y+h+.824,zz,.549,.092,1.747,iron)
      }
    }
    a.box(x,y+5.617,z,5.619,.27,d+.41,iron)
    for(let k=0;k<2;k++){
      const sx=x+(k?1.4:-1.4)
      a.box(sx,y+6.246,z,3.05,.15,d+.44,'#352c50',[0,0,k?-.36:.36])
      for(let j=0;j<24;j++)a.box(sx,y+6.37,z-d/2+j*d/23,3.05,.127,.059,'#50334f',[0,0,k?-.36:.36])
    }
    const dz=z+d/2
    for(let xo of [-1,1]){
      a.box(x+xo,y+4.09,dz,1.368,1.58,.171,iron)
      a.box(x+xo,y+4.09,dz+.096,1.216,1.407,.019,lit,null,true)
      a.box(x+xo,y+4.09,dz+.125,.05,1.412,.05,wood)
    }
    for(let j=0;j<8;j++){
      const zz=start+(j+.5)*d/8
      g.leaves('ivy',side*2.865,floor(0,zz)+1.796,zz,1.054,1.17,1.54)
    }
  }
  // Close the ends of the two side streets with a row of lived-in roofs.
  for(let side of [-1,1])for(let j=-3;j<=3;j++){
    const zz=j*5.7,xx=side*12,h=R(3,11),y=floor(0,zz)
    a.box(xx,y+h*.5-1,zz,5.17,h+2,5.25,'#8d5366')
    a.box(xx,y+h+.1,zz,5.73,.27,5.72,iron)
    for(let k=-1;k<=1;k++){
      a.box(side*9.401,y+h-1.71,zz+k*1.59,.148,1.497,1.289,iron)
      a.box(side*9.314,y+h-1.71,zz+k*1.59,.024,1.26,1.12,lit,null,true)
    }
  }
  upperShops(a,scene,g)
}
function upperShops(a,scene,g){
  const designs=[
    ['夜風堂','#69465e','#405276'],
    ['星屑書店','#633952','#326261'],
    ['夕 茜 珈 琲','#81485a','#ab483e'],
    ['月見パン','#674350','#37676c'],
    ['山の音','#704464','#764150']
  ]
  a.box(0,6.479,15.1,28,.46,2.21,'#916176')
  for(let j=0;j<designs.length;j++){
    const x=5.49*(j-2),[name,wall,awning]=designs[j]
    a.box(x,8,19,5.448,12,5.68,wall)
    a.box(x,14.21,19,5.66,.44,6.17,iron)
    a.box(x,9.897,16.034,5.448,.117,.319,wood)
    for(let i=-1;i<=1;i++){
      const xx=x+i*1.629
      a.box(xx,10.926,16.11,1.462,1.723,.125,iron)
      a.box(xx,10.926,16.018,1.293,1.535,.09,lit,null,true)
      a.box(xx,10.926,15.945,.059,1.571,.067,wood)
      a.box(xx,11.194,15.941,1.374,.047,.069,wood)
      a.box(xx,7.874,16.042,1.553,2.297,.18,iron)
      a.box(xx,7.928,15.934,1.374,1.944,.037,'#ffbb66',null,true)
      for(let k=-1;k<=1;k++)a.box(xx+.416*k,7.934,15.894,.036,1.982,.045,'#723749')
      if(i){
        a.box(xx,7.318,15.799,1.535,.356,.254,wood)
        a.box(xx,8.253,15.892,1.473,.041,.072,wood)
        for(let k=-2;k<=2;k++)a.box(xx+.246*k,7.659,15.839,.151,.25+.09*Math.cos(k*4),.064,k%2?'#b54c37':'#86424a')
      }else{
        a.box(xx,7.028,15.821,1.47,.554,.104,wood)
        a.box(xx+.49,7.766,15.787,.135,.043,.146,lit)
      }
    }
    for(let k=-7;k<=7;k++){
      const xx=x+k*.351,c=k%2?awning:'#f4bd8e'
      a.box(xx,9.015,15.632,.355,.077,1.153,c,[-.341,0,0])
      a.box(xx,8.717,15.081,.355,.24,.065,c)
    }
    a.box(x,9.519,15.994,3.247,.634,.177,iron)
    label(scene,name,x,9.532,15.891,2.979,.529,'#fff6be',awning,Math.PI)
    for(let k of [-1,1]){
      const xx=x+2.196*k
      a.tube(xx,7.054,15.202,.34,.225,.667,wood)
      g.leaves('ivy',xx,7.684,15.226,1.171,1.121)
      a.tube(xx,8.379,15.284,.145,.157,.324,lit,10,null,true)
      a.rod([xx,8.48,15.284],[xx,8.792,15.284],.024,iron)
      if(j===2)glow(scene,xx,8.344,15.098,'#ffaf50',1.847,.83)
    }
  }
  a.line([-8.25,11.258,14.55],[8.25,11.258,14.55],1.435,.023,iron)
  for(let i=0;i<22;i++){
    const t=i/21,x=(t-.5)*16.5,y=11.258-4*1.435*t*(1-t)
    a.ball(x,y-.058,14.55,.077,.097,.079,i%3?'#ffbf6f':'#ffdf9b',0,null,true)
  }
}
function wiring(a,scene){
  const posts=[-15,-6.5,3.3,12.2]
  for(let [j,z] of posts.entries()){
    const x=-2.91,y=floor(0,z)
    a.tube(x,y+4.17,z,.112,.17,8.82,iron)
    for(let h of [6.67,7.94]){
      a.box(x,y+h,z,2.29,.123,.135,iron)
      for(let xi of [-.87,.34,.98]){
        a.tube(x+xi,y+h+.18,z,.06,.096,.25,'#9c776f')
        if(j>0){
          const prev=posts[j-1]
          a.line([x+xi,y+h+.29,z],[x+xi,floor(0,prev)+h+.29,prev],.61+(xi+.9)*.12,.014,iron)
        }
      }
    }
    if(j<3){
      const x2=3.355
      a.tube(x2,y+4.13,z-2.69,.097,.109,8.24,iron)
      for(let k=0;k<3;k++)a.line([x,y+6.64+k*.36,z],[x2,y+6.41+k*.28,z-2.69],.69+k*.12,.016,iron)
    }
  }
  for(let [x,z] of [[1.97,9.3],[-1.92,-.53],[2,-12.55],[-4.14,12.38]]){
    const y=floor(0,z)
    a.tube(x,y+1.898,z,.059,.118,3.81,iron)
    a.tube(x,y+.276,z,.146,.218,.552,iron)
    a.tube(x,y+3.526,z,.248,.174,.637,lit,6,null,true)
    for(let j=0;j<4;j++){
      const u=j*TAU/4
      a.rod([x+Math.sin(u)*.189,y+3.2,z+Math.cos(u)*.189],[x+Math.sin(u)*.26,y+3.842,z+Math.cos(u)*.26],.021,iron)
    }
    a.tube(x,y+3.92,z,.039,.357,.266,iron,6)
    glow(scene,x,y+3.563,z,'#ff9a54',2.41,.81)
  }
}
function mailbox(a,scene){
  a.tube(1.18,4.184,.21,.095,.135,.866,iron)
  a.box(1.18,4.936,.21,.799,.887,.582,'#d03933')
  a.box(1.18,5.407,.21,.88,.096,.639,'#fb704a')
  a.box(1.18,5.19,.514,.543,.073,.039,iron)
  a.box(1.18,5.255,.553,.65,.041,.118,'#ff8c58')
  label(scene,'星の便り',1.18,4.916,.514,.657,.222,'#ffe5b8','#b53235')
  a.box(1.18,4.677,.523,.245,.115,.044,'#f9a368')
}
function flight(scene){
  const plane=group(scene,1.18,5.56,.21)
  const a=new Ink()
  a.tri([0,0,-.53],[-.468,.039,.259],[0,0,.25],'#ffe9bc')
  a.tri([0,0,-.53],[.468,.039,.259],[0,0,.25],'#f8ae8a')
  a.tri([0,0,-.53],[0,-.179,.25],[0,0,.25],'#8f5571')
  a.build(plane)
  const streaks=[]
  for(let i=0;i<3;i++){
    const s=new Ink()
    const l=19+i*4
    s.tri([0,0,0],[l,7.24+i*1.41,-2],[.29,.41,0],['#fffad7','#a6feff','#ffacda'][i])
    s.ball(0,0,0,.245,.251,.242,'#fff5cc',1,null,true)
    const root=group(scene)
    s.build(root,{fog:false})
    glow(root,0,0,0,i===2?'#ff6785':'#ffde9b',4.321,.817)
    streaks.push(root)
  }
  return (t,dt,calm)=>{
    const u=clamp(dt/6,0,1),active=dt>=0&&dt<6&&!calm
    plane.visible=active||dt<0||dt>=6||calm
    plane.position.set(active?1.18-5*u+Math.sin(u*TAU)*1.88:1.18,active?5.665+8.67*u+Math.sin(u*Math.PI)*3:5.59,active?.21-32*u:.21)
    plane.rotation.set(active?.34:.17,active?.31:1.26,active?Math.cos(u*TAU*1.5)*.45:0)
    for(let [i,r] of streaks.entries()){
      const s=calm?.46:(t*.024+.09)%1
      const k=dt>=0&&dt<8&&!calm?dt/8:s
      r.position.set(22-43*k+i*2.1,27-18*k-i*.92,-49)
      r.visible=i===0||dt>=0&&dt<8
      r.scale.setScalar((i===0?.92:.71)*Math.min(1,Math.max(0,(1-k)*6)))
    }
  }
}
export const dusk={
  focus:[.26,7.35,-15],id:'dusk',name:'星渡长阶',time:'18:36',action:'放飞纸飞机',stamp:'晚霞',pin:'星信邮筒',
  description:'三道星光越过屋顶，带着一封不必写地址的信。',
  ref:'《你的名字。》 · 黄昏与城市长阶',
  start:[-.18,10.78,.014,-.072],
  bounds:[-7.24,7.24,-17.37,13.49],
  allowed(x,z){
    if(Math.abs(x)<1.995)return true
    if(z>8.41)return true
    if(Math.abs(x)>6.079)return false
    return z<-11.41||z> -1.612&&z<.615
  },
  obstacles:[[.766,1.604,-.136,.575],[1.78,2.18,9.1,9.51],[-2.056,-1.72,-.757,-.307],[1.886,2.15,-12.7,-12.31],[-4.37,-3.95,12.19,12.54],[-4.86,-4.16,8.8,9.6],[4.29,4.99,10,10.84],[-3.223,-2.574,-15.3,-14.73],[-3.213,-2.72,12,12.48]],
  floor,point:[1.18,5.988,.21],reach:3.11,
  build(scene,low){
    scene.fog=new T.FogExp2('#ee9291',.0136)
    const R=random(64),a=new Ink([-.54,.53,-.9],'#67517d'),g=new Grove()
    const sky=atmosphere(scene,'dusk',low)
    city(a,R,low);houses(a,R,scene,g);lanes(a,R);wiring(a,scene);mailbox(a,scene)
    spire(a,scene,7.6,-45,-2,1.031)
    for(let [x,z,h,w] of [[-4.57,9.13,6.15,6.24],[4.65,10.36,6.4,5.3],[-6.99,-1.16,6.29,5.8],[6.841,-12.51,7.34,5.37],[-6.83,-12.155,6.2,4.81]]){
      g.tree(a,'sakura',x,floor(0,z),z,h,w,wood)
    }
    for(let i=0;i<130;i++){
      const x=R(-2.16,2.16),z=R(8.01,13.9)
      a.disc(x,6.738,z,.047,.023,R()>.5?'#ffb29c':'#d87277',5)
    }
    for(let [side,z] of [[-1,6.2],[1,5.87],[-1,-5.231],[1,-6.936]]){
      const y=floor(0,z)-1.9
      const start=[4.97*side,y+6.65,z],mid=[2.93*side,y+6.211,z+.31],end=[1.14*side,y+5.623,z-.064]
      a.rod(start,mid,.166,wood,7,.077);a.rod(mid,end,.081,wood,7,.027)
      for(let j=0;j<8;j++){
        const u=j/7,dx=1.31+u*2.342
        g.leaves('sakura',side*dx,y+5.85+.443*u+R(-.367,.368),z+R(-.739,.61),R(1.551,2.59),R(1.22,1.992))
      }
    }
    g.build(scene);a.build(scene)
    const petals=drift(scene,R,low?76:170,'#ffc8a9',.069,[-6,6,-11,12,1,15],true)
    const fly=flight(scene)
    let start=Infinity
    return {fire(t){start=t},update(t,calm){
      sky(calm?0:t);petals(t,calm);fly(t,t-start,calm)
    }}
  }
}
