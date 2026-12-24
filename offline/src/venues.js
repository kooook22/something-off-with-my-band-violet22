// The 384 × 216 background is painted once per venue. Moving light stays separate.
function paintVenue(key,brush){
 const {c,rect,oval,line,grad,glow,star,noise,taper,amp}=brush
 const {sin,cos,PI,round,abs}=Math
 const ink='#170e24',gold='#f6bd65',cream='#fff3bb'
 function mirror(fn){for(let j=0;j<2;j++){c.save();if(j){c.translate(384,0);c.scale(-1,1)}fn();c.restore()}}
 function floor(top,bottom,trim){
   grad(80,39,top,bottom)
   for(const y of [81,85,91,99,108,116])rect(0,y,384,1,'#180e284f')
   for(let j=-10;j<=10;j++)line(192+21*j,80,192+30*j,118,'#ffd79b19')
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
     if((j+i)%2===0)taper(81+j*6+j*j*.25,6+j*.55,192+w*i,192+w*(i+1),192+(w+2)*i,192+(w+2)*(i+1),'#ffaa833e')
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
     taper(12,59,x+8,x+18,x+25,x+35,'#d3f8ff20')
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
   for(let x=2;x<384;x+=44)taper(80,35,x,x+34,x-6,x+39,'#a7e2fc36')
   grad(151,65,'#22354e','#4a6585')
   for(let i=0;i<95;i++)rect(384*noise(i),151+noise(i,8)*65,noise(i,7)*22,1,'#a8deff27')
   rect(129,25,126,21,'#132e4edb');rect(129,46,126,1,'#acebff')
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
     line(x,y+6,x-1,y+10,'#acf4ff8a')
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
