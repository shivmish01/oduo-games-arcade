// Local embedded samples also work when opening index.html directly.
const audioFX=(()=>{
 const gardens=['Applewood','Pearl','Sakura','Tulip','Sugarpine','Moonlit']
 studio.bind(()=>ctx)
 const buffers=new Map()
 let ctx,current,timer,revealTimer,revision=0
 function unlock(){
  if(studio.quiet||mute||!window.AudioContext)return
  if(!ctx)ctx=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function stop(){
  revision++
  clearTimeout(timer);clearTimeout(revealTimer)
  if(current){current.stop();current=null}
 }
 function load(name){
  if(!buffers.has(name)){
   const bytes=Uint8Array.from(atob(clips[name]),c=>c.charCodeAt(0))
   buffers.set(name,ctx.decodeAudioData(bytes.buffer))
  }
  return buffers.get(name)
 }
 async function play(name,duration,offset=0){
  stop()
  if(!ctx||studio.quiet||mute||document.hidden)return
  const ticket=revision
  try{
   const buffer=await load(name)
   if(ticket!==revision||studio.quiet||mute||document.hidden)return
   const node=ctx.createBufferSource(),gain=ctx.createGain()
   node.buffer=buffer
   const seconds=duration||buffer.duration-offset
   node.playbackRate.value=(buffer.duration-offset)/seconds
   const t=ctx.currentTime
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(.86,t+.012)
   gain.gain.setValueAtTime(.86,t+seconds-.055)
   gain.gain.linearRampToValueAtTime(0,t+seconds)
   node.connect(gain).connect(ctx.destination)
   node.onended=()=>{if(current===node)current=null;node.disconnect();gain.disconnect()}
   current=node;node.start(t,offset)
  }catch(err){console.warn('Sound unavailable',name,err)}
 }
 function water(count,seconds){
  play(count===1?'Light':'Deep',seconds,count===1 ? .14 : .05)
 }
 function land(){play('Glass-on-wood',.43,.038)}
 function quick(count){
  water(count,count===1?1.04:1.4)
  timer=setTimeout(land,count===1?1070:1430)
 }
 function reveal(index,scene){
  // The landing has its own tail. Never let a pending cue follow the player.
  clearTimeout(timer);clearTimeout(revealTimer)
  if(mute||!ctx)return
  revealTimer=setTimeout(()=>{
   if(scene.isConnected&&scene.closest('dialog[open]'))play(gardens[index])
  },470)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 return {unlock,stop,water,land,quick,reveal}
})()
