export class Sound {
  constructor(){this.on=false}
  toggle(){
    if(!this.ctx){
      const ctx=this.ctx=new AudioContext()
      const master=this.bus=ctx.createGain()
      master.gain.value=0
      master.connect(ctx.destination)
      const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      const source=ctx.createBufferSource()
      source.buffer=noise;source.loop=true
      this.filter=ctx.createBiquadFilter()
      this.filter.type='lowpass'
      const level=this.level=ctx.createGain()
      level.gain.value=.18
      source.connect(this.filter).connect(level).connect(master)
      const lfo=ctx.createOscillator(),swell=ctx.createGain()
      lfo.frequency.value=.106;swell.gain.value=.08
      lfo.connect(swell).connect(level.gain)
      source.start();lfo.start()
    }
    this.on=!this.on
    this.ctx.resume().catch(()=>{})
    this.bus.gain.setTargetAtTime(this.on?.6:0,this.ctx.currentTime,.06)
    this.where(this.id)
    return this.on
  }
  note(f,d=0,v=.09,length=1.3,type='sine'){
    if(!this.on)return
    const ctx=this.ctx,t=ctx.currentTime+d
    const oscillator=ctx.createOscillator(),gain=ctx.createGain()
    oscillator.type=type;oscillator.frequency.value=f
    gain.gain.setValueAtTime(.00001,t)
    gain.gain.exponentialRampToValueAtTime(v,t+.018)
    gain.gain.exponentialRampToValueAtTime(.00001,t+length)
    oscillator.connect(gain).connect(this.bus)
    oscillator.start(t);oscillator.stop(t+length+.02)
  }
  where(id){
    this.id=id
    if(!this.on)return
    this.filter.frequency.setTargetAtTime({sea:590,dusk:360,rain:2700,aerie:870,port:425,hall:211,camp:720}[id],this.ctx.currentTime,.25)
    this.level.gain.setTargetAtTime(id==='sea'?.24:.1,this.ctx.currentTime,.4)
    this.note(523.25);this.note(784,.19,.05)
  }
  piano(i,d=0){
    const f=[261.63,293.66,329.63,392,440,523.25,587.33,659.25][i]
    this.note(f,d,.132,2.137,'triangle')
    this.note(f*2.003,d,.056,.896)
    this.note(f*3.007,d,.021,.319)
  }
  cue(){
    if(this.id==='hall'){
      for(let j=0;j<3;j++)this.note(660-j*110,.216*j,.092,.37)
      return
    }
    const notes=this.id==='aerie'?[146.83,220,293.66,440,587.33]:[659.25,987.77,1318.51]
    for(const [i,f] of notes.entries())this.note(f,i*.12,.08,1.6,'triangle')
  }
  fire(){
    if(this.id==='hall'){
      for(let i=0;i<8;i++)this.piano(i,i*.293)
      this.note(130.815,0,.09,3.48);this.note(196,1.172,.07,2.55)
      for(let k of [0,3,5])this.piano(k,2.414)
    }else if(this.id==='sea'){
      for(let d of [0,.28,.72])for(let [i,m] of [1,2.18,3.01,4.02].entries())this.note(746*m,d,.17/(1+i*1.54),2.53-i*.38)
      this.note(311,1.15,.071,2.4,'triangle');this.note(392,1.17,.05,2.25,'triangle')
    }else if(this.id==='dusk'){
      ;[330,494,659,741,988,1318].forEach((f,i)=>this.note(f,.124*i,.108,3))
    }else if(this.id==='aerie'){
      for(const [i,f] of [293.66,440,554.37,659.25,880,1174.66,1760].entries()){
        this.note(f,.15*i,.103,3.8)
        this.note(f*1.004,.15*i+.013,.047,2.9)
      }
    }else if(this.id==='camp'){
      // Short wood pops under a quiet rising chord.
      for(const [i,f] of [196,293.66,392,493.88,587.33].entries())this.note(f,i*.164,.067,2.18,'triangle')
      for(const [i,d] of [.03,.21,.49,.54,.88,1.27,1.644].entries())this.note(122+i%3*51,d,.047,.069,'triangle')
    }else if(this.id==='port'){
      this.note(174.61,0,.185,2.8,'triangle');this.note(261.63,.09,.07,2.6,'triangle')
      for(const [i,f] of [523.25,698.46,880,783.99,1046.5].entries())this.note(f,.65+i*.165,.096,1.73)
    }else{
      ;[523,784,1046,1175,1568].forEach((f,i)=>this.note(f,i*.19,.082,2.1))
    }
  }
}
