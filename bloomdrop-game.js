const inputVerb=matchMedia('(pointer: coarse)').matches?'Tap':'Click'
const $=id=>document.getElementById(id), board=$('board'),dialog=document.querySelector('dialog')
const colors=['#ff4051','#18d5e8','#ffca36','#69dc38','#ae7aff','#ff892c','#ff8de4','#4873ff','#019676','#fff7da'],symbols='♥●✦▲◆■✿★☀✚'
let ctx,mute=false,marks=true,level=0,openLevel=0,b,historyList,selected=-1
try{openLevel=Number(localStorage.moonwell1)||0}catch{}
function fx(f){
 if(studio.quiet||mute||!window.AudioContext)return
 ctx??=new AudioContext();ctx.resume()
 for(let i=0;i<(f===360?4:1);i++){
 let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.052
 o.frequency.setValueAtTime(f+i*57,t);o.frequency.exponentialRampToValueAtTime(f*1.65+i*48,t+.09)
 v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(f===360 ? .047 : .017,t+.009);v.gain.exponentialRampToValueAtTime(.001,t+.13)
 o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+.14)
 }}
function size(){

 const n=b.length,rows=n<=5||innerWidth>innerHeight*1.45?1:2
 board.style.setProperty('--w',Math.min(106,board.clientWidth/(Math.ceil(n/rows)*1.24),board.clientHeight/(rows*3.16))+'px')
 board.dataset.rows=rows
}
const full=x=>/^(.)\1{3}$/.test(x)
function start(l){studio.stop();
 document.querySelectorAll(".drop").forEach(d=>d.remove());dialog.close();level=l;b=levels[l].slice();historyList=[];selected=-1;size();draw()
}
function draw(note){
 $('info').innerHTML='Level '+(level+1)+'<small>'+historyList.length+(historyList.length===1?" move":" moves")+"</small>"
 $('undo').disabled=!historyList.length
 $('msg').textContent=note||(selected>=0?inputVerb+' an empty bottle or match the top color.':level===0?inputVerb+' a bottle to lift it.':'Sort each color into its own bottle')
 board.replaceChildren()
 let row
 b.forEach((x,i)=>{
 if(i%Math.ceil(b.length/+board.dataset.rows)===0){row=document.createElement('div');row.className='row';board.append(row)}
 let t=document.createElement('button')
 t.className='tube'+(selected===i?' up':'')+(full(x)?' done':'')
 t.setAttribute('aria-label','Bottle '+(i+1)+', '+(x?[...x].reverse().map(c=>['rose','cyan','yellow','green','purple','orange','pink','blue','teal','cream'][c]).join(', '):'empty'))
 t.innerHTML='<svg viewBox="0 0 100 242"><path d="M26 10V26Q26 30 15 35Q2 41 2 58V218Q2 240 24 240H76Q98 240 98 218V58Q98 41 85 35Q74 30 74 26V10Z" fill="#ecffff" fill-opacity=".48" stroke="#225858" stroke-width="4"/></svg><span class=glass>'+[...x].map(c=>'<i style="--c:'+colors[c]+'">'+(marks?symbols[c]:'')+'</i>').join('')+'</span><svg viewBox="0 0 100 242"><rect x="19" y="1" width="62" height="15" rx="7" fill="#b3e3d7" stroke="#225858" stroke-width="4"/><path d="M27 6H61M12 70V55Q12 46 21 43L31 38M12 83V103" stroke="white" stroke-width="6" fill="none" stroke-linecap="round" opacity=".88"/><path d="M90 112V216Q90 230 79 230H24" stroke="white" opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/></svg>' 
 t.onclick=()=>tap(i);row.append(t)
 })
}
function tap(i){
 if(stopPour){stopPour();if(dialog.open||$("garden").open)return}
 studio.start();let j=selected,x=b[j],y=b[i]
 if(j<0||i===j){selected=j<0&&y?i:-1;fx(540);draw();return}
 let c=x.at(-1)
 if(y.length===4||y&&y.at(-1)!==c){
 fx(124);draw(y.length===4?'That bottle is full. Choose another.':'Choose an empty bottle or match the top color.')
 board.querySelectorAll('button')[i].animate({translate:['-4px','4px','0']},170);return}
 const source=x,destination=y
 historyList.push(b.slice())
 while(x.endsWith(c)&&y.length<4){x=x.slice(0,-1);y+=c}
 b[j]=x;b[i]=y;selected=-1
 pour(j,i,source,destination,source.length-x.length,checkWin)
}
function checkWin(){
 if(b.every(z=>!z||full(z))){
 studio.finish(level+1);const first=level>=openLevel
 openLevel=Math.max(openLevel,level+1);try{localStorage.moonwell1=openLevel}catch{}
 if(first&&level<chapter.names.length){showGarden(true);return}
 dialog.innerHTML='<h2>✦ '+(level===levels.length-1?'All sorted!':'Level '+(level+1)+' complete')+'</h2><p>'+historyList.length+' moves</p><button id=next>'+(level===levels.length-1?'Play again':'Next level')+'</button>'
 $('next').onclick=()=>start((level+1)%levels.length);dialog.showModal()
 }}
$('menu').onclick=()=>{
 dialog.innerHTML='<h2>Choose a level</h2><div id=grid></div><button id=visit>Gardens</button><button id=back> Back </button>'
 levels.forEach((_,i)=>{let t=document.createElement('button');t.textContent=i+1;t.disabled=i>openLevel;t.className=i===level?'gold':'';t.onclick=()=>start(i);$('grid').append(t)})
 $('visit').onclick=()=>{dialog.close();showGarden(false)}
 $('back').onclick=()=>dialog.close();dialog.showModal()
}
dialog.oncancel=e=>{if($('next'))e.preventDefault()}
$('reset').onclick=()=>start(level)
$('undo').onclick=()=>{if(historyList.length){b=historyList.pop();selected=-1;draw()}}
$('sound').onclick=()=>{mute=!mute;$('sound').textContent=mute?'×':'♪';fx(580)}
$('marks').onclick=()=>{marks=!marks;draw()}
onresize=()=>{stopPour?.();size();draw()}
document.addEventListener('click',e=>{
 if(stopPour&&e.target.closest('button:not(.tube)')&& !e.target.closest('#sound')){
 stopPour()
 if(dialog.open||$('garden').open)e.stopPropagation()
 }
},true)
start(Math.min(levels.length-1,openLevel))

function showGarden(win,index=Math.min(5,Math.floor(Math.max(0,openLevel-1)/12))){
 const garden=$('garden'),n=Math.min(12,Math.max(0,openLevel-index*12))
 const title=chapter.titles[index]
 const final=level===levels.length-1
 garden.innerHTML='<div id=scene></div><h2>'+title+' · '+n+' / 12</h2><div id=reward>'+(win?chapter.names[level]:n===12?'Garden complete':'Next · '+chapter.names[index*12+n])+'</div>'+
 (win?'':'<button id=prev aria-label="Previous garden">‹</button>')+
 '<button class=gold id=next>'+(win?(final?'Play again':n===12?'Next chapter':'Next level'):'Back to puzzle')+'</button>'+
 (win?'':'<button id=forward aria-label="Next garden">›</button>')
 if(!garden.open)garden.showModal()
 chapter.mount($('scene'),win?n-1:n,index)
 if(win){
 chapter.reveal($('scene'),n)
 const current=$('scene')
 setTimeout(()=>{if(garden.open&&current===$('scene'))fx(820)},450)
 }else{
 $('prev').disabled=!index
 $('forward').disabled=index>=5||openLevel<(index+1)*12
 $('prev').onclick=()=>showGarden(false,index-1)
 $('forward').onclick=()=>showGarden(false,index+1)
 }
 garden.oncancel=e=>{if(win)e.preventDefault()}
 $('next').onclick=()=>{garden.close();garden.replaceChildren();if(win)start((level+1)%levels.length)}
 garden.onclose=()=>{if(!garden.open)garden.replaceChildren()}
}

studio.bind(()=>ctx)
