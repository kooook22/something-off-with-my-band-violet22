import {useState,useRef,useEffect} from 'react'
import Taro,{useReady,useDidHide,useDidShow} from '@tarojs/taro'
import {View,Text,Canvas,ScrollView} from '@tarojs/components'
import {CustomNavSpace} from '@/components/custom-nav-space'
import {createBand,concertTiming,skillText,stageSkills} from './rules'
import {mount,startTrack,stopTrack,pauseTrack,position,drawRail,hit} from './player'
import './index.css'

const options:string[][][]=[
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

const slots=['stage','rail']
const colors=['#ff94ba','#77e4ce','#ffda81']
const presets=[[0,1,2,3,4],[5,6,7,8,9],[0,1,2,5,6],[0,1,2,6,7],[3,4,5,7,8],[0,1,2,3,8],[0,2,3,4,5],[0,2,4,5,9]]
const load=(k:string,def:any)=>{try{return Taro.getStorageSync(k)||def}catch{return def}}
function save(k:string,v:any){try{Taro.setStorageSync(k,v)}catch{Taro.showToast({title:'本次记录仅在当页可用',icon:'none'})}}
const ticketNames=()=>{const g:any=createBand(Math.random,true);return [...g.endings.map(x=>x[0]),'同一首歌，同一排座位','技术性避免事故',...g.extras.map(x=>x.title)]}
function fresh(long=true):any{
 const g=createBand(Math.random,long)
 return {g,menu:'',long,team:g.band.team(),live:null,clock:0,when:0,album:load('tourV7',{}),offset:load('delayV7',0),note:long?'第 3、5、7 天登台。完成搭档心愿，收集印章解锁压轴曲。':'三天九次行动。自由组队，完成两组搭档后试试全员合演。',headline:'开演之前',names:ticketNames()}
}
export default function Index(){
 const [first]=useState(()=>fresh()),ref=useRef<any>(first)
 const [,change]=useState(0)
 const refresh=()=>change(n=>n+1)
 const ctrl=useRef<any>({ready:false,hidden:false,disposed:false,gen:0,frame:null,init:null}).current
 const m=ref.current,g=m.g,b=g.band,r=b.run,s=g.state,t=m.team,l=m.live
 const pending=r.pending&&!l
 function finish(x:any){
   x.end=x.g.results();x.when=x.clock;x.menu=''
   for(const item of x.end)if(!x.album[item.id])x.album[item.id]={...item,order:x.team.order}
   save('tourV7',x.album)
 }
 function settle(x:any,live:any){
   const record=x.g.tour.complete(live.song.id,live.chart.summary())
   stopTrack(live);x.live=null;x.event=null
   x.headline=record.title+'  '+ '★'.repeat(record.stars)+'☆'.repeat(3-record.stars)
   x.note='准确率 '+record.accuracy+'% · 最高连击 '+record.best+' · 助攻 '+record.assists
   if(x.g.state.turn===x.g.limit)finish(x)
   refresh()
 }
 function tick(){
   const x=ref.current,live=x.live,now=Date.now(),engine=ctrl.engine
   x.clock+=Math.min(120,now-(ctrl.last||now))/1000;ctrl.last=now
   if(live){
     if(live.paused&&live.pausePainted)return
     live.pausePainted=live.paused
     live.age=position(live)
     live.chart.update(live.age)
     const q=live.chart.summary()
     if(q.miss>live.miss){live.feedback=q.shield<live.shield?'保连击':'MISS';live.feedbackAt=live.age}
     live.miss=q.miss;live.shield=q.shield
     drawRail(engine.rail,live)
     if(Math.min(live.age,live.elapsed)>=live.chart.duration){settle(x,live);return}
   }
   if(live&&now-ctrl.draw<65)return
   ctrl.draw=now
   const age=x.clock-x.when,cur=x.replay||x.end?.[Math.floor(age/5)%x.end.length]
   const team=x.replay?x.g.band.team(x.replay.order):x.team
   const ev=cur||live?null:x.event,state=x.g.state
   const show={team,live,age:cur?age%5:age,ev,stats:cur?[34,78,10]:team.stats,focus:1,guest:cur?null:state.visitor,riot:state.riot&&!cur&&!live,left:cur?cur.id===6:state.left,cucumis:cur?.id===7,curtain:cur?{...cur,age:age%5}:null}
   ctrl.people=engine.stage.draw(x.clock,ev?.fx==='spring'&&age<4.5?x.when:Infinity,42,show)
 }
 function cancel(){
   ctrl.gen++
   if(ctrl.frame!=null)clearTimeout(ctrl.frame)
   if(ctrl.init!=null)clearTimeout(ctrl.init)
   ctrl.frame=ctrl.init=null
 }
 function run(){
   if(ctrl.hidden||ctrl.disposed||!ctrl.ready||ctrl.frame!=null||ctrl.init!=null)return
   const gen=++ctrl.gen
   const valid=()=>ctrl.gen===gen&&!ctrl.hidden&&!ctrl.disposed
   const loop=()=>{
     if(!valid())return
     ctrl.frame=null
     try{tick()}catch(err){console.error('舞台绘制失败',err);ctrl.failed=true;refresh();return}
     if(valid())ctrl.frame=setTimeout(loop,ref.current.live?16:43)
   }
   const init=(tries=0)=>{
     if(!valid())return
     ctrl.init=null
     const query=Taro.createSelectorQuery()
     slots.forEach(id=>query.select('#'+id).fields({node:true,size:true}))
     query.exec(parts=>{
       if(!valid())return
       try{
         const nodes=parts.map(p=>p?.node)
         if(nodes.length!==2||nodes.some(n=>!n))throw Error('画布尚未准备好')
         ctrl.engine=mount(nodes);ctrl.failed=false;refresh();loop()
       }catch(err){
         if(tries<7)ctrl.init=setTimeout(()=>init(tries+1),160)
         else{ctrl.failed=true;console.error('舞台初始化失败',err);refresh()}
       }
     })
   }
   ctrl.last=0
   if(ctrl.engine)loop();else init()
 }
 useReady(()=>{ctrl.ready=true;run()})
 useDidHide(()=>{if(ctrl.hidden)return;ctrl.hidden=true;cancel();const live=ref.current.live;if(live)pauseTrack(live,true);console.info('暂停舞台')})
 useDidShow(()=>{if(!ctrl.hidden)return;ctrl.hidden=false;refresh();run();console.info('恢复舞台')})
 useEffect(()=>{ctrl.disposed=false;return ()=>{ctrl.disposed=true;cancel();stopTrack(ref.current.live)}},[])
 function menu(name=''){m.menu=name;m.replay=null;if(name==='阵容')m.draft=[...r.lineup];refresh()}
 function reset(long:boolean){stopTrack(m.live);ref.current=fresh(long);refresh()}
 function act(k:string){
   if(l||m.end||!g.allowed(k))return
   const e=g.act(k)
   if(!e)return
   m.event=e;m.when=m.clock;m.team=b.team();m.headline=e.title;m.note=e.body
   if(s.early||s.turn===g.limit&&!r.pending)finish(m)
   menu()
 }
 function gig(id:number){
   if(m.live)return
   const chart=b.prepare(id,null)
   if(!chart)return
   const live=m.live={song:b.songs[id],chart,team:t,age:0,elapsed:0,waiting:true,paused:false,offset:m.offset/1000,flash:-3,feedbackAt:-2,flashes:[-3,-3,-3,-3],speed:[1.55,1.32,1.16][r.shows.length]+chart.skills.preview,goal:chart.goal-(t.mastered?10:0),miss:0,shield:chart.skills.shield}
   m.menu='';m.event=null
   startTrack(live,refresh);refresh()
 }
 function button(text:string,fn:()=>void,tone='',key=text){
   return <View key={key} className={'vbtn text-sm px-2 py-1 '+tone} onClick={fn}><Text>{text}</Text></View>
 }
 function action(k:string){
   if(!g.allowed(k))return null
   const i=g.keys.indexOf(k)
   const label=k==='feature'?g.feature().label:i>=0&&!t.order.includes(i)?'邀请'+g.names[i]:g.actions[k][0]
   return button((g.secretFor(k)?'提前谢幕 · ':'')+label,()=>act(k),g.secretFor(k)?'hot':'',k)
 }
 const names=(p:any)=>g.names[p.a]+' × '+g.names[p.b]
 const pair=b.current(),step=pair.steps[r.step],skills=stageSkills(t)
 const label=(k:string)=>g.keys.includes(k)?g.names[g.keys.indexOf(k)]:g.actions[k][0]
 const offset=(n:number)=>{m.offset=Math.max(-150,Math.min(300,m.offset+n));save('delayV7',m.offset);refresh()}
 function content(){
   switch(m.menu){
     case '乐手':return <><View className="vdesc p-2">{g.names[m.member]} · {skillText[m.member]}</View>{options[m.member].map(([k,n])=>g.allowed(k)?button((g.secretFor(k)?'提前谢幕 · ':'')+n,()=>act(k),'song gold'):null)}</>
     case '阵容':return <>
       <View className="vdesc p-2">从十人中选出五人 · {m.draft.length} / 5</View>
       <View className="vgrid my-2">{g.names.map((n,i)=>button(n,()=>{if(s.left&&[5,6].includes(i))return;m.draft=m.draft.includes(i)?m.draft.filter(j=>j!==i):m.draft.length<5?[...m.draft,i]:m.draft;refresh()},s.left&&[5,6].includes(i)?'off':m.draft.includes(i)?'gold':''))}</View>
       {m.draft.length===5&&button('确认阵容 · '+b.team(m.draft).title,()=>{if(b.select(m.draft)){m.team=b.team();m.event=null;m.headline=m.team.title;m.note=m.team.story;menu()}},'mint')}
       <View className="vdesc p-2">预设组合</View><View className="vgrid my-2">{presets.map(ids=>button(b.team(ids).title,()=>{if(!s.left||!ids.some(i=>i===5||i===6)){m.draft=ids.slice();refresh()}},s.left&&ids.some(i=>i===5||i===6)?'off':''))}</View></>
     case '搭档':return <><View className="vdesc p-2">每天可完成一组心愿。当前五人已完成 {t.bonds} 组，完成两组后可全员合演。</View>
       {r.step===0&&s.turn%3!==2?b.available().map(p=>button(names(p)+' · '+p.steps.map(label).join(' → '),()=>{if(b.request(p.id))menu()},pair.id===p.id?'gold':'')):<View>{r.step===2?'今日心愿已完成':'今日已锁定搭档'}</View>}</>
     case '道具与行动':return <View className="vgrid my-2">{['green','ice','stone','mask','phone','solo','talk','repair','riot',...g.keys].map(action)}</View>
     case '歌单':return <>
       <View className="vdesc p-2">{t.title} · {b.genres.map((n,i)=>n+b.count(i)).join(' ')} 音符到线时点对应轨道。菱形双押，空按扣分。状态、印章和准确率各一星。</View>
       {b.songs.map(song=>{
         const e=b.evaluate(song.id),c=concertTiming(Math.min(2,r.shows.length),song.id,t.title,t)
         const locked=song.color===3?'集齐三色':b.genres[song.color]+'印章'
         return button(song.title+' '+(e.used?'已演过':!e.open?locked:e.stars+'星起')+'\n'+c.style+' · '+c.notes.length+'键 · '+c.duration+'秒 · 目标'+(c.goal-(t.mastered?10:0))+'%\n'+song.rule+' · '+(song.color===3?'三色各 1':b.genres[song.color]+'章 ×'+(song.cost+1)),()=>{if(pending&&e.open&&!e.used)gig(song.id)},'song mb-2 '+(e.used||!e.open?'off':pending?'gold':''))
       })}</>
     case '技能':return <><View className="vdesc p-2">登台数值 {t.stats.join(' / ')} · 保连 {skills.shield} · 免空按 {skills.free} 重力、演奏、离谱到达 50 和 75 时，各增加一次保连、8ms 完美判定、一次空按保护。全员合演降低 10% 得星门槛。</View>
       {t.order.map(i=><View className="vlog" key={i}>{g.names[i]} {skillText[i]}</View>)}
       <View className="vdesc p-2">音画校准 · {m.offset}ms 听到时已过线就调高</View><View className="vgrid my-2">{button('− 10 ms',()=>offset(-10))}{button('+ 10 ms',()=>offset(10))}</View></>
     case '票根':return <><View className="vdesc p-2">点亮后可回放。原班五人完成全员合演并谢幕可得双票根。</View>{m.names.map((title,i)=>button((i+1)+' '+(m.album[i]?title+' ▶':g.extras[i-18]?.hint||'未解锁 · '+title),()=>{if(m.album[i]){m.replay=m.album[i];m.when=m.clock;m.menu='';refresh()}},m.album[i]?'mint':'off'))}</>
     case '回顾':return <>{r.shows.map(a=><View key={a.trackKey} className="vlog">{a.title} · {a.stars} 星 · {a.accuracy}% · 连击 {a.best} · 助攻 {a.assists}</View>)}{s.history.map(e=><View className="vlog" key={e.turn}>{e.turn} {e.title} · {e.body}</View>)}</>
     case '重开':return <><View className="vdesc p-2">重新开始会结束本局，已收集的票根保留。</View>{button('七日巡演',()=>reset(true),'gold')}{button('三日排练',()=>reset(false))}</>
   }
 }
 const ending=m.replay?[m.replay]:m.end
 return <View className="vroot text-sm"><CustomNavSpace/>
 <View className="vwrap">
 <View className="vhead py-2"><Text className="vlogo text-lg">★ 我的乐队不太对劲</Text>
 {l?button(l.paused?'继续':'暂停',()=>{pauseTrack(l,!l.paused);refresh()}):button(m.long?'七日巡演 ⇄':'三日排练 ⇄',()=>menu('重开'))}</View>
 <View className="vstatus px-3 py-2"><Text>{m.replay?b.team(m.replay.order).title:t.title}</Text><Text>第 {r.day} 天 · {l?'演出中':m.end?'谢幕':'行动 '+(r.pending?0:3-s.turn%3)} {m.long?'★ '+b.total()+'/9':''}</Text></View>
 <View className="vstage"><Canvas type="2d" id="stage" canvasId="stage" className="vscreen" onClick={()=>{if(!l&&!ending)menu('技能')}}/></View>

 {!!ctrl.failed&&button('舞台加载失败 · 点此重试',()=>{cancel();ctrl.engine=null;run()},'hot')}
 <View className={l?'vrhythm':'vbuffer'}><Canvas id="rail" type="2d" canvasId="rail" className="vscreen"/>
 {!!l&&<View className="vtaps">{[0,1,2,3].map(i=><View className="vtap" key={i} onTouchStart={()=>hit(l,i)}/>)}</View>}</View>
 {l?<View className="vfoot">{l.song.title} · {l.silent?'静音演出':l.chart.style}{!!l.waiting&&button('跳过等待，静音演出',()=>{l.audio?.stop();l.silent=true;l.waiting=false;l.base=Date.now()-l.elapsed*1000;refresh()})}</View>:
 <ScrollView scrollY className="vscroll" key={m.menu||'main'}>
 {m.menu?<><View className="vhead py-2"><Text>{m.menu}</Text>{button('返回舞台',()=>menu())}</View>{content()}</>:ending?<>{ending.map(e=><View className="vcard px-3 py-2 my-2" key={e.id}><View className="vtitle text-base">№ {e.id+1} · {e.title}</View>{e.body}</View>)}
 {m.replay?button('返回票根册',()=>menu('票根')):<View className="vgrid my-2">{button('演出回顾',()=>menu('回顾'))}{button('再来一次',()=>reset(m.long),'gold')}{button('票根',()=>menu('票根'))}</View>}</>:<>
 <View className="vmeters p-2">{g.labels.map((name,i)=><View key={i} className="vmeter" style={{color:colors[i]}}>{name} {s.stats[i]}<View className="vbar mt-1"><View style={{backgroundColor:colors[i],width:s.stats[i]+'%',height:'100%'}}/></View></View>)}</View>
 {!pending?<View className="vgrid my-2">{[4,0,2,1,3].map(j=>{const i=t.order[j];return <View key={i} className="vperson text-xs py-1" onClick={()=>{m.member=i;menu('乐手')}}>{['素世','立希','灯','乐奈','爱音','睦','祥子','初华','海铃','若麦'][i]}</View>})}</View>:null}
 <View className="vcard px-3 py-2 my-2"><View className="vtitle text-base">{m.headline}</View>{m.note}</View>
 {pending?button('选曲登台 · '+b.venues[r.shows.length],()=>menu('歌单'),'gold'):<>
 <View className="vpair py-2 px-2 my-2"><View onClick={()=>menu('搭档')}>{names(pair)} ›<View className="vsmall text-xs">{pair.steps.map(label).join(' → ')}</View></View>
 {step&&g.allowed(step)&&s.turn%3+2-r.step<=3?button(g.secretFor(step)?'提前谢幕':'下一步',()=>act(step),'mint'):button(r.step===2?'已完成':'换搭档',()=>menu('搭档'))}</View>
 {g.allowed('coda')&&button('全员合演 · '+t.finale,()=>act('coda'),'gold')}
 <View className="vgrid my-2">{['close','play','wild'].map(k=>button(g.actions[k][0],()=>act(k),'gold'))}
 {button('道具 / 嘉宾',()=>menu('道具与行动'))}{button('阵容',()=>menu('阵容'))}{g.allowed(g.feature().key)?button(g.feature().label,()=>act(g.feature().key),'hot'):button('回顾',()=>menu('回顾'))}</View></>}
 <View className="vgrid my-2">{!!pending&&button('阵容',()=>menu('阵容'))}{button('技能',()=>menu('技能'))}{!!m.long&&!pending&&button('歌单',()=>menu('歌单'))}{button('票根 '+Object.keys(m.album).length,()=>menu('票根'))}</View>
 </>}
 <View className="vspace"/>
 </ScrollView>}
 </View></View>
}

