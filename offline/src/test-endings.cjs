const assert=require('node:assert/strict')
const make=require('./game.js')
const {chromium}=require('playwright-core')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const teams=[[0,1,2,3,4],[5,6,7,8,9],[0,1,2,5,6],[0,1,2,6,7],[3,4,5,7,8],[0,1,2,3,8],[0,2,3,4,5],[0,2,4,5,9]]
for(const [i,ids] of teams.entries())for(const long of [false,true]){
 const g=make(()=>.2,long),b=g.band;b.select(ids)
 for(let j=0;j<2;j++){
   const p=b.available()[0]
   assert.ok(b.request(p.id))
   p.steps.forEach(k=>assert.ok(g.act(k)))
   assert.ok(g.act(j?'coda':'play'))
 }
 while(g.state.turn<g.limit){
   assert.ok(g.act('play'))
   if(b.run.pending)b.complete(b.run.shows.length,{perfect:1,good:0,strays:0,best:1})
 }
 assert.equal(g.results()[0].id,i+18)
 assert.equal(g.results().length,2)
}
for(const [i,k] of ['ice','stone','mask','phone'].entries())for(const long of [false,true]){
 const g=make(()=>0,long)
 g.band.select(teams[i<2?0:1])
 for(let j=0;j<(i===3?2:3);j++){
   assert.ok(!g.state.early);assert.ok(g.act(k))
 }
 assert.equal(g.ending().id,26+i)
 assert.equal(g.results().length,1)
 assert.equal(g.act('play'),null)
}
async function verify(){
 const b=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
 try{
   const p=await b.newPage({viewport:{width:960,height:872},hasTouch:true})
   p.setDefaultTimeout(4500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(resolve('七日巡演.html')).href)
   await p.evaluate(()=>{
     act('stone')
     trigger-=4
   })
   for(let i=0;i<2;i++){
     await p.waitForFunction(()=>!busy)
     await p.locator('[data-act="bag"]').click()
     await p.locator('[data-choose="stone"]').click()
     await p.evaluate(()=>{trigger-=5})
   }
   await p.waitForFunction(()=>ending)
   await p.locator('#album').click()
   await p.locator('[data-choose="27"]').click()
   await p.waitForSelector('#watch')
   await p.screenshot({path:'preview/replay.png'})
   await p.locator('[data-choose="back"]').click()
   await p.locator('#dismiss').click()
   await p.locator('#again').click()
   await p.evaluate((teams)=>{
     const sheet=document.createElement('canvas')
     sheet.width=384*5;sheet.height=216*6;sheet.id='proof';sheet.style.display='none';document.body.appendChild(sheet)
     const ctx=sheet.getContext('2d')
     const titles=game.endings.map(e=>e[0]).concat(['同一首歌，同一排座位','技术性避免事故'],game.extras.map(x=>x.title))
     for(let id=0;id<30;id++){
       const team=game.band.team(teams[id>=18&&id<26?id-18:id>=28?1:0])
       const age=2.2
       stage.draw(age,Infinity,42,{team,age,curtain:{id,title:titles[id],age},cucumis:id===7,focus:1,stats:[34,78,10],left:id===6})
       if(!stageNode.getContext('2d').getTransform().isIdentity)throw Error('Unbalanced canvas transform for '+id)
       ctx.drawImage(stageNode,id%5*384,Math.floor(id/5)*216,384,216)
     }
   },teams)
   require('fs').writeFileSync('preview/谢幕图鉴.png',Buffer.from(await p.evaluate(()=>$('#proof').toDataURL().split(',')[1]),'base64'))
   await p.evaluate(()=>{
     for(let j=0;j<21;j++){
       game.act('play')
       if([8,14].includes(j))game.tour.complete(game.tour.run.shows.length,{perfect:0,best:0,good:0,strays:0})
     }
     refresh();startShow(2)
   })
   await p.setViewportSize({width:390,height:844})
   await p.waitForFunction(()=>live.age>1.1);await p.screenshot({path:'preview/rhythm-mobile.png'})
   const lane=await p.evaluate(()=>live.timing.notes[0].lane)
   await p.waitForFunction(()=>live.age>1.94)
   await p.locator('[data-lane="'+lane+'"]').tap()
   assert.equal(await p.evaluate(()=>live.timing.hits()),1)
   await p.setViewportSize({width:844,height:390})
   await p.waitForTimeout(160);await p.screenshot({path:'preview/rhythm-wide.png'})
   await p.evaluate(()=>{live.start-=32})
   await p.waitForFunction(()=>ending)
   assert.deepEqual(errors,[])
   console.log('8 teams × 2 modes, 4 secrets × 2 modes, ticket replay, 30 scenes and mobile tapping passed')
 }finally{await b.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
