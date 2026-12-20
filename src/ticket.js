// Hand-drawn ticket vignettes share the colours and silhouettes of the 3D locations.
const art={
  sea:`<path fill="#44b7ce" d="M0 0h140v98H0z"/><circle cx="41" cy="24" r="13" fill="#fff1ae"/>
  <path d="M0 37q11-13 19 1 14-1 18 6h13q14-12 25-3 17-16 22-7 16-27 27-13 10-2 16 7v34H0Z" fill="#fffbe5"/>
  <path d="M0 56h140v42H0z" fill="#1f92ad"/><path d="M5 64h41M0 78h24m84-16h32M14 68h15m77 14h33M3 87h59" stroke="#9fe9df" stroke-width="2"/>
  <path d="M55 60 27 98M77 60l41 38" stroke="#234655" stroke-width="4"/>
  <rect x="44" y="20" width="49" height="58" rx="8" fill="#214455"/><rect x="46" y="23" width="45" height="46" rx="5" fill="#ffe6b3"/>
  <path d="M46 52h45v20H46z" fill="#158389"/><path d="M46 49h45" stroke="#dc5a38" stroke-width="3"/>
  <path fill="#274c61" d="M49 29h11v15H49zM64 27h9v39h-9zM77 29h11v15H77z"/><circle fill="#feda7b" cx="56" cy="59" r="4"/><circle fill="#feda7b" cx="81" cy="59" r="4"/>`,
  dusk:`<path fill="#90568f" d="M0 0h140v98H0z"/><path fill="#f18b85" d="M0 27h140v71H0z"/><circle cx="74" cy="44" r="19" fill="#ffde90"/>
  <path d="M0 77V27l22-12 19 17v23h13v-9h8v29h19V58h11V36l25-13 23 13v52Z" fill="#573351"/>
  <path d="M7 43h25M4 53h24m77-10h29m-19 10h25" stroke="#ffaf6e" stroke-width="4" stroke-dasharray="4 5"/>
  <path d="M48 70h43l28 28H17Z" fill="#ce807e"/><path d="M39 79h63m-71 8h80M25 94h94" stroke="#77364b" stroke-width="3"/>
  <path d="M7 96l42-35v15m86 20L92 61v15" fill="none" stroke="#ee5335" stroke-width="5"/>
  <path d="M67 27 121 4 78 27Z" fill="#fff3bd"/><path d="M63 26 32 19 48 35Z" fill="#fff3bd"/>`,
  rain:`<path fill="#133d4e" d="M0 0h140v98H0z"/><path d="M19 0v98M67 0v98M114 0v98" stroke="#142d3c" stroke-width="18"/>
  <path d="M-5 11q15 23 38 6 14 25 31 9 18 8 23-4 17 11 29-3l24 14V0H0Z" fill="#247264"/>
  <path d="M0 72h140v26H0Z" fill="#366565"/><path d="M12 81h70m-58 6h30m-38 5h50" stroke="#d3a655" stroke-width="2"/>
  <path fill="#985633" d="M17 41h60v35H17Z"/><path fill="#ffdb82" d="M21 46h52v21H21z"/>
  <path d="M37 45v24m18-24v24" stroke="#975636" stroke-width="4"/><path d="M10 44h73l-7-12H21Z" fill="#193440"/>
  <path d="M101 81V38" stroke="#d05d44" stroke-width="4"/><circle cx="101" cy="39" r="11" fill="#f7eda9" stroke="#c56141" stroke-width="4"/>
  <g fill="#e2ff83"><circle cx="113" cy="58" r="2"/><circle cx="10" cy="24" r="2.5"/><circle cx="129" cy="41" r="2"/><circle cx="91" cy="69" r="2"/></g>`,
  aerie:`<path fill="#5cc7dc" d="M0 0h140v98H0z"/><circle fill="#fff9d7" cx="105" cy="23" r="15"/>
  <path fill="#fffcef" d="M0 29q11 2 21 12 19-3 20 9h49q4-14 15-9 9-20 24-12l11-7v57H0z"/>
  <path d="M4 68h43v7H4zm81 0h55v7H85z" fill="#79bebb"/><path d="M12 57h117L96 83 64 97 35 80z" fill="#477173"/>
  <path fill="#77ac5d" d="M16 51h108l8 10-43 3H35L9 59z"/><path d="M37 55V33m68 22V33" stroke="#76533d" stroke-width="6"/>
  <path fill="#207765" d="M12 37q-7-15 12-14 7-16 21-5 16-3 10 17Zm77-3q-4-17 13-15 10-16 21 2 14 0 9 11Z"/>
  <path d="M29 60v38m78-38v32" stroke="#9bffff" stroke-width="5"/><circle cx="71" cy="36" r="22" fill="none" stroke="#385c66" stroke-width="5"/>
  <circle cx="71" cy="36" r="22" fill="none" stroke="#ffe299" stroke-width="3"/><path d="M71 21l10 16-10 14-10-14z" fill="#22b8d0" stroke="#f8ffef" stroke-width="2"/>`,
  port:`<path fill="#79ccdc" d="M0 0h140v98H0z"/><circle cx="87" cy="31" r="18" fill="#fff6c6"/>
  <path d="M0 54q59-26 72-10 18-10 28-6 11-10 40-20v46H0Z" fill="#fff3d2"/>
  <path d="M0 56h140v42H0z" fill="#278eaa"/><path d="M66 73h52m-4 13h26M64 65h28" stroke="#8be1dc" stroke-width="3"/>
  <path d="M0 19h54v64H0Z" fill="#f9c185"/><path d="M0 4h35l24 19H0z" fill="#913c37"/>
  <path d="M8 27h13v14H8zm22 0h13v14H30zM3 51h46v24H3z" fill="#234d50"/><path d="M0 42h54l5 13H0Z" fill="#e95335"/>
  <path d="M6 48h50" stroke="#fff8db" stroke-width="13" stroke-dasharray="7 8"/>
  <path d="M0 77h54l34 21H0z" fill="#e59c60"/><path d="M109 28h18v35h-18z" fill="#da8055"/>
  <path d="M105 30l13-23 13 23z" fill="#266564"/><circle cx="118" cy="39" r="7" fill="#fff1c1"/><path d="M118 34v5l4 1" fill="none" stroke="#813f30" stroke-width="2"/>
  <path d="M91 44v31" stroke="#6d4636" stroke-width="2"/><path d="M88 48 72 69h16zM94 45v24h14z" fill="#fff6df"/>
  <path d="M68 73h47l-8 9H77z" fill="#b13b2d"/>`,
  camp:`<path fill="#ac91ca" d="M0 0h140v98H0z"/><circle cx="98" cy="24" r="16" fill="#ffdda5"/>
  <path d="M0 54 30 19l21 20L76 8l37 36 12-17 15 16v55H0Z" fill="#6982ab"/>
  <path d="M60 28 76 8l19 23-15-6-6 5-6-6zM0 59l36-9 71 8 33-8v48H0z" fill="#ecf4ff"/>
  <path d="M108 65l12-24h-5l10-20 10 20h-5l10 24z" fill="#224e56"/>
  <path d="M6 74l30-41h27l25 41z" fill="#f69046"/><path d="M36 33l27 41h25L63 33z" fill="#bf4737"/>
  <path d="M24 74l12-24 15 24z" fill="#ffe395"/><path d="M85 88l32-6m-32 0 32 6" stroke="#754034" stroke-width="5"/>
  <path d="M100 84q-13-4-8-20l5 5 4-18q24 29-1 33" fill="#ee5935"/><path d="M100 84q-6-7 2-15 8 13-2 15" fill="#ffec93"/>`,
  hall:`<path fill="#1b2851" d="M0 0h140v98H0z"/><circle cx="70" cy="38" r="34" fill="#4660b8" stroke="#f6ba5e" stroke-width="3"/>
  <path d="M70 8l6 20 15-9-10 15 18 5-18 4 8 12-15-7-4 17-4-17-16 8 10-13-19-4 19-5-9-15 14 9z" fill="#94e8ed"/>
  <circle cx="70" cy="38" r="11" fill="#fff9cc"/><circle cx="75" cy="35" r="9" fill="#344587"/>
  <path d="M0 80h140v18H0z" fill="#df8c58"/><path d="M0 0h140v11h-12l12 75h-26l-8-75H34l-8 75H0l12-75H0z" fill="#c8284b"/>
  <path d="M24 5 14 83M116 5l10 78" stroke="#f8ac61" stroke-width="4"/>
  <path d="M43 61h53v12H43zm3 12h4v16h-4zm42 0h4v16h-4zM43 60l48-21v5L48 61z" fill="#11172b"/>
  <path d="M46 68h48" stroke="#fff4ce" stroke-width="5" stroke-dasharray="3 1"/>`
}
export const stampPaths={
  sea:'M9 26q5-5 12 0t11 0M9 31q5-5 12 0t11 0M13 21a7 7 0 1 1 14 0',
  dusk:'M8 16l25-5-8 19-5-9Z M20 21l13-10M15 19l1 8 4-6',
  rain:'M7 23a13 11 0 1 1 26 0q-6-4-13 0-7-4-13 0M20 23v7q-1 4-5 1M20 8v4',
  aerie:'M20 11l6 9-6 9-6-9Z M10 24a11 11 0 1 1 20 0 M7 29l5-3 4 5 M33 29l-5-3-4 5',
  port:'M20 32V15m0 1q-6-4 0-9 6 5 0 9zm0 5q-8 0-9-8 7 1 9 8zm0 0q8 0 9-8-7 1-9 8zm0 7q-8 0-9-7 7 1 9 7zm0 0q8 0 9-7-7 1-9 7z',
  camp:'M10 31l20-4m-20 0 20 4 M20 24q-10-1-6-12l3 4 3-9q15 15 0 17Z',
  hall:'M14 27V13l14-4v15M14 17l14-4M14 27a4 3-20 1 1-8 0 4 3-20 1 1 8 0M28 24a4 3-20 1 1-8 0 4 3-20 1 1 8 0'
}
export function imprint(w){
  return '<svg class="imprint" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="20" cy="20" r="19"/><circle cx="20" cy="20" r="16.2" stroke-width=".9" stroke-dasharray="1 2"/><path d="'+stampPaths[w.id]+'"/></svg>'
}
export function ticketHTML(worlds,current,marks,errands=new Set()){
  const complete=marks.size===worlds.length
  const stations=worlds.map((w,i)=>{
    const here=w===current,stamped=marks.has(w.id),pending=errands.has(w.id)&&w.next
    const info=pending?'继续 · '+w.next.action:here?'本站 · 回起点':w.time+' · '+w.action
    return `<button class="stationrow ${here?'here':''}" data-go="${i}" aria-label="${here?'回到起点':'前往'}，${w.name}，${pending?info:stamped?'已盖章':w.action}">
      <svg class="scenic" viewBox="0 0 140 98" aria-hidden="true">${art[w.id]}</svg>
      <span><strong>${w.name}</strong><small>${info}</small></span>
      <span class="mark ${stamped?'stamped':''}">${imprint(w)}${w.stamp}</span>
    </button>`
  }).join('')
  const journey=worlds.map(w=>'<i class="'+(marks.has(w.id)?'taken':'')+'"></i>').join('')
  const pass='<div class="linepass" aria-hidden="true"><span>'+(complete?'全线纪念':'夏日漫游')+'</span><div>'+journey+'</div></div>'
  return `<div class="tickethead"><h2>夏境线</h2><span>漫游车票</span></div>
    <div class="perfs"></div>
    <p class="ticketintro">${complete?'邮戳已集齐。愿你记得这个夏天的声音。':'轻触站名出发，沿途收集声音邮戳。'}</p>
    <div class="stations">${stations}${worlds.length%2?pass:''}</div>
    <div class="perfs"></div>
    <div class="ticketfoot"><span>全线通用 · 可自由往返</span><b>${marks.size} / ${worlds.length}</b></div>`
}
export function postcard(view,w,stamped){
  const c=document.createElement('canvas')
  const cw=c.width=Math.max(view.width,800),pad=Math.round(cw*.036),width=cw-2*pad
  const height=Math.round(view.height/view.width*width),caption=Math.round(cw*.136)
  c.height=height+pad+caption
  const g=c.getContext('2d')
  g.fillStyle='#fff8e8';g.fillRect(0,0,cw,c.height)
  g.drawImage(view, pad,pad,width,height)
  const y=pad+height+caption*.53
  g.textBaseline='middle';g.fillStyle='#123e47'
  g.font='bold '+cw*.045+'px serif';g.fillText(w.name,pad,y)
  g.font=cw*.025+'px sans-serif';g.fillText('夏 境 线    /    '+w.time,pad+cw*.23,y+2)
  if(stamped){
    g.save();g.translate(cw-pad-caption*.4,y)
    g.rotate(-.19);g.scale(caption/56,caption/56);g.translate(-20,-20)
    g.strokeStyle='#c0563f';g.lineWidth=1.85
    g.beginPath();g.arc(20,20,19,0,Math.PI*2);g.stroke()
    g.stroke(new Path2D(stampPaths[w.id]));g.restore()
  }
  return c.toDataURL('image/jpeg',.938)
}
