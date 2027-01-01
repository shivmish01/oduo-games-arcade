const studio=(()=>{
 const gameId=document.currentScript.dataset.game
 let sdk,playing=false,running=false,paused=false,muted=false,ready=false,progress=0,channel,animations=[]
 let clears=0,lastBreak=performance.now()
 function send(name,data){
   if(!sdk)return
   try{Promise.resolve(sdk[name](data)).catch(console.warn)}catch(e){console.warn(e)}
 }
 function sync(){
   const active=playing&&!paused&&!document.querySelector('dialog[open]')
   if(sdk&&running!==active){running=active;send(active?'gameplayStart':'gameplayStop')}
 }
 function audio(){
   const ctx=channel?.()
   if(ctx)(paused||muted?ctx.suspend():ctx.resume()).catch(()=>{})
 }
 function freeze(value){
   if(paused===value)return
   paused=value
   if(value){animations=document.getAnimations().filter(a=>a.playState==='running');animations.forEach(a=>a.pause())}
   else{animations.forEach(a=>a.play());animations=[]}
   audio();sync()
 }
 for(const e of ['pointerdown','pointerup','pointermove','click','keydown','touchstart','touchend','wheel'])window.addEventListener(e,event=>{
   if(paused){event.stopImmediatePropagation();if(event.cancelable)event.preventDefault()}
 },{capture:true,passive:false})
 new MutationObserver(sync).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']})
 function load(n){progress=n;send('loading',n)}
 const script=document.createElement('script')
 script.src='https://vplay.gg/sdk/v1/vplay-sdk.global.js'
 script.async=true
 script.onload=async()=>{
  try{
   const v=window.VPlay
   v.on('pause',()=>freeze(true));v.on('resume',()=>freeze(false))
   v.on('mute',()=>{muted=true;audio()});v.on('unmute',()=>{muted=false;audio()})
   v.ads?.off?.("game_over")
   const info=await v.init({gameId})
   if(info.mode==='vplay'){sdk=v;load(progress);sync()}
  }catch(e){console.warn('Standalone play',e)}
 }
 document.head.append(script)
 document.addEventListener('DOMContentLoaded',()=>load(Math.max(progress,.5)))
 if(gameId!=='melon-cove')window.addEventListener('load',()=>load(1))
 return {load,bind:f=>channel=f,get paused(){return paused},get quiet(){return muted||paused},
 start(){playing=true;sync()},stop(){playing=false;sync()},
 finish(level){
  if(!running){playing=false;return}
  running=playing=false
  send('gameOver',{level,score:level})
  clears++
  if(clears<3||performance.now()-lastBreak<120000||paused||document.hidden)return
  if(sdk.ads?.available?.('interstitial','level_end')){
   clears=0;lastBreak=performance.now()
   sdk.ads.show({type:'interstitial',placement:'level_end'}).catch(()=>{})
  }
 },
 delay(fn,ms){let last=performance.now();function tick(now){if(!paused)ms-=now-last;last=now;if(ms>0)requestAnimationFrame(tick);else fn()}requestAnimationFrame(tick)}
 }
})()
