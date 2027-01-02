const woods=[['#ffbc55','#b66223'],['#ed7750','#a03b24'],['#f9d790','#bb8240'],['#d98949','#8f441d'],['#ffa850','#b95724']]
function sound(){mute=!mute;audioIcon.innerHTML=mute?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3ZM17 9l5 6m0-6-5 6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3ZM17 8q3 4 0 8M20 5q5 7 0 14"/></svg>';save();tick(600)}
function tick(f,d=.12){
 if(mute||platform.quiet)return
 try{ctx??=new AudioContext();ctx.resume()
 let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.46,t+d)
 g.gain.value=.18;g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)}catch{}
}
function grain(p){
 const x=95+(p.i*61)%112
 let lines=''
 for(let i=0;i<13;i++){
 let y=i*5-1, bend=y<30?-1:1
 lines+='<path d="M-5 '+y+' Q'+(x-35)+' '+(y+Math.sin(i+p.i)*6)+' '+(x-21)+' '+(y+bend*4)+' t47 0 T310 '+y+'" stroke="'+(i%3?'#793714':'#fff9c9')+'" stroke-width="'+(i%2?1:.6)+'"/>'
 }
 return '<svg preserveAspectRatio="none" viewBox="'+(p.v?'0 0 60 300':'0 0 300 60')+'"><g fill="none" opacity=".19" transform="'+(p.v?'translate(60 0) rotate(90)':'')+'">'+lines+'<path stroke="#733316" stroke-width="2" d="M'+(x-24)+' 27q24 -9 48 0q-24 10 -48 0Z"/><ellipse cx="'+x+'" cy="27" rx="10" ry="2" fill="#733316"/></g></svg>'
}
// Each rail lists its drilled grid positions. Repeated positions share a single bolt.
const boards=[
 '1-3 11-13','0-4 10-14 0-10 4-14',
 '0-12 4-12 12-17','0-2-4 0-12 4-12 10-12-14 12-17',
 '0-4 6-16 8-18 16-18','1-3 1-11 3-13 5-9 11-17 13-17',
 '2-10 2-14 10-14 10-16 14-18','0-14 4-10 0-4 10-14 10-17 14-17',
 '0-4 0-10 4-14 10-14 10-18 14-16','0-2-4 0-12 4-12 2-12-17 10-12-14 10-16 14-18',
 '1-3 1-10 3-14 10-12-14 12-17','0-4 0-16 4-18 5-9 16-18 5-18 9-16',
 '0-10 2-12 4-14 0-2-4 10-12-14 12-17','0-2-4 0-6-12 4-8-12 6-8 10-12-14 10-16 14-18 16-18',
 '2-5 2-9 5-11 9-13 11-13 11-17 13-17','0-4 0-10 4-14 10-14 0-8 4-6 6-18 8-16 16-18',
 '0-2-4 0-16 2-17 4-18 16-17-18 5-9','1-3 1-5 3-9 5-7-9 5-16 9-18 7-17 16-17-18 1-18 3-16',
 '0-12 4-12 2-12-17 0-2-4 10-12-14 10-17 14-17','0-4 0-10 4-14 10-12-14 0-12 4-12 10-18 14-16 16-18 12-17',
 '0-4 0-6 4-8 6-8 6-10 8-14 10-14 10-17 14-17','0-2-4 0-5-10 4-9-14 5-7-9 2-7-12 10-12-14 10-16 14-18 16-18 5-18 9-16',
 '0-2-4 0-12 4-12 2-12 10-12-14 10-15 14-19 15-19','1-3 1-11 3-13 5-7-9 11-13 5-17 9-17 7-17 1-9 3-5 11-17 13-17',
 '0-4 0-6-12 4-8-12 6-8 10-12-14 10-16 14-18 16-18 6-16 8-18','0-6-12 4-8-12 6-8 10-12-14 10-16 14-18 16-18 6-16 8-18 0-4 12-17 10-18 14-16',
 '0-4 4-13 0-15 4-19 0-11 2-17',
 '0-4 0-16 4-18 6-16 8-18 7-16 7-18 6-18 8-16 4-8 0-6',
 '0-4 2-5 2-9 9-18 5-16 9-16 5-18',
 '1-3 3-9 1-5 5-13 9-11 3-18 1-16 5-9 1-9 1-13 5-11',
 '0-4 0-15 11-15 13-19 4-7 0-7',
 '1-3 2-10 10-14 10-18 14-16 2-8 1-16 3-18 6-18 8-16 1-18',
 '1-3 1-18 3-16 3-6 1-8 3-13 1-11',
 '0-4 4-12 0-6 12-16 12-18 6-8 0-8 16-18 6-16 4-6',
 '0-4 0-6 4-8 0-10 4-14 6-19 8-15',
 '1-3 3-7 1-7 7-19 7-15 17-19 1-11 7-17 3-13 15-17 6-8',
 '0-4 2-16 2-18 2-9 5-18 9-16 5-9',
 '1-3 1-18 3-16 6-16 8-18 6-8 13-16 11-18 16-18 3-11',
 '1-3 3-18 1-16 11-17 13-17 3-11',
 '1-3 3-18 1-16 7-16 7-18 10-18 14-16 1-10 3-14 16-18',
 '0-4 2-10 2-14 2-18 16-18 2-16 4-18',
 '0-4 0-10 4-14 6-10 6-19 8-15 0-6 4-8 8-14 8-10',
 '0-4 4-17 15-19 0-10 4-14 10-17',
 '0-4 4-14 0-10 7-14 7-10 7-18 7-16 16-18 14-16 10-18 4-7',
 '1-3 1-17 3-17 17-19 7-19 15-17 3-19',
 '1-3 1-11 3-13 1-5 3-9 3-12 1-12 9-17 12-18 12-16 3-11',
 '0-4 4-8 0-6 8-18 6-16 7-13',
 '1-3 1-11 3-13 1-17 3-17 3-16 1-18 3-11 1-13',
 '1-3 3-18 1-16 14-18 10-16 8-10',
 '1-3 2-10 2-14 2-12 9-19 5-15 1-14 9-12 5-12 3-9',
 '0-4 0-15 4-19 6-19 8-15 7-15',
 '1-3 3-14 1-10 12-14 10-12 3-7 1-7 12-19 12-15',
 '1-3 3-18 14-18 10-16 6-8 6-16',
 '1-3 3-19 1-15 3-12 1-12 3-5 1-9 15-19 9-19 5-15 1-5',
 '1-3 1-10 3-14 7-14 7-10 7-19 15-19',
 '1-3 3-17 1-17 1-5 3-9 16-18 5-17 9-17 3-5 1-9',
 '0-4 4-18 0-16 16-18 12-16 12-18',
 '1-3 3-17 1-11 3-13 9-17 5-17 1-7 3-7 16-18 1-9 3-5 1-17',
 '0-4 0-15 4-19 4-17 0-17 15-17 17-19',
 '1-3 1-11 3-13 3-19 1-15 11-19 13-15 15-19 1-13 11-13 11-15',
 '1-3 3-11 1-15 3-19 3-12 1-12 1-13',
 '1-3 3-9 1-5 3-18 1-16 11-13 13-17 11-17 12-18 12-16',
 '1-3 3-6 1-8 8-14 8-15 15-19 8-10 6-14',
 '0-4 4-18 0-16 10-16 14-18 10-14 12-16 12-18 16-18 10-18 14-16 0-12',
 '0-4 2-8 2-6 8-18 6-16 7-13 11-13',
 '0-4 4-14 0-10 4-7 0-7 0-16 4-18 7-14 7-10 14-18 10-16 14-16',
 '0-4 2-6 2-8 4-19 13-19 11-15 7-13',
 '1-3 3-13 1-11 1-5 5-17 9-17 9-19 5-15 11-13 17-19 5-9',
 '1-3 1-11 3-13 7-15 7-19 3-7',
 '1-3 1-11 3-13 13-19 11-15 15-19 3-19 1-15 1-13 3-11 13-15 11-19',
 '0-4 0-12 8-12 2-16 2-18 0-10 4-14 16-18',
 '0-4 4-19 0-15 2-17 0-6 11-17 13-17 8-11 6-13 4-6 0-8',
 '1-3 2-10 6-14 6-19 15-19 8-10 2-8',
 '1-3 3-6 1-8 8-14 6-10 10-12 12-14 14-17 12-15 12-19',
 '1-3 3-6 1-8 8-18 13-16 11-18',
 '0-4 0-12 4-12 4-19 5-12 17-19 15-17 10-12 0-15 12-14',
 '0-4 0-15 4-19 2-5 15-19 2-15 2-19',
 '0-4 0-6 0-8 8-16 6-18 8-18 6-16 2-6 2-8 6-8 11-13 4-6',
 '1-3 3-12 1-12 3-18 1-16 3-9 1-5 12-16',
 '0-4 0-15 4-19 15-19 7-19 7-15 6-8 12-15 0-12 4-12 6-15 8-19 2-12',
 '0-4 4-12 0-12 0-15 4-19 12-19 12-15 10-14 15-19',
 '0-4 0-10 10-16 14-18 0-12 4-12 5-9 10-14 12-18 12-16 14-16 5-12 4-14',
 '0-4 0-15 4-19 7-15 0-12 4-7 0-7 7-19',
 '1-3 3-11 1-13 3-6 1-8 6-12 8-12 12-18 12-16 6-16 8-18 6-8 11-13',
 '1-3 3-16 1-18 3-18 1-16 14-18 10-16',
 '0-4 0-6 4-8 8-16 6-18 6-10 8-14 16-18 4-14 0-10 8-17 6-17',
 '0-4 4-6 0-8 8-18 6-16 6-17 8-17 4-18 0-16',
 '1-3 1-7 6-8 6-19 8-15 6-10 8-14 10-14 7-19 7-15 3-7',
 '1-3 3-18 1-16 5-18 9-16 2-18 2-16 5-9',
 '1-3 1-14 3-10 1-17 3-17 1-16 3-18 9-16 5-18 3-9 1-5',
 '0-4 4-6 0-8 8-11 6-13 4-19 0-15 4-8',
 '1-3 1-5 3-9 3-17 1-17 3-19 1-15 5-9 9-19 5-15 1-9 3-5 5-17',
 '0-4 4-18 0-16 6-16 8-18 0-6 4-8',
 '1-3 1-17 3-17 15-19 1-13 3-11 9-13 5-11 11-19 9-11 5-13',
 '1-3 3-18 1-16 3-7 1-7 8-14 6-10 10-14',
 '0-4 0-6 0-15 4-19 7-15 7-19 8-14 6-10 8-17 6-17 7-17 15-19 14-17',
 '1-3 3-18 6-18 8-16 3-7 1-7 16-18',
 '1-3 1-7 3-7 3-18 1-16 9-13 5-11 3-17 1-17 1-9 3-5',
 '0-4 4-14 0-10 7-14 7-10 14-16 10-18 7-9 5-7',
 '0-4 4-7 2-5 2-9 5-11 7-13 11-18 13-16 9-13 9-11 5-7 7-9 5-13',
 '0-4 4-6 0-8 6-18 8-16 6-10 6-14 8-10 8-17',
 '0-4 4-8 0-6 8-16 6-18 13-16 11-18 4-6 0-8 8-18 6-16 11-13 8-11',
 '0-4 4-8 0-6 6-8 7-18 7-16 0-16 4-18 6-16',
 '1-3 1-10 3-14 14-16 10-18 10-16 14-18 10-14 1-14 3-10 1-18 1-16',
 '1-3 1-7 3-7 6-8 1-16 3-18 14-18 10-16 8-14',
 '0-4 0-15 15-19 10-14 7-10 4-14 2-14',
 '0-4 4-17 0-17 14-17 10-17 5-15 9-19',
 '0-4 0-15 4-19 0-17 4-17 0-12 4-12',
 '1-3 3-18 1-16 3-10 1-14 16-18 1-9 3-5 9-17 5-17',
 '0-4 0-13 4-11 5-13 9-11 13-16 11-18 5-11 9-13',
 '0-4 0-12 6-8 8-19 6-15 4-19 0-15',
 '1-3 3-7 1-7 7-19 7-15 6-8 6-10 8-14',
 '1-3 1-11 3-13 13-17 11-17 1-18 3-16 3-11',
 '0-4 4-19 12-19 12-15 8-12 6-12 7-15 7-19 0-15 10-12',
 '1-3 1-16 3-18 9-16 5-18 16-18 3-16',
 '0-4 0-10 4-14 6-10 8-14 6-19 8-15 0-8 6-14',
 '1-3 3-19 1-15 7-19 7-15 3-13 11-19 13-15 3-7',
 '0-4 0-6 0-10 4-14 6-19 8-15 4-6',
 '1-3 3-5 1-9 5-7 7-9 7-14 7-10 7-19 7-15',
 '0-4 0-16 4-18 4-14 0-10 10-16 14-18 10-14 14-16',
 '0-4 0-13 4-11 11-18 13-16 16-18 2-13',
 '0-4 0-10 4-14 4-7 0-7 4-17 0-17 15-19',
 '1-3 1-13 3-11 5-13 9-11 11-17 13-17 16-18',
 '1-3 3-6 1-8 6-12 8-12 6-14 8-10 12-19 12-15 15-19',
 '1-3 2-10 2-14 14-16 7-16 7-18 3-14 1-10',
 '1-3 1-15 3-19 7-19 7-15 1-11 3-13 11-13',
 '0-4 2-9 2-14 2-10 2-19 2-15 5-9 2-5 15-19',
 '0-4 4-8 0-6 8-18 6-8 8-16 6-18 7-17 7-11',
 '1-3 1-7 3-7 5-7 1-16 7-9 14-16 10-16 14-18 16-18',
 '0-4 0-6 4-8 0-15 4-19 11-15 13-19 15-19',
 '0-4 2-17 13-17 11-17 2-9 2-5 12-16 12-18 16-18',
 '1-3 3-11 1-13 6-16 8-18 6-18 8-16 16-18 1-8',
 '1-3 1-15 3-19 1-5 3-9 1-13 3-11',
 '0-4 4-7 7-19 7-15 11-13 11-17 13-17 4-19 0-15',
 '0-4 2-13 4-11 11-19 13-15 0-13 4-19 0-15 15-19',
 '1-3 3-6 1-8 8-14 6-10 10-14 12-18 12-16',
 '0-4 2-8 2-6 2-17 7-16 7-18 4-8 6-18',
 '0-4 2-8 6-8 6-16 8-18 10-16 14-18 14-16',
 '0-4 0-7 4-7 7-11 7-13 9-11 5-13 7-17 16-18',
 '1-3 3-18 1-16 1-12 9-17 5-17 3-12 12-16 12-18',
 '1-3 3-11 1-13 3-9 1-5 11-18 13-16 1-9 3-5',
 '1-3 1-9 3-5 5-15 9-19 3-9 1-5',
 '1-3 1-16 3-18 13-17 5-17 3-9 5-9',
 '1-3 3-10 1-14 10-18 14-16 12-14 10-12 12-16 16-18 3-12 1-12',
 '1-3 3-6 6-13 8-11 11-17 13-17 13-15 11-19',
 '0-4 0-15 7-15 7-19 12-15 12-19 17-19 15-17 4-19 7-10',
 '1-3 3-12 9-12 5-12 3-18 10-18 14-16 12-16',
 '1-3 3-14 1-10 3-7 1-7 7-19 7-15 15-19 7-10',
 '1-3 1-5 3-9 1-12 9-18 5-17 9-17 16-18 5-16 3-12',
 '0-4 0-10 4-14 10-18 14-16 10-16 14-18 10-14 9-16',
 '0-4 4-19 0-15 7-19 7-15 4-8 0-6 6-10',
 '0-4 0-12 4-12 0-15 15-17 17-19 5-11 9-13 9-19',
 '1-3 3-16 1-18 14-16 10-18 8-16 6-18 6-14 8-10 8-14',
 '1-3 3-6 1-8 3-11 1-13 11-15 13-19 6-8 1-11 3-13',
 '0-4 0-6 4-8 0-15 4-19 6-13 8-11 11-15',
 '1-3 3-18 8-11 6-13 3-16 1-16 6-8 6-18',
 '1-3 1-16 3-18 10-16 14-18 7-18 7-16 1-10 10-14',
 '1-3 3-7 1-7 7-15 7-19 11-13 1-15 3-19 1-11 3-13',
 '1-3 3-7 1-7 7-17 15-17 17-19 13-15 7-15 7-19 2-8 2-6 11-19',
 '1-3 3-11 11-13 11-15 13-19 1-8 3-6 3-13 1-13',
 '1-3 1-11 3-13 1-13 3-11 13-16 11-18 6-8',
 '1-3 2-6 2-8 6-10 8-14 8-15 6-19 8-10 6-14 10-14',
 '0-4 4-14 0-10 10-18 14-16 0-6 4-8 4-18 0-16',
 '0-4 4-14 0-10 14-18 10-16 5-18 9-16 10-18 14-16 16-18 10-14',
 '1-3 3-7 1-7 7-19 7-15 6-8 8-14 6-10 15-19 6-19',
 '0-4 4-18 0-16 4-14 0-10 0-8 4-6 12-18 12-16 16-18',
 '0-4 4-19 2-6 2-8 8-12 6-12 10-14 0-15',
 '0-4 4-6 4-8 0-6 8-11 6-13 13-16 11-18 16-18',
 '1-3 1-14 3-9 1-5 1-16 3-18 3-10 3-5 1-9 16-18',
 '0-4 2-5 2-9 0-7 4-7 9-16 0-17 4-17 7-18 7-16',
 '0-4 0-11 4-13 4-7 11-13 12-18 12-16 0-7 4-12',
 '1-3 3-10 1-14 14-18 10-16 1-9 3-5 3-9 1-5 3-16',
 '1-3 1-13 3-11 11-13 6-16 8-12 6-12 3-18 2-8 2-6',
 '1-3 3-12 1-12 1-15 3-19 15-19 12-15 12-19 2-19 2-15 2-12',
 '1-3 1-18 3-16 14-16 10-18 1-8 3-6 10-16',
 '0-4 0-12 6-8 11-13 12-16 12-18 8-12 16-18',
 '0-4 4-19 0-15 5-7 7-9 7-10 7-14 15-19',
 '0-4 4-8 0-6 8-12 8-19 6-15 6-8 6-12 12-15 4-19',
 '1-3 3-6 1-8 3-13 1-11 13-19 11-15 6-12 8-12 1-13 3-11 15-19',
 '0-4 4-19 0-15 11-15 13-19 5-17 9-17 4-12 0-12',
 '1-3 3-9 3-5 1-9 9-19 5-15 1-15 3-19 1-5 5-9',
 '0-4 0-6 4-8 6-8 4-19 0-15 6-12 8-12 7-13 7-11',
 '1-3 3-10 1-14 14-16 10-18 5-18 9-16 3-5 1-9',
 '1-3 1-5 1-11 3-13 11-13 11-15 13-19 3-9 5-9 5-11 9-13',
 '0-4 0-16 4-8 0-6 16-18 6-18 8-16 6-8 8-18 6-16 4-18',
 '1-3 1-9 3-7 1-7 7-18 10-18 14-16 5-9 3-18 1-16',
 '0-4 4-7 5-9 5-13 9-11 13-16 11-18 11-13 7-11',
 '0-4 4-18 0-16 8-16 6-18 8-17 6-17 7-17 6-16',
 '1-3 1-8 6-8 6-17 8-17 8-10 8-14 15-19 6-10 10-14 10-17 14-17',
 '0-4 0-12 4-12 0-10 4-14 12-18 12-16 4-17 10-16 14-18 5-12',
 '0-4 0-7 2-5 2-17 2-9 11-17 7-13 7-11 16-18 5-13',
 '0-4 2-5 2-9 2-15 2-19 0-15 4-19 15-19 5-9 10-14',
 '0-4 2-8 2-6 8-12 12-15 12-19 2-12 4-8 0-6',
 '1-3 2-10 2-14 8-18 16-18 8-10 6-14 14-16 3-16 1-18 14-18 10-16 6-16',
 '0-4 4-13 0-11 11-19 13-15 15-19 11-17 13-17 0-13 4-11 13-19',
 '0-4 0-10 4-14 14-18 10-16 12-14 10-12 2-12 2-14 0-16',
 '1-3 1-16 3-18 6-13 8-11 1-18 3-16 6-18 8-16 16-18 6-8',
 '0-4 2-6 2-8 8-12 6-12 11-13 12-16 8-18 6-16',
 '0-4 2-17 2-9 2-5 5-13 7-15 7-19 9-11 17-19 15-17 9-19 5-15 9-13',
 '1-3 1-18 3-16 1-13 2-17 1-16 3-18 3-17 1-17',
 '0-4 4-18 6-18 8-16 8-17 6-17 7-16 7-18 7-17',
 '1-3 3-16 1-18 10-16 14-18 9-16 5-18 1-16 3-18 16-18',
 '0-4 4-8 0-6 4-18 0-16 6-17 4-6 16-18 6-16 8-18',
 '1-3 2-6 2-8 6-13 8-11 11-15 13-19 11-19 1-11 3-13 1-13 3-11',
 '1-3 1-9 3-5 1-12 3-12 3-10 5-15 10-14 12-19',
 '1-3 3-18 1-16 16-18 12-18 12-16 11-13 1-12 2-12 13-17 11-17',
 '1-3 1-7 3-7 6-8 8-16 6-18 6-17 6-10 8-14 8-17',
 '0-4 0-15 5-9 15-19 4-12 0-12 12-19 12-15 9-17 5-17',
 '0-4 4-11 0-13 13-17 11-17 11-13 5-11 5-9 15-17 17-19 4-19 0-12',
 '0-4 0-6 4-8 6-19 8-15 4-19 0-15 7-19 7-15 6-10 8-14',
 '1-3 1-7 3-7 3-14 1-10 10-16 14-18 10-14 7-14',
 '1-3 1-5 3-9 3-7 7-18 7-16 14-16 10-18 3-5',
 '1-3 2-11 2-13 5-11 9-13 1-18 13-16 11-18 3-13',
 '0-4 4-8 0-6 6-16 8-18 6-18 8-16 16-18 0-8 4-6 4-18',
 '1-3 2-16 2-18 1-16 3-18 6-8 2-8 2-6 3-16 8-16 6-18',
 '1-3 3-14 1-10 10-17 14-17 3-12 1-12 12-15 17-19 15-17 3-10',
 '1-3 1-14 3-10 5-15 9-19 3-12 1-12 3-9 1-5',
 '1-3 2-12 9-12 5-12 2-18 2-16 10-18 14-16 12-16 12-18 14-18',
 '1-3 1-7 3-7 1-11 3-13 11-18 13-16 7-13 7-11 11-13 6-8 6-18',
 '0-4 0-7 4-7 4-17 16-18 7-16 7-18 0-17 4-18 0-16',
 '0-4 0-16 4-18 16-18 4-6 8-18 6-16 0-8 2-18',
 '1-3 1-7 2-19 2-15 15-19 3-7 7-15 7-19 3-19',
 '0-4 0-6 0-8 4-6 6-16 8-18 4-12 14-18 10-16 16-18 10-14'
]
const {Engine,Bodies,Body,Composite,Constraint,Events}=Matter
const key='timber.relay.1'
let data={}
try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
const campaignEnd=104, challenge=i=>i>=campaignEnd, pays=i=>challenge(i)||i%2===1
let challengeOpen=data.challengeOpen||campaignEnd
let adUsed=false,ctx,mute=!!data.mute,unlocked=data.unlocked||0,stage,world,rails,spots,chosen,mode,toolsLeft,seconds,done,stack,started,notice=0,lag=0
const at=id=>({x:id<0?50+100*(-id-1):50+id%5*100,y:id<0?47:145+100*Math.floor(id/5)})
const keyIcon='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" fill="none"><circle cx="6" cy="12" r="4"/><path d="M10 12h12m-3 0v5m-4-5v4"/></svg>'
const lockIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
const piece=(cls,x,y,html='',tag='div')=>{
 let e=document.createElement(tag)
 e.className=cls;e.style.left=x/5+'%';e.style.top=y/5+'%';e.innerHTML=html;board.append(e);return e
}
function snapshot(){
 return {stage,adUsed,seconds,started,toolsLeft:[...toolsLeft],holes:spots.map(s=>[s.id,s.occupied,s.locked]),wood:rails.map(p=>{
 let b=p.body
 return [p.gone,p.mounts.map(s=>s.id),b.position.x,b.position.y,b.angle,b.velocity.x,b.velocity.y,b.angularVelocity]
 })}
}
function save(){try{localStorage.setItem(key,JSON.stringify({mute,unlocked,challengeOpen,starsWon:[...earned],round:snapshot(),undo:stack.slice(-12)}))}catch{}}
function layout(index){
 const paths=boards[index].split(' ').map(line=>line.split('-').map(Number))
 // Include every existing socket the centerline crosses.
 const ids=[...new Set(paths.flat())]
 return paths.map(path=>{
 let a=at(path[0]),b=at(path.at(-1)),dx=b.x-a.x,dy=b.y-a.y
 return ids.filter(id=>{
 let {x,y}=at(id);x-=a.x;y-=a.y
 return x*dy===y*dx&&x*dx+y*dy>=0&&x*dx+y*dy<=dx*dx+dy*dy
 }).sort((i,j)=>(at(i).x-at(j).x)*dx+(at(i).y-at(j).y)*dy)
 })
}
// Draw a supporting plank above any unrelated edge crossing its screw head.
// Compute once from the original hole locations so saved boards keep the same depth.
function restoreMountOrder(ids){
 const remaining=rails.slice().reverse()
 while(remaining.length){
 const index=remaining.findIndex(p=>!ids.some(id=>overlaps(p.path,id)))
 const p=remaining.splice(index<0?0:index,1)[0]
 if(p.el)p.el.style.zIndex=remaining.length+2
 ids=ids.filter(id=>!p.path.includes(id))
 }
}
function overlaps(path,id){
 if(path.includes(id))return false
 let a=at(path[0]),b=at(path.at(-1)),v=at(id)
 let t=Math.atan2(b.y-a.y,b.x-a.x),c=Math.cos(t),r=Math.sin(t),x=v.x-a.x,y=v.y-a.y
 return Math.hypot(Math.max(0,Math.abs(x*c+y*r-Math.hypot(b.x-a.x,b.y-a.y)/2)-Math.hypot(b.x-a.x,b.y-a.y)/2-37),Math.max(0,Math.abs(y*c-x*r)-36))<27
}
function start(index,saved=null,keep=false){
 clearWarning();cancelTransition();pop.close();stage=index;done=false;chosen=null;mode=0;notice=0;lag=0
 if(!keep){stack=[];adUsed=!!saved?.adUsed}
 seconds=saved?.seconds??(pays(stage)?300:180);started=saved?.started||false
 toolsLeft=saved?.toolsLeft||[0,1,1]
 world=Engine.create({constraintIterations:10,positionIterations:10,gravity:{x:0,y:1,scale:.00343}})
 board.replaceChildren()
 const paths=layout(stage),ids=[...new Set(paths.flat())].sort((a,b)=>a-b)
 const spares=stage<4?[-2,-3,-4]:[-1,-2,-4,-5]
 const holes=saved?.holes||[...ids.map(i=>[i,true,stage>=6&&i===ids.at(-1)]),...spares.map(i=>[i,false,false])]
 spots=holes.map(([id,occupied,locked])=>{
 let s={id,occupied,locked,...at(id)}
 s.socket=piece('socket',s.x,s.y,'','button')
 s.socket.onclick=()=>tap(s);s.socket.setAttribute('aria-label','Socket '+id)
 return s
 })
 const find=id=>spots.find(s=>s.id===id)
 rails=paths.map((path,i)=>{
 const a=find(path[0]),b=find(path.at(-1)),len=Math.hypot(b.x-a.x,b.y-a.y),angle=Math.atan2(b.y-a.y,b.x-a.x)
 const w=len+74,x=(a.x+b.x)/2,y=(a.y+b.y)/2
 let wood=woods[(i+Math.floor(stage/2))%5],v=saved?.wood[i]
 const mounts=(v?v[1]:path).map(find)
 const body=Bodies.rectangle(x,y,w,72,{chamfer:{radius:17},angle,friction:0,frictionAir:.013,restitution:.3,collisionFilter:{category:1<<(i+1),mask:1}})
 let p={i,body,mounts,path,w,angle,gone:v?.[0]||false,anchor:null}
 if(p.gone)return p
 if(v){Body.setPosition(body,{x:v[2],y:v[3]});Body.setAngle(body,v[4]);Body.setVelocity(body,{x:v[5],y:v[6]});Body.setAngularVelocity(body,v[7])}
 if(mounts.length>1)Body.setStatic(body,true)
 Composite.add(world.world,body)
 const holes=path.map(id=>'<div class=hole style="left:'+((37+Math.hypot(find(id).x-a.x,find(id).y-a.y))*100/w)+'%"></div>').join('')
 p.el=piece('plank',x,y,'<div class=grain>'+grain(p)+'</div>'+holes)
 p.el.style.cssText+=';width:'+w/5+'%;height:14.4%;--wood:'+wood[0]+';--edge:'+wood[1]+';z-index:'+(i+2)
 if(stage>=6&&i===(stage>=26?0:[0,1,1,1,1,0,0,0,0,0,0,1,0,2,1,0,1,9,0,0][stage-6])&&spots.some(s=>s.locked)){
 p.tag=piece('tag',x,y,keyIcon,'button')
 p.tag.setAttribute('aria-label','Show which plank unlocks the red screw')
 p.tag.onclick=showKey
 p.el.classList.add('keywood')
 p.guide=piece('guide',x,y)
 p.guide.style.width=w/5+'%'
 let next=find(path[1]);p.offset=(Math.hypot(next.x-a.x,next.y-a.y)-len)/2
 }
 if(mounts.length===1)hinge(p,false)
 return p
 })
 restoreMountOrder(ids)
 // Parallel, separated rails occupy the same depth and can land on each other.
 for(let p of rails)for(let q of rails)if(p.i<q.i&&Math.abs(Math.sin(p.angle-q.angle))<.001&&!p.path.some(id=>q.path.includes(id))){
 p.body.collisionFilter.mask|=q.body.collisionFilter.category
 q.body.collisionFilter.mask|=p.body.collisionFilter.category
 }
 for(let s of spots)if(s.occupied)install(s)
 Events.on(world,'collisionStart',e=>{if(e.pairs.some(pair=>pair.bodyA.speed+pair.bodyB.speed>4))tick(180,.06)})
 level.textContent=(challenge(stage)?'Trial ':'Level ')+levelNo(stage)+' ▾'
 phase.innerHTML=(challenge(stage)?'':'<i class=on></i><i class="'+(stage%2?'on':'')+'"></i>')+'<strong>'+tier(stage).toUpperCase()+'</strong>'
 update();save()
 if(rails.every(p=>p.gone))finish()
}
function hinge(p,kick=true){
 const b=p.body,s=p.mounts[0]
 if(b.isStatic)Body.setStatic(b,false)
 // The pivot is the drilled point, measured in the current world orientation.
 const a=at(p.path[0]),d=Math.hypot(s.x-a.x,s.y-a.y)-(p.w-74)/2
 p.anchor=Constraint.create({pointA:{x:s.x,y:s.y},bodyB:b,pointB:{x:Math.cos(b.angle)*d,y:Math.sin(b.angle)*d},length:0,stiffness:1,damping:.1})
 Composite.add(world.world,p.anchor)
 if(kick&&s.y>b.position.y&&Math.abs(b.position.x-s.x)<1)Body.setAngularVelocity(b,s.x>250?-.012:.012)
}
// The slot turns independently of the reflection on the brass.
function boltPose(s,frames,duration){
 const head=s.el.firstChild,drive=head.firstChild,shaft=head.nextSibling
 const opts={duration,fill:'forwards'}
 for(const node of [head,drive,shaft])node.getAnimations().forEach(a=>a.cancel())
 s.lift=head.animate(frames.map(([offset,h])=>({offset,transform:'translateY('+(-11.6*h)+'em) scale('+(1+.08*h)+','+(1-.09*h)+')',filter:'drop-shadow('+(h*.85)+'em '+(h*3.2)+'em '+(h*1.1)+'em #32170466)'})),opts)
 drive.animate(frames.map(([offset,h,spin])=>({offset,transform:'rotate('+spin+'deg)'})),opts)
 shaft.animate(frames.map(([offset,h])=>({offset,transform:'translateY('+(-9.6*h)+'em)',clipPath:'inset(0 0 '+(100-100*h)+'% 0)'})),opts)
}
function turn(s,out){
 if(s.locked)return
 const fast=matchMedia('(prefers-reduced-motion: reduce)').matches
 const frames=[[0,0,0],[.16,.07,-55],[.52,.55,-305],[.84,.95,-500],[1,1,-540]]
 boltPose(s,out?frames:frames.slice().reverse().map(([t,h,r])=>[1-t,h,r]),fast?1:out?390:300)
}
function transfer(from,s,progress){
 const fast=matchMedia('(prefers-reduced-motion: reduce)').matches
 const unit=board.clientWidth/500,x=(from.x-s.x)*unit,y=(from.y-s.y)*unit
 const extra=Math.max(0,1-progress)*175,flight=200+Math.hypot(x,y)*.22
 const duration=fast?1:extra+flight+310
 const a=fast?0:extra/duration,b=fast ? 0.5 : (extra+flight)/duration
 const base=parseFloat(from.elRotation)-parseFloat(s.el.style.getPropertyValue('--r'))
 const el=s.el
 el.classList.add('moving')
 boltPose(s,[[0,progress,base-540*progress],[a,1,base-540],[b,1,-540],[b+(1-b)*.55,.45,-215],[.976,.02,-8],[1,0,0]],duration)
 const travel=el.animate([{offset:0,translate:x+'px '+y+'px'},{offset:a,translate:x+'px '+y+'px',easing:'ease-in-out'},{offset:(a+b)/2,translate:x*.5+'px '+(y*.5-unit*31)+'px',rotate:(x>0?-8:8)+'deg',easing:'ease-out'},{offset:b,translate:'0 0',rotate:'0deg'},{offset:1,translate:'0 0'}],duration)
 travel.onfinish=()=>{el.classList.remove('moving');if(el.isConnected)tick(265,.074)}
 if(!fast)setTimeout(()=>{if(el.isConnected)tick(600,.09)},extra+flight)
}

const recess='<span class="drive"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#fff2ad" d="M36 4H64L62 32 68 38 97 36V65L68 63 62 69 64 98H36L38 69 32 63 3 65V36L32 38 38 32Z"/><path fill="#29180e" d="M37 2H63L61 30 69 38 96 35V62L68 60 60 68 63 95H37L40 68 32 60 4 62V35L31 38 39 30Z"/><path fill="#77411c" d="M37 2 45 14 46 40 39 30ZM4 35 16 44 39 45 31 38ZM63 95 55 84 54 59 60 68ZM96 62 85 54 61 54 68 60Z"/><path fill="#140e09" d="M45 14H55V44H85V54H55V84H45V54H16V44H45Z"/></svg></span>'
function install(s){
 s.occupied=true
 let mask=0
 for(let p of rails)if(!p.mounts.includes(s))mask|=p.body.collisionFilter.category
 s.post=Bodies.circle(s.x,s.y,12,{isStatic:true,friction:0,collisionFilter:{category:1,mask}})
 Composite.add(world.world,s.post)
 s.el=piece('pin',s.x,s.y,'<i>'+recess+'</i><span class=thread></span>','button')
 s.lift=null
 s.el.style.setProperty('--r',(s.x*7+s.y*3)%85+'deg')
 s.el.onclick=()=>tap(s)
}
function removeBolt(s){
 Composite.remove(world.world,s.post);s.el.remove();s.el=null;s.occupied=false
 for(const p of rails)if(!p.gone&&p.mounts.includes(s)){
 p.mounts=p.mounts.filter(q=>q!==s)
 if(p.mounts.length===1)hinge(p)
 else if(!p.mounts.length){
 if(p.anchor)Composite.remove(world.world,p.anchor)
 p.anchor=null
 if(p.body.isStatic)Body.setStatic(p.body,false)
 }
 }
}
function clearSocket(s){
 if(s.occupied)return false
 return !rails.some(p=>{
 if(p.gone)return false
 let b=p.body,dx=s.x-b.position.x,dy=s.y-b.position.y,c=Math.cos(b.angle),r=Math.sin(b.angle)
 return Math.hypot(Math.max(0,Math.abs(dx*c+dy*r)-p.w/2),Math.max(0,Math.abs(dy*c-dx*r)-36))<15
 })
}
function showKey(){
 const p=rails.find(r=>r.tag&&!r.gone)
 if(!p||done)return
 say(p.mounts.length?'Free the outlined plank to open the lock':'Let the key plank fall past the bottom')
 tick(745,.12)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 p.guide.animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:600,iterations:3})
 for(const s of [...p.mounts,spots.find(s=>s.locked)]){
 if(s?.el)s.el.animate([{filter:'brightness(1)'},{filter:'brightness(1.35) drop-shadow(0 0 5px #ffe07a)'},{filter:'brightness(1)'}],{duration:600,iterations:3})
 }
}
function collectKey(p){
 p.guide.remove()
 const lock=spots.find(s=>s.locked)
 if(!lock||matchMedia('(prefers-reduced-motion: reduce)').matches){p.tag.remove();return}
 const el=p.tag
 el.disabled=true;el.style.zIndex=61
 const dx=lock.x/5-parseFloat(el.style.left),dy=lock.y/5-parseFloat(el.style.top)
 const unit=board.clientWidth/100
 el.animate([{translate:'0 0'},{translate:dx*unit+'px '+dy*unit+'px',scale:1.15,offset:.76},{translate:dx*unit+'px '+dy*unit+'px',scale:.1,opacity:0}],{duration:480,easing:'ease-out',fill:'forwards'}).onfinish=()=>el.remove()
 lock.el.animate([{filter:'brightness(1)'},{filter:'brightness(2) drop-shadow(0 0 8px gold)'},{filter:'brightness(1)'}],{delay:320,duration:480})
}
let blockedMs=0,warningOn=false,lastKnock=-Infinity
function warnSound(){
 const now=performance.now()
 if(mute||now-lastKnock<650)return
 lastKnock=now
 tick(325,.12)
 const round=world
 setTimeout(()=>{if(round===world&&!pop.open&&!done)tick(186,.16)},115)
}
function shake(el){
 if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 el.animate([0,-1,1,-.65,.65,0].map(x=>({marginLeft:x+'em'})),280)
}
function rejectHole(x,y){
 if(done||pop.open)return
 board.querySelector('.rejected')?.remove()
 const mark=piece('rejected',x,y,'<svg viewBox="0 0 32 32"><path d="M10 10 22 22M22 10 10 22" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>')
 shake(mark);warnSound()
 setTimeout(()=>mark.remove(),700)
 if(!warningOn)say('Blocked · Choose a glowing hole')
}
// Some visible openings belong to moving wood, not the backboard.
board.addEventListener('click',e=>{
 if(!chosen||e.target.closest('button')||done||pop.open)return
 const r=board.getBoundingClientRect()
 const x=(e.clientX-r.left)*500/r.width,y=(e.clientY-r.top)*500/r.height
 for(const p of rails)if(!p.gone){
 const b=p.body,dx=x-b.position.x,dy=y-b.position.y,c=Math.cos(b.angle),s=Math.sin(b.angle)
 if(Math.abs(dx*c+dy*s)<p.w/2&&Math.abs(dy*c-dx*s)<36)return rejectHole(x,y)
 }
})
function clearWarning(){
 blockedMs=0;warningOn=false
 msg.classList.remove('danger')
 board.classList.remove('blocked')
 document.querySelector('footer .recover')?.classList.remove('recover')
}
function checkSpace(free,left,ms){
 if(free||!left||mode||done||seconds<=0){
 if(warningOn||blockedMs)clearWarning()
 return
 }
 blockedMs+=ms
 if(warningOn||blockedMs<850)return
 warningOn=true;notice=0
 board.classList.add('blocked')
 msg.classList.add('danger')
 const action=toolsLeft[1]?drill:stack.length?document.querySelector('footer button'):toolsLeft[2]?bomb:document.querySelector('footer button:last-child')
 action.classList.add('recover')
 warnSound();shake(chosen?.el)
}

function say(t){msg.textContent=t;notice=performance.now()+1650}
function checkpoint(){stack.push(snapshot());if(stack.length>45)stack.shift();started=true;platform.sync();notice=0}
function tap(s){
 if(done||pop.open)return
 notice=0
 if(s.locked)return showKey()
 if(s.occupied){
 if(mode===2){
 checkpoint();removeBolt(s);toolsLeft[2]--;mode=0;tick(120,.3)
 }else{
 if(chosen)turn(chosen,false)
 chosen=chosen===s?null:s
 if(chosen)turn(chosen,true)
 tick(chosen?760:345,.085)
 }
 }else{
 if(!chosen)return say('Select a brass screw first')
 if(!clearSocket(s))return rejectHole(s.x,s.y)
 checkpoint()
 const from=chosen
 const progress=from.lift?.effect.getComputedTiming().progress??1
 from.elRotation=from.el.style.getPropertyValue('--r')
 chosen=null;removeBolt(from);install(s)
 transfer(from,s,progress)

 }
 update();save()
}
function tool(i){
 if(!toolsLeft[i]||done)return
 notice=0
 if(chosen)turn(chosen,false)
 chosen=null
 if(i===1){
 let id=[-3,-1,-5].find(k=>!spots.some(s=>s.id===k))
 if(!id)return
 checkpoint();let s={id,...at(id),occupied:false,locked:false}
 s.socket=piece('socket',s.x,s.y,'','button');s.socket.onclick=()=>tap(s);s.socket.setAttribute('aria-label','Drilled socket')
 spots.push(s);toolsLeft[i]--;tick(1100,.38);mode=0
 }else mode=mode===2?0:2
 update();save()
}
function undo(){if(stack.length){let t=stack.pop();t.seconds=seconds;start(stage,t,true);tick(360)}}
function restart(){openRound(stage)}
function update(){
 board.classList.toggle('aim',!!chosen)
 for(let s of spots){
 if(s.el){
 s.el.className='pin'+(s.el.classList.contains('moving')?' moving':'')+(s===chosen?' selected':'')+(s.locked?' lock':'')
 if(s.locked)s.el.firstChild.innerHTML=lockIcon
 else if(!s.el.querySelector('.drive'))s.el.firstChild.innerHTML=recess
 s.el.setAttribute('aria-label',(s.locked?'Locked screw ':'Screw ')+s.id)
 }
 }
 drill.disabled=!toolsLeft[1];bomb.disabled=!toolsLeft[2];bomb.classList.toggle('active',mode===2)
 document.querySelector('footer button').disabled=!stack.length
 paint()
}
function paint(ms=0){
 let left=0
 for(let p of rails)if(!p.gone){
 let b=p.body;left++
 if(p.tag){
 p.tag.style.left=(b.position.x+p.offset*Math.cos(b.angle))/5+'%'
 p.tag.style.top=(b.position.y+p.offset*Math.sin(b.angle))/5+'%'
 }
 p.el.style.left=b.position.x/5+'%';p.el.style.top=b.position.y/5+'%'
 p.el.style.transform='translate(-50%,-50%) rotate('+b.angle+'rad)'
 if(p.guide)for(const prop of ['left','top','transform'])p.guide.style[prop]=p.el.style[prop]
 }
 let free=0
 for(let s of spots){
 const open=clearSocket(s);if(open)free++
 s.socket.classList.toggle('free',open);s.socket.disabled=s.occupied||(!open&&!chosen)
 }
 checkSpace(free,left,ms)
 let t=Math.ceil(seconds)
 count.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 count.style.color=t<=20?'#ff9473':''
 fill.style.width=100*(1-left/rails.length)+'%'
 if(warningOn||performance.now()>notice){
 let label=mode?'Blast · Tap a screw to remove it':warningOn?'No open holes · Try '+document.querySelector('footer .recover b').textContent:!free?'Waiting for space…':chosen?'Tap a glowing hole to move the screw':spots.some(s=>s.locked)?'Drop the outlined plank to open the lock':!started?'Tap a brass screw, then an empty hole':left+' plank'+(left===1?'':'s')+' left'
 if(msg.textContent!==label)msg.textContent=label
 }
}
function advance(ms){
 if(done||pop.open)return
 if(started)seconds=Math.max(0,seconds-ms/1000)
 lag+=ms
 while(lag>=1000/120){
 Engine.update(world,1000/120);lag-=1000/120
 for(let p of rails)if(!p.gone&&p.body.bounds.min.y>505){
 p.gone=true
 // Keep the artwork moving past the bottom of the playfield after physics removal.
 const distance=innerHeight-p.el.getBoundingClientRect().top+80
 const exit=p.el.animate([{translate:'0 0'},{translate:'0 '+distance+'px',rotate:(p.body.angularVelocity*10)+'rad'}],{duration:Math.min(500,Math.max(160,distance*1.2)),easing:'ease-in',fill:'forwards'})
 exit.onfinish=()=>p.el.remove()
 Composite.remove(world.world,p.body)
 if(p.tag){collectKey(p);spots.forEach(s=>s.locked=false);say('Red screw unlocked');update()}
 tick(285,.17);save()
 }
 }
 paint(ms)
 if(rails.every(p=>p.gone))finish()
 else if(!seconds){done=true;platform.result(false);timeUp()}
}
const starSVG='<svg class="gold" viewBox="0 0 64 64" aria-hidden="true"><path d="M29 6Q32 0 35 6L43 20 59 23Q65 24 60 30L49 41 51 57Q52 63 46 60L32 53 17 60Q11 63 12 57L15 41 3 29Q-1 24 5 23L21 20Z" fill="#ffb11b" stroke="#9c491a" stroke-width="3"/><path d="M32 7 42 23 59 26 42 32 32 50 22 32 6 26 23 23Z" fill="#ffdf45"/><path d="M32 9 32 31 9 26 24 24Z" fill="#fff5a4"/></svg>'
const starsHTML=()=>Array.from({length:5},(_,i)=>'<span style="--i:'+i+'">'+starSVG+'</span>').join('')
const levelNo=i=>challenge(i)?i-campaignEnd+1:1+Math.floor(i/2)
const tier=i=>challenge(i)?(levelNo(i)%5===0||i===boards.length-1?'Extreme':'Hard'):i%2?(i>=21&&(i<26||levelNo(i)%3===0||i===103)?'Extreme':'Hard'):'Warm-up'
const legacy=Number.isInteger(data.earned)?data.earned:(1<<Math.min(13,Math.floor(unlocked/2)))-1
const earned=new Set(data.starsWon||Array.from({length:13},(_,i)=>2*i+1).filter(i=>legacy&(1<<(i>>1))))
const balance=()=>5*earned.size
const maxStars=(boards.length-campaignEnd/2)*5
let transitionTimer,transitionId=0
function cancelTransition(){
 transitionTimer=null;transitionId++
 pop.className=''
}
function modal(html,style=''){
 cancelTransition();pop.className=style;pop.innerHTML=html
 if(!pop.open)pop.showModal()
}
function openRound(index){
 start(index)
 if(done)return
 const title=tier(index),hard=pays(index)
 const badge=hard?'<svg class="hazard" viewBox="0 0 80 74"><path d="M34 9Q40 -1 46 9L76 60Q80 69 68 69H12Q0 69 4 60Z" fill="#ffca39" stroke="#fff1a3" stroke-width="5"/><path d="M40 24v18m0 12v1" stroke="#803022" stroke-width="8" stroke-linecap="round"/></svg>':starSVG
 modal('<button class="announce" aria-label="Start '+title+' round" onclick="beginPlay()">'+badge+'<small>'+(challenge(index)?'CHALLENGE '+levelNo(index)+' OF '+(boards.length-campaignEnd):'LEVEL '+levelNo(index)+' · ROUND '+(1+index%2)+' OF 2')+'</small><strong>'+title+(hard?' Level':'')+'</strong><em>'+Math.floor(seconds/60)+':00 &nbsp; · &nbsp; '+rails.length+' planks</em></button>', 'showcase intro '+title.toLowerCase())
 tick(hard?340:680,.23)
 transitionTimer={fn:beginPlay,remaining:hard?1850:1250}
}
function beginPlay(){
 cancelTransition();pop.close();prev=performance.now()
}
function celebrate(){
 const id=transitionId
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<34;i++){
 const e=document.createElement('i')
 e.className='chip';e.style.background=['#ffbf48','#fc765a','#63efdc','#ffefa5'][i%4]
 pop.append(e)
 const x=(i%2?1:-1)*(40+Math.random()*210)
 e.animate([{transform:'translate(0,0)'},{transform:'translate('+x*.65+'px,-'+(70+Math.random()*150)+'px) rotate(240deg)',offset:.38},{transform:'translate('+x+'px,230px) rotate(530deg)',opacity:0}],{duration:1050+Math.random()*580,fill:'forwards'}).onfinish=()=>e.remove()
 }
 }
 if(pays(stage))for(let i=0;i<5;i++)setTimeout(()=>{if(id===transitionId)tick(830+i*135,.09)},230+i*105)
}
function finish(){
 done=true
 const hard=pays(stage),last=stage===boards.length-1
 const fresh=hard&&!earned.has(stage)
 if(hard)earned.add(stage)
 platform.result(true)
 if(challenge(stage))challengeOpen=Math.max(challengeOpen,Math.min(stage+1,boards.length-1))
 else unlocked=Math.max(unlocked,Math.min(stage+1,campaignEnd-1))
 save()
 const total=maxStars
 const headline=last?'Trials complete!':challenge(stage)?'Trial cleared!':stage===103?'Campaign cleared!':hard?'Level cleared!':'Warm-up cleared!'
 const reward=hard?(fresh?'+5 stars':'5 stars collected'):rails.length+' planks cleared'
 const action=last?'Play again':stage===103?'Challenges':challenge(stage)?'Next trial':hard?'Next level':tier(stage+1)+' round'
 const meter=hard?`<div class="collection" aria-label="${balance()} of ${total} stars">
 ${starSVG}<div class="channel"><div style="--before:${100*(balance()-(fresh?5:0))/total}%;--after:${100*balance()/total}%"></div></div>
 <span>${balance()} <small>/ ${total}</small></span></div>`:''
 modal(`<section class="victory">
 <div class="sunburst"></div>
 <div class="trophy">${hard?starsHTML():'<span class="seal"><svg viewBox="0 0 64 64"><path d="M14 33 27 46 51 19" stroke="#fffde6" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg></span>'}
 <i></i><i></i><i></i><i></i></div>
 <div class="rank">LEVEL ${levelNo(stage)} · ${tier(stage).toUpperCase()}</div>
 <h2 class="${last?'finale':''}">${headline}</h2>
 <div class="reward">${reward}</div>${meter}
 <button class="forward" onclick="openRound(${last?campaignEnd:stage+1})">${action} <span>→</span></button>
 <button class="allLevels" onclick="choose()"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect width="10" height="10" rx="2"/><rect x="14" width="10" height="10" rx="2"/><rect y="14" width="10" height="10" rx="2"/><rect x="14" y="14" width="10" height="10" rx="2"/></svg>Levels</button>
 </section>`,'showcase result')
 tick(1230,.3);celebrate()
 if(!hard)transitionTimer={fn:()=>openRound(stage+1),remaining:2400}
}
function choose(trials=challenge(stage)){
 const limit=trials?boards.length:campaignEnd,begin=trials?campaignEnd:0
 const access=trials?challengeOpen:unlocked
 const focus=trials===challenge(stage)?stage:access
 let rows=''
 for(let i=begin;i<limit;i+=trials?1:2){
 const won=earned.has(trials?i:i+1)
 rows+='<div class="pair'+(trials?' single':'')+'"><div>'+levelNo(i)+'<span class="'+(won?'won':'')+'">'+starSVG+(won?'5':'0')+'</span></div>'+(trials?[i]:[i,i+1]).map(j=>'<button data-round="'+j+'" '+(j>access?'disabled':'')+' onclick="openRound('+j+')">'+tier(j)+'</button>').join('')+'</div>'
 }
 modal('<h2>Levels</h2><div class="wallet">'+starSVG+balance()+' / '+maxStars+'</div><div class="tabs"><button aria-pressed="'+!trials+'" onclick="choose(false)">Campaign · 52</button><button aria-pressed="'+trials+'" onclick="choose(true)">Challenges · 119</button></div><div id="levels">'+rows+'</div><button onclick="resume()">Back</button>','map')
 const active=pop.querySelector('[data-round="'+focus+'"]')
 active.classList.add('current')
 active.scrollIntoView({block:'center'})
}
function resume(){pop.close();if(done){if(rails.every(p=>p.gone))finish();else restart()}}
function help(){modal('<h2>Clear the wood</h2><p>Tap a screw, then a glowing hole. A moved screw can catch falling planks. Move it again to let them drop.</p><p>Tap the key to see its plank. Drop that plank off the board to unlock the red screw.</p><p>Drill adds a hole. Blast removes one unlocked screw. Each works once per round.</p><button onclick="resume()">Got it</button>')}
function timeUp(){
 modal('<h2>Time’s up</h2><button onclick="restart()">Try again</button>')
 if(!adUsed)videos.add(pop,'continue','60 more seconds',()=>{
  adUsed=true;done=false;seconds=60;beginPlay();save()
 })
}
function pauseGame(){modal('<h2>Paused</h2><button onclick="resume()">Continue</button><button onclick="choose()">Levels</button><button onclick="pop.close();help()">Help</button><button onclick="sound();pauseGame()">Sound '+(mute?'off':'on')+'</button>')
 if(!adUsed&&(!toolsLeft[1]||!toolsLeft[2])){
 const canDrill=!toolsLeft[1]&&[-3,-1,-5].some(k=>!spots.some(s=>s.id===k))
 if(canDrill||!toolsLeft[2])videos.add(pop,'free_item',canDrill?'Refill Drill':'Refill Blast',()=>{
 adUsed=true;toolsLeft[canDrill?1:2]=1;for(const t of stack)t.toolsLeft[canDrill?1:2]=1;update();save();resume()
 })
 }
}
pop.oncancel=e=>{e.preventDefault();if(pop.classList.contains('intro'))beginPlay();else resume()}
let prev=0
function loop(t){
 const dt=Math.max(0,Math.min(80,t-prev));prev=t
 if(!platform.blocked()){
  if(transitionTimer&&(transitionTimer.remaining-=dt)<=0){
   const fn=transitionTimer.fn;transitionTimer=null;fn()
  }else if(!window.manualPhysics)advance(dt)
 }
 requestAnimationFrame(loop)
}
audioIcon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M3 9h4l6-5v16l-6-5H3Z'+(mute?'M17 9l5 6m0-6-5 6':'M17 8q3 4 0 8M20 5q5 7 0 14')+'"/></svg>'
stack=data.undo||[];if(data.round)start(data.round.stage,data.round,true);else openRound(0)
platform.connect()
requestAnimationFrame(loop)
addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('keyboard')})
addEventListener('pointerdown',()=>document.body.classList.remove('keyboard'))
