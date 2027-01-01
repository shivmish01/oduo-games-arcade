const chapter=(()=>{
const names=['The garden path','Daisies by the wall','A rose border','The sandstone pool','Spring water','A carved pedestal','The fountain flows','Golden poppies','Lavender lane','Orchard lanterns','Butterflies arrive','The festival lights']
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const grad=(id,...cs)=>`<linearGradient id="${id}">${cs.map((c,i)=>`<stop offset="${i/(cs.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const art=`<defs>
<radialGradient id="depth" cx=".5" cy=".55" r=".58"><stop stop-color="#079bbb"/><stop offset=".62" stop-color="#19cce0"/><stop offset=".83" stop-color="#62f6e6"/><stop offset="1" stop-color="#087b9b"/></radialGradient>
<linearGradient id="jet" x2="0" y2="1"><stop stop-color="#9dffff"/><stop offset=".32" stop-color="#23c7ea"/><stop offset=".8" stop-color="#64eaff"/><stop offset="1" stop-color="#eeffff"/></linearGradient>
<clipPath id="wet"><path fill-rule="evenodd" clip-rule="evenodd" d="M-70 -12H70V30H-70Z M-2 -1L-5 4L-7 3Q-8 10 -4 13L-7 17Q0 21 7 17L4 13Q8 10 7 3L5 4L2 -1Z"/></clipPath>${grad('apricot','#ff5d32','#ffc340','#fff0af')}${grad('azure','#477cff','#23e2ff','#e3fffc')}${grad('sand','#bd7542','#ffdb90','#fff1bf','#e5ae66','#a65b3d')}${grad('aqua','#128e90','#57e5d4','#30b5ca')}${grad('leaf','#116447','#6fb334','#abc836')}
<radialGradient id="halo"><stop stop-color="#ffffc1"/><stop offset="1" stop-color="#ffc627" stop-opacity="0"/></radialGradient></defs>`
const stone='url(#sand)',leaf='url(#leaf)',water='url(#aqua)',shadow='#39542252'
function add(x,y,body,d=0,kind='rise'){
 return `<g transform="translate(${x} ${y})"><g class="${kind}" style="animation-delay:${d}s">${body}</g></g>`
}
function flowers(x,y,color,count,scale){
 return `<g transform="translate(${x} ${y}) scale(${scale})">${series(count,i=>{
 let dx=(i%5-2)*18+Math.sin(i*17)*7,dy=Math.floor(i/5)*14+Math.cos(i*7)*6,h=23+12*Math.cos(i*13),delay=i*.065
 return add(dx,dy,oval(3,0,17,5,shadow)+
 `<path d="M0 0 Q-4 -9 0 -${h}" stroke="#387335" stroke-width="2" fill="none"/>`+
 series(5,k=>`<path transform="rotate(${k*34-68})" d="M0 1 Q-11 -8 0 -${14+5*Math.sin(k+i)}Q10 -10 0 1" fill="${leaf}"/>`)+
 add(0,-h,series(7,k=>`<g transform="rotate(${k*360/7})">${oval(0,-5,3.6,6,color)}${oval(-1,-8,1.8,2,'#ffffff77')}</g>`)+oval(0,0,4.8,4.8,'#cb6423')+oval(-1,-1,3.8,3.8,'#ffdf39'),delay+.32,'bud'),delay,'grow')
 })}</g>`
}
function lamp(x,y,d){
 return add(x,y,oval(3,1,20,5,shadow)+`<path d="M-11 0L-5 -10V-51H5V-10L11 0Z" fill="#644531"/><path d="M-3 -5V-50" stroke="#d09547" stroke-width="3"/><path d="M-13 -72L-9 -48H9L13 -72Z" fill="#ffeb75" stroke="#824027" stroke-width="4"/><path d="M-18 -72L0 -87L18 -72Z" fill="#245851"/>`+oval(0,-87,4,4,'#ffbe36')+oval(0,-60,31,31,'url(#halo)'),d)
}
function butterflies(){
 const routes=[
 'M0 0 C15 -12 39 -16 42 -40 S1 -73 -26 -52 S-33 13 -8 5 Q-4 3 0 0',
 'M0 0 C-29 -16 -57 -51 -28 -66 S52 -35 36 -4 Q26 15 0 0',
 'M0 0 C-13 -8 -23 -37 -50 -31 S-89 9 -58 17 Q-30 20 -15 4 Q-8 5 0 0',
 'M0 0 C10 -14 24 -39 52 -33 S93 1 66 13 Q24 33 0 0']
 return series(4,i=>{
 const warm=i%2,ink=warm?'#672736':'#202b60'
 const wing=`<g class="wing">
 <path fill="${ink}" d="M0 0C-9 -22 -29 -26 -21 -8Q-19 -3 -14 -2C-25 8 -8 19 -2 7Z"/>
 <path fill="url(#${warm?'apricot':'azure'})" d="M-2 -2C-7 -15 -23 -22 -18 -10Q-16 -4 -2 -2M-2 0C-19 -6 -18 11 -9 9Q-5 8 -2 0"/>
 <path d="M-2 -2L-16 -12M-2 0L-12 6" stroke="${ink}" stroke-opacity=".5" fill="none"/>
 ${oval(-19,-15,1.4,1.4,'ivory')}${oval(-20,-11,1,1,'ivory')}${oval(-12,6,2,2,'#fff4aa')}
 </g>`
 return add([81,313,132,264][i],[300,286,420,413][i],`<g class="flight" style="offset-path:path('${routes[i]}');--lap:${[7.6,9.2,6.7,8.5][i]}s;--beat:${[.34,.29,.38,.31][i]}s;--wait:${.55+i*.19}s">
 <g class="bank"><g transform="scale(${[1,.87,.82,1.04][i]})">
 ${wing}<g transform="scale(-1 1)">${wing}</g>
 <path d="M0 -5Q-1 -10 -5 -11M0 -5Q1 -10 5 -11" fill="none" stroke="${ink}" stroke-width="1.2"/>
 ${oval(0,0,2,8,ink)}${oval(0,-6,2.5,2.5,ink)}
 </g></g></g>`,i*.19,'bud')
 })
}
const assetBase=new URL('.',document.currentScript.src).href
const sprite=(name,x,y,w,h)=>`<image href="${assetBase}bloomdrop-${name}.png" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
function surface(){
 return oval(0,0,108,32,'url(#depth)')+series(23,i=>{
 const x=Math.sin(i*13)*85,y=Math.cos(i*11)*Math.sqrt(1-(x/100)**2)*25
 return `<g transform="translate(${x} ${y})"><path class="glimmer" style="animation-delay:-${i*.39}s" d="M-8 0q5 -2 9 0t7 0" stroke="#c1fffd" stroke-width="${i%3*.45+.65}" fill="none" stroke-linecap="round"/></g>`
 })
}
function splash(x,y,s,i){
 return `<g transform="translate(${x} ${y}) scale(${s})">
 ${series(2,k=>`<ellipse class="wavelet" style="animation-delay:-${i*.2+k*.65}s" rx="14" ry="4" fill="none" stroke="#dcffff" stroke-width="1.4"/>`)}
 ${oval(0,0,7,2.3,'#bbffff')}${series(7,k=>`<g class="spray" style="--dx:${(k-3)*3.7}px;--dy:${-5-6*Math.abs(Math.sin(k*9+i))}px;animation-delay:-${i*.31+k*.23}s">${oval(0,0,1.1,1.4,'white')}</g>`)}
 </g>`
}
function ribbon(d,w,i){
 return `<g class="ribbon" fill="none" stroke-linecap="round"><path d="${d}" stroke="#0976a2" stroke-opacity=".45" stroke-width="${w+1}"/><path d="${d}" stroke="url(#jet)" stroke-width="${w}"/><path d="${d}" stroke="#ecffff" stroke-width="${w*.29}" transform="translate(${-w*.24} -.4)" opacity=".85"/><path class="current" d="${d}" stroke="white" stroke-width="${w*.44}" style="--phase:-${i*.16}s"/></g>`
}
function flowing(){
 return `<g clip-path="url(#wet)">${oval(0,10,66,17,'url(#depth)')}</g>`+
 series(4,i=>{
 const sign=i%2?1:-1,x=sign*(i<2?44:25),y=i<2?12:19
 return '<g class="jets">'+ribbon(`M0 0 Q${x*.48} ${i<2?-63:-91} ${x} ${y}`,i<2?3.3:4.1,i)+splash(x,y,.56,i)+'</g>'
 })+series(4,i=>{
 const k=i%2?1:-1,outer=i<2,x=k*(outer?60:30),y=outer?17:24,ex=k*(outer?85:52),ey=outer?93:109
 return '<g class="falls">'+ribbon(`M${x} ${y} Q${ex} ${y-1} ${ex} ${ey}`,outer?6.3:8,i)+splash(ex,ey,1,i)+'</g>'
 })
}
const stages=[
()=>series(4,i=>add(200+Math.sin(i*2)*9,574-i*41,oval(3,5,51-i*3,15,shadow)+oval(0,2,50-i*3,15,'#b87c4a')+oval(0,0,50-i*3,14,'#ffe0a4')+oval(-12,-6,18,3,'#fff2c6'),.13*i)),
()=>flowers(71,237,'#fffce2',15,.95),
()=>flowers(327,238,'#ff5364',15,1),
()=>add(200,334,oval(5,54,132,42,shadow)+
 oval(0,51,127,42,'#875024')+oval(0,49,127,42,stone)+
 oval(0,44,128,42,'#ad6121')+oval(0,42,128,42,'#ffce68')+
 oval(0,40,127,42,stone)+oval(0,39,122,41,'#804517')+
 oval(0,36,121,42,stone)+oval(0,34,119,40,'#a36532')+
 sprite('pool',-128,-69,256,172)),
()=>add(200,335,surface(),0,'fillPool'),
()=>add(200,242,oval(5,94,46,13,'#06567d70')+sprite('lotus',-76,-45,152,170)),
()=>add(200,242,flowing(),0,'flow'),
()=>flowers(66,435,'#ff9620',20,1.28),
()=>flowers(334,438,'#a973ef',20,1.28),
()=>lamp(48,367,0)+lamp(352,367,.35),
butterflies,
()=>add(0,0,`<path d="M0 45Q200 125 400 45" stroke="#694929" stroke-width="2" fill="none"/>`+series(13,i=>{
 let x=20+i*30,y=45+.4*x*(1-x/400)
 return add(x,y,`<path d="M0 0V10" stroke="#5b4131" stroke-width="2"/><g class="glow" style="animation-delay:-${i*.41}s">${oval(0,15,29,29,'url(#halo)')}${oval(0,15,6,8,i%2?'#ffab40':'#ffe968')}${oval(-1,13,3,5,'#ffffcf')}</g>`,.08*i,'bud')
}),0,'flow')
]
const titles=['Applewood Garden','Pearl Cove','Sakura Springs','Tulip Valley','Sugarpine Village','Moonlit Hollow']
const rewards=[
'Beach trail|Coconut palm|Coral bells|Lighthouse|Shell collection|Sun umbrella|Pirate treasure|Island blooms|Shell spiral|Shore lanterns|Beacon light|Sea sparkles',
'Mossy steps|Cherry tree|Azalea bed|Tea pavilion|Stone lantern|Lotus pond|Moon bridge|Bonsai garden|Pink lilies|Twin lanterns|Paper lanterns|Cherry blossom breeze',
'Country lane|Apple tree|Wild daisies|Flower cottage|Tulip barrel|Flower wagon|Garden bicycle|Buttercups|Tulip borders|Orchard lights|Meadow butterflies|Summer bunting',
'Frosted steps|Evergreen|Snowdrifts|Gingerbread cottage|Snowman|Scarlet sleigh|Christmas parcels|Little firs|Gifts by the tree|Golden windows|Holiday lights|First snowfall',
'Crystal trail|Blue willow|Moon lilies|Fairy cottage|Magic crystals|Dew pond|Flower lantern|Mushroom ring|Glow garden|Twin fairy lights|Midnight butterflies|Fireflies'
]
function world(j){
 const pigment=['#ffa354','#ff94bf','#ff5057','#eefaff','#b284ff'][j]
 const palette=['#ffe5ab','#cec498','#ffd992','#c7e6fd','#86f4fb'][j]
 function item(c,x,y,w,d=0){
 const crop=[[12,4,232,243],[7,5,238,240],[6,7,238,233],[9,2,234,231],[8,0,235,238]][j]
 const [u,v,a,h]=crop
 const lift=[[0,0,0,0,.1],[0,0,0,.05,0],[0,0,0,.025,0],[0,0,0,.09,0],[0,0,0,0,0]][j][c]*w
 return add(x,y,oval(0,-4,w*.45,w*.085,'#25212d44')+`<svg x="${-w/2}" y="${-w+lift}" width="${w}" height="${w}" overflow="hidden" viewBox="${c*251+u} ${j*250+v} ${a} ${h}" preserveAspectRatio="none">${sprite('objects',0,0,1254,1254)}</svg>`,d)
 }
 function shine(x,y,r){return add(x,y,`<g class="glow">${oval(0,0,r,r,'url(#halo)')}</g>`,0,'flow')}
 function drift(){
 return add(0,0,series(38,i=>`<g transform="translate(${(53*i)%390} ${(127*i)%590})"><g class="mote" style="--s:${4+i%6}s;--t:-${i*.77}s">${j===4?oval(0,0,11,11,'url(#halo)'):''}${oval(0,0,2+i%2,j===1?5:2,j===1?'#ffb3d4':'#fffde5')}</g></g>`),0,'flow')
 }
 const path=()=>series(6,i=>add(191+24*Math.sin(i*.9+j),580-i*37,oval(1,3,34-i*2,11,shadow)+oval(0,0,34-i*2,10,palette)+oval(-6,-4,14,2,'#ffffff80'),.1*i))
 const pond=()=>add(206,462,oval(0,0,117,44,'#616f51')+oval(0,-3,116,44,palette)+surface()+series(5,i=>oval(62*Math.cos(i*2),20*Math.sin(i*2),9,4,'#6ec54a')),0,'fillPool')
 const pair=c=>item(c,44,570,74)+item(c,355,566,77,.2)
 const festoon=stages[11]
 return [path,()=>item(1,77,316,147),()=>j===3?add(65,327,oval(0,0,59,14,'#d8ecff')+oval(10,-5,44,16,'#eeeaff')):flowers(62,308,pigment,10,.78),
 ()=>item(0,210,378,196),
 ()=>item(j===0||j===2?4:2,328,330,103),
 [()=>item(2,71,440,130),pond,()=>item(2,68,447,127),()=>item(3,73,447,132),pond][j],
 [()=>item(3,319,465,123),()=>item(3,206,510,158),()=>item(3,316,466,146),()=>item(4,319,455,106),()=>item(3,321,457,134)][j],
 [()=>flowers(62,493,pigment,12,.87),()=>item(4,62,422,103),()=>flowers(62,492,'#ffd82b',10,.83),()=>pair(1),()=>item(4,69,430,120)][j],
 [()=>series(6,i=>item(4,77+i*20,552-24*Math.sin(i*.75),28,.1*i)),()=>flowers(324,436,pigment,12,.85),()=>pair(4),()=>item(4,108,532,67),()=>pair(2)][j],
 [()=>lamp(32,580,0)+lamp(362,550,.2),()=>pair(2),()=>lamp(118,558,0)+lamp(285,555,.25),()=>shine(179,314,26)+shine(258,314,26),()=>pair(3)][j],
 [()=>shine(226,231,45),festoon,butterflies,festoon,butterflies][j],
 j===2?festoon:drift]
}
const chapters=[stages,...rewards.map((r,j)=>{names.push(...r.split('|'));return world(j)})]
function mount(root,n,index=0){
 root.dataset.place=index
 root.style.background=index?'url("'+assetBase+'bloomdrop-places.png") '+((index-1)%3*50)+'% '+(index>3?100:0)+'% / 302% 201%':''

 root.innerHTML='<svg viewBox="0 0 400 600" aria-label="'+titles[index]+'">'+art+chapters[index].slice(0,n).map(f=>f()).join('')+'</svg>'
}
function reveal(root,n){
 const stages=chapters[+root.dataset.place]
 const svg=root.querySelector('svg')
 svg.insertAdjacentHTML('beforeend','<g class="fresh">'+stages[n-1]()+'</g>')
 const g=svg.lastElementChild
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 if(reduced)return
 const box=g.getBBox()
 for(const el of g.querySelectorAll('.rise,.grow,.bud,.fillPool,.flow')){
   el.style.animationDelay=(.52+(parseFloat(el.style.animationDelay)||0))+'s'
 }
 const anchors=+root.dataset.place?[[box.x+box.width/2,box.y+box.height/2]]:n===11?[[81,300],[313,286],[132,420],[264,413]]:n===10?[[48,307],[352,307]]:n===12?[[200,85]]:[[box.x+box.width/2,box.y+box.height/2]]
 anchors.forEach(([cx,cy],j)=>{
 const delay=j*(n===10?.35:.19)
 g.insertAdjacentHTML('beforeend',`<g class="cue" transform="translate(${cx} ${cy})">
 <g style="animation-delay:${delay}s" class="flash">${oval(0,0,56,56,'url(#halo)')}<path d="M-64 0Q-3 -2 0 -19Q3 -2 64 0Q3 2 0 19Q-3 2 -64 0" fill="#fffde0"/></g>
 ${series(8,k=>`<g transform="rotate(${k*45})"><g class="gather" style="animation-delay:${delay+.018*k}s">${oval(0,0,2.3,3.7,'#fffbd7')}</g></g>`)}
 </g>`)
 })
 if(n===11)return
 for(let i=0;i<14;i++){
 const a=i*2.4,x=box.x+box.width*(.5+.45*Math.cos(a)),y=box.y+box.height*(.5+.42*Math.sin(a))
 g.insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y})"><path class="spark" style="animation-delay:${.82+i*.064}s" fill="#fffdeb" stroke="#ffd038" d="M0 -10Q1 0 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10"/></g>`)
 }
}
return {mount,reveal,names,titles}
})()
