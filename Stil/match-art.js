import {GOAL,clamp} from '../P0/src/match.ts'
const tau=Math.PI*2
const ellipse=(c,x,y,rx,ry,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()
}
function rock(c,x,y,s) {
  c.save();c.translate(x,y);c.scale(s,s)
  ellipse(c,2,1,22,8,'#0b1c2e77')
  for(const [color,...points] of [
    ['#494353',-20,-3,-17,-16,-6,-24,9,-22,18,-11,19,0,11,4,-9,4],
    ['#a89c94',-18,-4,-15,-15,-4,-22,10,-20,15,-10,5,1,-11,2],
    ['#eee4d6',-15,-15,-4,-22,10,-20,7,-13,-5,-9,-18,-4],
    ['#fff5c9',-14,-14,-4,-22,10,-20,1,-18],
    ['#756d77',-10,1,-5,-9,7,-13,3,-5,5,1]
  ]) {
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.fill()
  }
  c.restore()
}
function ball(c,x,y,r,angle) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
  ellipse(c,0,0,1.09,1.09,'#152330')
  ellipse(c,0,0,1,1,'#fffeeb')
  c.clip()
  for(let i=-1;i<5;i++){
    const a=tau*i/5
    c.save()
    if(i>=0)c.rotate(a),c.translate(1,0),c.rotate(Math.PI)
    c.beginPath()
    for(let j=0;j<5;j++)c.lineTo(.41*Math.cos(j*tau/5),.41*Math.sin(j*tau/5))
    c.fillStyle='#152130';c.fill();c.restore()
  }
  c.rotate(-angle)
  const g=c.createRadialGradient(-.32,-.4,.03,-.3,-.4,1.5)
  g.addColorStop(0,'#ffffff77');g.addColorStop(.55,'#fff0');g.addColorStop(1,'#02143697')
  ellipse(c,0,0,1,1,g);c.restore()
}
function path(c,points,color,width,dash=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath()
  points.forEach(([x,y])=>c.lineTo(x,y));c.stroke();c.setLineDash([])
}
function lines(c,project,night){
  const line=(points,w=2)=>path(c,points.map(([x,z])=>project({x,z})),night?'#e9eaff71':'#fffddd98',w,[14,1,4,1])
  line([[-12,-8],[12,-8],[12,8],[-12,8],[-12,-8]])
  if(!night){
    line([[0,-8],[0,8]])
    line(Array.from({length:81},(_,i)=>[2.9*Math.sin(i*tau/80),2.9*Math.cos(i*tau/80)]))
  }
  for(let x of [-12,12]) {
    line([[x,-3.4],[x*.81,-3.4],[x*.81,3.4],[x,3.4]])
    const a=project({x,z:-GOAL}),b=project({x,z:GOAL})
    path(c,[a,b],'#fffde1',5)
  }
}
export function weather(c,t,night){
  c.save()
  if(night){
    for(let i=0;i<285;i++){
      const a=(i*931.35+t*(630+i%5*100))%1050,y=a-90,x=(i*387.19-a*.17+1700)%1650
      path(c,[[x,y],[x-2-i%3,y+9+i%5*3]],i%3?'#d6e4ff50':'#ffeec74d',i%4?.9:1.6)
      if(i%4===0){
        let r=(t*2.2+i*.77)%1
        c.strokeStyle='rgba(224,244,255,'+(.55-r*.55)+')'
        c.beginPath();c.ellipse(i*619%1550+25,460+i*73%425,13*r,4*r,0,0,tau);c.stroke()
      }
    }
  }else{
    for(let i=0;i<55;i++){
      const a=t+i*13.43,x=(i*501+t*54)%1640-10,y=(i*107+t*29+16*Math.sin(a))%880
      ellipse(c,x,y,1.1+Math.abs(Math.sin(a))*2,1.7,i%3?'#fffcbbce':'#ffcb56bd')
    }
  }
  c.restore()
}
export function drawPitch(c,images,frame,time,night,history,power,close,camera=null,warm=false) {
  const {players,ball:b,tick}=frame
  const project=camera||(({x,z,y=0})=>{
    const k=night?1+z*.013:1+z*.028
    return [800+x*(warm?47:night?41:50)*k,(warm?540:night?503:570)+z*(warm?21.8:night?25:23)*k-y*65*k,k]
  })
  const focus=project({x:players[0].x*.35+b.x*.65,z:b.z})
  c.save()
  if(!camera){
  const zoom=warm?1.015+.25*close:night?1.09+.24*close:1.16+.55*close
  c.translate(clamp((800-focus[0])*zoom*(.48+.4*close),-780*(zoom-1),780*(zoom-1))+800,450+clamp((520-focus[1])*(.28+close),-445*(zoom-1),445*(zoom-1)))
  c.scale(zoom,zoom);c.translate(-800,-450)
  const [plate]=images
  c.drawImage(plate,0,0,1600,900)
  lines(c,project,night&&!warm)
  }
  const items=players.map((p,id)=>({...p,id}))
  if(!camera)for(const x of [-12,12])for(const z of [-GOAL,GOAL])items.push({x,z,stone:true})
  items.push({...b,sphere:true})
  for(const p of items.sort((a,b)=>a.sphere?1:b.sphere?-1:a.z-b.z)){
    const [x,y,k]=project(p)
    if(p.stone){rock(c,x,y,k);continue}
    if(p.sphere){
      const ground=project({...p,y:0})[1]
      ellipse(c,x,ground,14*k,5*k,'#09181ca1')
      if(history.length>=2){
        const pts=history.map(project)
        c.save();c.lineCap='round'
        c.shadowColor=night?'#c4f6ff':'#ffe049';c.shadowBlur=8
        for(let i=1;i<pts.length;i++){
          const f=i/pts.length
          path(c,[pts[i-1],pts[i]],night?'#8bedff89':'#00b199ee',f*22)
          path(c,[pts[i-1],pts[i]],'#fffadaed',f*7)
        }
        c.translate(x,y-5)
        c.rotate(Math.atan2(y-pts[0][1],x-pts[0][0]))
        for(let j=0;j<11;j++){
          const a=12+(j*13)%53,d=(j%2?1:-1)*(7+j%5*4)
          path(c,[[-a,d],[-a-7-j*1.6,d*1.33]],j%3?'#fffcd5':'#ffb932',2.3)
        }
        c.restore()
      }
      ball(c,x,y-5,13*k,p.x*2+p.z);continue
    }
    const hero=p.id===0
    const moving=Math.hypot(p.v.x,p.v.z)>.45
    const kicking=p.follow>tick&&!['touch','cushion'].includes(p.action)
    const full=!night&&hero&&(moving||kicking||p.kick)
    const pose=Math.floor(p.step*.91)%4
    const col=full?(kicking?(p.follow-tick>=10?2:3):p.kick?(p.kick.at-tick<7?1:0):pose):kicking?3:p.kick?1:moving?[1,0,2,0][pose]:0
    const atlas=images[full?3:[1,1,2,1,2,2][p.id]]
    const row=full?+(kicking||!!p.kick):[0,1,0,2,2,1][p.id]
    const h=(night?93:118)*k*(hero?1.06:1)
    const w=atlas.width/4,sh=atlas.height/(full?2:3)
    const side=p.face.x<0?-1:1
    if(warm||camera){
      c.save();c.translate(x,y);c.transform(side,.0,-.54,.29,0,0)
      c.globalAlpha=.34;c.filter='brightness(0.16) sepia(1)'
      c.drawImage(atlas,col*w+1,row*sh+1,w-2,sh-2,-h*.5,-h,h*w/sh,h)
      c.restore()
    }
    ellipse(c,x,y,32*k,8*k,warm?'#66321e80':night?'#04121daa':'#19310860')
    if(moving){
      for(let j=0;j<6;j++){
        const a=(p.step*.5+j/6)%1
        ellipse(c,x-side*(13+a*(21+j*4)),y-25*a*(1-a)-j%3,warm?2+a*4:2.6-a*2,warm?2+a:1.6,warm?'#fce0a585':night?'#caf5ffab':'#e8eb70ba')
      }
    }
    if(hero){
      c.lineWidth=3;c.strokeStyle='#ffda48';c.beginPath();c.ellipse(x,y,35*k,11*k,0,0,tau);c.stroke()
      const m=y-h-11+3*Math.sin(time*5)
      path(c,[[x-10,m-8],[x,m],[x+10,m-8]],'#14282e',9)
      path(c,[[x-10,m-8],[x,m],[x+10,m-8]],'#ffde56',5)
      if(power){
        c.fillStyle='#12212b';c.fillRect(x-32,m-24,64,8)
        c.fillStyle='#ffbf36';c.fillRect(x-31,m-23,62*power,6)
      }
    }
    c.save()
    c.translate(Math.round(x),Math.round(y+2*k));c.scale(side,1)
    c.imageSmoothingEnabled=!night
    const anchor=full?(row?[.45,.54,.43,.4]:[.49,.49,.47,.48])[col]:col===3?.4:.49
    const draw=()=>c.drawImage(atlas,col*w+1,row*sh+1,w-2,sh-2,-h*anchor,-h,h*w/sh,h)
    if(night&&!warm){c.save();c.scale(1,-.42);c.globalAlpha=.24;draw();c.restore()}
    if(!hero && p.z>players[0].z){
      const [px,py]=project(players[0])
      ctxFade(c,Math.hypot((px-x)*1.4,py-y),h)
    }
    draw()
    c.restore()
  }
  c.restore()
  weather(c,time,night&&!warm)
}
function ctxFade(c,distance,h){
  c.globalAlpha=clamp(distance/h+.18,.48,1)
}
