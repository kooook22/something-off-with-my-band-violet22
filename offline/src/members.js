const presets=[
 [4,0,2,1,3],[5,8,7,9,6],[2,1,0,5,6],[0,1,2,6,7],[3,4,5,7,8],[0,1,2,3,8],[0,2,3,4,5],[0,2,4,5,9]
]
const instruments=['贝斯','鼓手','主唱','吉他','吉他','吉他','键盘','主唱','贝斯','鼓手']
function lineupMenu(back=false){
 const t=game.band
 if(!t||busy||live||ending)return
 let picks=t.run.lineup.slice()
 const gone=i=>game.state.left&&(i===5||i===6)
 const grid=game.names.map((name,i)=>'<button data-choose="'+i+'" class="candidate" '+(gone(i)?'disabled':'')+'><div class="cand-av"><canvas width="48" height="48"></canvas><span class="cand-check">✓</span></div><span>'+nick[i]+'</span><small>'+(gone(i)?'已离场':instruments[i])+'</small></button>').join('')
 const bar=presets.map((preset,n)=>'<button data-choose="set'+n+'" '+(preset.some(gone)?'disabled':'')+'>'+t.team(preset).title+'</button>').join('')
 function paint(){
   const pickKey=picks.slice().sort((a,b)=>a-b).join(',')
   for(const [i,b] of [...panelBody.querySelectorAll('.candidate')].entries()){
     portrait(game.keys[i]+(i>4?'Live':''),false,b.querySelector('canvas'))
     b.classList.toggle('picked',picks.includes(i))
     b.setAttribute('aria-pressed',String(picks.includes(i)))
     b.title=game.names[i]
   }
   for(const [n,btn] of [...panelBody.querySelectorAll('#presets button')].entries()){
     const k=presets[n].slice().sort((a,b)=>a-b).join(',')
     btn.classList.toggle('is-active',k===pickKey)
   }
   const full=picks.length===5
   $('#applyTeam').disabled=!full
   const band=full?t.team(picks):null
   $('#teamTitle').textContent=full?band.title+'　·　'+band.venue:'已选 '+picks.length+' / 5　'+(picks.length<5?'再选 '+(5-picks.length)+' 人':'')
   const breaking=t.run.step===1&&!t.run.pending&&![t.current().a,t.current().b].every(id=>picks.includes(id))
   $('#teamNote').innerHTML=!full?'选满五人后查看舞台与合演':(
     '舞台从左至右　'+[4,0,2,1,3].map(i=>nick[band.order[i]]).join(' · ')+'<br>♡ '+band.bonds+'/10　'+band.finale+' · '+(band.mastered?'已完成':band.bonds>=2?'已解锁':'需 2 组搭档')+
     (game.tour?'<br>登台加成　'+changes(band.delta):'')+(breaking?'<br><strong>换走了当前搭档，本组第一步会重置。</strong>':''))
 }
 show('排练与演出阵容','<p>先点已选成员腾出位置，再选新成员。确认后立即换人、换舞台，不消耗行动。</p><div id="presets">'+bar+'</div><div id="members">'+grid+'</div><strong id="teamTitle"></strong><div id="teamNote"></div><button class="primary" data-choose="save" id="applyTeam">确定阵容</button>',k=>{
   if(k==='save'){
     const changed=picks.some(i=>!t.run.lineup.includes(i))
     if(!t.select(picks))return
     if(changed){
       ev=tap=guest=null;stage.clearJumps();dismissMember()
       const team=t.team(),p=t.current()
       say(team.order[2],team.title+' · '+team.venue,t.run.pending?'五人已就位，点选曲键开演。':t.run.step===2?'今天已完成一组搭档。明天会按新阵容安排搭档。':duoName(p)+' · '+p.title+'。点上方头像可以看搭档组合。')
     }
     close();refresh()
     if(back)songMenu()
     else if(changed)banner(t.team().venue+' · '+t.team().title)
     return
   }
   if(k.startsWith('set'))picks=presets[+k.slice(3)].slice()
   else if(picks.includes(+k))picks=picks.filter(id=>id!==+k)
   else if(picks.length<5)picks.push(+k)
   else{$('#teamNote').textContent='阵容已满，先点一位已选成员腾出位置。';return}
   paint()
 })
 paint()
}
const options=[
 [['talk','提前告诉祥子'],['close','聊一辈子'],['play','练贝斯']],
 [['play','敲四拍'],['close','去看灯'],['repair','修复舞台']],
 [['stone','送石头'],['close','一起写词'],['play','唱一段']],
 [['ice','投喂芭菲'],['solo','收走吉他'],['spring','弹春日影']],
 [['wild','按效果器'],['close','拉近合照'],['nyamu','请若麦开播']],
 [['green','送黄瓜'],['close','坐近一点'],['talk','帮忙传话']],
 [['phone','打客服电话'],['talk','聊春日影'],['uika','请初华来']],
 [['uika','星光和声'],['close','靠近一点'],['play','一起合奏']],
 [['play','一起合奏'],['umiri','低音校时'],['wild','临时加速']],
 [['mask','传递面具'],['wild','直播整活'],['nyamu','现场开播']]
]
let speaking=-1
function dismissMember(){
 if(speaking<0)return
 speaking=-1
 $('#keys').className=''
 $('#keys').innerHTML=actions;drawIcons();refresh()
}
function memberMenu(i){
 speaking=i
 $('#coda').hidden=true
 const on=activeTeam.order.includes(i)
 const choices=on?options[i].filter(([k])=>game.allowed(k)).map(([k,label])=>{
   if(k==='close'&&i===1&&!activeTeam.order.includes(2))label='集合队友'
   if(k==='uika'||k==='nyamu')label=activeTeam.order.includes(game.keys.indexOf(k))?game.actions[k][0]:'请'+nick[game.keys.indexOf(k)]
   return [k,label]
 }):[[game.keys[i],'邀请助阵'],...[5,6].includes(i)?options[i].filter(([k])=>['green','talk','phone'].includes(k)):[]].filter(([k])=>game.allowed(k))
 $('#keys').className='memberKeys'
 $('#keys').innerHTML=choices.map(([k,label])=>'<button data-member="'+k+'" title="'+changes(game.preview(k))+'">'+(game.secretFor(k)?'立即谢幕':label)+'</button>').join('')+'<button data-member="back">返回</button>'
 $('#footnote').textContent='选一项用 1 次行动 · 返回免费'
}
function overload(){
 const full=game.state.stats[2]===100
 show('离谱 · '+game.state.stats[2]+' / 100','<p>'+game.hint[2]+'</p>'+(full?'<strong>乐队管理器.exe 遇到了问题</strong><p>除'+game.names[activeTeam.order[2]]+'外的成员申请放弃重力。继续发疯会让所有在场观众和嘉宾起飞，离谱低于 100 恢复。</p>':'')+'<button class="line" data-choose="repair">修复舞台 <b>重力 -30　离谱 -44</b></button>'+(full&&game.allowed('riot')?'<button class="line" data-choose="riot">继续发疯 <b>全场起飞</b></button>':'')+'<p class="tip">各消耗一次行动，直接关闭可以保留当前状态。</p>',key=>{close();act(key)})
}
