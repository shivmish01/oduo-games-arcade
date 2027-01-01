'use strict';
const inputVerb=matchMedia('(pointer: coarse)').matches?'Tap':'Click'
const $=id=>document.getElementById(id), board=$('board'),modal=$('modal'),say=s=>$('status').textContent=s
const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
const tier=l=>l>=20&&l%10===0?2:l%5===0?1:0
function side(l){
 if(tier(l))return tier(l)===1?(l===5?20:22):(l===20?26:28)
 if(l<=20)return [0,6,8,10,11,14,10,12,13,13,15,11,12,13,14,16,12,13,14,15,18][l]
 return [20,12,13,14,15,17,12,14,15,16][l%10]
}
function goal(l){
 if(l<=4)return l+1
 if(tier(l))return tier(l)===2?16:10
 return [0,3,4,4,5][l%5]
}
const shapes=['Square','Heart','Circle','Butterfly','Diamond','Ring','Cross','Hourglass','Crescent','Hexagon','Bow','Kite','Shield',
 'Cat','Apple','Fish','Pine','Flower','House','Mushroom','Spade','Rocket','Whale','Ghost','Crown','Cup','Rabbit','Acorn','Tulip','Star','Bear','Leaf','Bell']
const tour=[1,13,24,15,18,14,17,23,19,20,16,21,22,26,25,2,27,3,28,29,30,31,32,4,5,6,7,8,9,10,11,12]
const shape=l=>l<=2?0:tour[(l-3+7*Math.floor((l-3)/32))%32]
// Each occupied cell encodes the next step, or the direction of a tip.
// Equal layouts always have the same key regardless of piece ordering.
function key(g){
 let cells=new Uint8Array(g.n*g.n)
 for(const p of g.pieces)p.a.forEach(([x,y],i)=>{
  const q=p.a[i+1]
  cells[y*g.n+x]=q?1+dirs.findIndex(([dx,dy])=>dx===q[0]-x&&dy===q[1]-y):5+p.d
 })
 let a=0,b=0
 for(const c of cells){a=(Math.imul(a,31)+c)>>>0;b=(Math.imul(b,137)+c)>>>0}
 return a.toString(36)+'-'+b.toString(36)
}
const seen=new Map(),choices=new Map()
function generate(l){
 if(choices.has(l))return candidate(l,choices.get(l))
 const t=tier(l)
 let best,score=-Infinity,index
 for(let i=0;i<(t?15:20)||!best;i++){
  const g=candidate(l,i),owner=new Map()
  g.pieces.forEach(p=>p.a.forEach(c=>owner.set(String(c),p)))
  let depth=0,free=0
  for(const p of g.pieces.slice().reverse()){
   p.depth=1+Math.max(0,...p.ray.map(c=>owner.get(c)?.depth||0))
   depth=Math.max(depth,p.depth)
   if(p.depth===1)free++
  }
  if(!t&&depth>6&&i<12)continue
  const value=owner.size*.24+depth*[0,6,10][t]-free*[.3,5,8][t]+(t?40*(1-free/g.pieces.length):0)+g.pieces.length-(t?0:Math.abs(goal(l)-depth)*12)
  if(depth>=(i<40?[2,9,13][t]:2)&&value>score&&!seen.has(key(g))){score=value;best=g;index=i}
  if(i>=[4,5,7][t]&&best&&Math.max(...best.pieces.map(p=>p.depth))>=goal(l))break
 }
 
 seen.set(key(best),l);choices.set(l,index)
 return best
}
// Each path can face either way. Remove only paths with a clear exit,
// preferring exits unlocked by the longest previously removed chain.
function aimInward(pieces,n,allowed){
 const owner=new Map()
 pieces.forEach(p=>p.a.forEach(c=>owner.set(String(c),p)))
 const options=[]
 for(const p of pieces){
  for(const a of [p.a,p.a.slice().reverse()]){
   const tip=a.at(-1)
   const ends=[a]
   for(const [x,y] of dirs){
    const q=[tip[0]+x,tip[1]+y]
    if(allowed(q)&&!owner.has(String(q)))ends.push([...a,q])
   }
   for(const path of ends){
   const h=path.at(-1),prev=path.at(-2),d=dirs.findIndex(([x,y])=>x===h[0]-prev[0]&&y===h[1]-prev[1])
   const [dx,dy]=dirs[d],ray=[]
   for(let x=h[0]+dx,y=h[1]+dy;x>=0&&x<n&&y>=0&&y<n;x+=dx,y+=dy)ray.push(x+','+y)
   const deps=[...new Set(ray.map(c=>owner.get(c)).filter(Boolean))]
   if(!deps.includes(p))options.push({p,a:path,h,d,ray,deps})
   }
  }
 }
 for(const o of options)o.forced=!options.some(q=>q.p===o.p&&q.deps.length)
 const order=[],reserved=new Set()
 while(order.length<pieces.length){
  let pick,rank=-Infinity
  for(const opt of options){
   if(opt.p.depth||opt.a.length>opt.p.a.length&&(owner.has(String(opt.h))||reserved.has(String(opt.h)))||opt.deps.some(q=>!q.depth))continue
   const value=100*Math.max(0,...opt.deps.map(q=>q.depth))+opt.ray.length+(opt.forced?50:0)
   if(value>rank){rank=value;pick=opt}
  }
  const {p,a,h,d,ray}=pick
  if(a.length>p.a.length){
   const cell=String(h)
   owner.set(cell,p)
   for(const o of options)if(o.ray.includes(cell))o.deps.push(p)
  }
  Object.assign(p,{a,h,d,ray,depth:1+Math.floor(rank/100)})
  ray.forEach(c=>reserved.add(c))
  order.push(p)
 }
 pieces.splice(0,pieces.length,...order.reverse())
}
function candidate(l,i){
 let seed=(Math.imul(l,12345)+Math.imul(i,999983)+Math.floor(l/4294967296))>>>0
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const n=side(l),size=n*50,used=new Set(),pieces=[]
 const inside=([x,y])=>x>=0&&y>=0&&x<n&&y<n
 const kind=shapes[shape(l)]
 const allowed=([x,y])=>{
  if(!inside([x,y]))return false
  const a=Math.abs(2*x+1-n)/n,v=(2*y+1-n)/n,b=Math.abs(v)
  const u=(2*x+1-n)/n
  const oval=(cx,cy,w,h)=>((u-cx)/w)**2+((v-cy)/h)**2<=1
  const angle=Math.atan2(u,-v),r=Math.hypot(u,v)
  switch(kind){
   case 'Cat':return oval(0,.19,.98,.79)||a>.27&&a<.88&&v<0&&v>-.99+Math.abs(a-.73)*1.5
   case 'Apple':return oval(-.27,.21,.65,.78)||oval(.27,.21,.65,.78)||oval(.26,-.81,.29,.15)||a<.09&&v<0
   case 'Fish':return oval(-.23,0,.77,.56)||u>.29&&b<u-.24
   case 'Pine':return a<.17||[-.35,.08,.59].some((h,i)=>v<h&&a<(v+1-i*.29)*.94)
   case 'Flower':return r<.79+.18*Math.cos(6*angle)
   case 'House':return v<.04?a<v+1.04:a<.79&&(a>.17||v<.47)
   case 'Mushroom':return v<.14?oval(0,.12,1,1.09):a<.32+.12*v
   case 'Spade':return a<.15||v>.74&&a<v-.45||oval(-.38,.06,.58,.54)||oval(.38,.06,.58,.54)||v<0&&a<v+1
   case 'Rocket':return a<.52-.83*Math.max(0,-v-.38)&&v<.73||v>.06&&a<.38+.72*v&&a>v-.39
   case 'Whale':return oval(-.25,.18,.74,.65)||u>.18&&v<.58-u*.3&&v>-.38*u||u>.39&&v<-.22&&a+v>-.12&&b<.38+Math.abs(u-.7)
   case 'Ghost':return v<0?oval(0,0,.84,1):a<.84&&v<.85+.13*Math.cos(u*12)
   case 'Crown':return a<.87+.13*(-v)&&v<.78&&v>-.93+Math.min(a,1-a)*1.86
   case 'Cup':return a<.68&&v>-.66&&v<.67-a*a*.4||oval(.62,-.15,.38,.42)&&!oval(.62,-.15,.22,.23)||v>.79&&a<.95
   case 'Rabbit':return oval(0,.32,.8,.68)||((a-.39)/.22)**2+((v+.35)/.66)**2<1
   case 'Acorn':return oval(0,.12,.72,.85)||oval(0,-.36,.92,.35)||a<.13&&v<0
   case 'Tulip':return v<.2&&a<.83&&v>-.97+Math.min(a,.83-a)&&a*a<.46-v||a<.12||v>.33&&a<.89&&v<1.06-a*.61
   case 'Star':return r<.74+.25*Math.cos(5*angle)
   case 'Bear':return oval(0,.13,.86,.84)||((a-.61)/.37)**2+((v+.6)/.37)**2<1
   case 'Leaf':return Math.abs(u+v)*.55+(u-v)**2*.24<.73
   case 'Bell':return oval(0,-.06,.69,.81)||v>-.08&&v<.66&&a<.66+.51*v||a<.2

   case 'Heart':return a<1.04-Math.max(0,v+.18)*.81&&a>Math.max(0,-v-.61)-.01&&a+b<1.55
   case 'Circle':return a*a+b*b<1.04
   case 'Butterfly':return a<.16||b<.38+a*.85&&a+b<1.72
   case 'Diamond':return a+b<1.08
   case 'Ring':return a*a+b*b<1.07&&a*a+b*b>.14
   case 'Cross':return a<.46||b<.46
   case 'Hourglass':return a<.27+b
   case 'Crescent':return a*a+b*b<1.05&&((2*x+1-n)/n-.65)**2+b*b>.52
   case 'Hexagon':return a+.54*b<1.04
   case 'Bow':return b<.27+a
   case 'Kite':return a<1.06-(v<-.28?(-v-.28)*1.35:(v+.28)*.76)
   case 'Shield':return a+Math.max(0,v-.28)*1.28<1.01
   default:return true
  }
 }
 const step=([x,y],d)=>[x+dirs[d][0],y+dirs[d][1]]
 for(let k=0;k<(tier(l)?n*n*5:700);k++){
  let h=[Math.floor(rand()*n),Math.floor(rand()*n)],d=Math.floor(rand()*4),ray=[]
  if(!allowed(h)||used.has(String(h)))continue
  for(let q=step(h,d);inside(q);q=step(q,d))ray.push(String(q))
  if(ray.some(q=>used.has(q)))continue
  let a=[h],len=tier(l)?4+Math.floor(rand()*9):6+Math.floor(rand()*12),back=(d+2)%4
  while(a.length<len){
   let options=(a.length===1?[back]:[back,back,back,back,back,(back+1)%4,(back+3)%4]).filter(i=>{
    let q=step(a[0],i)
    return allowed(q)&&!used.has(String(q))&&!a.some(p=>String(p)===String(q))&&!ray.includes(String(q))
   })
   if(!options.length)break
   back=options[Math.floor(rand()*options.length)]
   a.unshift(step(a[0],back))
  }
  if(a.length<(k<200?4:2))continue
  a.forEach(q=>used.add(String(q)))
  pieces.push({a,d,ray,h})
 }
 // Grow tails without obstructing the reverse-order solution.
 const reserved=new Set()
 for(const p of pieces.slice().reverse()){
  p.ray.forEach(c=>reserved.add(c))
  while(p.a.length<22){
   const options=dirs.map((_,i)=>step(p.a[0],i)).filter(q=>allowed(q)&&!used.has(String(q))&&!reserved.has(String(q)))
   if(!options.length)break
   const next=options[Math.floor(rand()*options.length)]
   used.add(String(next));p.a.unshift(next)
  }
 }
 if(tier(l))aimInward(pieces,n,allowed)
 return {n,size,pieces,allowed}
}
let saved={}
try{saved=JSON.parse(localStorage.fluxPaper||'{}')}catch{}
try{
 const rows=JSON.parse(localStorage.fluxLayouts5||'[]')
 rows.forEach(([k,l,i])=>{seen.set(k,l);choices.set(l,i)})
}catch{}
let unlocked=saved.unlocked||1,l=unlocked,mute=!!saved.mute,game,historyList,mistakes,hints,ctx,busy
function save(){

 const resume=busy?null:{version:5,hearts:true,l,mistakes,hints,moves:historyList.map(p=>game.pieces.indexOf(p))}
 try{localStorage.fluxLayouts5=JSON.stringify(Array.from(seen,([k,l])=>[k,l,choices.get(l)]))}catch{}
 try{localStorage.fluxPaper=JSON.stringify({unlocked,mute,resume})}catch{}}
const textures=[
 // name, pitch, bend, decay, overtone, brush gain, filter
 ['Wood · original',1,.88,.13,2.71,.061,1350],
 ['Water drops',1.15,2.15,.17,2.02,.015,800],
 ['Frosted glass',2.25,.998,.34,3.12,.009,2100],
 ['Soft felt',.78,.74,.09,1.51,.12,620],
 ['Bubble pop',1.65,.32,.095,2.2,.018,900],
 ['Paper slide',.94,.8,.05,3.4,.155,2900],
 ['Tissue rustle',1.15,.88,.033,2.5,.083,5200],
 ['Card shuffle',.73,.69,.068,2.2,.19,1700],
 ['Page turn',.89,.83,.042,3,.13,3300],
 ['Kraft paper',.81,.74,.045,3.6,.16,2450],
 ['Silk glide',.86,.93,.08,2,.115,1450],
 ['Pencil stroke',1.34,.94,.034,2.4,.098,3900]
]
const impacts=[
 ['Match glide'],['Felt bump',188,.78,.09,.11,0],
 ['Wood knock',295,.84,.075,.097,.084],
 ['Bamboo tick',530,.91,.046,.066,.059],
 ['Soft rubber',320,.41,.13,.091,0],
 ['Porcelain',885,.995,.23,.041,.105],
 ['Paper tap',375,.75,.044,.046,0],
 ['Pebble click',430,.89,.066,.078,.036],
 ['Muted thud',137,.72,.14,.145,0],['Silent'],
 // tone, bend, decay, level, rebound, friction filter, friction length, noise, overtone
 ['Silk touch',205,.82,.095,.054,0,1150,.15,.24,1.6],
 ['Velvet pat',152,.7,.14,.092,0,720,.11,.33,1.82],
 ['Page flick',390,.67,.047,.029,.052,4400,.085,.19,2.25],
 ['Card edge',308,.88,.052,.064,.027,2950,.042,.25,3.8],
 ['Cork pop',365,.38,.115,.104,0,1550,.043,.16,2.5],
 ['Maple block',245,.96,.12,.089,.068,2100,.031,.14,3.92],
 ['Rain bead',345,2.18,.104,.06,0,3200,.02,.08,2.02],
 ['Foam bounce',222,.49,.14,.095,.114,910,.08,.18,1.52],
 ['Brush stop',185,.8,.063,.035,0,2200,.19,.21,1.8],
 ['Ice chips',1160,.99,.126,.031,.043,5300,.024,.085,2.67],
 ['Leather tap',177,.74,.108,.098,0,1760,.067,.27,2.98],
 ['Sand puff',125,.57,.16,.057,0,2750,.18,.185,2.2]
]
let impact=15
function knock(out,t){
 const [,hz,bend,tail,level,gap,cut,length,noise,partial]=impacts[impact]
 if(!hz)return
 for(const offset of gap?[0,gap]:[0]){
  const at=t+offset
  for(const ratio of [1,partial||(impact===5?2.39:3.15)]){
   const o=ctx.createOscillator(),v=ctx.createGain()
   const pitch=hz*ratio*(offset?.77:1)
   o.frequency.setValueAtTime(pitch,at)
   o.frequency.exponentialRampToValueAtTime(pitch*bend,at+tail*.55)
   v.gain.setValueAtTime(0,at)
   v.gain.linearRampToValueAtTime(level*(offset?.51:1)*(ratio===1?1:.17),at+.003)
   v.gain.exponentialRampToValueAtTime(.00001,at+tail)
   o.connect(v).connect(out);o.start(at);o.stop(at+tail+.005)
  }
 }
 if(cut){
  const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*length),ctx.sampleRate),a=buf.getChannelData(0)
  const attack=impact===18?.38:impact===10?.13:.025
  for(let j=0;j<a.length;j++){
   const u=j/a.length
   const env=u<attack?u/attack:Math.exp(-5*(u-attack)/(1-attack))
   a[j]=(Math.random()-.5)*noise*env*(impact===21?Math.random():1)
  }
  const src=ctx.createBufferSource(),lp=ctx.createBiquadFilter()
  lp.frequency.setValueAtTime(cut,t)
  lp.frequency.exponentialRampToValueAtTime(cut*.34,t+length)
  src.buffer=buf;src.connect(lp).connect(out);src.start(t)
 }
 if(impact===6||impact===8){
  const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*.075),ctx.sampleRate),data=buf.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=(Math.random()-.5)*.32*Math.exp(-6*j/data.length)
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  filter.frequency.value=impact===6?3700:1400
  source.buffer=buf;source.connect(filter).connect(out);source.start(t)
 }
}
let master,texture=10,volume=1
try{
 const prefs=JSON.parse(localStorage.fluxAudio)
 if(textures[prefs.texture]){texture=prefs.texture;impact=impacts[prefs.impact]?prefs.impact:0;volume=prefs.volume;mute=prefs.mute}
}catch{}
function mix(){
 if(master)master.gain.setTargetAtTime(mute?0:volume,ctx.currentTime,.008)
 try{localStorage.fluxAudio=JSON.stringify({texture,impact,volume,mute})}catch{}
 soundLabel()
}
function tone(f,steps=1,seconds=.22,pan=0){
 try{playSound(f,steps,seconds,pan)}catch{}
}
function playSound(f,steps,seconds,pan){
 if(studio.quiet||mute||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 if(!master){master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination)}
 const out=ctx.createStereoPanner()
 out.pan.value=pan;out.connect(master)
 const t=ctx.currentTime
 if(f===238&&impact)return knock(out,t)
 const [,scale,bend,decay,harmonic,brush,cutoff]=textures[texture]
 const gain=[1,.88,.53,.86,.86,.46,.13,.49,.18,.31,.12,.2][texture]
 for(let i=0;i<steps;i++){
  const hit=f===238
  const at=t+seconds*Math.sqrt(i/steps), pitch=scale*(hit?(i?174:238):f*(1+.16*i/steps))
  for(let ratio of [1,harmonic]){
   const o=ctx.createOscillator(),v=ctx.createGain()
   o.frequency.value=pitch*ratio
   o.frequency.exponentialRampToValueAtTime(pitch*ratio*bend,at+Math.min(.07,decay*.7))
   v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime((ratio===1?(hit?.135:.095):(hit?.031:.013))*gain*(1-.55*i/steps),at+.004)
   v.gain.exponentialRampToValueAtTime(.0001,at+decay)
   o.connect(v).connect(out);o.start(at);o.stop(at+decay+.01)
  }
 }
 if(texture>=6){
  // Shape the friction noise separately for a slide, two impacts and a finish.
  const hit=f===238,finish=steps===1
  const duration=hit?.16:finish?.29:seconds
  const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
  const data=buf.getChannelData(0)
  let grain=1
  for(let i=0;i<data.length;i++){
   const x=i/data.length
   if(i%Math.floor(ctx.sampleRate*.006)===0)grain=Math.random()
   let env=Math.sin(Math.PI*x)
   switch(texture){
    case 6:env*=.32+.65*grain+.19*Math.sin(37*x);break
    case 7:env*=.16+.84*Math.abs(Math.sin(5*Math.PI*x*x))**4;break
    case 8:env*=.19+.81*Math.exp(-48*(x-.64)**2);break
    case 9:env*=.34+grain*.65+(Math.random()<.003?1:0);break
    case 10:env**=1.7;break
    case 11:env*=.28+.72*Math.sin(10*x)**2;break
   }
   if(hit)env=Math.exp(-((x-.09)**2)*360)+.6*Math.exp(-((x-.64)**2)*290)
   data[i]=(Math.random()*2-1)*brush*env
  }
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  src.buffer=buf;filter.type=texture===11?'bandpass':'lowpass'
  filter.Q.value=texture===11?1.7:.64
  filter.frequency.setValueAtTime(cutoff*(texture===8?.2:1),t)
  filter.frequency.exponentialRampToValueAtTime(cutoff*(texture===10?.67:1),t+duration*.59)
  filter.frequency.exponentialRampToValueAtTime(cutoff*(texture===11?.64:.22),t+duration)
  src.connect(filter).connect(out);src.start()
  return
 }
 if(steps<2||f===238)return
 const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/a.length)*brush
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 src.buffer=buf;filter.frequency.value=cutoff;filter.frequency.exponentialRampToValueAtTime(420,t+seconds)
 src.connect(filter).connect(out);src.start()
}
function icon(id,path){
 $(id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
}
icon('restart','M4 4v6h6 M4 10a8.5 8.5 0 1 1 1 7')
icon('undo','M9 5l-6 6 6 6 M3 11h11q7 0 7 8')
icon('hint','M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M10 21h4')
function blocker(p){
 for(const cell of p.ray){
  const q=game.pieces.find(q=>!q.gone&&q.a.some(c=>String(c)===cell))
  if(q)return q
 }
}
function ink(a){
 const pts=a.map(q=>q.map(v=>25+50*v))
 let path='M'+pts[0]
 for(let i=1;i<pts.length-1;i++){
  const q=pts[i],toward=r=>q.map((v,j)=>v+(r[j]-v)*.18)
  path+=' L'+toward(pts[i-1])+' Q'+q+' '+toward(pts[i+1])
 }
 return path+' L'+pts.at(-1)
}
function draw(){
 let {n,size,pieces}=game
 board.setAttribute('viewBox','-10 -10 '+(size+20)+' '+(size+20))
 let dots=''
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(game.allowed([x,y]))dots+='<circle cx="'+(25+50*x)+'" cy="'+(25+50*y)+'" r="3.1" fill="#d5d7cf"/>'
 }
 board.innerHTML=dots
 pieces.forEach((p,j)=>{
  if(p.gone)return
  let g=document.createElementNS(board.namespaceURI,'g'),[x,y]=p.h.map(v=>25+50*v)
  p.el=g;g.style.color='#202b36';g.setAttribute('tabindex','0');g.setAttribute('role','button')
  g.setAttribute('aria-label','Arrow '+(j+1)+' '+['right','down','left','up'][p.d])
  let path=ink(p.a)
  g.innerHTML='<path d="'+path+'" stroke="transparent" stroke-width="49" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="'+path+'" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path transform="translate('+x+' '+y+') rotate('+90*p.d+')" d="M-9 -10 L11 0 -9 10 Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" fill="currentColor"/>'
  g.onclick=()=>move(p);g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)move(p)}}
  board.append(g)
 })
 update()
}
let pulse
function hearts(){
 const left=3-mistakes
 $('lives').innerHTML='♥'.repeat(left)+'<span>'+'♥'.repeat(mistakes)+'</span>'
 $('lives').setAttribute('aria-label',left+' lives left')
}
function endAttempt(delay){
 busy=true
 board.inert=true
 document.querySelectorAll('main button').forEach(b=>b.disabled=true)
 const current=game
 setTimeout(()=>{
  if(game!==current)return
  show('Game over','All three lives used. Try level '+l+' again with three fresh hearts.','Restart level',()=>start(l))
 },delay)
}
function update(){
 hearts()
 let total=game.pieces.length,k=historyList.length
 $('level').textContent='Level '+l
 $('difficulty').textContent=shapes[shape(l)]+['',' · HARD',' · EXTREME HARD'][tier(l)]
 $('difficulty').style.color=['#637975','#996018','#a83d4e'][tier(l)]
 $('count').textContent=k+' / '+total
 $('fill').style.width=100*k/total+'%';$('undo').disabled=!k
}
function zoom(active){
 const box=$('window')
 box.classList.toggle('zoomed',active)
 $('zoom').textContent=active?'2×':'1×'
 $('zoom').setAttribute('aria-pressed',String(active))
 box.scrollLeft=(box.scrollWidth-box.clientWidth)/2
 box.scrollTop=(box.scrollHeight-box.clientHeight)/2
}
$('zoom').onclick=()=>zoom(!$('window').classList.contains('zoomed'))
function start(num,resume){studio.stop();
 board.inert=false
 document.querySelectorAll('main button').forEach(b=>b.disabled=false)
 modal.close();for(const id of ["level","help","restart","hint"])$(id).disabled=false;l=num;busy=false;game=generate(l);historyList=[];mistakes=hints=0
 if(resume?.version===5){
  for(const index of resume.moves){
   const p=game.pieces[index]
   if(!p||p.gone||blocker(p))break
   p.gone=true;historyList.push(p)
  }
  mistakes=resume.hearts?resume.mistakes:0;hints=resume.hints
 }
 $('fill').style.transition='none'
 draw();zoom(false);$('zoom').hidden=game.n<14;save()
 $('fill').getBoundingClientRect()
 $('fill').style.transition=''
 say(historyList.length?'Welcome back.':l===1?inputVerb+' an arrow with a clear path out.':l===2?'Follow the tip. Choose anywhere on the line.':l===3?'A blocked arrow can move once its path clears.':l===4?inputVerb+' the bulb if you need a hint.':l===5?'Your first hard puzzle. Take your time.':l===20?inputVerb+' 1× to zoom, then drag to explore.':'')
 if(mistakes===3)endAttempt(0)
}
function move(p){
 if(busy||p.gone||p.el.parentNode!==board)return
 studio.start();let b=blocker(p),g=p.el,[dx,dy]=dirs[p.d]
 if(b){
  mistakes++;hearts();save()
  board.querySelectorAll('.hint').forEach(node=>node.classList.remove('hint'))
  pulse?.cancel()
  const shift=matchMedia('(prefers-reduced-motion: reduce)').matches?0:5
  const pose=v=>'translate('+dx*v+'px,'+dy*v+'px)'
  pulse=g.animate([
   {color:'#202b36',transform:pose(0)},
   {color:'#dc6449',transform:pose(shift),offset:.16},
   {color:'#dc6449',transform:pose(-shift*.38),offset:.42},
   {color:'#202b36',transform:pose(0)}
  ],{duration:440,easing:'ease-out'})
  tone(238,2,.128)
  say(['','Blocked. Two lives left.','Blocked. One life left.','No lives left.'][mistakes])
  if(mistakes===3)endAttempt(450)
  return
 }
 pulse?.cancel()
 p.gone=true;historyList.push(p);g.style.color='#27977d';update()
 g.style.pointerEvents='none';g.removeAttribute('tabindex');g.classList.remove('hint')
 const line=g.children[1],head=g.lastChild,len=line.getTotalLength()
 const [x,y]=p.h.map(v=>25+50*v)
 const dist=len+50*(dx>0?game.n-p.h[0]:dx<0?p.h[0]+1:dy>0?game.n-p.h[1]:p.h[1]+1)+24
 line.setAttribute('d',line.getAttribute('d')+' l'+dx*dist+' '+dy*dist)
 line.style.strokeDasharray=len+' '+(dist+len)
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(900,210+Math.sqrt(dist)*17)
 const timing={duration,easing:'cubic-bezier(.33333,0,.66667,.33333)',fill:'forwards'}
 tone(285+9*(p.a.length%6),Math.min(12,Math.ceil(dist/75)),Math.max(.22,duration/1000),(x/game.size-.5)*.7)
 line.animate([{strokeDashoffset:'0px'},{strokeDashoffset:-dist+'px'}],timing).onfinish=()=>g.remove()
 const pose=d=>'translate('+(x+dx*d)+'px,'+(y+dy*d)+'px) rotate('+90*p.d+'deg)'
 head.animate([{transform:pose(0)},{transform:pose(dist)}],timing)
 game.finish=Math.max(game.finish||0,performance.now()+duration)
 if(historyList.length<game.pieces.length)save()
 say('')
 if(historyList.length===game.pieces.length){
  studio.finish(l);busy=true;for(const id of ["level","help","restart","hint","undo"])$(id).disabled=true;unlocked=Math.max(unlocked,l+1);save()
  let current=game
  studio.delay(()=>{
   if(current!==game)return
   tone(620,1)
   say(mistakes+hints?'Level '+l+' complete':'Perfect clear')
   studio.delay(()=>{if(current===game)start(l+1)},950)
  },game.finish-performance.now())
 }
}
function show(title,body,label,action){
 modal.innerHTML='<small>ARROW FLUX</small><h2>'+title+'</h2><p>'+body+'</p><button class="primary">'+label+'</button>'
 modal.querySelector('button').onclick=action;modal.showModal()
}
modal.oncancel=e=>{if(busy)e.preventDefault()}
$('hint').onclick=()=>{
 if(busy)return
 let p=game.pieces.find(q=>!q.gone&&!blocker(q));hints++;save();zoom(false);p.el.classList.add('hint');say(inputVerb+' the green arrow.')
}
$('undo').onclick=()=>{if(!busy&&historyList.length){historyList.pop().gone=false;draw();save();say('Last arrow restored.')}}
$('restart').onclick=()=>start(l)
$('help').onclick=()=>show('How to play',inputVerb+' anywhere on an arrow to send it off the board. Its tip needs a clear path to the edge. If another arrow blocks it, free that one first. Each blocked tap costs one of three lives.','Got it',()=>modal.close())
$('level').onclick=()=>{

 show('Choose a level','<span id="levels"></span>','Back',()=>modal.close())
 for(let i=unlocked;i>=1;i--){
 let btn=document.createElement('button');btn.textContent=i;btn.disabled=i>unlocked;btn.onclick=()=>start(i);$('levels').append(btn)
 }
}
function soundLabel(){$('sound').setAttribute('aria-label','Sound settings')
 icon('sound','M3 9h4l5-5v16l-5-5H3z '+(mute||!volume?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8 M19 5q7 7 0 14'))}
$('sound').onclick=()=>{
 modal.innerHTML='<h2>Sound effects</h2><div id="tabs"><button>Glide</button><button>Collision</button></div><div id="current"></div><div id="sounds"></div><div id="samples"><button>Release</button><button>Collision</button><button>Clear</button></div><label id="mix"><input id="quiet" type="checkbox"> Mute <input aria-label="Volume" id="volume" type="range" min="0" max="100"></label><button id="done" class="primary">Done</button>'
 let hits=true
 const refresh=()=>{
  if(master){master.disconnect();master=null}
  mix()
  Array.from($('sounds').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===(hits?impact:texture))))
 }
 const list=()=>{
  $('sounds').replaceChildren()
  $('current').textContent=textures[texture][0]+' · '+impacts[impact][0]
  Array.from($('tabs').children).forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(Boolean(i)===hits))
   button.onclick=()=>{hits=Boolean(i);list()}
  })
  const items=hits?impacts:textures
  items.forEach(([name],i)=>{
   const b=document.createElement('button')
   b.dataset.index=i; b.textContent=name
   b.onclick=()=>{
    if(hits)impact=i;else texture=i
    $('current').textContent=textures[texture][0]+' · '+impacts[impact][0]
    refresh()
    if(hits)tone(238,2,.128);else tone(315,7,.57)
   }
   if(hits&&i>=10)$('sounds').insertBefore(b,$('sounds').children[i-10]);else $('sounds').append(b)
  })
  refresh()
 }
 list()
 Array.from($('samples').children).forEach((b,i)=>b.onclick=()=>{
  refresh();tone(...[[315,7,.57],[238,2,.128],[620]][i])
 })
 $('quiet').checked=mute
 $('quiet').onchange=e=>{mute=e.target.checked;refresh()}
 $('volume').value=Math.round(volume*100)
 $('volume').oninput=e=>{volume=e.target.value/100;mix()}
 $('volume').onchange=()=>tone(315,3,.26)
 $('done').onclick=()=>modal.close()
 refresh();modal.showModal()
}
soundLabel();start(saved.resume?.l||l,saved.resume)

studio.bind(()=>ctx)
