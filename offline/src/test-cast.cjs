const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const make=require('./game.js')
const combos=[]
const original=make(()=>0,true)
assert.equal(new Set(original.band.pairs.map(p=>[p.a,p.b].sort().join(''))).size,45)
for(let mask=0;mask<1024;mask++){
 const picks=original.names.map((_,i)=>i).filter(i=>mask&(1<<i))
 if(picks.length!==5)continue
 const g=make(()=>0,true),b=g.band
 assert.ok(b.select(picks))
 assert.deepEqual(b.team().order.slice().sort(),picks)
 assert.equal(b.available().length,10)
 const spring=['01234','01256'].includes(picks.join(''))
 assert.equal(g.allowed('spring'),spring)
 assert.equal(g.allowed('feature'),!spring)
 assert.equal(g.guests().length,5)
 assert.equal(g.allowed('talk'),picks.join('')==='01234')
 for(const [k] of g.guests()){
    const i=g.keys.indexOf(k)
    assert.ok(!picks.includes(i))
    const x=make(()=>0,true)
    x.band.select(picks)
    const ev=x.act(k)
    assert.equal(ev.actor,i)
    assert.ok(!ev.interaction||picks.includes(ev.interaction.b))
    assert.ok(!x.guests().some(row=>row[0]===k))
    assert.equal(x.act(k),null)
    x.band.select([i,...picks.slice(1)])
    assert.equal(x.state.visitor,null)
    assert.equal(x.state.chain,null)
 }
 for(const i of picks.filter(i=>i>=7)){
    const x=make(()=>0,true)
    x.band.select(picks)
    assert.equal(x.act(x.keys[i]).actor,i)
    assert.equal(x.state.guests.length,0)
 }
 for(const key of ['ice','stone','mask','close','play','wild',g.feature().key]){
    const x=make(()=>0,true);x.band.select(picks)
    const e=x.act(key)
    assert.ok(picks.includes(e.actor)||key==='spring')
    if(e.interaction)assert.ok(picks.includes(e.interaction.b))
 }
 assert.equal(new Set(b.available().map(p=>p.color)).size,3)
 assert.deepEqual(g.state.stats,[34,32,24])
 for(const p of b.available()){
   const x=make(()=>0,true)
   x.band.select(picks)
   assert.ok(x.band.request(p.id))
   x.act(p.steps[0])
   assert.equal(x.act(p.steps[1]).duo.id,p.id)
   assert.equal(x.band.team().bonds,1)
 }
 combos.push(picks)
}
assert.equal(combos.length,252)
const ave=[5,6,7,8,9],mygo=[0,1,2,3,4]
original.band.select(ave)
assert.ok(original.band.request(39));original.act('close')
original.band.select([0,5,6,7,8]);assert.equal(original.band.run.step,1)
original.band.select([0,5,6,8,9]);assert.equal(original.band.run.step,0)
original.band.select(ave);assert.equal(original.act('spring'),null);assert.ok(original.act('feature').interaction)
assert.ok(original.allowed('green'))
const exit=make(()=>0,true)
exit.act('spring')
assert.ok(!exit.band.select(ave))
assert.equal(exit.guests().length,3)
for(const key of ['sakiko','mutsumi','green','phone','talk'])assert.equal(exit.act(key),null)
const resetChain=make(()=>0,true)
resetChain.act('mask');resetChain.band.select(ave)
assert.notEqual(resetChain.act('nyamu').fx,'glitch')
assert.equal(resetChain.tour.songs[6].title,'天球のMúsica')
assert.equal(resetChain.tour.evaluate(6).open,false)
resetChain.tour.run.duos=[39,37,41]
assert.equal(resetChain.tour.evaluate(6).open,true)
for(let long of [true,false])for(let key of ['close','play','wild']){
 const times=[]
 for(let seed=1;seed<=300;seed++){
   let n=seed
   const g=make(()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32),long)
   while(g.state.turn<g.limit&&!g.state.stats.includes(100)){
     if(g.tour?.run.pending)g.tour.complete(g.tour.run.shows.length,{perfect:0,good:0,best:0,strays:0})
     assert.ok(g.act(key))
   }
   times.push(g.state.turn)
 }
 console.log(long?'tour':'quick',key,Math.min(...times),Math.max(...times))
 assert.ok(Math.min(...times)>=(long?9:5))
}
async function check(){
 const b=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
 try{
   const p=await b.newPage({viewport:{width:960,height:872}})
   p.setDefaultTimeout(5500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{let n=367;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32)})
   const shot=name=>p.screenshot({path:'preview/'+name+'.png'})
   const click=sel=>p.locator(sel).click()
   const skip=async()=>{await p.evaluate(()=>{trigger-=7});await p.waitForFunction(()=>!busy)}
   const act=async key=>{
     if(['green','stone','mask','ice'].includes(key)){await click('[data-act="bag"]');await click('[data-choose="'+key+'"]')}
     else if(['umiri','uika','nyamu'].includes(key)){await click('#partners');await click('[data-choose="step"]')}
     else await click('[data-act="'+key+'"]')
     assert.equal(await p.evaluate(()=>ev.key),key)
   }
   const set=async idx=>{
     await click('#team');await click('[data-choose="set'+idx+'"]')
     if(idx===1)await shot('lineup')
     await click('#applyTeam')
     await p.evaluate(()=>{popUntil=0})
     await p.waitForFunction(()=>!document.querySelector('.pop').getClientRects().length)
   }
   const choose=async id=>{
     await click('#partners')
     const index=await p.evaluate(id=>game.band.run.offers.indexOf(id),id)
     if(index<0)await click('summary')
     if(await p.evaluate(id=>game.band.current().id===id,id))await click('#dismiss')
     else await click('[data-choose="'+(index<0?'p'+id:index)+'"]')
     assert.equal(await p.evaluate(()=>game.band.current().id),id)
   }
   await p.goto(pathToFileURL(resolve('七日巡演.html')).href)
   const mustMatch=await p.evaluate(sets=>{
     const g=createBand(()=>.2,true)
     for(const ids of sets){
       g.band.select(ids)
       const team=g.band.team()
       for(const stats of [[34,32,24],[78,72,88]]){
         const people=stage.draw(2,Infinity,1,{team,focus:1,stats,age:4,guest:7})
         const players=people.filter(p=>p.onStage)
         if(players.length!==5||players.some(p=>!ids.includes(p.person)||p.costume!==(p.person>=5)))return ids
         if(people.filter(p=>p.air).length!==(stats[0]>75?4:0))return ids
       }
     }
     // Check guest actions and the original chase cutaway against all rosters.
     for(const ids of sets){
       const x=createBand(()=>.2,true)
       x.band.select(ids)
       for(const k of ['mask','nyamu','stone','ice','spring']){
         const ev=x.act(k==='spring'?x.feature().key:k),team=x.band.team()
         const story=ev.fx==='spring'
         const people=stage.draw(3.1,story?0:Infinity,1,{team,ev,guest:null,left:x.state.left,stats:x.state.stats,focus:1,age:story?3.1:1.1})
         if(people.filter(p=>p.onStage).map(p=>p.person).join()!==ids.join())return {ids,k}
       }
     }
     return true
   },combos)
   assert.equal(mustMatch,true)
   for(let i=0;i<2;i++){
     await click('#album');assert.equal(await p.locator('#content .line').count(),30);await click('#dismiss')
   }
   await shot('mygo')
   await set(1)
   const readCast=()=>p.evaluate(()=>poses.filter(p=>p.onStage).sort((a,b)=>a.x-b.x).map(p=>p.person))
   const order=[5,8,7,9,6]
   assert.deepEqual(await readCast(),order)
   await shot('ave-rehearsal')
   assert.equal(await p.locator('[data-act="spring"]').count(),0)
   assert.equal(await p.locator('[data-act="feature"]').textContent(),'假面剧')
   await click('[data-act="call"]')
   assert.deepEqual(await p.locator('#content [data-choose]').evaluateAll(bs=>bs.map(b=>b.dataset.choose)),['soyo','taki','tomori','raana','anon'])
   await shot('ave-guests');await click('#dismiss')
   await click('#book');await shot('songbook');await click('.powers summary');await shot('skills');await click('.powers summary')
   await click('details:not(.powers,.sync) summary')
   const picker=p.waitForEvent('filechooser')
   await click('[data-choose="load1"]')
   await (await picker).setFiles('src/cue.mp3')
   await p.waitForFunction(()=>audio.trackName('Ave Mujica#1')==='cue.mp3')
   assert.equal(await p.evaluate(()=>audio.trackName('MyGO!!!!!#1')),'')
   await click('#dismiss')
   for(const id of order){
      const location=await p.evaluate(id=>{let p=poses[id],r=stageNode.getBoundingClientRect();return [r.x+p.x*r.width/384,r.y+(p.y-20-p.jump)*r.height/216]},id)
      await p.mouse.click(...location)
      assert.equal(await p.evaluate(()=>speaking),id)
      if(id===6)await shot('actions')
      await click('[data-member="back"]')
   }
   await choose(39);await act('close');await skip();await act('play')
   await p.waitForTimeout(740);await shot('ave-duet');await skip()
   await act('play');await skip()
   await choose(41);await act('mask');await skip();await act('nyamu');await skip()
   assert.ok(await p.evaluate(()=>game.allowed('coda')&&activeTeam.bonds===2))
   await click('#coda');await click('[data-choose="go"]')
   await p.waitForTimeout(1280);await shot('ave-coda');await skip()
   assert.ok(await p.evaluate(()=>activeTeam.mastered&&!game.allowed('coda')))
   await set(0);assert.ok(await p.evaluate(()=>!activeTeam.mastered&&!game.allowed('coda')))
   await set(1);assert.ok(await p.evaluate(()=>activeTeam.mastered))
   for(const k of ['play','play','close']){await act(k);await skip()}
   await click('#perform');await click('[data-choose="1"]')
   await p.waitForTimeout(1300);await shot('ave')
   assert.ok(await p.evaluate(()=>live.timing.notes.length>0&&live.timing.notes.every(n=>audio.peaks(live.song.trackKey).some(p=>p.at===n.at))))
   assert.equal(await p.evaluate(()=>live.team.title),'Ave Mujica')
   assert.deepEqual(await readCast(),order)
   assert.ok(await p.evaluate(()=>live.team.stats.every((n,i)=>+$('[data-meter="'+i+'"] b').textContent===n)))
   await p.evaluate(()=>{live.start-=31})
   await p.waitForFunction(()=>!live)
   assert.deepEqual(await readCast(),order)
   assert.ok(await p.evaluate(()=>game.state.stats.every((n,i)=>+$('[data-meter="'+i+'"] b').textContent===n)))
   assert.ok(await p.evaluate(()=>game.tour.run.shows[0].team.mastered&&game.tour.run.shows[0].needed===55))
   await click('#book');await click('details:not(.powers,.sync) summary');await click('[data-choose="clear1"]')
   assert.equal(await p.evaluate(()=>audio.trackName('Ave Mujica#1')),'')
   await click('#dismiss')
   await set(2);await shot('crychic')
   await act('spring');await p.waitForTimeout(1300);await shot('stay');await skip()
   assert.ok(await p.evaluate(()=>game.state.spring==='stay'&&!game.state.left))
   await click('#reset');await click('[data-choose="yes"]')
   await set(1)
   for(let j=0;j<14;j++){
     if(await p.evaluate(()=>game.state.stats[2]===100))break
     if(await p.evaluate(()=>game.tour.run.pending)){
       await click('#perform');await click('[data-choose="2"]')
       await p.evaluate(()=>{live.start-=31});await p.waitForFunction(()=>!live)
     }
     await act('wild');await skip()
   }
   await click('[data-meter="2"]');await click('[data-choose="riot"]')
   await p.waitForTimeout(1000);await shot('riot')
   assert.equal(await p.evaluate(()=>poses.filter(p=>p.air).length),9)
   assert.equal(await p.evaluate(()=>poses.filter(p=>!p.air).map(p=>p.person).join()),'7')
   await skip()
   await click('#mode');await click('[data-choose="change"]');await set(1)
   assert.deepEqual(await readCast(),order)
   await act('feature');await p.waitForTimeout(790);await shot('masque');await skip()
   assert.ok(await p.isDisabled('[data-act="feature"]'))
   assert.deepEqual(errors,[])
   console.log('252 rendered teams, 2,520 pair choices, member clicks, show, post-show, coda, spring and flight passed.')
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
