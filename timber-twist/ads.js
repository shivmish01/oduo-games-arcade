// Session-local limits in addition to the host's availability and cooldown.
function adSchedule(sdk){
 let clears=0,elapsed=0,since=null,pending=false,retry=0
 function clock(active){
  const now=performance.now()
  if(since!==null)elapsed+=Math.max(0,now-since)
  since=active&&!document.hidden&&!pending?now:null
 }
 async function complete(){
  clock(false)
  if(pending||++clears<3||elapsed<Math.max(180000,retry)||document.hidden)return
  try{
   if(!sdk?.ads?.available('interstitial','level_end'))return
   pending=true
   const ad=await sdk.ads.show({type:'interstitial',placement:'level_end'})
   if(['completed','skipped'].includes(ad?.status))clears=elapsed=retry=0
   else retry=elapsed+30000
  }catch{retry=elapsed+30000}
  finally{pending=false}
 }
 return {clock,complete}
}

// Display only on player-initiated screens. Never grant on a skipped or failed video.
const videos=(()=>{
 let busy=false
 function available(place){
  try{return !busy&&!!window.VPlay?.ads?.available('rewarded',place)}catch{return false}
 }
 async function watch(place){
  if(!available(place))return false
  busy=true
  try{
   const r=await window.VPlay.ads.show({type:'rewarded',placement:place})
   return r?.status==='completed'&&r.rewarded===true
  }catch{return false}finally{busy=false}
 }
 function add(panel,place,label,grant){
  if(!available(place))return
  const button=document.createElement('button')
  button.className='rewardVideo'
  button.style.cssText='display:block;margin:12px auto 6px;width:fit-content;max-width:100%;height:auto;min-height:44px;padding:9px 15px;font:bold 15px/1.25 system-ui;border-radius:22px;color:white;background:#146755;border:2px solid #f3d386;cursor:pointer'
  button.textContent='Watch ad · '+label
  panel.append(button)
  button.onclick=async()=>{
   button.disabled=true
   const ok=await watch(place)
   if(!button.isConnected||!panel.open)return
   if(ok){button.remove();grant()}
   else{button.textContent='No reward · Try later';setTimeout(()=>button.remove(),2000)}
  }
 }
 return {available,watch,add}
})()
