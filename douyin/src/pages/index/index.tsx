import {useState,useRef,useEffect} from 'react'
import Taro,{useReady,useDidHide,useDidShow,useRouter} from '@tarojs/taro'
import {View,Text,Canvas,Image,ScrollView} from '@tarojs/components'
import {Heart,Music,Zap,Briefcase,Phone,Sparkles,Ticket,RotateCcw,Sliders,Pause,Play,X,Users} from '@open-dy/lucide-taro'
import {CustomNavSpace} from '@/components/custom-nav-space'
import {getPointerPoint} from '@/lib/pointer'
import {createBand,concertTiming,skillText,stageSkills} from './rules'
import {mount,startTrack,stopTrack,pauseTrack,position,drawRail,hit} from './player'
import {CITY_NIGHT_BG,AVATARS} from './avatars'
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
const shortNames=['素世','立希','灯','乐奈','爱音','睦','祥子','初华','海铃','若麦']
const roleTags=['Ba','Dr','Vo','Gt','Gt','Gt','Key','Vo','Ba','Dr']
const lines=['“我没事。”','“灯，下一拍看我这里。”','“我们能组一辈子乐队吗？”','“有趣的女人。”','“等一下，这张我还没摆好！”','“黄瓜，要吗？”','“我就站在出口边上。”','“这里也能看见星星。”','“我还有两分钟。”','“这个角度拍得下全场！”']
const slots=['stage','rail']
const meterColors=['#ff9bbd','#89ebd7','#ffda83']
const deltaColors=['#b53661','#14726d','#935319']
const presets=[[0,1,2,3,4],[5,6,7,8,9],[0,1,2,5,6],[0,1,2,6,7],[3,4,5,7,8],[0,1,2,3,8],[0,2,3,4,5],[0,2,4,5,9]]
const PROP_ITEMS:[string,string,string][]=[
 ['ice','抹茶芭菲','乐奈的最爱；在队时连用三次触发隐藏结局，否则大幅降离谱。'],
 ['stone','小石头','灯的宝物；在队时连用三次触发隐藏结局，否则反射灯光。'],
 ['green','黄瓜','交给若叶睦。连续送两次将直接触发蔬菜乐队出道！'],
 ['mask','舞台面具','下一步请若麦开播有奇效；若麦在队连用三次有隐藏结局。'],
 ['phone','客服电话','打给台下的祥子；祥子在队连打两次触发隐藏结局。'],
 ['solo','收走吉他','仅要乐奈在队时可用，试试她藏了多少把备用吉他。'],
 ['talk','提前沟通','MyGO!!!!! 专属，提前告诉祥子《春日影》的安排。'],
 ['repair','修复舞台','离谱 ≥ 75 时可用，立刻让舞台着陆。'],
 ['riot','继续发疯','离谱达到 100 时可用，全员彻底失重！']
]

const load=(k:string,def:any)=>{try{return Taro.getStorageSync(k)||def}catch{return def}}
function save(k:string,v:any){try{Taro.setStorageSync(k,v)}catch{Taro.showToast({title:'本次记录仅在当页可用',icon:'none'})}}
const fmt=(n:number)=>n>0?'+'+n:String(n)
function buildTicketNames(g:any){
 return [...g.endings.map((x:any)=>x[0]),'同一首歌，同一排座位','技术性避免事故',...g.extras.map((x:any)=>x.title)]
}

function fresh(long=true,room=0):any{
 const g=createBand(Math.random,long)
 if(room===1)g.band.select([5,6,7,8,9])
 const team=g.band.team()
 return {
   g,menu:'',tab:0,page:0,long,team,live:null,clock:0,when:0,endIdx:0,
   album:load('tourV7',{}),offset:load('delayV7',0),
   actor:room===1?7:4,delta:[0,0,0],member:-1,tap:null,banner:'',bannerAt:-5,
   headline:long?'七天，三场演出':'开演前 · 三天九次行动',
   note:long?'点舞台成员互动，按搭档提示攒印章，点阵容可换人换舞台。':'三天九次行动。自由组队，完成两组搭档心愿就能全员合演。',
   names:buildTicketNames(g)
 }
}

export default function Index(){
 const router=useRouter()
 const initialRoom=router?.params?.room==='1'?1:0
 const [first]=useState(()=>fresh(true,initialRoom)),ref=useRef<any>(first)
 const [,change]=useState(0)
 const refresh=()=>change(n=>n+1)
 const ctrl=useRef<any>({
   ready:false,hidden:false,disposed:false,gen:0,frame:null,init:null,
   rect:null,people:[],last:0,draw:0,actLock:0,hasTouch:false,stageTouchAt:0
 }).current
 const m=ref.current,g=m.g,b=g.band,r=b.run,s=g.state,t=m.team,l=m.live
 const pending=r.pending&&!l

 function finish(x:any){
   x.end=x.g.results();x.when=x.clock;x.endIdx=0;x.menu='';x.member=-1
   const top=x.end[0]
   x.actor=top.actor??(top.id===7?5:x.team.order[2])
   x.headline=top.title;x.note=top.body;x.delta=[0,0,0]
   for(const item of x.end)if(!x.album[item.id])x.album[item.id]={...item,order:x.team.order}
   save('tourV7',x.album)
 }

 function settle(x:any,live:any){
   stopTrack(live)
   const record=x.g.tour.complete(live.song.id,live.chart.summary())
   x.live=null;x.event=null;x.member=-1
   x.actor=x.team.order[2];x.delta=[0,0,0]
   x.headline=record.title+'  '+'★'.repeat(record.stars)+'☆'.repeat(3-record.stars)
   x.note='准确率 '+record.accuracy+'% · 最高连击 '+record.best+' · 助攻 '+record.assists
   x.banner=record.title+' · '+record.stars+' 星达成';x.bannerAt=x.clock
   if(x.g.state.turn===x.g.limit)finish(x)
   refresh()
 }

 function abortGig(retry:boolean){
   const x=ref.current,live=x.live
   if(!live)return
   const songId=live.song.id
   stopTrack(live)
   x.live=null
   if(retry){
     gig(songId)
   }else{
     x.headline=x.g.band.venues[x.g.band.run.shows.length]+' · 选曲时间'
     x.note='已退出演奏，可重新选曲登台。'
     refresh()
   }
 }

 function tick(){
   const x=ref.current,live=x.live,now=Date.now(),engine=ctrl.engine
   if(!engine)return
   x.clock+=Math.min(120,now-(ctrl.last||now))/1000;ctrl.last=now
   if(x.banner&&x.clock-x.bannerAt>=2.2){
     x.banner=''
     refresh()
   }
   if(x.end&&x.end.length>1&&!x.replay){
     const nextIdx=Math.floor((x.clock-x.when)/5)%x.end.length
     if(nextIdx!==x.endIdx){x.endIdx=nextIdx;refresh()}
   }
   if(live){
     if(live.paused&&live.pausePainted)return
     live.pausePainted=live.paused
     live.age=position(live)
     live.chart.update(live.age)
     const q=live.chart.summary()
     if(q.miss>live.miss){
       if(live.age-live.feedbackAt>0.14||live.feedback==='MISS'){
         live.feedback=q.shield<live.shield?'保连击':'MISS'
         live.feedbackAt=live.age
       }
     }
     live.miss=q.miss;live.shield=q.shield
     drawRail(engine.rail,live)
     if(Math.min(live.age,live.elapsed)>=live.chart.duration){settle(x,live);return}
   }
   if(x.menu&&!live)return
   if(live&&now-ctrl.draw<75)return
   ctrl.draw=now
   const age=x.clock-x.when,cur=x.replay||x.end?.[Math.floor(age/5)%x.end.length]
   const team=x.replay?x.g.band.team(x.replay.order):x.team
   const ev=cur||live?null:x.event,state=x.g.state
   const show={
     team,live,age:cur?age%5:age,ev,stats:cur?[34,78,10]:live?live.team.stats:team.stats,
     focus:1,guest:cur?null:state.visitor,riot:state.riot&&!cur&&!live,
     left:cur?cur.id===6:state.left,cucumis:cur?.id===7||!!ev?.cucumis,
     curtain:cur?{...cur,age:age%5}:null,tap:x.tap&&x.clock-x.tap.time<0.6?x.tap:null
   }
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
     if(valid())ctrl.frame=setTimeout(loop,ref.current.live?16:40)
   }
   const init=(tries=0)=>{
     if(!valid())return
     ctrl.init=null
     const query=Taro.createSelectorQuery()
     slots.forEach(id=>query.select('#'+id).fields({node:true,size:true,rect:true}))
     query.exec(parts=>{
       if(!valid())return
       try{
         const nodes=(parts||[]).map((p:any)=>p?.node)
         if(nodes.length!==2||nodes.some((n:any)=>!n))throw Error('画布尚未准备好')
         if(parts[0]?.width>0&&parts[0]?.height>0){
           ctrl.rect={left:parts[0].left,top:parts[0].top,width:parts[0].width,height:parts[0].height}
         }
         ctrl.engine=mount(nodes);ctrl.failed=false;refresh();loop()
       }catch(err){
         if(tries<10)ctrl.init=setTimeout(()=>init(tries+1),160)
         else{ctrl.failed=true;console.error('舞台初始化失败',err);refresh()}
       }
     })
   }
   ctrl.last=0
   if(ctrl.engine)loop();else init()
 }

 useReady(()=>{ctrl.ready=true;run()})
 useDidHide(()=>{
   if(ctrl.hidden)return
   ctrl.hidden=true
   cancel()
   ctrl.engine=null
   ctrl.rect=null
   const live=ref.current.live
   if(live){pauseTrack(live,true);live.pausePainted=false}
   console.info('暂停舞台')
 })
 useDidShow(()=>{
   if(!ctrl.hidden)return
   ctrl.hidden=false
   const live=ref.current.live
   if(live)live.pausePainted=false
   refresh()
   run()
   console.info('恢复舞台')
 })
 useEffect(()=>{
   ctrl.disposed=false
   if(ctrl.ready&&!ctrl.hidden&&!ctrl.engine&&ctrl.init==null)run()
   return ()=>{
     ctrl.disposed=true
     ctrl.gen++
     if(ctrl.frame!=null)clearTimeout(ctrl.frame)
     if(ctrl.init!=null)clearTimeout(ctrl.init)
     ctrl.frame=ctrl.init=null
     stopTrack(ref.current.live)
   }
 },[ctrl])

 function openMenu(name=''){
   if(ref.current.live&&name)return
   m.menu=name;m.tab=0;m.page=0;m.replay=null
   if(name==='阵容')m.draft=[...r.lineup]
   refresh()
 }
 function reset(long:boolean){stopTrack(m.live);ref.current=fresh(long,0);refresh()}

 function act(k:string){
   const now=Date.now()
   if(now-ctrl.actLock<260)return
   if(l||m.end||!g.allowed(k))return
   ctrl.actLock=now
   const preferred=m.member>=0?m.member:-1
   const e=g.act(k,preferred)
   if(!e)return
   m.event=e;m.when=m.clock;m.team=b.team();m.member=-1
   m.actor=e.duo?e.duo.a:e.actor
   m.headline=e.duo?e.duo.title:e.title
   m.note=e.duo?e.duo.body:e.body
   m.delta=e.delta||[0,0,0]
   if(e.duo){m.banner=shortNames[e.duo.a]+' × '+shortNames[e.duo.b]+' · '+g.labels[e.duo.color]+(m.long?'印章 +1':'提升');m.bannerAt=m.clock}
   else if(e.fx==='coda'){m.banner=m.team.title+' · 全员合演';m.bannerAt=m.clock}
   else if(e.rotation){m.banner='三项轮换 · 全队加成';m.bannerAt=m.clock}
   if(s.early||s.turn===g.limit&&!r.pending)finish(m)
   else if(r.pending){m.headline=b.venues[r.shows.length]+' · 选曲时间';m.note='选一首歌登台。状态、印章与现场准确率各可拿一星。'}
   openMenu()
 }

 function gig(id:number){
   if(m.live)return
   const chart=b.prepare(id,null)
   if(!chart)return
   const live=m.live={
     song:b.songs[id],chart,team:t,age:0,elapsed:0,waiting:true,buffering:false,paused:false,pausePainted:false,
     offset:m.offset/1000,flash:-3,feedbackAt:-2,flashes:[-3,-3,-3,-3],
     speed:[1.55,1.32,1.16][r.shows.length]+chart.skills.preview,
     goal:chart.goal-(t.mastered?10:0),miss:0,shield:chart.skills.shield
   }
   m.menu='';m.event=null;m.member=-1
   startTrack(live,refresh);refresh()
 }

 function triggerLane(i:number,fromTouch:boolean){
   const live=ref.current.live
   if(!live)return
   if(fromTouch){
     ctrl.hasTouch=true
   }else if(ctrl.hasTouch){
     return
   }
   hit(live,i)
 }

 function selectMember(id:number){
   if(l||m.end||m.replay||pending)return
   m.tap={i:id,time:m.clock}
   m.member=id;m.actor=id;m.delta=[0,0,0]
   if(id===0)g.state.taps++
   m.headline=g.names[id]
   m.note=id===0&&g.state.taps%3===0?'“我说了三次没事。你要不要先检查一下乐队？”':
     g.state.visitor===id?'“这一拍，交给我吧。”':
     !t.order.includes(id)?'“要我给你们助阵吗？”':lines[id]
   refresh()
 }

 function pickAt(clientX:number,clientY:number,rect:{left:number;top:number;width:number;height:number}){
   if(!rect||rect.width<=0||rect.height<=0)return
   const lx=384*(clientX-rect.left)/rect.width
   const ly=216*(clientY-rect.top)/rect.height
   let best=54,hitId=-1
   const people=ctrl.people||[]
   for(let id=0;id<people.length;id++){
     const p=people[id]
     if(!p||p.gone)continue
     const dBody=Math.hypot(lx-p.x,ly-(p.y-Math.max(0,p.jump)-16))
     const dTag=Math.hypot(lx-p.x,ly-(p.y+8))
     const d=Math.min(dBody,dTag)
     if(d<best){best=d;hitId=id}
   }
   if(hitId>=0)selectMember(hitId)
 }

 function extractViewportPoint(ev:any):{x:number;y:number}|null{
   const touch=ev?.changedTouches?.[0]||ev?.touches?.[0]
   if(typeof touch?.clientX==='number'&&typeof touch?.clientY==='number'){
     return {x:touch.clientX,y:touch.clientY}
   }
   if(typeof touch?.pageX==='number'&&typeof touch?.pageY==='number'){
     return {x:touch.pageX,y:touch.pageY}
   }
   if(typeof ev?.detail?.x==='number'&&typeof ev?.detail?.y==='number'){
     return {x:ev.detail.x,y:ev.detail.y}
   }
   const pt=getPointerPoint(ev)
   if(pt)return {x:pt.clientX,y:pt.clientY}
   return null
 }

 function handleStageInteract(ev:any,fromTouch:boolean){
   if(l||m.end||m.replay||pending)return
   const now=Date.now()
   if(fromTouch){
     ctrl.stageTouchAt=now
   }else if(now-ctrl.stageTouchAt<350){
     return
   }
   const pt=extractViewportPoint(ev)
   if(!pt)return
   const query=Taro.createSelectorQuery()
   query.select('#stage-box').boundingClientRect()
   query.exec((res:any)=>{
     const box=res?.[0]
     if(box&&box.width>0&&box.height>0){
       ctrl.rect={left:box.left,top:box.top,width:box.width,height:box.height}
       pickAt(pt.x,pt.y,ctrl.rect)
     }else if(ctrl.rect){
       pickAt(pt.x,pt.y,ctrl.rect)
     }
   })
 }

 const pair=b.current(),step=pair.steps[r.step],skills=stageSkills(t)
 const label=(k:string)=>g.keys.includes(k)?g.names[g.keys.indexOf(k)]:g.actions[k][0]
 const previewText=(k:string)=>g.preview(k).map((n:number,i:number)=>n?g.labels[i]+fmt(n):'').filter(Boolean).join(' ')
 const offset=(n:number)=>{m.offset=Math.max(-150,Math.min(300,m.offset+n));save('delayV7',m.offset);refresh()}
 const noTurns=s.early||s.turn>=g.limit||pending
 const leftSteps=noTurns?0:3-s.turn%3
 const displayStats=l?l.team.stats:t.stats
 const ending=m.replay?[m.replay]:m.end
 const activeEnding=ending?(ending[m.endIdx%ending.length]||ending[0]):null
 const theme=t.theme||'house'
 const feat=g.feature()
 const featDone=!g.allowed(feat.key)&&!noTurns
 const showBanner=Boolean(m.banner&&m.clock-m.bannerAt<2.2)

 function meterIcon(i:number){
   if(i===0)return <Heart size={13} color={meterColors[0]}/>
   if(i===1)return <Music size={13} color={meterColors[1]}/>
   return <Zap size={13} color={meterColors[2]}/>
 }

 function renderPager(page:number,totalPages:number){
   if(totalPages<=1)return null
   return <View className="pager-bar flex items-center justify-between gap-2 mt-3 pt-2 border-t border-dashed border-[#c5a694]">
     <View className={'pager-btn px-3 py-1.5 rounded border-2 border-solid border-[#19132f] text-xs'+(page<=0?' is-off':'')} onClick={()=>{if(page>0){m.page=page-1;refresh()}}}><Text>‹ 上一页</Text></View>
     <Text className="pager-info text-xs">第 {page+1} / {totalPages} 页</Text>
     <View className={'pager-btn px-3 py-1.5 rounded border-2 border-solid border-[#19132f] text-xs'+(page>=totalPages-1?' is-off':'')} onClick={()=>{if(page<totalPages-1){m.page=page+1;refresh()}}}><Text>下一页 ›</Text></View>
   </View>
 }

 function renderTabs(labels:string[]){
   return <View className="mtab-row flex gap-2 mb-3">
     {labels.map((txt,idx)=>(
       <View key={txt} className={'mtab flex-1 py-1.5 px-2 rounded-md border-2 border-solid border-[#19132f] text-xs'+(m.tab===idx?' is-on':'')} onClick={()=>{m.tab=idx;m.page=0;refresh()}}>
         <Text>{txt}</Text>
       </View>
     ))}
   </View>
 }

 function renderModalBody(){
   switch(m.menu){
     case '阵容':{
       const readyCount=m.draft.length
       const draftKey=m.draft.slice().sort((a:number,b:number)=>a-b).join(',')
       return <>
         {renderTabs(['成员自选 ('+readyCount+'/5)','快捷预设 (8)'])}
         {m.tab===0?(
           <>
             <View className="pnote text-xs mb-2.5">选出 5 人组队，不同阵容将解锁专属场馆与曲单。</View>
             <View className="cast-grid">
               {g.names.map((_:string,i:number)=>{
                 const locked=s.left&&(i===5||i===6)
                 const picked=m.draft.includes(i)
                 return <View key={i} className={'cast-card px-0.5 py-1.5 rounded-md border-2 border-solid'+(picked?' picked border-[#2b1d45]':' border-[#cbb7ad]')+(locked?' locked':'')} onClick={()=>{
                   if(locked)return
                   m.draft=picked?m.draft.filter((j:number)=>j!==i):m.draft.length<5?[...m.draft,i]:m.draft
                   refresh()
                 }}>
                   <View className="cast-av-box border border-solid border-[#19132f]">
                     <Image className="cast-img" src={AVATARS[i]} mode="aspectFit"/>
                     {!!picked&&<View className="cast-check"><Text className="cast-check-txt text-xs">✓</Text></View>}
                   </View>
                   <Text className="cast-name text-xs">{shortNames[i]}</Text>
                   <Text className="cast-role text-xs">{roleTags[i]}</Text>
                 </View>
               })}
             </View>
             <View className={'pbtn text-sm mt-2 px-3 border-2 border-solid border-[#19132f]'+(readyCount===5?' gold':' is-off')} onClick={()=>{
               if(readyCount===5&&b.select(m.draft)){
                 m.team=b.team();m.event=null;m.member=-1;m.actor=m.team.order[2];m.delta=[0,0,0]
                 m.headline=m.team.title+' · '+m.team.venue;m.note=m.team.story;openMenu()
               }
             }}><Text>{readyCount===5?'确认阵容 · '+b.team(m.draft).title:'还需再选 '+(5-readyCount)+' 位成员'}</Text></View>
           </>
         ):(
           <>
             <View className="pnote text-xs mb-2.5">点选预设一键切换五人编成，再点底部按钮立即生效。</View>
             <View className="preset-list">
               {presets.map(ids=>{
                 const locked=s.left&&ids.some(i=>i===5||i===6)
                 const info=b.team(ids)
                 const same=ids.slice().sort((a,b)=>a-b).join(',')===draftKey
                 return <View key={info.title} className={'pline px-3 py-2 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]'+(same?' active border-[#2b1d45]':'')+(locked?' locked':'')} onClick={()=>{if(!locked){m.draft=ids.slice();refresh()}}}>
                   <View className="pline-main">
                     <Text className="pline-title text-sm">{info.title} · {info.venue}</Text>
                     <Text className="pline-sub text-xs">{ids.map(i=>shortNames[i]).join(' / ')}</Text>
                   </View>
                   <Text className="pline-tag px-2 py-0.5 text-xs">{same?'已选':'选择'}</Text>
                 </View>
               })}
             </View>
             <View className={'pbtn text-sm mt-2 px-3 border-2 border-solid border-[#19132f]'+(readyCount===5?' gold':' is-off')} onClick={()=>{
               if(readyCount===5&&b.select(m.draft)){
                 m.team=b.team();m.event=null;m.member=-1;m.actor=m.team.order[2];m.delta=[0,0,0]
                 m.headline=m.team.title+' · '+m.team.venue;m.note=m.team.story;openMenu()
               }
             }}><Text>确认阵容 · {readyCount===5?b.team(m.draft).title:'请选择 5 人'}</Text></View>
           </>
         )}
       </>
     }
     case '搭档':return <>
       <View className="pnote text-xs mb-2.5">每天可完成一组搭档心愿，获对应属性印章。当前已完成 {t.bonds} 组，满 2 组解锁全员合演。</View>
       {pending?(
         <View className="pnote text-xs p-3 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">本场演出已准备就绪，先点击「选曲登台」完成演出后再切换下一天搭档。</View>
       ):r.step===0&&s.turn%3!==2?b.available().map((p:any)=>(
         <View key={p.id} className={'pline px-3 py-2.5 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]'+(pair.id===p.id?' active border-[#2b1d45]':'')} onClick={()=>{if(b.request(p.id))openMenu()}}>
           <View className="pline-avatars">
             <Image className="mini-av" src={AVATARS[p.a]} mode="aspectFit"/>
             <Image className="mini-av" src={AVATARS[p.b]} mode="aspectFit"/>
           </View>
           <View className="pline-main">
             <Text className="pline-title text-sm">{shortNames[p.a]} × {shortNames[p.b]} · {p.title}</Text>
             <Text className="pline-sub text-xs">{p.steps.map(label).join(' → ')}</Text>
           </View>
           <Text className="pline-tag px-2 py-0.5 text-xs">{g.labels[p.color]}章</Text>
         </View>
       )):<View className="pnote text-xs p-3 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">{r.step===2?'今日搭档心愿已完成，明天将刷新新的搭档。':r.step===1?'今日搭档已开始执行，完成后即可获得印章。':'今日仅剩最后 1 次行动，无法开启新的两步搭档心愿，明天将刷新。'}</View>}
     </>
     case '道具':{
       const perPage=5
       const totalPages=Math.ceil(PROP_ITEMS.length/perPage)
       const slice=PROP_ITEMS.slice(m.page*perPage,(m.page+1)*perPage)
       return <>
         <View className="pnote text-xs mb-2.5">消耗 1 次行动使用舞台道具，部分连击组合可触发隐藏结局。</View>
         {slice.map(([k,title,desc])=>{
           const ok=g.allowed(k),egg=g.secretFor(k)
           return <View key={k} className={'pline px-3 py-2.5 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]'+(!ok?' locked':'')+(egg?' egg border-[#b53661]':'')} onClick={()=>ok&&act(k)}>
             <View className="pline-main">
               <Text className="pline-title text-sm">{egg?'★ 提前谢幕 · ':''}{title}</Text>
               <Text className="pline-sub text-xs">{desc}</Text>
             </View>
             <Text className="pline-val text-xs">{ok?previewText(k):'暂不可用'}</Text>
           </View>
         })}
         {renderPager(m.page,totalPages)}
       </>
     }
     case '请嘉宾':return <>
       <View className="pnote text-xs mb-2.5">邀请队外成员前来助阵，或直接点击舞台上的成员触发专属互动。</View>
       {g.guests().map(([k,name,desc]:string[])=>{
         const idx=g.keys.indexOf(k),ok=g.allowed(k),egg=g.secretFor(k)
         return <View key={k} className={'pline px-3 py-2.5 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]'+(!ok?' locked':'')+(egg?' egg border-[#b53661]':'')} onClick={()=>ok&&act(k)}>
           <Image className="mini-av" src={AVATARS[idx]} mode="aspectFit"/>
           <View className="pline-main">
             <Text className="pline-title text-sm">{egg?'★ 提前谢幕 · ':''}邀请 {name}</Text>
             <Text className="pline-sub text-xs">{desc}</Text>
           </View>
           <Text className="pline-val text-xs">{ok?previewText(k):'刚刚来过'}</Text>
         </View>
       })}
     </>
     case '歌单':{
       const songs=b.songs
       const perPage=4
       const totalPages=Math.ceil(songs.length/perPage)
       const slice=songs.slice(m.page*perPage,(m.page+1)*perPage)
       return <>
         <View className="pnote text-xs mb-2.5">{t.title} · {b.genres.map((n:string,i:number)=>n+'章 '+b.count(i)).join(' / ')}。音符落线时触控轨道，状态、印章与准确率各 1 星。</View>
         {slice.map((song:any)=>{
           const e=b.evaluate(song.id),c=concertTiming(Math.min(2,r.shows.length),song.id,t.title,t)
           const needUnlock=song.color===3?'需集齐三色印章':'需'+b.genres[song.color]+'印章 ×'+song.cost
           const playable=pending&&e.open&&!e.used
           return <View key={song.id} className={'song-card px-3 py-2.5 mb-2.5 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]'+(playable?' playable border-[#2b203f]':'')+(!e.open||e.used?' locked':'')} onClick={()=>playable&&gig(song.id)}>
             <View className="song-head">
               <Text className="song-title text-sm">{song.title}</Text>
               <Text className={'song-badge px-2 py-0.5 rounded text-xs'+(playable?' go border border-solid border-[#2b203f]':'')}>{e.used?'已演过':!e.open?needUnlock:playable?'登台 ▶':e.stars+'星起'}</Text>
             </View>
             <Text className="song-meta text-xs">{c.style} · {c.notes.length} 键 · {c.duration} 秒 · 目标 {c.goal-(t.mastered?10:0)}%</Text>
             <Text className="song-rule text-xs">{song.rule} · 满星需{song.color===3?'三色印章各 1':b.genres[song.color]+'章 ×'+(song.cost+1)}</Text>
           </View>
         })}
         {renderPager(m.page,totalPages)}
       </>
     }
     case '技能':return <>
       {renderTabs(['乐手技能','延迟校准'])}
       {m.tab===0?(
         <>
           <View className="pnote text-xs mb-2.5">登台数值 {t.stats.join(' / ')} · 保连 ×{skills.shield} · 免空按 ×{skills.free}。三项达 50 / 75 强化判定，全员合演降 10% 目标门槛。</View>
           {t.order.map((i:number)=>(
             <View key={i} className="pline px-3 py-2 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">
               <Image className="mini-av" src={AVATARS[i]} mode="aspectFit"/>
               <View className="pline-main">
                 <Text className="pline-title text-sm">{g.names[i]}</Text>
                 <Text className="pline-sub text-xs">{skillText[i]}</Text>
               </View>
             </View>
           ))}
         </>
       ):(
         <>
           <View className="pnote text-xs mb-3">如果演奏时感觉鼓点比音符落线慢（听到鼓点时音符已过线），请适当调高延迟；反之调低。</View>
           <View className="delay-box px-4 py-3 mb-3 rounded-md border-2 border-solid border-[#19132f] bg-[#faebd2]">
             <Text className="delay-lbl text-xs">当前音画延迟补偿</Text>
             <Text className="delay-val text-lg">{m.offset} ms</Text>
           </View>
           <View className="pbtn-row">
             <View className="pbtn text-sm border-2 border-solid border-[#19132f]" onClick={()=>offset(-10)}><Text>− 10 ms</Text></View>
             <View className="pbtn gold text-sm border-2 border-solid border-[#19132f]" onClick={()=>offset(10)}><Text>+ 10 ms</Text></View>
           </View>
         </>
       )}
     </>
     case '票根':{
       const perPage=6
       const totalPages=Math.ceil(m.names.length/perPage)
       const start=m.page*perPage
       const slice=m.names.slice(start,start+perPage)
       return <>
         <View className="pnote text-xs mb-2.5">已收集 {Object.keys(m.album).length} / 30 张。点亮后可在舞台回放动态谢幕；原班五人全员合演谢幕可得双票根。</View>
         <View className="ticket-list">
           {slice.map((title:string,idx:number)=>{
             const i=start+idx
             const got=!!m.album[i]
             return <View key={i} className={'pline px-3 py-2 mb-2 rounded-md border-2 border-solid'+(got?' got border-[#3b9e84]':' border-[#bda99a] bg-[#faebd2] locked')} onClick={()=>{
               if(got){m.replay=m.album[i];m.when=m.clock;m.menu='';refresh()}
             }}>
               <View className="pline-main">
                 <Text className="pline-title text-sm">№ {String(i+1).padStart(2,'0')} · {title}</Text>
                 <Text className="pline-sub text-xs">{got?'已收藏 · 点击回放动态谢幕':g.extras[i-18]?.hint||'等待解锁'}</Text>
               </View>
               <Text className="pline-tag px-2 py-0.5 text-xs">{got?'回放 ▶':'未亮'}</Text>
             </View>
           })}
         </View>
         {renderPager(m.page,totalPages)}
       </>
     }
     case '回顾':{
       const perPage=5
       const logTotal=Math.max(1,Math.ceil(s.history.length/perPage))
       const logSlice=s.history.slice(m.page*perPage,(m.page+1)*perPage)
       return <>
         {renderTabs(['排练日志 ('+s.history.length+')','演出战绩 ('+r.shows.length+')'])}
         {m.tab===0?(
           <>
             {s.history.length===0?(
               <View className="pnote text-xs p-3 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">还没有行动记录，先排练一次试试吧。</View>
             ):logSlice.map((e:any)=>(
               <View key={e.turn} className="pline px-3 py-2 mb-2 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">
                 <View className="pline-main">
                   <Text className="pline-title text-sm">第 {1+Math.floor((e.turn-1)/3)} 天 · {e.title}</Text>
                   <Text className="pline-sub text-xs">{e.body}</Text>
                 </View>
               </View>
             ))}
             {renderPager(m.page,logTotal)}
           </>
         ):(
           <>
             {r.shows.length===0?(
               <View className="pnote text-xs p-3 rounded-md border-2 border-solid border-[#bda99a] bg-[#faebd2]">本局尚未登台演出，推进到演出日即可选曲挑战。</View>
             ):r.shows.map((a:any)=>(
               <View key={a.trackKey} className="pline got px-3 py-2.5 mb-2 rounded-md border-2 border-solid border-[#3b9e84]">
                 <View className="pline-main">
                   <Text className="pline-title text-sm">{a.title} · {'★'.repeat(a.stars)}{'☆'.repeat(3-a.stars)}</Text>
                   <Text className="pline-sub text-xs">准确率 {a.accuracy}% · 最高连击 {a.best} · 助攻 {a.assists}</Text>
                 </View>
               </View>
             ))}
           </>
         )}
       </>
     }
     case '重开':return <>
       <View className="pnote text-xs mb-3">切换模式或重新开始会结束本局，已收集的 30 张票根将永久保留。</View>
       <View className="pbtn gold text-sm mb-2.5 px-3 border-2 border-solid border-[#19132f]" onClick={()=>reset(true)}><Text>开启七日巡演（3 场四轨音游演出）</Text></View>
       <View className="pbtn text-sm px-3 border-2 border-solid border-[#19132f]" onClick={()=>reset(false)}><Text>开启三日排练（轻快 9 步自由编成）</Text></View>
     </>
     default:return null
   }
 }

 return <View className={'vroot theme-'+theme}>
   <Image className="vcity" src={CITY_NIGHT_BG} mode="aspectFill"/>
   <View className="vtheme-tint"/>
   <CustomNavSpace/>
   <View className="vwrap">
     {/* Header bar */}
     <View className="vhead">
       <View className="vlogo-box shrink-0">
         <View className="vwave mr-1.5">
           <View className="vwb b1"/><View className="vwb b2"/><View className="vwb b3"/><View className="vwb b4"/>
         </View>
         <Text className="vlogo-main text-base whitespace-nowrap">我的乐队</Text>
         <Text className="vlogo-gold text-base whitespace-nowrap">不太对劲</Text>
       </View>
       <View className="vnav shrink-0">
         {!l&&<View className="vtool-text text-xs px-2 whitespace-nowrap border-2 border-solid border-[#110f29]" onClick={()=>openMenu('阵容')}><Users size={12} color="#ffd78e"/><Text className="whitespace-nowrap">阵容</Text></View>}
         {!l&&<View className="vtool-text text-xs px-2 whitespace-nowrap border-2 border-solid border-[#110f29]" onClick={()=>openMenu('技能')}><Text className="whitespace-nowrap">技能</Text></View>}
         {l?(
           <View className="vtool-text gold-t text-xs px-2.5 whitespace-nowrap border-2 border-solid border-[#110f29]" onClick={()=>{pauseTrack(l,!l.paused);refresh()}}>
             {l.paused?<Play size={12} color="#2b203f"/>:<Pause size={12} color="#2b203f"/>}
             <Text className="whitespace-nowrap">{l.paused?'继续':'暂停'}</Text>
           </View>
         ):(
           <View className="vtool-text text-xs px-2 whitespace-nowrap border-2 border-solid border-[#110f29]" onClick={()=>openMenu('回顾')}><Text className="whitespace-nowrap">日志</Text></View>
         )}
       </View>
     </View>

     {/* Retro pixel arcade console shell */}
     <View className={'vmachine border-[3px] border-solid border-[#110f29]'+(l?' is-live':'')}>
       {/* Toolbar (hidden during live rhythm to protect small-screen tap pads) */}
       {!l&&<View className="vtoolbar">
         <View className="vonair" onClick={()=>openMenu('重开')}>
           <View className="vdot"/>
           <Text className="vonair-txt text-xs">{m.long?'七日巡演 ⇄':'三日排练 ⇄'}</Text>
         </View>
         <View className="vdays">
           <Text className="vdays-txt text-xs">第 </Text>
           <Text className="vdays-num text-base">{r.day}</Text>
           <Text className="vdays-sub text-xs"> 天 / {m.long?7:3}</Text>
         </View>
         <View className="venergy">
           <Text className="venergy-lbl text-xs">行动</Text>
           {[0,1,2].map(i=><Zap key={i} size={13} color={i<leftSteps?'#ffd78e':'#3d2e5c'}/>)}
         </View>
       </View>}

       {/* Duo mission strip (with paired pixel avatars) */}
       {!ending&&!l&&<View className="vduos">
         <View className="vpartners" onClick={()=>openMenu('搭档')}>
           <View className="vpair-avs">
             <View className="vav-card tilt-l border border-solid border-[#19132f]"><Image className="vav-img" src={AVATARS[pair.a]} mode="aspectFit"/></View>
             <View className="vav-card tilt-r border border-solid border-[#19132f]"><Image className="vav-img" src={AVATARS[pair.b]} mode="aspectFit"/></View>
           </View>
           <View className="vmission">
             <View className="vmission-row">
               <Text className="vmission-who text-xs">{shortNames[pair.a]} × {shortNames[pair.b]}</Text>
               <Text className="vmission-tip text-xs">{r.step===2?'已完成 ›':'换搭档 ›'}</Text>
             </View>
             <View className="vmission-steps text-xs">
               <Text className={r.step>=1?'vstep-done':'vstep-goal'}>{r.step>=1?'✓ ':''}{label(pair.steps[0])}</Text>
               <Text className="vstep-arrow"> → </Text>
               <Text className={r.step===2?'vstep-done':r.step===1?'vstep-goal':'vstep-wait'}>{r.step===2?'✓ ':''}{label(pair.steps[1])}</Text>
             </View>
           </View>
         </View>
         {m.long?(
           <View className="vbook" onClick={()=>openMenu('歌单')}>
             <Text className="vbook-txt text-xs">歌单</Text>
             <Text className="vbook-star text-xs">★ {b.total()}/9</Text>
           </View>
         ):(
           step&&g.allowed(step)&&!pending?(
             <View className="vbook mint-b" onClick={()=>act(step)}>
               <Text className="vbook-dark text-xs">{g.secretFor(step)?'谢幕':'下一步'}</Text>
             </View>
           ):<View className="vbook" onClick={()=>openMenu('搭档')}><Text className="vbook-txt text-xs">心愿 {t.bonds}/2</Text></View>
         )}
       </View>}

       {/* 2x Crisp Pixel Stage Canvas with reliable overlay touch/click receiver */}
       <View id="stage-box" className={l?'vstage is-compact-live':'vstage'}>
         <Canvas type="2d" id="stage" className="vscreen"/>
         {!l&&!ending&&!pending&&<View className="vstage-hit" onTouchStart={ev=>handleStageInteract(ev,true)} onClick={ev=>handleStageInteract(ev,false)}/>}
         {!!showBanner&&<View className="vpop text-xs"><Text>{m.banner}</Text></View>}
         {!l&&!ending&&!pending&&g.allowed('coda')&&<View className="vcoda text-xs" onClick={()=>act('coda')}>
           <Text>★ 全员合演 · {t.finale}</Text>
         </View>}
         {!!ctrl.failed&&<View className="vfail text-sm" onClick={()=>{cancel();ctrl.engine=null;ctrl.rect=null;run()}}><Text>舞台加载失败 · 点此重试</Text></View>}
       </View>

       {/* Hidden buffer or active 2x HD Rhythm Rail */}
       <View className={l?'vrhythm':'vbuffer'}>
         <Canvas id="rail" type="2d" className="vscreen"/>
         {!!l&&<View className="vtaps">{[0,1,2,3].map(i=><View className="vtap" key={i} onTouchStart={()=>triggerLane(i,true)} onClick={()=>triggerLane(i,false)}/>)}</View>}
       </View>

       {l?(
         <View className="vlive-foot px-3 py-1.5">
           <Text className="vlive-txt text-xs">{l.song.title} · {l.silent?'静音演出':l.chart.style}</Text>
           <View className="vlive-actions flex items-center gap-2">
             {!!l.waiting&&<View className="vskip px-2 py-0.5 text-xs border border-solid border-[#110f29]" onClick={()=>{
               stopTrack(l);l.dead=false;l.silent=true;l.waiting=false;l.buffering=false;l.base=Date.now()-l.elapsed*1000;refresh()
             }}><Text>静音开演</Text></View>}
             {!!l.paused&&<View className="vskip px-2 py-0.5 text-xs border border-solid border-[#110f29]" onClick={()=>abortGig(true)}><Text>重演</Text></View>}
             {!!l.paused&&<View className="vskip vskip-sub px-2 py-0.5 text-xs border border-solid border-[#110f29]" onClick={()=>abortGig(false)}><Text>退出</Text></View>}
           </View>
         </View>
       ):(
         <>
           {/* Three segmented meters with status labels */}
           <View className="vmeters">
             {g.labels.map((name:string,i:number)=>(
               <View key={name} className="vmeter" onClick={()=>{
                 if(i===2&&g.allowed('repair'))openMenu('道具')
                 else openMenu('技能')
               }}>
                 <View className="vmeter-top">
                   <View className="vmeter-lbl">{meterIcon(i)}<Text className="vmeter-name text-xs" style={{color:meterColors[i]}}>{name}</Text></View>
                   <Text className="vmeter-num text-sm">{displayStats[i]}</Text>
                 </View>
                 <Text className="vmeter-status text-xs">{g.status(i,displayStats)}</Text>
                 <View className="vtrack">
                   <View className="vfill" style={{backgroundColor:meterColors[i],width:displayStats[i]+'%'}}/>
                   <View className="vticks"/>
                 </View>
               </View>
             ))}
           </View>

           {/* Console desk: cream portrait readout + 6-color arcade buttons */}
           <View className="vdesk">
             <View className="vreadout px-3.5 py-2 border-y-2 border-solid border-[#19132f]">
               <View className="vportrait border-2 border-solid border-[#19132f]">
                 <Image className="vportrait-img" src={AVATARS[m.actor??4]} mode="aspectFit"/>
               </View>
               <View className="vtalk">
                 <View className="vnotice">
                   {activeEnding?(
                     <View className="vend-banner border border-solid border-[#ffda81]">
                       <Text className="vend-star text-xs">★ №{String((activeEnding.id??0)+1).padStart(2,'0')}</Text>
                       <Text className="vend-title text-sm">{activeEnding.title}</Text>
                       <Text className="vend-star text-xs">★</Text>
                     </View>
                   ):(
                     <View className="vhead-pill">
                       <View className={s.stats[2]>=75?'vbadge-tag is-warn border border-solid border-[#19132f]':'vbadge-tag border border-solid border-[#19132f]'}><Text className="vbadge-ch text-xs">{s.stats[2]>=75?'!':'♪'}</Text></View>
                       <Text className="vheadline text-sm">{m.headline}</Text>
                     </View>
                   )}
                   {!activeEnding&&m.delta.some((n:number)=>n!==0)&&<View className="vgain">
                     {m.delta.map((n:number,j:number)=>n!==0?<Text key={j} className="vgain-tag text-xs" style={{color:deltaColors[j]}}>{g.labels[j][0]}{fmt(n)}</Text>:null)}
                   </View>}
                 </View>
                 <Text className="vmessage text-xs">{activeEnding?activeEnding.body:m.note}</Text>
               </View>
             </View>

             {activeEnding?(
               m.replay?(
                 <View className="vkeys-over">
                   <View className="vkey k-gold text-sm border-2 border-solid border-[#19132f]" onClick={()=>openMenu('票根')}><Ticket size={16} color="#2b203f"/><Text>返回票根册</Text></View>
                   <View className="vkey k-lav text-sm border-2 border-solid border-[#19132f]" onClick={()=>{m.replay=null;refresh()}}><RotateCcw size={16} color="#2b203f"/><Text>回到舞台</Text></View>
                 </View>
               ):(
                 <View className="vkeys-over">
                   <View className="vkey k-lav text-sm border-2 border-solid border-[#19132f]" onClick={()=>openMenu('回顾')}><Sliders size={16} color="#2b203f"/><Text>演出回顾</Text></View>
                   <View className="vkey k-gold text-sm border-2 border-solid border-[#19132f]" onClick={()=>reset(m.long)}><RotateCcw size={16} color="#2b203f"/><Text>再开一局</Text></View>
                 </View>
               )
             ):pending?(
               <View className="vgig-bar">
                 <View className="vkey k-gold vgig-btn text-sm border-2 border-solid border-[#19132f]" onClick={()=>openMenu('歌单')}>
                   <Sparkles size={17} color="#2b203f"/>
                   <Text>选曲登台 · {b.venues[r.shows.length]}</Text>
                 </View>
               </View>
             ):m.member>=0?(
               <View className="vkeys-member">
                 {options[m.member].map(([k,n])=>{
                   const ok=g.allowed(k),egg=g.secretFor(k)
                   return <View key={k} className={'vkey k-gold text-sm border-2 border-solid border-[#19132f]'+(!ok?' is-off':'')} onClick={()=>ok&&act(k)}>
                     <Text>{egg?'★ ':''}{n}</Text>
                   </View>
                 })}
                 <View className="vkey k-lav text-sm border-2 border-solid border-[#19132f]" onClick={()=>{m.member=-1;refresh()}}><Text>返回</Text></View>
               </View>
             ):(
               <View className="vkeys">
                 <View className="vkey k-rose text-sm border-2 border-solid border-[#19132f]" onClick={()=>act('close')}><Heart size={15} color="#2b203f"/><Text>靠近点</Text></View>
                 <View className="vkey k-aqua text-sm border-2 border-solid border-[#19132f]" onClick={()=>act('play')}><Music size={15} color="#2b203f"/><Text>合奏</Text></View>
                 <View className="vkey k-gold text-sm border-2 border-solid border-[#19132f]" onClick={()=>act('wild')}><Zap size={15} color="#2b203f"/><Text>整活</Text></View>
                 <View className="vkey k-lav text-sm border-2 border-solid border-[#19132f]" onClick={()=>openMenu('道具')}><Briefcase size={15} color="#2b203f"/><Text>道具</Text></View>
                 <View className="vkey k-lav text-sm border-2 border-solid border-[#19132f]" onClick={()=>openMenu('请嘉宾')}><Phone size={15} color="#2b203f"/><Text>请嘉宾</Text></View>
                 <View className={'vkey k-coral text-sm border-2 border-solid border-[#19132f]'+(featDone?' is-done':'')} onClick={()=>!featDone&&act(feat.key)}>
                   <Sparkles size={15} color="#2b203f"/><Text>{featDone?'已演奏':feat.label}</Text>
                 </View>
               </View>
             )}
           </View>
         </>
       )}
     </View>

     {/* Bottom utility row floating on pixel city lights */}
     <View className="vfooter mt-2.5 px-3 py-2 rounded-lg border border-solid border-[#6a5290]">
       <View className={'vfoot-btn text-xs'+(l?' is-off':'')} onClick={()=>!l&&openMenu('重开')}><RotateCcw size={13} color="#dbd0eb"/><Text>重开</Text></View>
       <Text className="vfoot-mid text-xs">{l?'音符落至判定线时触碰轨道':m.long?'合演 '+t.bonds+'/2 · 印章 '+b.count(0)+'/'+b.count(1)+'/'+b.count(2):'全员合演 ♡ '+t.bonds+'/2'}</Text>
       <View className={'vfoot-btn gold-f text-xs'+(l?' is-off':'')} onClick={()=>!l&&openMenu('票根')}><Ticket size={13} color="#ffd78e"/><Text>票根 {Object.keys(m.album).length}/30</Text></View>
     </View>
   </View>

   {/* Cream paper modal sheet with dedicated sibling backdrop */}
   {!!m.menu&&<View className="vmodal-mask">
     <View className="vmodal-bg" onClick={()=>openMenu()}/>
     <View className="vmodal border-[3px] border-solid border-[#19132f]">
       <View className="vmodal-head px-4 py-2.5">
         <Text className="vmodal-title text-base">{m.menu}</Text>
         <View className="vmodal-close" onClick={()=>openMenu()}><X size={16} color="#fff3da"/></View>
       </View>
       <ScrollView scrollY className="vmodal-body px-4 py-3">
         {renderModalBody()}
         <View className="vmodal-pad"/>
       </ScrollView>
     </View>
   </View>}
 </View>
}
