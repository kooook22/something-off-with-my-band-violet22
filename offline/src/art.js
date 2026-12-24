const glyphs={
 soundwave:'M0 7H2V11H0ZM4 4H6V14H4ZM8 0H10V18H8ZM12 3H14V15H12ZM16 6H18V12H16Z',
 sound:'M0 6H4V4H6V2H9V16H6V14H4V12H0ZM11 6H13V12H11ZM13 2H15V4H17V14H15V16H13V13H15V5H13Z',
 silent:'M0 6H4V4H6V2H9V16H6V14H4V12H0ZM11 6H13V8H15V6H17V8H15V10H17V12H15V10H13V12H11V10H13V8H11Z',
 pause:'M3 2H7V16H3ZM11 2H15V16H11Z',
 start:'M3 1H6V3H9V5H12V7H15V11H12V13H9V15H6V17H3Z',
 reset:'M0 6H2V4H4V2H6V5H14V7H16V14H14V16H5V13H13V8H6V11H4V9H2V8H0Z',
 cross:'M2 2H5V5H8V7H10V5H13V2H16V5H13V8H11V10H13V13H16V16H13V13H10V11H8V13H5V16H2V13H5V10H7V8H5V5H2Z',
 help:'M3 2H5V1H13V3H15V8H13V10H11V12H7V8H10V6H12V4H6V7H3ZM7 14H11V17H7Z',
 heart:'M1 4H3V2H7V4H11V2H15V4H17V10H15V12H13V14H11V16H7V14H5V12H3V10H1Z M4 5V7H6V5Z',
 music:'M6 3H11V2H17V14H15V16H11V15H10V12H12V11H15V6H11V7H8V15H6V17H2V16H1V13H3V12H6Z',
 bolt:'M8 0H15V2H13V4H11V7H16V9H14V11H12V13H10V15H8V17H5V14H6V10H2V8H4V5H6V3H8Z',
 bag:'M5 1H13V4H15V6H17V16H1V6H3V4H5ZM7 3V5H11V3ZM4 9V11H14V9ZM5 12V14H13V12Z',
 phone:'M3 1H7V6H5V8H7V10H9V12H12V10H17V15H15V17H10V15H7V13H5V11H3V8H1V3H3ZM11 0H15V2H17V7H15V4H13V2H11Z',
 flower:'M7 0H11V2H13V5H17V10H14V12H16V16H10V14H8V16H2V12H4V10H0V5H5V2H7ZM7 7V11H11V7Z',
 ticket:'M1 3H17V7H15V11H17V15H1V11H3V7H1ZM10 5V7H12V5ZM10 8V10H12V8ZM10 11V13H12V11Z'
}
function icon(name){return '<svg viewBox="0 0 18 18" aria-hidden="true"><path fill-rule="evenodd" d="'+glyphs[name]+'"/></svg>'}
function night(){
 const sky=document.querySelector('#city'),ctx=sky.getContext('2d')
 const w=sky.width=Math.ceil(innerWidth/3),h=sky.height=Math.ceil(innerHeight/3)
 let r=735
 const rng=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296)
 function block(x,y,b,d,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.round(b),Math.round(d))}
 const grad=ctx.createLinearGradient(0,0,0,h)
 for(let [r,c] of [[0,'#19193e'],[.36,'#46356b'],[.61,'#98546f'],[.69,'#ec9672'],[1,'#231847']])grad.addColorStop(r,c)
 block(0,0,w,h,grad)
 for(let j=0;j<w*.55;j++){
   let x=rng()*w,y=rng()*h*.55
   block(x,y,1,1,rng()>.8?'#ffd994':'#b59ecd99')
   if(j%19===1){block(x-1,y,3,1,'#ffe4b7');block(x,y-1,1,3,'#ffe4b7')}
 }
 for(let j=0;j<32;j++){
   let x=rng()*w,y=(.32+rng()*.33)*h
   for(let k=0;k<3;k++)block(x-14*rng(),y+k*2,rng()*48+11,2,'#d997a729')
 }
 const mx=w<250?w*.82:w*.085,my=w<250?h*.067:h*.17
 if(h>242||w>372)for(let y=-10;y<=10;y++){
   let dx=Math.floor(Math.sqrt(103-y*y))
   for(let x=-dx;x<dx;x++)if((x-4)**2+(y+4)**2>84)block(mx+x,my+y,1,1,'#ffe0a9')
 }
 for(let layer=0;layer<4;layer++){
   const ink=['#5a365e','#3a2852','#251e42','#151332'][layer]
   for(let x=-10;x<w;){
     const size=7+Math.floor(rng()*(17+layer*3)),height=h*(.32+rng()*.21-layer*.055),base=h-height
     block(x,base,size,height+2,ink)
     if(rng()>.5){block(x+3,base-4,size*.45,4,ink);block(x+5,base-11,1,9,ink);block(x+5,base-12,1,1,'#ed7489')}
     for(let y=base+3;y<h;y+=4)for(let a=x+2;a<x+size-2;a+=4){
       if(rng()>.49)block(a,y,2,2,rng()>.65?'#ffd79889':rng()>.5?'#fe91a04f':'#8874c44f')
     }
     x+=size+Math.floor(rng()*3)
   }
 }
 block(0,0,w,h,'#100e2b22')
}
function portrait(id,react=false,canvas=document.querySelector('#head')){
 const ctx=canvas.getContext('2d')
 const {head,back,suit}=cast[id][react?'react':'front']
 ctx.clearRect(0,0,48,48)
 for(let layer of [back,suit,head]){
   for(let [x,y,width,color] of layer){ctx.fillStyle=color;ctx.fillRect(x+4,y+4,width,1)}
 }
}
night()
addEventListener('resize',night)
