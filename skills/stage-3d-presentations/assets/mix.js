// One Web Audio context per talk. All offsets are seconds on the visual cue clock.
function createStageMix(clips, report) {
  let ctx, bus, muted=false, mode=0, revision=0, active
  const decoded=new Map()
  const modes=['Full','Live','Off']
  function unlock(){
    if(!clips)return
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        bus=ctx.createGain()
        bus.gain.value=muted?0:.9
        const limit=ctx.createDynamicsCompressor()
        limit.threshold.value=-5;limit.knee.value=4;limit.ratio.value=10
        bus.connect(limit).connect(ctx.destination)
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>report('Enable sound in the browser'))
    }catch{report('Sound unavailable. Captions enabled.')}
  }
  function decode(id){
    if(id==null)return Promise.resolve(null)
    if(!decoded.has(id)){
      const bytes=Uint8Array.from(atob(clips[id]),c=>c.charCodeAt(0))
      decoded.set(id,ctx.decodeAudioData(bytes.buffer).catch(()=>{report('A track could not be decoded. Captions enabled.');return null}))
      if(decoded.size>12)decoded.delete(decoded.keys().next().value)
    }
    return decoded.get(id)
  }
  function stop(){
    revision++
    if(!active)return
    const t=ctx.currentTime
    active.gain.gain.setTargetAtTime(0,t,.018)
    for(const node of active.nodes)node.stop(t+.11)
    active=null
  }
  function voiced(a){return !!a?.voice&&(mode===0||mode===1&&a.live===true)}
  async function start(slide,age,next){
    stop()
    const a=slide.audio, rev=revision
    if(!ctx||!a)return
    const base=ctx.currentTime-age
    const [voice,music,effects]=await Promise.all([voiced(a)?decode(a.voice):null,decode(a.music),decode(a.effects)])
    if(rev!==revision)return
    const channel=active={gain:ctx.createGain(),nodes:[]}
    channel.gain.connect(bus)
    const offset=Math.max(0,ctx.currentTime-base)
    const speaking=voice&&voice.duration>offset
    function layer(buffer,level,loop=false){
      if(!buffer||!buffer.duration||(!loop&&offset>=buffer.duration))return
      const src=ctx.createBufferSource(),vol=ctx.createGain(),t=ctx.currentTime
      src.buffer=buffer;src.loop=loop
      src.connect(vol).connect(channel.gain)
      channel.nodes.push(src)
      vol.gain.setValueAtTime(0,t)
      vol.gain.linearRampToValueAtTime(level,t+.018)
      src.start(t,offset%buffer.duration)
      return vol.gain
    }
    layer(voice,1)
    layer(effects,.65)
    const score=layer(music,speaking?.29:.57,!!a.loop)
    if(score){
      if(speaking&&(!a.loop||voice.duration<slide.seconds))score.setTargetAtTime(.57,base+voice.duration,.26)
      if(a.loop){
        const end=Math.max(base+slide.seconds,ctx.currentTime+.02)
        score.setTargetAtTime(.16,end,.55)
      }
    }
    if(next?.audio)for(const k of ['music','voice','effects'])decode(next.audio[k])
  }
  return {unlock,stop,start,voiced,
    mute(){muted=!muted;if(bus)bus.gain.setTargetAtTime(muted?0:.9,ctx.currentTime,.02);return muted},
    cycle(){mode=(mode+1)%3},
    get mode(){return modes[mode]},
    get muted(){return muted},
    get state(){return ctx?.state||'idle'}}
}
