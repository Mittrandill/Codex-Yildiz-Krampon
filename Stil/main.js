import {Match,MatchClock,v,clamp} from '../P0/src/match.ts'
import {drawPitch,weather} from './match-art'
import {pier} from './pier'
import {arcade} from './arcade'
import {street} from './mahalle'
import {pixelScenes} from './pixels'
const $=s=>document.querySelector(s)
const canvas=$('#scene'),ctx=canvas.getContext('2d'),webgl=$('#world')
const dialog=$('dialog'),video=$('video')
$('#video').onclick=()=>{
  clear()
  $('#clipTitle').textContent=walking?'Yelburnu · Üç stilde aynı sokak':'Yıldız Krampon · Üç sahada aynı gol'
  video.src='onizleme/'+(walking?'Yelburnu':'Yildiz-Krampon')+'.mp4'
  dialog.showModal();video.play()
}
$('#back').onclick=()=>dialog.close()
dialog.onclose=()=>video.pause()
const tabs=[...document.querySelectorAll('nav button')]
const targets=['arcade','piksel','iskele']
const images=['cayir','anime','anime2','meydan','piksel','piksel2','on-numara','ev','lokanta','atolye','koru','kaldirim','forma-a','forma-b','sokak-a','sokak-b'].map(name=>{
  const img=new Image();img.src='assets/'+name+'.png';return img
})
const clock=new MatchClock(),held=new Set(),press=[],release=[]
const buttons={KeyJ:'pass',KeyK:'through',KeyL:'shoot',KeyI:'cross',Space:'skill',KeyQ:'pass',KeyE:'roll'}
let m,started,paused,art=false,style=0,render3D,resetCam=true,t=0,trail=[],analog=v(),note='',until=0,ready=false
let saved, replayTick=0
let renderArcade,low=false,warm=true
let walking=false
let nearCam=false
const pixels=pixelScenes($('#pixels'),images)
const lane=street(canvas,ctx,images,visit,pixels)
function visit(){
  if(walking){
    lane.clear();clear();walking=false;clock.reset()
    $('main').classList.remove('walk')
    $('#streetAction').hidden=true
    $('#mode').textContent='Mahalle'
    return switchStyle(style)
  }
  if(art)toggleArt()
  if(saved)replay()
  clear();clock.reset();walking=true
  $('main').classList.add('walk')
  $('#mode').textContent='Maça dön'
  $('#streetAction').hidden=false
  $('#message').hidden=$('.overlay').hidden=$('#grass').hidden=webgl.hidden=true
  switchStyle(style)
}
$('#mode').onclick=visit
canvas.onclick=e=>{if(walking)lane.click(e)}
let exact=false
function fitPixels(){
  const width=$('main').getBoundingClientRect().width
  const ratio=window.devicePixelRatio||1
  const scale=Math.floor((width*ratio+.01)/640)
  const visible=!$('#pixels').hidden&&!art&&scale>0
  const active=visible&&exact
  $('#grid').hidden=!visible
  $('#grid').setAttribute('aria-pressed',String(active))
  $('#grid').textContent=active?scale+'×':'Tam piksel'
  $('figure').style.width=active?(640*scale/ratio)+'px':''
}
$('#grid').onclick=()=>{exact=!exact;fitPixels()}
new ResizeObserver(fitPixels).observe($('main'))
window.addEventListener('resize',fitPixels)
function updatePlace(){
  $('#square').hidden=!walking||style!==1
  $('#square').textContent=lane.inSquare?'← Sahil sokağı':'Çınaraltı →'
  $('#pixels').hidden=style!==1||(!walking&&!warm)
  fitPixels()
  $('#village').hidden=style!==2||!walking
  $('#place').disabled=walking
  $('#place').title=walking?'':style===1?'V · Sahayı değiştir':'V · Kamerayı değiştir'
  $('#place').textContent=walking?'Yelburnu · '+['Arcade','HD-2D','3B'][style]:[low?'Çınaraltı · Yakın ↔':'Çınaraltı · Yan ↔',warm?'Taş Saha · Yaz ↔':'İskele Meydanı · Yağmur ↔',nearCam?'İskele · Yakın ↔':'Balıkçı İskelesi · Geniş ↔'][style]
  if(lane.inSquare)$('#place').textContent='Çınaraltı · Meydan'
  $('#concept').textContent=art?'Maça dön':'Konsept'
  if(art)$('#art').src='assets/hedef-'+targets[style]+'.png'
}
$('#square').onclick=()=>{
  if(!walking||style!==1)return
  lane.setSquare(!lane.inSquare)
  clear();updatePlace()
}
$('#place').onclick=()=>{
  if(style===0)low=!low
  if(style===1)warm=!warm
  if(style===2)nearCam=!nearCam
  updatePlace()
}
function newReplay(){
  m=new Match()
  Object.assign(m.players[5],v(-6,6.5))
  m.players[3].z=-2
  started=true;paused=false;t=0;trail=[];until=0;replayTick=0;resetCam=true
}
function replay(){
  if(art)toggleArt()
  clear()
  if(saved){
    ;({m,started,paused,t,trail,note,until}=saved)
    saved=null
    $('#demo').textContent='Golü izle'
  }else{
    saved={m,started,paused,t,trail,note,until}
    newReplay()
    $('#demo').textContent='Maça dön'
  }
  resetCam=true;clock.reset()
}
function clear(){
  held.forEach(k=>{if(buttons[k])release.push(buttons[k])})
  held.clear();press.length=0;analog=v()
}
function reset(){
  if(saved)replay()
  clear();release.length=0;m=new Match();started=paused=false;trail=[];t=0;until=0;resetCam=true;clock.reset()
  if(art)toggleArt()
}
function resume(){
  if(art)toggleArt()
  else if(m.phase==='end')reset()
  else if(m.phase==='break'){m.nextHalf();trail=[];resetCam=true}
  else {paused=!paused;clear()}
}
function toggleArt(){
  art=!art;clear()
  $('#concept').textContent=art?'Maça dön':'Konsept'
  $('#art').hidden=!art
  $('#pause').disabled=art
  $('.touch').hidden=art
  updatePlace()
}
function switchStyle(i){
  if(i!==1)lane.setSquare(false)
  style=i;resetCam=true
  tabs.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)))
  updatePlace()
  $('#grass').hidden=walking||i!==0
  webgl.hidden=walking||i!==2
}
function setKey(code,down){
  if(!down){
    if(held.delete(code)&&buttons[code])release.push(buttons[code])
    return
  }
  if(held.has(code))return
  if(/^Digit[123]$/.test(code))return switchStyle(+code[5]-1)
  if(code==='KeyM')return visit()
  if(code==='KeyB'&&!$('#grid').hidden)return $('#grid').click()
  if(walking){
    if(code==='KeyT'&&style===1)return $('#square').click()
    if(code==='Escape'&&lane.inSquare)return $('#square').click()
    if(code==='Escape')return visit()
    if(code==='KeyE'||code==='Enter')return lane.interact()
    if(/^(Arrow|Shift|Key[WASD])/.test(code))held.add(code)
    return
  }
  if(code==='KeyC')return toggleArt()
  if(code==='KeyV')return $('#place').click()
  if(code==='KeyG')return replay()
  if(code==='KeyR')return reset()
  if(code==='KeyF')return document.fullscreenElement?document.exitFullscreen():$('main').requestFullscreen()
  if(code==='Escape'||code==='KeyP'||code==='Enter')return resume()
  if(paused||art||saved||m.phase!=='live')return
  if(buttons[code]||/^(Arrow|Key[WASD])/.test(code))started=true
  if(buttons[code])press.push(buttons[code])
  held.add(code)
}
function step(){
  const k=(a,b)=>+(held.has(a)||held.has(b))
  const x=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA')+analog.x,z=k('ArrowDown','KeyS')-k('ArrowUp','KeyW')+analog.z
  const d=Math.max(1,Math.hypot(x,z)),n=m.events.length
  if(saved){
    if(replayTick===180)newReplay()
    const i=replayTick++
    m.step({move:i<50?v(1,.85):v(),press:i===50?['shoot']:[],release:i===66?['shoot']:[],assist:true})
  }else m.step({move:v(x/d,z/d),press:press.splice(0),release:release.splice(0),sprint:!!k('ShiftLeft','ShiftRight'),assist:true})
  for(const e of m.events.slice(n)){
    if(['goal','post','out','call','complete','hint'].includes(e.kind)){
      note=e.text;until=t+(e.kind==='goal'?1.6:1.05)
    }
  }
  if(m.owner<0&&Math.hypot(m.ball.v.x,m.ball.v.z)>6&&!m.freeze&&!m.setPiece){
    trail.push({...m.ball});if(trail.length>10)trail.shift()
  }else trail.length=0
}
function draw(){
  if(!ready||art)return
  if(walking)return lane.draw(style)
  const frame=m.heldFrame||m
  const close=saved?Math.sin(Math.PI*clamp(replayTick/127,0,1))**2:0
  const power=m.charge?clamp((m.tick-m.charge.start)/40,0,1):0
  ctx.clearRect(0,0,1600,900)
  if(style===2){
    try{
      if(!render3D)render3D=pier(webgl)
      render3D(frame,t,resetCam,close,nearCam);resetCam=false
      weather(ctx,t,true)
    }catch(e){
      console.error(e);switchStyle(1);note='3B için WebGL 2 gerekli';until=t+6
    }
  }else if(style===0){
    if(!renderArcade){
      try{renderArcade=arcade($('#grass'))}
      catch(e){console.error(e);renderArcade=()=>null;note='WebGL 2 açılamadı · 2B saha';until=t+6}
    }
    const project=renderArcade(frame,t,resetCam,close,low);resetCam=false
    drawPitch(ctx,[images[0],images[1],images[2],images[6]],frame,t,false,trail,power,close,project)
  }else if(warm)pixels.match(frame,t,trail,power)
  else drawPitch(ctx,[images[3],images[4],images[5]],frame,t,true,trail,power,0)
  $('#score').textContent=m.score.join(' – ')
  $('time').textContent=Math.floor(m.time/60)+':'+String(m.time%60).padStart(2,'0')
  $('#side').textContent=m.half===1?'1. DEVRE  →':'←  2. DEVRE'
  const text=until>t?note:saved?'Gol tekrarı':!started?(matchMedia('(pointer:coarse)').matches?'Yön tuşuna dokunarak başla':'Başlamak için yön tuşlarını kullan'):power?'Vuruş  '+Math.round(power*100)+'%':''
  $('#message').textContent=text;$('#message').hidden=!text
  const stopped=m.phase!=='live'||paused
  $('.overlay').hidden=!stopped
  $('#state').textContent=m.phase==='end'?'Maç sonu   '+m.score.join(' – '):m.phase==='break'?'Devre arası':'Maç duraklatıldı'
  $('#pause').textContent=stopped?'Devam':'Duraklat'
  $('.resume').textContent=m.phase==='end'?'Tekrar oyna':m.phase==='break'?'İkinci devre':'Devam et'
}
let last=performance.now()
function loop(now){
  const dt=Math.min(.12,(now-last)/1000);last=now
  if(dialog.open){requestAnimationFrame(loop);return}
  if(walking)lane.update(dt,held,analog)
  else if(!art&&!paused&&m.phase==='live'&&ready){
    t+=dt
    if(started)for(let steps=clock.advance(saved&&replayTick>=60&&replayTick<111?dt*.5:dt);steps>0;steps--)step()
  }
  draw()
  requestAnimationFrame(loop)
}
function openStreetLink(){
  if(location.hash==='#cinaralti'){
    switchStyle(1)
    if(!walking)visit()
    lane.setSquare(true);updatePlace()
    return
  }
  const link=location.hash.match(/^#mahalle-([123])$/)
  if(!link)return
  lane.setSquare(false)
  switchStyle(Number(link[1])-1)
  if(!walking)visit()
}
reset();switchStyle(1);openStreetLink()
window.addEventListener('hashchange',openStreetLink)
tabs.forEach((el,i)=>el.onclick=()=>switchStyle(i))
$('.resume').onclick=$('#pause').onclick=resume
$('#reset').onclick=reset;$('#concept').onclick=toggleArt
$('#demo').onclick=replay
window.onkeydown=e=>{
  if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Enter')e.preventDefault()
  if(!e.repeat)setKey(e.code,true)
}
window.onkeyup=e=>setKey(e.code,false)
window.onblur=()=>{clear();if(started&&!art&&m.phase==='live')paused=true}
for(const button of document.querySelectorAll('[data-code]')){
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);setKey(button.dataset.code,true)}
  button.onlostpointercapture=()=>setKey(button.dataset.code,false)
}
const pad=$('#pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return
  const r=pad.getBoundingClientRect()
  analog=v((e.clientX-r.left-r.width/2)*2.5/r.width,(e.clientY-r.top-r.height/2)*2.5/r.height)
  if(!walking)started=true
}
pad.onlostpointercapture=()=>analog=v()
const inspect=new URL(location.href).searchParams.has('capture')
if(inspect)window.lab={
  get street(){return lane.state()},
  get match(){return m},get fieldLoaded(){return renderArcade?.loaded?.()},draw,switchStyle,reset,setKey,replay,
  walk(dt){lane.update(dt,held,analog);draw()},
  advance(n){for(let i=0;i<n;i++){t+=1/60;step()}draw()}
}
Promise.all(images.map(img=>img.decode())).then(()=>{
  ready=true;draw()
  if(!inspect)requestAnimationFrame(loop)
}).catch(()=>{$('#message').textContent='Görseller yüklenemedi. assets klasörünü kontrol et.'})
