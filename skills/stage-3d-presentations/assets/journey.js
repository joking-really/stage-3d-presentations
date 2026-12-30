// Canvas chapters. All dimensions inside the art director use a 1000-unit field.
// The same renderer drives the chooser, deck playback, and reduced-motion stills.
function stageJourney(canvas,design,frame){
 const {width:w,height:h}=canvas,c=canvas.getContext('2d'),{x,y,size,index=0,time=0,progress=0,phase=1,word='',count=1}=frame
 const n=design.number,f=Math.floor(n/10),j=n%10,[bg,fg,a,b,m]=design.palette
 const pi=Math.PI,tau=pi*2,{cos,sin,pow,min,max,abs,floor}=Math,T=time*.46,P=progress
 const k=size/1000,sw=w/k,sh=h/k,ox=x/k,oy=y/k,L=-ox,U=-oy
 const alpha=(v,d)=>v+Math.round(255*d).toString(16).padStart(2,'0')
 const rnd=i=>{let q=sin(i*17.417+8.51)*13723.77;return q-floor(q)}
 const loop=(l,fn)=>{for(let i=0;i<l;i++)fn(i,i/l*tau)}
 const local=(x,y,r,s,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
 const fill=(v)=>{c.fillStyle=v;c.fill()}
 function path(pts,v,stroke=0){
  c.beginPath();pts.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y))
  if(stroke){c.lineWidth=stroke;c.strokeStyle=v;c.stroke()}else{c.closePath();fill(v)}
 }
 function rect(x,y,w,h,v,r=0){c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);fill(v)}
 function dot(x,y,r,v,s=0){c.beginPath();c.arc(x,y,abs(r),0,tau);if(s){c.strokeStyle=v;c.lineWidth=s;c.stroke()}else fill(v)}
 function line(x,y,X,Y,v=b,d=3){path([[x,y],[X,Y]],v,d)}
 function text(str,x,y,s=32,v=fg,align='center',family='Body, sans-serif'){
  c.font='700 '+s+'px '+family;c.textAlign=align;c.textBaseline='middle';c.fillStyle=v;c.fillText(str,x,y,800)
 }
 const num=i=>String(i+1).padStart(2,'0')
 const title=(word||design.name).replaceAll('*','').split(/\s+/).filter(Boolean)
 const monogram=(title.find(s=>s.length>3)||title[0]||'A').slice(0,2)
 const paper=alpha(fg,.10),hair=alpha(fg,.25),wash=alpha(a,.22)
 function bars(x,y,width,N=5,col=hair){
  loop(N,i=>rect(x,y+22*i,width*(i===N-1?.62:1),7,col,3))
 }
 function panel(x,y,width,height,tone=paper){
  rect(x,y,width,height,tone,10);line(x+18,y+20,x+width-18,y+20,hair,2)
 }
 function glyph(i,X,Y,r,col){
  local(X,Y,i%2?.12:0,1,()=>{
   if(i%4===0)dot(0,0,r,col)
   else if(i%4===1)rect(-r,-r,2*r,2*r,col,12)
   else if(i%4===2)path([[0,-r],[r,r],[-r,r]],col)
   else {dot(0,0,r,col,r*.24);dot(0,0,r*.21,col)}
  })
 }
 function sprout(x,y,r,ang,depth){
  if(depth===0)return dot(x,y,r*.31,a)
  let X=x+r*sin(ang),Y=y-r*cos(ang)
  line(x,y,X,Y,depth>2?b:a,depth*2.4)
  for(let side of [-1,1])sprout(X,Y,r*.75,ang+side*(.42+.1*sin(T)),depth-1)
 }
 function wave(y,amp,freq,offset,col,depth=4){
  path(Array.from({length:101},(_,i)=>[(i-50)*10,y+amp*sin(i*freq+offset)]),col,depth)
 }
 function network(mode){
  let pts=[]
  loop(mode===9?22:12,(i,q)=>{
   const d=180+180*rnd(i+12),theta=q+T*.09
   const xy=[
    [330*cos(theta),330*sin(theta)],[i*56-310,280-i*49],[i%2?330*cos(q):181*cos(q),i%2?330*sin(q):181*sin(q)],
    [d*cos(q),d*sin(q)],[(i-5.5)*72,sin(i*.65+T)*150],[0,0],
    [i%2?212:-212,(floor(i/2)-2.5)*113],[(i%4-1.5)*190,(floor(i/4)-1)*215],
    [d*cos(q*4),d*sin(q*4)],[(1-.62*phase)*490*cos(q),(1-.62*phase)*490*sin(q)]
   ][mode]
   pts.push(xy)
  })
  if(mode===5){
   loop(10,i=>local(0,0,i*.125+T*.09,1,()=>{const r=365-i*33;rect(-r,-r,r*2,r*2,i%2?bg:a,11)}))
   return
  }
  if(mode===0||mode===2)dot(0,0,330,hair,2)
  pts.forEach(([X,Y],i)=>{
   const to=mode===3?pts[(i+4)%pts.length]:[1,4,6,7].includes(mode)?pts[max(0,i-1)]:[0,0]
   line(X,Y,...to,i===index%pts.length?a:hair,mode===4?9:3)
  })
  pts.forEach(([X,Y],i)=>{
   const r=mode===1?13+i*3:mode===6?39:mode===3?13+rnd(i)*30:mode===9?12:32
   glyph(mode===7?1:mode===0?0:i,X,Y,r,i===index%12||i%4===0?a:i%2?b:m)
  })
  if([0,2,8,9].includes(mode)){dot(0,0,97,a);text(monogram,0,0,64,bg)}
 }
 function landscape(mode){
  const offset=P*150+T*4
  dot(100,-195,mode===9?175:115,a)
  loop(4,d=>{
   const pts=[]
   loop(112,i=>{
    const X=-1250+i*25,q=(X+offset*(d+1)*.72)/155
    const Y=-58+d*99+sin(q*.66+d*1.6)*100+cos(q*1.89)*28
    if(mode===2||mode===8){
     const b0=floor(i/3+offset*(d+1)/75)
     const z=Y-rnd(b0+d)*175
     rect(X,z,28,900, [m,b,fg,bg][d])
     if(d===2)loop(4,u=>rect(X+5,z+16+22*u,8,10,bg))
    }else pts.push([X,Y])
   })
   if(pts.length)path([...pts,[1600,1400],[-1600,1400]],[alpha(b,.37),m,alpha(a,.82),bg][d])
  })
  if(mode===0||mode===4)path([[142,33],[61,102],[203,178],[-77,260],[166,323],[-164,465]],mode===4?b:fg,mode===4?32:6)
  if(mode===1)loop(8,i=>wave(-328+i*33,20,.07,T+i*.34,alpha(fg,.55),3))
  if(mode===3)loop(5,i=>local(0,70-i*93,0,1,()=>{c.scale(1,.31);dot(0,0,260-i*18,[fg,a,b,m,fg][i])}))
  if(mode===5)loop(7,i=>rect(-330+i*100,180-i*65,78,390,a,6))
  if(mode===6)loop(5,i=>dot(35,0,279-i*45,i%2?a:fg,18))
  if(mode===7){dot(0,-90,245,fg,8);loop(6,(i,q)=>glyph(i,245*cos(q+T*.2),245*sin(q+T*.2)-90,36,i%2?a:b))}
  if(mode===8)loop(3,i=>{panel(-260+i*70,-240+i*130,403,118,bg);bars(-232+i*70,-204+i*130,270,3,b)})
  if(mode===9)loop(70,i=>dot(rnd(i)*990-495,rnd(i+177)*620-483,rnd(i+54)*5,fg))
 }
 function walk(mode){
  // Eye-level projection. The near plane, floor grid and occlusion order all
  // follow the same camera, including when the speaker reverses a step.
  let zCam=P*2.35,eye=1.53+.024*sin(zCam*6.4),drift=.14*sin(zCam*3.2+T*.12)
  const project=(x,y,z)=>[(x-drift)*620/z,(eye-y)*620/z-45]
  const face=(points,col)=>path(points.map(v=>project(...v)),col)
  const floorY=-45;rect(L,U,sw,sh,bg)
  rect(L,floorY,sw,sh,alpha(m,.36))
  const outside=[1,3,5,8].includes(mode)
  if(outside){dot(212,-218,100,a);loop(14,i=>dot(450*cos(i),-110-abs(310*sin(i*2)),2.4,b))}
  for(let q=-7;q<=7;q++)path([project(q,0,38),project(q,0,.42)],alpha(b,.3),2)
  for(let r=18;r>=0;r--){
   let z=r*2.25-((zCam%2.25)+2.25)%2.25+1.9
   if(z<.43)continue
   const id=r+floor(zCam/2.25)
   const tone=id%2?m:b
   path([project(-3,0,z),project(3,0,z)],alpha(b,.34),1.8)
   const post=(x,level,width,H,col)=>{
    face([[x,level,z],[x+width,level,z],[x+width,level+H,z],[x,level+H,z]],col)
   }
   if(!outside){
    post(-2.7,3.65,5.4,.13,m)
    post(-.72,3.59,1.44,.05,a)
   }
   for(let side of [-1,1]){
    const x=side*2.55
    const wall=(dist,h,len,H,col)=>face([[x, h,z+dist],[x,h+H,z+dist],[x,h+H,z+dist+len],[x,h,z+dist+len]],col)
    if(mode===3){
     post(x,0,.15,3.2,m)
     for(let k=0;k<3;k++)face([[x-1+k*.15,1+k*.9,z],[x+1-k*.15,1+k*.9,z],[x,3.6+k*.7,z]],k===2?a:k?m:b)
     continue
    }
    const H=outside?2.7+rnd(id+side*63)*4.7:3.7
    wall(0,0,2.26,H,id%2?alpha(m,.88):alpha(b,.55));post(x-.08,0,.16,H,m)
    if(mode===0||mode===9){
     wall(.26,.8,1.68,2.15,fg);wall(.32,.89,1.56,1.97,id%2?a:bg)
     const [u,v]=project(x,1.92,z+1.07);dot(u,v,170/(z+1.07),id%2?m:a)
     if(mode===9)post(x*.68,.03,.07,3.48,a)
    }else if(mode===1||mode===5){
     for(let h=.37;h<H-.84;h+=1.28)wall(.44,h,1.22,.82,id%2?bg:a)
     if(mode===5)post(x*.63,0,.23,4,fg)
    }else if(mode===6){
     loop(5,i=>{wall(.05,.3+i*.64,2.16,.55,bg);loop(8,v=>wall(.09+v*.26,.31+i*.64,.215,.31+rnd(v+i)*.2,[m,b,a][(v+i)%3]))})
    }else if(mode===8){
     const [u,v]=project(x,1.88,z);dot(u,v,350/z,fg,35/z);dot(u,v,270/z,m)
    }else{
     wall(.25,1.05,1.62,1.7,bg)
     if(mode===7)loop(5,i=>wall(.29+i*.32,1.16,.15,1.5,i%2?a:b))
     if(mode===4)loop(4,i=>post(x*.71-.3+i*.16,1,.1,.51+rnd(i)*.45,i%2?fg:a))
     if(mode===2){const [u,v]=project(x*.74,1.47,z);glyph(id,u,v,216/z,a)}
     post(x*.76-.45,0,.9,.95,tone);post(x*.76-.47,.92,.94,.065,fg)
    }
   }
   if(mode===7||mode===8)post(-.038,.01,.076,.041,a)
  }
 }
 function atlas(mode){
  for(let q=0;q<30;q++){
   let r=90+q*14,ps=[]
   loop(81,(i)=>{let u=i/80*tau,v=r+28*sin(4*u+q*.16+mode)+44*cos(u*3+mode);ps.push([cos(u)*v,sin(u)*v*.84])})
   path(ps,alpha(m,.47),1.5)
  }
  const pts=[]
  loop(12,(i,q)=>{
   const A=-333+60*i,B=260-48*i
   pts.push([[A,185*sin(i*.72)],[A,155*floor(sin(i*.64))+25],[205*sin(q),B],
    [cos(q)*265,sin(q)*265],[300*sin(2*q),cos(q)*236],[A,200-70*(i%4)],
    [A,125*(i%2)-70],[125*cos(i),B],[A,210*sin(q+.3)],[A,B+70*cos(i*2)]][mode])
  })
  if(mode===1||mode===7)path(pts.map(([x,y])=>[x-41,y+59]),m,10)
  if(mode===3||mode===4||mode===6)pts.forEach(p=>line(0,0,...p,b,3))
  path(pts,a,mode===2?28:8)
  pts.forEach(([x,y],i)=>{dot(x,y,i%3?9:21,fg);if(i%3===0)text(num(i/3),x,y-43,26,fg)})
  const h=((P*.94+T*.16)%11+11)%11,i=floor(h),p=pts[i],q=pts[i+1]
  dot(p[0]+(h-i)*(q[0]-p[0]),p[1]+(h-i)*(q[1]-p[1]),29,a,9)
 }
 function artwork(mode){
  if(mode===0)loop(47,i=>{const X=(i-23)*16;line(X,300,X,100+190*cos(i*.16+T),i%5?a:m,6);dot(X,82+190*cos(i*.16+T),7,fg)})
  if(mode===1)loop(56,i=>{let Y=30+205*abs(sin(i*.19+T))*rnd(i);rect((i-28)*13,-Y,9,2*Y,i%3?a:b,4)})
  if(mode===2)loop(8,i=>text(monogram,0,55-i*18,430,i===7?a:alpha(m,.25+i*.08),'center','Ink, Georgia'))
  if(mode===3)loop(51,i=>{let pts=[];loop(101,q=>{const u=q/100*tau,r=56+6*i+sin(5*u+T+i*.07)*18+cos(3*u)*23;pts.push([r*cos(u),r*sin(u)])});path(pts,i%5?m:a,i%5?2:5)})
  if(mode===4)loop(13,(i,q)=>local(0,0,q+T*.18,1,()=>{c.scale(.38,1);dot(0,182,158,i%2?alpha(a,.68):alpha(m,.8))}))
  if(mode===5)sprout(0,335,195,0,7)
  if(mode===6)loop(6,i=>local(rnd(i)*380-205,rnd(i+4)*340-170,(rnd(i+23)-.5)*.8,.86,()=>{rect(-190,-233,380,466,fg);rect(-174,-217,348,360,[m,b,bg][i%3]);glyph(i,0,-37,107,a);bars(-156,173,238,2,bg)}))
  if(mode===7)loop(600,i=>dot((rnd(i)-.5)*700,(rnd(300+i)+rnd(50+i)-1)*334+46*sin(i+T),3+8*rnd(i+650),i%4?alpha(b,.42):a))
  if(mode===8)loop(169,i=>{const u=i%13,v=floor(i/13);rect((u-6)*55-25,(v-6)*55-25,51,51,alpha(i%4?m:a,.2+.8*rnd(i+1)),4)})
  if(mode===9)loop(160,i=>{const u=2.399963*i+T*.11,r=28*Math.sqrt(i);dot(cos(u)*r,sin(u)*r,4+i*.067,i%4?a:b)})
 }
 function editorial(mode){
  switch(mode){
  case 0:dot(0,0,320,a);text(index%2?'!':'?',0,8,545,bg,'center','Ink, Georgia');break
  case 1:loop(5,i=>{wave((i-2)*95,52,.078,i+T,i===2?a:m,14);dot(207,(i-2)*95+52*sin(70*.078+i+T),21,fg)});break
  case 2:loop(8,i=>{text(num(i),-338,i*75-268,22,b);rect(-270+i%3*66,i*75-280,245+rnd(i)*188,24,i===index%8?a:m,7)});break
  case 3:loop(4,i=>local(-80+i*51,-90+i*58,-.12+i*.055,1,()=>{rect(-235,-255,470,510,[m,a,b,fg][i]);bars(-165,-115,310,8,bg);text(num(index),-162,-184,48,bg,'left')}));break
  case 4:text('∑',-185,0,295,a);line(0,0,349,0,fg,7);text('x + y',171,-89,101,fg);text('n',167,69,90,b);break
  case 5:loop(9,i=>local((i%3-1)*239,(floor(i/3)-1)*239,0,1,()=>{rect(-109,-109,218,218,i===index%9?a:paper,7);dot(0,-30,45,fg);rect(-74,25,148,67,fg,38)}));break
  case 6:atlas(2);dot(148,85,141,bg);dot(148,85,143,a,12);line(238,199,342,321,a,34);text(num(index),148,85,95);break
  case 7:loop(5,i=>{const Y=-288+i*142;line(-276,Y,-276,Y+142,m,5);dot(-276,Y,21,i===index%5?a:b);rect(-207,Y-35,252+rnd(i)*262,69,i===index%5?a:paper,7)});break
  case 8:for(let s of [-1,1]){line(0,305,0,64,fg,21);line(0,64,s*242,-163,s===1?a:m,21);glyph(2,s*242,-206,74,s===1?a:m)}break
  case 9:local(0,0,-.15+.05*sin(T),1,()=>{dot(0,0,325,a,19);dot(0,0,291,a,4);text(monogram,0,0,244,a);loop(36,(i,u)=>dot(265*cos(u),265*sin(u),6,a))});break
  }
 }
 function desk(mode,wide=false){
  const high=index%4
  panel(-367,-309,734,618,alpha(m,.19))
  loop(3,i=>dot(-328+i*25,-272,7,i===0?a:b))
  if(wide){
   if(mode===0)return artwork(6)
   if(mode===1){loop(3,i=>{panel(-331+i*222,-215,208,388);loop(6,j=>rect(-314+i*222+j*29,121-152*rnd(i*8+j),17,158*rnd(i*8+j),i===1?a:m));text(num(i),-240+i*222,-120,50)})}
   if(mode===2)artwork(8)
   if(mode===3)network(7)
   if(mode===4){rect(-315,-205,315+110*sin(T),420,m);line(110*sin(T),-214,110*sin(T),229,a,14);dot(110*sin(T),0,37,a)}
   if(mode===5){dot(-135,-8,152,m,48);c.beginPath();c.arc(-135,-8,152,-pi/2,T%3+.4);c.strokeStyle=a;c.lineWidth=48;c.stroke();bars(81,-75,205,8,b)}
   if(mode===6){bars(-311,-190,565,3,a);loop(3,i=>{bars(-312+i*214,-67,181,12,b);glyph(i,-226+i*214,212,35,a)})}
   if(mode===7){line(-307,4,315,4,m,7);loop(6,i=>{const X=i*115-285,Y=i%2?138:-144;line(X,4,X,Y,b,3);dot(X,4,17,a);text(num(i),X,Y,39)})}
   if(mode===8){loop(5,i=>{rect(-320,-207+i*91,624,75,i===index%5?a:paper,6);text(num(i),-280,-170+i*91,32,i===index%5?bg:fg);glyph(i,254,-170+i*91,19,i===index%5?bg:a)})}
   if(mode===9)loop(57,i=>{const X=(i%10-4.5)*59,Y=(floor(i/10)-2.5)*72;dot(X,Y,15+6*cos(T+i),i%3?m:a)})
   return
  }
  switch(mode){
  case 0:editorial(2);break
  case 1:bars(-302,-199,516,5,b);loop(6,i=>rect(-299+i*98,195-185*rnd(i+13),64,185*rnd(i+13),i%2?m:a));break
  case 2:text('>_',-297,-104,149,a,'left','monospace');bars(-289,27,480,6,b);break
  case 3:rect(-319,-215,163,461,m,7);panel(-133,-215,441,157,a);panel(-133,-32,211,282);panel(99,-32,211,282);break
  case 4:line(0,-204,0,232,b);text('Aa',-161,-75,114,a);text('文',165,-75,112,fg);bars(-280,42,218,5,b);bars(60,42,218,5,b);break
  case 5:loop(4,i=>local((i%2-.5)*325,(floor(i/2)-.5)*242+14,.05*cos(i),1,()=>{rect(-140,-103,280,206,[a,b,m,fg][i]);text(num(i),0,0,87,bg)}));break
  case 6:loop(5,i=>{rect(-320+i*131,-190,116,334,[fg,a,b,m,bg][i],8);text(num(i),-262+i*131,210,24)});break
  case 7:rect(-311,-202,622,343,m);glyph(3,0,-24,108,a);bars(-301,173,456,3,b);break
  case 8:loop(16,i=>{const X=(i%4-1.5)*146,Y=(floor(i/4)-1.5)*109+15;rect(X-62,Y-43,124,86,paper);dot(X,Y,12+(i%5)*5,i%3?m:a)});break
  case 9:loop(4,i=>{const Y=-201+113*i;rect(-314,Y,621,88,i===high?a:paper,10);text('ABCD'[i],-248,Y+43,36,i===high?bg:a);line(-162,Y+43,212,Y+43,i===high?bg:m,5)});break
  }
 }
 function scrollPage(mode){
  const z=sin(P*1.36)*86
  if(mode===0||mode===6){
   loop(6,i=>local(0,(i-2.5)*(81+z*.37),0,1,()=>{path([[-342,0],[0,-112],[342,0],[0,112]],i===3?a:mode===6?paper:m);path([[-342,0],[0,-112],[342,0],[0,112],[-342,0]],fg,2)}))
  }else if(mode===1||mode===7){
   loop(8,i=>{let d=(i-4)*85;rect(d,-329,82,(mode===1?580:405)+120*cos(i*.38+P),i===4?a:alpha(m,.25+i*.09))})
   text(num(index),0,0,231,fg)
  }else if(mode===2)loop(5,i=>dot(300-i*132,179-i*i*17,19+24*i,i===3?a:m,11))
  else if(mode===3)loop(5,i=>{let X=((i*262-P*120+5500)%1310+1310)%1310-650;rect(X-113,-224,228,448,m);glyph(i,X,-18,74,i%2?bg:a)})
  else if(mode===4)desk(4,true)
  else if(mode===5){text(monogram,0,0,315);loop(11,i=>rect(-361+67*i,-298+z,27,620-2*z,alpha(a,.62)))}
  else if(mode===8)loop(6,i=>{let X=(i%2-.5)*341,Y=(floor(i/2)-1)*229+z*(i%2?1:-1);panel(X-155,Y-93,310,191);text('“',X-97,Y-15,81,a);bars(X-52,Y-34,173,4,b)})
  else desk(1,true)
 }
 function story(mode){
  if(mode===0){sprout(-160,310,130,-.22,5);sprout(160,310,130,.22,5);path([[-93,400],[0,41],[99,400]],m)}
  if(mode===1)editorial(6)
  if(mode===2){loop(25,i=>{const x=(i%5-floor(i/5))*78,y=(i%5+floor(i/5))*38-83,h=200*rnd(i+2)+20;path([[x-73,y-h],[x,y-h-35],[x+73,y-h],[x,y-h+35]],i===12?a:fg);path([[x-73,y-h],[x,y-h+35],[x,y+35],[x-73,y]],m);path([[x+73,y-h],[x,y-h+35],[x,y+35],[x+73,y]],b)})}
  if(mode===3){loop(4,i=>dot(0,0,80+i*87,m,3));line(0,0,341*cos(T),341*sin(T),a,7);loop(14,i=>dot((rnd(i)-.5)*477,(rnd(i+2)-.5)*477,i%3?7:13,a))}
  if(mode===4){dot(0,-84,201,b,56);rect(-244,-71,488,345,a,25);dot(0,54,52,bg);rect(-21,59,42,112,bg)}
  if(mode===5){landscape(1);sprout(57,247,129,0,5)}
  if(mode===6){loop(24,i=>{const z=(i-12)*.55,Y=(i-12)*29,X=cos(z+T)*198;line(X,Y,-X,Y,m,5);dot(X,Y,17,a);dot(-X,Y,17,b)})}
  if(mode===7){loop(4,i=>local((i%2-.5)*376,(floor(i/2)-.5)*317,i*.8,1,()=>{c.scale(1,.74);dot(0,0,138,m);dot(0,0,101,a);glyph(i,0,0,52,bg)}))}
  if(mode===8){loop(6,i=>{rect(-286,-314+i*100,572,91,i===index%6?a:m,4);rect(-67,-278+i*100,134,14,bg,4)})}
  if(mode===9){const Y=20-90*sin(P);path([[0,Y-301],[106,Y-74],[106,Y+140],[-106,Y+140],[-106,Y-74]],fg);dot(0,Y-56,54,bg);path([[-68,Y+163],[0,Y+300+35*cos(9*T)],[68,Y+163]],a);for(let s of [-1,1])path([[s*102,Y],[s*191,Y+178],[s*97,Y+117]],m)}
 }
 function zoom(mode){
  const fraction=P-floor(P)
  loop(5,i=>{
   const scale=pow(3,1-i+fraction)
   local(0,0,(fraction-i+P*.3)*(.04+mode*.012),scale,()=>{
    let col=(i+floor(P))%2?a:b
    if(mode===0){loop(6,(r,q)=>{line(0,0,260*cos(q),260*sin(q),m,6);dot(260*cos(q),260*sin(q),46,col)})}
    if(mode===1||mode===8){dot(0,0,360,col,7);loop(mode===1?15:27,(r,q)=>{let R=210+91*rnd(r);glyph(mode===1?0:r,R*cos(q+T*.1),R*sin(q+T*.1),19+rnd(45+r)*28,col)})}
    if(mode===2||mode===9){rect(-297,-354,594,708,col,13);rect(-274,-329,548,657,bg);bars(-211,-268,400,mode===2?5:2,col);text(mode===2?monogram:num(index),0,211,107,col)}
    if(mode===3){dot(0,0,327,col,7);loop(6,r=>local(0,0,r*pi/6,1,()=>{c.scale(.35,1);dot(0,0,322,col,4)}))}
    if(mode===4){loop(9,(r,q)=>{const u=q+P*.35;local(271*cos(u),271*sin(u),u,1,()=>{rect(-56,-77,112,154,col);glyph(r,0,0,28,bg)})})}
    if(mode===5||mode===7){loop(4,(r,q)=>local(0,0,q,1,()=>{rect(-218,-293,436,89,col,9);loop(mode===5?9:3,v=>dot(-160+v*(mode===5?40:160),-249,13,bg))}))}
    if(mode===6){local(0,0,i*.21,1,()=>{rect(-316,-316,632,632,col);rect(-284,-284,568,568,bg);dot(0,0,232,col,24)})}
   })
  })
 }
 c.save();c.clearRect(0,0,w,h);c.translate(x,y);c.scale(k,k);c.lineCap='round';c.lineJoin='round'
 if(f===5)walk(j)
 else{
  if(f!==2&&f!==9){
   const g=c.createRadialGradient(0,0,30,0,0,733)
   g.addColorStop(0,alpha(m,.2));g.addColorStop(1,alpha(m,0));rect(L,U,sw,sh,g)
  }
  if([0,1,3,6,7,8,10,11].includes(f)){
   c.beginPath();c.rect(-485,-479,970,958);c.clip()
  }
  if(f===0)local(0,0,(1-phase)*.45,(.72+.28*phase)*(1+.045*sin(P)),()=>network(j))
  if(f===1)local(0,50*(1-phase),0,.87+.13*phase,()=>editorial(j))
  if(f===2)landscape(j)
  if(f===3)desk(j)
  if(f===4){loop(3,i=>local(0,0,i*1.03+T*.15,1,()=>{c.scale(.5,1);dot(0,0,315,m,5)}));glyph(1,0,0,130,a)}
  if(f===6)atlas(j)
  if(f===7)artwork(j)
  if(f===8)scrollPage(j)
  if(f===9)story(j)
  if(f===10)desk(j,true)
  if(f===11)zoom(j)
 }
 c.restore()
 if([2,5,9].includes(f)){
  const top=y<h*.38
  const g=top?c.createLinearGradient(0,0,0,h):c.createLinearGradient(x>w/2?0:w,0,x>w/2?w:0,0)
  if(top){g.addColorStop(.22,alpha(bg,0));g.addColorStop(.52,bg)}
  else{g.addColorStop(.03,bg);g.addColorStop(.35,alpha(bg,.98));g.addColorStop(.65,alpha(bg,0))}
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
}
