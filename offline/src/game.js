// All game rules are independent of the browser and the stage clock.
function createBand(random = Math.random, long = false) {
  const names = ['长崎素世','椎名立希','高松灯','要乐奈','千早爱音','若叶睦','丰川祥子','三角初华','八幡海铃','祐天寺若麦']
  const keys = ['soyo','taki','tomori','raana','anon','mutsumi','sakiko','uika','umiri','nyamu']
  const labels = ['重力','演奏','离谱']
  const bands = [
    ['各占一角','自由走动','向灯靠拢','绕灯公转'],
    ['跟不上拍','各弹各的','同拍律动','全场合奏'],
    ['平稳着陆','偶尔蹦跳','弹力地板','全场失重']
  ]
  const levels = [21,50,75]
  const extras=typeof encoreBook==='undefined'?require('./encore.js'):encoreBook
  const state = {early:false,secret:null,chain:null,visitor:null,features:[],turn:0, stats:[34,32,24], history:[], items:[], guests:[], left:false, taps:0, spring:null, prepared:false, riot:false}
  const limit=long?21:9
  const band=(typeof createTour==='function'?createTour:require('./tour.js').createTour)(state,random,!long)
  const tour=long?band:null
  const tier = n => levels.filter(v=>n>=v).length
  function status(i,stats=state.stats) {
    let n=stats[i],k=tier(n)
    if(i===0&&k===3&&stats[2]>=75)return '高速公转'
    if(i===0&&k>=2&&!band.run.lineup.includes(2))return k===2?'向中间靠拢':'围绕中心'
    return bands[i][k]
  }
  const hint = [
    '重力越强，队友越靠近中心。达到 75 后，四人会绕中间的队员公转。',
    '演奏达到 50 开始合拍，75 后灯光和观众一起踩点。多排练还能压住离谱值。',
    '离谱达到 50 就会高弹跳，75 后四人撞墙反弹。重力也到 75 会变成高速公转。'
  ]
  // [actor, effect, headline, live commentary, bonus, weight]. No immediate duplicates.
  function pool(key) {
    let [g,m,c]=state.stats
    if(band.team().signature!=='01234'){
      // Every performer can lead the rehearsal, including guests who took a stage slot.
      const stories=[
        ['素世给每个人留了一把椅子。拍合照时，她们只坐了两把。','素世把贝斯往前推了半拍，大家居然追上了。','素世第三次说没事时，音箱开始自动回复。'],
        ['立希举起鼓棒。大家齐刷刷地往她身边靠了一步。','立希用鼓棒敲了四下，台下也跟着数了起来。','立希刚说别踩那个，底鼓已经弹起来了。'],
        ['灯写下「再近一点」，大家挤过来看她的笔记。','灯念完第一段诗，最后一个字落在了正拍上。','灯把失重写进歌词，舞台当真了。'],
        ['乐奈挤到最中间问了一句，谁带了芭菲？','乐奈又加了四小节。其他人只好把谱子翻回去。','乐奈试了一下脚边的踏板。天花板离她近了很多。'],
        ['爱音说镜头不够广。五个人一起往中间挪。','爱音头一次没有抢拍，庆祝时又抢了一拍。','爱音把舞台升降当成了自拍倒计时。'],
        ['睦小声问大家要不要黄瓜。五个人凑近了才听清。','睦没说话，吉他把最后一段和声悄悄补齐了。','睦试了一下滑音。舞台也跟着往旁边滑了一下。'],
        ['祥子把谱架摆成半圆，所有人都能看见她的手势了。','祥子指尖落下，五个人跟着低音重新进拍。','祥子挥手示意升幕。升起来的却是地板。'],
        ['初华把一枚星星贴在话筒上，大家轮流过来许愿。','初华在最高音前留了一拍，五个声部一起接上了。','初华想看星空。灯光师把整座天花板往上移了。'],
        ['海铃看了一眼表。大家在三秒内完成了集合。','海铃弹了四个低音，刚好够大家把速度找回来。','海铃想提前下班，节拍器直接跳到了明天。'],
        ['若麦打开前置镜头，直播画面被五张脸填满了。','若麦补了一记军鼓，弹幕也开始按节拍刷新。','若麦把镜头转了九十度，重力跟着换了方向。']
      ]
      const index=['close','play','wild'].indexOf(key)
      const fx=[['heart','heart','verse','heart','photo','heart','heart','stars','heart','photo'],
        ['solo','beat','verse','solo','beat','solo','perfect','stars','solo','beat'],
        ['echo','guard','verse','leap','flash','leap','guard','stars','leap','phone']][index]
      const leaders=['素世','立希','灯','乐奈','爱音','睦','祥子','初华','海铃','若麦']
      return band.run.lineup.map(i=>[i,fx[i],leaders[i]+['的集合信号','领奏','的意外操作'][index],stories[i][index],
        [[3,1,2],[1,3,1],[1,1,4]][index],band.run.step===1&&[band.current().a,band.current().b].includes(i)?5:2])
    }
    const lists={
      close:[
        [4,'photo','爱音的超广角','千早爱音喊大家靠近点。照片拍完了，人还在往里挤。',[1,2,3],3],
        [2,'heart','一辈子的邀请','高松灯刚说完“一辈子”，话筒旁边已经站满了人。',[6,1,0],g>=50?5:2],
        [0,'heart','素世的距离感','长崎素世说不用特地等。千早爱音已经挪过来了。',[3,2,2],3],
        [1,'guard','立希的警戒线','椎名立希敲了两下鼓。千早爱音停在了麦克风外三步。',[0,6,1],2],
        [3,'photo','合照多了一只猫','要乐奈刚说没兴趣，快门响时却站在最前面。',[3,0,5],2]
      ],
      play:[
        [1,'beat','四拍预备','椎名立希数了四拍，台下的荧光棒也跟上了。',[0,4,0],4],
        [3,'solo','乐奈临时加了一段','要乐奈多弹了八小节。椎名立希居然全接住了。',[1,3,4],c>=50?5:2],
        [2,'verse','从朗诵开始','高松灯翻开笔记本。这一次，大家等她念完才进拍。',[6,1,0],3],
        [4,'beat','爱音终于没抢拍','千早爱音提前庆祝，下一小节又早了半拍。',[3,2,2],2],
        [0,'solo','贝斯独奏申请','长崎素世刚弹完第一句，要乐奈已经开始和声。',[2,3,1],2]
      ],
      wild:[
        [4,'flash','爱音按错了键','千早爱音想开美颜，结果打开了舞台弹射开关。',[0,0,5],4],
        [3,'leap','有趣的地板','要乐奈试跳了一下。现在整块舞台都在回弹。',[1,2,4],3],
        [1,'guard','别碰效果器！','椎名立希话音刚落，千早爱音又踩了一脚。',[0,3,2],2],
        [0,'echo','再问就不礼貌了','长崎素世连续说了三次“没事”。音箱信了，开始循环播放。',[4,0,2],3],
        [2,'verse','灯的宇宙诗','高松灯念到失重的那行，大家的脚就离开了地面。',[3,1,5],c>=50?5:1]
      ]
    }
    if(m>=50)lists.play.push([2,'perfect','这次真的齐了','高松灯抬头的瞬间，五个人落在同一拍上。',[3,6,-3],6])
    if(!state.left){
      lists.close.push([5,'heart','最后一排的两张票','若叶睦往丰川祥子身边挪了挪，给出口留出一条路。',[2,3,0],2])
      lists.wild.push([6,'phone','来电显示 · 丰川祥子','丰川祥子在台下接起电话。电话那头是台上的千早爱音。',[2,1,2],3])
    }
    if(g>=75)lists.wild.push([2,'stars','天文社紧急成立','高松灯数了三遍，确认绕着自己转的是四名队友。',[1,4,4],7])
    return lists[key]
  }
  const specials={
    talk:[0,'peace','把曲目单递给祥子','长崎素世提前说了《春日影》的事。丰川祥子接过曲目单，留在了台下。'],
    phone:[6,'phone','拨通了客服电话','丰川祥子接了电话。你们隔着几十个像素，礼貌地互道了晚安。'],
    mask:[9,'mask','谁拿走了面具','祐天寺若麦把面具递给千早爱音。下一步请若麦开播试试。'],
    solo:[3,'solo','备用吉他在哪','要乐奈藏了一把备用吉他。收走第一把，她立刻换了第二把。'],
    repair:[1,'beat','鼓组已重新着陆','椎名立希关掉了反重力开关，先把最后一段重来一遍。'],
    riot:[4,'chaos','物理引擎已下班','千早爱音按下了继续发疯。除了高松灯，台上台下都离开了地面。'],
    spring:[0,'spring','为什么要演奏《春日影》？！','要乐奈拨响前奏。丰川祥子往出口冲，若叶睦紧跟了上去。'],
    ice:[3,'ice','抹茶芭菲诱捕计划','要乐奈一秒锁定芭菲。千早爱音负责替她看住吉他。'],
    stone:[2,'stone','高松灯的宝物','高松灯举起一块小石头。椎名立希特地给它配了四拍。'],
    green:[5,'green','若叶睦的安可','若叶睦带来一根黄瓜。台下喊安可，于是又来了一捆。'],
  }
  const actions={
    coda:['全员合演',[12,12,12]],talk:['提前沟通',[12,4,-12]],phone:['客服电话',[1,0,13]],mask:['舞台面具',[0,3,13]],solo:['收走吉他',[0,5,18]],
    repair:['修复舞台',[-30,6,-44]],riot:['继续发疯',[0,0,0]],
    close:['靠近点',[21,1,1]], play:['合奏',[1,22,-7]], wild:['整活',[1,-3,25]],
    ice:['抹茶芭菲',[-17,12,-26]], stone:['小石头',[13,12,-12]], green:['黄瓜',[4,0,19]],
    spring:['春日影',[-18,10,23]]
  }
  const invites=[
    ['低音校准','素世把五线谱倒过来读了一遍，指出了那个反复弹错的低音。','beat',[8,14,-6]],
    ['隔空数拍','立希在台下敲了四下栏杆，台上的五个人同时进拍。','beat',[-2,19,-9]],
    ['写给台上的诗','灯举起刚写好的诗。台上的人把最后一句唱了两遍。','verse',[18,5,0]],
    ['加演申请','乐奈从台下递来一张只有独奏的谱子。五个人决定一起弹。','solo',[2,11,12]],
    ['第六个机位','爱音从台下找到了最佳角度，五个人终于都装进了画面。','photo',[12,0,10]],
    ['无声的提示','睦举起一根黄瓜当指挥棒。五个人居然都看懂了。','green',[9,4,11]],
    ['临时指挥','祥子在台下轻轻抬手，五个人把尾音停在了同一拍。','perfect',[6,16,-8]],
    ['星空返场','初华熄掉一排灯，台上多出了一片星空。','stars',[18,7,2]],
    ['两分钟的节拍器','海铃只留两分钟。下一步试试合奏。','beat',[-5,23,-14]],
    ['台下开播','若麦把镜头对准舞台。下一步试试整活。','phone',[6,-1,22]]
  ]
  for(let i=0;i<10;i++){
    actions[keys[i]]=[names[i],invites[i][3]]
    specials[keys[i]]=[i,invites[i][2],invites[i][0],invites[i][1]]
  }
  for(const [i,label] of [[7,'星光和声'],[8,'低音校时'],[9,'现场开播']])actions[keys[i]][0]=label
  actions.feature=['特别排练',[9,9,9]]
  const features={
    'Ave Mujica':['假面剧','第一幕 · 谁在操纵谁',6,5,'祥子把手悬在琴键上方。睦先拨响了弦，台上的人偶第一次抢在指令前动了。','mask'],
    '引力超标':['双主唱','同一个呼吸',2,7,'灯留下半句未唱完的诗，初华接住尾音。两个人在下一拍同时吸气。','stars'],
    '吉他有点多':['轮奏','错了一根弦',3,4,'乐奈只弹奇数拍，爱音负责偶数拍。两个人终于弹完了同一段独奏。','solo'],
    '准点下班':['抢拍赛','最后一分钟',8,1,'海铃把表放在军鼓上。立希每敲一下，秒针就走快一格。','beat'],
    '鼓手去哪了':['跺脚','地板打击乐',null,null,'', 'beat'],
    '限定编成':['换位','交换谱架',null,null,'','heart']
  }
  function feature(){
    const t=band.team(),spring=['MyGO!!!!!','CRYCHIC'].includes(t.title)
    if(spring)return {key:'spring',label:'春日影'}
    const [label,title,a,b,body,fx]=features[t.title]
    const first=a??t.order[4],second=b??t.order[3]
    return {key:'feature',label,title,actor:first,other:second,fx,body:body||(label==='跺脚'?names[first]+'和'+names[second]+'把地板当成了底鼓，观众席也一起震了起来。':names[first]+'和'+names[second]+'互换了谱架。两人第一次听清了对方那一行和声。')}
  }
  const responses=[
    [8,'一把贝斯，两种答案','素世在台下哼出旧的低音线。海铃没有照弹，反手给她配了一条和声。'],
    [9,'鼓棒交接','立希举起两根筷子打拍子。若麦把鼓棒抛给她一根，两人一人敲一拍。'],
    [7,'最后一行留给你','灯念完前半句就放下了纸。初华没看过后半句，却接上了同一个尾音。'],
    [5,'隔空对弦','乐奈在台下拨了一根空弦。睦调了半圈旋钮，两道声音合成了一道。'],
    [6,'不在台本里','爱音递上一张临时写的结束语。祥子读完，把最后一个感叹号换成了休止符。'],
    [3,'一根黄瓜的报价','睦举起一根黄瓜点歌。乐奈摇摇头，又指了指旁边的芭菲。'],
    [2,'无人催促的前奏','祥子在栏杆上无声地弹了四拍。灯等她弹完，才开口唱第一句。'],
    [6,'台下的和声','初华在台下哼起和声。祥子把右手的旋律让给她，自己只弹左手。'],
    [1,'精确到最后一秒','海铃倒数到一，立希用一声镲响替她喊了零。'],
    [4,'两台手机','若麦想拍舞台，爱音却在拍她。两块屏幕里套着无数个小小的舞台。']
  ]
  function response(i){return hasPartner(i)?responses[i]:null}
  function hasPartner(i){return i>=0&&band.run.lineup.includes(responses[i][0])}
  function guests(){
    return keys.flatMap((k,i)=>band.run.lineup.includes(i)||state.left&&(i===5||i===6)||state.visitor===i?[]:[[k,names[i],response(i)?names[responses[i][0]]+' · '+responses[i][1]:invites[i][1]]])
  }
  function allowed(key){
    if(state.early||!Object.hasOwn(actions,key)||state.turn>=limit||tour?.run.pending)return false
    const id=keys.indexOf(key)
    if(id>=0){
      if(state.left&&(id===5||id===6))return false
      if(band.run.lineup.includes(id))return id>=7
      return state.visitor!==id
    }
    if(key==='spring'&&(state.spring||feature().key!=='spring'))return false
    if(key==='feature'&&(feature().key!=='feature'||state.features.includes(band.team().signature)))return false
    if(key==='solo'&&!band.run.lineup.includes(3))return false
    if(key==='talk'&&band.team().signature!=='01234')return false
    if(key==='coda'&&(band.team().bonds<2||band.team().mastered))return false
    if(key==='talk'&&(state.spring||state.prepared))return false
    if(state.left&&['green','phone'].includes(key))return false
    if(key==='repair'&&state.stats[2]<75)return false
    if(key==='riot'&&(state.stats[2]!==100||state.riot))return false
    return true
  }
  // A high stat is harder to raise. Pair rewards also obey the cap, including at 99.
  function rotates(key){
    const last=[key,state.history.at(-1)?.key,state.history.at(-2)?.key]
    return ['close','play','wild'].every(k=>last.includes(k))
  }
  function preview(key,bonus){
    const id=keys.indexOf(key)
    if(!bonus)bonus=id>=0&&!band.run.lineup.includes(id)&&response(id)&&!(key==='nyamu'&&state.chain?.key==='mask')?[2,2,2]:[0,0,0]
    const repeat=state.history.at(-1)?.key===key
    const p=band.current(),duet=band.run.step===1&&p.steps[1]===key
    return actions[key][1].map((v,i)=>{
      const raw=(v>0&&repeat?v*.75:v)+bonus[i]
      const n=state.stats[i],high=n>=85?2:n>=60?1:0
      const rate=long?[.43,.32,.23][high]:[.90,.79,.65][high]
      const cap=long?[10,7,5][high]:[15,13,10][high]
      let change=raw>0?Math.max(1,Math.round(raw*rate)):Math.round(raw*(long?.52:.8))
      if(key==='wild'&&i===1)change=Math.min(change,long?-1:-2)
      if(key==='repair')change=v
      if(duet)change+=p.color===i?3:2
      if(rotates(key))change+=long?1:3
      return Math.max(-n,Math.min(100-n,cap,change))
    })
  }
  function roll(key,preferred){
    const last=state.history.at(-1),events=pool(key)
    const chosen=events.find(e=>e[0]===preferred)
    if(chosen)return chosen
    const list=events.filter(v=>v[2]!==last?.title)
    let r=random()*list.reduce((a,v)=>a+v[5],0)
    return list.find(v=>(r-=v[5])<0)||list.at(-1)
  }
  function secretFor(key){
    if(!state.chain||state.chain.key!==key)return null
    if(key==='green')return {id:7,actor:5,title:'蔬菜乐队出道'}
    const egg=extras.find(e=>e.key===key&&e.actor!=null)
    return egg&&band.run.lineup.includes(egg.actor)&&(key==='phone'||state.chain.streak>=2)?egg:null
  }
  function act(key,preferred=-1){
    if(!allowed(key))return null
    const old=state.chain,secret=secretFor(key)
    const team=band.team(),has=i=>team.order.includes(i),lead=team.order[2]
    const extra=key==='feature'?feature():null
    const id=keys.indexOf(key),invited=id>=0&&!has(id)
    let item=extra?[extra.actor,extra.fx,extra.title,extra.body]:key==='coda'?[lead,'coda',team.finale,team.story]:specials[key]||roll(key,preferred)
    const variant=team.signature!=='01234'
    if(variant){
      const principal=team.order[4]
      if(key==='ice')item=[3,'ice','今天也有抹茶','乐奈闻到了抹茶味。等大家回过头，芭菲已经少了一半。']
      if(key==='riot')item=[principal,'chaos','物理引擎已下班',names[principal]+'按下了开关。除了'+names[lead]+'，所有在场的人都飞了起来。']
      if(key==='repair')item=[lead,'beat','舞台恢复供电',names[lead]+'找到了开关，五个人平稳着陆。']
      if(key==='mask')item=[9,'mask','假面交接','若麦把面具交给了'+names[principal]+'。下一步开播试试。']
      if(key==='stone')item=[2,'stone','一枚星石','灯把石头举给大家看。棱角刚好反射出五束光。']
    }
    if(id>=0){
      if(invited)item=specials[key]
      else if(id===7)item=[7,'stars','星光和声','初华拉长了一个尾音，台上的星光跟着亮了一整小节。']
      else if(id===8)item=[8,'beat','低音校时','海铃用贝斯敲出四拍。下一步试试合奏。']
      else item=[9,'phone','现场开播','若麦把手机架在鼓边，每一记重拍都让画面晃一下。']
    }
    if(key==='spring'&&team.title==='CRYCHIC'){
      item=[2,'stay','五个人的春日影','灯望向祥子。这次五个人一起把最后一小节唱完了。',[18,6,-21]]
    }else if(key==='spring'&&state.prepared){
      item=[0,'stay','两张没被退回的票','长崎素世抬头看向台下。丰川祥子和若叶睦都留到了最后一小节。',[28,6,-32]]
    }else if(key==='spring'&&state.stats[1]<=20){
      item=[3,'miss','技术性避免事故','要乐奈弹了四小节，丰川祥子没有听出来。椎名立希决定从头教起。',[13,-4,7]]
    }else if(key==='nyamu'&&old?.key==='mask'){
      item=[9,'glitch','面具识别失败','祐天寺若麦给千早爱音打了码。镜头却自动追踪起了鼓组。',[1,2,15]]
    }else if(has(2)&&has(3)&&(key==='ice'&&old?.key==='stone'||key==='stone'&&old?.key==='ice')){
      item=[3,'duet','石头和芭菲的二重奏','高松灯捧着石头，要乐奈捧着芭菲。两个人居然同时进拍。',[10,12,0]]
    }else if(key==='green'&&old?.key==='green'){
      item=[5,'veggie','Ave Cucumis','若叶睦送来的五根黄瓜排成一队。长崎素世让出了独奏。',[0,5,12]]
    }else if(key==='wild'&&old?.key==='nyamu'){
      item=[4,'flash','直播事故已存档','祐天寺若麦还没关直播，千早爱音已经飞过镜头两次。',[0,3,9]]
    }else if(key==='play'&&old?.key==='umiri'){
      item=[1,'perfect','两分钟的奇迹','八幡海铃留下的节拍器还在响。椎名立希一拍都没放过。',[3,10,0]]
    }
    if(variant&&item[1]==='glitch')item=[9,'glitch','面具识别失败','若麦刚打开直播，镜头就把面具认成了第六位成员。',[1,2,15]]
    if(variant&&item[1]==='flash'&&old?.key==='nyamu'&&has(9))item=[9,'flash','直播事故已存档','若麦没关直播，五个人的失重瞬间已经被剪成了循环播放。',[0,3,9]]
    if(variant&&item[1]==='perfect'&&old?.key==='umiri'&&has(8))item=[8,'perfect','两分钟的奇迹','海铃留下的节拍还在响，最后一个和弦刚好压在两分钟的终点。',[3,10,0]]
    if(variant&&item[1]==='veggie')item=[5,'veggie','Ave Cucumis','睦低头看了看琴弦，五根黄瓜已经排好队了。',[0,5,12]]
    if(key==='ice'&&!has(3))item=[lead,'heart','后台甜点',names[lead]+'把芭菲分成了五份，大家坐下来歇了一小会儿。']
    if(key==='stone'&&!has(2))item=[lead,'stars','反光的小石头',names[lead]+'把石头放在追光灯下，墙上亮起一片星光。']
    if(key==='mask'&&!has(9))item=[team.order[4],'mask','面具试镜',names[team.order[4]]+'试戴了面具。下一步请若麦来拍摄。']
    if(item[1]==='flash'&&old?.key==='nyamu'&&!has(9))item=[lead,'flash','直播回放',names[lead]+'还在看若麦留下的回放，脚下又弹了一次。',[0,3,9]]
    if(item[1]==='perfect'&&old?.key==='umiri'&&!has(8))item=[lead,'perfect','节拍还在','海铃留下的节拍器还在响，五人踩准了最后一拍。',[3,10,0]]
    const answer=invited&&item===specials[key]&&response(id)
    if(answer)item=[id,item[1],answer[1],answer[2],[2,2,2]]
    const [actor,fx,title,body,bonus=[0,0,0]]=item
    const before=state.stats.slice()
    const delta=preview(key,bonus)
    state.stats=before.map((a,i)=>a+delta[i])
    state.turn++
    if(key==='spring'){state.spring=fx;state.left=fx==='spring'}
    if(key==='talk')state.prepared=true
    if(key==='riot')state.riot=true
    if(state.stats[2]<100||key==='spring')state.riot=false
    state.visitor=invited?id:null
    if(invited&&!state.guests.includes(key))state.guests.push(key)
    if(extra)state.features.push(team.signature)
    if(['ice','green','stone'].includes(key))state.items.push(key)
    const event={key,actor,fx,title,body,before,delta,turn:state.turn,rotation:rotates(key)}
    event.streak=old?.key===key?old.streak+1:1
    if(secret){
      state.early=true;state.secret=secret.id
      if(secret.id!==7)Object.assign(event,{actor:secret.actor,title:secret.title,body:secret.body,fx:'secret'})
    }
    if(secret?.id===7){
      event.cucumis=true;state.early=true
      event.body='若叶睦把五根黄瓜送上台。十个人站在台下，谁也没敢先鼓掌。'
    }
    if(key==='spring'&&old?.key==='ice')event.snack=true
    if(answer)event.interaction={a:id,b:answer[0],color:id%3}
    if(extra)event.interaction={a:actor,b:extra.other,color:2}
    state.chain=event
    state.history.push(event)
    band.after(event)
    return event
  }
  const endings=[
    ['少女乐队行星系','四颗行星高速公转，每一圈都踩准了鼓点。高松灯申请给它们取名。'],
    ['引力逃逸失败','爱音、素世、立希和乐奈飞了九圈，最后还是回到灯身边。'],
    ['弹射式安可','离地三米，误差零拍。椎名立希和鼓组同时撞上了天花板。'],
    ['物理意义上的一辈子','每个人都离高松灯很近。舞台使用面积缩小了一大半。'],
    ['不太对劲的屏保','千早爱音撞到了屏幕的角。全场起立欢呼。'],
    ['五人的满分现场','谢幕时，观众的掌声和最后一声鼓点刚好重合。'],
    ['出口旁的两个空位','曲目单上多了一首歌。长崎素世把两张票收回了包里。'],
    ['蔬菜乐队出道','安可曲由五根黄瓜出演。若叶睦是唯一拿到全勤奖的人。'],
    ['跨团临时会议','三位不同的嘉宾都来助过阵。演出表还在加页。'],
    ['有点歪的合照','快门按下的瞬间，要乐奈眨了眼。千早爱音还是把照片留下了。']
  ]
  if(tour)endings.push(...tour.prizes)
  function ending(){
    if(state.early)return state.secret===7?{id:7,title:endings[7][0],body:endings[7][1]}:extras[state.secret-18]
    if(state.spring==='stay'&&!tour)return {id:16,title:'同一首歌，同一排座位',body:state.history.find(e=>e.fx==='stay').body}
    if(state.spring==='miss'&&!tour)return {id:17,title:'技术性避免事故',body:state.history.find(e=>e.fx==='miss').body}
    if(tour){
      const end=tour.ending(),last=tour.run.shows.at(-1)?.team
      if(last&&last.signature!=='01234')end.body=last.title+' 在'+last.venue+'演完最后一首。'+(last.mastered?'谢幕时，五人又奏响了《'+last.finale+'》的旋律。':'台下的荧光棒还在跟着最后四拍晃动。')
      return end
    }
    const [g,m,c]=state.stats.map(v=>v>=75)
    const id=g&&m&&c?0:g&&c?1:m&&c?2:
      state.guests.length>=3?8:g?3:c?4:m?5:state.left?6:9
    const team=band.team()
    const body=team.signature!=='01234'&&![6,7,8].includes(id)?team.title+' 在'+team.venue+'谢幕。'+(team.mastered?team.story:'五人合影里，最中间的是'+names[team.order[2]]+'。'):endings[id][1]
    return {id,title:endings[id][0],body}
  }
  function results(){
    const basic=ending(),team=band.team()
    const special=extras.find(e=>e.key===team.title)
    return !state.early&&team.mastered&&special?[special,basic]:[basic]
  }
  return {extras,results,secretFor,state,band,tour,feature,guests,limit,keys,names,labels,hint,actions,allowed,act,preview,status,ending,endings,tier}
}
if(typeof module!=='undefined')module.exports=createBand
