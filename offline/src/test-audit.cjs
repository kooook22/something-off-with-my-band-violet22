// Exercise swaps at non-day boundaries and intentionally submit stale menu choices.
const make=require('./game.js'),assert=require('node:assert/strict')
let seed=712,swaps=0,actions=0,locked=0
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const pick=arr=>arr[Math.floor(rand()*arr.length)]
for(let i=0;i<1200;i++){
 const g=make(rand,i%2===0),b=g.band,r=b.run,s=g.state
 while(!s.early&&s.turn<g.limit){
   if(rand()<.7){
     const all=g.keys.map((_,i)=>i).filter(i=>!(s.left&&(i===5||i===6)))
     while(all.length>5)all.splice(Math.floor(rand()*all.length),1)
     const old=r.lineup.slice(),turn=s.turn,stats=s.stats.slice()
     assert.ok(b.select(all))
     assert.ok(!b.select([...all.slice(0,4),all[0]]))
     assert.equal(s.turn,turn);assert.deepEqual(s.stats,stats)
     if(old.some(x=>!all.includes(x))){assert.equal(s.chain,null);assert.equal(s.visitor,null)}
     swaps++
   }
   if(r.step!==2)assert.ok([b.current().a,b.current().b].every(id=>r.lineup.includes(id)))
   const offers=g.guests()
   for(const [key] of offers){
     const id=g.keys.indexOf(key)
     assert.ok(!r.lineup.includes(id)&&id!==s.visitor&&g.allowed(key))
     if(s.left)assert.ok(id!==5&&id!==6)
   }
   for(const k of ['spring','feature','talk','green','phone','solo','coda']){
      if(!g.allowed(k)){const before=s.turn;assert.equal(g.act(k),null);assert.equal(s.turn,before);locked++}
   }
   const step=b.current().steps[r.step]
   const key=i%9===0&&!s.turn&&g.allowed('spring')?'spring':step&&rand()<.35?step:pick(Object.keys(g.actions).filter(g.allowed))
   const before=s.turn,ev=g.act(key)
   assert.ok(ev);assert.equal(s.turn,before+1)
   if(s.left)assert.ok(![5,6].includes(ev.actor))
   if(ev.interaction)assert.ok(r.lineup.includes(ev.interaction.b))
   if(ev.duo)assert.ok([ev.duo.a,ev.duo.b].every(id=>r.lineup.includes(id)))
   if(r.pending){
     for(const k of Object.keys(g.actions))assert.equal(g.act(k),null)
     const songs=b.songs.filter(song=>b.evaluate(song.id).open&&!b.evaluate(song.id).used)
     const sel=pick(songs)
     assert.ok(b.complete(sel.id,{perfect:1,best:1,good:0,strays:0}))
     assert.equal(b.complete(sel.id,{perfect:1,best:1,good:0,strays:0}),null)
     assert.equal(s.visitor,null)
   }
   actions++
 }
 assert.ok(g.ending().title)
}
console.log({swaps,actions,locked})
const books=new Map()
for(let m=0;m<1024;m++){
 const g=make(()=>.23,true),t=g.tour
 const picks=g.keys.map((_,i)=>i).filter(i=>m&(1<<i))
 if(picks.length!==5)continue
 t.select(picks)
 assert.equal(t.songs.length,7)
 assert.equal(t.evaluate(6).open,false)
 t.run.duos=[0,4,8]
 assert.ok(t.evaluate(6).open)
 books.set(t.team().title,t.songs)
}
assert.equal(books.size,8)
for(const field of ['title','trackKey'])assert.equal(new Set([...books.values()].flat().map(s=>s[field])).size,56)
const swap=make(()=>0,true),t=swap.tour
for(let i=0;i<9;i++)swap.act('play')
assert.equal(t.complete(1,{perfect:1,best:1,good:0,strays:0}).title,'壱雫空')
for(let i=0;i<6;i++)swap.act('play')
assert.equal(t.evaluate(1).used,true)
t.select([5,6,7,8,9])
assert.equal(t.evaluate(1).used,false)
assert.equal(t.complete(1,{perfect:1,best:1,good:0,strays:0}).title,'KiLLKiSS')
assert.equal(t.run.shows[0].title,'壱雫空')
for(const long of [true,false])for(const end of long?[2,3,9,15,21]:[2,3,9]){
 const x=make(()=>.2,long)
 for(let i=1;i<=end;i++){
   if(x.tour?.run.pending)x.tour.complete(x.tour.run.shows.length,{perfect:1,best:1,good:0,strays:0})
   assert.ok(x.act(i>=end-1?'green':'play'))
 }
 assert.ok(x.state.early&&!x.band.run.pending)
 assert.equal(x.ending().id,7)
 assert.equal(x.act('play'),null)
 assert.equal(x.band.complete(0,4),null)
 assert.equal(x.band.select([5,6,7,8,9]),false)
}
const separate=make(()=>0,true)
for(const key of ['green','play','green'])separate.act(key)
assert.ok(!separate.state.early)
console.log('8 books, 56 distinct track keys and titles, cross-band replay and 8 early endings verified')
