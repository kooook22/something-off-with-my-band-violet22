// 384 × 216 logical pixels. All motion is evaluated from seconds, cast and seed.
function makeStage(screen,newCanvas,cast){
 const W=384,H=216,px=newCanvas(W,H),cache=newCanvas(W,H)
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
  const steps=Math.max(1,Math.ceil(Math.abs(u-x)),Math.ceil(Math.abs(v-y))),s=round(size)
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
  for(let i=0;i<86;i++)rect(383*noise(i),83+31*noise(i,8),2+noise(i,1)*15,1,'#ffb17f31')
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
   rect(0,y,W,1,'#342643');rect(0,y+1,W,1,'#a981972e')
   for(let x=0;x<430;x+=68)rect(x+j*31%68,y+1,1,7+j,'#35273f94')
  }
  for(let j=0;j<160;j++)rect(noise(j,10)*383,137+noise(j,26)*79,noise(j,8)*19+2,1,'#eda68c16')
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
 scenery()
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
 const halls=new Map([['house',cache]])
 const props=()=>({c,rect,oval,line,grad,glow,star,noise,taper,amp})
 function backdrop(key){
   if(!halls.has(key)){
     const canvas=newCanvas(W,H),prev=c
     c=canvas.getContext('2d')
     try{
       c.drawImage(cache,0,0)
       paintVenue(key,props())
       halls.set(key,canvas)
     }finally{c=prev}
   }
   return halls.get(key)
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
  oval(x,y+1,(h?35:32)*scale,5,'#160e2a70')
  oval(x,y+1,18*scale,3,'#120d2264')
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
     out.fillStyle='#120f2280';out.fillRect(left+4,top+46,w,4)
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
 c=px.getContext('2d')
 const motion=(typeof createMotion==='function'?createMotion:require('./motion.js'))({c,rect,oval,star,line,glow,mark})
 // A secret eight-beat show replaces the stage until the next downbeat.
 function vegetableShow(t,age){
   const beat=Math.max(0,sin(age*4*pi))
   rect(0,0,W,115,'#10482e55')
   for(let j=0;j<5;j++){
     const x=48+j*72
     taper(4,99,x-7,x+7,x-34,x+34,'#a1fb8840')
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
   out.drawImage(px,0,0,screen.width,screen.height)
   const scale=screen.width/W
   out.save()
   out.textAlign='center';out.textBaseline='middle';out.font='italic 900 '+(14*scale)+'px Arial'
   out.fillStyle='#183e32';out.fillText('Ave Cucumis',192*scale,37*scale)
   out.fillStyle='#d0ff89';out.fillText('Ave Cucumis',192*scale,36*scale)
   out.restore()
   return viewers
 }
 function draw(t,hit=Infinity,seed=42,show=null){
   const e=t-hit,poses=evaluate(t,hit,seed)
   const live=show&&e<0
   if(live)motion.walk(poses,t,show)
   else for(let i=0;i<5;i++){poses[i].person=show?.team?.order[i]??i;poses[i].onStage=true}
   const people=[]
   poses.forEach((p,i)=>{people[p.person??i]=p})
   if(live&&show.ev?.key==='solo'&&people[3])people[3].spare=show.age>.85&&show.age<3
   const key=show?.team?.theme||'house'
   c.imageSmoothingEnabled=false;c.drawImage(backdrop(key),0,0)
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
     c.save();c.textAlign='center';c.textBaseline='middle';c.font='italic 900 17px Arial'
     c.fillStyle='#6e50a3';c.fillText(show?.team?.logo||'MyGO!!!!!',192,37)
     c.fillStyle=key==='opera'?'#ffdda1':'#c1f4ff';c.fillText(show?.team?.logo||'MyGO!!!!!',192,36);c.restore()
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
    taper(151,44,382,384,303,384,'#ffdf8c22')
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
   const z=poses[0].person===0?smooth((e-2.34)/.245):0,magnify=1+(zoom-1)*z
   const x1=poses[0].x*zoom-focusPoint(poses[0])
   const y1=poses[0].y*zoom-focusY
   out.imageSmoothingEnabled=false
   out.drawImage(px,-round(x1*z*screen.width/W),-round(y1*z*screen.height/H),round(screen.width*magnify),round(screen.height*magnify))
   captions(t,e,poses,show)
   if(show?.curtain)curtainCall(out,screen,show.curtain,people,show.team.order)
   return people
 }
 return {draw,evaluate,hop(i,t){manual[i]=t},clearJumps(){manual.fill(-Infinity)}}
}
if(typeof module!=='undefined')module.exports=makeStage
