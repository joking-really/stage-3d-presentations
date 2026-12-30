// Stage studio. Build a physical set around a normalized model in local space.
function studioScene({T,p,root,group,mesh,box,cyl,mat,ink,sphere,ring,rod,style,subject}){
 const {rig,finish}=style, pi=Math.PI, tau=2*pi
 const hero=group(root), pivot=group(hero), set=group(root), moves=[]
 const brass=mat(p.metal,.58,.33), accent=mat(p.accent,.28,.34), bright=ink(p.accent)
 const base=mat(p.soft,.18,.54), fine=ink(p.soft)
 const bounds=new T.Box3().setFromObject(subject),size=bounds.getSize(new T.Vector3())
 const scale=2.85/Math.max(size.x,size.y,size.z)
 pivot.scale.setScalar(scale)
 pivot.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
 pivot.add(subject)
 const floor=-size.y*scale/2-.035
 const solid=mat(finish==='porcelain'?p.fg:p.metal,finish==='bronze'?.82:.05,finish==='bronze'?.24:.63)
 solid.side=T.DoubleSide
 if(finish==='porcelain')solid.color.lerp(new T.Color(p.metal),.4).multiplyScalar(.51)
 if(finish==='studio')subject.traverse(n=>{
  if(!n.isMesh)return
  n.material=n.material.clone()
  n.material.color.multiplyScalar(.57)
  n.material.roughness=.55
 })
 // Keep the projected linework legible on both paper and dark palettes.
 if(finish!=='studio')subject.traverse(n=>{
  if(!n.isMesh)return
  if(finish==='signal'||finish==='blueprint'){
   const edge=new T.LineSegments(new T.EdgesGeometry(n.geometry,28),new T.LineBasicMaterial({color:p.accent}))
   n.add(edge)
   n.material=finish==='signal'?mat(p.metal,.68,.32):mat(p.bg,.05,.9)
   n.material.side=T.DoubleSide
   if(finish==='blueprint')n.material.color.lerp(new T.Color(p.accent),.15).multiplyScalar(.54)
   if(finish==='signal')n.material.emissive.set(p.accent).multiplyScalar(.13)
  }else n.material=solid
 })
 function repeat(n,f){for(let i=0;i<n;i++)f(i,tau*i/n)}
 function loop(r,y,z=0,th=.018,m=bright,parent=set){
  let o=ring(parent,r,th,m,0,y,z);o.rotation.x=pi/2;return o
 }
 function line(x,y,z,X,Y,Z,r=.012,m=brass,parent=set){return rod(parent,[x,y,z],[X,Y,Z],r,m)}
 function disk(r,y,h,m){return cyl(set,r,r,h,m,0,y,0,72)}
 const lift=(amplitude=.12)=>moves.push(t=>hero.position.y=amplitude*Math.sin(t*.82))
 let yaw=-.65, pitch=.27, swing=.17
 switch(rig){
 case 'turntable':
  disk(1.91,floor-.09,.18,brass);disk(1.69,floor-.285,.21,base)
  loop(1.86,floor+.005);yaw=-.97;swing=.47;break
 case 'orbit':
  repeat(2,(i)=>{const o=loop(2.12+i*.23,0,0,.021,i?fine:bright)
   moves.push(t=>o.rotation.set(1.2+i*.82,.26*Math.cos(t*.42),t*.1))})
  lift();pitch=.08;break
 case 'grid':
  repeat(11,i=>{let d=(i-5)*.39
   line(-1.95,floor,d,1.95,floor,d,.009,i===5?bright:brass)
   line(d,floor,-1.95,d,floor,1.95,.009,i===5?bright:brass)})
  pitch=.55;yaw=-.67;break
 case 'runway':
  box(set,2.35,.1,4.7,brass,0,floor-.055,0,.04)
  for(const x of [-1.04,1.04])repeat(7,i=>{
   const m=box(set,.067,.025,.34,bright,x,floor,0)
   moves.push(t=>m.position.z=2.05-((i*.6+t*1.18)%4.2))})
  yaw=-.99;pitch=.32;swing=.085;break
 case 'ripple':
  repeat(4,i=>{const o=loop(1,floor+.035,0,.016,i%2?fine:bright)
   moves.push(t=>{let u=(t*.19+i/4)%1;o.scale.setScalar(.43+u*1.77)})})
  lift(.045);yaw=-.87;break
 case 'portal':
  repeat(4,i=>{let g=group(set)
   for(const x of [-1.73,1.73])box(g,.075,3.42,.075,i===0?accent:brass,x,0,0)
   box(g,3.52,.075,.075,brass,0,1.7,0)
   moves.push(t=>g.position.z=.33-i*(.66+.12*Math.sin(t*.66)))})
  yaw=-.48;pitch=.15;break
 case 'scanner':{
  const g=group(set)
  for(let n of [-1,1]){
   box(g,3.46,.027,.028,bright,0,0,n*1.7)
   box(g,.028,.027,3.46,bright,n*1.7,0,0)
   line(n*1.7,-1.51,-1.7,n*1.7,1.51,-1.7,.02,brass)}
  moves.push(t=>g.position.y=1.15*Math.sin(t*.85));yaw=-.34;break}
 case 'terrace':
  repeat(5,i=>{let o=box(set,.84,.2+i*.22,2.1,i===4?accent:brass,(i-2)*.855,floor-.67,0,.035)
   moves.push(t=>o.position.y=floor-.62-.11*(4-i)+.06*Math.sin(t*1.4-i))})
  hero.position.x=.55;hero.position.y=.12;yaw=.53;break
 case 'halo':{
  let disc=disk(1.84,0,.08,accent);disc.position.z=-1.62
  moves.push(t=>disc.rotation.x=pi/2+.23*Math.cos(t*.47))
  loop(1.99,0,-1.63,.022,fine).rotation.x=0
  yaw=-.31;pitch=.19;lift(.075);break}
 case 'freight':
  repeat(9,i=>{let o=cyl(set,.18,.18,2.7,i%3===0?accent:brass,0,floor-.18,(i-4)*.4,20)
   o.rotation.z=pi/2;moves.push(t=>o.rotation.y=t*1.9)})
  moves.push(t=>hero.position.z=.34*Math.sin(t*.7));yaw=-.81;pitch=.34;break
 case 'compass':{
  loop(2,floor);loop(1.83,floor,0,.012,fine)
  repeat(32,(i,a)=>{let n=i%4===0?1.55:1.72,x=Math.cos(a),z=Math.sin(a)
   line(x*n,floor,z*n,x*1.91,floor,z*1.91,.016,i%4?brass:bright)})
  const pointer=group(set);box(pointer,.1,.05,.61,bright,0,floor+.03,1.67)
  moves.push(t=>pointer.rotation.y=.83*Math.cos(t*.36));pitch=.5;break}
 case 'arch':
  mesh(set,new T.TorusGeometry(1.82,.14,14,64,pi),brass,0,0,-1.1)
  for(let x of [-1.82,1.82])box(set,.28,1.78,.28,brass,x,-.89,-1.1,.05)
  box(set,4.1,.1,2.9,accent,0,-1.8,0,.04)
  hero.position.y=-1.72-floor;yaw=-.53;pitch=.21;swing=.27;break
 case 'constellation':{
  const net=group(set,0,0,-.6)
  repeat(14,(i,a)=>{let x=2.05*Math.cos(a),y=1.9*Math.sin(a),z=.61*Math.cos(3*a)
   sphere(net,i%3?.065:.115,i%3?brass:accent,x,y,z)
   const b=a+tau*3/14
   line(x,y,z,2.05*Math.cos(b),1.9*Math.sin(b),.61*Math.cos(3*b),.012,fine,net)})
  moves.push(t=>net.rotation.z=t*.075);yaw=-.15;lift(.09);break}
 case 'cutaway':
  repeat(3,i=>{let o=box(set,3,.24,2.7,[base,accent,brass][i],0,floor,0,.055)
   moves.push(t=>o.position.y=floor-.12-i*(.43+.14*Math.sin(t*.93)))})
  pitch=.38;break
 case 'shutter':
  repeat(11,i=>{let o=box(set,.39,3.57,.058,i%3?brass:accent,(i-5)*.403,0,-1.53,.025)
   moves.push(t=>o.rotation.y=.84+.64*Math.sin(t*.71-i*.27))})
  yaw=-.49;pitch=.18;break
 case 'rays':
  repeat(32,(i,a)=>{const x=Math.cos(a),y=Math.sin(a),r=i%2?1.74:2.11
   line(x*1.13,y*1.13,0,x*r,y*r,0,i%2?.018:.039,i%2?brass:bright)})
  set.position.z=-1.36;moves.push(t=>set.rotation.z=t*.13)
  yaw=-.16;pitch=.07;lift(.06);break
 case 'specimen':
  for(const i of [-1.61,1.61])for(const j of [-1.61,1.61]){
   line(i,j,-1.61,i,j,1.61);line(i,-1.61,j,i,1.61,j);line(-1.61,i,j,1.61,i,j)
   for(const z of [-1.61,1.61])sphere(set,.058,bright,i,j,z)}
  moves.push(t=>set.rotation.y=-.19*Math.sin(t*.59));pitch=.31;break
 case 'trail':
  repeat(26,i=>{let o=sphere(set,i===0?.125:.043,i%3?bright:base)
   moves.push(t=>{let a=(t*.73-i*.105);o.position.set(2.02*Math.cos(a),.58*Math.sin(2*a),1.68*Math.sin(a))})})
  yaw=-.72;pitch=.32;lift();break
 case 'balance':{
  hero.scale.setScalar(.68);hero.position.x=-1.22
  const y=floor*.68
  box(set,3.86,.085,.17,brass,0,y-.11,0,.03)
  for(let x of [-1.22,1.22])disk(1.03,y-.05,.1,base).position.x=x
  cyl(set,.37,.57,.76,accent,1.22,y+.38,0,32)
  cyl(root,.07,.53,.77,brass,0,y-.54,0,24)
  moves.push(t=>{set.rotation.z=.063*Math.sin(t);hero.position.y=-1.22*Math.sin(set.rotation.z)})
  yaw=-.21;pitch=.23;swing=.06;break}
 case 'horizon':
  repeat(3,j=>{let layer=group(set,0,-1.14,-1.7-j*.46)
   repeat(6,i=>{let h=1.12+j*.6+.57*Math.sin(i*7+j*2)
    cyl(layer,.018,.89,h,[brass,base,accent][j],(i-2.5)*.96,h/2,0,5)})
   moves.push(t=>layer.position.x=.22*Math.sin(t*.4)*(j+1))})
  yaw=-.21;pitch=.18;swing=.065;break
 default:throw new Error('Unknown studio arrangement '+rig)
 }
 if(style.id==='drive-wheel')hero.rotation.x=1.13
 if(style.id==='core-sample')hero.rotation.y=-1.03
 if(style.id==='fresh-catch')hero.rotation.y=.86
 if(style.id==='sugar-ring')hero.rotation.x=.6
 if(rig==='horizon')hero.rotation.y=-.51
 return t=>{
  root.rotation.set(pitch,yaw+swing*Math.sin(t*.42),0,'XYZ')
  for(const move of moves)move(t)
 }
}
