// A looping curtain call drawn over the live performers in stage coordinates.
function curtainCall(out,screen,scene,people,order){
 const {id,title,age:t}=scene
 if(id===7)return
 const {sin,cos,abs,round,PI}=Math
 const f=x=>x-Math.floor(x),gold='#ffdc80',pink='#ff90ac',mint='#9effdc',white='#fff9ea',night='#211634',blue='#acdaff'
 const colors=[gold,pink,mint,white,blue]
 out.save();out.scale(screen.width/384,screen.height/216)
 function box(x,y,w,h,col){out.fillStyle=col;out.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,u,v,col,w=1){out.beginPath();out.moveTo(x,y);out.lineTo(u,v);out.strokeStyle=col;out.lineWidth=w;out.stroke()}
 function dot(x,y,r,col){out.fillStyle=col;out.beginPath();out.arc(x,y,r,0,PI*2);out.fill()}
 function text(s,x,y,col,size=9){out.textAlign='center';out.font='bold '+size+'px "Microsoft YaHei",sans-serif';out.fillStyle=col;out.fillText(s,x,y)}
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
       if(f(t*.5)<.05)box(0,0,384,216,'#ffffff55')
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
 box(0,181,384,35,'#150e28ee');box(0,181,384,1,gold)
 text('✦  '+String(id+1).padStart(2,'0')+'   '+title+'  ✦',192,202,white,13)
 out.restore()
}
