// VPlay v1. Standalone play never waits for a network response.
const platform=(()=>{
 let sdk,active=false,paused=false,muted=false,busy=false,elapsed=0,since=0,clears=0
 const hint=$('hint')
 const blocked=()=>paused||busy||document.hidden
 function sync(){
  const now=performance.now()
  if(active)elapsed+=now-since
  since=now
  const run=!!sdk&&!blocked()&&!$('game').hidden&&$('win').hidden
  if(run!==active){
   active=run
   if(run){sdk.gameplayStart();sdk.level(state.level)}
   else sdk.gameplayStop()
  }
  if(audio)(blocked()||muted||!state.sound?audio.suspend():audio.resume()).catch(()=>{})
  if(blocked()&&drag){drag=null;draw()}
  refresh()
 }
 function ready(type,placement){
  return sdk?.ads?.status(type,placement)?.ready
 }
 function refresh(){
  const status=sdk?.ads?.status('rewarded','free_item')
  hint.hidden=!status||['off','none'].includes(status.reason)||!!state.help||!$('win').hidden
  if(hint.hidden)return
  hint.disabled=blocked()||!status.ready
  hint.textContent=status.ready?'▶ Watch for a hint':'Hint in '+Math.ceil(status.retryAfterMs/1000)+'s'
 }
 async function ad(type,placement){
  if(blocked()||!ready(type,placement))return
  busy=true;sync()
  try{return await sdk.ads.show({type,placement})}
  catch{return null}
  finally{busy=false;sync()}
 }
 hint.onclick=async()=>{
  const result=await ad('rewarded','free_item')
  if(result?.status!=='completed'||!result.rewarded)return
  const i=state.pins.findIndex((p,j)=>p!==goal(j))
  if(i<0)return
  state.help=[state.pins[i],goal(i)];save();draw();refresh()
 }
 const goal=i=>(i>>1)*n+(i%2)*(n-1)
 function win(){
  const record=active
  sync()
  if(!record)return
  sdk.win({level:state.level,score:state.finished?100:state.open-1}).catch(()=>{})
  if(++clears>=3&&elapsed>=180000&&ready('interstitial','level_end')){
   ad('interstitial','level_end').then(r=>{
    if(['completed','skipped'].includes(r?.status))clears=elapsed=0
   })
  }
 }
 async function connect(){
  const v=window.VPlay
  if(!v)return
  v.ads.off('game_over')
  v.on('pause',()=>{paused=true;sync()})
  v.on('resume',()=>{paused=false;sync()})
  v.on('mute',()=>{muted=true;sync()})
  v.on('unmute',()=>{muted=false;sync()})
  v.on('config',refresh)
  const info=await v.init({gameId:'knot-garden'})
  if(info.mode!=='vplay')return
  sdk=v;sdk.loading(1);sync();setInterval(refresh,1000)
 }
 document.addEventListener('visibilitychange',sync)
 for(const type of ['pointerdown','pointermove','pointerup','click','keydown','keyup']){
  addEventListener(type,e=>{if(blocked()){e.stopImmediatePropagation();e.preventDefault()}},true)
 }
 if(window.parent!==window){
  const script=document.createElement('script')
  script.src='https://vplay.gg/sdk/v1/vplay-sdk.global.js'
  script.onload=()=>connect().catch(()=>{})
  document.head.append(script)
 }
 return {sync,win,get quiet(){return blocked()||muted}}
})()
