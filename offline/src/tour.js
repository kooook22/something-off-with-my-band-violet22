// One support slot per day. Each duo can sign the tour book once.
function createTour(state, random, quick=false){
 const pairs=[
  ['一辈子的约定',2,0,0,'close','stone','高松灯把石头分成了两份。长崎素世把两份都收好了。'],
  ['合照还差一个人',4,0,0,'close','play','千早爱音把长崎素世拉进镜头。合照里两人都笑了。'],
  ['星星落在诗里',7,2,0,'uika','stone','三角初华点亮星空，高松灯给最亮的那颗星写了一句诗。'],
  ['想要靠近一点',5,6,0,'green','close','若叶睦递来一根黄瓜。丰川祥子悄悄把琴架挪近了一点。'],
  ['先听灯唱完',1,2,1,'stone','play','椎名立希把最后一拍留白，高松灯刚好唱完最后一个字。'],
  ['两分钟的默契',8,1,1,'umiri','play','八幡海铃看了一眼表。椎名立希已经数完了四拍。'],
  ['还有一小节',3,4,1,'ice','play','要乐奈多弹了一小节，千早爱音这次接上了。'],
  ['低音部交接',0,8,1,'play','umiri','长崎素世和八幡海铃互换拨片，低音一秒都没有断。'],
  ['直播忘了关',9,4,2,'nyamu','wild','祐天寺若麦按下录制，千早爱音把舞台弹射器又踩了一次。'],
  ['刹不住的鼓组',3,1,2,'play','wild','要乐奈又加速了。椎名立希连人带鼓一起追了上去。'],
  ['抹茶加黄瓜',5,3,2,'green','ice','若叶睦把黄瓜插进芭菲。要乐奈盯了三秒，决定先吃一口。'],
  ['反重力自拍',4,1,2,'wild','close','千早爱音举起手机，椎名立希的鼓组从镜头上方经过。'],
  ['鼓点里的叹气',0,1,1,'close','play','素世每叹一口气，立希就敲一下军鼓。最后四次居然严丝合缝。'],
  ['芭菲记在谁账上',0,3,2,'ice','wild','乐奈把收据夹进贝斯谱。素世翻到副歌，发现还加了双份抹茶。'],
  ['没有说完的那句',0,5,1,'green','close','睦把黄瓜放到谱架上。素世用一段贝斯和声，接完了睦没说完的那句。'],
  ['空着的那一行',0,6,0,'play','close','素世把旧谱放到祥子手边。空着的那一行，终于补上了和弦。'],
  ['藏起来的星图',0,7,2,'uika','close','初华把琴盒上的星星连成一条线。素世照着走了三圈，又回到了音箱前。'],
  ['微笑挑战',0,9,2,'nyamu','close','若麦坚持要素世笑得自然一点。镜头先没电了。'],
  ['不用倒数',1,5,1,'green','play','睦抬眼看了一下。立希没喊预备，鼓和吉他就一起进来了。'],
  ['旧谱的新速度',1,6,1,'play','play','祥子把节拍器拨快一格。立希也拨快一格。谁都没说先停。'],
  ['数到星星落下',1,7,0,'uika','play','初华哼了一声，立希把最后一记吊镲拖成了一颗流星。'],
  ['左右手的胜负',1,9,0,'play','nyamu','立希和若麦一人一半鼓谱。打到最后，两人把鼓凳挪到了一起。'],
  ['石头也可以当拨片',2,3,2,'stone','ice','灯挑了最薄的一块石头。乐奈弹了两下，说这一块听起来像汽水。'],
  ['没发出去的照片',2,4,0,'stone','close','灯刚好闭上眼睛。爱音把自拍改名为「正在许愿」，悄悄设成壁纸。'],
  ['小小的种子',2,5,2,'stone','green','睦把种子放在灯的石头旁。一首歌还没唱完，话筒架上已经结了黄瓜。'],
  ['重叠的歌词',2,6,0,'play','stone','祥子在谱子上写了一个音。灯的诗里，刚好还差一个字。'],
  ['给诗留两拍',2,8,1,'umiri','play','海铃把最后两拍留给灯换气。原本念不完的那一行终于唱完了。'],
  ['没有滤镜的夜空',2,9,2,'nyamu','stone','若麦给石头加了星空滤镜。灯找来第二块，说这个也想上镜。'],
  ['键盘的另一头',3,6,1,'ice','play','祥子弹了半句就停下。乐奈从最后一个音接过去，整首又绕回开头。'],
  ['猫听见了流星',3,7,1,'uika','ice','初华的高音还没落下，乐奈已在下一根弦上等着了。'],
  ['限时即兴',3,8,0,'umiri','wild','海铃说只有两分钟。乐奈抱着吉他靠过来，两个人共用一张谱，谁都没看表。'],
  ['镜头追不上猫',3,9,2,'ice','nyamu','若麦刚对好焦，乐奈已经带着芭菲出现在镜头另一边。'],
  ['绿色拇指',4,5,2,'green','wild','爱音要睦对镜头比个赞。入镜的是两根精心挑选的黄瓜。'],
  ['台本的第十版',4,6,1,'close','play','祥子在爱音写的开场白上划掉了九行。剩下那句，大家一遍就记住了。'],
  ['合照里的第六颗星',4,7,0,'close','uika','初华抬手指向天空，爱音按下快门。照片里多了一颗星星。'],
  ['准时的自拍',4,8,1,'umiri','close','爱音设了十秒倒计时。海铃在第九秒站好，第十秒接着弹。'],
  ['月背的和声',5,7,0,'uika','green','初华唱到月亮背面，睦用一个很轻的泛音回答了她。'],
  ['影子合奏',5,8,1,'green','umiri','睦把音量旋到最小。海铃听着琴弦的振动，一拍也没落下。'],
  ['沉默的直播间',5,9,2,'nyamu','green','若麦等睦开口等了半分钟。睦举起黄瓜，弹幕突然塞满了屏幕。'],
  ['面具下的二重唱',6,7,0,'close','play','祥子弹完最后一小节，初华没有谢幕。她等到祥子也轻轻唱了起来。'],
  ['第十三声钟',6,8,2,'play','umiri','祥子落下第十二个和弦。海铃多弹了一个低音，像午夜多出的一秒。'],
  ['导演喊停以后',6,9,2,'mask','nyamu','祥子说这场戏到此为止。若麦朝镜头眨眼，第二幕才刚开始。'],
  ['绕月轨道',7,8,1,'uika','umiri','初华的尾音绕过了一个八度。海铃的低音一直稳稳托着它。'],
  ['幕间的假面',7,9,1,'mask','wild','若麦把面具翻了个面。初华跟着换了唱腔，全场以为换了主唱。'],
  ['超时三秒',8,9,2,'umiri','nyamu','海铃已经收好贝斯，若麦还在倒数。最后三秒只剩琴盒的拉链声。']
 ].map(([title,a,b,color,first,second,body],id)=>({id,title,a,b,color,steps:[first,second],body}))
 const genres=['重力','演奏','离谱']
 const catalogs={
   'Ave Mujica':['黒のバースデイ','KiLLKiSS','神さま、バカ','Georgette Me, Georgette You','碧い瞳の中に','ふたつの月 ~Deep Into The Forest~','天球のMúsica'],
   'CRYCHIC':['旧谱的折角','雨后的琴房','走廊回声','未寄出的合照','玻璃上的五线谱','放学铃失约','第六个雨季'],
   '引力超标':['靠近一点点','轨道校准','天花板见','引力的另一侧','月面低语','空中失物招领','全员公转中'],
   '吉他有点多':['同一根弦','拨片接力','超载音箱','晚霞和弦','第四声部','失控的延音','落日不插电'],
   '准点下班':['站台等你','再数四拍','迟到的秒针','倒数一分钟','最后一盏灯','加速到终点','末班车上的安可'],
   '鼓手去哪了':['靠在一起听','脚步代替鼓点','地板反击','同频心跳','手心的节拍','楼下的抗议','万人节奏组'],
   '限定编成':['临时的约定','五种音色','接错的线','天台合照','霓虹渐弱','失序电波','城市的第五声']
 }
 const slots=[
   ['碧天伴走',0,0,'重力 ≥ 60',g=>g>=60,'rose',[0,4,7,11,7,4,2,4]],
   ['壱雫空',1,0,'演奏 ≥ 65',(_,m)=>m>=65,'beat',[0,7,12,11,9,7,4,7]],
   ['迷星叫',2,0,'离谱 ≥ 70',(_,m,c)=>c>=70,'neon',[0,12,7,10,3,12,10,7]],
   ['潜在表明',0,1,'重力 ≥ 75，离谱 < 75',(g,m,c)=>g>=75&&c<75,'orbit',[7,9,11,14,16,14,11,9]],
   ['音一会',1,1,'演奏 ≥ 75，离谱 ≤ 45',(g,m,c)=>m>=75&&c<=45,'sky',[0,4,9,12,14,12,11,7]],
   ['無路矢',2,1,'离谱、演奏均 ≥ 75',(g,m,c)=>c>=75&&m>=75,'comet',[0,3,7,10,15,10,12,7]],
   ['诗超绊',3,1,'三项均 ≥ 75',(g,m,c)=>Math.min(g,m,c)>=75,'nova',[0,7,11,14,19,16,14,11]]
 ].map(([title,color,cost,rule,match,fx,riff],id)=>({id,title,color,cost,rule,match,fx,riff}))
 const books=new Map()
 function book(){
   const name=team().title
   if(!books.has(name))books.set(name,slots.map(s=>({...s,title:catalogs[name]?.[s.id]??s.title,trackKey:name+'#'+s.id})))
   return books.get(name)
 }
 const venues=['初次登台','联合演出','巡演终场']
 const prizes=[
   ['全场再来一次','三场都拿到了满星。高松灯的安可唱到散场，连出口的灯都舍不得熄。'],
   ['全宇宙的返场','高松灯站在舞台中央，四位队友带着乐器绕了最后一圈。'],
   ['七天的签名板','七组签名挤在一张小票上。千早爱音说，下次拿海报来。'],
   ['只差一拍就一辈子','舞台熄灯后的掌声里，椎名立希听出了四拍预备。'],
   ['把鼓组送上天','观众席捡到了两根鼓棒。椎名立希让大家再等一下，鼓还没落地。'],
   ['一张皱巴巴的歌单','前奏有人抢拍，最后一首却没有人掉队。高松灯把歌单夹进了笔记本。']
 ]
 const nights=quick?[]:[9,15,21]
 const run={lineup:[4,0,2,1,3],duos:[],codas:[],offers:[],pick:0,step:0,shows:[],pending:false,day:1}
 const compatible=(p,ids)=>ids.includes(p.a)&&ids.includes(p.b)
 function available(ids=run.lineup){
   return pairs.filter(p=>compatible(p,ids)&&!run.duos.includes(p.id))
 }
 function deal(day){
   run.day=day;run.pick=0;run.step=0
   const viable=available()
   const draw=list=>list[Math.floor(random()*list.length)]
   const first=draw(viable),others=viable.filter(p=>p.color!==first.color)
   const second=draw(others.length?others:viable.filter(p=>p!==first))
   run.offers=[first.id,second.id]
 }
 function count(i){
   return run.duos.filter(n=>pairs[n].color===i).length
 }
 const current=()=>pairs[run.offers[run.pick]]
 function choose(n){
   if(state.early||run.step!==0||run.pending||state.turn%3===2||state.turn>=(quick?9:21)||![0,1].includes(n))return false
   run.pick=n
   return true
 }
 function request(id){
   if(!available().some(p=>p.id===id)||!choose(run.pick))return false
   const n=run.offers.indexOf(id)
   if(n>=0)return choose(n)
   run.offers[run.pick]=id
   return true
 }
 function after(ev){
   const group=current()
   if(ev.key==='coda')run.codas.push(team().signature)
   if(run.step<2&&group.steps[run.step]===ev.key){
     run.step++
     if(run.step===2){run.duos.push(group.id);ev.duo=group}
     else ev.started=group
   }
   if(state.early)return
   if(nights.includes(state.turn))run.pending=true
   if(state.turn%3===0&&!run.pending&&state.turn<(quick?9:21))deal(1+state.turn/3)
 }
 // Map each performer to an instrument slot. Keep regular stage positions whenever possible.
 function castOrder(lineup){
   if([5,6,7,8,9].every(id=>lineup.includes(id)))return [8,9,7,6,5]
   const slots=[null,null,null,null,null]
   for(const player of lineup)if(player<5)slots[player]=player
   const roles=[[0,8,5],[1,9],[2,7,6],[3,5],[4,7]]
   for(let [i,...choices] of roles)if(slots[i]==null){
     const match=choices.find(id=>lineup.includes(id)&&!slots.includes(id))
     if(match!=null)slots[i]=match
   }
   const other=lineup.filter(id=>!slots.includes(id)).sort()
   return slots.map(id=>id??other.shift())
 }
 const stages={
   'MyGO!!!!!':['house','星光现场','写到一辈子',[0,4,7,12,11,7,4,2],'灯合上笔记本，四个人一起唱完了那句还没写下来的歌词。'],
   'Ave Mujica':['opera','绯红歌剧院','假面舞会 · 零幕',[0,7,12,15,14,11,7,3],'祥子按下低音键，红幕升起。五束烛光逐一点亮，初华唱出了面具背后的第一句。'],
   'CRYCHIC':['rain','雨夜琴房','雨停之前',[12,9,7,4,2,4,7,9],'窗外的雨停了。祥子重新弹起前奏，灯这次唱到了最后，五个人都没走。'],
   '引力超标':['orbit','星轨穹顶','潮汐锁定',[4,7,11,14,11,7,4,0],'灯把话筒往前挪了一步。天上的星星连成圆环，五个人唱出了同一句话。'],
   '吉他有点多':['sunset','夕照音乐节','四把吉他的夏天',[0,3,5,7,10,7,5,12],'四把吉他轮流抢独奏。最后一束夕阳落下时，四个声部终于合在了一起。'],
   '准点下班':['neon','霓虹天台','末班车倒数',[0,7,0,10,0,7,12,10],'立希提前敲了四下。海铃赶在末班车进站的瞬间，收住了最后一个音。'],
   '鼓手去哪了':['sunset','夕照音乐节','全场都是鼓手',[0,12,7,0,7,10,12,7],'五个人一起跺脚，台下也跟着踩起了拍子。空着的鼓凳成了全场最好的座位。'],
   '限定编成':['neon','霓虹天台','天台的第五声',[0,4,7,11,14,11,12,7],'五个声部从不同方向接进来。城市一扇扇亮起的窗户，像在给这支临时乐队打拍子。']
 }
 function team(lineup=run.lineup){
   const has=i=>lineup.includes(i),order=castOrder(lineup)
   let title='限定编成',logo='LIVE MIX',delta=[0,0,0]
   if([0,1,2,3,4].every(has)){title='MyGO!!!!!';logo='MyGO!!!!!';delta=[0,5,0]}
   else if([5,6,7,8,9].every(has)){title='Ave Mujica';logo='Ave Mujica';delta=[4,5,8]}
   else if([0,1,2,5,6].every(has)){title='CRYCHIC';logo=title;delta=[15,0,-10]}
   else if([0,1,2,6,7].every(has)){title='引力超标';logo='GRAVITY';delta=[20,-5,5]}
   else if([3,4,5,7].every(has)){title='吉他有点多';logo='GTR x 4';delta=[0,-5,20]}
   else if([1,8].every(has)){title='准点下班';logo='ON TIME';delta=[0,12,-5]}
   else if(!has(1)&&!has(9)){title='鼓手去哪了';logo='NO DRUM';delta=[5,-8,14]}
   else delta=[has(6)&&has(7)?12:3,has(2)||has(7)?5:0,has(9)?9:2]
   const [theme,venue,finale,riff,story]=stages[title]
   const signature=lineup.slice().sort().join('')
   const bonds=run.duos.filter(id=>compatible(pairs[id],lineup)).length
   const mastered=run.codas.includes(signature)
   const seats=[5,6,4,0,2,1,3,7,8,9].filter(i=>!has(i)&&!(state.left&&i<7&&i>=5)).slice(0,state.left?0:2)
   return {title,logo,delta,order,theme,venue,finale,riff,story,signature,bonds,mastered,seats,stats:state.stats.map((v,i)=>Math.min(100,Math.max(0,v+delta[i])))}
 }
 function select(lineup){
   if(state.early||!Array.isArray(lineup)||lineup.length!==5||new Set(lineup).size!==5||lineup.some(i=>!Number.isInteger(i)||i<0||i>=10||(state.left&&(i===5||i===6))))return false
   if(lineup.every(i=>run.lineup.includes(i)))return true
   run.lineup=lineup.slice()
   state.chain=null
   state.visitor=null
   if(!run.pending&&run.step!==2){
     if(run.step===1&&compatible(current(),lineup)){
       run.offers[1-run.pick]=available().find(p=>p!==current()).id
     }else deal(run.day)
   }
   return true
 }
 function evaluate(id){
   const song=book()[id]
   if(!song)return null
   const stamps=song.color===3?Math.min(count(0),count(1),count(2)):count(song.color)
   const used=run.shows.some(s=>s.trackKey===song.trackKey)
   const match=song.match(...team().stats)
   const bond=stamps>=(song.color===3?1:song.cost+1)
   const open=stamps>=song.cost
   return {used,open,match,bond,stamps,stars:Number(match)+Number(bond)}
 }
 let prepared=null
 function prepare(id,peaks){
   const e=evaluate(id),g=team()
   if(!run.pending||!e?.open||e.used)return null
   const chart=concertTiming(run.shows.length,id,g.title,g,peaks)
   prepared={chart,id,signature:g.signature}
   return chart
 }
 function complete(id,result){
   const e=evaluate(id)
   if(!run.pending||!e||!e.open||e.used||!result)return null
   const group=team()
   if(prepared&&(id!==prepared.id||group.signature!==prepared.signature))return null
   const chart=prepared?.chart||concertTiming(run.shows.length,id,group.title,group)
   const {perfect,good,strays,best}=result,totalNotes=chart.notes.length,hits=perfect+good
   if(![perfect,good,strays,best].every(n=>Number.isInteger(n)&&n>=0)||hits>totalNotes||best>hits)return null
   const needed=chart.goal-(group.mastered?10:0)
   const accuracy=Math.max(0,Math.round((perfect*100+good*70-strays*25)/totalNotes))
   const {title,trackKey,color}=book()[id]
   const record={id,title,trackKey,color,hits,perfect,good,best,strays,totalNotes,accuracy,needed,team:group,stars:e.stars+Number(accuracy>=needed),bond:e.bond,match:e.match,stats:state.stats.slice()}
   state.visitor=null;state.chain=null
   record.style=chart.style;record.assists=chart.summary().assists
   prepared=null
   run.shows.push(record)
   run.pending=false
   if(state.turn<21)deal(1+state.turn/3)
   return record
 }
 const total=()=>run.shows.reduce((sum,r)=>sum+r.stars,0)
 function ending(){
   const sum=total()
   const n=sum===9?0:run.shows.some(r=>r.id===6&&r.match)?1:run.duos.length===7?2:sum>=6?3:
      run.shows.filter(r=>r.color===2&&r.match).length>=2?4:5
   return {id:10+n,title:prizes[n][0],body:prizes[n][1]}
 }
 deal(1)
 return {run,team,select,pairs,available,request,genres,get songs(){return book()},venues,prizes,count,current,choose,after,evaluate,prepare,complete,total,ending}
}
// Gameplay data only. Built-in backing already has an attack every 250 ms.
const skillText=['漏拍保连击 1 次','完美区间 +12ms','每 10 连击将良好升为完美','连打完美区间 +22ms','提前 0.16 秒看谱','双押完美区间 +25ms','开场 6 秒完美区间 +25ms','末段 6 秒完美区间 +25ms','良好区间 +18ms','免空按 1 次']
function stageSkills(team={}){
 const [g=0,m=0,c=0]=team.stats||[],has=i=>!!team.order?.includes(i)
 const level=v=>Number(v>=50)+Number(v>=75)
 return {has,shield:level(g)+Number(has(0)),free:level(c)+Number(has(9)),precision:level(m)*8,preview:has(4)?.16:0}
}
function concertTiming(round=0,id=0,band='',team={},peaks=null){
 const skills=stageSkills(team),{has}=skills
 const limit=[18,24,30][round],goal=[65,72,80][round],window=[.17,.145,.125][round]+(has(8)?.018:0)
 const patterns=['01232103','02130213','03120321','12321030','01012323','31201302','01233210']
 const styles=['阶梯','左右交替','大跳','折返','双指轮换','交叉切分','镜像合奏']
 const seed=Math.max(0,['MyGO!!!!!','Ave Mujica','CRYCHIC','引力超标','吉他有点多','准点下班','鼓手去哪了','限定编成'].indexOf(band))
 const notes=[],style=(peaks?'重音 · ':'')+styles[id]
 const add=(at,j,chord)=>{
   const motif=patterns[id],bar=Math.floor(j/8)
   let lane=(+motif[(j+seed)%8]+(bar%2?seed+id:0))%4
   if(seed%2)lane=3-lane
   const prev=notes.at(-1),rapid=!!prev&&at-prev.at<.38
   const occupied=l=>rapid&&notes.slice(-2).some(n=>n.at===prev.at&&n.lane===l)
   while(occupied(lane))lane=(lane+1)%4
   notes.push({at,lane,chord,rapid,judge:''})
   if(chord){
     let other=(lane+2)%4
     while(other===lane||occupied(other))other=(other+1)%4
     notes.push({at,lane:other,chord,rapid,judge:''})
   }
 }
 const double=j=>round>0&&(j+id+seed)%[9,8,6][round]===5
 let duration=limit
 if(peaks){
   const gap=[.415,.31,.225][round]
   const selected=[]
   for(const p of peaks.filter(p=>p.at>=1.9&&p.at<limit-.35).sort((a,b)=>b.power-a.power)){
     if(selected.every(t=>Math.abs(t-p.at)>=gap))selected.push(p.at)
   }
   selected.sort((a,b)=>a-b).forEach((t,j)=>add(t,j,double(j)))
   if(notes.length)duration=Math.min(limit,notes.at(-1).at+1.1)
 }else{
   let j=0
   for(let i=0;i<(limit-3)*2;i++){
     const pos=i%8,bar=Math.floor(i/8),accent=(id*3+seed+bar*(1+seed))%7+1
     if(i>=3&&pos===accent&&(!round||bar%3===1))continue
     const off=i>=3&&pos===((id+bar*2+seed)%8)&&id!==0
     add(2+i*.5+(off?.25:0),j++,double(i))
     if(round&&!off&&((pos+id+seed)%[8,6,3][round]===2||round===2&&pos===7))add(2.25+i*.5,j++,false)
   }
 }
 let perfect=0,good=0,best=0,combo=0,strays=0,miss=0,assists=0,shield=skills.shield,free=skills.free,effect=''
 function update(t){
   for(const n of notes)if(!n.judge&&t>n.at+window){
     n.judge='miss';miss++
     if(combo&&shield){shield--;assists++;effect='保连击'}else combo=0
   }
 }
 function hit(t,lane){
   update(t)
   if(!notes.length||t<notes[0].at-window||t>notes.at(-1).at+window)return ''
   const n=notes.find(n=>!n.judge&&lane===n.lane&&Math.abs(t-n.at)<=window)
   if(!n){
     if(free){free--;assists++;effect='免空按';return 'guard'}
     strays++;combo=0;return 'stray'
   }
   const err=Math.abs(t-n.at)
   const bonus=skills.precision+(has(1)?12:0)+(has(3)&&n.rapid?22:0)+(has(5)&&n.chord?25:0)+(has(6)&&n.at<=6?25:0)+(has(7)&&n.at>=duration-6?25:0)
   const upgrade=has(2)&&(combo+1)%10===0
   n.judge=err<=(72+bonus)/1000||upgrade?'perfect':'good'
   if(n.judge==='perfect')perfect++;else good++
   if(n.judge==='perfect'&&err>.072||err>window-(has(8)?.018:0)){assists++;effect='助攻'}
   best=Math.max(best,++combo)
   return n.judge
 }
 return {style,duration,goal,notes,window,hit,update,skills,hits:()=>perfect+good,summary:()=>({perfect,good,combo,best,strays,miss,shield,free,assists,effect})}
}
if(typeof module!=='undefined')module.exports={createTour,concertTiming,stageSkills}

