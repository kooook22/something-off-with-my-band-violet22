const $=selector=>document.querySelector(selector)
const stageNode=$('#stage'),panel=$('#sheet'),panelBody=$('#content')
const makeCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const stage=makeStage(stageNode,makeCanvas,cast)
const audio=makeSound(audioData)
const meterIcons=['heart','music','bolt']
const palette=['#ff9bbd','#89ebd7','#ffda83']
const msgColors=['#b53661','#14726d','#935319']
const actions=$('#keys').innerHTML
const ticks=()=>performance.now()/1000
let game,seed,origin=0,at=0,ev=null,trigger=0,guest=null,poses=[],tap=null,paused=false,busy=false,actLock=0
let ending=false,memo=null,frame=0,active=false,localTitle='',popUntil=0
let albums=[],curtains=[],curtainStart=0
try{const items=JSON.parse(localStorage.getItem('band-night:collection:1'));if(Array.isArray(items))albums=items.filter(n=>Number.isInteger(n)&&n>=0&&n<30)}catch{}
function time(){return paused?at:at+ticks()-origin}
function drawIcons(){document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
function tool(el,glyph,label){el.dataset.icon=glyph;el.innerHTML=icon(glyph);el.title=label;el.ariaLabel=label}
function fmt(n){return n>0?'+'+n:String(n)}
function changes(delta){return delta.map((n,i)=>n?game.labels[i]+fmt(n):'').filter(Boolean).join('  ')}
function makeMeters(){
 $('#meters').innerHTML=game.labels.map((label,i)=>'<button class="meter" style="--tint:'+palette[i]+'" data-meter="'+i+'"><div class="meterHead"><span class="info"><i>'+icon(meterIcons[i])+'</i>'+label+'</span><small></small><b></b></div><div class="track"><div class="fill"></div></div></button>').join('')
}
function refresh(){
 const {turn}=game.state,stats=live?.team.stats||game.state.stats
 $('#days strong').textContent=game.tour?game.tour.run.day:Math.min(3,1+Math.floor(turn/3))
 $('#days small').textContent='/ '+game.limit/3
 const noTurns=game.state.early||turn===game.limit||game.tour?.run.pending
 $('#cells').innerHTML=[0,1,2].map(i=>'<i class="'+(noTurns||i>=3-turn%3?'off':'')+'">'+icon('bolt')+'</i>').join('')
 $('#cells').ariaLabel='剩余 '+(noTurns?0:3-turn%3)+' 次行动'
 for(let i=0;i<3;i++){
   const el=$('[data-meter="'+i+'"]')
   el.querySelector('small').textContent=game.status(i,stats)
   el.querySelector('b').textContent=stats[i]
   el.querySelector('.fill').style.width=stats[i]+'%'
   el.title=game.hint[i]
 }
 $('#count').textContent='票根 '+albums.length+'/30'
 $('#footnote').textContent=ending?'点票根查看已解锁的结局':turn===8?'最后一次行动 · 准备谢幕':'点小人互动 · 点状态看效果'
 for(let b of document.querySelectorAll('button[data-act]')){
   let k=b.dataset.act
   if(k==='spring'||k==='feature'){
     const spec=game.feature()
     k=b.dataset.act=spec.key
     const done=!game.allowed(k)&&!noTurns
     b.querySelector('span').textContent=done?'已演奏':spec.label
     b.classList.toggle('done',done)
   }
   b.disabled=paused||busy||ending||noTurns||!!game.actions[k]&&!game.allowed(k)
   if(game.actions[k])b.title=changes(game.preview(k))
 }
 renderTour()
 if(speaking>=0)$('#footnote').textContent='选一项用 1 次行动 · 返回免费'
}
function say(actor,title,body,deltas=[],react=false){
 portrait(game.keys[actor]+(actor>=5&&game.band.run.lineup.includes(actor)?'Live':''),react)
 $('#headline').textContent=title
 $('#message').textContent=body
 $('#gain').innerHTML=deltas.map((n,j)=>n?'<span style="color:'+msgColors[j]+'" aria-label="'+game.labels[j]+fmt(n)+'"><i>'+icon(meterIcons[j])+'</i>'+fmt(n)+'</span>':'').join('')
 $('#head').animate?.([{transform:'translateY(4px)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:220})
}
function banner(label,delay=1.25){
 $('.pop').textContent=label;$('.pop').hidden=false;popUntil=time()+delay
}
function pause(value){
 if(value===paused)return
 if(value){at=time();paused=true;cancelAnimationFrame(frame);audio.pause()}
 else{origin=ticks();paused=false;if(active)audio.init();frame=requestAnimationFrame(loop)}
 $('.freeze').hidden=!value||panel.open
 $('#continue').textContent=live?'继续演奏':'继续排练'
 $('#retryGig').hidden=!live
 $('#exitGig').hidden=!live
 tool($('#pause'),value?'start':'pause',value?'继续':'暂停')
 refresh()
}
function show(title,html,handler){
 memo=paused
 $('#panelTitle').textContent=title
 panelBody.innerHTML=html
 panelBody.onclick=event=>{
   const el=event.target.closest('[data-choose]')
   if(el&&!el.disabled)handler?.(el.dataset.choose)
 }
 panel.showModal();panel.scrollTop=0;pause(true);$('.freeze').hidden=true
}
function close(){
 if(!panel.open)return
 cancelAnimationFrame(replayFrame)
 panel.close()
 if(!memo)pause(false)
 else $('.freeze').hidden=false
}
panel.addEventListener('cancel',ev=>{ev.preventDefault();close()})
panel.addEventListener('click',e=>{if(e.target===panel){
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}})
$('#dismiss').onclick=close
function logs(){
 return '<div class="log">'+game.state.history.map((e,n)=>'<div><b>'+(1+Math.floor(n/3))+' 日 · '+(1+n%3)+'</b>　'+e.title+(e.duo?'　♡ '+duoName(e.duo):'')+'</div>').join('')+'</div>'
}
function report(){
 const r=game.results()[0]
 show(modeTitle()+' · 演出回顾','<strong>票根 № '+String(r.id+1).padStart(2,'0')+'</strong><h2>'+r.title+'</h2><p>'+r.body+'</p>'+game.results().slice(1).map(x=>'<strong>同时获得 · '+x.title+'</strong><p>'+x.body+'</p>').join('')+tourSummary()+logs()+'<button data-choose="replay" class="primary">再开一局</button>',()=>{close();reset()})
}
function finish(){
 if(ending)return
 ending=true
 curtains=game.results();curtainStart=time()
 const e=curtains[0]
 ev=guest=tap=null;audio.stop()
 for(const ticket of curtains)if(!albums.includes(ticket.id)){
   albums.push(ticket.id)
   try{localStorage.setItem('band-night:cast:'+ticket.id,JSON.stringify(activeTeam.order))}catch{}
   try{localStorage.setItem('band-night:collection:1',JSON.stringify(albums))}catch{}
 }
 banner(curtains.length>1?'双票根 · 两幕轮播':game.state.early?'隐藏结局 · '+e.title:'谢幕 · '+e.title,1.55)
 say(e.actor??(e.id===7?5:activeTeam.order[2]),e.title,e.body)
 $('#keys').className='over'
 $('#keys').innerHTML='<button id="report">'+icon('ticket')+'演出回顾</button><button id="again">'+icon('reset')+'再开一局</button>'
 $('#report').onclick=report;$('#again').onclick=()=>reset()
 refresh()
}
function reset(long=game?!!game.tour:DEFAULT_TOUR){
 cancelAnimationFrame(frame);audio.stop()
 speaking=-1;live=null
 $('#rail').hidden=true;document.body.classList.remove('playing')
 game=createBand(Math.random,long);stage.clearJumps()
 document.body.classList.add('tour')
 document.title='我的乐队不太对劲 · '+modeTitle()
 seed=1+Math.floor(Math.random()*1e6)
 ev=guest=tap=null;at=trigger=0;origin=ticks();busy=ending=paused=active=false
 $('#keys').className='';$('#keys').innerHTML=actions
 $('.pop').hidden=$('.freeze').hidden=true
 tool($('#pause'),'pause','暂停');makeMeters();drawIcons()
 if(long)say(4,'七天，三场演出','点阵容换人换舞台。按搭档栏提示行动，攒印章解锁新歌。点头像换搭档。')
 else say(4,'开演前  ·  三天九次行动','点阵容换人换舞台。按上方提示完成两组搭档心愿，就能解锁全员合演。')
 refresh();loop()
}
const cucumberSong={riff:[12,16,19,12,17,16,7,12],length:4}
function loop(){
 if(paused)return
 const t=time(),age=t-trigger
 const spring=ev?.fx==='spring',variant=['stay','miss'].includes(ev?.fx)
 const delay=ev?.snack?1.18:.46
 const hit=spring&&age<delay+4.52?trigger+delay:Infinity
 const e=t-hit,focus=spring?age<delay?1-Math.min(1,age/delay):Math.max(0,Math.min(1,(age-delay-4.52)/.5)):1
 const s=game.state
 const previous=spring&&age<delay
 if(live)playShow(t)
 const elapsed=t-curtainStart
 const cue=ending?curtains[Math.floor(elapsed/5)%curtains.length]:null
 if(cue&&$('#headline').textContent!==cue.title)say(cue.actor??(cue.id===7?5:activeTeam.order[2]),cue.title,cue.body)
 const curtain=cue?{...cue,age:elapsed%5}:null
 const cucumis=!!ev?.cucumis||cue?.id===7
 const team=live?.team||activeTeam
 const show={live,team,curtain,cucumis,riot:s.riot&&!live&&!ending,snack:previous&&ev.snack,ev:previous?null:ev,stats:ending?[34,78,10]:live?live.team.stats:previous?ev.before:s.stats,age:ending?elapsed:age,guest,focus,left:s.left&&!previous,tap}
 poses=stage.draw(t,hit,seed,show)
 if(ev?.fx==='coda'&&busy)audio.update(age,-Infinity,100,true,team,false,team.theme)
 else if(cucumis)audio.update(age,-Infinity,100,!ending,cucumberSong)
 else if(!live)audio.update(t,variant&&age<delay+4.5?age-delay:e,s.stats[1],active&&!ending,undefined,variant,team?.theme)
 if(busy&&age>=(ev?.fx==='coda'?3.6:ev?.cucumis?cucumberSong.length:spring||variant?delay+4.96:ev?.duo||ev?.interaction?2.28:ev?.turn===game.limit?2.5:1.04)){
   busy=false
   if(s.early)finish()
   else if(game.tour?.run.pending){
     const tour=game.tour
     say(activeTeam.order[2],tour.venues[tour.run.shows.length]+' · 选曲时间','选一首歌上台。状态、印章和现场应援分别可以拿一星。')
     refresh()
   }else if(s.turn===game.limit)finish()
   else{
     if(spring)say(0,'长崎素世','“为什么要演奏《春日影》？！”　丰川祥子和若叶睦已经离场。',ev.delta,true)
     if(s.turn%3===0&&t>=popUntil)banner('第 '+(1+s.turn/3)+' 天 · 行动已补满',.78)
     refresh()
   }
 }
 if(!$('.pop').hidden&&t>=popUntil)$('.pop').hidden=true
 frame=requestAnimationFrame(loop)
}
function act(key){
 const nowMs=performance.now()
 if(nowMs-actLock<260)return
 if(paused||busy||ending||live)return
 actLock=nowMs
 const preferred=speaking
 dismissMember()
 const item=game.act(key,preferred)
 if(!item)return
 const oldTiers=item.before.map(game.tier)
 const up=game.state.stats.findIndex((v,i)=>game.tier(v)>oldTiers[i]&&game.tier(v)>=2)
 audio.stop();audio.button(item.actor);active=true
 ev=item;busy=true;trigger=time();tap=null
 guest=game.state.visitor
 $('.pop').hidden=true
 if(up>=0&&key!=='spring')banner(game.labels[up]+' ↑  '+game.status(up),.92)
 if(game.state.stats[2]===100&&ev.before[2]<100&&!game.tour?.run.pending&&game.state.turn<game.limit)banner('离谱 100 · 点离谱条试试',1.75)
 if(ev.duo){
   banner(duoName(ev.duo)+' · '+game.labels[ev.duo.color]+(game.tour?'印章 +1':'提升'),1.45)
   say(ev.duo.a,ev.duo.title,ev.duo.body,ev.delta,true)
 }else{
   if(ev.fx==='coda')banner(activeTeam.title+' · 全员合演',1.48)
   else if(ev.rotation&&up<0)banner('三项轮换 · 全队加成',1)
   else if(ev.started)banner(duoName(ev.started)+' · 下一步 '+game.actions[ev.started.steps[1]][0],1.1)
   say(ev.actor,ev.title,ev.body,ev.delta,true)
 }
 refresh()
}
function menu(k){
 const bag=k==='bag'
 const rows=bag?[
   ['ice','抹茶芭菲',activeTeam.order.includes(3)?'乐奈的最爱。':'五人分吃，降低离谱。'],
   ['stone','小石头',activeTeam.order.includes(2)?'灯在收藏石头。':'用它反射舞台灯光。'],
   ['green','黄瓜','交给睦。连续送两次会直接结束本局。'],
   ['mask','舞台面具','下一步让若麦开播，看看镜头能不能认对人。']
 ]:game.guests()
 for(const row of rows)if(game.secretFor(row[0])){row[1]+=' · 直接谢幕';row[2]='触发《'+game.secretFor(row[0]).title+'》，立即结束本局。'}
 show(bag?'舞台道具':'邀请嘉宾','<p>选一项消耗一次行动。'+(bag?'':'仅显示队外可邀请的成员。点台上成员本人可用技能。')+'</p>'+rows.map(([key,title,msg])=>{
   const ok=game.allowed(key)

   return '<button class="line" data-choose="'+key+'" '+(ok?'':'disabled')+'><span>'+title+'<small>'+(ok?msg:key==='green'?'若叶睦已经离场。':'刚刚来过，请先进行其他行动。')+'</small></span><b>'+changes(game.preview(key)).split(' ').filter(Boolean).join('<br>')+'</b></button>'
 }).join(''),key=>{close();act(key)})
}
$('#keys').onclick=e=>{
 const opt=e.target.closest('[data-member]')?.dataset.member
 if(opt&&!busy&&!paused){if(opt==='back')dismissMember();else act(opt);return}
 const k=e.target.closest('[data-act]')?.dataset.act
 if(!k||paused||busy||ending)return
 if(k==='call'||k==='bag')menu(k);else act(k)
}
$('#meters').onclick=e=>{
 let el=e.target.closest('.meter');if(!el)return
 const i=+el.dataset.meter,stats=live?.team.stats||game.state.stats
 if(i===2&&!busy&&!paused&&game.allowed('repair')){overload();return}
 show(game.labels[i]+' · '+stats[i]+' / 100','<strong>'+game.status(i,stats)+'</strong>'+(live?'<p>'+live.team.title+' 登台数值，含阵容加成。演出后恢复排练数值。</p>':'')+'<p>'+game.hint[i]+'</p><p>'+['靠近点能增加重力，芭菲能拉开距离。中心位置固定，其他四人连同乐器一起飞。','一轮合奏能提升演奏。邀请八幡海铃后再合奏有额外加成。','整活会提高离谱值。若麦开播后再整活，效果更强。'][i]+'</p><button class="primary" data-choose="ok">知道了</button>',close)
}
const lines=['“我没事。”','“灯，下一拍看我这里。”','“我们能组一辈子乐队吗？”','“有趣的女人。”','“等一下，这张我还没摆好！”','“黄瓜，要吗？”','“我就站在出口边上。”','“这里也能看见星星。”','“我还有两分钟。”','“这个角度拍得下全场！”']
stageNode.addEventListener('pointerdown',e=>{
 if(paused||busy||panel.open||ending||live||game.tour?.run.pending)return
 const box=stageNode.getBoundingClientRect(),x=384*(e.clientX-box.left)/box.width,y=216*(e.clientY-box.top)/box.height
 let i=-1,best=46
 poses.forEach((p,j)=>{
   if(!p||p.gone)return
   const dBody=Math.hypot(x-p.x,y-(p.y-Math.max(0,p.jump)-16))
   const dTag=Math.hypot(x-p.x,y-(p.y+8))
   const d=Math.min(dBody,dTag)
   if(d<best){best=d;i=j}
 })
 if(i<0)return
 audio.button(i);tap={i,time:time()}
 
 if(i===0)game.state.taps++
 if(i===0&&game.state.taps%3===0){banner('关心功能已临时关闭');say(i,'长崎素世','“我说了三次没事。你要不要先检查一下乐队？”',[],true)}
 else say(i,game.names[i],game.state.visitor===i?'“这一拍，交给我吧。”':!activeTeam.order.includes(i)?'“要我给你们助阵吗？”':i===1&&!activeTeam.order.includes(2)?'“下一拍看鼓棒。”':i===6?'“从第二小节再来一次。”':i===0&&game.state.taps%3===2?'“我真的没事。”':lines[i],[],true)
 memberMenu(i)
})
let replayFrame=0
function replayTicket(id,title){
 if(!albums.includes(id))return
 let ids=null
 try{ids=JSON.parse(localStorage.getItem('band-night:cast:'+id))}catch{}
 const saved=createBand(()=>.3,true)
 if(!saved.band.select(ids))ids=saved.band.run.lineup
 const team=saved.band.team()
 close()
 show('№ '+String(id+1).padStart(2,'0')+'　'+title,'<canvas width="768" height="432" id="watch"></canvas><p class="tip">'+team.title+' · '+team.venue+'</p><button class="primary" data-choose="back">返回票根册</button>',()=>{close();$('#album').click()})
 const box=$('#watch'),theatre=makeStage(box,makeCanvas,cast),start=ticks()
 const draw=()=>{
   if(!box.isConnected||!panel.open)return
   const age=ticks()-start
   theatre.draw(age,Infinity,42,{team,age,curtain:{id,title,age:age%5},cucumis:id===7,focus:1,stats:[34,78,10],left:id===6})
   replayFrame=requestAnimationFrame(draw)
 }
 draw()
}
function openAlbum(page=0){
 if(live)return
 const endings=game.tour?game.endings.slice():game.endings.concat(createBand(()=>0,true).tour.prizes)
 endings.push(['同一首歌，同一排座位'],['技术性避免事故'])
 const tips=['三项都到 75','重力和离谱到 75','演奏和离谱到 75','重力达到 75','离谱达到 75','演奏达到 75','演奏春日影，三项低于 75','两种模式均可，连续送两次黄瓜立即谢幕','邀请三位不同的队外嘉宾','三项都不到 75','拿满九星','三项达标演压轴曲','七天完成七组合演','累计六星以上','两首离谱曲都达标','完成一次巡演','提前沟通或用 CRYCHIC 演春日影','演奏不超过 20 时演春日影']
 for(const x of game.extras){endings.push([x.title,x.body]);tips.push(x.hint)}
 const perPage=6,totalPages=Math.ceil(endings.length/perPage)
 const p=Math.max(0,Math.min(totalPages-1,page))
 const start=p*perPage,slice=endings.slice(start,start+perPage)
 const pager='<div class="pager-bar"><button class="pager-btn" data-choose="prev" '+(p<=0?'disabled':'')+'>‹ 上一页</button><span class="pager-info">第 '+(p+1)+' / '+totalPages+' 页</span><button class="pager-btn" data-choose="next" '+(p>=totalPages-1?'disabled':'')+'>下一页 ›</button></div>'
 show('演出票根 · '+albums.length+' / 30','<p>排练 01–10、17–18　·　巡演 11–16<br>阵容 19–26　·　隐藏谢幕 08、27–30<br>点亮的票根可以重看谢幕演出。</p>'+slice.map(([a],idx)=>{const i=start+idx;return '<button class="line" data-choose="'+i+'" '+(albums.includes(i)?'':'disabled')+'><b>№ '+String(i+1).padStart(2,'0')+'</b><span>'+(albums.includes(i)?a+'　▶':'线索 · '+tips[i])+'</span></button>'}).join('')+pager+(game.state.turn?'<h3>本局记录</h3>'+logs():''),k=>{
   if(k==='prev'){close();openAlbum(p-1);return}
   if(k==='next'){close();openAlbum(p+1);return}
   replayTicket(+k,endings[+k][0])
 })
}
$('#album').onclick=()=>openAlbum(0)
$('#help').onclick=()=>{
 show('排练手册',(game.tour?'<p><strong>每天三个行动点，七天三场演出。</strong> 按搭档提示顺序行动，完成后得到对应的印章。点搭档换组，点歌单看解锁条件。登台时计算额外的阵容加成。第 3、5、7 天排练结束后选曲，每首歌只能唱一次。</p><p>选曲后，音符落到亮线时按 D F J K 或点对应轨道。菱形表示双键同按。完美得 100 分，良好 70 分，空拍扣 25 分，按总音符数计算准确率。空格暂停。</p>':'<p><strong>三天，九次行动。</strong></p>')+'<p>点「阵容」从十人中选五人，立即切换排练成员和舞台。每天一组搭档，点头像自选。当前五人内完成两组搭档心愿，可花一次行动发动全员合演。完成全员合演后，原班五人登台的准确率要求降低 10 个百分点，正常谢幕时额外获得阵容票根。提前谢幕只获得彩蛋票根。<br>点左上角切换模式。<br>每次靠近、合奏或整活都会抽到一个事件。连续重复会减少收益。单项达到 60 和 85 后增长放缓。最近三次行动集齐靠近点、合奏、整活，会获得三项轮换加成。道具和嘉宾可以接出特殊演出。</p><p>点状态条查看规律。离谱达到 100 后，点离谱条选「继续发疯」就能让观众一起飞。点搭档栏可以直接执行下一步。点小人听对白、查看行动，不花行动点。点三次素世试试。选定一项角色行动消耗一次。</p><p>《春日影》仅 MyGO!!!!! 与 CRYCHIC 可演，每局一次。两人在台下时，可以提前沟通留住她们。演奏不超过 20 时还有另一个分支。离场后，丰川祥子和若叶睦本局不再返回。</p><p><strong>演出声音</strong><br>各队歌单使用默认伴奏或本地音频，未内置原曲。《春日影》默认使用吉他提示音。可选本机音频的前 4.5 秒，文件只在浏览器内播放。</p><button class="line" data-choose="pick">选择本地音频</button><button class="line" data-choose="clear">恢复原创提示音</button><small id="clip"></small>',key=>{
   if(key==='pick')$('#music').click()
   else{audio.reset();localTitle='';$('#clip').textContent='当前使用原创提示音'}
 })
 $('#clip').textContent=localTitle||'当前使用原创提示音'
}
$('#music').onchange=async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return
 let label
 try{await audio.replace(f);localTitle=label=f.name}catch{label='读取失败，请换一个音频文件。'}
 if($('#clip'))$('#clip').textContent=label
 if(paused)audio.pause()
}
$('#reset').onclick=()=>{
 if(live)return
 if(!game.state.turn||ending){reset();return}
 show('重新排练','<p>本局进度会清空，收集到的票根会保留。</p><button class="primary" data-choose="yes">从第一天重开</button><button class="line" data-choose="no">继续本局</button>',k=>{close();if(k==='yes')reset()})
}
$('#mute').onclick=()=>{
 const off=audio.mute();tool($('#mute'),off?'silent':'sound',off?'开启声音':'静音')
}
$('#pause').onclick=()=>pause(!paused)
$('#continue').onclick=()=>pause(false)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(true)})
document.addEventListener('keydown',e=>{
 if(e.repeat||panel.open)return
 if(e.code==='Escape'&&speaking>=0){dismissMember();return}
 if(live){
   const lane=['KeyD','KeyF','KeyJ','KeyK'].indexOf(e.code)
   if(lane>=0){e.preventDefault();strike(lane)}
   if(e.code==='Space'){e.preventDefault();pause(!paused)}
   return
 }
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();pause(!paused)}
 if(!paused&&!busy&&!ending&&!game.tour?.run.pending&&/^[1-6]$/.test(e.key))document.querySelectorAll('#keys button')[+e.key-1]?.click()
})
wireTour()
reset()
