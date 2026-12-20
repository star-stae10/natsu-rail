import test from 'node:test'
import assert from 'node:assert/strict'
import {worlds} from '../src/game.js'
import {valid,step,routeTo,follow} from '../src/walk.js'
import {random} from '../src/art.js'

for(const world of worlds){
  const [x,z,yaw,pitch]=world.start
  test(world.id+' / walk straight to the activity and stay on the ground',()=>{
    assert(valid(x,z,world))
    const p={x,z,yaw,pitch}
    let nearby=false
    for(let j=0;j<200;j++){
      step(p,world,1,0,.121)
      assert(valid(p.x,p.z,world))
      if(Math.hypot(p.x-world.point[0],p.z-world.point[2])<world.reach)nearby=true
    }
    assert(nearby)
  })
  test(world.id+' / beacon routes, including paths from the far edges',()=>{
    const R=random(415)
    const [xl,xr,zl,zr]=world.bounds
    const samples=[[x,z]]
    while(samples.length<22){
      const x=R(xl,xr),z=R(zl,zr)
      if(valid(x,z,world))samples.push([x,z])
    }
    for(const [x,z] of samples){
      const p={x,z,yaw,pitch},path=routeTo(p,world)
      while(path.length){
        follow(p,world,path,.04,true)
        assert(valid(p.x,p.z,world),JSON.stringify({p,world:world.id}))
        assert.equal(p.pitch,pitch);assert.equal(p.yaw,yaw)
      }
      assert(Math.hypot(p.x-world.point[0],p.z-world.point[2])<world.reach,'from '+x+', '+z)
    }
  })
  test(world.id+' / long steps cannot tunnel through walls',()=>{
    const p={x,z,yaw,pitch}
    for(const [f,s] of [[1,0],[0,-1],[-1,0],[0,1],[1,1]]){
      step(p,world,f,s,80)
      assert(valid(p.x,p.z,world))
    }
  })
}
