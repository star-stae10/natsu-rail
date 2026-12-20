import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createCanvas} from '@napi-rs/canvas'
import {aerie} from '../src/aerie.js'
import {port} from '../src/port.js'
import {hall} from '../src/hall.js'
import {camp} from '../src/camp.js'
import {valid,step,routeTo,follow} from '../src/walk.js'
import {random,clearScene} from '../src/art.js'
import {worlds} from '../src/game.js'
import {ticketHTML,stampPaths} from '../src/ticket.js'

const unlocked=w=>({...w,...w.next})
const start=w=>({x:w.start[0],z:w.start[1],yaw:w.start[2],pitch:w.start[3]})
function reach(p,w,dt=.04){
  const path=routeTo(p,w)
  let frames=0
  while(path.length){
    const y=w.floor(p.x,p.z)
    follow(p,w,path,dt,false)
    assert(valid(p.x,p.z,w),'outside path '+JSON.stringify(p))
    assert(Math.abs(y-w.floor(p.x,p.z))<.118,'abrupt elevation change')
    assert(++frames<1200)
  }
  assert(Math.hypot(p.x-w.point[0],p.z-w.point[2])<w.reach,JSON.stringify(p))
}

test('each station has its own ticket artwork, stamp, reference and unique ID',()=>{
  assert.equal(worlds.length,7)
  for(const k of ['name','ref','id','stamp'])assert.equal(new Set(worlds.map(w=>w[k])).size,worlds.length)
  assert.equal(new Set(worlds.map(w=>stampPaths[w.id])).size,worlds.length)
  const html=ticketHTML(worlds,worlds[0],new Set(['sea','dusk','rain']))
  assert.doesNotMatch(html,/undefined/)
  assert.equal((html.match(/svg class="scenic"/g)||[]).length,7)
  assert.match(html,/3 \/ 7/)
})
test('the garden chasm is impassable until all ten stones arrive, even for a long step',()=>{
  const p={...start(aerie),x:0,yaw:0}
  step(p,aerie,1,0,45)
  assert(p.z>=5.317)
  assert(!valid(0,0,aerie))
  const open=unlocked(aerie)
  step(p,open,1,0,11.6)
  assert(p.z< -5.7)
  assert.equal(aerie.floor(p.x,p.z),1.24)
  assert(!valid(1.8,.35,open))
  step(p,open,-1,0,18)
  assert(p.z>9&&aerie.floor(p.x,p.z)===0)
})
test('the harbour walkway stays on the pier and returns to the square',()=>{
  const p={x:2,z:-5.28,yaw:0,pitch:0}
  assert(valid(p.x,p.z,port))
  step(p,port,1,0,20)
  assert(p.z>=-15.377&&p.z< -15)
  step(p,port,0,1,7)
  assert(p.x<3.56)
  step(p,port,0,-1,8)
  assert(p.x>.44)
  reach(p,port)
})
for(const w of [aerie,port,hall]){
  test(w.id+' / route to second objective and back from scattered legal positions',()=>{
    const w2=unlocked(w),R=random(2005),[xl,xr,zl,zr]=w.bounds
    const p=start(w)
    reach(p,w)
    reach(p,w2)
    reach(p,{...w2,point:w.point,reach:w.reach})
    for(let j=0;j<56;j++){
      let from
      do from={...start(w),x:R(xl,xr),z:R(zl,zr)}
      while(!valid(from.x,from.z,w2))
      reach(from,w2,j%2?.105:.032)
    }
  })
  test(w.id+' / pending, reduced motion, and resumed scene states',t=>{
    const original=globalThis.document
    globalThis.document={createElement:()=>createCanvas(1,1)}
    t.after(()=>{globalThis.document=original})
    for(const calm of [false,true]){
      const scene=new T.Scene(),ev=w.build(scene,true)
      assert.equal(ev.next,null)
      ev.update(4,calm)
      assert.ok(ev.fire(5,calm).next)
      assert.equal(ev.next.action,w.next.action)
      if(w===aerie){
        assert.equal(ev.busy(),!calm)
        assert.equal(ev.next.allowed(0,0),calm)
        ev.update(5.4,calm)
        assert.equal(ev.busy(),!calm)
        ev.update(6.6,calm)
        assert(ev.next.allowed(0,0))
      }
      ev.fire(8,calm)
      ev.update(8.123,calm)
      scene.updateMatrixWorld(true)
      const before=[]
      scene.traverse(o=>before.push(o.matrixWorld.clone()))
      ev.update(11,calm)
      scene.updateMatrixWorld(true)
      let n=0,moved=0
      scene.traverse(o=>{
        assert(o.matrixWorld.elements.every(Number.isFinite))
        if(!o.matrixWorld.equals(before[n++]))moved++
      })
      if(calm)assert.equal(moved,0)
      else assert(moved>0)
      clearScene(scene)
      const resumed=w.build(scene,true,true)
      resumed.update(0,calm)
      assert.equal(resumed.next.pin,w.next.pin)
      assert(!resumed.busy?.())
      reach(start(w),{...w,...resumed.next})
      assert.equal(resumed.fire(32,calm),undefined)
      clearScene(scene)
    }
  })
}

// Scan walkability separately for each stage. This caught small blocked-off
// pockets behind the awning and at the ends of the harbour railings.
for(const base of [aerie,port,hall,camp])for(const w of base.next?[base,unlocked(base)]:[base]){
  test(w.id+' / '+w.action+' has a connected floor and 300 reachable origins',()=>{
    const [l,r,f,b]=w.bounds,s=.075
    const columns=Math.ceil((r-l)/s)+1,rows=Math.ceil((b-f)/s)+1
    const cells=new Uint8Array(columns*rows)
    let total=0
    for(let x=0;x<columns;x++)for(let z=0;z<rows;z++){
      if(valid(l+x*s,f+z*s,w)){cells[z*columns+x]=1;total++}
    }
    const stack=[cells.indexOf(1)]
    let found=0
    while(stack.length){
      const idx=stack.pop()
      if(cells[idx]!==1)continue
      cells[idx]=0;found++
      if(idx%columns!==0)stack.push(idx-1)
      if(idx%columns!==columns-1)stack.push(idx+1)
      stack.push(idx-columns,idx+columns)
    }
    assert.equal(found,total,'unreachable regions on the walkable floor')
    const R=random(628)
    for(let i=0;i<300;i++){
      let p
      do p={x:R(l,r),z:R(f,b)}
      while(!valid(p.x,p.z,w))
      if(Math.hypot(p.x-w.point[0],p.z-w.point[2])>=w.reach){
        assert(routeTo(p,w).length>0,JSON.stringify(p))
      }
    }
  })
}
