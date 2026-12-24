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
   rect(0,0,384,115,['rgba(232,72,145,0.13)','rgba(57,122,255,0.13)','rgba(232,140,23,0.13)','rgba(85,32,187,0.27)','rgba(10,25,91,0.47)','rgba(195,60,50,0.27)','rgba(113,39,136,0.27)'][song.id])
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
     rect(0,0,384,116,'rgba(19,14,53,0.4)')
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


// The 384 × 216 background is painted once per venue. Moving light stays separate.
function paintVenue(key,brush){
 const {c,rect,oval,line,grad,glow,star,noise,taper,amp}=brush
 const {sin,cos,PI,round,abs}=Math
 const ink='#170e24',gold='#f6bd65',cream='#fff3bb'
 function mirror(fn){for(let j=0;j<2;j++){c.save();if(j){c.translate(384,0);c.scale(-1,1)}fn();c.restore()}}
 function floor(top,bottom,trim){
   grad(80,39,top,bottom)
   for(const y of [81,85,91,99,108,116])rect(0,y,384,1,'rgba(24,14,40,0.31)')
   for(let j=-10;j<=10;j++)line(192+21*j,80,192+30*j,118,'rgba(255,215,155,0.1)')
   rect(0,115,384,3,ink);rect(0,115,384,1,trim)
   for(let j=0;j<12;j++){rect(32*j+3,118,28,9,top);rect(32*j+6,120,22,2,trim)}
 }
 if(key==='opera'){
   grad(0,85,'#110918','#50142e')
   // Gilt organ pipes, red velvet folds, a pair of vaulted windows.
   mirror(()=>{
     for(let j=0;j<19;j++){
       const x=39+j*6,y=8+round(21*(.5+.5*cos(j*.52)))
       rect(x,y,5,81-y,'#1b1022');rect(x+1,y,3,80-y,'#8b4c43')
       rect(x+2,y,1,76-y,'#e4a45c');rect(x+1,y+3,3,2,'#562039')
       rect(x,y,5,1,gold)
     }
     for(let x of [62,109]){
       for(let u=-16;u<=16;u++){
         const y=14+round(.056*u*u)
         rect(x+u,y,1,78-y,'#c58a50');rect(x+u,y+2,1,75-y,'#210d25')
         if(abs(u)<13)rect(x+u,y+5,1,67-y,['#502049','#9a254c','#572763','#482664'][Math.floor((u+15)/6)%4])
       }
       for(let j=-1;j<=1;j++)rect(x+j*7,30,2,44,'#2c102e')
       for(let y=30;y<69;y+=12){
         line(x-12,y,x,12+y,'#ed764d');line(x+12,y,x,y+12,'#ed764d')
         line(x-12,y+12,x,y,'#361030');line(x+12,y+12,x,y,'#361030')
       }
       glow(x,44,29,'#ff2750',.34)
     }
     for(const x of [39,83,131,145]){
       rect(x,9,7,73,ink);rect(x+1,13,4,65,'#68333d');rect(x+1,11,1,67,gold)
       for(const y of [13,17,74,78]){rect(x-2,y,11,3,'#975139');rect(x-2,y,11,1,gold)}
     }
     for(let j=0;j<10;j++){
       const x=4*j
       taper(0,56,x,x+5,x*.47,x*.47+3,['#2b0b1d','#751128','#bd1c37','#4b1020','#95112a'][j%5])
       taper(53,34,x*.47,x*.47+3,x,x+5,['#4b0c28','#8b162c','#ca2032','#5e0b21'][j%4])
     }
     rect(0,52,21,3,gold);rect(0,53,18,1,'#ac6329')
     for(let j=0;j<3;j++){
       for(let u=0;u<63;u++){
         const a=PI*u/63,y=round(5+sin(a)*(j===0?17:9)),x=j*63+u
         rect(x,0,1,y,'#670c26');rect(x,1,1,round(y*.57),u%9<3?'#4d1023':'#9a132d')
         rect(x,y,1,2,'#411222');rect(x,y-1,1,1,gold)
         if(u%7===3)rect(x,y+1,1,3,'#ee9e42')
       }
     }
   })
   glow(192,37,56,'#de223a',.62)
   for(const [size,color] of [[76,'#28102b'],[72,gold],[69,'#721633'],[62,'#240e2d'],[56,'#e8584f'],[53,'#7e1748']])oval(192,36,size,size,color)
   for(let j=0;j<16;j++){
     const a=j*PI/8,x=192+cos(a)*30,y=36+sin(a)*30
     line(192,36,x,y,'#ffb45d')
     oval(x,y,10,10,'#3b1337');oval(x,y,7,7,j%2?'#b13257':'#932068')
     rect(x,y,1,1,cream)
   }
   rect(127,24,130,23,ink);rect(130,25,124,21,'#4c0c28')
   for(let y of [25,45]){rect(130,y,124,1,gold);star(129,y,2,cream);star(254,y,2,cream)}
   for(const x of [29,138,246,355]){
     rect(x,52,2,32,'#c68945')
     for(let j=-1;j<=1;j++){
       const a=x+j*6,y=47+abs(j)*6
       line(a,y+6,x,63,gold);rect(a-1,y,3,8,cream);rect(a-1,y-5,3,5,'#ff933f')
       rect(a,y-6,1,6,cream);glow(a,y-2,13,'#ff993c',.78)
     }
   }
   floor('#341225','#87283e',gold)
   for(let j=0;j<5;j++)for(let i=-10;i<10;i++){
     const w=21+j*2
     if((j+i)%2===0)taper(81+j*6+j*j*.25,6+j*.55,192+w*i,192+w*(i+1),192+(w+2)*i,192+(w+2)*(i+1),'rgba(255,170,131,0.24)')
   }
   taper(80,35,153,231,129,255,'#c92239')
   mirror(()=>line(156,80,132,114,gold,2))
   grad(149,67,'#281022','#4a1428')
   taper(149,67,156,228,102,282,'#81182f')
   mirror(()=>{line(156,149,102,215,'#dc9457',2);line(150,149,96,215,'#8c442e')})
   return
 }
 if(key==='rain'){
   grad(0,84,'#142641','#729cbc')
   for(let j=0;j<41;j++){
     const y=38+noise(j,7)*32
     rect(j*10,y,11,80-y,'#345176')
     for(let k=0;k<6;k++)if(noise(j,k)>.6)rect(j*10+3,y+3+6*k,3,2,'#f7dd9e')
   }
   glow(111,44,68,'#b4f0ff',.6)
   for(let x=0;x<384;x+=44){
     rect(x,0,5,82,'#1a2438');rect(x+5,0,1,82,'#5d7f92')
     taper(12,59,x+8,x+18,x+25,x+35,'rgba(211,248,255,0.13)')
   }
   for(const y of [6,18,67,77]){rect(0,y,384,3,'#182338');rect(0,y+3,384,1,'#92afbf')}
   mirror(()=>{
     for(let j=0;j<6;j++)taper(0,82,j*7,j*7+8,j*4,j*4+6,j%2?'#436589':'#344467')
     for(let x of [62,115]){rect(x,0,1,18,ink);taper(14,7,x-4,x+4,x-10,x+10,'#403548');rect(x-7,21,14,2,cream);glow(x,26,25,'#ffb84a',.55)}
   })
   // Piano against the rain-streaked windows, and a page left open.
   rect(52,49,63,36,'#1b1725');rect(50,47,67,3,'#513949')
   rect(50,64,67,7,ink);rect(52,65,63,4,'#eee3d2')
   for(let j=0;j<14;j++)rect(53+4*j,65,2,2,ink)
   rect(79,45,16,12,cream);rect(87,46,1,11,'#c8a88b')
   for(let j=0;j<3;j++)rect(80,48+3*j,14,1,'#b28d81')
   floor('#304666','#829fb7','#ffe2a1')
   for(let x=2;x<384;x+=44)taper(80,35,x,x+34,x-6,x+39,'rgba(167,226,252,0.21)')
   grad(151,65,'#22354e','#4a6585')
   for(let i=0;i<95;i++)rect(384*noise(i),151+noise(i,8)*65,noise(i,7)*22,1,'rgba(168,222,255,0.15)')
   rect(129,25,126,21,'rgba(19,46,78,0.86)');rect(129,46,126,1,'#acebff')
   return
 }
 const space=key==='orbit',sunset=key==='sunset'
 grad(0,83,space?'#0c0933':sunset?'#713766':'#16234a',space?'#6943a3':sunset?'#ffb760':'#c45acb')
 for(let i=0;i<125;i++)star(noise(i)*384,noise(i,9)*64,i%13===0?1:0,'#f9c3cc')
 const x=sunset?95:293,y=sunset?48:32
 glow(x,y,54,sunset?'#ffa247':'#89cfff',.67)
 oval(x,y,sunset?53:36,sunset?53:36,sunset?'#ffde8b':'#f3e4ec')
 if(space){
   oval(x,y,34,34,'#8975d2');line(x-33,y+12,x+33,y-11,'#ffc09c',3)
   for(let i=0;i<95;i++)star(192+164*cos(i*.067),41+32*sin(i*.067),i%17===0?2:0,'#a8cdff')
   glow(52,35,51,'#69bafa',.6)
 }else{
   if(!sunset)oval(x-6,y-4,33,33,'#50519e')
   for(let i=0;i<42;i++){
     const a=i*10,h=34+noise(i,3)*40
     rect(a,h,10,80-h,'#382652');rect(a+5,h-4,1,5,ink)
     for(let j=h+3;j<78;j+=5)if(noise(j,i)>.4)rect(a+1,j,6,2,i%2?'#fe9ac0':'#fdcf76')
   }
   for(let j=0;j<24;j++)rect(j*16,61,2,21,ink)
   rect(0,60,384,2,ink)
 }
 const rim=space?'#ae8aff':sunset?'#ffb558':'#52f5ef'
 mirror(()=>{
   for(let x of [8,29,128]){
     rect(x,0,5,88,ink);rect(x,5,1,78,rim)
     for(let y=12;y<70;y+=9)line(x,y,x+7,y+8,'#8b78b3')
   }
   for(let j=0;j<8;j++){
     const x=6+j*23,y=4+7*sin(PI*x/192)
     line(x,y,x+23,y+2*cos(PI*x/192),ink)
     if(sunset)taper(y,10,x-5,x+5,x,x+1,j%2?'#ffe095':'#f8586f')
     else{star(x,y,2,rim);glow(x,y,11,rim,.6)}
   }
 })
 rect(132,22,121,29,ink);rect(135,24,115,25,'#301d4b')
 for(let y of [23,49])rect(134,y,117,1,rim)
 floor('#262040',sunset?'#ab506b':'#4c498b',rim)
 amp(15,61,22);amp(346,61,22)
 grad(151,65,'#241c45',sunset?'#854360':'#474885')
 for(let j=0;j<9;j++)line(192+(j-4)*47,151,192+(j-4)*66,216,rim+'44')
 for(let y of [158,168,181,197,215])rect(0,y,384,1,rim+'44')
}
function venueMotion(key,t,brush,show){
 const {rect,star,line,glow,noise}=brush
 const {sin,cos}=Math
 const finale=show.ev?.fx==='coda'&&show.age<3.6
 const active=finale||show.live
 if(key==='rain'){
   for(let j=0;j<84;j++){
     const y=(noise(j)*68+t*(48+43*noise(j,8)))%68
     const x=40+noise(j,6)*304-y*.11
     line(x,y+6,x-1,y+10,'rgba(172,244,255,0.54)')
   }
 }
 if(key==='opera'||key==='sunset'||key==='orbit'||key==='neon'||finale){
   const color={opera:'#ff3656',sunset:'#ffda81',orbit:'#c3c6ff',neon:'#43f4f0'}[key]||'#fff5bf'
   for(let j=0;j<(active?49:18);j++){
     const y=(noise(j,3)*125+t*(14+14*noise(j,2)))%118,x=noise(j,8)*380+sin(j*5+t*2)*10
     if(key==='opera'){rect(x,y,3,2,color);rect(x+sin(t*4+j)*2,y+2,2,1,'#bf183d')}
     else if(key==='orbit')star(x,y,1,color)
     else rect(x,y,1,3,color)
   }
 }
 if(active)for(let i=0;i<4;i++){
    const a=i*96+48
    glow(a,92,28,key==='opera'?'#ff2457':'#c785ff',.25+.12*cos(t*12.56))
 }
}

// A looping curtain call drawn over the live performers in stage coordinates.
function curtainCall(out,screen,scene,people,order){
 const {id,title,age:t}=scene
 if(id===7)return
 const {sin,cos,abs,round,PI}=Math
 const f=x=>x-Math.floor(x),gold='#ffdc80',pink='#ff90ac',mint='#9effdc',white='#fff9ea',night='#211634',blue='#acdaff'
 const colors=[gold,pink,mint,white,blue]
 const sx=screen.width/384,sy=screen.height/216
 out.save();out.setTransform(sx,0,0,sy,0,0)
 function box(x,y,w,h,col){out.fillStyle=col;out.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,u,v,col,w=1){out.beginPath();out.moveTo(x,y);out.lineTo(u,v);out.strokeStyle=col;out.lineWidth=w;out.stroke()}
 function dot(x,y,r,col){out.fillStyle=col;out.beginPath();out.arc(x,y,r,0,PI*2);out.fill()}
 function text(s,x,y,col,size=9){
   out.save();out.setTransform(1,0,0,1,0,0)
   out.textAlign='center';out.font='bold '+(size*sx)+'px "PingFang SC","Noto Sans CJK SC",system-ui,sans-serif';out.fillStyle=col
   out.fillText(s,round(x*sx),round(y*sy));out.restore()
 }
 function star(x,y,h,col){box(x-h,y,h*2+1,1,col);box(x,y-h,1,h*2+1,col);box(x-1,y-1,3,3,white)}
 function mask(x,y,k){
   box(x-14,y-6,29,9,night);box(x-10,y,21,6,night)
   box(x-13,y-5,27,7,k);box(x-9,y+1,19,4,k)
   for(const a of [-1,1]){box(x+a*7-3,y-2,6,3,night);box(x+a*10,y-3,2,2,night)}
   star(x,y-5,2,gold)
 }
 const phase=t*PI,beat=Math.max(0,sin(phase*2))
 const team=[4,0,2,1,3].map(i=>people[order[i]])
 const burst=(x,y,r,c)=>{for(let i=0;i<14;i++){let a=i*PI/7;line(x+r*.65*cos(a),y+r*.65*sin(a),x+r*cos(a),y+r*sin(a),c,1.6)}}
 if([0,1,11,21,27].includes(id)){
   const n=id===21?2:id===27?3:id===0?5:4
   for(let j=0;j<n;j++){
     const a=t*(id===1?2.7:1.35)+2*PI*j/n
     for(let k=0;k<24;k++)dot(192+cos(a-k*.035)*152,75+sin(a-k*.035)*58,2-k/14,colors[j])
     const x=192+cos(a)*152,y=75+sin(a)*58
     if(id===27){dot(x,y,8,night);dot(x,y,6,blue);dot(x-2,y-3,3,white)}
     else star(x,y,id===21?10:5,colors[j])
   }
   if(id===11)for(let j=0;j<6;j++)burst(32+62*j,35,24*f(t+j*.22),colors[j%5])
   if(id===27)for(let j=0;j<42;j++)star((j*79)%384,10+(j*37)%140,1+sin(t+j),white)
 }else if([2,4,14,24].includes(id)){
   for(let j=0;j<5;j++){
     let x=43+j*74,y=169-abs(sin(phase+j*.65))*24
     if(id===4){x=15+354*abs(sin(t*.9+j));y=25+140*abs(cos(t*1.2+j));box(x-13,y-9,26,18,night);text('GO!',x,y+4,colors[j])}
     else if(id===2){line(x,176,x,y-12,colors[j],3);star(x,y-13,6,white)}
     else{dot(x,y,13,colors[j]);dot(x,y,10,night);star(x,y,4,colors[j]);line(x-8,y-14,x-16,y-23+beat*8,gold,2)}
     if(id===24)line(0,192-j*3,384,192-j*3,colors[j]+'80')
   }
 }else if([3,5,10,13,18,22].includes(id)){
   team.forEach((p,i)=>{
     let x=p.x,y=Math.max(6,p.y-p.jump-47)
     if(id===3){line(x,y,192,52,pink);text('♥',x,y,pink,14)}
     if(id===5||id===10)burst(40+i*76,34,28*f(t*.88+i*.2),colors[i])
     if(id===13)for(let j=0;j<4;j++)box(x+j*6-12,174,4,-(6+17*abs(sin(phase*2+j+i))),colors[i])
     if(id===18){line(191,157,x,y,gold+'75');star(x,y,4,white)}
     if(id===22&&i!==1)for(let j=0;j<4;j++)line(0,145+i*5+j,384,150+i*4+sin(t*3+j)*7,colors[i])
   })
   if(id===18){line(192,176,192,150,white,3);dot(192,149,7,night);dot(192,149,5,blue);burst(192,149,11+beat*6,gold)}
   if(id===10)for(let i=0;i<3;i++)star(156+36*i,152,10+beat*4,gold)
 }else if([6,8,9,12,15,16,25].includes(id)){
   const count=({6:2,8:3,9:1,12:7,15:1,16:2,25:5})[id]
   for(let j=0;j<count;j++){
     const x=192+(j-(count-1)/2)*44,y=151+4*sin(t*3+j)
     if(id===6){box(x-15,y-8,30,22,night);box(x-13,y-6,26,12,'#854667');box(x-16,y+7,32,4,pink);continue}
     if(id===9){
       for(let a of [-1,1])for(let b of [-1,1]){box(x+a*172,y-76+b*61,-a*22,2,white);box(x+a*172,y-76+b*61,2,-b*16,white)}
       if(f(t*.5)<.05)box(0,0,384,216,'rgba(255,255,255,0.33)')
       continue
     }
     box(x-17,y-13,34,25,night);box(x-15,y-11,30,21,id===25?colors[j]:white)
     if(id===15){for(let k=0;k<4;k++)line(x-11,y-8+k*5,x+10,y-6+k*5,night);line(x-12,y+8,x+10,y-8,pink,2)}
     else{text(id===8?'VIP':id===16?'♥':id===25?'LIVE':'签 '+(j+1),x,y+3,night);box(x-15,y-11,30,3,colors[j%5])}
   }
 }else if(id===17){
   for(let j=0;j<8;j++)text(j%2?'?':'♪',22+j*48,46+sin(phase+j)*16,colors[j%5],18)
 }else if(id===19||id===28){
   const edge=id===19?10+38*(1+cos(t*1.8)):8
   for(let a of [0,1])for(let x=0;x<edge;x+=5)box(a?379-x:x,0,5,182,x%2?'#811730':'#af2343')
   for(let j=0;j<5;j++)mask(60+j*66,28+121*f(t*.28+j*.03),colors[j])
   if(id===28){box(158,128,68,50,night);box(160,130,64,46,'#57294c');mask(192,150+sin(t*5)*6,white)}
 }else if(id===20){
   for(let j=0;j<5;j++){out.strokeStyle=colors[j];out.lineWidth=3;out.beginPath();out.arc(192,127,120-j*4,PI,2*PI);out.stroke()}
   for(let j=0;j<42;j++)box(j*9,142+sin(t*3+j)*8,8,2,blue)
 }else if(id===23){
   const x=384-700*f(t*.18)
   box(0,176,384,3,blue);box(x,137,300,37,night);box(x+1,139,298,28,white);box(x,163,300,4,mint)
   for(let i=0;i<10;i++)box(x+6+29*i,142,21,15,i%3?blue:gold)
   text('23:59',333,24,gold,15)
 }else if(id===26){
   for(let i=0;i<57;i++){const x=i*53%384,y=185*f(t*.38+i*.27);dot(x,y,3,i%2?white:mint)}
   for(let j=0;j<16;j++)dot(j*26,176+6*sin(j+t*3),23,j%2?'#90c36e':'#b8e690')
   for(let j=0;j<5;j++){line(54+j*69,171,62+j*69,143,white,3);dot(62+j*69,143,5,white)}
 }else if(id===29){
   for(let i=0;i<5;i++){
     const x=48+i*72,y=153-12*Math.max(0,sin(phase-i))
     box(x-15,y-7,30,18,colors[i]);box(x-19,y-12,38,6,colors[i]);dot(x,y,6,night);dot(x,y,3,white)
     if(y<150)text(')))',x+20,y-11,gold,10)
   }
 }
 for(let j=0;j<48;j++)box((j*91+t*13)%384,181*f(t*.27+j*.197),2,3,colors[j%5])
 box(0,181,384,35,'rgba(21,14,40,0.93)');box(0,181,384,1,gold)
 text('✦  '+String(id+1).padStart(2,'0')+'   '+title+'  ✦',192,202,white,13)
 out.restore()
}

// 384 × 216 logical pixels. All motion is evaluated from seconds, cast and seed.
function makeStage(screen,newCanvas,cast){
 const W=384,H=216,cache=screen
 const out=screen.getContext('2d')
 let c=cache.getContext('2d')
 const round=Math.round,pi=Math.PI,sin=Math.sin,cos=Math.cos
 const clamp=t=>Math.max(0,Math.min(1,t))
 const smooth=t=>{let v=clamp(t);return v*v*(3-2*v)}
 const mix=(a,b,t)=>a+(b-a)*t
 const noise=(i,k=0)=>{let a=sin(i*127.1+k*311.7+45.98)*43758.5453;return a-Math.floor(a)}
 function hex0(hex){
  if(typeof hex==='string'&&hex[0]==='#'&&hex.length===7){
   const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16)
   return 'rgba('+r+','+g+','+b+',0)'
  }
  return 'rgba(255,255,255,0)'
 }
 function rect(x,y,w,h,ink){if(w<=0||h<=0)return;c.fillStyle=ink;c.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,u,v,color,size=1){
  const steps=Math.max(1,Math.ceil(Math.abs(u-x)),Math.ceil(Math.abs(v-y)))
  const s=round(size)
  c.beginPath()
  for(let i=0;i<=steps;i++)c.rect(round(mix(x,u,i/steps)),round(mix(y,v,i/steps)),s,s)
  c.fillStyle=color;c.fill()
 }
 function taper(y,h,left,right,endLeft,endRight,color){
  if(h<=0)return
  c.beginPath()
  for(let j=0;j<h;j++){
   const x=round(mix(left,endLeft,j/h)),end=round(mix(right,endRight,j/h))
   if(end>x)c.rect(x,round(y+j),end-x,1)
  }
  c.fillStyle=color;c.fill()
 }
 function oval(x,y,w,h,color){
  if(w<=0||h<=0)return
  const y0=Math.floor(h/2)
  c.beginPath()
  for(let j=0;j<h;j++){
   let r=round(w*.5*Math.sqrt(1-Math.pow((j+.5)/h*2-1,2)))
   if(r>0)c.rect(round(x-r),round(y+j-y0),r*2,1)
  }
  c.fillStyle=color;c.fill()
 }
 function glow(x,y,r,ink,alpha){
  c.save();c.globalAlpha*=alpha
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink);g.addColorStop(1,hex0(ink))
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function grad(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,W,h,g)}
 function star(x,y,m,color){rect(x-m,y,m*2+1,1,color);rect(x,y-m,1,m*2+1,color);if(m>=3)rect(x-1,y-1,3,3,color)}
 const ink='#19142f',dark='#100e22',gold='#ffd78d',cream='#fff7d9',aqua='#8af6de',pink='#ff89ae'
 function amp(x,y,w){
  rect(x-1,y-1,w+2,24,ink);rect(x,y,w,22,'#3e3558')
  rect(x+2,y+2,w-4,18,'#231f39')
  for(let t=0;t<4;t++){
   let a=x+round(w*(t%2?.72:.28)),b=y+7+Math.floor(t/2)*8
   oval(a,b,8,8,'#514663');oval(a,b,6,6,dark);oval(a,b,2,2,'#473658')
  }
  rect(x+1,y-5,w-2,5,ink);rect(x+2,y-4,w-4,2,'#937280')
  for(let j=0;j<4;j++)rect(x+4+j*3,y-4,1,2,gold)
  rect(x+w-6,y-4,2,2,pink)
 }
 function scenery(){
  grad(0,91,'#140f2c','#4a2852')
  for(let x=0;x<384;x+=6){
   rect(x,27,1,63,'#302044')
   for(let y=28;y<86;y+=5)rect(x+2,y,1,1,'#62406b')
  }
  // LED back wall and paired illuminated columns
  for(let i=0;i<2;i++){
   let x=i?265:31
   rect(x,21,88,63,'#1d183a')
   for(let j=0;j<7;j++){
    const z=x+4+12*j
    rect(z,24,9,59,'#322452')
    rect(z+2,26,5,53,'#503064')
    for(let h=0;h<8;h++)rect(z+2,27+7*h,5,1,'#97679f')
    rect(z+3,26,1,54,'#7e4b88')
   }
  }
  rect(121,18,142,60,ink);rect(124,20,136,55,'#544278');rect(126,21,132,53,'#221839')
  for(let j=0;j<6;j++){
   rect(134+j*23,22,1,52,'#36234e')
  }
  for(let y=23;y<73;y+=3)rect(127,y,129,1,'#34234b')
  for(let side of [0,1]){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    // Burgundy velour side wings
    for(let i=0;i<7;i++){
      const tone=['#26162f','#612449','#8b3054','#4f1c3e','#351836','#782349','#ad4561'][i]
      taper(0,86,i*6,i*6+8,i*3,i*3+5,tone)
    }
    rect(0,71,22,3,'#bf7058')
    for(let j=0;j<2;j++){
     const x=j?111:32
     rect(x,17,7,69,'#211a37')
     rect(x,19,1,62,'#c598aa');rect(x+6,19,1,62,'#957a9b')
     for(let y=19;y<78;y+=8){line(x,y,x+6,y+8,'#725a81');line(x+6,y,x,y+8,'#73608b')}
    }
    // hanging line array
    for(let j=0;j<3;j++){rect(9+j,20+j*11,13,10,dark);rect(10+j,20+j*11,2,10,'#564365');rect(14+j,22+j*11,6,6,'#2d2543')}
    rect(7,0,2,22,ink);rect(22,0,2,22,ink)
    c.restore()
  }
  grad(81,36,'#523057','#ac626d')
  for(let y of [83,87,92,98,105,113]){
    rect(0,y,W,1,'#553458')
    for(let j=0;j<6;j++)rect(j*79+(y*18%59),y+1,1,4,'#643b5c')
  }
  for(let i=0;i<86;i++)rect(383*noise(i),83+31*noise(i,8),2+noise(i,1)*15,1,'rgba(255,177,127,0.19)')
  for(let i=-5;i<=5;i++)line(192+i*40,81,192+i*53,116,'#72425e')
  for(let x=18;x<380;x+=32){rect(x,78,14,4,'#322347');rect(x+2,78,10,2,x%64===18?pink:gold)}
  amp(14,65,22);amp(347,65,22);amp(276,62,19)
  rect(0,115,W,21,ink)
  rect(0,115,W,2,'#9f5976');rect(0,117,W,1,'#ffc180')
  rect(0,119,W,2,'#493554')
  for(let x=0;x<W;x+=30){rect(x,121,28,11,'#35223e');rect(x+3,123,22,2,'#9e5067');rect(x+5,123,18,1,gold)}
  // overhead truss
  rect(0,0,W,13,'#100d22')
  for(let x=0;x<384;x+=16){
   line(x,3,x+8,10,'#584268',2);line(x+8,10,x+16,3,'#584268',2)
  }
  for(let y of [2,10]){rect(0,y,W,1,'#967193');rect(0,y+1,W,1,'#39294f')}
  for(let i=0;i<8;i++){
    const x=28+i*47
    rect(x-3,9,6,4,dark);rect(x-7,12,14,6,'#1d1730')
    rect(x-5,13,10,2,'#544063');rect(x-5,18,10,2,'#59425e')
  }
  // Floor of the live house, viewed from a slightly elevated camera.
  grad(133,83,'#2a203a','#654262')
  for(let j=0;j<9;j++){
   const y=136+round(j*5+j*j*.72)
   rect(0,y,W,1,'#342643');rect(0,y+1,W,1,'rgba(169,129,151,0.18)')
   for(let x=0;x<430;x+=68)rect(x+j*31%68,y+1,1,7+j,'rgba(53,39,63,0.58)')
  }
  for(let j=0;j<160;j++)rect(noise(j,10)*383,137+noise(j,26)*79,noise(j,8)*19+2,1,'rgba(237,166,140,0.09)')
  glow(156,183,106,'#d47b95',.26);glow(293,190,80,'#8e7098',.28)
  // Recessed passage at screen right, with an exit pictogram.
  rect(343,111,41,39,'#201932')
  rect(346,114,38,34,'#4e3d55')
  rect(349,116,35,34,'#2d263e')
  rect(359,123,25,26,dark);rect(361,124,23,23,'#675064')
  for(let x=363;x<384;x+=5)rect(x,125,1,23,'#988078')
  rect(350,114,31,13,'#162d36')
  rect(351,115,29,11,'#55dbbd')
  rect(352,116,27,9,'#167c75')
  rect(354,117,4,7,'#edffe8');rect(359,117,2,2,cream)
  line(359,119,357,121,cream,2);line(358,121,360,123,cream);line(360,120,362,120,cream)
  rect(366,120,10,2,cream);line(373,118,376,121,cream);line(373,123,376,120,cream)
  glow(366,120,26,'#64ffd0',.23)
  for(let j=0;j<3;j++){
    let x=308+j*13
    line(x,165,x+5,168,'#d6958c',2);line(x+5,169,x,172,'#d6958c',2)
  }
  for(let y of [158,192])for(let x=347;x<W;x+=8)rect(x,y,5,1,'#f6be87')
  // Rear rail
  rect(0,147,342,4,'#20182f');rect(0,147,342,1,'#a77780')
  for(let x=6;x<342;x+=41)rect(x,149,2,7,'#26182d')
 }
 function audience(time,front){
  for(let i=0;i<(front?25:24);i++){
   const x=round(i*(front?16:15)+noise(i,63)*5),p=i*3.5
   const y=round((front?217:139)+sin(time*2+p)*1.3+noise(i,57)*5)
   const col=front?'#19142e':['#211932','#281d39','#34213e'][i%3]
   const rim=['#63436d','#73406b','#93596e','#765284'][i%4]
   if(i%3===0||i%7===4){
    const s=sin(4*time+p),a=x+7,b=y-6
    const clr=[aqua,pink,'#fdb368','#a2abff'][i%4]
    line(a,b,a+s*3,b-6,clr,2);glow(a+s*3,b-5,7,clr,.35)
   }
   oval(x,y-1,14,14,rim);oval(x,y,14,14,col);rect(x-7,y,14,7,col)
   oval(x,y+9,20,9,col)
  }
 }
 let cachedKey=null,cachedW=0,cachedPixels=null
 const props=()=>({c,rect,oval,line,grad,glow,star,noise,taper,amp})
 function backdrop(key){
   if(cachedPixels&&key===cachedKey&&cachedW===screen.width){c.putImageData(cachedPixels,0,0);return}
   scenery()
   if(key!=='house')paintVenue(key,props())
   cachedKey=key;cachedW=screen.width
   try{cachedPixels=c.getImageData(0,0,screen.width,screen.height)}catch{cachedPixels=null}
 }
 const lightSets={opera:['#ff3151','#ffd17e','#e92156','#ffb067'],rain:['#9cc3ff','#87dffa','#ffe7a3','#749dff'],
   sunset:['#ffb46a','#ff6681','#fff7a5','#ff8b44'],neon:['#41ddff','#ff75e6','#9274ff','#51ffda'],orbit:['#729afe','#ac89fe','#65bcff','#cb71ff']}
 function light(t,e,key){
  const v=e<0?0:clamp(e*7)
  const flick=e<0?0:Math.exp(-4*e)
  for(let i=0;i<8;i++){
   let x=28+i*47,y=18
   const color=v?(i%2?'#ffc47e':'#ff90ad'):(lightSets[key]||['#ffc981','#a898ff','#f48db6','#81d9ff'])[i%4]
   let aim=x+(i%2===0?18:-18)+sin(t*.85+i*3.2)*11
   c.save();c.globalAlpha=.105+v*.055+flick*.23
   taper(y+1,83,x-3,x+4,aim-24,aim+25,color)
   c.restore()
   glow(x,21,23,color,.43+flick*.3);rect(x-5,y,10,2,color);rect(x-3,y,6,1,'#fffbeb')
   glow(aim,91,32,color,.23+flick*.24)
  }
  for(let j=0;j<28;j++){
   const x=33+noise(j,17)*319, y=27+((noise(j,29)*58+t*4)%58)
   if(sin(j*.7+t*2)<.2)continue
   if(j%5===1)star(x,y,1,'#fff0bd')
   else rect(x,y,1,1,'#f8ddfd')
  }
  glow(190,41,62,key==='opera'?'#cb193e':e<0?'#9056be':'#db7e6e',.30)
 }
 function monitor(x,y){
  taper(y,7,x+3,x+28,x,x+31,'#171328');rect(x,y+7,31,4,'#171128')
  rect(x+4,y,24,2,'#776081')
  rect(x+3,y+4,25,3,'#352c49');rect(x+23,y+8,3,1,pink)
 }


 // Each pose is composed of stepped pixels. No smoothing or affine stretching.
 const manual=Array(10).fill(-Infinity)
 const members=['soyo','taki','tomori','raana','anon','mutsumi','sakiko','uika','umiri','nyamu']
 // Key choreography by role. Stage positions are independent of the animation indices.
 const homes={
  anon:[48,105,12,5], soyo:[122,106,11,4], tomori:[192,106,0,0],
  taki:[262,90,0,0], raana:[332,103,14,5],
  mutsumi:[97,182,35,7], sakiko:[185,183,34,8]
 }
 const phase=[.16,.66,.78,.44,.08,.69,.02]
 function wander(index,t,seed){
  const [x,y,spread,depth]=homes[members[index]],salt=seed+index*65
  const cycle=1.36+noise(salt,19)*.94
  const u=t/cycle+phase[index]+(seed===42?0:noise(salt,65)*.53),n=Math.floor(u),part=u-n
  // Bound destinations, not individual frames, so that feet keep moving with the body.
  const goal=k=>{
   const dir=k%2===0?-1:1
   const range=(index===5&&dir>0||index===6&&dir<0)?22:spread
   return [dir*(.28+.72*noise(k+35,salt))*range,depth*(noise(k+99,salt+6)*2-1)]
  }
  const a=goal(n),b=goal(n+1),f=clamp(part/(.54+.36*noise(n+21,salt)))
  const move=.76*f+.24*smooth(f),dir=b[0]>a[0]?1:-1
  const dist=Math.abs(b[0]-a[0]),steps=Math.max(2,Math.round(dist/8.5))
  const pace=steps*pi*move
  const period=5.55+noise(21,salt)*1.63
  const offsets=[2.85,4.1,1.74,3.55,.39,1.02,3.04]
  const q=((t-offsets[index]-.34*noise(salt,42))%period+period)%period
  const height=spread===0?5:10+noise(salt,5)*6
  const delta=t-manual[index]
  const jump=delta>=0&&delta<.78?pop(delta,spread===0?7:15):pop(q,height)
  return {x:x+mix(a[0],b[0],move),y:y+mix(a[1],b[1],move),pace,dir,walk:spread>0&&f>0&&f<1,jump,
     blink:((t+.43*index+noise(salt)*.3)%3.37)<.108,tilt:sin(t*2.6+index)*.66}
 }
 function pop(q,h){
  if(q<0||q>.78)return 0
  if(q<.11)return -2*smooth(q/.11)
  if(q<.64){
    const v=(q-.11)/.53
    return 4*h*v*(1-v)-2*(1-v)
  }
  return -2.4*sin(pi*(q-.64)/.14)
 }
 function evaluate(t,hit,seed){
  const e=t-hit
  return members.slice(0,7).map((id,i)=>{
   const pose=wander(i,Math.min(t,hit),seed)
   if(e<0)return pose
   const settle=1-smooth(e/.17)
   pose.jump*=settle
   pose.walk=false;pose.blink=false;pose.tilt=0
   if(i<5){
    if(i===0){pose.alt=e>.29;if(e>2.6&&e<2.92)pose.x+=sin(e*91)*.9;pose.jump+=pop(e-.1,6);pose.x+=e>.44&&e<.72?sin(e*88)*1.3:0}
    else{
      pose.jump+=pop(e-[0,1.35,1.8,.03,.64][i],i===1?4:i===3?6:8)
      pose.blink=(e+i*.25)%2.8<.09
    }
    return pose
   }
   const lead=i===6
   const start=lead?.36:.76,dt=e-start,duration=lead?.81:1.31
   pose.track='front'
   pose.alt=lead
   const x0=pose.x,y0=pose.y
   pose.dir=1
   if(dt<0){
    if(lead){
     pose.jump+=e<.235?9*sin(pi*e/.235):-4*sin(pi*(e-.235)/.125)
     pose.x-=5*smooth((e-.2)/.12)
     pose.turn=e>.235
    }else{
     pose.jump+=pop(e-.145,4)
     pose.turn=e>.49
     pose.x-=4*smooth((e-.61)/.15)
    }
    return pose
   }
   const v=dt/duration
   if(v>1.03)return {...pose,gone:true}
   const ramp=.18
   const f=(v<ramp?v*v/(2*ramp):v-ramp/2)/(1-ramp/2)
   const total=421-x0
   pose.run=true;pose.phase=dt;pose.speed=clamp(v/ramp);pose.x=x0-(lead?5:4)+total*f
   pose.y=mix(y0,177,smooth(v*1.3))-(lead?2:-3)*sin(v*pi)
   pose.pace=(pose.x-x0+4)*pi/(lead?36:28)
   pose.jump=3.2*Math.pow(Math.max(0,-cos(2*pose.pace-1.68)),1.15)
   pose.spawnX=x0
   return pose
  })
 }
 function stamp(runs,x,y,min=0,max=40,shift=0){
  const fn=typeof shift==='function'
  let cur='',open=false
  for(const [i,j,w,color] of runs){
   if(j<min||j>=max||w<=0)continue
   if(color!==cur){
    if(open){c.fillStyle=cur;c.fill()}
    cur=color;c.beginPath();open=true
   }
   c.rect(round(x+i+(fn?shift(j):shift)),round(y+j),round(w),1)
  }
  if(open){c.fillStyle=cur;c.fill()}
 }
 function shadow(x,y,h,j){
  const scale=1-clamp(j/24)*.44
  oval(x,y+1,(h?35:32)*scale,5,'rgba(22,14,42,0.44)')
  oval(x,y+1,18*scale,3,'rgba(18,13,34,0.39)')
 }
 function doll(id,p,t){
  const v=cast[id+(p.costume?'Live':'')],f=p.alt?v.react:v.front
  const x=round(p.x)-20,y=round(p.y)-40
  const hop=Math.max(p.jump,0),bob=p.walk?Math.abs(sin(p.pace))*1.7:0
  const ybody=round(y-hop-bob)
  const headY=ybody+round(Math.max(0,-p.jump)*.9+p.tilt)
  const stride=p.walk?sin(p.pace)*p.dir:0,lean=p.walk?p.dir:0
  const drift=round(-stride*1.7)
  // Keep the standing pivot on the floor; offset the crown one beat behind the toes.
  stamp(f.back,x,headY,0,40,j=>j>=28?drift:0)
  const legs=f.suit
  for(let side=0;side<2;side++){
   const k=side===0?-1:1
   const kick=round(stride*k*3+k*clamp(hop/4)*2)
   const lift=round(Math.max(0,stride*k)*3+hop)
   for(const [i,j,w,col] of legs){
    if(j<36||j===36&&(id==='sakiko'||id==='mutsumi'||id==='soyo'||id==='taki'))continue
    const from=side===0?i:Math.max(i,20),to=side===0?Math.min(20,i+w):i+w
    if(to<=from)continue
    const dx=j<37?round(kick*.45):kick
    rect(x+from+dx,y+j-lift,to-from,1,col)
    if(j===36||j===37){const pad=y+j-lift-(ybody+35);if(pad>0)rect(x+from+dx,ybody+35,to-from,pad,col)}
   }
  }
  stamp(legs,x,ybody,0,['sakiko','mutsumi','soyo','taki'].includes(id)?37:36)
  if(p.walk||hop>2){
   const top=hop>2?27:30
   for(let s of [-1,1]){
    let ax=x+(s<0?11:26),lift=hop>2?4:round(s*stride*2)
    const col=legs.find(([i,j,w])=>j===29&&i<14&&i+w>11)?.[3]||'#b1a3b4'
    line(ax,ybody+28,ax+s*(hop>2?4:1),ybody+top-lift,col,3)
    rect(ax+s*(hop>2?4:1),ybody+top+1-lift,3,3,'#ffe2d0')
   }
  }
  stamp((p.blink?v.closed:f.head),x+lean,headY)
 }
 // New right-facing key poses. Shadowed far arm and leg precede the near limbs.
 function runner(id,p){
  const blue=id==='sakiko',hair=blue?'#b6c8ef':'#dae7d4',shade=blue?'#93a7d3':'#b3cbb8'
  const shirt=blue?'#fbf4ee':'#4b4a70',cuff=blue?'#d7ccd6':'#edddc6',hem=blue?'#b8adbf':'#424064'
  const shoe=blue?'#493b50':'#88554b',mid=blue?'#dad0dc':'#68678b'
  const v=p.run?p.speed:0,k=p.run?cos(p.pace+.46):0
  const x=round(p.x),ground=round(p.y),y=ground-round(Math.max(0,p.jump))
  const move=round(5*v),hx=x+move,hy=y-40+round(Math.max(0,-p.jump)*.65)
  function r(a,b,w,h,col){rect(hx+a,hy+b,w,h,col)}
  function leg(s){
    const u=((p.pace/(pi*2)+(s<0?.5:0))%1+1)%1
    const dist=blue?72:56,reach=dist*.135
    const flight=clamp((u-.27)/.73)
    const fx=u<.27?reach-u*dist:-reach*cos(flight*pi)-7*sin(flight*2*pi)
    const fy=u<.27?0:-sin(pi*flight)*(7+2*sin(flight*2*pi))
    const footX=x+round(mix(s*2,fx,v)),footY=ground+round(fy*v)-2
    const kneeX=x+round((footX-x)*.5)+2,kneeY=y-5+Math.min(0,round(fy/2))
    line(x-2,y-9,kneeX-1,kneeY,'#facfbe',3)
    line(kneeX-1,kneeY,footX-2,footY-1,s===1?'#fff4e2':'#d8c7cb',3)
    rect(footX-2,footY,6,2,shoe)
    rect(footX-2,footY-1,4,1,shoe)
  }
  function arm(s){
    const a=s*k,pos=x+move*.55
    const elbowX=round(pos-7*a-2),elbowY=y-12
    const handX=round(pos-15*a),handY=y-10-round(Math.abs(a)*3.5)-round(Math.max(0,-a)*2)
    line(pos-1,y-15,elbowX,elbowY,s===1?shirt:hem,4)
    line(elbowX,elbowY,handX,handY,s===1?shirt:mid,3)
    rect(handX,handY,3,3,cuff);rect(handX+(a>0?-2:2),handY-1,3,3,'#ffdfcf')
  }
  leg(-1);arm(-1);leg(1)
  // Hair takes a little longer to turn than the face. Tips oscillate at half a stride.
  const sweep=p.run?smooth(p.phase/.16):0
  for(let j=0;j<11;j++){
   const lag=sin(p.pace*.83-j*.53)
   const dx=-11-Math.floor(j*(.05+(blue?1.97:1.68)*sweep))
   const dy=11+round(1.68*j*(1-sweep)+sweep*(.65*j+lag*1.5))
   r(dx-1,dy,blue?9:12,blue?5:(j>8?5:8),shade)
   r(dx-1,dy,blue?7:9,blue?3:(j>8?3:6),hair)
  }
  if(blue){
   line(hx+10,hy+14,hx+9-round(25*sweep),hy+30-round(6*sweep),shade,4)
   line(hx+8,hy+16,hx+7-round(34*sweep),hy+29-round(3*sweep),hair,3)
  }
  rect(x-5,y-17,12,8,shirt)
  taper(y-11,6,x-6,x+5,x-10-round(v*2),x+7,hem)
  rect(x-9-round(v*2),y-6,15,1,mid)
  for(let i=0;i<3;i++)line(x-4+i*4,y-10,x-6+i*4,y-7,mid)
  rect(x+3,y-14,3,3,blue?'#443447':'#e9dec4')
  arm(1)
  // Direct side view in the same coarse pixels and hair palette as V5.
  const rows=[[-6,14],[-9,20],[-11,24],[-13,28],[-14,30],[-14,30],[-14,30],[-14,30],[-14,30],[-14,29],[-13,26],[-11,20]]
  rows.forEach(([l,w],i)=>r(l,i*2,w,2,hair))
  r(-1,13,16,10,'#fff6ee');r(1,22,12,3,'#fff6ee')
  r(-3,18,4,4,'#ffdecb');r(0,22,4,2,'#ffc5c7')
  r(-6,6,7,2,blue?'#dfebff':'#f3f7e3')
  r(-3,11,4,8,hair);r(-4,12,2,7,shade)
  if(blue){
    r(2,9,2,6,shade);r(4,11,4,3,hair);r(10,9,4,6,hair)
    r(-16,11,6,6,'#3b364e');r(-17,10,3,4,'#3b364e')
    r(-14,14,2,6,ink);r(-17,13,2,2,'#776382')
    r(4,16,6,1,ink);r(7,18,2,2,'#865339')
    r(13,16,2,1,ink);r(14,18,1,2,'#865339')
    r(10,22,3,2,'#b76976');r(-1,15,2,5,'#5fbee2');r(-2,18,3,2,'#9ee9fb')
    if(p.run){r(-5,18+round(k),3,2,'#a3ddf9');r(-17,10,3,2,'#534365');r(-16,13,4,1,'#534365')}
  }else{
    r(0,11,15,4,hair);r(-1,15,2,7,hair);r(-3,21,3,3,shade);r(4,10,2,4,shade);r(11,11,2,4,shade)
    r(5,16,6,2,ink);r(7,18,4,2,'#936f48');r(7,20,4,2,'#efd283')
    r(13,16,2,2,ink);r(14,18,1,3,'#ad845c')
  }
 }


 function kit(x,y,time,e){
  // Snare, kick drum, two toms, cymbals and drumsticks.
  const roll=e<0?0:sin(time*21)
  for(let s of [-1,1]){
    const a=x+s*17
    rect(a,y-15,1,22,'#8a768a')
    line(a,y+3,a-4,y+7,ink);line(a,y+3,a+4,y+7,ink)
    const cy=y-15+(s===1?0:3)
    oval(a,cy,16,4,'#af7252');rect(a-7,cy-1,14,1,gold);rect(a-2,cy-2,4,1,'#ffe7b3')
    line(x+s*5,y-7,a,cy-4+roll*s*5,'#ffc498')
    rect(x+s*6-6,y-7,12,9,ink);rect(x+s*6-5,y-6,10,6,'#996788')
    rect(x+s*6-5,y-7,10,2,'#f1cbd9')
  }
  oval(x,y,20,19,ink);oval(x,y,18,17,'#b599b9');oval(x,y,16,15,'#332041')
  star(x,y,3,'#e7aac7')
 }
 function instrument(id,p,t,e){
   const x=round(p.x),y=round(p.y)-round(Math.max(0,p.jump))
   const power=e<0?.15:1
   if(id==='sakiko'){
     for(let side of [-1,1])line(x+side*12,y-7,x-side*10,y,ink,2)
     rect(x-18,y-12,37,7,ink);rect(x-16,y-10,33,4,cream)
     for(let j=0;j<7;j++)rect(x-13+j*4,y-10,2,3,ink)
     rect(x-10,y-14+sin(t*16),4,4,'#ffe7cd');rect(x+6,y-14-sin(t*16),4,4,'#ffe7cd')
     return
   }
   if(id==='taki'||id==='nyamu'){kit(x,(p.air?y:Math.min(91,round(p.y)))+1,t,p.air?1:e);return}
   if(id==='tomori'){
    const b=round(p.y)
    line(x+9,b-2,x+9,b-16,'#302139',2)
    line(x+9,b-15,x+4,b-17,'#a28d9e',2)
    oval(x+4,b-17,6,4,'#372c48')
    rect(x+3,b-18,3,1,'#b6b4d8')
    rect(x+6,b-2,9,2,'#352740')
    return
   }
   if(id==='uika'){line(x+11,y-16,x+11,y,ink,2);oval(x+9,y-16,7,4,ink)}
   const tint=p.spare?gold:{uika:'#edc28c',mutsumi:'#9eaff4',umiri:'#4cb6b5',raana:'#915064',soyo:'#c97b4b',anon:'#76d4c9'}[id]
   const wing={uika:'#8e584b',mutsumi:'#594987',umiri:'#215477',raana:'#5e2e48',soyo:'#844134',anon:'#3f8897'}[id]
   const g=y-7,bob=round(power*1.7*sin(t*9))
   line(x-8,y-14,x-5,g,'#493144',2)
   const end=x+(id==='soyo'?25:21)
   line(x-3,g,end,g-9+bob,ink,3);line(x-3,g,end,g-9+bob,'#c68e76',1)
   rect(end,g-10+bob,5,4,tint);rect(end+1,g-11+bob,3,1,cream)
   oval(x-6,g+1,15,12,wing);oval(x-6,g,13,10,tint)
   rect(x-1,g-3,5,6,wing)
   line(x-6,g+1,x+2,g-2,'#ffeaab')
   rect(x+8,g-4,4,3,'#ffe4ce')
   rect(x-9,g-2+round(1.8*sin(21*t)*power),4,3,'#fff0e2')
   if(id==='raana'&&e>=0&&e<.46){star(x-4,g-1,round(5*(1-e/.46))+1,'#fffbce');glow(x-4,g,21,gold,.52)}
 }
 function dashFX(p,lead,after){
   if(!p.run)return
   const sp=p.speed,cl=lead?'#b7dbff':'#d2f4da'
   if(!after){
    for(let j=0;j<7;j++){
      const q=(p.phase*5+j*.34)%1
      const right=round(p.x-15-q*35)
      const l=round((12+17*noise(j,8))*sp*(1-q))
      if(right-l>p.spawnX-14)rect(right-l,p.y-34+noise(j,3)*26,l,1,j%3===0?cream:cl)
    }
   }
   for(let j=0;j<9;j++){
    const q=(p.phase*3.3+j*.25)%1
    const x=p.x-11-sp*(q*73+noise(j)*8),y=p.y-2-q*q*7*noise(j,5)
    if(x<p.spawnX-15||j%2!==Number(after))continue
    const w=round(1+q*7)
    c.globalAlpha=(1-q)*.85
    oval(x,y,w*2,w,'#ffebcc');c.globalAlpha=1
   }
 }
 function human(p,id,t){
  if(p.gone)return
  shadow(p.x,p.y,true,p.jump)
  dashFX(p,id==='sakiko',false)
  if(p.turn||p.run)runner(id,p)
  else doll(id,p,t)
  dashFX(p,id==='sakiko',true)
 }
 function mark(x,y,text,bg){
   x=round(x);y=round(y)
   rect(x-6,y-8,13,15,ink);rect(x-8,y-6,17,11,ink);rect(x-1,y+6,3,4,ink)
   rect(x-5,y-7,11,13,bg);rect(x-7,y-5,15,9,bg);rect(x,y+6,1,2,bg)
   if(text==='!'){rect(x-1,y-5,3,6,'#a22448');rect(x-1,y+2,3,2,'#a22448')}
   else{rect(x-2,y-5,5,2,ink);rect(x+2,y-4,2,4,ink);rect(x,y-1,2,2,ink);rect(x,y+2,2,2,ink)}
 }
 const actorNames=['长崎素世','椎名立希','高松灯','要乐奈','千早爱音','若叶睦','丰川祥子','三角初华','八幡海铃','祐天寺若麦']
 const actorColors=['#ffe2af','#e4c7ff','#d6dbff','#eff9ff','#ffbbcc','#c0f5cc','#c5d6ff','#ffdc99','#aaf9eb','#ffbbde']
 function captions(t,e,poses,show){
   const R=screen.width/W
   out.save()
   out.setTransform(R,0,0,R,0,0)
   out.textAlign='center';out.textBaseline='middle'
   function label(text,x,y,color,size,fam='"PingFang SC","Noto Sans CJK SC",system-ui,sans-serif',bold=800){
    out.fillStyle=color;out.font=bold+' '+(size*R)+'px '+fam
    out.save();out.scale(1/R,1/R);out.fillText(text,round(x*R),round(y*R));out.restore()
   }
   const start=e>=0
   if(!start&&['stay','miss'].includes(show?.ev?.fx)&&show.age<5.2){
    label(show.ev.fx==='stay'?'春 日 影':'春 ？ 影',192,35.7,'#fff2c1',15.3)
   }else if(e<2.34&&start){
    label('春 日 影',192,36.4,'#ffaf76',15.3)
    label('春 日 影',192,35.7,'#fff2c1',15.3)
   }else if(!start&&!poses.some(p=>p.air)){
    out.font='italic 900 '+(17*R)+'px system-ui,sans-serif'
    out.save();out.scale(1/R,1/R)
    out.fillStyle='#6e50a3';out.fillText(show?.team?.logo||'MyGO!!!!!',192*R,37*R)
    out.fillStyle=show?.team?.theme==='opera'?'#ffdda1':'#c1f4ff';out.fillText(show?.team?.logo||'MyGO!!!!!',192*R,36*R)
    out.restore()
   }
   for(let i=5;i<poses.length;i++){
    const p=poses[i]
    if(!p||p.run||p.gone||p.turn||p.x>360||p.air||show?.live)continue
    const x=round(p.x),y=round(p.y+10)
    const id=p.person??i,color=actorColors[id]
    out.fillStyle='rgba(27,19,45,0.96)';out.fillRect(x-22,y-6.5,44,13)
    out.fillStyle=color;out.fillRect(x-22,y+6.5,44,1)
    label(actorNames[id],x,y+.3,color,id===9?8.4:9.4,'"PingFang SC","Noto Sans CJK SC",system-ui,sans-serif',900)
   }
   if(!start&&show?.team&&!poses.some(p=>p.air)&&!show.cucumis){
     for(const i of [4,0,2,1,3]){
       const id=show.team.order[i],x=i===3?322:homes[members[i]][0]
       out.fillStyle='rgba(24,15,38,0.95)';out.fillRect(x-24,116.5,48,13.5)
       out.fillStyle=actorColors[id];out.fillRect(x-24,116.5,48,1.2)
       label(actorNames[id],x,123.6,actorColors[id],id===9?8.3:9.2,'"PingFang SC","Noto Sans CJK SC",system-ui,sans-serif',900)
     }
   }
   if(e>=2.62){
     const u=smooth((e-2.62)/.12)
     const remote=poses[0].person!==0
     const left=remote?110:round(focusPoint(poses[0])+67)
     // Tomori is now beside Soyo. Place the balloon below her face.
     const top=remote?155:round(focusY+7+(poses[2].y-poses[0].y-14)*zoom+8*(1-u))
     const w=164
     out.save();out.globalAlpha=u
     out.fillStyle='#22152d';out.fillRect(left-2,top,w+4,45);out.fillRect(left,top-2,w,49)
     out.fillStyle='rgba(18,15,34,0.5)';out.fillRect(left+4,top+46,w,4)
     out.fillStyle='#ffefcf';out.fillRect(left,top,w,43)
     for(let i=0;i<7;i++){
      out.fillStyle='#22152d';out.fillRect(left-4-i,top+9-i,4+i,3)
      out.fillStyle='#ffefcf';out.fillRect(left-1-i,top+9-i,3+i,2)
     }
     out.fillStyle='#84455b';out.fillRect(left+7,top-7,47,14)
     label(remote?'素世来电':'长崎素世',left+30,top+.5,'#fff4d8',8.7)
     label('为什么要演奏',left+w/2,top+15.3,'#402137',12.4)
     label('《春日影》？！',left+w/2+3,top+31.4,'#9a3555',14.4)
     out.restore()
   }
   out.restore()
 }
 // Keep both faces inside the final shot, even at the limits of Soyo's walk.
 const zoom=3.05,focusY=166
 function focusPoint(p){return Math.min(132,round((p.x-homes.tomori[0])*zoom+319))}
 c=out
 const motion=createMotion({c,rect,oval,star,line,glow,mark})
 // A secret eight-beat show replaces the stage until the next downbeat.
 function vegetableShow(t,age){
   const beat=Math.max(0,sin(age*4*pi))
   rect(0,0,W,115,'rgba(16,72,46,0.33)')
   for(let j=0;j<5;j++){
     const x=48+j*72
     taper(4,99,x-7,x+7,x-34,x+34,'rgba(161,251,136,0.25)')
     star(x+24,51+sin(age*6+j)*6,2+beat*2,j%2?gold:aqua)
     const id=members[[4,0,2,1,3][j]]
     const jump=Math.round((j===2?15:10)*Math.max(0,sin(age*4*pi-.25*j)))
     const y=100-jump
     shadow(x,100,false,jump)
     // A bumpy skin, a blossom at the tip, and a different sway for each player.
     const sway=sin(age*4*pi+j*.8)*4
     for(let k=0;k<31;k++){
       const u=x+sway*k/30+2*sin(k*.12),w=k===0||k===30?3:k<3||k>27?5:7
       rect(u-w-1,y-k-1,w*2+3,2,ink)
       rect(u-w,y-k,w*2+1,1,'#2b8153')
       rect(u-w+1,y-k,w,1,'#79d977')
       if(k%5<2)rect(u+(k%10<5?3:-3),y-k,2,1,'#b9fa89')
     }
     rect(x+sway-1,y-33,3,4,'#6fb358')
     star(x+sway+1,y-33,3,gold)
     for(const s of [-1,1])rect(x+sway*.7+3*s,y-23,2,3,ink)
     rect(x+sway*.7,y-19,3,beat>.5?3:1,ink)
     instrument(id,{x,y,jump:0,air:true},age,age)
   }
   for(const x of [72,143,210,280])monitor(x,106)
   audience(t,false)
   const viewers=[]
   for(const [j,i] of [4,0,2,1,3,5,6,7,8,9].entries()){
     const p={x:21+38*j,y:184,jump:0,tilt:0,blink:false}
     viewers[i]=p
     shadow(p.x,p.y,true,0)
     doll(members[i],p,t)
   }
   audience(t,true)
   out.imageSmoothingEnabled=false
   
   const scale=screen.width/W
   out.save()
   out.setTransform(1,0,0,1,0,0)
   out.textAlign='center';out.textBaseline='middle';out.font='italic 900 '+(14*scale)+'px system-ui,sans-serif'
   out.fillStyle='#183e32';out.fillText('Ave Cucumis',192*scale,37*scale)
   out.fillStyle='#d0ff89';out.fillText('Ave Cucumis',192*scale,36*scale)
   out.restore()
   return viewers
 }
 function draw(t,hit=Infinity,seed=42,show=null){
   const R=screen.width/W,Ry=screen.height/H
   out.save()
   out.setTransform(R,0,0,Ry,0,0)
   out.imageSmoothingEnabled=false
   try{
   const e=t-hit,poses=evaluate(t,hit,seed)
   const live=show&&e<0
   if(live)motion.walk(poses,t,show)
   else for(let i=0;i<5;i++){poses[i].person=show?.team?.order[i]??i;poses[i].onStage=true}
   const people=[]
   poses.forEach((p,i)=>{people[p.person??i]=p})
   if(live&&show.ev?.key==='solo'&&people[3])people[3].spare=show.age>.85&&show.age<3
   const key=show?.team?.theme||'house'
   backdrop(key)
   light(t,e,key)
   if(show?.cucumis)return vegetableShow(t,show.age)
   if(show?.curtain){
     const {age,id}=show.curtain
     for(let i=0;i<5;i++){
       const p=poses[i]
       p.walk=false
       p.jump=(id===24?15:7)*Math.max(0,sin(age*6.28-i*.7))
       p.tilt=2*sin(age*4+i)
       if(id===3)p.x+=.44*(192-p.x)
     }
   }
   if(live)venueMotion(key,t,props(),show)
   if(live)motion.back(t,show)
   if(poses.some(p=>p.air)&&!(['stay','miss'].includes(show?.ev?.fx)&&show.age<5.2)){
     c.save();c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.textBaseline='middle';c.font='italic 900 '+(17*R)+'px system-ui,sans-serif'
     c.fillStyle='#6e50a3';c.fillText(show?.team?.logo||'MyGO!!!!!',192*R,37*Ry)
     c.fillStyle=key==='opera'?'#ffdda1':'#c1f4ff';c.fillText(show?.team?.logo||'MyGO!!!!!',192*R,36*Ry);c.restore()
   }
   for(let i=0;i<2;i++){
    star(i?237:147,35,3,e>=0?gold:aqua)
    rect(i?226:155,44,4,1,e>=0?gold:pink)
   }
   for(let j=0;j<41;j++){
    let h=round(2+(e<0?2:5)*(.5+.5*sin(j*.67+6*t))*noise(j,31))
    rect(131+3*j,54-h,2,h,e<0?'#6d7cc1':'#f8a477')
   }
   function musician(i){
     const p=poses[i]
     if(!p.air)shadow(p.x,p.y,false,p.jump)
     const player=p.person??i
     p.costume=player>=5
     doll(members[player],p,t)
     instrument(members[player],p,t,live&&show.focus>.1&&(show.live||show.stats[1]>=50)?1:e)
   }
   for(let i of [1,0,3,4,2])if(!poses[i].air)musician(i)
   for(let x of [72,143,210,280])monitor(x,106)
   audience(t,false)
   if(live)motion.trails(t,show,poses)
   for(let i of [1,4,0,3])if(poses[i].air)musician(i)
   for(let j=0;j<2;j++){
     const q=e-(j===0?.36:.76)
     if(q<0||q>1.55)continue
 
     for(let i=0;i<9;i++){
      const age=q-noise(i,25)*.09
      if(age<=0||age>.43)continue
      const x=poses[6-j].spawnX
      if(!x)continue
      const r=age/.43
      c.globalAlpha=.82*(1-r)
      oval(x-6-i*2-r*12,182-12*r*noise(i,55),7+6*r,5+6*r,'#ffe8d2')
      c.globalAlpha=1
     }
   }
   if(e>=0&&e<2.45){
    const intensity=.35+.35*Math.cos((e-1.03)*6)
    taper(151,44,382,384,303,384,'rgba(255,223,140,0.13)')
    glow(382,168,48,gold,intensity)
    if(e>1.04&&e<1.32||e>1.96&&e<2.25)star(368,153,4,cream)
   }
   if(e>0&&e<.8)glow(poses[6].x,170,54,'#ffc883',.4*(1-e/.8))
   for(let i=5;i<poses.length;i++)if(poses[i])human(poses[i],members[poses[i].person??i],t)
   if(e>=0&&e<.38)mark(poses[6].x,poses[6].y-52-Math.max(0,poses[6].jump),'!',gold)
   if(e>=.24&&e<.76)mark(poses[5].x,poses[5].y-52-Math.max(0,poses[5].jump),'?','#ddffda')
   if(e>=0&&e<.18){c.globalAlpha=.18*(1-e/.18);rect(0,0,W,216,'#ffefc7');c.globalAlpha=1}
   audience(t,true)
   if(live)motion.front(t,show,people)
   captions(t,e,poses,show)
   if(show?.curtain)curtainCall(out,screen,show.curtain,people,show.team.order)
   return people
   }finally{out.restore()}
 }
 return {draw,evaluate,hop(i,t){manual[i]=t},clearJumps(){manual.fill(-Infinity)}}
}


export {makeStage}
