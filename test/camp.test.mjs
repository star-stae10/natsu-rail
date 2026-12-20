import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import * as T from 'three'
import {mkdir,writeFile} from 'node:fs/promises'
import {camp} from '../src/camp.js'
import {PaperRenderer} from '../src/paper.js'
import {valid,routeTo,follow,step} from '../src/walk.js'
import {clearScene} from '../src/art.js'
test('camp / direct walk, obstacles, ignition and stable reduced motion',async t=>{
  const original=globalThis.document
  t.after(()=>{globalThis.document=original})
  globalThis.document={createElement:()=>createCanvas(1,1)}
  const [x,z,yaw,pitch]=camp.start
  const p={x,z,yaw,pitch}
  const path=routeTo(p,camp)
  assert(path.length)
  while(path.length){follow(p,camp,path,.05,false);assert(valid(p.x,p.z,camp))}
  assert(Math.hypot(p.x-camp.point[0],p.z-camp.point[2])<camp.reach)
  const straight={x,z,yaw,pitch}
  step(straight,camp,1,0,6)
  assert(Math.hypot(straight.x-camp.point[0],straight.z-camp.point[2])<camp.reach)
  for(const [l,r,f,b] of camp.obstacles){
    assert(!valid((l+r)/2,(f+b)/2,camp))
    const start={x:(l+r)/2,z:b+.4,yaw:0,pitch:0}
    if(valid(start.x,start.z,camp)){
      step(start,camp,1,0,24)
      assert(start.z>b,'passed through a campsite object')
    }
  }
  const frame=createCanvas(1,1),r=new PaperRenderer({canvas:frame})
  const sheet=createCanvas(1280,360),g=sheet.getContext('2d')
  r.setPixelRatio(1)
  for(const calm of [true,false]){
    const scene=new T.Scene(),ev=camp.build(scene,calm)
    const w=calm?640:320,h=calm?360:568
    r.setSize(w,h)
    const camera=new T.PerspectiveCamera(calm?61:79,w/h,.046,595)
    camera.position.set(p.x,1.61,p.z)
    camera.lookAt(.96,1.22,3.471)
    const draw=t=>{
      ev.update(t,calm);r.render(scene,camera)
      assert(r.depth.every(Number.isFinite))
      return Buffer.from(new Uint8Array(r.color.buffer))
    }
    assert(!ev.lit)
    const before=draw(1)
    if(calm)g.drawImage(frame,0,0)
    ev.fire(1,calm);assert(ev.lit)
    const after=draw(2)
    assert(!before.equals(after))
    if(calm)g.drawImage(frame,640,0)
    assert.equal(after.equals(draw(3.141)),calm)
    clearScene(scene)
  }
  await mkdir('reports',{recursive:true})
  await writeFile('reports/campfire.jpg',sheet.toBuffer('image/jpeg',92))
})
