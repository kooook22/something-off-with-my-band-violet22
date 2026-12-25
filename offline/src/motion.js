// The 384 x 216 stage uses feet as anchors. All transitions sample absolute time.
function createMotion(brush) {
 const {c,rect,oval,star,line,glow,mark}=brush
 const {sin,cos,PI:pi,abs,floor,round,min,max}=Math
 const gold='#ffdb85',ice='#94ffeb',rose='#ff9abc',white='#fffad9',ink='#281735'
 const free=[4,0,3,1],ground=[4,0,3],seat=[4,0,2,1,3]
 const sat=t=>min(1,max(0,t)),ease=t=>{const v=sat(t);return v*v*(3-2*v)}
 const mix=(x,y,r)=>x+(y-x)*r
 const wave=(t,d)=>d-abs(((t%(2*d))+2*d)%(2*d)-d)
 const frac=n=>n-floor(n)
 const kick=t=>max(0,sin(t*4*pi))**3
 const mod=(t,n)=>((t%n)+n)%n
 function drawHeart(x,y,hue){
   rect(x-4,y-2,3,1,hue);rect(x+1,y-2,3,1,hue)
   for(let j=0;j<5;j++)rect(x-4+j,y-1+j,9-2*j,1,hue)
   rect(x-3,y-1,2,1,white)
 }
 function food(x,y,kind){
   if(kind==='stone'){
     oval(x,y-3,15,10,ink);oval(x,y-4,12,8,'#9188ae');rect(x-4,y-7,7,3,'#d0d6e5')
     rect(x-4,y-5,2,2,white);star(x+6,y-10,2,gold)
   }else if(kind==='ice'){
     rect(x-5,y-1,11,2,'#d7efff');rect(x-1,y-8,3,8,'#a9cfe3')
     for(let j=0;j<8;j++)rect(x-3-j*.65,y-5-j,6+j*1.3,1,j>5?'#fbecd3':'#75af63')
     rect(x-8,y-13,17,2,'#e5fbff');rect(x+3,y-23,3,11,'#e7ab63')
     oval(x-3,y-15,10,9,'#87bb64');oval(x+2,y-15,8,7,'#c5e58b')
     rect(x-6,y-18,4,2,'#f2ffb3');oval(x-2,y-20,5,5,'#f36077')
   }else{
     for(let j=0;j<5;j++){
       rect(x-4+j,y-1-j*3,7,5,'#226847');rect(x-3+j,y-j*3,5,3,'#83d774')
       rect(x-3+j,y-j*3,2,2,'#d5f89e')
     }
     rect(x+1,y-15,3,3,'#ffda6b')
   }
 }
 function mobile(x,y,t){
   rect(x-5,y-9,11,18,ink);rect(x-4,y-8,9,16,'#f1b1d9')
   rect(x-3,y-6,7,12,'#695197');rect(x-2,y-5,3,2,'#ff789a')
   if(sin(t*16)>0){rect(x-9,y-3,1,6,white);rect(x+8,y-3,1,6,white)}
 }
 function note(x,y,clr){
   rect(x,y-5,2,8,clr);rect(x+2,y-4,3,2,clr);oval(x-1,y+2,5,4,clr)
 }
 function position(i,p,t,stats){
   let [g,m,d]=stats,slot=free.indexOf(i),mood=ease((g-18)/54)
   let x=p.x,y=p.y,jump=p.jump,flying=false
   // Independent trajectories, including Taki and her drum kit. Only Tomori stays put.
   if(slot>=0){
     if(i!==1){
       const near=[91,146,302][slot],far=[34,99,346][slot]
       x=mix(x,mix(far,near,mood),abs(mood-.34)*1.35)
     }
     if(g>=75){
       const a=t*(d>=75?3.6:1.55)+slot*pi/2
       x=192+124*cos(a);y=96+47*sin(a);flying=true
     }else if(d>=75){
       const sx=[131,-188,157,-145][slot],sy=[81,101,-89,97][slot]
       const inset=i===1?26:21
       x=inset+wave(t*sx+[0,199,308,227][slot],384-inset-(i===1?26:32))
       y=43+wave(t*sy+[14,66,35,26][slot],97)
       flying=true
     }
     if(flying)jump=0
     if(i!==1&&d>=50&&d<75&&!flying)jump+=22*max(0,sin(t*5+slot*1.9))**1.5
   }
   if(m>=50&&i<5){
     const strength=m>=75?1:.68
     jump=jump*.42+kick(t)*(i===1||i===2?6:10)*strength
     if(flying)jump*=.32
   }
   return {x,y,jump,flying}
 }
 function walk(poses,t,show){
   const {stats,ev,age,left,focus=1,guest}=show
   const move=ease(age/.52)
   // Rejoin the original choreography seamlessly before starting the cue.
   const amount=focus,order=show.team?.order||seat.map((_,i)=>i)
   for(let i=0;i<5;i++){
     const p=poses[i]
     const a=position(i,p,t,ev?.before||stats),b=position(i,p,t,stats)
     for(let k of ['x','y','jump'])p[k]=mix(p[k],mix(a[k],b[k],move),amount)
     p.air=(b.flying||a.flying&&move<1)&&amount>.15
     if(p.air){p.walk=false;p.tilt=sin(9*t+i)*1.5}
     if(stats[1]>=50)p.tilt=sin(4*pi*t)*1.4
     p.person=order[i];p.onStage=true
     if(show.tap?.i===p.person)p.jump+=9*sin(pi*sat((t-show.tap.time)/.42))*amount
   }
   // Physical slots remain stable for trajectories. Identity is shared by clicks,
   // portraits, props and duets. An on-stage guest never gets a second body.
   const seats=show.team?.seats||[5,6]
   const present=new Set(order)
   for(let j=0;j<2;j++){
     const p=poses[5+j],id=seats[j]
     if(left||id==null||present.has(id)){p.person=id??(5+j);p.gone=true;continue}
     p.person=id
     present.add(id)
     if(show.tap?.i===id)p.jump+=10*sin(pi*sat((t-show.tap.time)/.52))
   }
   const include=id=>{
     if(id==null||present.has(id)||left&&(id===5||id===6))return
     const x=(left?115:260)+56*(poses.length-7)
     poses.push({person:id,x:mix(411,x,ease(age/.6)),y:181,blink:frac(t/3)<.04,walk:age<.6,pace:t*24,
       dir:-1,jump:abs(sin(t*6))*3+(show.tap?.i===id?11*sin(pi*sat((t-show.tap.time)/.44)):0),tilt:sin(t*5),alt:age<1.8})
     present.add(id)
   }
   if(!show.live){
     include(ev?.actor);include(guest)
     if(ev?.fx==='duet'){include(2);include(3)}
   }
   if(show.riot){
     for(let id=0;id<10;id++)include(id)
     for(let j=5;j<poses.length;j++){
       const v=poses[j],i=v.person
       if(v.gone)continue
       const f=ev?.fx==='chaos'?ease(age/.65):1
       Object.assign(v,{x:mix(v.x,22+wave(t*(89+11*i)+79*i,340),f),
         y:mix(v.y,44+wave(t*(68+i*3)+37*i,152),f),jump:0,walk:false,tilt:sin(7*t+i),air:true,blink:false})
     }
   }
   for(const i of free){
     const p=poses[i]
     if(p.air)p.jump=min(p.jump,p.y-42)
   }
   if(show.live){
     const {age,flash}=show.live
     for(const i of seat){
       const p=poses[i]
       p.tilt=sin(age*4*pi)
       const h=age-flash
       const jump=(i===1||i===2?5:10)*kick(age)+12*sin(sat(h/.44)*pi)
       p.jump=max(p.jump,min(jump,p.y-43))
     }
   }
   if(!ev||!amount)return
   const {fx,actor}=ev,p=poses.find(v=>v.person===actor)
   const cat=poses.find(v=>v.person===3)
   if(ev.duo||ev.started||ev.interaction||fx==='coda'){
     const pair=ev.duo||ev.started||ev.interaction
     const u=ease(age/.38)*(1-ease((age-(pair?1.35:2.9))/.5))
     for(const [idx,q] of poses.slice(0,5).entries()){
       if(pair&&q.person!==pair.a&&q.person!==pair.b)continue
       q.alt=age<1.35
       if(!q.air){
         q.jump+=u*(pair?8:12)*kick(age-idx*.055)
         if(pair&&(ev.duo||ev.interaction))q.x+=u*(192-q.x)*.17
       }
     }
   }
   const envelope=ease(age/.38)*(1-ease((age-1.62)/.65))*amount
   if(!p||p.gone||!envelope)return
   p.alt=age<1.55
   if((fx==='ice'||fx==='duet')&&cat?.onStage&&!cat.air){
     const r=cat
     r.x=mix(r.x,306,envelope);r.y=mix(r.y,104,envelope);r.walk=age<.63;r.dir=-1;r.pace=age*19
     r.jump=mix(r.jump,10*kick(age),envelope)
   }
   if(['solo','leap','flash','photo','echo'].includes(fx)){
      const h=fx==='leap'?35:fx==='solo'?17:10
      p.jump+=min(h*abs(sin(pi*age*2))*envelope,max(0,p.y-p.jump-43))
      if(fx==='echo'&&!p.air)p.x+=sin(age*35)*3*envelope
   }
   if(fx==='photo'&&stats[0]<75&&stats[2]<75){
     for(let i of ground)poses[i].x=mix(poses[i].x,[93,143,302][free.indexOf(i)],envelope)
   }
   if(fx==='heart'&&actor===5&&!p.onStage&&!show.riot){
     p.x=mix(p.x,poses[6].x-43,envelope)
   }
   if(fx==='beat'||fx==='perfect'){
     for(let i of seat)poses[i].jump+=min(i===1||i===2?4:9,max(0,poses[i].y-44-poses[i].jump))*kick(t)*envelope
   }
 }
 function lights(show){
   const {song,age:t}=show
   const beat=kick(t),pink='#ff93cc',cyan='#87f4ff'
   const [a,b]=[[pink,gold],[cyan,'#b8a2ff'],[gold,rose],['#ec97f6',ice],[cyan,white],['#ff774f',gold],[white,'#ffe27c']][song.id]
   c.save()
   rect(0,0,384,115,['#e8489122','#397aff22','#e88c1722','#5520bb44','#0a195b77','#c33c3244','#71278844'][song.id])
   for(let i=0;i<6;i++){
     const left=36+i*62,right=left+sin(t*3+i)*55,hue=i%2===0?a:b
     c.globalAlpha=.13+beat*.14
     c.beginPath();c.moveTo(left-2,19);c.lineTo(right-23,107);c.lineTo(right+19,107);c.lineTo(left+3,19);c.closePath()
     c.fillStyle=hue;c.fill();c.globalAlpha=1
     glow(right,98,39,hue,.36+beat*.37)
   }
   for(let i=0;i<30;i++){
     const u=frac(.48*t+i*.618),hue=i%2?a:b
     const x=mod(i*53+t*20,384),y=12+u*99
     if(song.fx==='rose')drawHeart(x,116-y,hue)
     if(song.fx==='beat')rect(i*13,111-(7+beat*21)*abs(cos(i+t)),9,17,hue)
     if(song.fx==='neon')line(x,y,x+7,y-7,hue,2)
     if(song.fx==='orbit')drawHeart(192+155*cos(i*.21+2*t),77+49*sin(i*.21+2*t),hue)
     if(song.fx==='sky')star(x,100-u*95,1+2*kick(t+i),hue)
     if(song.fx==='comet'){line(x,y,x+14,y-9,hue);star(x,y,2,white)}
     if(song.fx==='nova'){
       const rad=26+u*184,theta=i*2.4+t*.56
       star(192+rad*cos(theta),89+.7*rad*sin(theta),1+u*3,i%4===1?ice:hue)
     }
   }
   c.restore()
 }
 function encore(s){
   const {age,flash,song}=s
   const dt=age-flash
   if(dt<.53){
     c.save();c.globalAlpha=1-dt/.53
     for(let j=0;j<32;j++){
       const x=(j%2?309:75)+sin(j*6.9)*125*dt,y=160-dt*(320+80*cos(j*3))+230*dt*dt
       star(x,y,2,[gold,white,rose,ice][j%4])
     }
     c.restore()
   }
   for(let j=0;j<16;j++){
     const x=12+j*24,y=148+sin(age*2*pi+j*.36)*4
     line(x,y,x+sin(age*2*pi)*4,y-11,[gold,white,rose,ice][(j+song.id)%4],2)
   }
 }
 function together(duo,poses,age){
   const a=poses[duo.a],b=poses[duo.b]
   if(!a||!b||a.gone||b.gone||age>2.55)return
   const shade=[rose,ice,gold][duo.color]
   const y=p=>Math.max(8,p.y-Math.max(0,p.jump)-44)
   c.save();c.globalAlpha=ease(age/.36)*(1-ease((age-1.65)/.8))
   for(let i=0;i<21;i++){
     const u=frac(i/21+.5*age),x=mix(a.x,b.x,u),h=max(4,mix(y(a),y(b),u)-sin(pi*u)*24)
     if(i%7===1)star(x,h,3,white)
     else rect(x,h,2,2,shade)
   }
   for(const p of [a,b]){glow(p.x,y(p),18,shade,.48);drawHeart(p.x,y(p),shade)}
   c.restore()
 }
 function back(t,s){
   if(s.live)lights(s.live)
   const {stats:[g,m,d],age,ev,focus}=s
   const beat=kick(t),fx=ev?.fx
   c.save();c.globalAlpha=focus
   if(m>=50||fx==='perfect'&&age<2.2){
     for(let i=0;i<8;i++)glow(28+47*i,25,38,i%2?ice:'#f6c1ff',(.17+.43*beat)*focus)
     for(let i=0;i<15;i++){
       let n=frac(t*.72+i*.618)
       if(m>=75||i%3===0)note(30+i*23+sin(n*6)*3,85-n*55,i%2?gold:ice)
     }
     for(let i=0;i<11;i++)rect(i*30+5,122,18,2,beat>.3?ice:'#ed8e94')
   }
   if(g>=50){
     for(let j=0;j<68;j++){
       const a=t*(d>=75?3.6:1.55)+j*2*pi/68
       if(g>=75){
         let x=192+124*cos(a),y=94+47*sin(a)
         rect(x,y,2,1,rose)
         if(j%17===0)drawHeart(x,y,rose)
       }else if(j%5===1){
         const n=frac(t*.5+j*.77)
         drawHeart(192+(j%2?-1:1)*(150-118*n),72+sin(j*5+n*4)*21,rose)
       }
     }
   }
   if(fx==='stars'&&age<3){
     rect(0,0,384,116,'#130e3566')
     for(let i=0;i<41;i++){
       const x=mod(i*39-t*52,381),y=mod(i*17+t*23,101)+5
       if(i%6===0)line(x,y,x+14,y-6,'#ffc0dc')
       star(x,y,i%4===0?3:1,i%2?gold:white)
     }
   }
   c.restore()
 }
 function trails(t,s,poses){
   const [g,m,d]=s.stats
   if((d<75&&g<75)||s.focus<.15)return
   c.save()
   for(let i of free){
     const p=poses[i],col=i===4?rose:i===0?gold:i===1?'#c9a0ff':ice
     for(let j=1;j<=6;j++){
       const a=position(i,p,t-j*.036,s.stats)
       c.globalAlpha=(1-j/7)*.69*ease(s.age/.45)*s.focus
       star(a.x,a.y-17,4-j*.46,col)
     }
     c.globalAlpha=s.focus
     if(g<75&&(p.x<30||p.x>343||p.y<48||p.y>135)){
       for(let j=0;j<9;j++){
         const a=2*pi*j/9
         line(p.x+cos(a)*21,p.y-19+sin(a)*23,p.x+cos(a)*29,p.y-19+sin(a)*28,j%2?gold:white,2)
       }
     }
   }
   c.restore()
 }
 function front(t,s,poses){
   const {ev,age,focus,stats:[g,m,d]}=s,fx=ev?.fx
   c.save();c.globalAlpha=focus
   if(d>=50&&d<75)for(let x=14;x<338;x+=23){
      const v=111-abs(sin(t*5+x))*4
      line(x,v,x+4,v-3,gold);line(x+4,v-3,x+8,v,gold)
   }
   if(m>=75){
     for(let j=0;j<24;j++){
       const x=7+j*16,y=209-9*kick(t)
       line(x,y,x+4*sin(t*2*pi),y-7,j%2?ice:rose,2)
     }
   }
   if(!s.live&&!s.riot&&(!ev||age>3.1)){
     const moment=mod(t,18)
     const pose=i=>[poses[i].x,poses[i].y-poses[i].jump]
     if(poses[4]&&moment>.9&&moment<2.9){
       const [x,y]=pose(4);mobile(x-18,y-24,t)
       if(moment>1.7&&moment<1.91)star(x-18,y-31,6,white)
     }else if(poses[1]&&poses[2]&&moment>4&&moment<6.2){
       food(174,88-3*sin(t*6),'stone')
       const [x,y]=pose(1);note(x+18,y-38,ice)
     }else if(poses[3]&&moment>7&&moment<9.6){
       const [x,y]=pose(3);food(x-13,y-9+sin(t*6)*2,'ice')
     }else if(moment>11&&moment<13.2&&!s.left){
       const [x,y]=pose(6);mobile(x+14,y-20,t)
       const [a,b]=pose(5);food(a-13,b-6,'green')
     }else if(moment>14&&moment<16.6&&s.guest!=null&&poses[s.guest]){
       const [x,y]=pose(s.guest)
       if(s.guest===9)mobile(x+18,y-21,t)
       else if(s.guest===7)star(x+16,y-43,4,gold)
       else if(s.guest===8){rect(x-12,y-14,24,12,white);rect(x-11,y-13,22,3,rose);rect(x-8,y-7,15,1,ink)}
     }
   }
   if(s.snack&&poses[3])food(poses[3].x-15,poses[3].y-9,'ice')
   if(s.live)encore(s.live)
   if(ev?.fx==='stay'&&age<5.3){
     for(let j=0;j<32;j++){
       const u=frac(age*.39+j*.52)
       drawHeart(9+j*12+sin(t+j)*7,200-u*188,j%2?rose:gold)
     }
     for(let i of [5,6]){
       const p=poses[i]
       rect(p.x-8,p.y-12,17,8,ink);rect(p.x-7,p.y-11,15,6,white);rect(p.x-6,p.y-10,3,4,rose)
     }
   }
   if(ev?.fx==='miss'&&age<4.5){
     const ids=s.team.order
     for(let i of [ids[0],ids[1],5,6])mark(poses[i].x,poses[i].y-52-poses[i].jump,'?',white)
     const solo=poses[ids[3]]
     for(let j=0;j<5;j++)note(solo.x-28+11*j,solo.y-51+sin(t*7+j)*9,rose)
   }
   if(ev?.duo||ev?.started||ev?.interaction)together(ev.duo||ev.started||ev.interaction,poses,ev.started?age*1.8:age)
   if(fx==='coda'&&age<3.6){
     const ids=s.team.order,hue=s.team.theme==='opera'?'#ff536b':s.team.theme==='rain'?'#96e7ff':gold
     for(const [j,id] of ids.entries()){
       const a=poses[id],y=max(8,a.y-46-a.jump)
       star(a.x,y,2+4*kick(age-j*.04),hue)
       if(age>.85&&age<3.35)for(let k=0;k<6;k++){
         const u=frac(age*.75+k/6),b=poses[ids[(j+1)%5]]
         rect(mix(a.x,b.x,u),mix(y,max(8,b.y-46-b.jump),u)-sin(pi*u)*12,2,2,k%2?hue:white)
       }
     }
     for(let j=0;j<26;j++)note(10+j*15,195-frac(age*.53+j*.215)*196,j%2?hue:white)
   }
   if(ev&&age<2.75){
     const p=poses[ev.actor],x=p.x,y=p.y-p.jump,top=max(9,y-48)
     const tail=1-ease((age-2)/.75)
     c.globalAlpha*=tail
     if(fx==='peace'){
       const a=poses[0]||poses[s.team.order[2]],b=poses[6],u=ease((age-.25)/1.3)
       const xx=mix(a.x,b.x,u),yy=mix(a.y-17,b.y-15,u)-37*sin(pi*u)
       rect(xx-11,yy-6,22,12,ink);rect(xx-10,yy-5,20,10,white)
       for(let j=0;j<3;j++)rect(xx-7,yy-3+j*2,11+j,1,'#93586c')
       drawHeart(b.x,b.y-47,rose)
     }
     if(fx==='heart'||fx==='duet')for(let j=0;j<6;j++){
       drawHeart(x+sin(t*3+j*3.25)*(14+j*2),y-33-frac(age*.68+j*.2)*30,j%2?rose:gold)
     }
     if(fx==='photo'||fx==='flash'){
       mobile(x-18,y-23,t)
       if(age>.46&&age<.75)rect(0,0,384,216,'rgba(255,248,221,'+(.39*(.75-age)/.29)+')')
       for(let k=0;k<4;k++){
         const xx=23+(k%2)*338,yy=k<2?27:111
         line(xx,yy,xx+(k%2?-17:17),yy,white,2)
         line(xx,yy,xx,yy+(k<2?12:-12),white,2)
       }
     }
     if(fx==='solo'||fx==='perfect'||fx==='beat'||fx==='verse'){
       for(let j=0;j<6;j++)note(x+sin(j*7+age*3)*26,top+17-frac(age*1.25+j*.19)*28,j%2?gold:ice)
       if(fx==='verse'){rect(x-11,y-13,21,10,'#eee0ac');rect(x-1,y-13,1,10,ink)}
     }
     if(fx==='guard'||fx==='echo'||fx==='leap')mark(x,top,fx==='echo'?'?':'!',gold)
     if(fx==='mask'||fx==='glitch'){
       const who=poses[ev.interaction?.b??s.team?.order[fx==='mask'?4:1]??(fx==='mask'?4:1)],u=who.x,v=who.y-who.jump-23
       rect(u-15,v-3,30,8,ink);rect(u-11,v-1,6,3,gold);rect(u+4,v-1,6,3,gold)
       for(let j=0;j<6;j++)rect(u-19+sin(t*23+j)*5,v+j*2-4,11,1,ice)
     }
     if(fx==='phone'||fx==='glitch'){
       mobile(x+17,y-24,t)
       if(ev.actor===9)for(let j=0;j<6;j++)drawHeart(x+30+j*4,y-6-frac(age+j*.18)*43,rose)
     }
     if(fx==='ice'||fx==='duet')food(poses[3].x+14,poses[3].y-6-poses[3].jump-abs(sin(age*6))*3,'ice')
     if(fx==='stone'||fx==='duet')food(poses[2].x-16,poses[2].y-11-poses[2].jump-abs(sin(age*5))*6,'stone')
     if(fx==='green'||fx==='veggie'){
       food(x+19,y-9,'green')
       for(let j=0;j<(fx==='veggie'?5:13);j++){
         const u=frac(age*.92+j*.31)
         if(fx==='veggie')food(49+j*66,111-13*kick(t),'green')
         else food(19+j*27,u*152-4,'green')
       }
     }
   }
   c.restore()
 }
 return {walk,back,trails,front}
}
if(typeof module!=='undefined')module.exports=createMotion
