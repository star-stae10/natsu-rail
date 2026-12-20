import {readFileSync,existsSync} from 'node:fs'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM,VirtualConsole} from 'jsdom'
import {worlds} from '../src/game.js'

// Exercise the actual bundled IIFE in a DOM harness with a native 2D canvas.
// The small test viewport keeps CI fast. A separate test covers phone controls.
test('packaged HTML / real CPU rasterizer, interactions and travel',t=>{
  assert(existsSync('dist/index.html'),'Build the app before testing')
  const html=readFileSync('dist/index.html','utf8')
  assert(!/<script[^>]+src=|<link[^>]+href="https?:|<iframe/i.test(html))
  const vc=new VirtualConsole(),errors=[],frames=[],timers=[]
  let ms=1000
  for(const name of ['jsdomError','error'])vc.on(name,e=>errors.push(e.message??String(e)))
  const surfaces=new WeakMap()
  let glAttempts=0
  const page=new JSDOM(html,{
    url:'https://example.invalid',pretendToBeVisual:true,runScripts:'dangerously',virtualConsole:vc,
    beforeParse(win){
      Object.defineProperty(win.performance,"now",{value:()=>ms})
      win.matchMedia=q=>({matches:q.includes('pointer'),addEventListener(){}})
      win.Path2D=Path2D
      win.requestAnimationFrame=fn=>frames.push(fn)
      win.setTimeout=(fn,delay)=>{const ref={fn,when:ms+delay};timers.push(ref);return ref}
      win.clearTimeout=id=>{if(id)id.cancel=true}
      win.HTMLDialogElement.prototype.showModal=function(){this.open=true}
      win.HTMLDialogElement.prototype.close=function(){this.open=false}
      const C=win.HTMLCanvasElement.prototype
      Object.defineProperties(C,{clientWidth:{get:()=>240},clientHeight:{get:()=>168}})
      for(const prop of ['width','height']){
        const desc=Object.getOwnPropertyDescriptor(C,prop)
        Object.defineProperty(C,prop,{get:desc.get,set(v){
          desc.set.call(this,v)
          if(surfaces.has(this))surfaces.get(this)[prop]=v
        }})
      }
      C.getContext=function(name){
        if(name==='webgl2'){glAttempts++;return null}
        if(!surfaces.has(this)){
          const canvas=createCanvas(this.width,this.height),g=canvas.getContext('2d')
          const draw=g.drawImage.bind(g)
          g.drawImage=(img,...args)=>draw(surfaces.get(img)||img,...args)
          surfaces.set(this,canvas)
        }
        return surfaces.get(this).getContext('2d')
      }
      C.toDataURL=function(...args){return surfaces.get(this).toDataURL(...args)}
    }
  })
  t.after(()=>page.window.close())
  const d=page.window.document,$=id=>d.getElementById(id)
  function tick(n){
    for(let j=0;j<n;j++){
      ms+=100
      for(const timer of timers)if(!timer.cancel&&timer.when<=ms){timer.cancel=true;timer.fn()}
      for(const fn of frames.splice(0))fn(ms)
      assert.deepEqual(errors,[])
    }
  }
  tick(4)
  assert.equal(glAttempts,1)
  assert($('boot').hidden)
  function pixels(){
    const c=surfaces.get($('view')),g=c.getContext('2d')
    const rgb=g.getImageData(0,0,c.width,c.height).data
    const colors=new Set(new Uint32Array(rgb.buffer))
    assert(colors.size>128)
    return [...rgb.slice(0,24)]
  }
  const first=pixels()
  for(let i=0;i<worlds.length;i++){
    assert(!$('target').hidden)
    $('target').click()
    tick(27)
    assert(!$('action').hidden)
    $('action').click();tick(4)
    if(worlds[i].next){
      tick(14)
      assert($('map').textContent.includes(i+' / '+worlds.length))
      assert(!$('quest').disabled)
      $('quest').click();tick(62)
      assert(!$('action').hidden)
      $('action').click();tick(4)
    }
    assert($('map').textContent.includes((i+1)+' / '+worlds.length))
    assert.notDeepEqual(pixels(),first)
    $('camera').click()
    assert($('sheet').querySelector('img').src.length>3000)
    $('close').click()
    $('map').click()
    d.querySelector('[data-go="'+((i+1)%worlds.length)+'"]').click()
    tick(5)
  }
  assert.equal($('place').textContent,'海灯车站')
  assert.deepEqual(errors,[])
})
