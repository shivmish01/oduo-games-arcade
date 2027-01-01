const $=id=>document.getElementById(id), board=$('board'),dialog=document.querySelector('dialog')
const colors=['#ff142d','#00e2f4','#ffca36','#69dc38','#ae7aff','#ff892c','#ff8de4','#4873ff','#019676','#fff7da'],symbols='♥●✦▲◆■✿★☀✚'
let mute=false,marks=true,level=0,openLevel=0,b,historyList,selected=-1
try{openLevel=Number(localStorage.moonwell1)||0}catch{}
function size(){

 const n=b.length,rows=n<=5||innerWidth>innerHeight*1.45?1:2
 board.style.setProperty('--w',Math.min(106,board.clientWidth/(Math.ceil(n/rows)*1.24),board.clientHeight/(rows*3.16))+'px')
 board.dataset.rows=rows
}
const full=x=>/^(.)\1{3}$/.test(x)
function start(l){studio.stop();
 audioFX.stop()
 document.querySelectorAll(".drop").forEach(d=>d.remove());dialog.close();level=l;b=levels[l].slice();historyList=[];selected=-1;size();draw()
}
function hint(){
 if(level===0&&!historyList.length)return selected<0?'Pick a bottle':(matchMedia('(pointer: coarse)').matches?'Now tap the empty bottle':'Now click the empty bottle')
 if(level<3)return selected>=0?'Match the top color or pour into an empty bottle':'One color per bottle'
 return ''
}
function draw(note){
 $('info').innerHTML='Level '+(level+1)+'<small>'+historyList.length+(historyList.length===1?" move":" moves")+"</small>"
 $('undo').disabled=!historyList.length
 $('msg').textContent=note||hint()
 board.replaceChildren()
 let row
 b.forEach((x,i)=>{
 if(i%Math.ceil(b.length/+board.dataset.rows)===0){row=document.createElement('div');row.className='row';board.append(row)}
 let t=document.createElement('button')
 t.className='tube'+(selected===i?' up':'')+(full(x)?' done':'')
 t.setAttribute('aria-label','Bottle '+(i+1)+', '+(x?[...x].reverse().map(c=>['rose','cyan','yellow','green','purple','orange','pink','blue','teal','cream'][c]).join(', '):'empty'))
 t.innerHTML='<span class=glass>'+[...x].map(c=>crystal.band(c)).join('')+'</span>'+(full(x)?'<span class=seal></span>':'')
 t.onclick=()=>tap(i);row.append(t)
 })
}
function tap(i){
 audioFX.unlock()
 if(stopPour){stopPour();if(dialog.open||$("garden").open)return}
 studio.start();let j=selected,x=b[j],y=b[i]
 if(j<0||i===j){selected=j<0&&y?i:-1;draw();return}
 let c=x.at(-1)
 if(y.length===4||y&&y.at(-1)!==c){
 draw(y.length===4?'That bottle’s full!':'The top colors need to match')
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
 dialog.innerHTML='<h2>Pick a level</h2><div id=grid></div><button id=visit>My gardens</button><button id=back> Back </button>'
 levels.forEach((_,i)=>{let t=document.createElement('button');t.textContent=i+1;t.disabled=i>openLevel;t.className=i===level?'gold':'';t.onclick=()=>start(i);$('grid').append(t)})
 $('visit').onclick=()=>{dialog.close();showGarden(false)}
 $('back').onclick=()=>dialog.close();dialog.showModal()
}
dialog.oncancel=e=>{if($('next'))e.preventDefault()}
$('reset').onclick=()=>start(level)
$('undo').onclick=()=>{if(historyList.length){b=historyList.pop();selected=-1;draw()}}
$('sound').onclick=()=>{mute=!mute;$('waves').setAttribute('d',mute?'M16 9L22 15M22 9L16 15':'M16 9Q19 12 16 15M19 5Q26 12 19 19');$('sound').setAttribute('aria-label',mute?'Turn sound on':'Turn sound off');mute?audioFX.stop():audioFX.unlock()}
$('marks').onclick=()=>{marks=!marks;$('marks').setAttribute('aria-pressed',marks);draw()}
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
 garden.innerHTML='<div id=scene></div><h2>'+title+'<span>'+n+'/12</span></h2><div id=reward>'+(win?celebration(level):n===12?'All 12 treasures found!':'Up next · '+chapter.names[index*12+n])+'</div>'+
 (win?'':'<button id=prev aria-label="Previous garden">‹</button>')+
 '<button class=gold id=next>'+(win?(final?'Play again':n===12?'Next chapter':'Next level'):'Back to puzzle')+'</button>'+
 (win?'':'<button id=forward aria-label="Next garden">›</button>')
 if(!garden.open)garden.showModal()
 chapter.mount($('scene'),win?n-1:n,index)
 if(win){
 chapter.reveal($('scene'),n)
 audioFX.reveal(index,$('scene'))
 }else{
 $('prev').disabled=!index
 $('forward').disabled=index>=5||openLevel<(index+1)*12
 $('prev').onclick=()=>showGarden(false,index-1)
 $('forward').onclick=()=>showGarden(false,index+1)
 }
 garden.oncancel=e=>{if(win)e.preventDefault()}
 $('next').onclick=()=>{audioFX.stop();garden.close();garden.replaceChildren();if(win)start((level+1)%levels.length)}
 garden.onclose=()=>{if(!garden.open)garden.replaceChildren()}
}

function celebration(i){
 const lines=[
 'A path to the garden!|The daisies are out!|Roses by the wall!|The pool is in place!|The spring is bubbling!|A new home for the lotus!|The fountain flows!|Golden poppies!|A dash of lavender!|The lanterns are lit!|Look who fluttered in!|Applewood is in bloom!',
 'A trail to the sea!|A little shade at last!|Coral bells in bloom!|The lighthouse is up!|A shell from the shore!|A shady spot for two!|Treasure on the beach!|Island flowers in bloom!|A trail of seashells!|Lanterns by the shore!|The beacon is glowing!|Pearl Cove sparkles!',
 'The first mossy steps!|Cherry blossoms!|The azaleas are out!|Time for tea!|A lantern for the path!|A pond for the lilies!|Across the moon bridge!|A tiny bonsai!|Pink lilies in bloom!|A pair of lanterns!|Paper lanterns aglow!|A shower of petals!',
 'A lane through the fields!|The apples are ripe!|Daisies in the meadow!|Welcome to the cottage!|A barrel of tulips!|Fresh flowers by the cart!|Ready for a ride!|A patch of buttercups!|Tulips along the lane!|The orchard lights are on!|Butterflies in the meadow!|Summer in Tulip Valley!',
 'A path through the snow!|The tree is dressed!|Fresh snow!|A gingerbread cottage!|Meet your snowy neighbor!|The sleigh is here!|Presents have arrived!|Little firs in the snow!|More gifts to open!|A warm glow inside!|The village lights are on!|Snowfall in Sugarpine!',
 'A path of crystals!|A willow in moonlight!|Moon lilies in bloom!|A fairy has moved in!|Crystals in the grass!|A pool of morning dew!|A flower lights the way!|A ring of mushrooms!|The garden glows!|Two little fairy lights!|Midnight butterflies!|All six gardens are yours!'
 ]
 return lines[Math.floor(i/12)].split('|')[i%12]
}
