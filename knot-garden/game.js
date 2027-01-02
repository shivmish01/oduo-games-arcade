const $=id=>document.getElementById(id), board=$('board'), c=board.getContext('2d')
const worlds=['Walnut Workshop','Japanese Bamboo Garden','Coastal Driftwood','Vintage Leather & Brass','White Marble & Gold','Enchanted Forest','Black Granite & Copper','Royal Mahogany','Frozen Crystal','Luxury Gemstones']
const tones=['#583421','#425723','#305866','#632712','#695536','#153822','#472823','#54101b','#296493','#181450']
let world=0, fixed=new Set(), blocked=new Set()
function surface(el,w){
 const k=w-1
 el.style.background=w?'url(worlds.jpg) '+(k%3*50)+'% '+(Math.floor(k/3)*50)+'% / 300% 300%':''
}
function decorate(){
 surface(board,world)
 document.body.style.setProperty('--tone',tones[world])
 document.body.style.backgroundBlendMode=world?'soft-light':'normal'
 $('world').textContent='World '+(world+1)+'  ·  '+worlds[world]
 $('tip').textContent=world<2?'Drag or swap pegs to untangle the cords.':blocked.size?'Padlocks stay fixed. Avoid crossed holes.':'Padlocks stay fixed. Move the other pegs.'
}
const colors=['#d73627','#08799c','#e59610','#7947ac','#00845b','#c52e79','#e35d1a']
function circle(ctx,x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
}
function finish(x,y,r,...stops){
 const gradient=c.createLinearGradient(x-r*.65,y-r*.8,x+r*.65,y+r*.8)
 stops.forEach((color,i)=>gradient.addColorStop(i/(stops.length-1),color))
 return gradient
}
function brass(x,y,r){return finish(x,y,r,'#654120','#ffecaa','#b47d36','#784418','#ffdf92')}
function peg(x,y,r,color){
 c.save();c.translate(x,y);c.scale(r/32,r/32)
 c.shadowColor='#210f05ab';c.shadowBlur=17;c.shadowOffsetX=7;c.shadowOffsetY=15
 circle(c,0,4,31,'#50230f');c.shadowColor='transparent'
 circle(c,0,2,31,finish(0,0,32,'#efc281','#aa5e25','#55260e'))
 circle(c,0,-3,31,color)
 circle(c,0,-3,31,finish(0,-3,31,'#ffffffae','#ffffff00','#00000011','#210800a0'))
 circle(c,0,-3,23,brass(0,-3,23))
 circle(c,0,-3,21,finish(0,-3,21,'#986031','#ffdfa0','#d49959','#814115'))
 if(world){
 const gem=['','#628327','#6cacbf','#783916','#fff7de','#0f804d','#c76635','#851826','#8fdcff','#453bc4'][world]
 circle(c,0,-3,20,finish(0,-3,20,'white',gem,gem,'#21172e'))
 for(let j=0;j<world+4;j++){
 c.save();c.translate(0,-3);c.rotate(j*2*Math.PI/(world+4))
 c.fillStyle=j%2?'#ffffff40':'#08002622'
 c.beginPath();c.moveTo(0,-19);c.lineTo(7,-12);c.lineTo(0,0);c.fill();c.restore()}
 c.restore();return
 }
 c.save();c.clip();c.rotate(.32)
 for(let j=-24;j<22;j+=1.6){
 c.beginPath();c.moveTo(-25,j);c.bezierCurveTo(-10,j+Math.sin(j)*4,8,j-3,25,j+2);c.strokeStyle='#60270033';c.lineWidth=.7;c.stroke()}
 c.restore()
 circle(c,0,-3,8,'#613608');circle(c,0,-3,7,brass(0,-3,7))
 c.fillStyle='#563416';c.fillRect(-4,-4,8,1.6)
 c.restore()
}
let state={level:1,open:1,sound:true,history:[]}
try{Object.assign(state,JSON.parse(localStorage.knotGarden1))}catch{}
const save=()=>{try{localStorage.knotGarden1=JSON.stringify(state)}catch{}}
let audio
function ping(freq){
 if(platform.quiet||!state.sound||!window.AudioContext)return
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*1.45,t+.1)
 gain.gain.value=.07;gain.gain.exponentialRampToValueAtTime(.0001,t+.32)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+.33)
}
let holes,n,drag,particles=[],frame,settle
function setup(level){
 world=Math.floor((level-1)/10)
 fixed.clear();blocked.clear()
 if(level>20){
 n=Math.min(7,5+Math.floor((level-21)/30)+(level%10===0?1:0))
 holes=Array.from({length:n*n},(_,i)=>[82+i%n*436/(n-1),82+Math.floor(i/n)*436/(n-1)])
 let seed=level*177
 const rand=max=>Math.floor((seed=seed*16807%2147483647)/2147483647*max)
 const goal=Array.from({length:n*2},(_,i)=>(i>>1)*n+(i%2)*(n-1))
 const locks=Math.min(n,world-1+Math.floor(((level-1)%10)/5))
 for(let j=0;j<locks;j++)fixed.add(((j+level)%n)*2+rand(2))
 while(blocked.size<Math.max(0,(world-3)*2+(world>=4?level%3:0))){
 const k=rand(n*n)
 if(!goal.includes(k))blocked.add(k)
 }
 // Preserve every solution socket and keep fixed ends in their solved positions.
 let best,score=-1
 for(let attempt=0;attempt<300;attempt++){
 const pool=holes.map((_,i)=>i).filter(k=>!blocked.has(k)&&!fixed.has(goal.indexOf(k)))
 const trial=goal.map((v,i)=>fixed.has(i)?v:pool.splice(rand(pool.length),1)[0])
 const pts=trial.map(k=>holes[k])
 if(pts.some((a,i)=>pts.some((b,j)=>(i>>1)!==(j>>1)&&intersects(a,pts[i^1],b,b))))continue
 const value=crossings(pts)
 if(value>score){score=value;best=trial}
 if(score>=n-2+Math.floor(((level-1)%10)/2)+Math.floor(world/3))break
 }
 return best
 }
 n=3+Math.floor((level-1)/4)
 holes=Array.from({length:n*n},(_,i)=>[82+i%n*436/(n-1),82+Math.floor(i/n)*436/(n-1)])
 const order=[[2,0,1],[2,1,0],[1,2,0],[2,0,1]][(level-1)%4]
 let pins=[]
 for(let i=0;i<n;i++){
 let row=n===3?order[i]:(level%4===1?(i+2)%n:n-i-1)
 pins.push(i*n,row*n+n-1)}
 if(level%4===3||level%4===0){
 let seed=level*177
 do{
 const pool=holes.map((_,i)=>i)
 pins=Array.from({length:2*n},()=>pool.splice(Math.floor((seed=seed*16807%2147483647)/2147483647*pool.length),1)[0])
 }while(crossings(pins.map(k=>holes[k]))<n-1||pins.some((v,i)=>pins.some((u,j)=>
 (i>>1)!==(j>>1)&&intersects(holes[v],holes[pins[i^1]],holes[u],holes[u]))))
 }
 return pins
}
function start(level,resume=false){
 const initial=setup(level)
 decorate()
 drag=null;particles=[];settle=null
 if(!resume||!state.pins)Object.assign(state,{level,pins:initial,history:[],help:null})
 update();platform.sync()
}
const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
function intersects(a,b,d,e){
 return side(a,b,d)*side(a,b,e)<=0&&side(d,e,a)*side(d,e,b)<=0&&[0,1].every(i=>Math.max(a[i],b[i])>=Math.min(d[i],e[i])&&Math.max(d[i],e[i])>=Math.min(a[i],b[i]))
}
function crossings(points){
 let total=0
 for(let i=0;i<points.length;i+=2)for(let j=0;j<i;j+=2)
 total+=intersects(points[i],points[i+1],points[j],points[j+1])
 return total
}
function draw(){
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,600)
 const pts=state.pins.map(k=>holes[k])
 const k=crossings(pts)
 if(settle&&!drag){
 const t=(performance.now()-settle.time)/350
 if(t>=1)settle=null
 else for(const [i,axis] of settle.items)pts[i]=pts[i].map((v,j)=>v+axis[j]*Math.sin(t*10)*Math.pow(1-t,2))
 }
 if(drag)pts[drag.index]=drag.pos
 for(const [id,[x,y]] of holes.entries()){
 if(blocked.has(id)){
 circle(c,x,y,16,'#2a1b16');c.strokeStyle='#ffeac6';c.lineWidth=4;c.beginPath()
 c.moveTo(x-6,y-6);c.lineTo(x+6,y+6);c.moveTo(x+6,y-6);c.lineTo(x-6,y+6);c.stroke();continue
 }
 circle(c,x,y+2,17,'#40200c66');circle(c,x,y,17,brass(x,y,17));circle(c,x,y,12,finish(x,y,12,'#110800','#2b180d','#82512a'))}
 c.lineCap='round'
 for(let i=0;i<n;i++){
 const a=pts[i*2],b=pts[i*2+1]
 function line(width,color,offset=0){
 c.beginPath();c.moveTo(a[0],a[1]+offset);c.lineTo(b[0],b[1]+offset);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 c.save();c.shadowBlur=10;c.shadowColor='#1d0b0099';c.shadowOffsetY=9;line(21,world?'#fff5dece':'#381b0f99');c.restore();line(19,colors[i]);line(17,'#42172933',1);line(14,colors[i],-2)
 c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
 for(let x=8;x<dist(a,b)-6;x+=12+world%4){
 for(let sign of [-1,1]){
 c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+2+world%5,sign*5,x+8,sign*7)
 c.strokeStyle='#260b0066';c.lineWidth=4;c.stroke()
 c.translate(3,0);c.strokeStyle='#ffffff40';c.lineWidth=3;c.stroke();c.translate(-3,0)
 }}
 c.restore();line(2,'#ffffff42',-5)}
 pts.forEach(([x,y],i)=>peg(x,y,i===drag?.index?39:Math.min(36,188/n),colors[i>>1]))
 for(const i of fixed){
 const [x,y]=pts[i]
 circle(c,x,y-2,17,'#171516')
 c.strokeStyle='#ffedb4';c.lineWidth=3;c.beginPath();c.arc(x,y-5,5,Math.PI,2*Math.PI);c.lineTo(x+5,y);c.stroke()
 c.fillStyle='#ffedb4';c.fillRect(x-8,y-4,16,12)
 }
 if(state.help&&!drag){
 const [a,b]=state.help.map(k=>holes[k])
 c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
 const end=dist(a,b)
 c.shadowColor='#301a05';c.shadowBlur=7;c.strokeStyle='#fff06a';c.lineWidth=7
 c.beginPath();c.arc(0,0,34,0,7);c.stroke()
 c.beginPath();c.moveTo(34,0);c.lineTo(end,0);c.lineTo(end-15,-12);c.moveTo(end,0);c.lineTo(end-15,12);c.stroke();c.restore()
 }
 const shown=drag?crossings(pts):k
 $('count').textContent=shown+' crossing'+(shown===1?'':'s')
 return k
}
function burst([x,y],amount){
 for(let i=0;i<amount;i++)particles.push({x,y,u:Math.random()*12-6,v:Math.random()*-10,t:40,color:colors[i%7]})
 if(!frame)frame=requestAnimationFrame(animate)
}
function animate(){
 draw();particles=particles.filter(p=>p.t-->0)
 for(let p of particles){p.x+=p.u;p.y+=p.v+=.42;circle(c,p.x,p.y,p.t/6,p.color)}
 frame=particles.length||settle?requestAnimationFrame(animate):null
}
function update(){
 const won=draw()===0,m=state.history.length,l=state.level
 $('win').hidden=!won
 if(won){
 state.open=Math.max(state.open,Math.min(100,l+1))
 const unlock=l%10===0&&l<100
 $('reward').hidden=!unlock
 if(unlock)surface($('reward'),world+1)
 $('message').textContent=l===100?'All 100 levels complete!':unlock?worlds[world+1]:'All untangled!'
 $('result').textContent='Level '+l+' · '+m+(m===1?' move':' moves')
 $('next').textContent=l===100?'Play again':unlock?'Enter new board →':'Next level  ›'}
 $('current').textContent='Level '+l
 if(won&&l===100)state.finished=true
 $('moves').textContent=m+(m===1?' move':' moves')
 $('undo').disabled=!m;$('sound').setAttribute('aria-pressed',state.sound);save()
 return won
}
function point(e){
 let r=board.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top].map(v=>Math.max(0,Math.min(600,v*600/r.width)))
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
board.onpointerdown=e=>{
 if(drag)return
 const pos=point(e),index=state.pins.findIndex(i=>dist(holes[i],pos)<Math.min(52,213/(n-1)))
 if(index<0||fixed.has(index))return
 board.setPointerCapture(e.pointerId);drag={index,pos,id:e.pointerId};draw();ping(310)
}
board.onpointermove=e=>{if(drag?.id===e.pointerId){drag.pos=point(e);draw()}}
board.onpointercancel=()=>{drag=null;draw()}
board.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const i=drag.index,p=state.pins,pos=point(e);drag=null
 const target=holes.findIndex(h=>dist(h,pos)<Math.min(80,217/(n-1)))
 if(blocked.has(target)||fixed.has(p.indexOf(target))||target<0||target===p[i])return draw()
 state.help=null;state.history.push([...p])
 const j=p.indexOf(target)
 const delta=holes[target].map((v,d)=>v-holes[p[i]][d])
 const axis=delta.map(v=>18*v/Math.hypot(...delta))
 settle={time:performance.now(),items:[[i,axis]]}
 if(j>=0)settle.items.push([j,axis.map(v=>-v)])
 if(j>=0)p[j]=p[i]
 p[i]=target
 const won=update();if(won)platform.win();else platform.sync();burst(holes[target],won?120:17);ping(won?850:490)
}
$('sound').onclick=()=>{state.sound=!state.sound;update();platform.sync();ping(440)}
$('restart').onclick=()=>start(state.level)
$('undo').onclick=()=>{drag=null;settle=null;state.help=null;state.pins=state.history.pop();update();platform.sync()}

$('next').onclick=()=>start(state.level%100+1)

const lockIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 0 1 12 0v2"/><rect fill="#ffdb62" stroke="#fff4ae" x="3" y="10" width="18" height="12" rx="3"/><path stroke="#73431a" d="M12 15v2"/></svg>'
$('brand').append(document.querySelector('h1').cloneNode(true))
let previous='home'
function show(id){
 for(const key of ['home','gallery','game'])$(key).hidden=key!==id
 platform.sync();window.scrollTo(0,0)
}
function home(){
 show('home')
 const sample=$('sample')
 surface(sample,world)
 surface($('stack').children[0],(world+2)%10)
 surface($('stack').children[1],(world+1)%10)
 const ctx=sample.getContext('2d')
 ctx.clearRect(0,0,600,600);ctx.drawImage(board,0,0,600,600)
 $('where').textContent=worlds[world]
 const done=!$('win').hidden
 $('play').querySelector('span').textContent=done?(state.level===100?'Play again':'Play level '+(state.level+1)):(state.history.length?'Resume':'Play')+' level '+state.level
}
function enter(l){
 if(l>state.open)return
 if($('choice').open)$('choice').close()
 if(l!==state.level||!$('win').hidden)start(l)
 show('game')
}
function choose(w){
 $('name').textContent=worlds[w]
 $('numbers').replaceChildren()
 for(let i=w*10+1;i<=w*10+10;i++){
 const b=document.createElement('button')
 b.disabled=i>state.open
 b.setAttribute('aria-label','Level '+i+(b.disabled?' locked':i<state.open||state.finished?' completed':' available'))
 b.innerHTML=i+(b.disabled?lockIcon:i<state.open||state.finished?'<small>✓</small>':'')
 if(i===state.open&&!state.finished)b.className='picker'
 b.onclick=()=>enter(i)
 $('numbers').append(b)
 }
 $('choice').showModal()
}
function gallery(from){
 previous=from
 $('progress').textContent=Math.ceil(state.open/10)+' of 10 boards unlocked  ·  '+(state.finished?100:state.open-1)+' of 100 levels solved'
 $('tiles').replaceChildren()
 worlds.forEach((name,w)=>{
 const tile=document.createElement('button'),first=10*w+1
 tile.disabled=first>state.open
 const done=state.finished?10:Math.min(10,state.open-first)
 const status=tile.disabled?'Beat level '+(first-1):done===10?'Complete ✓':done+' / 10 solved'
 tile.innerHTML='<span class="wood">'+(tile.disabled?lockIcon:'')+'</span><strong>'+name+'</strong><small>'+status+'</small>'
 tile.setAttribute('aria-label',name+(tile.disabled?' locked. ':'. ')+status)
 surface(tile.firstChild,w)
 tile.onclick=()=>choose(w)
 $('tiles').append(tile)
 })
 show('gallery')
}
$('play').onclick=()=>enter($('win').hidden?state.level:state.level%100+1)
$('house').onclick=home
$('browse').onclick=()=>gallery('home')
$('levels').onclick=()=>gallery('game')
$('close').onclick=()=>$('choice').close()
$('back').onclick=()=>show(previous)
