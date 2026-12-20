import {clamp} from './art.js'
export function valid(x,z,world){
  const [l,r,f,b]=world.bounds,d=.215
  return x>=l&&x<=r&&z>=f&&z<=b
    && !world.obstacles.some(([a,b,c,e])=>x>a-d&&x<b+d&&z>c-d&&z<e+d)
    &&(!world.allowed||world.allowed(x,z))
}
export function step(player,world,forward,right,from){
  const {yaw}=player,s=Math.sin(yaw),c=Math.cos(yaw)
  const x=(s*forward+c*right)*from,z=(s*right-c*forward)*from
  const count=Math.max(1,Math.ceil(Math.hypot(x,z)/.09))
  for(let j=0;j<count;j++){
    if(valid(player.x+x/count,player.z,world))player.x+=x/count
    if(valid(player.x,player.z+z/count,world))player.z+=z/count
  }
}
export function controls(view,pad,p,active,commands){
  const keys=new Set(),knob=pad.firstElementChild
  // Safari can release an interrupted pointer before capture completes.
  function capture(element,id){
    try{element.setPointerCapture?.(id)}catch(e){if(e.name!=='NotFoundError')throw e}
  }
  let touch=null,stick=null,sx=0,sy=0
  function stickEnd(){
    stick=null;sx=sy=0;knob.style.transform=''
  }
  function reset(){keys.clear();touch=null;stickEnd()}
  function movePad(e){
    if(stick!==e.pointerId)return
    const b=pad.getBoundingClientRect(),dx=e.clientX-b.x-b.width*.5,dy=e.clientY-b.y-b.height*.5
    const scale=Math.max(b.width*.3,Math.hypot(dx,dy))
    sx=dx/scale;sy=dy/scale
    knob.style.transform='translate('+sx*b.width*.3+'px,'+sy*b.width*.3+'px)'
  }
  pad.onpointerdown=e=>{
    if(!active()||stick!==null)return
    stick=e.pointerId;capture(pad,stick);movePad(e)
  }
  pad.onpointermove=movePad
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(stick===e.pointerId)stickEnd()}
  view.onpointerdown=e=>{
    if(!active()||touch||e.button!==0)return
    view.focus({preventScroll:true})
    touch={x:e.clientX,y:e.clientY,id:e.pointerId}
    capture(view,e.pointerId)
  }
  view.onpointermove=e=>{
    if(!touch||touch.id!==e.pointerId||!active())return
    const k=e.pointerType==='mouse'?.004:.005
    p.yaw+=(e.clientX-touch.x)*k
    p.pitch=clamp(p.pitch-(e.clientY-touch.y)*k,-1.28,1.25)
    touch.x=e.clientX;touch.y=e.clientY
  }
  view.onpointercancel=view.onpointerup=view.onlostpointercapture=e=>{if(touch?.id===e.pointerId)touch=null}
  window.addEventListener('keydown',e=>{
    if(!active()||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
    if(commands[e.code]){
      e.preventDefault();if(!e.repeat)commands[e.code]()
    }else if(/^(Key[WASDIJKL]|Arrow|Shift)/.test(e.code)){e.preventDefault();keys.add(e.code)}
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  const has=(...k)=>Number(k.some(c=>keys.has(c)))
  return {reset,looking:()=>touch!==null,update(dt,world){
    const f=has('KeyW','ArrowUp')-has('KeyS','ArrowDown')-sy,r=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+sx
    const len=Math.hypot(f,r)
    p.yaw+=(has('KeyL')-has('KeyJ'))*dt*1.82
    p.pitch=clamp(p.pitch+(has('KeyI')-has('KeyK'))*dt*1.54,-1.28,1.25)
    if(len>.06)step(p,world,f,r,dt*(has('ShiftLeft','ShiftRight')?5.46:3.46)/Math.max(1,len))
    return len>.06
  }}
}

// Small breadth-first search on the local footpath. No camera teleporting.
// Cell size stays below half the width of the narrowest usable passage.
export function routeTo(p,w){
  const [tx,,tz]=w.point
  const size=.33,start={x:p.x,z:p.z,i:0,k:0}
  const queue=[start],seen=new Set(['0,0'])
  for(let j=0;j<queue.length;j++){
    const cell=queue[j]
    if(Math.hypot(cell.x-tx,cell.z-tz)<w.reach-.49){
      const out=[]
      for(let n=cell;n.prev;n=n.prev)out.push(n)
      return out.reverse()
    }
    for(const [di,dk] of [[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[1,1],[-1,1]]){
      const i=cell.i+di,k=cell.k+dk,key=i+','+k
      if(seen.has(key))continue
      const x=p.x+i*size,z=p.z+k*size
      if(!valid(x,z,w)||!valid((x+cell.x)/2,(z+cell.z)/2,w))continue
      if(di*dk&&(!valid(x,cell.z,w)||!valid(cell.x,z,w)))continue
      seen.add(key)
      queue.push({x,z,i,k,prev:cell})
    }
  }
  return []
}
export function follow(p,w,path,dt,calm){
  let stride=dt*3.67
  while(path.length&&stride>0){
    const {x,z}=path[0],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz)
    if(len<=stride){p.x=x;p.z=z;stride-=len;path.shift()}
    else{p.x+=dx*stride/len;p.z+=dz*stride/len;stride=0}
  }
  if(!calm){
    const [x,y,z]=w.point
    const angle=Math.atan2(x-p.x,p.z-z)-p.yaw
    p.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*3.3)
    const pitch=Math.atan2(y-.6-1.61-(w.floor?.(p.x,p.z)||0),Math.hypot(x-p.x,z-p.z))
    p.pitch+=(pitch-p.pitch)*Math.min(1,dt*2.7)
  }
}
