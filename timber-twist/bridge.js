// VPlay SDK v1. Keep a local game fully playable if a host is absent.
const platform=(()=>{
 const sdk=window.VPlay
 const breaks=adSchedule(sdk)
 let ready=false,active=false,paused=false,muted=false,away=false,frozen=false,animations=[]
 const blocked=()=>paused||document.hidden||away
 function call(name,payload){
  if(!ready)return
  try{Promise.resolve(sdk[name](payload)).catch(()=>{})}catch{}
 }
 function sync(){
  const live=ready&&!blocked()&&!done&&!pop.open
  breaks.clock(live&&started)
  if(active===live)return
  active=live
  call(live?'gameplayStart':'gameplayStop')
  if(live)call('level',stage+1)
 }
 function audio(){
  if(ctx)(blocked()||muted||mute?ctx.suspend():ctx.resume()).catch(()=>{})
 }
 function freeze(){
  if(frozen!==blocked()){
   frozen=blocked()
   if(frozen){
    save()
    animations=document.getAnimations().filter(a=>a.playState==='running')
    animations.forEach(a=>a.pause())
   }else{
    prev=performance.now()
    for(const a of animations)if(a.playState==='paused')a.play()
    animations=[]
   }
   audio()
  }
  sync()
 }
 function connect(){
  new MutationObserver(sync).observe(pop,{attributes:true,attributeFilter:['open']})
  document.addEventListener('visibilitychange',freeze)
  addEventListener('pagehide',()=>{away=true;freeze()})
  addEventListener('pageshow',()=>{away=false;freeze()})
  for(const type of ['pointerdown','pointerup','click','touchstart','touchend','wheel','keydown','keyup']){
   addEventListener(type,e=>{if(blocked()){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}},{capture:true,passive:false})
  }
  if(!sdk)return
  sdk.ads?.off?.("game_over")
  sdk.on('pause',()=>{paused=true;freeze()})
  sdk.on('resume',()=>{paused=false;freeze()})
  sdk.on('mute',()=>{muted=true;audio()})
  sdk.on('unmute',()=>{muted=false;audio()})
  sdk.init({gameId:'timber-twist'}).then(info=>{
   if(info.mode!=='vplay')return
   ready=true
   call('loading',1)
   sync()
  }).catch(()=>{})
 }
 function result(won){
  if(!active)return
  active=false
  breaks.clock(false)
  const score=balance(),level=stage+1
  call(won?'win':'gameOver',won?{level,score}:{level,score,reason:'timeout'})
  if(won&&pays(stage))void breaks.complete()
 }
 return {connect,result,blocked,sync,get quiet(){return muted||blocked()}}
})()
