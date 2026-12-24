import Taro from '@tarojs/taro'
import {makeStage} from './stage'
import {actors} from './actors'
import {tracks} from './tracks'
const colors=['#ff94ba','#77e4ce','#ffda81','#b9abff']
export function drawRail(c,s){
 const t=s.age,q=s.chart.summary(),notes=s.chart.notes
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const label=(a,x,y,col,size=14)=>{c.fillStyle=col;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(a,x,y)}
 box(0,0,384,320,'#18142d')
 box(0,0,384,45,'#36244e')
 const score=Math.max(0,Math.round((q.perfect*100+q.good*70-q.strays*25)/notes.length))
 label(s.song.title.slice(0,16),85,19,'#fff1cd',13)
 label('目标 '+s.goal+'%   '+score+'%   '+q.combo+' 连击',278,19,colors[1])
 label('保连 ×'+q.shield+'     免空按 ×'+q.free+'     助攻 '+q.assists,192,39,'#eadcff',12)
 box(0,44,384*Math.max(0,t)/s.chart.duration,3,colors[2])
 for(let i=0;i<4;i++){
   const x=i*96,col=colors[i]
   box(x+1,47,94,218,i%2?'#282040':'#201b36')
   box(x+1,265,94,54,t-s.flashes[i]<.13?col:'#423459')
   box(x+1,265,94,4,col)
   label(['D','F','J','K'][i],x+48,299,t-s.flashes[i]<.13?'#221534':col,20)
 }
 for(const n of notes){
   const d=n.at-t
   if(n.judge||d>s.speed)continue
   const x=n.lane*96+8,y=Math.round(265-d/s.speed*207)
   box(x,y-7,80,14,'#fff5eb');box(x+2,y-5,76,10,colors[n.lane])
   if(n.chord)label('◆',x+40,y+5,'#302444',13)
 }
 if(s.paused||s.waiting)label(s.paused?'已暂停':'正在加载伴奏',192,153,'#fffac6',20)
 else if(t<1.7)label(t<.45?'准备':String(Math.ceil((2-t)*2)),192,148,colors[2],24)
 else if(t-s.feedbackAt<.42)label(s.feedback,192,139,colors[2],21)
}
export function startTrack(s,notify){
 const url=tracks[s.song.id+(s.team.theme==='opera'?7:0)]
 const silent=()=>{s.waiting=false;s.silent=true;s.base=Date.now()-s.elapsed*1000;notify()}
 if(!url){silent();return}
 try{
   const a=Taro.createInnerAudioContext()
   s.audio=a
   a.onPlay(()=>{if(s.dead||s.paused)return;s.waiting=false;s.base=Date.now()-s.elapsed*1000;notify()})
   a.onError(()=>{if(!s.dead)silent()})
   a.onEnded(()=>{if(!s.dead)s.audioDone=true})
   a.src=url
   a.play()
 }catch{silent()}
}
export function stopTrack(s){
 if(!s)return
 s.dead=true
 if(s.audio){s.audio.stop();s.audio.destroy()}
}
export function pauseTrack(s,pause){
 if(!s||s.paused===pause)return
 s.paused=pause
 if(pause)s.audio?.pause()
 else{
   s.base=Date.now()-s.elapsed*1000
   if(!s.silent&&!s.audioDone){s.waiting=true;s.audio.play()}
 }
}
export function position(s){
 if(s.paused||s.waiting)return s.age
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
 for(const n of nodes){n.width=384;n.height=n===rail?320:216}
 const stage=makeStage(screen,null,actors)
 return {stage,rail:rail.getContext('2d')}
}
