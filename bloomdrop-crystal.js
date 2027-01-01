// Shared front and back glass, in the same coordinates as the pour simulation.
const crystal=(()=>{
 const shape=new Path2D('M-26 11L-26 26C-26 38 -48 33 -49 62L-49 215Q-49 241 0 241Q49 241 49 215L49 62C48 33 26 38 26 26L26 11Z')
 const inside=new Path2D('M-22 8V27C-22 42 -44 39 -44 63V215Q-44 228 0 228Q44 228 44 215V63C44 39 22 42 22 27V8Z')
 function sheet(fn){
 const a=document.createElement('canvas');a.width=300;a.height=726
 const g=a.getContext('2d');g.scale(3,3);g.translate(50,0);fn(g);return a
 }
 function ramp(g,x,y,X,Y,list){
 const c=g.createLinearGradient(x,y,X,Y)
 list.forEach((v,i)=>c.addColorStop(i/(list.length-1),v));return c
 }
 const glass=['#174d51','#95f7f3','#fffdeb','#308585','#12555a','#d9ffff','#53958b','#e4fffa','#faffed','#89bca8','#145854','#ffe298','#296a62']
 const metal=g=>ramp(g,-49,0,49,0,glass)
 function ring(g,y,xr,yr,fill,stroke,width=1){
 g.beginPath();g.ellipse(0,y,xr,yr,0,0,Math.PI*2)
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 }
 function path(g,d,col,w){
 const p=new Path2D(d)
 if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=col;g.fill(p)}
 }
 const back=sheet(g=>{
 g.fillStyle=ramp(g,-49,0,49,0,['#286060cc','#5aaba288','#defaff66','#b4eee944','#77baad55','#3a827d99','#235d54cc']);g.fill(shape)
 g.lineWidth=1.8;g.strokeStyle='#265755';g.stroke(shape)
 ring(g,222,46,16,metal(g),'#fff4c8')
 ring(g,223,40,11,'#347a7c','#a9ffff')
 ring(g,224,37,8,'#bbf9df','#effffc')
 ring(g,226,28,5,'#ffffd688')
 })
 const front=sheet(g=>{
 g.save();g.clip(shape)
 g.fillStyle=ramp(g,-49,0,49,0,['#063839aa','#ffffff22','#fff0','#fff0','#fff0','#fff0','#fff0','#fff0','#112c5355']);g.fill(shape)
 g.strokeStyle=metal(g);g.lineWidth=7;g.stroke(shape)
 g.strokeStyle='#ffedb3';g.lineWidth=1.7;g.stroke(shape)
 path(g,'M-43 64Q-42 48 -20 42Q-34 53 -34 69L-37 131Q-40 106 -43 64',ramp(g,0,48,0,131,['#fff','#ffffff88','#fff0']))
 path(g,'M-43 75L-42 208Q-41 223 -31 226Q-38 214 -39 201Z','#eeffff8a')
 path(g,'M42 61Q39 81 40 129L42 186Z','#fffdcecc')
 path(g,'M-20 20L-13 20Q-16 31 -14 35L-21 34Z','#fff9')
 path(g,'M-45 218C-39 239 38 239 45 218C40 234 -40 234 -45 218','#ffffcf')
 path(g,'M-24 229Q-8 236 14 231Q-7 231 -24 229','#fff')
 path(g,'M-26 29Q-2 36 26 29','#ffffdf99',1)
 g.restore()
 const rim=ramp(g,-33,0,33,0,glass)
 path(g,'M-33 8C-34 -1 34 -1 33 8V15C34 26 -34 26 -33 15Z',rim)
 path(g,'M-33 8V15C-32 26 32 26 33 15V8','#205557',1.4)
 ring(g,8,33,7.8,rim,'#32665c',1)
 ring(g,7.5,30.5,6.4,null,'#ffffed',1.4)
 ring(g,8,25.8,5.1,ramp(g,0,3,0,13,['#153f42','#427f70','#8ec5ac']),'#c6ffea')
 path(g,'M-32 15C-30 22 27 24 32 15','#ffffed',1)
 for(let [x,y,s] of [[25,4,6],[34,44,8],[-37,225,4]]){
 g.save();g.translate(x,y);g.scale(s,s);g.shadowColor='#ffad03';g.shadowBlur=12
 path(g,'M0 -1Q.06 -.05 .87 0Q.06 .08 0 1Q-.09 .06 -.87 0Q-.06 -.06 0 -1','#fffde2');g.restore()
 }
 })
 function gloss(g){
 g.fillStyle=ramp(g,-45,0,45,0,['#27021470','#fff2','#fff0','#fff2','#fff0','#0b102433','#29051e77']);g.fillRect(-47,0,94,235)
 }
 const liquid=new Map()
 function layer(c){
 if(liquid.has(c))return liquid.get(c)
 const a=document.createElement('canvas');a.width=264;a.height=162
 const g=a.getContext('2d');g.scale(3,3);g.translate(44,0)
 g.fillStyle=colors[c];g.fillRect(-44,6,88,48);gloss(g)
 g.fillStyle=ramp(g,0,5,0,54,['#14002a52','#0000','#fff0','#ffffff22','#fff8']);g.fillRect(-44,6,88,48)
 ring(g,6,44,5.8,colors[c],'#ffffefba',1)
 ring(g,6,43,5,ramp(g,0,1,0,11,['#19083355','#fff1','#fffb']))
 path(g,'M-41 7Q-11 16 34 10Q-8 14 -41 7','#fff')
 for(const [x,y,r] of [[-27,27,2.1],[-23,31,1],[29,39,1.5],[35,34,.8]]){
 g.save();g.translate(x,y);ring(g,0,r,r,'#14295330','#fff6',.4);ring(g,-r*.6,r*.52,r*.26,'white');g.restore()
 }
 const token='--juice-'+c;document.documentElement.style.setProperty(token,'url('+a.toDataURL()+')');const ref='var('+token+')';liquid.set(c,ref);return ref
 }
 document.documentElement.style.setProperty('--front','url('+front.toDataURL()+')')
 document.documentElement.style.setProperty('--back','url('+back.toDataURL()+')')
 function band(c,portion=1){
 return '<i style="--liquid:'+layer(c)+';height:'+25*portion+'%">'+(marks&&portion>.78?symbols[c]:'')+'</i>'
 }
 return {inside,front,back,band,gloss}
})()
