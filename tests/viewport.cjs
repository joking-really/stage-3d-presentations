// Run with Playwright and CHROMIUM_PATH. Open only locally generated decks.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  await page.context().setOffline(true)
  const exe=process.argv[2]||path.resolve(__dirname,'../examples/Stage-3D-Gallery.html')
  const url=pathToFileURL(path.resolve(exe)).href
  for(const lite of [true,false]){
   await page.goto(url+(lite?'?lite&proof':'?proof'))
   await page.locator('#copy h1').waitFor({state:'attached',timeout:90000})
   const state=await page.evaluate(()=>stage3D.state())
   assert.equal(state.low,lite)
   for(const [width,height] of [[2560,1080],[1920,1080],[1280,800],[1024,768],[1000,1000],[390,844],[844,390],[3440,1440]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
    const issues=await page.evaluate(lite=>{
     const count=stage3D.state().count,issues=[]
     const box=id=>document.getElementById(id).getBoundingClientRect()
     const ids=lite?Array.from({length:count},(_,i)=>i):[0,Math.floor(count/2),count-1]
     for(const i of ids){
      stage3D.go(i)
      for(const id of lite?['stage']:['stage',document.getElementById('journey')?.hidden===false?'journey':'view']){
       const r=box(id)
       if(Math.abs(r.x)+Math.abs(r.y)+Math.abs(r.right-innerWidth)+Math.abs(r.bottom-innerHeight)>1)issues.push([i,id])
      }
      const copy=document.querySelector('#copy')
      const bottom=document.querySelector('footer').getBoundingClientRect().top
      const top=document.querySelector('header').getBoundingClientRect().bottom
      for(const el of copy.children){
       const r=el.getBoundingClientRect()
       if(r.left < -1 || r.right>innerWidth+1|| r.top<top-1||r.bottom>bottom+1)issues.push([i,el.tagName,'outside safe region'])
      }
      if(!lite&&stage3D.state().low)issues.push([i,'lost WebGL'])
     }
     return issues
    },lite)
    console.log(width,height,lite?'lite':'3D',issues.length,JSON.stringify(issues.slice(0,6)))
    errors.push(...issues)
   }
   if(state.count===120 && await page.evaluate(()=>!!stage3D.design)){
    await page.keyboard.press('g')
    await page.locator('#overlay input').fill('Old town walk')
    assert.equal(await page.locator('#overlay div button:visible').count(),1)
    await page.locator('#overlay div button:visible').first().click()
    assert.equal(await page.evaluate(()=>stage3D.design),'old-town-walk')
   }else if(state.count===124){
    await page.keyboard.press('g')
    await page.locator('#overlay input').fill('Contour Chair')
    assert.equal(await page.locator('#overlay div button:visible').count(),1)
    await page.locator('#overlay div button:visible').first().click()
    assert.equal(await page.evaluate(()=>stage3D.style),'contour-chair')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.evaluate(()=>stage3D.style),'first-pour')
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
