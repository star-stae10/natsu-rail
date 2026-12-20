import * as T from 'three'
import {icon} from './icons.js'
import {controls,routeTo,follow} from './walk.js'
import {clearScene,clamp,vec} from './art.js'
import {sea} from './sea.js'
import {dusk} from './dusk.js'
import {rain} from './rain.js'
import {aerie} from './aerie.js'
import {port} from './port.js'
import {hall} from './hall.js'
import {camp} from './camp.js'
import {ticketHTML,postcard} from './ticket.js'
import {PaperRenderer} from './paper.js'
import {Sound} from './audio.js'

export const worlds=[sea,dusk,rain,aerie,port,hall,camp]
// The renderer is injectable so the DOM and all movement logic can be tested without a GPU.
export function launch(Renderer=T.WebGLRenderer,clock=()=>performance.now()){
const $=id=>document.getElementById(id)
const view=$('view'),panel=$('panel'),audio=new Sound()
const isTouch=()=>matchMedia('(pointer:coarse),(max-width:700px)').matches
const reduceMedia=matchMedia('(prefers-reduced-motion:reduce)')
let low=isTouch()||navigator.deviceMemory<=3,calm=reduceMedia.matches
let renderer,camera,world,goal,scene,events,input,swapping=false,broken=false
let now=0,last=0,guideUntil=Infinity,lastFire=-10,toastId,near=false,walking=0
let finished=false,focusUntil=-1,focusAt=null,path=[],continueAt=Infinity,complete=false
const player={},point=vec(0,0,0),marker=vec(0,0,0)
const saved='natsu-rail:stamps:1'
const marks=new Set()
// Preserve a partially completed errand when switching stations in this visit.
const errands=new Set()
const stampCount=()=>['零','一','二','三','四','五','六','七','八','九'][worlds.length]||worlds.length
try{for(let id of JSON.parse(localStorage.getItem(saved)||'[]'))if(worlds.some(w=>w.id===id))marks.add(id)}catch{}
function toast(txt,duration=2600){
  clearTimeout(toastId);$('toast').textContent=txt
  toastId=setTimeout(()=>{$('toast').textContent=''},duration)
}
function ticket(){
  $('map').innerHTML=icon('ticket')+'<span class="label">车票</span>'+marks.size+' / '+worlds.length
  $('map').setAttribute('aria-label','车票和路线，已集 '+marks.size+' 枚印章')
}
function show(html){
  path=[];input.reset()
  $('sheet').innerHTML=html
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
function close(){panel.close();view.focus({preventScroll:true})}
function route(){
  show(ticketHTML(worlds,world,marks,errands))
  document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>{close();const w=worlds[Number(el.dataset.go)];if(w===world)home();else travel(w)})
}
function sound(){
  try{
    const on=audio.toggle()
    $('sound').innerHTML=icon(on?'sound':'muted')
    $('sound').setAttribute('aria-label',on?'关闭声音':'打开声音')
    toast(on?'已开启环境声':'已静音',1500)
  }catch{toast('当前浏览器无法播放声音')}
}
function settings(){
  show('<h2>漫游设置</h2><p>'+(isTouch()?'拖动左下角摇杆行走，滑动空白处环顾。轻触标记可自动走近，再按右下角按钮互动。':'WASD 或方向键行走，按住 Shift 快走。拖动鼠标或按 IJKL 环顾。点击标记或按 Q 自动走近，按 E 互动。')+'</p>'+
  '<div class="row">画面精度'+(renderer.cpu?' · 兼容模式':'')+'<button id="quality">'+(low?'省电':'精细')+'</button></div>'+
  '<div class="row">减少动态效果<button id="motion">'+(calm?'已开启':'已关闭')+'</button></div>'+
  '<div class="row">当前位置<button id="reset">回到起点</button></div>'+
  '<small>按 M 打开车票，P 拍照，V 切换声音，R 回到起点，Esc 关闭。<br>夏境线是非官方原创致敬。场景、模型和声音均由程序生成。灵感来自 '+worlds.map(w=>w.ref).join('、')+'。</small>')
  $('quality').onclick=()=>{low=!low;resize();settings()}
  $('motion').onclick=()=>{calm=!calm;settings()}
  $('reset').onclick=()=>{close();home()}
}
function photograph(){
  renderer.render(scene,camera)
  const src=postcard(view,world,marks.has(world.id))
  show('<h2>'+world.name+' · '+world.time+'</h2><img alt="刚拍下的风景" src="'+src+'"><a class="primary" download="夏境线-'+world.name+'.jpg" href="'+src+'">保存照片</a>')
}
function actionLabel(){
  $('action').innerHTML=(isTouch()?'':'<kbd>E</kbd>')+(finished?'再玩一趟':goal.action)
}
function play(i){
  if(!events?.play||$('piano').hidden||swapping||panel.open||broken)return
  events.play(i,now)
  if(audio.on)audio.piano(i)
  else toast('轻触右上角的扬声器听琴声',1500)
  const button=$('piano').children[i]
  button.classList.add('lit')
  setTimeout(()=>button.classList.remove('lit'),204)
}
function objective(){
  $('piano').hidden=true
  const next=events.next
  goal=next?{...world,...next}:world
  point.set(...goal.point)
  near=false;path=[];continueAt=Infinity
  $('continue').hidden=true
  $('action').hidden=true
  actionLabel()
  $('quest').hidden=!world.next
  if(world.next)$('quest').textContent=(next?'2 / 2':'1 / 2')+'　'+goal.action
}
function approach(){
  if(events.busy?.())return
  if(near){interact();return}
  if(path.length){path=[];toast('已停下',1100);return}
  path=routeTo(player,goal)
  if(!path.length)toast('前方有遮挡，可在设置里回到起点。')
}
function onward(){
  if(complete){route();return}
  const i=worlds.indexOf(world)
  const next=[...worlds.slice(i+1),...worlds.slice(0,i)].find(w=>!marks.has(w.id))
  if(next)travel(next)
  else route()
}
function interact(){
  if(!near){approach();return}
  if(finished){
    if(now>=continueAt)travel(world)
    return
  }
  if(now-lastFire<1.5)return
  path=[];lastFire=now
  if(events.busy?.())return
  focusAt=goal.focus
  const result=events.fire(now,calm,player)
  focusUntil=calm?-1:now+1.14
  if(result?.next){
    errands.add(world.id)
    objective()
    audio.cue()
    toast(result.next,3150)
    return
  }
  errands.delete(world.id)
  finished=Boolean(world.next);actionLabel()
  $('quest').hidden=true
  audio.fire()
  const fresh=!marks.has(world.id)
  marks.add(world.id);ticket()
  try{localStorage.setItem(saved,JSON.stringify([...marks]))}catch{}
  complete=marks.size===worlds.length
  continueAt=now+2.35
  $('continue').innerHTML=icon('ticket')+(complete?'查看纪念车票':'去下一站')
  toast(fresh?(complete?stampCount()+'枚邮戳集齐了 · 夏天留在了车票里':'已盖上「'+world.stamp+'」邮戳'):world.description,3100)
}
function resize(){
  if(!renderer)return
  const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight)
  if(goal)actionLabel()
  camera.aspect=w/h;camera.fov=clamp(63+(1.24-w/h)*24,61,83)
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?(renderer.cpu?.88:1):1.8,Math.sqrt((low?920000:2450000)/(w*h))))
  renderer.setSize(w,h,false)
  $('guide').innerHTML=isTouch()?'摇杆行走 · 滑动环顾 · 轻触标记走近':'<kbd>W A S D</kbd> 行走 <i></i> 拖动环顾 <i></i> <kbd>E</kbd> 互动 <i></i> <kbd>M</kbd> 车票'
}
function home(){
  if(finished){travel(world);return}
  ;[player.x,player.z,player.yaw,player.pitch]=world.start
  focusUntil=-1;path=[];input.reset();guideUntil=Infinity;continueAt=Infinity;$('continue').hidden=true
}
function enter(w){
  world=w;finished=false
  if(scene)clearScene(scene)
  scene=new T.Scene()
  events=w.build(scene,low,errands.has(w.id))
  objective()
  $('place').textContent=w.name
  $('time').textContent=w.time
  $('action').hidden=true
  $('target').hidden=true
  lastFire=-10
  audio.where(w.id)
  home()
  update(0)
}
function travel(w){
  if(swapping)return
  swapping=true;input.reset();toast('')
  $('fade').classList.add('on')
  setTimeout(()=>{
    enter(w);swapping=false;last=clock()
    requestAnimationFrame(()=>$('fade').classList.remove('on'))
  },calm?0:210)
}
function update(dt){
  const oldYaw=player.yaw,oldPitch=player.pitch
  let moving=input.update(dt,goal)
  if(moving||oldYaw!==player.yaw||oldPitch!==player.pitch||input.looking()){
    path=[];focusUntil=-1
  }
  if(now<focusUntil&&!calm){
    const [tx,ty,tz]=focusAt,dx=tx-player.x,dz=tz-player.z
    const dy=ty-1.61-(world.floor?.(player.x,player.z)||0)
    const angle=Math.atan2(dx,-dz)-player.yaw
    const turn=1-Math.exp(-dt*3.85)
    player.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*turn
    player.pitch+=(Math.atan2(dy,Math.hypot(dx,dz))-player.pitch)*turn
  }
  if(path.length){follow(player,goal,path,dt,calm);moving=true}
  if(moving)walking+=dt
  if(moving||input.looking())guideUntil=Math.min(guideUntil,now+4)
  const {x,z,yaw,pitch}=player
  camera.position.set(x,1.61+(world.floor?.(x,z)||0)+(moving&&!calm?.028*Math.sin(walking*11):0),z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  events.update(now,calm,dt,player)
  renderer.render(scene,camera)
  const distance=Math.hypot(point.x-x,point.z-z)
  const locked=Boolean(events.busy?.())
  $('quest').disabled=locked
  near=distance<goal.reach&&!locked
  $('action').hidden=!near||!!path.length||(finished&&now<continueAt)
  $('continue').hidden=!near||now<continueAt
  $('piano').hidden=!events.play||!world.next||goal===world||!near||!!path.length
  $('guide').style.opacity=near||now>guideUntil?'0':'1'
  marker.copy(point).project(camera)
  const visible=marker.z<1&&marker.z>0&&Math.abs(marker.x)<.95&&marker.y<.63&&marker.y>-.74
  $('target').hidden=near||!visible||locked||finished
  if(!near&&visible){
    const el=$('target')
    const margin=Math.min(40,7600/view.clientWidth)
    el.style.left=clamp(50+50*marker.x,margin,100-margin)+'%';el.style.top=(50-50*marker.y)+'%'
    el.classList.toggle('auto',!!path.length)
    el.classList.toggle('stamped',marks.has(world.id))
    const label=(path.length?'停止行走':goal.pin)+' · '+Math.ceil(distance)+' m'
    if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label
  }
}
function loop(ms){
  if(broken)return
  if(low&&ms-last<30){requestAnimationFrame(loop);return}
  const dt=Math.min(.105,(ms-last)*.001)
  last=ms
  if(!panel.open&&!swapping&&!document.hidden){
    now+=Math.max(0,dt)
    update(Math.max(0,dt))
  }
  requestAnimationFrame(loop)
}
function init(){
  let context
  try{context=view.getContext('webgl2',{alpha:false,antialias:!low,powerPreference:low?'low-power':'high-performance'})}catch{}
  if(!context){
    low=true
    try{renderer=new PaperRenderer({canvas:view})}
    catch{showProblem('无法启动 WebGL 2 或 Canvas 绘图。请换一个支持图形显示的浏览器。');return}
  }else renderer=new Renderer({canvas:view,context,antialias:!low,alpha:false})
  renderer.debug.onShaderError=()=>{broken=true;showProblem('图形着色器加载失败。请更新浏览器或重新加载。')}
  camera=new T.PerspectiveCamera(63,1,.046,595)
  view.addEventListener('webglcontextlost',e=>{e.preventDefault();broken=true;showProblem('图形连接中断。重新加载后可继续旅行，已保存的邮戳会保留。')})
  input=controls(view,$('pad'),player,()=>!panel.open&&!swapping&&!broken,{
    KeyQ:approach,KeyE:interact,KeyM:route,KeyR:home,KeyV:sound,KeyP:photograph,Escape:settings
  })
  for(let n of ['crest','home','close','camera','settings'])$(n).innerHTML=icon(n)
  $('sound').innerHTML=icon('muted')
  $('camera').onclick=photograph;$('sound').onclick=sound
  $('close').onclick=close;$('map').onclick=$('station').onclick=route
  $('action').onclick=interact;$('target').onclick=$('quest').onclick=approach
  $('continue').onclick=onward
  for(let i=0;i<8;i++){
    const key=document.createElement('button')
    key.textContent=i+1;key.setAttribute('aria-label','弹奏 '+['低音哆','低音来','低音咪','低音嗦','低音啦','高音哆','高音来','高音咪'][i])
    key.onclick=()=>play(i)
    $('piano').append(key)
  }
  window.addEventListener('keydown',e=>{
    if(!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^(Digit|Numpad)[1-8]$/.test(e.code))play(Number(e.code.slice(-1))-1)
  })
  $('settings').onclick=settings;$('home').onclick=home
  panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}
  reduceMedia.addEventListener('change',e=>{calm=e.matches})
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',()=>{
    if(!audio.ctx||!audio.on)return
    const pending=document.hidden?audio.ctx.suspend():audio.ctx.resume()
    pending.catch(()=>{})
  })
  resize();ticket();enter(sea)
  if(broken)return
  $('boot').hidden=true;$('hud').hidden=false
  last=clock()
  requestAnimationFrame(loop)
}
requestAnimationFrame(()=>requestAnimationFrame(init))
}
