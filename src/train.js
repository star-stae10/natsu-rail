import {Ink,group,label,glow} from './art.js'

// A small fictional two-car local. All fittings are built from scratch.
export function localTrain(scene,z){
  const train=group(scene,4.9,-.34,z)
  const cream='#fff2cd',roof='#35566b',red='#d75335',dark='#152e45',paint='#158589',gold='#ffd388',glass='#325a70'
  for(let car=0;car<2;car++){
    const root=group(train,0,0,-car*13.5)
    const a=new Ink()
    const box=(...args)=>a.box(...args)
    box(0,.53,-6.3,2.58,.62,12.4,dark)
    box(0,1.93,-6.4,3.19,2.91,12.8,cream)
    box(0,1.02,-6.39,3.24,1.14,12.86,paint)
    box(0,1.63,-6.39,3.26,.104,12.88,red)
    box(0,1.71,-6.39,3.25,.034,12.87,gold)
    box(0,.54,-6.39,3.26,.075,12.9,roof)
    box(0,3.31,-6.4,3.31,.16,13,roof)
    box(0,3.45,-6.4,2.99,.18,12.87,'#6e8790')
    box(0,3.59,-6.4,2.42,.14,12.72,'#9db1b0')
    for(let j=0;j<4;j++){
      const z=-2.5-j*2.6
      box(0,3.78,z,1.54,.26,1.7,'#82949c')
      for(let i=-4;i<=4;i++)box(0,3.922,z+.15*i,1.08,.04,.06,roof)
    }
    for(let side of [-1,1]){
      const x=side*1.61
      for(let i=0;i<10;i++){
        const z=-.83-i*1.24
        const door=i===1||i===8
        if(door){
          box(x,.64+1.22,z,.075,2.48,1.17,'#285364')
          box(x*1.006,.63+1.22,z,.081,2.45,1.11,door?red:cream)
          box(x*1.011,1.86,z,.094,2.46,.028,dark)
        }
        const w=door?.42:1.02
        for(const offset of door?[-.256,.256]:[0]){
          const cz=z+offset
          box(x*1.024,2.411,cz,.038,1.135,w,roof)
          box(x*1.038,2.41,cz,.02,1.018,w-.09,glass,null,true)
          box(x*1.044,2.17,cz,.01,.48,w-.1,'#51879a',null,true)
          box(x*1.048,2.585,cz,.024,.044,w-.045,'#b6c5b8')
          box(x*1.048,2.86,cz,.028,.06,w-.07,dark)
          if(!door)box(x*1.057,1.871,cz,.052,.052,w+.05,'#f8edcd')
        }
      }
      for(const z of [-1.35,-2.85,-10,-11.5]){
        a.tube(side*1.21,.24,z,.385,.385,.235,dark,12,[0,0,Math.PI/2])
        a.tube(side*1.33,.24,z,.185,.185,.135,roof,12,[0,0,Math.PI/2])
      }
      box(x,1.51,-6.36,.052,.05,12.75,'#f7e3af')
      box(x,3.12,-6.36,.05,.043,12.75,'#918579')
      box(x,.425,-6.39,.096,.084,12.76,dark)
      box(side*1.48,.36,-2.06,.51,.125,1.28,roof)
      for(let j=0;j<5;j++)box(side*1.49,.28,-5-j*.62,.08,.26,.57,roof)
    }
    for(let k of [-1,1]){
      const x=k*1
      box(x,2.41,.03,1.005,1.191,.09,roof)
      box(x,2.42,.084,.899,1.048,.032,glass,null,true)
      box(x,2.66,.105,.89,.465,.015,'#5998ad',null,true)
      a.quad([x-.4,2.89,.119],[x-.18,2.89,.119],[x+.34,2.1,.119],[x+.12,2.1,.119],'#72acba')
      a.rod([x-.23,1.9,.134],[x+.18,2.47,.134],.019,dark)
      a.rod([x+.18,2.21,.134],[x+.18,2.68,.134],.022,dark)
      box(x,1.263,.09,.5,.33,.176,dark)
      a.tube(x,1.263,.2,.147,.147,.078,gold,14,[Math.PI/2,0,0],true)
      a.tube(x,1.263,.25,.105,.105,.038,'#fffada',14,[Math.PI/2,0,0],true)
      glow(root,x,1.26,.3,0xffc26d,1.09,.55)
      a.tube(k*1.38,.974,.092,.074,.074,.069,red,10,[Math.PI/2,0,0])
      box(k*1.25,.532,.07,.62,.164,.22,roof)
      a.rod([k*1.56,1.42,.119],[k*1.56,.59,.119],.027,cream)
      // Diamond pantograph
      a.rod([0,3.65,-1.16+k*.34],[0,4.17,-1.16+k*.85],.035,dark)
      a.rod([0,4.17,-1.16+k*.85],[0,4.91,-1.16],.035,dark)
    }
    box(0,4.91,-1.16,2.18,.083,.14,dark)
    box(0,1.84,.055,.87,2.68,.13,roof)
    box(0,1.92,.129,.8,2.47,.06,paint)
    box(0,2.39,.171,.69,1.08,.043,cream)
    box(0,2.39,.201,.57,.952,.02,glass,null,true)
    box(0,3.16,.136,1.14,.348,.13,dark)
    label(root,'海 灯',0,3.165,.209,.885,.315,'#ffedb7','#1d3746')
    box(0,.438,.25,1.97,.234,.43,dark)
    box(0,.24,.391,.53,.219,.33,roof)
    for(let i=0;i<3;i++)box(0,.864+i*.106,.183,.54,.054,.06,'#1d5369')
    box(0,1.35,.185,.56,.25,.04,dark)
    label(root,'N 2',0,1.35,.216,.5,.216,'#ffda88','#203549')
    a.build(root)
  }
  return train
}
