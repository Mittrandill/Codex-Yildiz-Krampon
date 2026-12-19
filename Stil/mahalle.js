import {clamp} from '../P0/src/match.ts'
import {summer} from './summer'
import {village} from './village'
import {advanceGait} from './captain'

const stops=[
  [157,'Ev','Annem','Anahtar yine sardunyanın altında. Maçtan sonra doğruca eve, olur mu?'],
  [369,'Bisiklet','Bisiklet','Zinciri yağlanmış. Bunu alabilirsem pazar sabahı takım otobüsüne yetişirim.'],
  [595,'Asya','Asya','İki kez yere vurursam önüme bırak. Duvar pası yapıp Ekin’i geçeriz.'],
  [924,'Lokanta','Hande','Bir dilim karpuz ye bari. Çekirdekleri yine forma cebinde unutma!'],
  [1394,'Krampon atölyesi','Ulaş','Sol tekin burnunu diktim. Şimdi bir de şu bağcığı çift düğüm yapalım.'],
  [1540,'Taş Saha','Asya','Rüzgâr taşları dizdi. Altıncı sensin!']
]
export function street(canvas,ctx,images,exit,pixels){
  const hero={x:475,y:587,facing:1,phase:0}
  let render3d,project=x=>[x,400],failed=false
  let message=null,goal=null,walking=false,time=0
  const near=()=>stops.find(([x])=>Math.abs(x-hero.x)<(x===1540?80:x===1394?66:96))
  const prompt=document.querySelector('#streetAction')
  let inSquare=false
  const square=pixels.square
  function setSquare(next){
    if(inSquare===next)return
    inSquare=next
    goal=null;message=null;walking=false
    square.stop()
  }
  function interact(){
    if(inSquare)return square.interact()
    if(message){message=null;return}
    const place=near()
    if(!place)return
    goal=null
    if(place[0]===1540)return exit()
    message=place
  }
  function click(e){
    if(message){message=null;return}
    const rect=canvas.getBoundingClientRect()
    const px=(e.clientX-rect.left)*1600/rect.width,py=(e.clientY-rect.top)*900/rect.height
    if(inSquare)return square.click(px/2.5,py/2.5)
    let lo=80,hi=1540
    for(let i=0;i<12;i++){
      const mid=(lo+hi)/2
      if(project(mid)[0]<px)lo=mid
      else hi=mid
    }
    const x=px>1380&&py>250&&py<350?1540:(lo+hi)/2
    const target=stops.find(([sx])=>Math.abs(sx-x)<72)
    goal={x:target?target[0]:clamp(x,80,1540),talk:!!target}
  }
  function update(dt,held,analog){
    time+=dt
    let dx=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'))+analog.x
    const dy=Number(held.has('KeyS')||held.has('ArrowDown'))-Number(held.has('KeyW')||held.has('ArrowUp'))+analog.z
    if(inSquare)return square.update(dt,dx,dy,held.has('ShiftLeft')||held.has('ShiftRight'))
    const stride=dt*(held.has('ShiftLeft')||held.has('ShiftRight')?350:145)
    if(dx||dy)goal=null
    if(goal){
      dx=Math.sign(goal.x-hero.x)
      if(Math.abs(goal.x-hero.x)<=stride){
        hero.x=goal.x
        const talk=goal.talk;goal=null;dx=0
        if(talk)interact()
      }
    }
    walking=dt>0&&!message&&Math.hypot(dx,dy)>.15
    if(walking){
      const scale=stride/Math.max(1,Math.hypot(dx,dy))
      const ox=hero.x,oy=hero.y
      hero.x=clamp(hero.x+dx*scale,80,1540)
      hero.y=clamp(hero.y+dy*scale,518,636)
      if(Math.abs(dx)>.1)hero.facing=Math.sign(dx)
      hero.phase+=Math.hypot(hero.x-ox,hero.y-oy)/25
      advanceGait(hero,(hero.x-ox)*.56,(hero.y-oy)*.55,held.has('ShiftLeft')||held.has('ShiftRight'))
      hero.dx=(hero.x-ox)/dt;hero.dy=(hero.y-oy)/dt
      walking=!!(hero.dx||hero.dy)
    }
  }
  function draw(style){
    ctx.clearRect(0,0,1600,900)
    if(inSquare)return square.draw(time,prompt)
    if(style===2&&!failed){
      try{
        render3d??=village(document.querySelector('#village'))
        project=render3d(hero,walking,time)
      }catch(e){failed=true;console.error(e)}
    }
    if(style===0||style===2&&failed)project=summer(ctx,images,hero,walking,time)
    if(style===1)project=pixels.street(hero,walking,time)
    ctx.save()
    ctx.textAlign='center';ctx.font='bold 21px Segoe UI'
    for(const [x,label] of stops){
      if(![595,1540].includes(x)&&near()?.[0]!==x)continue
      let [tx,ty]=project(x)
      if(x===1540){tx=1478;ty=307}
      if(x===595&&near()?.[0]===369&&Math.abs(project(369)[0]-tx)<195)continue
      ty+=4*Math.sin(time*3)
      ctx.fillStyle='#102d29ec';ctx.beginPath();ctx.roundRect(tx-92,ty-26,184,41,12);ctx.fill()
      ctx.fillStyle='#ffda7e';ctx.fillText(x===1540?'Taş Saha →':label,tx,ty)
    }
    ctx.restore()
    prompt.textContent=message?message[2]+'  ·  '+message[3]+'   ›':near()?'E  ·  '+near()[1]:'Sokakta yürü veya gitmek istediğin yere dokun'
    if(style===2&&failed)document.querySelector('#place').textContent='WebGL 2 açılamadı · Arcade'
    prompt.disabled=!near()&&!message
  }
  prompt.onclick=interact
  return {draw,update,interact,click,setSquare,get inSquare(){return inSquare},
    state:()=>inSquare?square.state():{...hero,walking},
    clear(){setSquare(false);goal=null;message=null;walking=false}}
}
