const assert=require('node:assert/strict')
const {concertTiming,stageSkills}=require('./tour')
const bands=['MyGO!!!!!','Ave Mujica','CRYCHIC','引力超标','吉他有点多','准点下班','鼓手去哪了','限定编成']
for(let round=0;round<3;round++){
 const distinct=new Set()
 for(const band of bands)for(let id=0;id<7;id++){
   const c=concertTiming(round,id,band)
   distinct.add(JSON.stringify(c.notes))
   const used=[-1,-1,-1,-1]
   for(const n of c.notes){
     assert.ok(n.at>=2&&n.at<c.duration&&Number.isInteger(n.at*4))
     assert.ok(n.at-used[n.lane]>=.38)
     used[n.lane]=n.at
     assert.equal(c.hit(n.at,n.lane),'perfect')
   }
   assert.equal(c.summary().best,c.notes.length)
 }
 assert.equal(distinct.size,56)
}
const chart=(order=[],stats=[])=>concertTiming(2,3,bands[0],{order,stats})
const tap=(c,n,err)=>c.hit(n.at+err,n.lane)
for(const [id,fn,err] of [[1,n=>true,.08],[3,n=>n.rapid,.09],[5,n=>n.chord,.09],[6,n=>n.at<5,.09],[7,n=>n.at>25,.09],[8,n=>true,.14]]){
 const c=chart([id]),n=c.notes.find(fn)
 assert.equal(tap(c,n,err),id===8?'good':'perfect')
 assert.notEqual(tap(chart(),n,err),id===8?'good':'perfect')
}
const g=chart([0,2,4,9],[75,75,75])
assert.equal(g.skills.preview,.16)
assert.equal(g.summary().shield,3)
assert.equal(g.summary().free,3)
for(let i=0;i<4;i++)assert.equal(g.hit(2,(g.notes[0].lane+1)%4),i<3?'guard':'stray')
for(let i=0;i<10;i++)assert.equal(tap(g,g.notes[i],i===9?.115:.085),'perfect')
g.update(g.notes[10].at+.15)
assert.equal(g.summary().combo,10)
assert.ok(g.summary().miss>0)
assert.equal(stageSkills({stats:[49,50,75]}).precision,8)
assert.equal(chart().summary().shield,0)
assert.equal(chart().summary().free,0)
const peaks=[2.03,2.04,2.56,4.45,7.555,12.12,12.92,29.9].map((at,i)=>({at,power:i+1}))
const local=concertTiming(0,1,bands[0],{},peaks)
assert.deepEqual(local.notes.map(n=>n.at),[2.04,2.56,4.45,7.555,12.12,12.92])
console.log('168 distinct full-combo charts, local onset selection, 10 members and 3 meters passed')
// Inspect scheduled timestamps without creating sound or relying on device latency.
const starts=[],sources=[]
const noop=()=>{},gain={setValueAtTime:noop,exponentialRampToValueAtTime:noop,linearRampToValueAtTime:noop}
const ac={currentTime:5,state:'running',decodeAudioData:noop,
 createGain:()=>({gain,connect:noop}),suspend(){this.state='suspended';return Promise.resolve()},resume(){this.state='running';return Promise.resolve()},
 createOscillator:()=>({frequency:{},connect:noop,start:t=>starts.push(t),stop:noop}),
 createBufferSource:()=>({connect:noop,start:(t,off)=>sources.push([t,off]),stop:noop})}
const context={window:{AudioContext:function(){return ac}},atob}
require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/audio.js','utf8'),context)
const audio=context.makeSound({cue:'',steps:''})
audio.init()
const song=require('./game')(()=>.2,true).tour.songs[1]
for(let ms=0;ms<18000;ms+=37){
 ac.currentTime=5+ms/1000
 audio.concert(audio.clock(ms/1000),song,'house')
}
for(const n of concertTiming(0,1).notes)assert.ok(starts.some(t=>Math.abs(t-5-n.at)<.00001))
audio.stop()
const track={buffer:{duration:10}}
ac.currentTime=40
audio.concert(audio.clock(0),song,'house',track)
assert.deepEqual(sources[0],[42,0])
audio.pause();audio.init()
ac.currentTime=50
audio.concert(audio.clock(3.5),song,'house',track)
assert.deepEqual(sources[1],[50,1.5])
assert.equal(context.detectAttacks({sampleRate:1000,numberOfChannels:1,length:1000,getChannelData:()=>new Float32Array(1000)}).length,0)
console.log('Backing scheduler, local pre-roll, resume offset and silence passed')
