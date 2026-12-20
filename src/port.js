import * as T from 'three'
import {Ink,random,clamp,TAU,group,glow,label} from './art.js'
import {Grove,drift} from './garden.js'
import {atmosphere} from './sky.js'

const cream='#ffebbd',white='#fff9dd',umber='#794338',shadow='#8d5660',red='#e85339',coral='#ed8557'
const jade='#237476',dark='#163d4b',mint='#61bcaa',honey='#f6b43f',blue='#31617a',metal='#304957'
const stone='#b79580',warm='#e9c38d',loaf='#f6ac4a',tan='#ba6b32',sun='#fffaaa'
const seaLight=[-.6,.83,.52],shade='#ab93b2'
const floor=(_,z)=>clamp((z+.7)/6.3,0,1)*1.76
const pick=(R,items)=>items[Math.floor(R(0,items.length))]

// A single continuous slope under all street paving. Window shapes are batched,
// including the sash and shutters, to keep the village inexpensive on phones.
function street(a,R,low){
  const p=(x,z,h=0)=>[x,floor(x,z)+h,z]
  const strip=(l,r,f,b,c,h=0)=>a.quad(p(l,b,h),p(r,b,h),p(r,f,h),p(l,f,h),c)
  for(const [f,b] of [[-6.82,-.7],[-.7,5.6],[5.6,20.8]]){
    strip(-12,12,f,b,'#c9a38a')
    const n=Math.ceil((b-f)/(low?.58:.447)),d=(b-f)/n
    for(let j=0;j<n;j++){
      const z=f+j*d
      const scale=low?1.09:.912
      for(let i=-12;i<12;i++){
        const x=i*scale+(j%2)*scale*.523
        if((x<-5||x>5)&&z>2.2)continue
        const cool=(z>9.3&&x>2.76+(z-9.3)*-.69)||(z>4.6&&z<8.62&&x<-.41-(z-4.6)*.143)
        const palette=cool?['#cba28a','#cc9e85','#d2a993','#c59b86']:['#ecc692','#e6bf8d','#f2cd9e','#e7c094','#f7d29f']
        strip(x+.01,x+scale-.01,z+.009,z+d-.009,pick(R,palette),.009)
        if(R()<.215)strip(x+.18,x+.39,z+.089,z+.112,cool?'#b5907e':'#d3ab81',.012)
      }
    }
    for(const x of [-1.396,2.31]){
      strip(x-.066,x+.066,f,b,'#a07864',.016)
      strip(x-.039,x+.039,f,b,'#fbe2b4',.022)
    }
  }
  a.box(0,-1.5,7.01,24,2.991,27.7,stone)
  a.box(0,.781,13.2,23.98,1.94,15.1,stone)
  for(let i=-12;i<12;i++){
    a.box(i+.49,-.101,-6.834,.974,.251,.445,cream)
    a.box(i+.49,-.54,-6.827,.977,.597,.18,stone)
  }
  for(let s of [-1,1]){
    for(const [f,b] of [[-6.82,-.7],[-.7,5.6],[5.6,20.8]]){
      const l=s*11.95
      a.quad(p(l,f),p(l,b),[l,-1.7,b],[l,-1.7,f],stone)
    }
  }
  for(let n=0;n<23;n++){
    const z=-7.125-n*.381
    a.box(2,-.112,z,3.876,.234,.366,pick(R,['#ae7148','#d39763','#be8254','#c58b58','#d29e65']))
    for(const x of [.355,3.645]){
      a.disc(x,.008,z,.04,.04,'#80564a',6)
      if(n%5===0||n===22){
        const l=x<2?.128:3.872
        a.tube(l,-.437,z,.148,.162,1.933,umber,9)
        for(let k=0;k<3;k++)a.tube(l,.317+k*.049,z,.168,.168,.035,warm,9)
        a.tube(l,.518,z,.149,.149,.103,'#e9ab6e',9)
      }
    }
  }
  for(const x of [.49,3.51])a.box(x,-.33,-11.26,.183,.31,8.97,umber)
  for(let x of [-10,-7.5,-5,-2.5,0,4,6.5,9,11.5]){
    a.tube(x,.368,-6.58,.117,.139,.726,metal,8)
    a.tube(x,.764,-6.58,.149,.149,.097,honey,9)
    if(x!==0&&x!==11.5)a.line([x,.558,-6.58],[x+2.5,.558,-6.58],.29,.026,blue,7)
  }
}

function casement(a,x,y,z,side,w,h,color,floral=false){
  const P=(u,v,d)=>side?[x+side*d,y+v,z+u]:[x+u,y+v,z+d]
  function rect(cx,cy,d,width,height,c){
    a.quad(P(cx-width/2,cy-height/2,d),P(cx+width/2,cy-height/2,d),
      P(cx+width/2,cy+height/2,d),P(cx-width/2,cy+height/2,d),c)
  }
  rect(0,0,.022,w+.169,h+.214,cream)
  rect(0,0,.03,w,h,dark);rect(0,h*.225,.043,w*.9,h*.437,'#436e82')
  rect(0,0,.049,.061,h,cream);rect(0,.091,.049,w,.061,cream)
  for(let s of [-1,1]){
    rect(s*w*.777,0,.061,w*.401,h+.051,color)
    for(let k=-2;k<=2;k++)rect(s*w*.777,k*h*.17,.078,w*.33,.041,dark)
  }
  const width=w*(floral?1.35:1.21)
  a.box(...P(0,-h*.5-.099,.1),side?.26:width,.137,side?width:.26,floral?umber:cream)
  if(floral)for(let i=-3;i<=3;i++){
    a.ball(...P(i*w*.166,-h*.5+.014,.229),.149,.139,.164,'#50914a')
    a.ball(...P(i*w*.166,-h*.5+.096,.318),.078,.073,.084,i%2?red:honey)
  }
}

function house(a,x,z,w,d,y,h,color,roof,trim,face=0,shop=false){
  const top=y+h,bottom=Math.min(-.38,y-.125)
  a.box(x,(top+bottom)*.5,z,w,top-bottom,d,color)
  const flank=x+face*w*.5,front=z+d/2
  a.box(x,top-.02,z,w+.274,.212,d+.256,cream)
  a.box(x,y+.322,z,w+.126,.67,d+.125,stone)
  a.box(x,y+3.32,z,w+.145,.144,d+.143,cream)
  const half=w*.5+.32,rise=Math.min(2.25,half*.636)
  const ridge=top+rise,angle=Math.atan(rise/half)
  for(let s of [-1,1]){
    const edge=x+s*half
    a.box((edge+x)*.5,top+rise*.5,z,Math.hypot(half,rise)+.12,.177,d+.68,roof,[0,0,-s*angle])
    a.box(edge,top-.061,z,.232,.233,d+.657,umber)
    a.tri([x-half,top,z+s*d*.5],[x+half,top,z+s*d*.5],[x,ridge,z+s*d*.5],color)
    a.rod([edge,top,front+.35],[x,ridge,front+.35],.099,coral,6)
    for(let j=1;j<=3;j++){
      const t=j/4
      a.box(edge-s*half*t,top+rise*t+.096,z,.061,.061,d+.56,red)
    }
  }
  a.box(x,ridge+.02,z,.215,.224,d+.78,coral)
  a.box(x+w*.215,ridge+.065,z-d*.275,.62,1.753,.546,'#be6640')
  a.box(x+w*.215,ridge+.887,z-d*.275,.772,.147,.666,cream)
  for(let level=0;level<3;level++){
    const py=1.79+level*2.84
    if(py>h-.78||(!level&&shop))continue
    const u=face?d:w,n=Math.max(1,Math.floor(u/2.45))
    for(let k=0;k<n;k++){
      const off=(k+.5)*u/n-u*.5
      casement(a,face?flank:x+off,y+py,face?z+off:front,face,1.017,1.576,trim,level===1&&k%2===0)
    }
    if(face&&front<14)casement(a,x,y+py,front,0,1.12,1.546,trim,level===1)
  }
  if(!face)a.ball(x,top+rise*.42,front+.055,.298,.298,.093,blue,1)
}

function pot(a,g,x,y,z,scale,flower=true){
  const s=scale
  a.tube(x,y+.291*s,z,.332*s,.221*s,.582*s,'#b85937',10)
  a.tube(x,y+.535*s,z,.369*s,.369*s,.122*s,'#f18a4d',10)
  g.leaves('ocean',x,y+.776*s,z,1.016*s,.84*s)
  if(flower)for(let i=0;i<7;i++){
    const u=x+.313*s*Math.cos(i*2.391),v=z+.267*s*Math.sin(i*2.391)
    a.ball(u,y+(.924+.138*Math.sin(i*1.37))*s,v,.098*s,.106*s,.107*s,i%2?honey:red)
  }
}
function lamp(a,scene,x,y,z){
  a.tube(x,y+.214,z,.194,.285,.434,metal,8)
  a.tube(x,y+1.53,z,.058,.106,2.937,metal,8)
  a.tube(x,y+2.76,z,.238,.12,.166,metal,6)
  a.tube(x,y+3.109,z,.299,.197,.55,'#ffdf8b',6,null,true)
  for(let i=0;i<6;i++){
    const c=Math.sin(TAU*i/6),s=Math.cos(TAU*i/6)
    a.rod([x+.197*c,y+2.835,z+.197*s],[x+.302*c,y+3.38,z+.302*s],.021,metal,4)
  }
  a.tube(x,y+3.55,z,.054,.382,.354,metal,6)
  a.ball(x,y+3.789,z,.072,.124,.076,honey)
  glow(scene,x,y+3.19,z,'#ffdf8a',1.43,.29)
}

function baguette(a,x,y,z,s=1,lean=0){
  a.ball(x,y,z,.12*s,.416*s,.126*s,'#bd642d',1,[.105,0,lean])
  a.ball(x,y+.018*s,z+.008*s,.109*s,.401*s,.124*s,loaf,1,[.105,0,lean])
  for(const v of [-.157,0,.157]){
    a.box(x-Math.sin(lean)*v*s,y+Math.cos(lean)*v*s,z+s*(.128+.109*v),
      .136*s,.034*s,.031*s,cream,[0,0,lean-.312])
  }
}
function parcel(a,x,y,z){
  a.box(x,y+.211,z,.729,.371,.563,'#e6b962')
  a.box(x,y+.412,z,.732,.067,.568,'#fbe3aa')
  a.box(x,y+.219,z,.096,.463,.581,red)
  a.box(x,y+.22,z,.738,.464,.081,red)
  for(const s of [-1,1])a.ball(x+s*.082,y+.502,z,.111,.046,.067,red,1,[0,0,.391*s])
  baguette(a,x-.239,y+.583,z-.098,.737,.173)
  baguette(a,x-.06,y+.62,z-.11,.833,-.12)
}
function bakery(a,g,scene){
  const y=1.76,z=6.16
  house(a,-5.21,3.61,6.44,5.1,y,6.58,'#ffce81','#bc4930',jade,0,true)
  const opening=(x,w,h,c)=>{
    a.box(x,y+h*.5,z+.071,w+.241,h+.222,.159,umber)
    a.box(x,y+h*.5,z+.166,w,h,.091,c,null,true)
  }
  opening(-7.104,1.59,2.826,jade)
  a.box(-7.104,y+1.829,z+.222,1.221,1.408,.057,'#ffdb72',null,true)
  for(let u of [-.618,0,.618])a.box(-7.104+u,y+1.823,z+.257,.064,1.52,.05,jade)
  a.box(-7.104,y+1.795,z+.258,1.33,.065,.048,jade)
  a.ball(-6.519,y+.893,z+.31,.092,.092,.092,honey,1)
  opening(-4.126,3.511,2.423,'#f9b951')
  for(let k=0;k<3;k++){
    const h=y+.527+k*.566
    a.box(-4.127,h-.126,z+.32,3.555,.113,.423,umber)
    for(let j=0;j<8;j++){
      const x=-5.625+j*.429
      if(k===2)baguette(a,x,h+.122,z+.32,.676,.37)
      else{
        a.ball(x,h+.047,z+.318,.199,.151,.169,k?tan:loaf,1)
        a.box(x,h+.133,z+.427,.139,.061,.064,'#ffdf88',[0,0,-.19])
      }
    }
  }
  for(const x of [-5.91,-4.658,-3.509,-2.337])a.box(x,y+1.27,z+.591,.125,2.56,.146,umber)
  a.box(-4.123,y+2.55,z+.38,3.779,.225,.608,umber)
  for(let i=0;i<19;i++){
    const x=-8.337+i*.382,c=i%2?white:red
    a.box(x,y+2.998,z+.801,.384,.135,1.903,c,[.315,0,0])
    a.box(x,y+2.627,z+1.66,.382,.23,.089,c)
    a.ball(x,y+2.525,z+1.66,.19,.089,.053,c,1)
  }
  for(let x of [-8.242,-1.76]){
    a.rod([x,y+1.707,z+.131],[x,y+2.736,z+1.656],.036,metal,6)
  }
  // Painted enamel sign, baked from our own type and wheat motifs.
  a.box(-4.83,y+3.68,z+.179,3.631,.735,.208,umber)
  label(scene,'麦　浪　面　包',-4.83,y+3.684,z+.296,3.436,.595,cream,jade)
  a.rod([-2.724,y+4.42,z+.25],[-.61,y+4.42,z+.29],.071,metal)
  a.rod([-2.753,y+3.65,z+.256],[-1.651,y+4.416,z+.259],.055,metal)
  for(let s of [-1,1])a.rod([-1.208+s*.29,y+4.426,z+.285],[-1.208+s*.29,y+3.878,z+.285],.027,metal)
  a.tube(-1.208,y+3.552,z+.291,.658,.658,.171,umber,26,[Math.PI/2,0,0])
  a.tube(-1.208,y+3.552,z+.394,.593,.593,.058,cream,26,[Math.PI/2,0,0])
  a.ball(-1.208,y+3.523,z+.444,.444,.215,.108,tan,2,[0,0,.208])
  for(let k=-1;k<=1;k++)a.box(-1.208+k*.185,y+3.562+k*.038,z+.55,.064,.191,.023,cream,[0,0,.47])
  // A counter wraps around the corner, with a removable order for the boat.
  a.box(-3.188,y+.503,7.266,3.763,1.009,.875,jade)
  for(let j=0;j<12;j++)a.box(-4.891+j*.308,y+.48,7.708,.266,.781,.059,mint)
  a.box(-3.19,y+1.018,7.266,3.94,.146,1.053,umber)
  for(let k=0;k<2;k++){
    const x=-4.501+k*1.002
    a.tube(x,y+1.273,7.293,.421,.317,.376,tan,12)
    for(let j=0;j<3;j++)a.tube(x,y+1.226+j*.095,7.293,.391+.026*j,.391+.026*j,.039,loaf,12)
    for(let j=-1;j<=1;j++)baguette(a,x+j*.215,y+1.569+.067*Math.cos(j),7.285,.981,-j*.25)
  }
  const order=group(scene,-1.884,y+1.094,7.245),b=new Ink(seaLight,shade)
  parcel(b,0,0,0);b.build(order)
  glow(order,.06,.512,.07,'#ffdb6f',1.348,.536)
  for(let x of [-7.763,-5.654,-1.06])pot(a,g,x,y,x===-5.654?7.04:8.121,x===-1.06?.767:1.07)
  a.box(-5.768,y+.716,7.772,.997,1.218,.129,umber,[.139,0,0])
  label(scene,'本日焼きたて',-5.768,y+1.051,7.893,.89,.174,cream,'#30564e')
  label(scene,'パン',-5.768,y+.692,7.897,.89,.467,white,'#30564e')
  return order
}

function cafe(a,g,x,y,z,cloth){
  a.disc(x+.196,y+.023,z-.124,1.528,1.248,'#bf9380',12)
  a.tube(x,y+.451,z,.09,.153,.839,metal,8)
  a.tube(x,y+.886,z,.773,.747,.108,cream,12)
  a.tube(x,y+1.714,z,.035,.035,1.84,metal,8)
  for(let i=0;i<12;i++){
    const p=j=>[x+1.551*Math.sin(TAU*j/12),y+2.479,z+1.551*Math.cos(TAU*j/12)]
    const u=p(i),v=p(i+1),color=i%2?cloth:white
    a.tri([x,y+3.084,z],u,v,color)
    a.quad(u,v,[v[0],v[1]-.147,v[2]],[u[0],u[1]-.147,u[2]],color)
  }
  a.ball(x,y+3.101,z,.08,.147,.08,honey)
  for(let s of [-1,1]){
    a.box(x,y+.508,z+1.046*s,.629,.116,.611,umber)
    for(let u of [-1,1]){
      a.box(x+u*.247,y+.57,z+1.303*s,.072,1.158,.075,umber)
      a.box(x+u*.247,y+.21,z+.81*s,.072,.571,.075,umber)
    }
    a.box(x,y+.965,z+1.326*s,.563,.271,.067,cloth)
  }
  pot(a,g,x+.407,y+.939,z,.39)
}

function clockTower(a,scene){
  const x=5.72,z=-2.731
  a.box(x,4.982,z,3.116,9.989,3.108,'#ffcb8b')
  a.box(x,.796,z,3.228,1.637,3.226,'#cd7c54')
  for(const h of [1.598,5.591,6.731,9.501])a.box(x,h,z,3.395,.223,3.393,cream)
  for(let s of [-1,1]){
    for(let k=0;k<4;k++)a.box(x+s*1.438,2.107+k*.94,z+1.57,.389,.446,.186,cream)
    casement(a,x+s*.626,3.928,z+1.563,0,.54,1.852,jade)
    for(let j=0;j<2;j++)casement(a,x+s*1.572,4.14+3.871*j,z,s,1.036,1.624,jade)
  }
  const cy=8.108,cz=z+1.656
  for(let [r,depth,col] of [[1.234,0,umber],[1.146,.082,honey],[1.063,.153,cream]]){
    a.tube(x,cy,cz+depth,r,r,.149,col,40,[Math.PI/2,0,0])
  }
  for(let k=0;k<12;k++){
    const q=TAU*k/12
    a.box(x+.888*Math.sin(q),cy+.888*Math.cos(q),cz+.24,.056,k%3?.124:.234,.059,metal,[0,0,-q])
  }
  const hands=[]
  for(let n=0;n<2;n++){
    const arm=group(scene,x,cy,cz+.31+n*.057),i=new Ink(),len=n?.775:.537
    i.box(0,len*.382,0,n?.063:.091,len+.183,.05,dark)
    i.ball(0,0,0,.1,.1,.061,red)
    i.build(arm);hands.push(arm)
  }
  a.tube(x,9.897,z,1.351,2.673,.639,jade,8)
  a.tube(x,10.423,z,.935,1.247,.758,'#f3b466',8)
  for(let i=0;i<8;i++){
    const q=TAU*i/8
    a.tube(x+Math.sin(q)*1.038,11.61,z+Math.cos(q)*1.038,.109,.117,2.033,cream,7)
  }
  a.tube(x,11.646,z,.32,.697,.82,tan,12)
  a.ball(x,11.16,z,.154,.155,.158,metal)
  a.tube(x,12.53,z,1.391,1.392,.197,blue,12)
  a.ball(x,12.688,z,1.372,1.454,1.372,jade,2)
  a.tube(x,14.438,z,.049,.632,1.864,mint,12)
  a.ball(x,15.392,z,.22,.22,.22,honey,1)
  a.tri([x,15.36,z],[x+1.364,15.067,z],[x,14.8,z],red)
  return time=>{
    hands[0].rotation.z=-TAU*(16+52/60+time/3600)/12
    hands[1].rotation.z=-TAU*(52+time/60)/60
  }
}

function cutter(scene){
  const hull=group(scene),a=new Ink(seaLight,shade)
  const ribs=[[-3.346,.03,.622],[-2.314,.893,.27],[-1.431,1.043,.114],[-.333,1.132,0],[1.378,1.14,.018],[2.486,.933,.152],[2.792,.742,.166]]
  const decks=[[.131,-.943,umber],[.743,-.771,red],[.968,-.419,dark],[1,-.079,jade],[1,.082,cream],[1,.166,'#ae693f']]
  const at=(j,k,s)=>{
    const [z,w,h]=ribs[j],[width,y]=decks[k]
    return [s*w*width,y+h*(.195+.805*k/5),z]
  }
  for(let j=0;j<ribs.length-1;j++){
    for(const s of [-1,1]){
      for(let k=0;k<decks.length-1;k++)a.quad(at(j,k,s),at(j+1,k,s),at(j+1,k+1,s),at(j,k+1,s),decks[k][2])
      a.rod(at(j,5,s),at(j+1,5,s),.063,umber,6)
    }
    a.quad(at(j,5,1),at(j,5,-1),at(j+1,5,-1),at(j+1,5,1),warm)
  }
  for(let k=0;k<5;k++)a.quad(at(6,k,1),at(6,k,-1),at(6,k+1,-1),at(6,k+1,1),decks[k][2])
  a.box(0,.492,1.636,1.524,.707,1.573,cream)
  a.box(0,.772,1.636,1.552,.353,1.599,blue)
  a.box(0,1.02,1.636,1.756,.173,1.771,coral)
  for(let k=-1;k<=1;k++)a.box(0,.728,1.666+k*.725,1.59,.427,.088,umber)
  for(let s of [-1,1]){
    for(let k=0;k<2;k++){
      const x=s*1.106,z=1.684-k*3.048
      a.tube(x,-.055,z,.171,.167,.664,cream,9)
      a.tube(x,-.055,z,.175,.175,.137,red,9)
    }
    a.line([s*.931,.316,-1.518],[0,6.707,-.843],.081,.019,umber,9)
  }
  a.tube(0,3.607,-.843,.048,.105,6.951,umber,9)
  a.ball(0,7.068,-.843,.095,.095,.095,honey,1)
  a.line([0,6.847,-.84],[0,.746,-3.356],.05,.016,umber,9)
  a.rod([0,1.531,-.822],[.391,1.574,2.377],.059,umber)
  a.tri([0,6.505,-.85],[0,7.013,-.85],[.07,6.906,.612],red)
  a.build(hull)
  // The folded mainsail opens around the boom. Its curved sewn panels create
  // the silhouette in both renderers, with no textures or external boat model.
  const canvasSail=group(hull,0,1.604,-.843),cloth=new Ink(seaLight,shade)
  const panel=(t,v,s)=>{
    const d=s*(s===1?3.035:2.303)*(1-t)*v
    return [.137*d-.556*Math.sin(v*Math.PI)*(1-t),4.814*t+.012*d,d+s*.087]
  }
  for(let side of [-1,1])for(let k=0;k<9;k++){
    const t=k/9,b=(k+1)/9
    for(let j=0;j<7;j++){
      const u=j/7,v=(j+1)/7
      const color=k===1||k===7?(side===1?red:coral):j===0||j===6?'#f3c488':j<4?white:cream
      cloth.quad(panel(t,u,side),panel(t,v,side),panel(b,v,side),panel(b,u,side),color)
    }
  }
  cloth.build(canvasSail)
  const cargo=group(hull,-.54,.192,.299),bread=new Ink(seaLight,shade)
  parcel(bread,0,0,0);bread.build(cargo)
  const beam=glow(cargo,0,.553,0,'#ffd470',1.5,.39)
  const wake=group(hull),splash=new Ink(),R=random(105)
  for(let j=0;j<76;j++){
    const z=R(-2.4,5.8),x=(j%2?1:-1)*(.927+.126*(z+2.47)+R(-.242,.334))
    splash.disc(x,-.632,z,R(.032,.116),R(.106,.378),j%3?'#a1f6eb':white,5)
  }
  splash.build(wake)
  return (t,calm,age)=>{
    const delivered=age>=0,wind=calm?0:t
    cargo.visible=delivered
    beam.material.opacity=.43+.212*Math.sin(wind*3)
    const sail=delivered?(calm?1:clamp((age-.32)/2,0,1)):0
    canvasSail.scale.y=.065+.935*sail
    canvasSail.rotation.y=.093*Math.sin(wind*1.13)
    const u=calm?(delivered?.76:0):clamp((age-1.713)/10.22,0,1),out=u*u*(3-2*u)
    hull.position.set(5.298+out*2.94,-.213+.047*Math.sin(wind*1.75),-11.792-out*9.94)
    hull.rotation.set(.017*Math.sin(wind*1.16),-.472*out,.034*Math.sin(wind*1.417))
    wake.visible=u>.03&&u<.992
    wake.position.y=.06-.027*Math.sin(wind*1.67)
  }
}

function distantCoast(a,R,low){
  for(let i=0;i<(low?31:51);i++){
    const q=R(0,TAU),x=66*Math.sin(q),z=63*Math.cos(q)
    if(z<0&&Math.abs(x)<17)continue
    const h=R(3.2,14)
    a.ball(x,-1.1,z,R(8,19),h,R(8,17),pick(R,['#637e8e','#859aa3','#5e8287']),1)
    if(i%3===0){
      const cx=x*.791,cz=z*.791
      a.ball(cx,-.93,cz,13.762,3.432,6.27,'#3b8181',1)
      for(let k=0;k<7;k++){
        const dx=k*2.82-8.46,hy=R(3.7,5.97)+h*.091
        const az=cz+Math.sin(k)*1.2
        a.box(cx+dx,hy*.5-.79,az,2.71,hy,2.7,k%3?cream:'#f3bc8a')
        a.tube(cx+dx,hy-.066,az,.066,2.311,1.619,k%2?'#b84331':'#d97340',4,[0,Math.PI/4,0])
        if(!low){
          for(let s of [-1,1])a.box(cx+dx+s*.582,hy-1.801,az,.639,.841,2.734,blue)
        }
      }
    }
  }
  for(const [x,z,s] of [[-13.66,-30,1],[18,-35,.7],[2,-59,.42],[-22,-12,.806],[-10,-51,.5]]){
    a.ball(x,-.708,z,4.048*s,.988*s,1.788*s,jade,1)
    a.tube(x,.917*s-.75,z,.057,.079,4.825*s,umber,7)
    a.tri([x,-.223,z],[x,3.898*s,z],[x+2.718*s,-.184,z],cream)
    a.tri([x-.13,.105,z],[x-.13,3.477*s,z],[x-2.379*s,.105,z],white)
  }
  const x=-8.47,z=-32.221
  for(let k=0;k<11;k++)a.ball(x+R(-4.6,4.3),-.64,z+R(-2.2,2.3),R(1.35,2.7),R(.83,2.28),R(1.88,2.054),'#557284')
  for(let k=0;k<5;k++)a.tube(x,1.531+k*1.165,z,1.438-k*.136,1.577-k*.136,1.193,k%2?red:cream,15)
  a.tube(x,6.915,z,1.428,1.433,.263,dark,14)
  a.tube(x,7.642,z,.836,.836,1.389,sun,12,null,true)
  for(let i=0;i<6;i++)a.tube(x+.83*Math.sin(i*TAU/6),7.68,z+.83*Math.cos(i*TAU/6),.05,.061,1.48,blue,6)
  a.tube(x,8.756,z,.057,1.321,1.087,red,14)
}

function gulls(scene){
  const flock=[]
  for(let j=0;j<5;j++){
    const node=group(scene),a=new Ink()
    a.ball(0,0,0,.33,.095,.124,white,1)
    for(let s of [-1,1]){
      a.tri([-.16,0,0],[.273,.036,0],[.107,.337,s*.619],white)
      a.tri([-.133,.207,s*.43],[.107,.337,s*.619],[-.229,.14,s*1.019],cream)
      a.tri([.095,.338,s*.619],[-.227,.14,s*1.019],[-.231,.052,s*1.188],metal)
    }
    a.build(node);flock.push(node)
  }
  return t=>flock.forEach((node,i)=>{
    const phase=t*.153+1.132*i
    node.position.set(14.91*Math.sin(phase),4.527+i*.65+.64*Math.sin(t*.684+i),-15.47+5.44*Math.cos(phase))
    node.rotation.set(.21*Math.sin(phase),phase,.11*Math.sin(phase*3))
    node.scale.y=.552+.444*Math.sin(t*3.426+i)
  })
}

function village(a,g,scene,R,low){
  house(a,-7.51,13.471,5.821,6.648,1.76,8.632,'#ffa76e','#b04f3e',blue,1)
  house(a,6.985,12.941,6.183,7.461,1.76,6.441,'#ffe5ad','#cd5b3c',jade,-1)
  house(a,7.27,5.567,5.746,6.874,1.68,7.086,'#ed9f88','#b74434',blue,-1)
  house(a,-8.084,-2.331,4.496,5.996,0,5.91,'#f9a360','#d65637',jade,1)
  house(a,10.263,-1.94,3.864,6.833,0,7.59,'#ffe4b1','#bd5940',blue,-1)
  house(a,-1.976,19.406,6.401,3.684,1.76,6.124,'#f7ceb1','#c6533a',blue)
  house(a,4.631,19.455,6.49,3.68,1.76,7.427,'#e5a861','#b34b3d',mint)
  for(const x of [-3.488,-.466,3.241,5.957])for(const y of [3.52,6.387]){
    const pane=group(scene,x,y,17.505),ink=new Ink(seaLight,shade)
    casement(ink,0,0,0,0,1.034,1.511,jade,y>4)
    ink.build(pane);pane.rotation.y=Math.PI
  }
  cafe(a,g,-3.263,0,-2.599,red)
  cafe(a,g,2.48,1.76,11.516,jade)
  cafe(a,g,-2.452,1.76,14.929,coral)
  for(let [x,z,h,w] of [[-5.446,-5.427,4.151,4.189],[3.251,8.382,5.692,4.362],[8.439,-5.688,4.469,4.184],[-4.093,11.039,5.36,4.525],[2.19,16.538,5.377,4.67],[-9.377,7.864,5.12,4.713]]){
    const y=floor(x,z)
    a.disc(x,y+.017,z,.796,.67,'#936c5f')
    g.tree(a,'ocean',x,y,z,h,w,umber)
  }
  for(const [x,z] of [[3.361,5.873],[-1.952,.868],[3.649,-5.913],[-3.658,12.825]]){
    lamp(a,scene,x,floor(x,z),z)
  }
  for(const [x,z] of [[3.513,13.311],[3.784,9.462],[-4.293,1.081],[-1.934,1.357],[3.781,-1.149],[-6.755,-5.992],[3.304,6.393]]){
    pot(a,g,x,floor(x,z),z,R(.831,1.292))
  }
  for(let n=0;n<3;n++){
    const z=[10.173,3.876,15.952][n],u=n===1?-2.134:-4.69,v=n===1?4.47:4.02
    const y=floor(0,z)+[4.88,6.817,4.776][n]
    a.line([u,y,z],[v,y+.412,z+.864],1.016,.018,umber,18)
    const at=t=>[u+(v-u)*t,y+.412*t-t*(1-t)*4.064,z+.864*t]
    for(let i=0;i<14;i++){
      const t=i/14
      const [x,e,r]=at(t+.043)
      a.tri(at(t+.006),at(t+.061),[x+.046,e-.54,r+.202],[red,white,honey,jade,cream][(i+n)%5])
    }
  }
  // Crates, fruit stalls and rope around the harbour square.
  for(const [x,z] of [[-4.743,-4.789],[5.59,-5.366],[-7.692,-5.784],[3.498,14.768]]){
    const y=floor(x,z)
    for(let l=0;l<2;l++){
      const h=y+l*.597
      a.box(x,h+.281,z,1.112,.548,.885,tan)
      for(let k=0;k<3;k++)a.box(x,h+.184+k*.158,z,1.135,.118,.926,warm)
    }
    if(!low)for(let j=0;j<12;j++)a.ball(x+(j%4-1.5)*.227,y+1.181,z+(Math.floor(j/4)-1)*.212,.116,.114,.115,j%3?honey:red,1)
  }
  for(let j=0;j<5;j++)a.tube(.74,.119+.066*j,-14.743,.331,.331,.056,tan,11)
  a.box(3.254,.349,-11.541,.674,.721,.925,jade)
  a.box(3.254,.763,-11.541,.76,.133,.994,cream)
  label(scene,'寄 船',3.26,.446,-11.065,.654,.274,cream,jade)
  distantCoast(a,R,low)
}
const pier={action:'送面包上船',point:[3.24,1.886,-11.54],pin:'白帆号',reach:3.36,focus:[5.645,1.84,-13.219]}
const obstacles=[
  [-11,-1.927,1.018,6.481],[-5.246,-1.154,6.557,7.857],[-1.359,-.765,7.857,8.381],
  [-6.318,-5.026,6.429,7.97],[-8.204,-7.292,7.677,8.558],
  [-11,-4.493,10.065,17.158],[3.762,11,9.127,17.423],[4.276,11,2.041,9.32],
  [-11,-5.748,-5.398,.792],[8.222,11,-5.524,1.618],[4.012,7.406,-4.442,-1.021],
  [-4.151,-2.366,-4.116,-1.082],[1.616,3.373,10.065,13.063],[-3.363,-1.542,13.47,16.462],
  [-8.335,-4.113,-6.414,-4.226],[4.998,6.185,-5.912,-4.848],[2.993,4.09,14.214,15.35],
  [2.824,3.782,-12.096,-11.016],[.159,1.135,-15.153,-14.337],
  ...[[-9.377,7.864],[-4.093,11.039],[3.251,8.382],[8.439,-5.688],[2.19,16.538],[3.361,5.873],[-1.952,.868],[3.649,-5.913],[-3.658,12.825],[3.513,13.311],[3.784,9.462],[-4.293,1.081],[-1.934,1.357],[3.781,-1.149],[3.304,6.393]].map(([x,z])=>[x-.337,x+.337,z-.331,z+.331])
]
export const port={
  id:'port',name:'麦香海港',time:'16:52',stamp:'麦穗',pin:'面包铺',action:'领取面包',next:pier,
  description:'白帆乘着晚风，带走了一袋刚出炉的面包。',
  ref:'《魔女宅急便》 · 海港街道与面包店',
  start:[.19,13.861,-.057,.057],point:[-1.886,4.09,7.263],reach:3.681,focus:[1.561,1.769,-10.734],
  bounds:[-8.39,7.964,-15.377,17.172],obstacles,floor,
  allowed:(x,z)=>z>=-6.255||(x>.44&&x<3.56),
  build(scene,low,resume=false){
    const a=new Ink(seaLight,shade),g=new Grove(324),R=random(1034)
    scene.fog=new T.FogExp2('#ffe2bf',.0164)
    const sky=atmosphere(scene,'port',low)
    street(a,R,low)
    village(a,g,scene,R,low)
    const order=bakery(a,g,scene)
    const clock=clockTower(a,scene),birds=gulls(scene),ship=cutter(scene)
    const motes=drift(scene,R,low?23:73,'#fff0af',.039,[-6,6,-6,15,.63,8])
    a.build(scene);g.build(scene)
    let carrying=resume,sailed=-Infinity
    return {
      get next(){return carrying?pier:null},
      fire(t){
        if(!carrying){
          carrying=true
          return {next:'面包已打包，沿下坡路送到白帆号。'}
        }
        sailed=t
      },
      update(t,calm){
        const wind=calm?0:t
        order.visible=!carrying
        sky(wind);clock(wind);birds(wind);motes(t,calm)
        ship(t,calm,sailed===-Infinity?-1:t-sailed)
      }
    }
  }
}
