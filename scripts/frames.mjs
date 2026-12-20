// Native canvas checks use the same three-dimensional scene, camera and
// software renderer as the fallback in the bundle. No browser is started.
import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import * as T from 'three'
import {worlds} from '../src/game.js'
import {PaperRenderer} from '../src/paper.js'
import {clearScene,clamp} from '../src/art.js'
import {valid} from '../src/walk.js'

const serif='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
if(existsSync(serif))GlobalFonts.registerFromPath(serif,'serif')
globalThis.document={createElement:()=>createCanvas(10,10)}
const frame=createCanvas(1,1)
const renderer=new PaperRenderer({canvas:frame})
const shots=createCanvas(1456,1688),g=shots.getContext('2d')
g.fillStyle='#fff7e7';g.fillRect(0,0,shots.width,shots.height)
const poses={
  camp:[[0,11.381,Math.PI,.09],[-3.66,6.941,-.316,.038],[5.281,-5.938,-.377,.112],[.084,6.114,.246,-.161],[.911,-8.99,Math.PI,.053]],
  hall:[[0,12.341,Math.PI,.123],[.58,7.73,.06,.182],[0,3.65,0,.231],[.08,-2.167,0,.255],[3.76,-9.87,Math.PI,.147]],
  aerie:[[.041,13.681,Math.PI,0],[-.34,9.18,.03,.07],[0,.13,0,.236],[0,-5.638,0,.445],[.71,-13.5,Math.PI,.055]],
  port:[[.19,13.861,Math.PI,.014],[-.112,10.316,-.5,.029],[1,4,.088,.014],[1.73,-9.42,.708,.119],[1.62,-15.02,Math.PI,.255]]
}
let count=0
for(const w of worlds.filter(w=>poses[w.id])){
  const scene=new T.Scene(),stage=w.build(scene,true)
  const cameras=[w.start,...poses[w.id]]
  for(const [i,[x,z,yaw,pitch]] of cameras.entries()){
    if(i===2&&w.next)stage.fire(1,false)
    if(i===4)stage.fire(6,false)
    const current=stage.next?{...w,...stage.next}:w
    assert(valid(x,z,current),w.id+' invalid camera '+i)
    const t=[0,.2,3,5,15,17][i]
    stage.update(t,false,.016,{x,z,yaw,pitch})
    for(const [width,height] of [[720,408],[320,568],[390,844],[844,390],[780,360]]){
      const camera=new T.PerspectiveCamera(clamp(63+(1.24-width/height)*24,61,83),width/height,.046,595)
      camera.position.set(x,1.61+w.floor(x,z),z)
      camera.rotation.set(pitch,-yaw,0,'YXZ')
      renderer.setPixelRatio(width===720?1:.88)
      renderer.setSize(width,height)
      renderer.render(scene,camera)
      assert(renderer.depth.every(Number.isFinite))
      const values=new Set()
      for(let k=0;k<renderer.color.length;k+=37)values.add(renderer.color[k])
      assert(values.size>40,'too little detail at '+w.id+' view '+i+' / '+width)
      if(width===720&&(i===0||i===4)){
        g.drawImage(frame,5+(i===4?726:0),8+({aerie:0,port:424,hall:848,camp:1272})[w.id])
      }
      count++
    }
  }
  clearScene(scene)
}
await mkdir('reports',{recursive:true})
await writeFile('reports/landscapes.jpg',shots.toBuffer('image/jpeg',92))
console.log(count+' offscreen views checked, including reduced viewport sizes. Sample sheet in reports/landscapes.jpg.')
