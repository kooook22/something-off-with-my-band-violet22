// Local-only attack detector. Compare short-window energy and high-frequency changes
// against the preceding 200 ms. Preserve real onset times through tempo changes.
function detectAttacks(buffer){
 const rate=buffer.sampleRate,hop=Math.max(1,Math.round(rate*.01))
 const bands=[],flux=[],peaks=[]
 for(let i=0;i<buffer.length;i+=hop){
   let power=0,edge=0
   for(let c=0;c<buffer.numberOfChannels;c++){
     const a=buffer.getChannelData(c)
     for(let k=i;k<Math.min(i+hop,a.length);k++){
       power+=a[k]*a[k];edge+=(a[k]-(a[k-1]||0))**2
     }
   }
   const b=[Math.sqrt(power/hop),Math.sqrt(edge/hop)]
   flux.push(b.reduce((v,x,k)=>v+Math.max(0,x-(bands.at(-1)?.[k]||0))*(k?2:1),0))
   bands.push(b)
 }
 const floor=Math.max(.0003,Math.max(...flux)*.025)
 for(let j=0;j<flux.length;j++){
   const power=flux[j],local=flux.slice(Math.max(0,j-20),j)
   if(power<=floor||power<local.reduce((s,x)=>s+x,0)*1.65/Math.max(1,local.length))continue
   if(power<Math.max(...flux.slice(Math.max(0,j-5),j+6)))continue
   peaks.push({at:2+j*hop/rate,power})
 }
 return peaks
}
// A short, original 120 bpm backing loop, with parts gated by the live meter.
function makeSound(data){
 const tracks=new Map()
 let ac,master,clips,ready,custom,muted=false,last=-1,hit=-1,playing=[]
 let ahead=0,anchor=null,scheduled=[]
 function clock(t){
   if(!ac||ac.state!=='running'){anchor=null;return t}
   if(anchor===null)anchor=ac.currentTime-t
   return ac.currentTime-anchor
 }
 function init(){
   try{
     if(!ac){
       ac=new (window.AudioContext||window.webkitAudioContext)()
       master=ac.createGain();master.gain.value=muted?0:.82;master.connect(ac.destination)
       ready=Promise.all(['cue','steps'].map(id=>ac.decodeAudioData(Uint8Array.from(atob(data[id]),ch=>ch.charCodeAt(0)).buffer)))
         .then(parts=>clips=parts).catch(()=>null)
     }
     if(ac.state!=='running')ac.resume().catch(()=>{})
   }catch{ac=null}
 }
 function tone(hz,amp,len,wave='triangle',lag=0){
   if(!ac||muted||ac.state!=='running')return
   const t=ac.currentTime+lag+ahead,s=ac.createOscillator(),vol=ac.createGain()
   if(ahead>0)scheduled.push(s)
   s.type=wave;s.frequency.value=hz
   vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(amp*2,t+.009)
   vol.gain.exponentialRampToValueAtTime(.0001,t+len)
   s.connect(vol);vol.connect(master);s.start(t);s.stop(t+len+.01)
 }
 function button(i=0){
   init();const root=[392,523.25,659.25,440][i%4]
   tone(root,.095,.15);tone(root*1.5,.06,.19,'triangle',.07)
 }
 function stop(){
   anchor=null;ahead=0
   for(const s of scheduled)try{s.stop()}catch{}
   scheduled=[]
   for(let s of playing){try{s.stop()}catch{}}
   playing=[];hit=-1;last=-1
 }
 function update(t,e,skill,active,song,noFootsteps=false,theme,track=null){
   if(!ac||!active||muted)return
   if(track){
     const offset=Math.max(0,t-2)
     if(hit===-1&&offset<track.buffer.duration){
       const src=ac.createBufferSource(),gain=ac.createGain(),now=ac.currentTime+Math.max(0,2-t)
       src.buffer=track.buffer;src.connect(gain);gain.connect(master)
       const len=src.buffer.duration-offset
       gain.gain.setValueAtTime(.48,now)
       gain.gain.setValueAtTime(.48,now+Math.max(0,len-.24))
       gain.gain.linearRampToValueAtTime(0,now+len)
       src.start(now,offset,len);playing.push(src);hit=t
     }
     return
   }
   if(e>=0){
     if(e<4.5&&clips&&hit===-1){
       hit=t
       for(let clip of noFootsteps?[custom||clips[0]]:[custom||clips[0],clips[1]]){
         const len=Math.min(4.5,clip.duration)-e
         if(len<=0)continue
         const src=ac.createBufferSource(),gain=ac.createGain(),now=ac.currentTime
         src.buffer=clip;src.connect(gain);gain.connect(master);src.start(now,e,len)
         gain.gain.setValueAtTime(clip===custom?.66:1,now+Math.max(0,len-.23))
         gain.gain.linearRampToValueAtTime(0,now+len);playing.push(src)
       }
     }
     return
   }
   const step=Math.floor(t*4)
   if(step===last)return
   last=step
   if(theme==='opera'){
     const aria=[0,7,12,15,14,11,7,3],k=step%8
     const root=146.83*2**((song?.riff||aria)[k]/12)
     if(song||k%2===0){
       tone(root,.043,.48,'triangle')
       tone(root*2,.022,.51,'sine')
       tone(root*3,.012,.32,'sine')
     }
     if(k%2===0)tone(k===6?55:73.42,.11,.3,'triangle')
     if(k===0||k===4){tone(110,.06,.78,'sine');tone(220,.032,.68,'sine')}
     if(song&&k%2===1)tone(73.42,.06,.13,'sine')
     return
   }
   if(theme==='rain'&&!song){
     const base=293.66*2**([0,4,7,11,12,7,4,2][step%8]/12)
     if(step%2===0||skill>=50)tone(base,.053,.59,'sine')
     if(step%4===0)tone(base/2,.046,.64)
     return
   }
   if(song){
     const note=song.riff[step%8],base=220*2**(note/12)
     tone(base,.086,.35,note>=12?'sine':'triangle')
     if(step%2===0)tone(step%4===0?82.41:123.47,.143,.35)
     if(step%4===0)tone(step<8?554.37:880,.07,.17,'sine')
     return
   }
   const n=step%32,root=[146.83,110,123.47,98][Math.floor(n/8)]
   if(n%4===0)tone(root,.12,.39)
   if(n%4===2)tone(root*1.5,.045,.23)
   if(skill>=50&&n%2===0)tone(root*(n%4?3:2),.048,.33,'triangle')
   if(skill>=75){
     if(n%2===1)tone(root*[4,3,5,3][(n%8-1)/2],.035,.19)
     if(n%4===0)tone(63,.14,.16,'sine')
   }
 }
 function concert(t,song,theme,track){
   if(!ac||muted||ac.state!=='running')return
   if(track)return update(t,-Infinity,100,true,song,false,theme,track)
   // Pre-schedule the existing backing on its original grid, independent of rendering.
   const next=Math.max(last+1,Math.ceil((t-.045)*4))
   if(next/4>t+.13)return
   ahead=Math.max(0,next/4-t)
   try{update(next/4,-Infinity,100,true,song,false,theme)}finally{ahead=0}
 }
 return {init,button,stop,update,concert,clock,
   track(id){return tracks.get(id)},
   peaks(id){return tracks.get(id)?.peaks||null},
   trackName(id){return tracks.get(id)?.name||''},
   async setTrack(id,file){
     if(!file){tracks.delete(id);return}
     init()
     if(!ac)throw Error('audio unavailable')
     const raw=await ac.decodeAudioData(await file.arrayBuffer())
     const length=Math.min(raw.length,Math.floor(raw.sampleRate*30))
     const buffer=ac.createBuffer(Math.min(2,raw.numberOfChannels),length,raw.sampleRate)
     for(let ch=0;ch<buffer.numberOfChannels;ch++)buffer.copyToChannel(raw.getChannelData(ch).subarray(0,length),ch)
     const peaks=detectAttacks(buffer)
     if(peaks.filter(p=>p.at<17.65).length<4)throw Error('no attacks')
     tracks.set(id,{name:file.name,buffer,peaks})
   },
   mute(){muted=!muted;if(master)master.gain.value=muted?0:.82;if(muted)stop();return muted},
   pause(){stop();if(ac)ac.suspend().catch(()=>{})},
   async replace(file){init();await ready;if(!ac)throw Error('no audio');custom=await ac.decodeAudioData(await file.arrayBuffer())},
   reset(){custom=null}
 }
}
