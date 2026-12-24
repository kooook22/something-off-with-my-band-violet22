const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const make=require('./game.js')
const {concertTiming}=require('./tour.js')
const motion=require('./motion.js')({})
const makePose=()=>[122,262,192,332,48,97,185].map(x=>({x,y:101,jump:0}))
const sample=(t,stats,near=false)=>{
 const p=makePose()
 if(near){p[2].x=40;p[2].y=60}
 motion.walk(p,t,{stats,age:10,focus:1})
 return p
}
for(const stats of [[34,43,94],[91,32,40],[99,98,93]]){
 let crossed=false
 for(let i=0;i<720;i++){
   let t=i/60,a=sample(t,stats),b=sample(t,stats,true)
   assert.equal(a[2].x,192);assert.ok(!a[2].air)
   for(let k of [0,1,3,4]){
     assert.ok(a[k].air)
     assert.deepEqual(a[k],b[k],'other performers cannot displace a flyer')
     assert.ok(a[k].x>=(k===1?26:21)&&a[k].x<=(k===1?358:352)&&a[k].y>=42&&a[k].y<=144)
     for(let j of [0,1,2,3,4])if(j!==k&&Math.hypot(a[k].x-a[j].x,a[k].y-a[j].y)<9)crossed=true
   }
 }
 if(stats[0]<75)assert.ok(crossed,'in-flight intersections are allowed')
}
assert.equal(sample(3,[62,87,51])[1].x,262)
for(let round=0;round<3;round++)for(let song=0;song<7;song++){
 const clock=concertTiming(round,song,'Ave Mujica')
 assert.equal(clock.hit(1,0),'')
 assert.equal(clock.duration,[18,24,30][round])
 assert.equal(new Set(clock.notes.map(n=>n.lane)).size,4)
 for(const note of clock.notes)assert.equal(clock.hit(note.at,note.lane),'perfect')
 assert.equal(clock.summary().best,clock.notes.length)
 const miss=concertTiming(round,song)
 assert.equal(miss.hit(2.1,miss.notes[0].lane),'good')
 assert.equal(miss.hit(2.1,miss.notes[0].lane),'stray')
 miss.update(31);assert.equal(miss.summary().miss,miss.notes.length-1)
}
let n=124
const r=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
const pick=list=>list[Math.floor(r()*list.length)]
const songs=new Set(),duos=new Set(),endings=new Set()
for(let i=0;i<15000;i++){
 const g=make(r,true),t=g.tour,run=t.run
 for(let j=0;j<21;j++){
   assert.equal(run.day,1+Math.floor(j/3))
   assert.equal(new Set(run.offers).size,2)
   if(g.state.left&&run.step!==2)assert.ok(!t.current().steps.includes('green'))
   if(j%3===0&&r()<.72){
     const ids=g.names.map((_,i)=>i).filter(i=>!g.state.left||![5,6].includes(i)),team=[]
     while(team.length<5)team.push(ids.splice(Math.floor(r()*ids.length),1)[0])
     assert.ok(t.select(team))
   }
   if(j%3===0&&r()<.5)assert.ok(t.choose(1))
   assert.ok(run.lineup.includes(t.current().a)&&run.lineup.includes(t.current().b))
   if(j===6)assert.ok(Math.max(...g.state.stats)<100)
   const keys=Object.keys(g.actions).filter(g.allowed)
   const plan=t.current().steps[run.step]
   if(j%3===0)assert.ok(keys.includes(plan))
   const ev=g.act(plan&&keys.includes(plan)&&r()<.76?plan:pick(keys))
   assert.ok(ev)
   if(ev.duo){
     duos.add(ev.duo.id);if(run.day===1+Math.floor(j/3))assert.ok(!t.choose(1))
     if(g.state.left)assert.ok(![ev.duo.a,ev.duo.b].includes(5)&&![ev.duo.a,ev.duo.b].includes(6))
   }
   if(g.state.early){assert.ok([7,26,27,28,29].includes(g.ending().id));assert.ok(!run.pending);break}
   assert.equal(run.pending,[9,15,21].includes(j+1))
   if(run.pending){
     assert.ok(!g.act('close'))
     const open=t.songs.filter(s=>t.evaluate(s.id).open&&!t.evaluate(s.id).used)
     assert.ok(open.length)
     const song=pick(open);songs.add(song.id)
     const len=t.prepare(song.id).notes.length
     const perfect=Math.floor(len*pick([0,.55,.8,1,1]))
     assert.ok(t.complete(song.id,{perfect,good:0,best:perfect,strays:0}))
     assert.ok(!t.complete(song.id,4))
   }
 }
 if(g.state.early)continue
 assert.equal(run.shows.length,3);assert.equal(new Set(run.shows.map(s=>s.trackKey)).size,3)
 assert.equal(run.duos.length,new Set(run.duos).size)
 assert.ok(t.total()<=9)
 endings.add(g.ending().id)
}
console.log('15,000 tours,',songs.size,'songs,',duos.size,'pairs,',endings.size,'endings',Array.from(endings))
assert.equal(songs.size,7);assert.equal(duos.size,45);assert.equal(endings.size,6)
async function qa(){
 const b=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
 try{
   const p=await b.newPage()
   p.setDefaultTimeout(6000)
   const errors=[]
   p.on('pageerror',e=>errors.push(String(e)))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(()=>{let n=786;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)})
   await p.goto(pathToFileURL(resolve('七日巡演.html')).href)
   const shot=name=>p.screenshot({path:'preview/'+name+'.png'})
   const click=sel=>p.locator(sel).click()
   const go=async k=>{
     if(['green','ice','stone','mask'].includes(k)){await click('[data-act="bag"]');await click('[data-choose="'+k+'"]')}
     else if(['nyamu','umiri','uika'].includes(k)){await click('[data-act="call"]');await click('[data-choose="'+k+'"]')}
     else await click('[data-act="'+k+'"]')
     assert.equal(await p.evaluate(()=>ev.key),k)
   }
   for(let [width,height] of [[1366,768],[1280,720],[1024,640],[1024,600],[1440,900],[1536,864],[1920,1080],[768,1024],[390,844],[320,568],[375,667],[667,375],[844,390]]){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(90)
     const size=await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight, ...[...document.querySelectorAll('#keys button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)])
     assert.deepEqual(size,[width,height],'layout '+width+'x'+height+' measured '+size)
     if([1366,1024,390,320,844].includes(width))await shot('tour'+width)
   }
   await p.setViewportSize({width:1200,height:856})
   await click('#partners');await shot('pick');await click('[data-choose="1"]')
   assert.equal(await p.evaluate(()=>game.tour.run.pick),1)
   for(let i=0;i<21;i++){
     const k=await p.evaluate(()=>game.tour.current().steps[game.tour.run.step]||'wild')
     await go(k)
     if(i===1){await p.waitForTimeout(900);await shot('pair')}
     await p.evaluate(()=>{trigger-=6})
     await p.waitForFunction(()=>!busy)
     if(![8,14,20].includes(i))continue
     await click('#perform');await shot('setlist'+i)
     const id=await p.evaluate(()=>game.tour.songs.find(song=>{const e=game.tour.evaluate(song.id);return e.open&&!e.used}).id)
     await click('[data-choose="'+id+'"]')
     await p.waitForFunction(()=>!!live)
     if(i===8){
       await click('#pause');const now=await p.evaluate(()=>time())
       await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>time()),now)
       await click('#continue')
       const notes=await p.evaluate(()=>live.timing.notes.slice(0,4).map(n=>[n.at,n.lane]))
       for(const [at,lane] of notes){
         await p.waitForFunction(at=>live&&live.age>at-.055,at)
         if(at<3)await p.keyboard.press('dfjk'[lane])
         else await click('[data-lane="'+lane+'"]')
         if(at===2.5)await shot('concert')
       }
       await p.evaluate(()=>{live.start-=31})
       await p.waitForFunction(()=>!live)
       assert.equal(await p.evaluate(()=>game.tour.run.shows[0].hits),4)
     }else{
       await shot('concert'+i);await p.evaluate(()=>{live.start-=31});await p.waitForFunction(()=>!live)
     }
     if(i===8)await p.setViewportSize({width:390,height:844})
   }
   assert.ok(await p.evaluate(()=>ending&&game.tour.run.shows.length===3&&game.tour.run.duos.length===7))
   await shot('finale')
   await click('#report');await shot('summary')
   await click('[data-choose="replay"]')
   await click('#mode');await click('[data-choose="change"]')
   assert.equal(await p.evaluate(()=>game.limit),9)
   await click('#mode');await click('[data-choose="change"]')
   assert.equal(await p.evaluate(()=>game.limit),21)
   await go('spring');await p.evaluate(()=>{trigger-=7});await p.waitForFunction(()=>!busy)
   assert.ok(await p.evaluate(()=>game.state.left&&!game.allowed('green')&&game.tour.run.offers.every(id=>!game.tour.pairs[id].steps.includes('green'))))
   assert.deepEqual(errors,[])
   console.log('Tour interface, live beats, mode switching and guest departure passed')
 }finally{await b.close()}
}
qa().catch(e=>{console.error(e);process.exitCode=1})
