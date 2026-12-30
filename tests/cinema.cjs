// Optional integration test. Use Playwright with a local Chromium installation.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const file=pathToFileURL(path.resolve(__dirname,'../examples/Twenty-Seconds.html')).href

async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768}})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
  await page.context().setOffline(true)
  await page.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...rest){
    if(dest instanceof AudioDestinationNode){
     const meter=this.context.createAnalyser()
     connect.call(this,meter)
     const sample=new Float32Array(meter.fftSize)
     window.levels=[]
     setInterval(()=>{
      const i=window.stage3D.state().index
      meter.getFloatTimeDomainData(sample)
      levels[i]=Math.max(levels[i]||0,Math.max(...sample))
     },100)
    }
    return connect.call(this,dest,...rest)
   }
  })
  const key=k=>page.keyboard.press(k)
  const state=()=>page.evaluate(()=>stage3D.state())
  const open=async q=>{
   await page.goto(file+q)
   await page.waitForFunction(()=>window.__ready)
   assert((await state()).waiting)
  }
  await open('?lite')
  await key('c');await key('a')
  const start=Date.now()
  await page.waitForFunction(()=>!document.querySelector('#caption').hidden)
  await page.waitForFunction(()=>stage3D.state().finished,null,{timeout:68000})
  const elapsed=(Date.now()-start)/1000
  const levels=await page.evaluate(()=>window.levels)
  assert(Math.abs(elapsed-60)<1,elapsed)
  assert.equal((await state()).index,4)
  for(let i=0;i<5;i++)assert(levels[i]>.003,'silent cue '+i)
  console.log('Film completed offline in',elapsed,'seconds with audio on all five cues.')
  await key('ArrowLeft');assert.equal((await state()).index,3)
  await key('Home');assert((await state()).waiting)
  await page.setViewportSize({width:960,height:540})
  await open('')
  assert(!(await state()).low,'WebGL 2 required for this pass')
  await key('v');assert.equal((await state()).voice,'Live')
  await key('Space');assert.equal((await state()).index,0)
  await key('m');assert((await state()).muted);await key('m')
  await key('a')
  await page.waitForFunction(()=>stage3D.state().index===1&&stage3D.state().age>9)
  await key('Space')
  const a=await state()
  assert(!a.play&&a.index===1&&a.age>=9&&a.age<15)
  await key('k')
  const held=await state()
  await page.waitForTimeout(450)
  assert(held.paused);assert.equal((await state()).age,held.age)
  await key('k')
  await page.waitForFunction(()=>document.querySelector('.time b').textContent==='00')
  await page.waitForTimeout(370);assert.equal((await state()).index,1)
  await key('r');assert((await state()).age<3)
  await key('Space');assert.equal((await state()).index,2)
  await key('b');assert((await state()).paused);await key('b')
  await key('Space');assert.equal((await state()).index,3)
  await page.waitForTimeout(950);assert(!(await state()).low)
  await key('g');assert((await state()).paused)
  await key('Escape');assert(!(await state()).paused)
  await key('l');assert((await state()).low)
  await key('Space');assert.equal((await state()).index,4)
  assert.deepEqual(issues,[])
  console.log('Manual takeover, timer hold, pause, replay, projector controls and WebGL passed.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
