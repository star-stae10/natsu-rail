import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM,VirtualConsole} from 'jsdom'
import {readFileSync} from 'node:fs'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {launch,worlds} from '../src/game.js'

// DOM integration test with real Three.js scenes and camera matrices.
// This does not start a browser or create a real WebGL context.
function simulate({touch=false,reduce=false,gl=true,stored=null}={}){
  const log=[],vc=new VirtualConsole()
  for(const name of ['error','jsdomError'])vc.on(name,e=>log.push(String(e)))
  const page=new JSDOM(readFileSync('src/index.html','utf8'),{url:'https://example.invalid',pretendToBeVisual:true,virtualConsole:vc})
  const {window}=page,{document,localStorage}=window
  if(stored)localStorage.setItem('natsu-rail:stamps:1',stored)
  const $=id=>document.getElementById(id),v=$('view'),panel=$('panel'),pad=$('pad')
  let width=touch?390:1366,height=touch?844:768
  Object.defineProperties(v,{clientWidth:{get:()=>width},clientHeight:{get:()=>height}})
  function resize(w,h){width=w;height=h;window.dispatchEvent(new window.Event('resize'))}
  v.getContext=()=>gl?{}:null
  v.setPointerCapture=pad.setPointerCapture=()=>{}
  pad.getBoundingClientRect=()=>({x:22,y:700,width:114,height:114})
  panel.showModal=()=>{panel.open=true};panel.close=()=>{panel.open=false}
  const make=document.createElement.bind(document)
  const backing=createCanvas(width,height)
  document.createElement=(tag,...rest)=>{
    if(tag!=='canvas')return make(tag,...rest)
    const c=createCanvas(16,16),g=c.getContext('2d')
    const draw=g.drawImage.bind(g)
    g.drawImage=(source,...args)=>draw(source===v?backing:source,...args)
    return c
  }
  const frames=[],timers=new Map(),data={log,window,document,$}
  let ms=performance.now(),counter=0
  function tick(n=1){
    for(let i=0;i<n;i++){
      ms+=50
      for(const [id,target] of timers)if(target.when<=ms){timers.delete(id);target.f()}
      for(const fn of frames.splice(0))fn(ms)
    }
    assert.deepEqual(log,[])
  }
  const originals={}
  const vars={window,document,localStorage,Path2D,
    devicePixelRatio:touch?3:1.5,
    matchMedia:q=>({matches:q.includes('reduced-motion')?reduce:touch,addEventListener(){}}),
    requestAnimationFrame:fn=>frames.push(fn),
    setTimeout:(fn,delay)=>{timers.set(++counter,{when:ms+delay,f:fn});return counter},
    clearTimeout:id=>timers.delete(id),
    showProblem:msg=>{data.error=msg;$('boot').hidden=false;$('retry').hidden=false}
  }
  for(const [k,val] of Object.entries(vars)){originals[k]=globalThis[k];globalThis[k]=val}
  class Probe {
    debug={}
    setSize(){}
    setPixelRatio(value){data.ratio=value}
    render(scene,camera){
      if(data.scene!==scene){
        scene.traverse(obj=>{
          if(obj.geometry){
            for(const a of Object.values(obj.geometry.attributes))assert(a.array.every(Number.isFinite))
            obj.geometry.addEventListener('dispose',()=>data.disposed=(data.disposed||0)+1)
          }
        })
      }
      data.scene=scene;data.cam=camera;scene.updateMatrixWorld();camera.updateMatrixWorld()
      assert(camera.matrixWorld.elements.every(Number.isFinite))
    }
  }
  launch(Probe,()=>ms);tick(4)
  function key(code,down=true){window.dispatchEvent(new window.KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))}
  function pointer(id,action,x,y,pointerId=1){
    $(id)['onpointer'+action]({button:0,clientX:x,clientY:y,pointerId,pointerType:touch?'touch':'mouse'})
  }
  function finish(){
    Object.assign(globalThis,originals)
    window.close()
  }
  return Object.assign(data,{tick,key,pointer,finish,pad,localStorage,resize})
}
for(const touch of [false,true]){
  test((touch?'touch, narrow, reduced motion':'desktop keyboard and drag')+' / all stations, postcards, stamps, return',t=>{
    const a=simulate({touch,reduce:touch});t.after(a.finish)
    const {$,tick,key,pointer}=a
    assert($('boot').hidden)
    assert(!$('hud').hidden)
    assert.equal($('place').textContent,worlds[0].name)
    assert(a.ratio<=(touch?1:1.8))
    const z=a.cam.position.z,yaw=a.cam.rotation.y
    if(touch){
      pointer('pad','down',79,721)
      pointer('view','down',231,238,2)
      pointer('view','move',270,239,2)
      tick(9)
      pointer('view','up',270,239,2)
      pointer('pad','cancel',79,721)
    }else{
      key('KeyW');tick(9);key('KeyW',false)
      pointer('view','down',322,300)
      pointer('view','move',421,340)
      pointer('view','up',421,340)
    }
    tick(1)
    assert(a.cam.position.z<z-1)
    assert(Math.abs(a.cam.rotation.y-yaw)>.1)
    const still=a.cam.position.z;tick(3)
    assert.equal(a.cam.position.z,still)
    for(let i=0;i<worlds.length;i++){
      if(touch){$('settings').click();$('reset').click()}
      else key('KeyR')
      tick(2)
      const w=worlds[i]
      assert.equal($('place').textContent,w.name)
      assert(!$('target').hidden,'beacon not visible '+w.id)
      assert(parseFloat($('target').style.left)>15&&parseFloat($('target').style.left)<85)
      if(touch)$('target').click()
      else key('KeyQ')
      tick(79)
      assert(!$('action').hidden)
      if(touch)$('action').click()
      else key('KeyE')
      if(w.next){
        tick(40)
        assert($('map').textContent.includes(i+' / '+worlds.length))
        assert(!$('quest').hidden&&!$('quest').disabled)
        assert($('quest').textContent.includes(w.next.action))
        if(touch)$('quest').click()
        else key('KeyQ')
        tick(150)
        assert(!$('action').hidden,'second activity out of reach '+w.id)
        if(touch)$('action').click()
        else key('KeyE')
        tick()
        assert($('quest').hidden)
      }
      tick(60)
      assert($('map').textContent.includes((i+1)+' / '+worlds.length))
      assert(!$('continue').hidden)
      $('camera').click()
      assert($('panel').open)
      const link=$('sheet').querySelector('a')
      assert(link.href.startsWith('data:image/jpeg;base64,'))
      assert(link.download.includes(w.name))
      $('close').click()
      $('continue').click()
      tick(12)
    }
    assert($('panel').open)
    assert.equal(a.document.querySelectorAll('.stamped.mark').length,worlds.length)
    assert.equal(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')).length,worlds.length)
    a.document.querySelector('[data-go="0"]').click();tick(12)
    assert.equal($('place').textContent,worlds[0].name)
    assert(a.disposed>30)
    if(touch)$('map').click()
    else key('KeyM')
    assert($('panel').open)
    a.document.querySelector('[data-go="1"]').click();tick(12)
    assert.equal($('place').textContent,worlds[1].name)
    $('settings').click()
    assert.equal($('motion').textContent,touch?'已开启':'已关闭')
    $('motion').click();$('quality').click()
    assert.equal($('motion').textContent,touch?'已关闭':'已开启')
    $('close').click();tick()
    $('view').dispatchEvent(new a.window.Event('webglcontextlost',{cancelable:true}))
    assert.match(a.error,/图形连接中断/)
    assert(!$('retry').hidden)
    assert.deepEqual(a.log,[])
  })
}
test('when neither WebGL nor Canvas is available, offer retry',t=>{
  const a=simulate({gl:false});t.after(a.finish)
  assert.match(a.error,/WebGL 2/)
  assert(!a.$('boot').hidden&&!a.$('retry').hidden)
})
test('reload reads only known stamp IDs, including duplicate saves',t=>{
  const a=simulate({stored:'["rain","dusk","rain","other"]'});t.after(a.finish)
  assert(a.$('map').textContent.includes('2 / '+worlds.length))
})

test('upgrade a three-stamp phone ticket, leave halfway, resume, finish and replay',t=>{
  const a=simulate({touch:true,stored:'["sea","dusk","rain"]'});t.after(a.finish)
  const {$,tick,pointer,resize}=a
  const choose=i=>{
    $('map').click();a.document.querySelector('[data-go="'+i+'"]').click();tick(9)
    assert.equal($('place').textContent,worlds[i].name)
  }
  assert($('map').textContent.includes('3 / 7'))
  for(const i of [3,4,5]){
    const w=worlds[i]
    choose(i)
    for(const [width,height] of [[320,568],[844,390],[390,844]]){
      resize(width,height);tick(3)
      assert(Math.abs(a.cam.aspect-width/height)<.001)
      assert(a.ratio<=1)
      assert(!$('target').hidden)
      const x=parseFloat($('target').style.left)*width/100
      const y=parseFloat($('target').style.top)*height/100
      assert(x>63&&x<width-63&&y>128&&y<height-105,JSON.stringify({x,y,width,height}))
    }
    pointer('pad','down',79,757,1)
    pointer('pad','move',79,706,1)
    for(let j=0;j<51&&$('action').hidden;j++)tick()
    pointer('pad','up',79,700,1)
    assert(!$('action').hidden)
    $('action').click();tick(2)
    if(w.id==='aerie'){
      assert($('quest').disabled)
      $('quest').click();tick(6)
      assert($('action').hidden)
    }
    assert.equal(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')).length,i)
    choose(0)
    $('map').click()
    const row=a.document.querySelector('[data-go="'+i+'"]')
    assert(row.textContent.includes('继续 · '+w.next.action))
    row.click();tick(12)
    assert($('quest').textContent.includes(w.next.action))
    assert(!$('quest').disabled)
    $('quest').click();tick(166)
    assert(!$('action').hidden)
    if(w.id==='hall'){
      assert(!$('piano').hidden)
      assert.equal($('piano').children.length,8)
      $('piano').children[0].click()
      assert($('piano').children[0].classList.contains('lit'))
      a.key('Digit8')
      assert($('piano').children[7].classList.contains('lit'))
      tick(5)
      assert(!$('piano').children[7].classList.contains('lit'))
    }else assert($('piano').hidden)
    $('action').click();tick(2)
    assert($('action').hidden)
    assert($('map').textContent.includes((i+1)+' / 7'))
    tick(52)
    assert.equal($('action').textContent,'再玩一趟')
    assert(!$('continue').hidden)
    $('action').click();tick(10)
    assert($('quest').textContent.includes('1 / 2'))
    assert($('map').textContent.includes((i+1)+' / 7'))
  }
  assert.deepEqual(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')),worlds.slice(0,6).map(w=>w.id))
  $('map').click()
  assert.equal(a.document.querySelectorAll('.mark.stamped').length,6)
  assert.equal(a.document.querySelectorAll('.stationrow').length,7)
  assert.deepEqual(a.log,[])
})

test('a five-stop save starts at five of seven, keeps its stamps and completes the concert',t=>{
  const old=['sea','dusk','rain','aerie','port']
  const a=simulate({stored:JSON.stringify(old)});t.after(a.finish)
  const {$,tick,key}=a
  assert($('map').textContent.includes('5 / 7'))
  $('map').click()
  a.document.querySelector('[data-go="5"]').click();tick(8)
  assert.equal($('place').textContent,'月弦剧场')
  key('KeyQ');tick(40);key('KeyE');tick(3)
  assert($('quest').disabled&&$('piano').hidden)
  assert.deepEqual(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')),old)
  tick(31);key('KeyQ');tick(83)
  assert(!$('piano').hidden)
  key('Digit4');tick(1)
  assert($('piano').children[3].classList.contains('lit'))
  key('KeyE');tick(55)
  assert.equal(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')).at(-1),'hall')
  $('continue').click();tick(9)
  assert.equal($('place').textContent,'雪岭营地')
  $('map').click()
  assert.equal(a.document.querySelectorAll('.mark.stamped').length,6)
  a.document.querySelector('[data-go="3"]').click();tick(8)
  assert($('piano').hidden)
  assert.deepEqual(a.log,[])
})

test('six saved stamps / choose camp, light fire, collect once, return to sea',t=>{
  const old=['sea','dusk','rain','aerie','port','hall']
  const a=simulate({touch:true,stored:JSON.stringify(old)});t.after(a.finish)
  const {$,tick}=a
  assert($('map').textContent.includes('6 / 7'))
  $('map').click();a.document.querySelector('[data-go="6"]').click();tick(10)
  assert.equal($('place').textContent,'雪岭营地')
  assert($('quest').hidden&&!$('target').hidden)
  $('target').click();tick(54)
  assert(!$('action').hidden)
  assert.equal($('action').textContent,'点燃营火')
  $('action').click();tick(51)
  assert($('map').textContent.includes('7 / 7'))
  $('action').click();tick(51)
  assert.deepEqual(JSON.parse(a.localStorage.getItem('natsu-rail:stamps:1')),[...old,'camp'])
  $('continue').click()
  assert.equal(a.document.querySelectorAll('.stamped.mark').length,7)
  a.document.querySelector('[data-go="0"]').click();tick(10)
  assert.equal($('place').textContent,'海灯车站')
  assert.deepEqual(a.log,[])
})
