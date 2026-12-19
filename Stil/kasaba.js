import {W,H,places,byId,district,railY} from './atlas'
import {landscape} from './manzara'
import {advanceGait} from './captain'
import {box,oval} from './arazi'
const $=q=>document.querySelector(q),game=$('#game'),g=game.getContext('2d'),modal=$('#atlas')
const chart=$('#map'),c=chart.getContext('2d'),mini=$('#mini').getContext('2d')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,max)=>Math.max(0,Math.min(max,n))
const nearest=(a,list)=>list.reduce((best,b)=>!best||dist(a,b)<dist(a,best)?b:best,null)
const match=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
const held=new Set(),p={x:980,y:1272,direction:2},capture=location.search.includes('capture')
let path=[],target,near,left,top,t=0,moving=false,message=0,selected,filter='',results=[],ride,tx
const {west,east}=byId
// Both platforms share a timetable. Each stop lasts five real seconds.
function trainPosition(){
  const time=t%32
  const u=clamp(((time<16?time:32-time+5)-5)/11,1)
  return Math.round(west.x+(east.x-west.x)*u*u*(3-2*u))
}
function stop(){path=[];target=null}
function placeAt(a){
  stop();p.x=a.x;p.y=a.y;p.direction=2;moving=false
}
function toast(text){
  message=t+2.8;$('#toast').textContent=text;$('#toast').hidden=false
}
function action(){
  if(ride||!near||modal.open)return
  stop()
  if(near.form==='station'){
    ride={from:near,to:near===west?east:west,waiting:true}
    placeAt(near);return
  }
  const links={square:'#cinaralti',pier:'#mahalle-2',pitch:'',stadium:''}
  if(near.id in links){
    try{sessionStorage.setItem('yelburnu.return',near.id)}catch{}
    location.href='index.html'+links[near.id];return
  }
  show(near)
}
function hint(){
  const btn=$('#act')
  near=nearest(p,places)
  if(dist(near,p)>60)near=null
  const label=near&&({square:'Kayıp top',pitch:'Maça çık',stadium:'Maça çık',pier:'Sahil sokağı'}[near.id]||
    (near.form==='station'?'Trene bin':'Rehber'))
  const wait=ride?Math.ceil(((ride.from===west?32:48)-t%32)%32):0
  const title=ride?(ride.waiting?'Tren '+wait+' sn içinde geliyor · Vazgeç':'Trendesin')+' → '+ride.to.name:
    target?'→ '+target.name+'　·　Vazgeç':near?near.name+'　·　E　'+label:''
  const detail=!ride&&!target&&near?[near.people!==near.name&&near.kind!=='Evler'&&near.people,near.time].filter(Boolean).join('　'):''
  const content=title+(detail?'<small>'+detail+'</small>':'')
  if(btn.innerHTML!==content)btn.innerHTML=content
  btn.hidden=!title;btn.disabled=!!ride&&!ride.waiting
  const area=district(p.x,p.y)
  if($('#area').textContent!==area)$('#area').textContent=area
  if(t>=message)$('#toast').hidden=true
}
function cancel(){
  if(ride?.waiting)ride=null
  stop()
}
function step(dt,nav){
  t+=dt;tx=trainPosition();moving=false
  if(ride){
    if(ride.waiting&&tx===ride.from.x)ride.waiting=false
    if(!ride.waiting){
      p.x=tx;p.y=railY
      if(tx===ride.to.x){placeAt(ride.to);toast(ride.to.name);ride=null}
    }
    return
  }
  const key=(a,b)=>Number(held.has(a)||held.has(b))
  const dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dy=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
  const manual=dx||dy,fast=held.has('ShiftLeft')||held.has('ShiftRight')||(!manual&&path.length>7)
  let budget=dt*(fast?208:112)
  const ox=p.x,oy=p.y
  if(manual){
    stop()
    const norm=Math.hypot(dx,dy)
    while(budget>0){
      const d=Math.min(3,budget)/norm
      if(nav.free(p.x+dx*d,p.y))p.x+=dx*d
      if(nav.free(p.x,p.y+dy*d))p.y+=dy*d
      budget-=3
    }
  }else while(path.length&&budget>0){
    const a=path[0],d=dist(p,a)
    if(d<=budget){p.x=a.x;p.y=a.y;budget-=d;path.shift()}
    else{p.x+=(a.x-p.x)*budget/d;p.y+=(a.y-p.y)*budget/d;budget=0}
    if(!path.length){p.direction=2;target=null}
  }
  moving=Math.hypot(p.x-ox,p.y-oy)>.001
  if(moving)advanceGait(p,p.x-ox,p.y-oy,fast)
}
let world
function start(a){
  const route=world.nav.route(p,a)
  if(!route){toast('Yol kapalı. Yakındaki bir yolu seç.');return}
  path=route;target=a
}
function render(){
  left=Math.round(clamp(p.x-320,W-640));top=Math.round(clamp(p.y-205-clamp((p.y-1760)*.28,45),H-360))
  world.draw(g,left,top,p,t,moving,path,tx,ride&&!ride.waiting)
  mini.drawImage(world.map,0,0,210,130);box(mini,0,0,210,130,'#071c2c45')
  mini.strokeStyle='#ffeabb';mini.strokeRect(left/16,top/16,40,22)
  if(target)oval(mini,target.x/16,target.y/16,4,4,'#53e6db')
  oval(mini,p.x/16,p.y/16,5,5,'#21172a');oval(mini,p.x/16,p.y/16,3,3,'#ffcf52')
  hint()
}
function mark(){
  c.drawImage(world.map,0,0,1680,1040)
  box(c,0,0,1680,1040,'#07172340')
  c.textAlign='center';c.font='bold 21px Segoe UI'
  for(const [x,y,name] of [[472,114,'ÇAMLITEPE'],[1630,112,'SAKLI GÖL'],[2310,114,'MAĞARA'],[2870,128,'SEYİR TEPESİ'],[426,636,'BOSTAN'],[1260,624,'YELBURNU'],[2995,615,'LİMANKENT'],[746,876,'MİMOZA'],[1390,1112,'ÇINARALTI'],[1776,1152,'TAŞ SAHA'],[263,1388,'USTALAR'],[2225,1372,'SAĞLIK'],[2980,1198,'STADYUM'],[765,1624,'ÇARŞI'],[1108,1960,'İSKELE'],[1888,1882,'KUMLUK'],[2390,2040,'FENER'],[3000,1888,'KORDON']]){
    const w=c.measureText(name).width
    box(c,(x-w)/2-8,y/2-22,w+16,31,'#091f29cc');c.fillStyle='#fff0be';c.fillText(name,x/2,y/2+1)
  }
  for(const a of results){
    const x=a.x/2,y=a.y/2
    oval(c,x,y,10,10,'#111e28')
    oval(c,x,y,7,7,{'Evler':'#f8bd89','İş yerleri':'#fcf5cf','Sosyal':'#f58d99','Ulaşım':'#a2cff9','Doğa':'#80edb6'}[a.kind])
  }
  if(selected){
    const route=world.nav.route(p,selected)||[]
    for(const a of route)oval(c,a.x/2,a.y/2,3,3,'#ffda50')
    const x=selected.x/2,y=selected.y/2
    c.strokeStyle='#fff6ac';c.lineWidth=5;c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.stroke()
    const w=c.measureText(selected.name).width+30,u=Math.max(w/2+4,Math.min(1676-w/2,x)),v=y<78?y+59:y-36
    box(c,u-w/2,v-26,w,37,'#ffd46e');c.fillStyle='#14272a';c.fillText(selected.name,u,v)
  }
  oval(c,p.x/2,p.y/2,17,17,'#102434');c.font='bold 30px Segoe UI';c.fillStyle='#ffcf56';c.fillText('★',p.x/2,p.y/2+10)
  box(c,tx/2-14,railY/2-6,28,11,'#ffb653')
}
function select(a,scroll=false){
  selected=a
  for(const el of $('#results').children){
    const chosen=el.dataset.id===a?.id
    el.classList.toggle('chosen',chosen)
    if(scroll&&chosen)el.scrollIntoView({block:'nearest'})
  }
  $('#info').innerHTML=a?a.name+'<small>'+[a.people&&!a.name.includes(a.people)&&a.people,district(a.x,a.y),a.time||a.note].filter(Boolean).join(' · ')+'</small>':'Adres bulunamadı'
  $('#go').disabled=$('#jump').disabled=!a
  mark()
}
function list(choose){
  const query=match($('#search').value.trim())
  results=places.filter(a=>(!filter||filter===a.kind)&&match([a.name,a.people,district(a.x,a.y)].join(' ')).includes(query))
  $('#count').textContent=results.length+' / '+places.length+' adres'
  for(const b of $('nav').children)b.setAttribute('aria-pressed',String(b.dataset.filter===filter))
  $('#results').replaceChildren(...results.map(a=>{
    const b=document.createElement('button');b.dataset.id=a.id
    b.innerHTML=a.name+'<small>'+((a.people&&!a.name.includes(a.people))?a.people:district(a.x,a.y))+'</small>'
    b.onclick=()=>select(a);return b
  }))
  select(choose||results[0],true)
}
function show(a){
  if(!world||ride){if(ride)toast('İstasyonda haritayı açabilirsin.');return}
  held.clear();filter='';$('#search').value=''
  modal.showModal();list(a||target?.id&&target||nearest(p,places))
}
function hit(e,el,w,h){
  const rect=el.getBoundingClientRect()
  return {x:(e.clientX-rect.left)*w/rect.width,y:(e.clientY-rect.top)*h/rect.height}
}
function setup(){
  for(const name of ['','Evler','İş yerleri','Doğa','Sosyal','Ulaşım']){
    const b=document.createElement('button');b.dataset.filter=name;b.textContent=name||'Tümü'
    b.onclick=()=>{filter=name;list()};$('nav').append(b)
  }
  $('#search').oninput=()=>list()
  $('#open').onclick=$('#mini').onclick=()=>show()
  $('#close').onclick=()=>modal.close()
  $('#go').onclick=()=>{modal.close();start(selected);render()}
  $('#jump').onclick=()=>{modal.close();placeAt(selected);render()}
  $('#act').onclick=()=>target||ride?cancel():action()
  chart.onclick=e=>{
    const a=hit(e,chart,W,H),b=nearest(a,results)
    if(b&&dist(a,b)<78)select(b,true)
    else if(world.nav.free(a.x,a.y))select({...a,name:district(a.x,a.y)})
    else if(b&&dist(a,b)<150)select(b,true)
  }
  game.onclick=e=>{
    if(ride){cancel();return}
    const a=hit(e,game,640,360);a.x+=left;a.y+=top
    const door=places.find(v=>Math.abs(v.x-a.x)<73&&a.y<v.y+6&&a.y>v.y-126)
    start(door||{...a,name:district(a.x,a.y)})
  }
  window.addEventListener('blur',()=>held.clear())
  window.addEventListener('keydown',e=>{
    if(modal.open){
      if(e.code==='KeyM'&&e.target!==$('#search'))modal.close()
      if(e.key==='Enter'&&e.target===$('#search')&&selected)$('#go').click()
      return
    }
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code.startsWith('Arrow'))e.preventDefault()
    held.add(e.code)
    if(e.repeat)return
    if(e.code==='KeyM')show()
    if(e.code==='KeyE')action()
    if(e.code==='Escape')cancel()
  })
  window.addEventListener('keyup',e=>held.delete(e.code))
}
async function load(){
  world=await landscape()
  setup()
  if(!capture)try{
    const saved=byId[sessionStorage.getItem('yelburnu.return')]
    if(saved)placeAt(saved)
    sessionStorage.removeItem('yelburnu.return')
  }catch{}
  let last=performance.now()
  function advance(dt){
    if(!modal.open){
      while(dt>0){const d=Math.min(dt,1/60);step(d,world.nav);dt-=d}
      render()
    }
  }
  function frame(now){
    advance(Math.min(.08,(now-last)/1000));last=now;requestAnimationFrame(frame)
  }
  tx=trainPosition();g.imageSmoothingEnabled=false;render()
  if(capture)window.lab={p,world,places,advance,start,get time(){return t},get ride(){return ride},move(a){placeAt(a);render()}}
  else requestAnimationFrame(frame)
  if(location.hash==='#harita')show(byId.home)
}
load().catch(err=>{$('#toast').textContent='Harita yüklenemedi.';throw err})
