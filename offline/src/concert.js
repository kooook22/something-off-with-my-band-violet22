// The command bar doubles as the cue sheet. All gameplay decisions live in tour.js.
let live=null,activeTeam=null
const nick=['素世','立希','灯','乐奈','爱音','睦','祥子','初华','海铃','若麦']
function duoName(p){return nick[p.a]+' × '+nick[p.b]}
function requestLine(group,step=0){
 return group.steps.map((k,i)=>'<span class="'+(i<step?'checked':i===step?'goal':'')+'">'+(i<step?'✓ ':'')+game.actions[k][0]+'</span>').join(' → ')
}
function modeTitle(){
 return game.tour?'七日巡演':'三日排练'
}
function showMode(){
 if(live||busy)return
 const next=game.tour?'三日排练':'七日巡演'
 show('选择演出模式','<p><strong>三日排练</strong>　九次行动，自由探索收集结局票根。</p><p><strong>七日巡演</strong>　每天挑一组搭档。第 3、5、7 天选曲登台，参加四轨演奏，收集六张巡演票根。</p>'+(game.state.turn&&!ending?'<p>切换会结束本局，保留已获得的票根。</p>':'')+'<button data-choose="change" class="primary">切换到'+next+'</button>',()=>{close();reset(!game.tour)})
}
function renderTour(){
 const tour=game.band
 activeTeam=tour.team()
 const waiting=tour.run.pending&&!busy&&!ending
 document.body.dataset.theme=activeTeam.theme
 const roster=[4,0,2,1,3].map(i=>game.names[activeTeam.order[i]])
 stageNode.setAttribute('aria-label',activeTeam.venue+' · '+activeTeam.title+'。从左到右为'+roster.join('、')+'。点小人互动。')
 $('#team').title='调整排练与演出阵容 · '+activeTeam.title
 $('#coda').hidden=!game.allowed('coda')||busy||!!live||paused||ending||speaking>=0
 $('#coda').textContent='✦ '+activeTeam.finale+'　合演 ›'
 $('#team').hidden=ending
 $('#team').disabled=busy||!!live
 $('#duos').hidden=false
 $('#keys').hidden=!!waiting
 $('#gig').hidden=!waiting
 $('#mode').disabled=!!(live||busy)
 $('#lamp').textContent=paused?'暂停中':modeTitle()
 const {run}=tour,group=tour.current()
 $('#book').innerHTML=game.tour?'歌单 <em>★ '+tour.total()+'/9</em>':'默契 <em>♡ '+activeTeam.bonds+'</em>'
 $('#book').disabled=!!live||ending
 $('#partners').disabled=!!(live||busy||ending)
 $('#duos').style.setProperty('--tone',palette[group.color])
 portrait(game.keys[group.a]+(group.a>4?'Live':''),run.step===2,$('#partnerA'))
 portrait(game.keys[group.b]+(group.b>4?'Live':''),run.step===2,$('#partnerB'))
 const canSwap=!ending&&run.step===0&&!run.pending&&game.state.turn%3!==2
 const badge=run.step===2?'合演成功':run.pending?'未完成':run.step===1?'还差一步':canSwap?'换搭档':'时间不足'
 $('#mission').innerHTML='<b>'+duoName(group)+' <small>'+badge+(canSwap?' ›':'')+'</small></b><span>'+requestLine(group,run.step)+'</span>'
 if(ending&&game.state.early){$('#mission').innerHTML='<b>隐藏结局</b><span>彩蛋谢幕</span>';$('#book').textContent='№ '+String(game.state.secret+1).padStart(2,'0');$('#footnote').textContent='彩蛋结局 · 票根已收藏'}
 if(waiting){
   $('#perform').textContent=live?'演奏中':tour.venues[run.shows.length]+'　选一首歌 ▶'
   $('#perform').disabled=paused
 }
 const left=3-game.state.turn%3
 const stampInfo=game.tour?' · 印章 '+tour.count(0)+'/'+tour.count(1)+'/'+tour.count(2):''
 if(!ending)$('#footnote').textContent=live?'音符落至判定线时触碰轨道（键盘 D F J K）':waiting?'选过的歌不能重唱':activeTeam.mastered?'✦ 全员合演完成'+stampInfo:activeTeam.bonds>=2?'点舞台下方的合演键'+stampInfo:run.step<2&&2-run.step>left?'今日来不及合演'+stampInfo:'合演 ♡ '+activeTeam.bonds+'/2'+stampInfo
}
function pairMenu(){
 const tour=game.band
 if(live||busy||ending)return
 const r=tour.run,team=tour.team()
 const swap=r.step===0&&!r.pending&&game.state.turn%3!==2
 const rest=tour.available().filter(p=>!r.offers.includes(p.id))
 function row(p,n){
   const picked=n===r.pick
   const info=game.tour?tour.genres[p.color]+'印章 · '+tour.songs[3+p.color].title:tour.genres[p.color]+'加成'
   return '<button class="line duoOption" data-choose="'+(n<2?n:'p'+p.id)+'" '+(picked||!swap?'disabled':'')+'><span><strong>'+duoName(p)+' · '+p.title+'</strong><small>'+requestLine(p,picked?r.step:0)+'</small><small>'+info+'</small></span><b>'+(picked?(r.step===2?'已完成':'当前'):swap?'选这组':'未选择')+'</b></button>'
 }
 const next=tour.current().steps[r.step]
 const perform=next&&game.allowed(next)&&game.state.turn%3+2-r.step<=3&&!paused
 const rows=(r.step===2?[row(tour.current(),r.pick)]:r.offers.map((id,n)=>row(tour.pairs[id],n))).join('')
 const unlocked=tour.pairs.filter(p=>r.duos.includes(p.id)&&team.order.includes(p.a)&&team.order.includes(p.b))
 show('今日搭档 · 第 '+r.day+' 天','<div class="bondTitle"><b>'+team.title+'　♡ '+team.bonds+'/10</b><br>全员合演《'+team.finale+'》 · '+(team.mastered?'已完成':team.bonds>=2?'已解锁':'还差 '+(2-team.bonds)+' 组搭档')+'</div><p>按顺序完成两项行动，每天限一组。当前五人内有两组完成后，点舞台下方的合演键。'+(game.tour?'全员合演后，这五人登台应援准确率要求降低 10 个百分点。':'')+'</p>'+(perform?'<button class="primary" data-choose="step">'+(game.secretFor(next)?'直接谢幕 · ':'下一步 · ')+game.actions[next][0]+'　消耗 1 次行动</button>':'')+rows+(swap&&rest.length?'<details><summary>自选其他搭档 · '+rest.length+' 组</summary>'+rest.map((p,n)=>row(p,n+2)).join('')+'</details>':'')+unlocked.map(p=>'<p class="tip">♡ '+duoName(p)+'　'+p.title+'</p>').join('')+'<button class="primary" data-choose="back">回到舞台</button>',k=>{
   if(k==='step'){close();act(next);return}
   if(k!=='back'&&(k.startsWith('p')?tour.request(+k.slice(1)):tour.choose(+k))){
     const p=tour.current()
     say(p.a,p.title,'先选「'+game.actions[p.steps[0]][0]+'」，再选「'+game.actions[p.steps[1]][0]+'」。')
   }
   close();refresh()
 })
}
function launchCoda(){
 if(!game.allowed('coda')||paused||busy||ending||live)return
 const group=game.band.team()
 show(group.finale,'<strong>'+group.title+' · '+group.venue+'</strong><p>这五个人已经完成 '+group.bonds+' 组搭档心愿。消耗一次行动，演奏这支队伍的特殊段落。每套阵容限一次。</p><p>'+changes(game.preview('coda'))+'</p>'+(game.tour?'<p>此后这五人登台，演奏星的准确率要求降低 10 个百分点。</p>':'')+'<button class="primary" data-choose="go">全员合演　消耗 1 次行动</button>',()=>{close();act('coda')})
}
function scoreLine(s){
 const title=s.title+' · '+s.team.title
 return '<div class="log"><strong>'+title+'　'+'★'.repeat(s.stars)+'☆'.repeat(3-s.stars)+'</strong><br>状态'+(s.match?'达标':'未达标')+' · 印章'+(s.bond?'达标':'不足')+' · 准确率 '+s.accuracy+'%<br>完美 '+s.perfect+' · 良好 '+s.good+' · 漏拍 '+(s.totalNotes-s.hits)+' · 技能助攻 '+s.assists+' · 最高连击 '+s.best+'</div>'
}
function tourSummary(){
 const tour=game.tour
 if(!tour)return ''
 return '<p class="summary"><strong>巡演 ★ '+tour.total()+'/9</strong>　'+tour.run.duos.length+' 组搭档　'+tour.genres.map((name,i)=>name+'×'+tour.count(i)).join('　')+'</p>'+tour.run.shows.map(scoreLine).join('')
}
function audioPicker(songs){
 return '<details><summary>为曲目选择本地音频</summary><p class="tip">各曲独立设置，播放开头最多 30 秒。文件只在本页使用，刷新清空。前两秒预备，按本地重音自动排谱。节奏不明显时可能漏拍。</p>'+songs.map(s=>'<div class="line"><span>'+s.title+'<small id="track'+s.id+'"></small></span><button class="sub" data-choose="load'+s.id+'">选文件</button><button class="sub" data-choose="clear'+s.id+'">恢复</button></div>').join('')+'</details>'
}
let syncMs=0
try{syncMs=Math.min(300,Math.max(-150,Number(localStorage.getItem('band-night:sync'))||0))}catch{}
function songMenu(){
 const tour=game.tour
 if(!tour||live)return
 const waiting=tour.run.pending&&!busy&&!ending
 const count=tour.run.shows.length
 const chart=concertTiming(Math.min(2,count))
 const team=tour.team(),skills=stageSkills(team)
 const skillPanel='<details class="powers"><summary>保连 ×'+skills.shield+'　免空按 ×'+skills.free+'　完美 +'+(skills.precision+(skills.has(1)?12:0))+'ms　▾</summary><p>登台状态达到 50 / 75 各升一档。每档重力保连一次，演奏放宽完美判定 8ms，离谱抵消一次空按。保连仍记漏拍。</p>'+team.order.map(i=>'<div><b>'+game.names[i]+'</b>　'+skillText[i]+'</div>').join('')+'</details>'
 function info(song){
   const c=concertTiming(Math.min(2,count),song.id,team.title,team,audio.peaks(song.trackKey))
   return c.style+' · '+c.notes.length+' 键 · '+Math.ceil(c.duration)+' 秒'
 }
 const rows=tour.songs.map(song=>{
   const e=tour.evaluate(song.id),label=song.color===3?'三类各 1 枚':tour.genres[song.color]+'印章 × '+(song.cost+1)
   const lock=song.color===3?'集齐三色':tour.genres[song.color]+'章 × 1'
   const tag=e.used?'已演过':!e.open?lock:e.stars+' 星起'
   return '<button class="line song" data-choose="'+song.id+'" '+(!waiting||e.used||!e.open?'disabled':'')+'><span><strong>'+song.title+'</strong><small class="chartInfo" id="info'+song.id+'">'+info(song)+'</small><small>'+(e.match?'✓':'○')+' '+song.rule+'<br>'+(e.bond?'✓':'○')+' '+label+'</small></span><b>'+tag+(waiting&&e.open&&!e.used?'　▶':'')+'</b></button>'
 }).join('')
 show(waiting?tour.venues[count]+' · 选曲':'巡演歌单','<p class="tip">'+tour.team().title+' 曲目 · 默认原创伴奏　集齐三色解锁《'+tour.songs[6].title+'》</p>'+skillPanel+'<details class="sync"><summary>音画校准　<output id="offset">'+syncMs+' ms</output></summary><input type="range" id="syncMs" min="-150" max="300" step="5" value="'+syncMs+'" aria-label="落线延迟"><p>听到音乐时音符已经过线，往右调。还没到线，往左调。默认 0 ms。</p></details>'+audioPicker(tour.songs)+tourSummary()+(!ending?'<button class="line" data-choose="team"><strong>'+tour.team().title+'</strong><b>换阵容 ›</b></button><p class="tip">登台数值　'+game.labels.map((name,i)=>name+tour.team().stats[i]).join('　')+'</p>':'')+'<p>'+(waiting?'选曲后直接开演。':'第 3、5、7 天登台，每曲限一次。')+'状态和印章各值一星，本场最长 '+chart.duration+' 秒，准确率达到 '+(chart.goal-(tour.team().mastered?10:0))+'% 再得一星。按 D F J K 或点对应轨道，乱按会扣分。</p>'+rows+'<p class="tip">首三首随时可选。每种印章解锁一首加演曲，三色集齐解锁压轴曲。选过的歌本局不再出现于可选曲目中。</p>',k=>{
   if(k.startsWith('load')||k.startsWith('clear')){
     const index=Number(k.at(-1)),id=tour.songs[index].trackKey,label=$('#track'+index)
     if(k.startsWith('clear')){audio.setTrack(id,null);label.textContent='默认伴奏';$('#info'+index).textContent=info(tour.songs[index]);return}
     const picker=document.createElement('input')
     picker.type='file';picker.accept='audio/*';picker.id='localTrack';picker.hidden=true
     $('#localTrack')?.remove();panelBody.append(picker)
     picker.onchange=async()=>{
       if(!picker.files.length)return
       label.textContent='读取中…'
       try{await audio.setTrack(id,picker.files[0]);label.textContent=audio.trackName(id);if(label.isConnected)$('#info'+index).textContent=info(tour.songs[index])}
       catch(err){label.textContent=err.message==='no attacks'?'开头重音不足，请换一段音频':'读取失败，音频未更改'}
       if(paused)audio.pause()
       picker.remove()
     }
     picker.click();return
   }
   if(k==='team'){close();lineupMenu(true);return}
   if(waiting){close();startShow(+k)}
 })
 $('#syncMs').oninput=e=>{
   syncMs=Number(e.target.value)
   $('#offset').textContent=syncMs+' ms'
   try{localStorage.setItem('band-night:sync',String(syncMs))}catch{}
 }
 for(const s of tour.songs)$('#track'+s.id).textContent=audio.trackName(s.trackKey)||'默认伴奏'
}
function startShow(id){
 const tour=game.tour
 if(!tour||!tour.run.pending||paused||live||busy)return
 const e=tour.evaluate(id)
 if(!e?.open||e.used)return
 const song=tour.songs[id]
 audio.stop();audio.init();active=true
 guest=ev=tap=null
 $('.pop').hidden=true
 const start=time()
 live={song,offset:syncMs/1000,track:audio.track(song.trackKey),team:tour.team(),start,timing:tour.prepare(id,audio.peaks(song.trackKey)),age:0,missed:0,assists:0,flash:-5,last:-1,feedback:''}
 const chart=live.timing
 live.goal=chart.goal-(live.team.mastered?10:0)
 const rail=$('#rail')
 rail.hidden=false
 $('#rSong').textContent=song.title
 $('#rGoal').textContent='目标 '+live.goal+'%'
 $('#rName').textContent=chart.style
 $('#trackGrid').innerHTML=[0,1,2,3].map(i=>'<button data-lane="'+i+'" aria-label="轨道 '+(i+1)+'" style="--lane:'+['#fc90bb','#7aead7','#ffcf71','#b3a6ff'][i]+'"><b><span class="judge-box"></span><span class="pad-bar"></span></b></button>').join('')
 live.lanes=Array.from($('#trackGrid').children)
 for(const n of chart.notes){
   n.el=document.createElement('i');n.el.hidden=true
   if(chart.notes.some(q=>q!==n&&q.at===n.at))n.el.className='chord'
   live.lanes[n.lane].append(n.el)
 }
 live.feedback='';live.feedbackAt=-1
 document.body.classList.add('playing')
 refresh();layoutRail()
}
function layoutRail(){
 if(!live)return
 const box=stageNode.getBoundingClientRect(),wrap=$('.machine').getBoundingClientRect()
 const side=$('.desk').getBoundingClientRect().left>=box.right-2
 $('#rail').style.inset=side?'29px 0 0 '+Math.round(box.width)+'px':Math.round(box.top-wrap.top+box.height*.62)+'px 0 0'
}
window.addEventListener('resize',layoutRail)
function strike(lane){
 const s=live
 if(!s||paused||panel.open)return
 const now=audio.clock(time())-s.start-s.offset,hit=s.timing.hit(now,lane)
 s.lanes[lane].animate([{background:'#ffffff75'},{background:'transparent'}],{duration:160})
 if(!hit)return
 s.feedbackAt=now
 s.feedback=hit==='perfect'?'PERFECT':hit==='good'?'GOOD':hit==='guard'?'免空按':'空拍'
 if(hit==='perfect'||hit==='good'){s.flash=now;audio.button(lane)}
}
function playShow(t){
 const s=live,elapsed=audio.clock(t)-s.start,age=elapsed-s.offset,chart=s.timing
 s.age=age;chart.update(age)
 const q=chart.summary()
 if(q.miss>s.missed&&s.feedbackAt<age-.06){s.feedback='MISS';s.feedbackAt=age}
 if(q.assists>s.assists){
   s.assists=q.assists
   s.feedback=q.effect==='助攻'?s.feedback+' ✦':q.effect
   s.feedbackAt=age
 }
 $('#rSkills').textContent='保连 ×'+q.shield+'　免空按 ×'+q.free+'　助攻 '+q.assists
 s.missed=q.miss
 const speed=[1.55,1.32,1.16][game.tour.run.shows.length]+chart.skills.preview
 for(const n of chart.notes){
   const delta=n.at-age,hide=!!n.judge||delta>speed
   if(n.el.hidden!==hide)n.el.hidden=hide
   if(!hide)n.el.style.top=(100-100*delta/speed)+'%'
 }
 const points=Math.max(0,Math.round((100*q.perfect+70*q.good-25*q.strays)/chart.notes.length))
 $('#rScore').textContent=points+'% · '+q.combo+' 连击'
 $('#rMeter').style.width=Math.max(0,age/chart.duration*100)+'%'
 $('#result').textContent=age<0?'准备':age<1.65?['准备','3','2','1'][Math.floor(age*2)]:age-s.feedbackAt<.42?s.feedback:''
 $('#result').dataset.hit=s.feedback
 audio.concert(elapsed,s.song,s.team.theme,s.track)
 if(Math.min(age,elapsed)>=chart.duration){
   const tour=game.tour
   const record=tour.complete(s.song.id,q)
   live=null
   $('#rail').hidden=true;document.body.classList.remove('playing')
   audio.stop()
   if(game.state.turn===game.limit)finish()
   else{
     say(s.team.order[4],s.song.title+'　'+'★'.repeat(record.stars)+'☆'.repeat(3-record.stars),'准确率 '+record.accuracy+'% · 最高连击 '+record.best+' · 完美 '+record.perfect+' · 漏拍 '+q.miss+' · 助攻 '+q.assists+'。')
     refresh()
     banner('第 '+tour.run.day+' 天 · '+duoName(tour.current()),1.45)
   }
 }
}
function abortShow(retry){
 if(!live)return
 const songId=live.song.id
 live=null
 $('#rail').hidden=true;document.body.classList.remove('playing')
 audio.stop()
 pause(false)
 if(retry){
   startShow(songId)
 }else{
   const tour=game.tour
   say(activeTeam.order[2],tour.venues[tour.run.shows.length]+' · 选曲时间','已退出演奏，可重新选曲登台。')
   refresh()
 }
}
function wireTour(){
 $('#mode').onclick=showMode
 $('#team').onclick=()=>lineupMenu(false)
 $('#partners').onclick=pairMenu
 $('#book').onclick=()=>game.tour?songMenu():pairMenu()
 $('#coda').onclick=launchCoda
 $('#perform').onclick=songMenu
 $('#trackGrid').onpointerdown=e=>{const pad=e.target.closest('[data-lane]');if(pad){e.preventDefault();strike(+pad.dataset.lane)}}
 $('#retryGig').onclick=()=>abortShow(true)
 $('#exitGig').onclick=()=>abortShow(false)
}
