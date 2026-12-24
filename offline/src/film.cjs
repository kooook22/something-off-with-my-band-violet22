// A seeded playthrough, captured one frame at a time. Uses the same HTML, controls and audio.
const {chromium}=require('playwright-core')
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const long=process.argv.includes('--tour'),file=long?'七日巡演':'三日排练'
const fps=30,duration=long?51:20,rate=44100
const sequence=long?[
 [1.2,'cast'],[1.8,'ave'],[3.2,'apply'],[5.3,'duet'],[6.5,'close'],[8.1,'play'],[10.7,'feature'],
 [13.15,'maskPair'],[13.65,'mask'],[14.95,'nyamu'],[17.4,'ready'],[18.6,'coda'],[22.5,'third'],[23.1,'green'],[24.4,'umiri'],[26.85,'play'],
 [28.1,'song'],[29.7,'gig'],[48.1,'cast'],[48.8,'rain'],[49.3,'apply']
]:[[1.5,'wild'],[3.5,'wild'],[5.5,'wild'],[7.2,'wild'],[9,'wild'],[11.6,'green'],[13.6,'green']]
async function render(){
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
 const page=await browser.newPage({viewport:{width:960,height:872}})
 const result=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r',String(fps),'-i','pipe:0','-threads','6','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','16','.render/'+file+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const end=once(result,'exit')
 try{
  await page.addInitScript(({rate,duration})=>{
    let r=1
    Math.random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
    window.clock=0
    performance.now=()=>window.clock*1000
    window.requestAnimationFrame=()=>0
    window.bus=new OfflineAudioContext(1,duration*rate,rate)
    window.AudioContext=function(){
      return {
        get currentTime(){return window.clock},state:'running',destination:bus.destination,
        async suspend(){this.state='suspended'},async resume(){this.state='running'},
        createGain:()=>bus.createGain(),createOscillator:()=>bus.createOscillator(),
        createBufferSource:()=>bus.createBufferSource(),decodeAudioData:b=>bus.decodeAudioData(b)
      }
    }
  },{rate,duration})
  await page.goto(pathToFileURL(resolve(file+'.html')).href)
  await page.addStyleTag({content:'.fill{transition:none} #keys .pressed{transform:translateY(3px);box-shadow:inset 0 3px #37283a55,0 0 0 3px #fff5bb;filter:brightness(1.16)}'})
  page.on('pageerror',e=>console.error(e))
  for(let f=0;f<fps*duration;f++){
    const item=sequence.find(([t])=>Math.round(t*fps)===f)
    const stamp=await page.evaluate(({sec,key})=>{
      window.clock=sec
      if(key==='cast')lineupMenu(false)
      else if(key==='ave'||key==='rain')document.querySelector('[data-choose="set'+(key==='ave'?1:2)+'"]').click()
      else if(key==='apply')document.querySelector('#applyTeam').click()
      else if(key==='duet'||key==='maskPair'||key==='third'){
        const id=key==='duet'?39:key==='third'?37:41
        if(!game.band.request(id))throw Error('pair not available')
        refresh();pairMenu()
      }
      else if(key==='ready')launchCoda()
      else if(key==='coda')document.querySelector('[data-choose="go"]').click()
      else if(key==='song'){songMenu();panel.scrollTop=panel.scrollHeight}
      else if(key==='gig'){document.querySelector('[data-choose="6"]').click();if(live?.song.title!=='天球のMúsica')throw Error('encore not unlocked')}

      else if(key){
        if(panel.open)close()
        if(busy)throw Error('previous action still running at '+sec)
        act(key)
      }
      if(live)for(const n of live.timing.notes)if(!n.judge&&time()-live.start>=n.at)strike(n.lane)
      if(!paused)loop()
      document.getAnimations().forEach(a=>a.finish())
      for(let el of document.querySelectorAll('[data-act]')){
        el.classList.toggle('pressed',ev?.key===el.dataset.act&&sec-trigger<.33)
      }
      if(ev&&sec-trigger<.32){
        document.querySelectorAll('.fill').forEach((el,j)=>{
          el.style.width=(ev.before[j]+ev.delta[j]*Math.min(1,(sec-trigger)/.3))+'%'
        })
      }
      if(key)return [key,ev?.title,live?.team.title,live?.timing.hits(),...game.state.stats]
    },{sec:f/fps,key:item?.[1]})
    if(stamp)console.log(f,stamp)
    const packet=await page.screenshot({type:'jpeg',quality:95,timeout:5000})
    if(!result.stdin.write(packet))await once(result.stdin,'drain')
  }
  result.stdin.end()
  const mix=await page.evaluate(async()=>{
    const frames=(await window.bus.startRendering()).getChannelData(0)
    const bytes=new Uint8Array(frames.buffer)
    let b64=''
    for(let i=0;i<bytes.length;i+=24576)b64+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
    return b64
  })
  const [code]=await end
  if(code)throw Error('video encoder returned '+code)
  const mux=spawnSync('ffmpeg',['-loglevel','error','-y','-i','.render/'+file+'.mp4','-f','f32le','-ar',String(rate),'-ac','1','-i','pipe:0','-c:v','copy','-c:a','aac','-b:a','160k','-af','loudnorm=I=-19:TP=-1.8:LRA=10,aresample=44100','-movflags','+faststart',file+'.mp4'],{input:Buffer.from(mix,'base64')})
  if(mux.status)throw Error(String(mux.stderr))
 }finally{
  if(!result.stdin.writableEnded)result.stdin.end()
  await browser.close()
 }
}
fs.mkdirSync('.render',{recursive:true})
render().catch(e=>{console.error(e);process.exitCode=1})
