let stopPour=null
function pour(from,to,src,dst,count,after){
 const c=src.at(-1),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 if(reduce){if(b.every(z=>!z||full(z)))audioFX.land();else audioFX.quick(count);draw();after();return}
 const tubes=board.querySelectorAll('.tube'),a=tubes[from],bowl=tubes[to]
 const A=a.getBoundingClientRect(),B=bowl.getBoundingClientRect()
 const w=A.width,dir=B.x+B.width/2>innerWidth/2?1:-1
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1)
 canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;g.imageSmoothingQuality='high'
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'
 document.body.append(canvas);a.style.visibility='hidden'
 const receiver=bowl.querySelector('.glass'),old=receiver.innerHTML
 board.setAttribute('aria-busy','true')
 const bottle=crystal.inside
 // Project a bottle cross section onto gravity to keep each color's area constant.
 const cells=[]
 for(let y=9;y<237;y+=4)for(let x=-42;x<=42;x+=4)if(g.isPointInPath(bottle,x,y))cells.push([x,y])
 const unit=22*42.5/4
 const tilt=[]
 for(let angle=0;angle<=125;angle++){
 let r=angle*Math.PI/180
 tilt.push(cells.filter(([x,y])=>(x-24)*Math.sin(r)+(y-7)*Math.cos(r)>0).length/unit)
 }
 $("msg").textContent="";let start=performance.now(),id,ended=false,sounded=false
 const travel=330,flow=980+Math.min(3,count-1)*205,end=travel+flow+410
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const color=colors[c]
 let landing=false
 function finish(landed=false){
 if(ended)return
 if(landed&&!landing)audioFX.land()
 if(!landed)audioFX.stop()
 ended=true;cancelAnimationFrame(id);canvas.remove();stopPour=null;board.removeAttribute('aria-busy');draw();after()
 }
 stopPour=finish
 let previous=start;function frame(t){if(studio.paused){start+=t-previous;previous=t;id=requestAnimationFrame(frame);return}previous=t;
 if(ended)return
 let ms=Math.max(0,t-start)
 if(ms>=end){
  if(!mute&&b.every(z=>!z||full(z))&&ms<end+450){
   if(!landing){landing=true;canvas.remove();draw();audioFX.land()}
   id=requestAnimationFrame(frame);return
  }
  return finish(true)
 }
 let lift=smooth(ms/travel),back=smooth((ms-travel-flow-85)/325),mix=lift-back
 let out=clamp((ms-travel)/flow),into=clamp((ms-travel-80)/flow),amount=src.length-count*out
 if(!sounded&&ms>=travel&&ms<travel+flow){audioFX.water(count,(travel+flow-ms+75)/1000);sounded=true}
 let deg=tilt.findIndex(v=>v<=amount)
 if(deg<0)deg=tilt.length-1
 if(deg>0)deg-=clamp((amount-tilt[deg])/(tilt[deg-1]-tilt[deg]||1))
 let angle=dir*mix*deg*Math.PI/180,si=Math.sin(angle),co=Math.cos(angle)
 let scale=w/100*(1-.14*mix),targetX=B.x+w/2,targetY=B.y-Math.min(w*.53,B.y*.35)
 let x=(A.x+w/2)*(1-mix)+mix*targetX-dir*24*scale*co*mix+7*scale*si*mix
 let y=A.y*(1-mix)+targetY*mix-(24*Math.abs(si)+7*co)*scale*mix-25*Math.sin(Math.PI*mix)
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,innerWidth,innerHeight)
 const fill=dst.length+count*into
 receiver.innerHTML=old+Array.from({length:Math.ceil(count*into)},(_,i)=>crystal.band(c,clamp(count*into-i))).join('')
 let hit=B.y+B.height*(.94-.70*fill/4)
 const line=(x1,y1,x2,y2,width,col)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=width;g.lineCap='round';g.strokeStyle=col;g.stroke()}
 if(ms>=travel&&into<1){
 let top=targetY-5+(hit-targetY)*clamp((ms-travel-flow)/80),base=targetY+(hit-targetY)*clamp((ms-travel)/80)
 let thick=Math.max(4,w*.115)*(1+.055*Math.sin(ms*.042))
 line(targetX,top,targetX,base,thick,color)
 line(targetX-thick*.21,top,targetX-thick*.21,base,thick*.25,'#ffffff99')
 }
 if(into>0&&ms<travel+flow+190){
 g.save();g.translate(targetX,hit);g.globalAlpha=1-clamp((ms-travel-flow-80)/110)
 for(let k=0;k<6;k++){
 let u=(ms*.005+k*.37)%1
 g.fillStyle=k%3?color:'#fff';g.beginPath();g.arc((k%2?1:-1)*u*w*.32,-Math.sin(u*Math.PI)*w*(.09+.03*k),w*.028*(1-u),0,7);g.fill()
 }
 g.beginPath();g.ellipse(0,0,w*.29,w*.045,0,0,7);g.strokeStyle='#ffffffaa';g.lineWidth=1.6;g.stroke();g.restore()
 }
 g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(angle)
 g.drawImage(crystal.back,-50,0,100,242)
 g.save();g.clip(bottle);g.rotate(-angle)
 let heights=cells.map(([x,y])=>x*si+y*co).sort((a,b)=>b-a)
 for(let k=0;k<amount;k++){
 let depth=heights[Math.min(heights.length-1,Math.floor(Math.min(k+1,amount)*unit))]
 if(k+1>=amount&&mix===1)depth=24*Math.abs(si)+7*co-1
 g.fillStyle=colors[src[k]];g.fillRect(-260,depth,520,520)
 g.fillStyle='#ffffff55';g.fillRect(-260,depth,520,2)
 }
 g.rotate(angle)
 crystal.gloss(g);g.restore()
 g.drawImage(crystal.front,-50,0,100,242);g.restore()
 id=requestAnimationFrame(frame)
 }
 frame(start)
}
