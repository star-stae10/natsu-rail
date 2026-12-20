import test from 'node:test'
import assert from 'node:assert/strict'
import {Sound} from '../src/audio.js'
import {worlds} from '../src/game.js'

test('audio stays silent before opt-in and schedules a distinct motif at each stop',t=>{
  let nodes=[],filters=[]
  const param=()=>({
    value:0,
    setTargetAtTime(v,t,span){assert(Number.isFinite(v+t+span));this.value=v},
    setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v},
    exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(v+t));this.value=v}
  })
  function node(){
    return {frequency:param(),gain:param(),connect(dest){return dest},start(t){this.at=t},stop(t){this.end=t}}
  }
  class Graph {
    constructor(){this.sampleRate=8000;this.currentTime=5;this.destination=node()}
    createGain(){return node()}
    createBuffer(n,size){return {getChannelData:()=>new Float32Array(size)}}
    createBiquadFilter(){const f=node();filters.push(f);return f}
    createBufferSource(){return node()}
    createOscillator(){const osc=node();nodes.push(osc);return osc}
    async resume(){}
  }
  const before=globalThis.AudioContext
  globalThis.AudioContext=Graph
  t.after(()=>{if(before)globalThis.AudioContext=before;else delete globalThis.AudioContext})
  const s=new Sound()
  s.where('sea');s.fire()
  assert.equal(nodes.length,0)
  assert.equal(s.toggle(),true)
  const tones=[],cutoffs=[]
  for(const {id,next} of worlds){
    s.where(id);cutoffs.push(filters[0].frequency.value)
    if(next){nodes=[];s.cue();assert(nodes.length>=3&&nodes.every(n=>n.end>n.at))}
    nodes=[];s.fire()
    assert(nodes.every(n=>n.at<n.end&&n.frequency.value>0))
    tones.push(nodes.map(n=>n.frequency.value).join('/'))
  }
  assert.equal(new Set(cutoffs).size,worlds.length);assert.equal(new Set(tones).size,worlds.length)
  assert.equal(s.toggle(),false)
  const n=nodes.length;s.fire();assert.equal(nodes.length,n)
})
