const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')
const createBand=require('./game.js')
let seed=237
const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
const endings=new Set(), events=new Set()
for(let i=0;i<12000;i++){
  const g=createBand(random)
  for(let j=0;j<9&&!g.state.early;j++){
    const keys=Object.keys(g.actions).filter(g.allowed),a=keys[Math.floor(random()*keys.length)]
    const wasGone=g.state.left
    const ev=g.act(a)
    events.add(ev.title)
    assert.equal(g.state.turn,j+1)
    assert.ok(g.state.stats.every(n=>n>=0&&n<=100))
    assert.ok(ev.delta.every((n,i)=>ev.before[i]+n===g.state.stats[i]))
    if(wasGone)assert.ok(![5,6].includes(ev.actor)&&!g.allowed('green')&&!g.allowed('spring'))
  }
  assert.equal(g.act('wild'),null)
  endings.add(g.ending().id)
}
console.log('Random ending IDs',Array.from(endings))
const offKey=createBand(()=>0)
for(let n=0;n<7;n++)offKey.act('wild')
assert.equal(offKey.act('spring').fx,'miss')
offKey.act('play')
assert.ok(!offKey.state.left)
endings.add(offKey.ending().id)
let mixSeed=11
const balanced=createBand(()=>((mixSeed=(Math.imul(mixSeed,1664525)+1013904223)>>>0)/2**32))
for(const key of 'play wild close play wild close play wild close'.split(' '))balanced.act(key)
assert.equal(balanced.ending().id,0)
endings.add(balanced.ending().id)
for(const id of [0,1,2,3,4,5,6,7,8,9,16,17])assert.ok(endings.has(id))
console.log('12000 runs:',endings.size,'endings,',events.size,'events')
const qa=async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 page.setDefaultTimeout(8500)
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{let a=124; Math.random=()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296)})
 await page.goto(pathToFileURL(path.resolve('三日排练.html')).href)
 const shot=async name=>{await page.screenshot({path:'preview/'+name+'.png'})}
 const click=id=>page.locator(id).click()
 const act=async key=>{await click('[data-act="'+key+'"]')}
 const wait=()=>page.waitForFunction(()=>!busy)
 const tab=async (w,h)=>{await page.setViewportSize({width:w,height:h});await page.waitForTimeout(120)}
 const record=async (w,h)=>{
   await tab(w,h)
   let size=await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight, ...[...document.querySelectorAll('#keys button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)])
   assert.deepEqual(size,[w,h],'layout '+w+'x'+h+' measured '+size)
   if([1366,390,320,844].includes(w))await shot(String(w))
 }
 await page.waitForFunction(()=>typeof poses!=='undefined'&&poses.length===7)
 for(let [w,h] of [[1366,768],[1280,720],[1024,640],[1024,600],[1440,900],[1536,864],[1920,1080],[768,1024],[390,844],[320,568],[375,667],[667,375],[844,390]])await record(w,h)
 await tab(1280,800)
 const evalPose=await page.evaluate(()=>{
  for(let seed=1;seed<=100;seed++){
    const hit=seed*.293
    const poses=dt=>stage.evaluate(hit+dt,hit,seed)
    for(let dt of [-.1,0,.4,.85,1.4,2.3,2.85,4.47]){
     const [s,t,l,r,a]=poses(dt)
     if(!(a.x<s.x&&s.x<l.x&&l.x<t.x&&t.x<r.x&&l.x===192&&t.x===262&&!t.walk&&!l.walk))return 'order'
    }
    if(!poses(.37)[6].run||poses(.75)[5].run||!poses(.77)[5].run||!poses(1.25)[6].gone||poses(1.3)[5].gone||!poses(2.14)[5].gone)return 'chase'
  }
  return 'ok'
 })
 assert.equal(evalPose,'ok')
 const tap=async i=>{
   let xy=await page.evaluate(i=>{const p=poses[i],r=stageNode.getBoundingClientRect();return [r.left+r.width*p.x/384,r.top+r.height*(p.y-20-Math.max(0,p.jump))/216]},i)
   await page.mouse.click(...xy)
 }
 await tap(0);await tap(0);await tap(0)
 assert.equal(await page.evaluate(()=>game.state.taps),3)
 await click('[data-member="back"]')
 await click('[data-meter="0"]')
 assert.equal(await page.evaluate(()=>paused),true)
 await click('#dismiss')
 await click('#pause')
 const t=await page.evaluate(()=>time());await page.waitForTimeout(110)
 assert.equal(t,await page.evaluate(()=>time()))
 await click('#continue');await click('#mute');await click('#mute')
 await click('#help')
 await page.setInputFiles('#music','src/cue.mp3')
 await page.waitForFunction(()=>localTitle==='cue.mp3')
 await click('[data-choose="clear"]')
 await click('#dismiss')
 for(let i=0;i<5;i++){
   await act('wild');await wait()
 }
 await page.waitForTimeout(975);await shot('bounce')
 assert.ok(await page.evaluate(()=>poses[0].air&&poses[4].air&&poses[3].air&&poses[2].x===192&&poses[1].air))
 await act('spring')
 await page.waitForFunction(()=>time()-trigger>1.33)
 await shot('chase')
 await page.waitForFunction(()=>time()-trigger>3.55)
 await shot('soyo')
 await wait()
 assert.ok(await page.evaluate(()=>poses[5].gone&&poses[6].gone))
 await act('bag');assert.ok(await page.isDisabled('[data-choose="green"]'));await click('#dismiss')
 await act('call');await click('[data-choose="uika"]')
 await wait();await shot('stars')
 await act('call');await click('[data-choose="umiri"]');await wait()
 await act('call');await click('[data-choose="nyamu"]');await wait()
 assert.equal(await page.evaluate(()=>ending),true)
 await click('#report');await shot('report');await click('[data-choose="replay"]')
 assert.equal(await page.evaluate(()=>game.state.turn),0)
 await act('play');await click('#reset');await click('[data-choose="yes"]')
 assert.equal(await page.evaluate(()=>game.state.turn),0)
 for(const k of ['play','play','close','close','close','close']){
   await act(k);await wait()
   if(k==='play'&&(await page.evaluate(()=>game.state.turn===2))){await page.waitForTimeout(1010);await shot('live')}
 }
 await page.waitForTimeout(1030);await shot('orbit')
 await tab(390,844)
 for(let i=0;i<2;i++){
   await act('bag');await click('[data-choose="green"]')
   if(i===1){
     await page.waitForFunction(()=>time()-trigger>1.2)
     assert.ok(await page.evaluate(()=>ev.cucumis&&busy&&poses.length===10))
     await shot('veggie')
   }
   await wait()
 }
 assert.deepEqual(await page.evaluate(()=>curtains.map(ticket=>ticket.id)),[7])
 assert.ok(await page.evaluate(()=>ending&&game.state.turn===8&&game.ending().id===7&&albums.includes(7)))
 await shot('ending')
 await click('#album');await shot('tickets');await click('#dismiss')
 await click('#again');await act('bag');await click('[data-choose="stone"]');await wait()
 await act('bag');await click('[data-choose="ice"]');await wait()
 assert.equal(await page.evaluate(()=>ev.fx),'duet')
 await shot('duet')
 assert.deepEqual(errors,[])
 console.log('All browser checks passed')
 }finally{await browser.close()}
}
qa().catch(e=>{console.error(e);process.exitCode=1})
