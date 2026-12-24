import Taro from '@tarojs/taro'
import {makeStage} from './stage'
import {actors} from './actors'
import {tracks} from './tracks'

const colors=['#ff94ba','#77e4ce','#ffda81','#b9abff']
const laneTint=['rgba(255,148,186,0.16)','rgba(119,228,206,0.16)','rgba(255,218,129,0.16)','rgba(185,171,255,0.16)']
const FONT_FAM='"PingFang SC","Noto Sans CJK SC",system-ui,sans-serif'

function rrect(c,x,y,w,h,r){
 c.beginPath()
 c.moveTo(x+r,y)
 c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
 c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r)
 c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y)
 c.closePath()
}

function safeDestroy(a){
 if(!a)return
 try{a.stop()}catch(e){void e}
 try{a.destroy()}catch(e){void e}
}

export function drawRail(c,s){
 const t=s.age,q=s.chart.summary(),notes=s.chart.notes
 const S=2
 c.save()
 c.setTransform(S,0,0,S,0,0)
 c.textBaseline='middle'
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const label=(a,x,y,col,size=13,align='center')=>{
   c.fillStyle=col;c.font='900 '+size+'px '+FONT_FAM;c.textAlign=align;c.fillText(a,x,y)
 }
 // Deep arcade lane background
 const bg=c.createLinearGradient(0,0,0,320)
 bg.addColorStop(0,'#171331');bg.addColorStop(0.68,'#120e26');bg.addColorStop(1,'#18112d')
 box(0,0,384,320,bg)
 // Top header bar + skill bar
 box(0,0,384,26,'#261937')
 box(0,26,384,3,'#463457')
 const prog=Math.max(0,Math.min(1,t/Math.max(0.1,s.chart.duration)))
 if(prog>0){
   const pg=c.createLinearGradient(0,26,384,26)
   pg.addColorStop(0,'#ff98b7');pg.addColorStop(1,'#ffd78e')
   box(0,26,384*prog,3,pg)
 }
 box(0,29,384,18,'#201634')
 const denom=Math.max(1,notes.length)
 const score=Math.max(0,Math.round((q.perfect*100+q.good*70-q.strays*25)/denom))
 label(s.song.title.slice(0,14),12,13,'#fff3da',13,'left')
 label('目标 '+s.goal+'%',232,13,'#ffd78e',12,'right')
 label(score+'% · '+q.combo+' 连击',372,13,'#89ebd7',12,'right')
 label('保连 ×'+q.shield+'   免空按 ×'+q.free+'   助攻 '+q.assists,192,38,'#b5e8e3',11,'center')
 // Four rhythm lanes with color wash, beat grid and tap beam
 const laneTop=47,hitY=264,padH=56,laneW=92,leftPad=8
 for(let i=0;i<4;i++){
   const x=leftPad+i*laneW,col=colors[i]
   const lg=c.createLinearGradient(0,laneTop,0,hitY)
   lg.addColorStop(0,'rgba(24,18,46,0.12)');lg.addColorStop(1,laneTint[i])
   box(x,laneTop,laneW,hitY-laneTop,lg)
   box(x,laneTop,1,hitY-laneTop,'rgba(117,96,151,0.34)')
   box(x+laneW-1,laneTop,1,hitY-laneTop,'rgba(117,96,151,0.34)')
   const dt=t-s.flashes[i]
   if(dt>=0&&dt<0.18){
     const alpha=(1-dt/0.18)*0.45
     const fg=c.createLinearGradient(0,laneTop+35,0,hitY)
     fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(1,col)
     c.save();c.globalAlpha=alpha;box(x+1,laneTop+35,laneW-2,hitY-laneTop-35,fg);c.restore()
   }
   const active=dt>=0&&dt<0.14
   // Clean touch pad below judgement line (no letters or emojis)
   box(x+1,hitY,laneW-2,padH,active?col:'#251c3c')
   if(!active){
     const ig=c.createLinearGradient(0,hitY,0,hitY+padH)
     ig.addColorStop(0,'rgba(12,8,28,0.58)');ig.addColorStop(0.55,'rgba(24,18,46,0.08)');ig.addColorStop(1,'rgba(12,8,28,0.68)')
     box(x+1,hitY,laneW-2,padH,ig)
     box(x+8,hitY+padH-5,laneW-16,2,col)
   }
   // Crisp glowing judgement line & target receptor right at hitY
   c.save()
   c.globalAlpha=active?0.55:0.24
   box(x+1,hitY-7,laneW-2,14,active?'#fff7db':col)
   c.restore()
   box(x+1,hitY-2,laneW-2,4,active?'#fff7db':col)
   box(x+2,hitY-1,laneW-4,1.5,'rgba(255,255,255,0.88)')
   // Subtle target note receptor frame aligned to exact hit center
   c.save()
   rrect(c,x+7,hitY-6,laneW-14,12,3.5)
   c.strokeStyle=active?'#fff7db':col
   c.lineWidth=active?1.8:1.2
   c.globalAlpha=active?0.95:0.65
   c.stroke()
   c.restore()
 }
 // Continuous outer judgement baseline across all 4 lanes
 box(leftPad,hitY-0.5,laneW*4,1,'rgba(255,250,235,0.5)')
 for(let r=1;r<=3;r++){
   const gy=Math.round(laneTop+(hitY-laneTop)*r/4)
   box(leftPad,gy,laneW*4,1,'rgba(130,112,175,0.22)')
 }
 for(const n of notes){
   const d=n.at-t
   if(n.judge||d>s.speed||d<-0.18)continue
   const x=leftPad+n.lane*laneW+6,y=Math.round(hitY-(d/s.speed)*(hitY-laneTop-12))
   const nw=laneW-12,nh=13,col=colors[n.lane]
   c.save()
   c.globalAlpha=0.32
   rrect(c,x-3,y-nh/2-3,nw+6,nh+6,6);c.fillStyle=col;c.fill()
   c.globalAlpha=1
   rrect(c,x,y-nh/2,nw,nh,4);c.fillStyle='rgba(255,255,255,0.84)';c.fill()
   rrect(c,x+2,y-nh/2+2,nw-4,nh-4,2.5);c.fillStyle=col;c.fill()
   box(x+5,y-nh/2+2.5,nw-10,2,'rgba(255,255,255,0.45)')
   if(n.chord){
     label('◆',x+nw/2,y+0.5,'#2a1a3e',11,'center')
   }
   c.restore()
 }
 if(s.paused||s.waiting||s.buffering){
   box(88,128,208,42,'rgba(18,12,36,0.9)')
   c.strokeStyle='#ffd78e';c.lineWidth=1.5;c.strokeRect(88,128,208,42)
   label(s.paused?'演出已暂停':'正在加载伴奏...',192,149,'#fff5c8',16)
 }else if(t<1.7){
   const txt=t<.45?'READY':String(Math.ceil((2-t)*2))
   label(txt,193,149,'#180d2c',28)
   label(txt,192,147,'#ffdf8e',28)
 }else if(t-s.feedbackAt<.44){
   const age=t-s.feedbackAt
   const bad=s.feedback==='MISS'||s.feedback==='空拍'
   const col=bad?'#ff7c9f':s.feedback==='GOOD'?'#89ebd7':s.feedback==='PERFECT'?'#fff1a2':'#d7c5ff'
   const pop=age<0.08?1+(1-age/0.08)*0.22:1
   c.save()
   c.translate(192,136-age*12)
   c.scale(pop,pop)
   label(s.feedback,1,2,'#190e2d',22)
   label(s.feedback,0,0,col,22)
   c.restore()
 }
 c.restore()
}

export function startTrack(s,notify){
 const url=tracks[s.song.id+(s.team.theme==='opera'?7:0)]
 const clearTimer=()=>{if(s.loadTimer!=null){clearTimeout(s.loadTimer);s.loadTimer=null}}
 const silent=()=>{
   clearTimer()
   if(s.audio){safeDestroy(s.audio);s.audio=null}
   s.waiting=false;s.buffering=false;s.silent=true;s.base=Date.now()-s.elapsed*1000;notify()
 }
 if(!url){silent();return}
 try{
   const a=Taro.createInnerAudioContext()
   a.obeyMuteSwitch=false
   s.audio=a
   s.loadTimer=setTimeout(()=>{
     if(!s.dead&&s.waiting)silent()
   },4500)
   a.onPlay(()=>{
     clearTimer()
     s.buffering=false
     if(s.dead){safeDestroy(a);if(s.audio===a)s.audio=null;return}
     if(s.paused){try{a.pause()}catch{return}return}
     s.waiting=false;s.base=Date.now()-s.elapsed*1000;notify()
   })
   a.onWaiting?.(()=>{if(!s.dead&&!s.paused&&!s.silent)s.buffering=true})
   a.onCanplay?.(()=>{if(!s.dead)s.buffering=false})
   a.onError(()=>{if(!s.dead)silent()})
   a.onEnded(()=>{clearTimer();s.buffering=false;if(!s.dead)s.audioDone=true})
   a.src=url
   a.play()
 }catch{silent()}
}
export function stopTrack(s){
 if(!s)return
 s.dead=true
 if(s.loadTimer!=null){clearTimeout(s.loadTimer);s.loadTimer=null}
 const a=s.audio
 s.audio=null
 safeDestroy(a)
}
export function pauseTrack(s,pause){
 if(!s||s.paused===pause)return
 s.paused=pause
 s.buffering=false
 if(pause){
   try{s.audio?.pause()}catch{return}
 }else{
   s.waiting=false
   s.base=Date.now()-s.elapsed*1000
   if(!s.silent&&!s.audioDone&&s.audio){
     try{s.audio.play()}catch{return}
   }
 }
}
export function position(s){
 if(s.paused||s.waiting||s.buffering)return s.age
 const now=Date.now(),head=s.audio?.currentTime||0
 if(!s.silent&&!s.audioDone&&head>0&&head!==s.head){
   s.base=now-head*1000;s.head=head
 }
 s.elapsed=Math.max(s.elapsed,(now-s.base)/1000)
 return s.elapsed-s.offset
}
export function hit(s,i){
 if(!s||s.waiting||s.paused||s.dead)return
 const t=position(s),result=s.chart.hit(t,i)
 s.flashes[i]=t
 if(!result)return
 s.feedback=({perfect:'PERFECT',good:'GOOD',guard:'免空按',stray:'空拍'})[result]
 s.feedbackAt=t
 if(result==='perfect'||result==='good')s.flash=t
}
export function mount(nodes){
 const [screen,rail]=nodes
 screen.width=768;screen.height=432
 rail.width=768;rail.height=640
 const stage=makeStage(screen,null,actors)
 return {stage,rail:rail.getContext('2d')}
}
