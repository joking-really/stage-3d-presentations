;(()=>{
"use strict";
const $=id=>document.getElementById(id), T=StageGL, {deck,styles}=JSON.parse($('content').textContent)
const slides=deck.slides, count=slides.length, ids=new Map(slides.map((s,i)=>[s.id,i]))
const stage=$('stage'),copy=$('copy'),art=$('art'),flat=$('flat'),overlay=$('overlay')
const now=()=>performance.now()/1000,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x)
const num=x=>String(x).padStart(2,'0'),clock=x=>Math.floor(x/60)+':'+num(Math.floor(x%60))
const param=new URLSearchParams(location.search), proof=param.has('proof')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let index=0,entered=0,play=false,history=[],last=0,sc=1,quality=1,stageFrame,renderer,scene,cam,assembly
let current=null,previous=null,drawn=false,low=param.has('lite'),message,aux,who=0,lastClock='',cycle=0
let forceFinish=false,prevDirection=1
let waiting=!!deck.cinema&&!proof&&!param.has('cue'),pausedAt=null,finished=false,cc=false
let resumeMenu=false,resumeBlack=false
const mix=createStageMix(deck.clips,s=>{cc=true;toast(s)})
const position=()=>Math.max(0,(pausedAt??now())-entered)
function nextCue(){
 const s=slides[index],next=s.next||s.choices?.[0]?.to
 return slides[next?ids.get(next):index+1]
}
function sound(){
 if(!waiting&&!proof&&pausedAt===null&&!finished)mix.start(slides[index],position(),nextCue())
}
function pause(on){
 if(waiting||finished||on===(pausedAt!==null))return
 if(on){pausedAt=now();mix.stop()}
 else {entered+=now()-pausedAt;pausedAt=null;sound()}
 paintNotes()
}
function startFilm(automatic){
 mix.unlock();waiting=false;play=automatic;history=[];pausedAt=null
 go(0)
}
function takeOver(){play=false;toast('Manual control');paintNotes()}
function blackout(){
 if($('black').hidden){resumeBlack=pausedAt===null;pause(true);$('black').hidden=false}
 else{$('black').hidden=true;if(resumeBlack)pause(false)}
}
function toggleCC(){cc=!cc;updateClock(pausedAt??now());toast(cc?'Captions on':'Captions off')}
function voiceMode(){
 mix.cycle();$('voice').textContent='Voice · '+mix.mode
 sound();paintNotes();toast('Voice · '+mix.mode)
}
const cache=new Map(),photos=new Map(),objects=new Map()
function node(tag,cls='',s=''){let n=document.createElement(tag);n.className=cls;n.textContent=s;return n}
function btn(name,fn,cls=''){let b=node('button',cls,name);b.type='button';b.onclick=e=>{e.stopPropagation();fn()};return b}
function toast(s){clearTimeout(message);$('msg').textContent=s;message=setTimeout(()=>$('msg').textContent='',1900)}
// Keep type at a uniform scale. Extra width belongs to the slide, not gutters.
// The art rectangle sets composition only. The actual viewport is the entire slide.
const journey=$('journey')
let travel=0,travelStart=0,travelEnd=0,travelAt=-100,scrub=0
const world=()=>slides[index].illustrated
function paintJourney(stable=false){
 if(!world())return
 const t=pausedAt??now(),age=Math.max(0,t-travelAt)
 const amount=stable||proof||reduce||waiting||low?1:ease(clamp(age/.92))
 travel=travelStart+(travelEnd-travelStart)*amount
 const z=journey.width/Math.max(1,innerWidth),r=art.getBoundingClientRect()
 const s=slides[index]
 stageJourney(journey,{...s.direction,palette:s.palette||deck.palette||s.direction.palette},{
   x:(r.left+r.width/2)*z,y:(r.top+r.height/2)*z,size:r.width*z,time:reduce||proof||waiting||low?2:Math.max(0,t-entered),
   progress:travel+scrub,index,count,phase:amount,word:s.title})
}
function compose(){
 const w=innerWidth/sc,h=innerHeight/sc,l=stage.dataset.layout
 const stack=stage.classList.contains('stack'),center=l==='center'
 const pad=stack?55:Math.min(136,w*.052),gap=deck.cinema?194:145
 let x=pad,y=136,cw=w*.45-pad/2,ch=h-y-gap
 let a=Math.min(h*.91,w*.49),ax=w*.74-a/2,ay=(h-a)/2
 if(l==='poster'){a=Math.min(h*.98,w*.51);ax=w*.74-a/2;ay=(h-a)/2}
 if(l==='left'){x=w-pad-cw;ax=w*.26-a/2}
 if(center){
  cw=w*.82;x=(w-cw)/2;ch=h*.25;y=119
  a=Math.min(w*.65,h-y-ch-gap+36);ax=(w-a)/2;ay=y+ch
 }
 if(stack){
  cw=w-2*pad;x=pad
  a=Math.min(w*.91,(h-gap-125)*(waiting ? .39 : .48))
  ax=(w-a)/2;ay=115;y=ay+a+14;ch=h-y-gap
 }
 if(waiting&&(!center||stack))ch-=106
 function rect(el,left,top,width,height){
  Object.assign(el.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
 }
 rect(copy,x,y,cw,ch);rect(art,ax,ay,a,a)
 $('launch').style.left=(stack||center?(w-$('launch').offsetWidth)/2:x)+'px'
 stage.style.setProperty('--spot',(stack||center?'50%':l==='left'?'26%':'74%'))
 if(cam)cam.setViewOffset(a,a,-ax,-ay,w,h)
 if(copy.querySelector('h1'))fit(stack?'right':l)
}
function resize(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),stack=w/h<1.18
 sc=stack?Math.min(w/1020,h/1430):Math.min(w/1600,h/1080)
 stage.classList.toggle('stack',stack)
 Object.assign(stage.style,{width:(w/sc)+'px',height:(h/sc)+'px',transform:'scale('+sc+')'})
 compose()
 const ratio=Math.min(devicePixelRatio,Math.sqrt(2450000/(w*h)),4096/w,4096/h)
 journey.width=Math.round(w*ratio);journey.height=Math.round(h*ratio)
 paintJourney(true)
 if(renderer){
  const scale=Math.min(devicePixelRatio,Math.sqrt(3500000/(w*h)),4096/w,4096/h)*quality
  renderer.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),false)
  if(current&&!low&&(proof||reduce||waiting||finished||pausedAt!==null||!overlay.hidden))render(pausedAt??now(),true)
 }
}
function poster(){
 const v=world()?journey:$('view'),r=art.getBoundingClientRect(),out=node('canvas')
 const k=v.width/innerWidth
 out.width=out.height=Math.max(1,Math.round(r.width*k))
 out.getContext('2d').drawImage(v,r.left*k,r.top*k,r.width*k,r.height*k,0,0,out.width,out.height)
 return out.toDataURL('image/webp',.94)
}
function init(){
 renderer=new T.WebGLRenderer({canvas:$('view'),alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:proof})
 renderer.setClearColor(0,0);scene=new T.Scene();cam=new T.PerspectiveCamera(32,1,.1,90);cam.position.z=11
 const env=new T.RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromScene(env,.04).texture;scene.environmentIntensity=.76;env.dispose();pm.dispose()
 function light(color,power,x,y,z){let q=new T.DirectionalLight(color,power);q.position.set(x,y,z);scene.add(q)}
 light(0xfff4e4,2.04,-4,7,5);light(0xb8d7ff,2.45,3,4,-5);light(0xffffff,.55,4,-2,3)
 scene.add(new T.HemisphereLight(0xe5efff,0x877470,.72))
 $('view').addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null;low=true;fallback();toast('Lightweight view')})
 resize()
}
function construct(i){
 const slide=slides[i],c=slide.palette||deck.palette||styles[slide.style].palette
 const p={bg:c[0],fg:c[1],accent:c[2],soft:c[3],metal:c[4]}
 const mat=(color,metalness=.18,roughness=.38,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
 const ink=color=>new T.MeshBasicMaterial({color})
 const place=(parent,o,x=0,y=0,z=0)=>{parent.add(o);o.position.set(x,y,z);return o}
 const group=(par,...a)=>place(par,new T.Group(),...a)
 const mesh=(par,g,m,...a)=>place(par,new T.Mesh(g,typeof m==='object'?m:mat(m)),...a)
 const box=(par,w,h,d,m,x=0,y=0,z=0,r=0)=>mesh(par,r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(par,a,b,h,m,x=0,y=0,z=0,j=36)=>mesh(par,new T.CylinderGeometry(a,b,h,j),m,x,y,z)
 const sphere=(par,r,m,...a)=>mesh(par,new T.SphereGeometry(r,24,16),m,...a)
 const ring=(par,r,th,m,...a)=>mesh(par,new T.TorusGeometry(r,th,8,56),m,...a)
 function rod(par,a,b,r,m){
  let v=new T.Vector3(...a),u=new T.Vector3(...b),q=cyl(par,r,r,u.distanceTo(v),m,0,0,0,10)
  q.position.copy(v).lerp(u,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return q
 }
 function label(par,s,w,h,x,y,z,fg=p.fg,bg=null){
  const el=document.createElement('canvas');el.width=Math.min(1536,Math.ceil(120*w/h));el.height=120
  const pen=el.getContext('2d')
  if(bg){pen.fillStyle=bg;pen.fillRect(0,0,el.width,120)}
  pen.font='700 100px Body, sans-serif';let size=Math.min(108,95*el.width/(pen.measureText(String(s)).width||1))
  pen.font='700 '+size+'px Body, sans-serif';pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=fg;pen.fillText(String(s),el.width/2,62)
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
  return mesh(par,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z)
 }
 let photo
 if(photos.has(i)){let map=new T.Texture(photos.get(i));map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;photo=new T.MeshBasicMaterial({map})}
 const mount=group(scene),body=group(mount),root=group(body)
 const style=styles[slide.style]
 const factory=style.module==='studio'?studioScene:SCENES[slide.style]
 const draw=factory({T,p,slide,root,group,mesh,box,cyl,mat,ink,sphere,ring,rod,label,photo,style,
  subject:slide.asset?objects.get(slide.asset).clone(true):null})
 draw(2.5,1,i,count)
 // Project static bounds into the camera plane. Allow headroom for live motion.
 const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3())
 const artScale={'orbital-lab':4.62,'precision-launch':4.96,'field-kit':5.07,'material-study':5.03,'stopwatch':5.05,'data-columns':5.19,'trend-ribbon':5.19}
 const mag=slide.asset?5.04/Math.max(size.x,size.y,size.z*.83,1):
  (artScale[slide.style]||5.30)/Math.max(size.x,size.y,1)
 body.scale.setScalar(mag);body.position.copy(mid).multiplyScalar(-mag)
 mount.visible=false
 return {i,mount,draw,chart:!!slide.values}
}
function dispose(o){
 o.mount.removeFromParent()
 o.mount.traverse(n=>{if(!n.geometry)return;n.geometry.dispose();for(let m of [n.material].flat()){m?.map?.dispose();m?.dispose()}})
}
function model(i){
 if(!cache.has(i))cache.set(i,construct(i))
 let item=cache.get(i);cache.delete(i);cache.set(i,item)
 while(cache.size>4){const k=cache.keys().next().value;dispose(cache.get(k));cache.delete(k)}
 return item
}
function fallback(){
 let s=slides[index],url=s.poster||s.image
 journey.hidden=!world()
 $('view').hidden=low||!!world();flat.hidden=!low||!!world();$('ground').hidden=low||!!world()
 flat.replaceChildren()
 if(!low||s.backdrop||world())return
 flat.className=url?'baked':''
 if(url){let im=node('img');im.src=url;im.alt=s.alt||'';flat.append(im)}
 else if(s.values){
  let cvs=node('canvas');cvs.width=860;cvs.height=780;cvs.style.width='100%'
  let c=cvs.getContext('2d'),hi=Math.max(0,...s.values),lo=Math.min(0,...s.values),x=v=>50+760*(v-lo)/(hi-lo||1)
  let step=680/s.values.length;c.fillStyle=getComputedStyle(stage).getPropertyValue('--fg').trim()
  c.fillRect(x(0)-2,14,4,750)
  s.values.forEach((v,i)=>{c.fillStyle=getComputedStyle(stage).getPropertyValue('--accent').trim();c.fillRect(x(0),70+i*step,x(v)-x(0),step*.64)})
  flat.append(cvs)
 }else{
  let word=s.metric||s.title.replace(/\*/g,'').split(/\s+/).find(x=>x.length>3)||num(index+1)
  flat.textContent=word;flat.style.fontSize=Math.min(217,1070/Math.max(1,[...word].length))+'px'
 }
}
function render(t,stable=false){
 if(world()){paintJourney(stable);return}
 if(low||!current||!renderer||slides[index].backdrop)return
 const age=t-entered,u=stable||reduce||forceFinish?1:ease(clamp(age/1.08)),out=1-u
 const obj=current.mount
 if(previous){
  if(u>=1){previous.mount.visible=false;previous=null}
  else{
   let v=ease(clamp(age/.68))
   previous.mount.rotation.y=-.9*v*prevDirection
   previous.mount.position.set(-prevDirection*7.9*v,-v*.5,-v*2.7)
   previous.mount.scale.setScalar(1-.53*v)
  }
 }
 obj.visible=true;obj.position.set(prevDirection*7.8*out,Math.sin(Math.PI*u)*.32,-2.25*out)
 obj.rotation.set(.16*out,prevDirection*.95*out,0);obj.scale.setScalar(1-out*.34)
 const slide=slides[index]
 const settled=slide.variant==='payment'?slide.seconds:slide.timer?0:3
 const pose=proof||reduce||waiting?settled:stable&&!slide.timer&&slide.variant!=='payment'?settled:Math.max(0,age)
 current.draw(pose,u,index,count)
 renderer.render(scene,cam);drawn=true
}
function accessibleText(slide){return slide.title.replace(/\*/g,'')}
function animate(el,d){
 if(!el||reduce||proof||forceFinish||slides[index].timer)return
 el.animate([{opacity:0,transform:'translate3d(0,34px,-35px) rotateX(-9deg)'},{opacity:1,transform:'none'}],{duration:660,delay:d,fill:'backwards',easing:'cubic-bezier(.2,.69,.17,1)'})
}
function fit(layout){
 let size={center:91,poster:150,right:135,left:135}[layout]
 if(stage.classList.contains("stack"))size=Math.min(size,108)
 let body=42
 copy.style.fontSize=size+'px';copy.style.setProperty('--body',body+'px')
 let h=copy.querySelector('h1')
 h.style.overflowWrap='normal'
 for(let j=0;j<60;j++){
  let used=[...copy.children].reduce((a,q)=>{let s=getComputedStyle(q);return a+q.offsetHeight+parseFloat(s.marginTop)+parseFloat(s.marginBottom)},0)
  if(used<=copy.clientHeight&&h.scrollWidth<=copy.clientWidth+3&&copy.scrollWidth<=copy.clientWidth+4)break
  size=Math.max(38,size-3);body=Math.max(26,body-1)
  copy.style.fontSize=size+'px';copy.style.setProperty('--body',body+'px')
 }
 h.style.overflowWrap='anywhere'
}
function toolsFor(s,area){
 if(s.choices)s.choices.forEach((c,j)=>{let n=btn('',()=>choose(j),'pick');n.append(node('b','',num(j+1)),document.createTextNode(c.label));area.append(n)})
 if(s.link){let a=node('a','',s.link.label+' ↗');a.href=s.link.url;a.target='_blank';a.rel='noopener noreferrer';area.append(a)}
 if(s.values){
  let table=node('table')
  s.values.forEach((v,j)=>{let row=table.insertRow();row.insertCell().textContent=s.labels[j];row.insertCell().textContent=v+(s.unit?' '+s.unit:'')})
  area.append(table)
 }
 if(s.timer){let t=node('div','time');t.append(node('b','',num(s.timer)),node('i'),node('span','','seconds'));area.append(t)}
 if(s.model){
  const m=s.model;who=m.start;let div=node('div','model'),a=node('div'),b=node('output')
  a.append(node('b'),node('small','',m.input));b.append(node('b'),node('small','',m.output))
  let minus=btn('−',()=>change(-1)),plus=btn('+',()=>change(1))
  minus.setAttribute('aria-label','Decrease '+m.input);plus.setAttribute('aria-label','Increase '+m.input)
  div.append(minus,a,plus,node('span','','→'),b);area.append(div)
  change(0,div)
 }
}
function change(d,div=copy.querySelector('.model')){
 if(!div)return
 if(d)play=false
 let m=slides[index].model
 who=Math.min(m.max,Math.max(m.min,Math.round((who+m.step*d)*1e8)/1e8))
 let controls=div.querySelectorAll('button');controls[0].disabled=who<=m.min;controls[1].disabled=who>=m.max
 div.querySelector('b').textContent=who;div.querySelector('output b').textContent=Number((m.base+m.rate*who).toFixed(4))
}
function show(s){
 const style=styles[s.style],c=s.palette||deck.palette||style.palette
 let layout=s.layout||style.layout
 stage.classList.toggle('waiting',waiting)
 stage.classList.toggle('cinema',!!deck.cinema)
 stage.classList.toggle('photo',!!s.backdrop)
 $('launch').hidden=!waiting
 $('plate').hidden=!s.backdrop
 if(s.backdrop){$('plate').src=s.backdrop;$('plate').alt=s.alt}
 stage.dataset.layout=layout;stage.dataset.type=s.direction?.typography||style.typography;stage.dataset.look=style.finish||""
 stage.dataset.family=s.direction?String(Math.floor(s.direction.number/10)):''
 stage.classList.toggle('illustrated',!!s.illustrated)
 ;['bg','fg','accent','soft','metal'].forEach((k,j)=>stage.style.setProperty('--'+k,c[j]))
 $('brand').textContent=deck.brand||deck.title;$('count').textContent=num(index+1)+'   /   '+num(count)
 $('track').firstElementChild.style.transform='scaleX('+((index+1)/count)+')'
 copy.replaceChildren();copy.lang=s.lang||deck.lang||'en'
 if(s.kicker)copy.append(node('div','kicker',s.kicker))
 const h=node('h1')
 s.title.split('*').forEach((part,i)=>{
  let holder=i%2?node('em'):h
  for(const token of part.split(/(\s+)/))if(token)holder.append(/^\s+$/.test(token)?document.createTextNode(token):node('span','',token))
  if(i%2)h.append(holder)
 })
 copy.append(h)
 if(s.body)copy.append(node('p','',s.body))
 let tools=node('div','tools');toolsFor(s,tools);if(tools.childNodes.length)copy.append(tools)
 if(s.alt&&!s.backdrop)art.setAttribute('aria-label',s.alt);else art.removeAttribute('aria-label')
 compose()
 animate(copy.querySelector('.kicker'),55)
 h.querySelectorAll('span').forEach((w,i)=>animate(w,112+Math.min(9,i)*48))
 animate(copy.querySelector('p'),430);animate(tools,535)
}
function go(i,instant=false,offset=0){
 if(i<0||i>=count)return
 mix.stop();finished=false
 const before=now()
 prevDirection=i<index?-1:1
 travelStart=travel+scrub;travelEnd=i;travelAt=before;scrub=0
 index=i;forceFinish=proof||instant;lastClock=''
 if(previous)previous.mount.visible=false
 previous=null
 if(current){if(!low&&!instant&&!reduce&&!proof&&current.i!==i)previous=current;else current.mount.visible=false}
 show(slides[i])
 if(slides[i].backdrop||low||world()){if(previous)previous.mount.visible=false;previous=null;current=null}
 else try{current=model(i)}catch(e){low=true;console.error(e);toast('Using lightweight view')}
 fallback()
 entered=before-offset;cycle++
 if(pausedAt!==null)pausedAt=before
 sound();render(now(),instant);updateClock(pausedAt??now());paintNotes()
}
function choose(j){
 const c=slides[index].choices?.[j];if(!c)return
 if(waiting){mix.unlock();waiting=false}
 play=false;pausedAt=null;history.push(index);go(ids.get(c.to))
}
function step(dir,automatic=false,over=0){
 if(!$('black').hidden){blackout();return}
 if(waiting){if(dir>0)startFilm(false);return}
 if(finished){if(dir>0)return;pausedAt=null;finished=false}
 if(pausedAt!==null){pause(false);return}
 if(!automatic&&play){takeOver();return}
 if(dir<0){if(index||history.length)go(history.length?history.pop():index-1);return}
 const s=slides[index],dest=s.next||s.choices?.[0]?.to
 if(!dest&&index===count-1){
  if(automatic){finished=true;pausedAt=entered+s.seconds;mix.stop();updateClock(pausedAt);render(pausedAt,true)}
  play=false;paintNotes();return
 }
 history.push(index);go(dest?ids.get(dest):index+1,false,over)
}
function updateClock(t){
 const s=slides[index],age=waiting||proof?0:Math.max(0,t-entered)
 const caption=cc&&!waiting&&s.captions?.find(([from,to])=>age>=from&&age<to)
 $('caption').hidden=!caption
 if(caption&&$('caption').textContent!==caption[2])$('caption').textContent=caption[2]
 if(s.timer){
  let b=copy.querySelector('.time'),r=Math.max(0,s.timer-age)
  b.querySelector('b').textContent=num(Math.ceil(r));b.querySelector('i').style.transform='scaleX('+r/s.timer+')'
  b.querySelector('span').textContent=r?Math.ceil(r)===1?'second':'seconds':'Time’s up'
 }
 if(aux&&!aux.closed){
  const stamp=clock(Math.max(0,Math.ceil(s.seconds-age)))
  if(stamp!==lastClock){lastClock=stamp;const el=aux.document.getElementById('timer');if(el)el.textContent=stamp}
 }
}
function paintNotes(){
 const status=finished?'END':waiting?'READY':pausedAt!==null?'PAUSED':play?'FILM':'MANUAL'
 const s=slides[index],text=[status+'   /   '+(mix.voiced(s.audio)?'NARRATION':'YOUR TURN'),num(index+1)+' / '+num(count)+'     ·     '+s.seconds+' s',s.notes||accessibleText(s),s.source?'Source — '+s.source:''].filter(Boolean).join('\n\n')
 $('notes').textContent=text
 if(aux&&!aux.closed){
  const v=aux.document,body=v.getElementById('script');if(!body)return
  body.textContent=text
  let next=s.next||s.choices?.[0]?.to,other=slides[next?ids.get(next):index+1]
  v.getElementById('following').textContent=other?'Next     /     '+accessibleText(other):'Final cue'
 }
}
function speaker(){
 if(aux&&!aux.closed){aux.focus();return}
 aux=window.open('','_blank','width=860,height=650')
 if(!aux){toast('Allow pop-ups or use N for on-screen notes');return}
 let doc=aux.document;doc.open();doc.write('<!doctype html><meta charset="utf-8"><title>Presenter</title><style>body{padding:4vw;background:#101827;color:#fff7e7;font:clamp(20px,3vw,36px)/1.35 system-ui}#script{white-space:pre-line}#timer{float:right;margin:0 0 20px 20px;font:700 38px monospace;color:#ffab77}#following{font-size:.72em;color:#a9bcdb;border-top:1px solid #a8bcdb55;padding-top:22px;margin-top:45px}</style><div id="timer"></div><div id="script"></div><div id="following"></div>');doc.close()
 aux.addEventListener('keydown',key);lastClock='';paintNotes();updateClock(pausedAt??now())
}
function close(){if(overlay.hidden)return;overlay.hidden=true;if(resumeMenu)pause(false)}
function menu(help=false){
 resumeMenu=pausedAt===null;pause(true);overlay.hidden=false;overlay.replaceChildren()
 overlay.append(btn('Close',close,'close'),node('h2','',help?'Presenter controls':deck.title))
 if(help){for(let line of ['Space or → advances. ← goes back. Scroll, swipe or tap to navigate.','G opens the index. 1–4 selects an answer. + and − adjust a model.','A rehearses from the start. Space returns to manual control. R restarts a cue.','P opens the presenter window. N shows notes on this screen. B blanks the projector.','K pauses and resumes. V cycles full, live and no narration. M mutes. C toggles captions.', 'F toggles fullscreen. L switches rendering mode. Home and End jump. Esc closes menus.'])overlay.append(node('p','',line))}
 else{let grid=node('div')
 slides.forEach((s,i)=>{let b=btn('',()=>{resumeMenu=false;close();mix.unlock();play=false;waiting=false;pausedAt=null;history=[];go(i)});b.append(node('b','',num(i+1)+'    '+(s.direction?.name||styles[s.style].name)),document.createTextNode(accessibleText(s)));grid.append(b)})
 if(slides.length>16){
  const search=node('input');search.type='search';search.placeholder='Search by title, style or model'
  search.setAttribute('aria-label',search.placeholder)
  search.oninput=()=>{
   const q=search.value.toLowerCase().trim()
   slides.forEach((s,i)=>{
    const data=[s.title,s.direction?.name||'',s.direction?.family||'',s.direction?.id||'',s.style,styles[s.style].name,s.asset,...styles[s.style].tags].join(' ').toLowerCase()
    grid.children[i].hidden=!data.includes(q)
   })
  }
  overlay.append(search)
 }
 overlay.append(grid)
 const credits=Object.values(deck.objects||{}).map(o=>o.credit).filter(Boolean)
 if(credits.length){
  const section=node('details')
  section.append(node('summary','','Model credits and licenses'),node('pre','',credits.join('\n\n')))
  overlay.append(section)
 }
 }
 overlay.scrollTop=0;overlay.querySelector('button').focus()
}
function key(e){
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 let k=e.key.toLowerCase()
 if(!$('black').hidden){blackout();e.preventDefault();return}
 if(k==='escape'){close();$('notes').hidden=true;return}
 if(!overlay.hidden){if(e.target.tagName==='INPUT')return;if(['g','h','?',' '].includes(k)){close();e.preventDefault()}return}
 if(k==='enter'&&e.target.closest?.('button,a'))return
 if(world()&&stage.dataset.family==='5'&&['w','s'].includes(k)){step(k==='w'?1:-1);e.preventDefault();return}
 switch(k){
 case ' ':case 'arrowright':case 'arrowdown':case 'pagedown':case 'enter':step(1);break
 case 'arrowleft':case 'arrowup':case 'pageup':case 'backspace':step(-1);break
 case 'home':case 'end':
  waiting=k==='home'&&!!deck.cinema;play=false;pausedAt=null;history=[]
  if(!waiting)mix.unlock()
  go(k==='home'?0:count-1);break
 case 'g':menu();break
 case '?':case 'h':menu(true);break
 case 'a':if(play)takeOver();else startFilm(true);break
 case 'k':if(!waiting&&!finished){pause(pausedAt===null);toast(pausedAt===null?'Resumed':'Paused · K resumes')}break
 case 'm':toast(mix.mute()?'Muted':'Sound on');break
 case 'c':toggleCC();break
 case 'v':voiceMode();break
 case 'r':if(!waiting){pausedAt=null;go(index)}break
 case 'p':speaker();break
 case 'n':$('notes').hidden=!$('notes').hidden;paintNotes();break
 case 'b':case '.':blackout();break
 case 'l':if(renderer){low=!low
   if(!low&&!slides[index].backdrop&&!world()){current=model(index);render(pausedAt??now(),true)}
   fallback();toast(low?'Lightweight view':'Live 3D')}else toast('WebGL unavailable');break
 case 'f':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
 case '1':case '2':case '3':case '4':choose(+k-1);break
 case '=':case '+':case '-':case '_':change(k==='='||k==='+'?1:-1);break
 default:return
 }
 e.preventDefault()
}
function bind(){
 $('begin').onclick=()=>startFilm(false);$('film').onclick=()=>startFilm(true)
 $('voice').hidden=!slides.some(s=>s.audio?.voice)
 $('voice').textContent='Voice · '+mix.mode;$('voice').onclick=voiceMode
 $('cc').hidden=!slides.some(s=>s.captions);$('cc').onclick=toggleCC
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&!waiting&&!finished){resumeMenu=resumeBlack=false;pause(true)}
   else if(pausedAt!==null&&!finished)toast('Paused · K resumes')
 })
 addEventListener('pagehide',()=>{mix.stop();if(aux&&!aux.closed)aux.close()})
 $('menu').onclick=()=>menu();$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
 addEventListener('keydown',key);addEventListener('resize',resize)
 let px=0,py=0,ms=-2,amount=0,tail=false
 stage.onpointerdown=e=>{px=e.clientX;py=e.clientY}
 stage.onclick=e=>{if(e.target.closest('a,button'))return;step(e.clientX-px>54||e.clientY-py>54?-1:1)}
 stage.onwheel=e=>{
  if(e.ctrlKey)return
  e.preventDefault();let t=now()
  if(world()&&!low&&!reduce&&!proof&&!waiting&&!play&&pausedAt===null&&['0','2','5','6','8','9','11'].includes(stage.dataset.family)){
   const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?32:1)
   if((index===0&&delta<0&&scrub<=0)||(index===count-1&&delta>0&&scrub>=0))return
   if(t-ms>.14)tail=false
   ms=t
   if(tail)return
   scrub+=delta/285
   if(Math.abs(scrub)>=.72){scrub=Math.sign(scrub)*.72;tail=true;step(Math.sign(scrub))}
   else paintJourney()
   return
  }
  if(t-ms>.19){tail=false;amount=0}
  ms=t;if(tail)return
  amount+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?29:1)
  if(Math.abs(amount)>=25){tail=true;step(Math.sign(amount))}
 }
}
let slow=0
function tick(){
 requestAnimationFrame(tick)
 if(document.hidden||waiting||pausedAt!==null||finished||!$('black').hidden||!overlay.hidden)return
 const t=now(),age=t-entered,s=slides[index]
 if(play&&age>=s.seconds){step(1,true,age-s.seconds);return}
 updateClock(t)
 if(world()){
  if(!proof&&!reduce&&!low&&t-last>.025){last=t;paintJourney()}
  return
 }
 if(low||reduce||proof||s.backdrop||forceFinish&&age<.2)return
 if(t-last<.013)return
 if(last&&t-last>.049&&age>1.6&&quality>.62){
  if(++slow>=15){quality=Math.max(.6,quality-.2);resize();slow=0}
 }
 last=t
 try{render(t)}catch(e){console.error(e);low=true;fallback()}
}
async function start(){
 resize();document.documentElement.lang=deck.lang||'en'
 await Promise.all(['700 48px Body','400 35px Body','400 20px Serial','italic 400 58px Ink'].map(x=>document.fonts.load(x)))
 await Promise.all(slides.map(async(s,i)=>{if(s.image||s.backdrop){let im=new Image();im.src=s.image||s.backdrop;try{await im.decode();photos.set(i,im)}catch{toast('Image could not be decoded')}}}))
 try{if(!low&&slides.some(s=>!s.illustrated&&!s.backdrop))init()}catch{renderer=null;low=true}
 if(!low&&deck.objects){
  const queue=Object.entries(deck.objects)
  async function load(){
   while(queue.length){
    const [key,asset]=queue.pop()
    objects.set(key,await decodeStageModel(T,asset))
   }
  }
  await Promise.all(Array.from({length:Math.min(queue.length,6)},load))
 }
 bind();go(Math.max(0,Math.min(count-1,(Number(param.get('cue'))||1)-1)),true)
 window.stage3D={poster,go:i=>{waiting=false;pausedAt=null;play=false;go(i,true)},state:()=>({index,low,play,count,model:who,waiting,paused:pausedAt!==null&&!finished,finished,age:waiting?0:position(),voice:mix.mode,muted:mix.muted,audio:mix.state,cc}),frame:(time=3)=>{if(current&&!low){current.draw(time,1,index,count);renderer.render(scene,cam)}},get style(){return slides[index].style},get design(){return slides[index].direction?.id},get progress(){return travel+scrub}}
 window.__ready=true;requestAnimationFrame(tick)
}
start().catch(e=>{console.error(e);$('msg').textContent=e.message})
})();
