import {clamp} from '../P0/src/match.ts'
import {weather} from './match-art'

export function summer(c,images,hero,walking,t){
  const scroll=clamp(hero.x*1.65-800,-305,1202)
  const X=x=>x*1.65-scroll
  c.save()
  c.imageSmoothingQuality='high'
  c.drawImage(images[10],-260-scroll*.21,-64,2300,870)
  c.save()
  c.translate(-scroll,506)
  c.scale(675/images[11].width,405/images[11].height)
  c.fillStyle=c.createPattern(images[11],'repeat')
  c.fillRect(-images[11].width,0,6*images[11].width,images[11].height)
  c.restore()
  const shadow=(x,y,w,h,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  const shade=c.createLinearGradient(0,506,0,890)
  shade.addColorStop(0,'#342758b0');shade.addColorStop(.52,'#ee9a4e34');shade.addColorStop(1,'#24365083')
  c.fillStyle=shade;c.fillRect(0,506,1600,394)
  for(let i=-4;i<40;i++){
    const x=X(i*50)
    c.fillStyle='#8e6960';c.fillRect(x,471,84,39)
    c.fillStyle='#c69b7c';c.fillRect(x+1,469,81,34)
    c.fillStyle='#f6ddad';c.fillRect(x,463,84,7)
    c.fillStyle='#40263341';c.fillRect(x,508,84,9)
  }
  for(const [x,id] of [[-213,9],[222,7],[922,8],[1394,9],[1818,7]]){
    shadow(X(x)-29,597,305,27,'#2a1c333f')
    c.drawImage(images[id],X(x)-331,-47,662,662)
  }
  for(let x=-30;x<1580;x+=6){
    const y=50+92*Math.sin(Math.PI*(x+32)/1612)
    c.fillStyle='#42263b';c.fillRect(x,y,7,4)
    if((x+30)%54===0){
      c.fillStyle=['#de382a','#fbbc21','#0b8978','#fff6c2'][(x+30)/54%4]
      c.beginPath();c.moveTo(x-18,y+3);c.lineTo(x+18,y+3);c.lineTo(x+9*Math.sin(t*3+x),y+47);c.fill()
    }
  }
  function actor(id,x,y,side,move=false){
    const col=move?Math.floor(hero.phase)%4:0
    const img=images[move?6:id<2?1:2],w=img.width/4,h=img.height/(move?2:3)
    const row=move?0:[0,1,0,2,2,1][id],size=211+(y-640)*.18
    c.save();c.translate(X(x),y);c.scale(side,1)
    const draw=()=>c.drawImage(img,w*col+1,h*row+1,w-2,h-2,-size*.49,-size,size*w/h,size)
    c.save();c.transform(1,0,.72*side,.29,0,0);c.filter='brightness(.11)';c.globalAlpha=.32;draw();c.restore()
    shadow(0,0,57,12,'#29163368');draw();c.restore()
  }
  actor(5,924,649,-1);actor(2,1394,649,-1)
  actor(1,595,662,hero.x<595?-1:1)
  actor(0,hero.x,690+(hero.y-518)*1.28,hero.facing,walking)
  const sun=c.createRadialGradient(1190,4,5,1190,4,895)
  sun.addColorStop(0,'#ffdf7e93');sun.addColorStop(1,'#ffdf7e00')
  c.globalCompositeOperation='screen';c.fillStyle=sun;c.fillRect(0,0,1600,900)
  c.restore()
  weather(c,t,false)
  return x=>[X(x),407]
}
