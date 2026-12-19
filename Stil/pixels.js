import {clamp,GOAL} from '../P0/src/match.ts'

import {surface,sky,waves,stonework,groundLight,noiseField} from './coast-light'
import {frames} from 'yelburnu:materials'
import {cat,tea,vine} from './neighborhood'
import {captain} from './captain'
import {courtyard} from './courtyard'
const round=Math.round
function layer(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),w,h)
}
function spot(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function light(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'#ffab3b00')
  box(c,x-r,y-r,r*2,r*2,g)
}
const laneX=x=>round(x*.56+88)
export function pixelScenes(canvas,images){
  const c=canvas.getContext('2d'),cache=[],sprites=new Map()
  c.imageSmoothingEnabled=false
  function sprite(id,col,size){
    const key=[id,col,size].join()
    if(!sprites.has(key)){
      const sheet=[0,0,1,0,1,1][id]+(size===45?2:0),row=[0,1,0,2,2,1][id]
      const [x,y,w,h]=frames[sheet][row][col]
      const s=size===30?layer(round(size*w/h),size):layer(w,h)
      s.imageSmoothingEnabled=false
      s.drawImage(images[12+sheet],x,y,w,h,0,0,s.canvas.width,s.canvas.height)
      sprites.set(key,s.canvas)
    }
    return sprites.get(key)
  }
  function town(street){
    if(cache[+street])return cache[+street]
    const w=street?1120:768,back=layer(w,360),front=layer(w,360),far=layer(w,360)
    const foot=street?178:107,lamps=[]
    let seed=593
    const rnd=n=>(seed=seed*16807%2147483647)/2147483647*n|0
    function prop(ctx,n,x,y){
      const img=surface(n,ctx===front?2:ctx===far?0:1)
      spot(ctx,x-4,y-2,img.width*.53,5,'#231c4060')
      ctx.drawImage(img,round(x-img.width/2),y-img.height)
    }
    sky(far,w,rnd)
    for(let x=0;x<w+100;x+=46)if(!street||x<202||x>505)prop(far,5+rnd(3),x,foot-10-rnd(21))
    stonework(back,w,foot,street,rnd)
    if(!street){
      const grain=noiseField()
      for(let y=118;y<314;y++){
        const start=138+rnd(7),end=w-138-rnd(7)
        for(let x=start;x<end;x+=3){
          const tone=grain(x*.017,y*.034)+.53*grain(x*.074,y*.144)+rnd(5)*.078
          box(back,x,y,3,1,tone<-.58?'#a7664f':tone<.1?'#b77352':tone<.63?'#c38255':'#cd8e5b')
        }
        for(let i=0;i<26;i++){
          const x=start+rnd(end-start)
          box(back,x,y,rnd(8)+1,1,rnd(2)?'#efae672f':'#7b454523')
          if(!rnd(6))box(back,x,y,2,1,'#ffda958f')
        }
      }
      const chalk='#ffebbaaf'
      for(const s of [-1,1]){
        box(back,160,216+s*84,449,1,chalk)
        box(back,384+s*224,132,1,169,chalk)
        box(back,384+s*178,179,1,75,chalk)
        for(const z of [-37,37])box(back,s<0?160:562,216+z,46,1,chalk)
      }
      box(back,384,132,1,169,chalk)
      for(let a=0;a<6.28;a+=.016)box(back,384+52*Math.cos(a),216+29*Math.sin(a),1,1,chalk)
      for(let i=0;i<460;i++)box(back,148+rnd(475),125+rnd(185),rnd(6)+1,2,'#af74574c')
    }
    groundLight(back,w,foot,street,rnd)
    // Cool shade from the far row of façades, broken up by pools of window light.
    const shade=back.createLinearGradient(0,foot,0,foot+65)
    shade.addColorStop(0,'#211848bb');shade.addColorStop(1,'#40205000')
    box(back,0,foot-23,w,93,shade)
    for(let x=0;x<w+64;x+=63)prop(back,11,x,foot-9)
    const houses=street?[[1,-4],[0,176],[4,605],[2,868],[1,1070]]:[[0,63],[3,224],[4,417],[1,596],[2,756]]
    for(const [n,x] of houses){
      prop(back,n,x,foot)
      prop(back,12,x-64,foot+5)
      prop(back,9,x+62,foot+3)
      if(n===3||n===4)prop(back,n===3?15:16,x+46,foot+10)
      if(n===0||n===4||n===2)vine(back,x+(n===4?69:-68),foot-65,n===4?-1:1,rnd)
      lamps.push([x,foot-23,false])
    }
    for(const x of street?[65,274,497,732,982]:[128,327,517,677]){
      prop(back,x%2?7:5,x,foot+10)
      prop(back,9,x-14,foot+13)
      if(!street||x!==274)prop(back,13,x+20,foot+11)
    }
    if(street){
      prop(back,17,136,184);prop(back,8,754,194)
      // The bicycle is built on the same grid as the yard.
      const x=laneX(369)
      for(const s of [-10,10])for(let a=0;a<6.29;a+=.09)box(back,x+s+7*Math.sin(a),188+7*Math.cos(a),2,2,'#2a2231')
      back.strokeStyle='#ee5432';back.lineWidth=2
      back.beginPath()
      for(const [a,b] of [[-10,188],[-5,179],[6,179],[0,188],[-10,188],[-5,179],[0,188],[6,179],[10,188],[5,175],[10,175]])back.lineTo(x+a,b)
      back.stroke();box(back,x-9,177,7,2,'#382139')
    }
    for(let x=-16;x<w+54;x+=62){
      prop(front,10,x,street?329:353)
      if(rnd(4)!==0)prop(front,rnd(3)?9:12,x-12,(street?320:350)+rnd(8))
      if(street||Math.abs(x-384)>225)prop(front,5+rnd(3),x,391+rnd(35))
    }
    if(!street){
      for(const x of [72,696]){
        for(const y of [206,338])prop(front,x===72?5:7,x,y)
        prop(back,8,x,142);prop(back,14,x,236)
      }
      prop(front,8,245,343);prop(front,8,540,343)
    }else for(const x of [168,395,829])prop(front,8,x,306)
    for(const x of street?[84,346,689,936]:[144,628]){
      const y=street?201:120
      box(back,x-2,y-57,4,57,'#2e2435');box(back,x-1,y-54,1,52,'#80503a')
      box(back,x-5,y-63,10,12,'#352333');box(back,x-3,y-61,6,8,'#fff198')
      box(back,x-7,y-64,14,2,'#2d2433');box(back,x-3,y-67,6,4,'#352333')
      lamps.push([x,y-57,true])
    }
    return cache[+street]={far:far.canvas,back:back.canvas,front:front.canvas,lamps,w}
  }
  function begin(street,focus,t){
    const {far,back,lamps,w}=town(street),offset=round(clamp(focus-320,0,w-640))
    c.save();c.translate(-round(offset*.85),0)
    c.drawImage(far,0,0)
    if(street)waves(c,t)
    c.restore()
    c.save();c.translate(-offset,0)
    c.drawImage(back,0,0)
    box(c,0,0,w,360,'#17145116')
    for(const [x,y,burn] of lamps){
      light(c,x,y,38,burn?'#ff9638a8':'#ff9d3452')
      light(c,x,y+40,62,'#ffba5935')
      if(burn)box(c,x-2,y-3,5,6,'#fff4a4')
    }
    const base=street?12:11
    for(let x=0;x<w;x++){
      const a=(x%171)/171,y=round(base+4*a*(1-a)*22+Math.sin(t+x*.01))
      box(c,x,y,1,1,'#312032')
      if(x%18===0){
        const color=['#ffca38','#f04e40','#14aaa6','#fff7bd'][x/18%4]
        for(let j=0;j<10;j++)box(c,x-5+j*.5+Math.sin(t*3+x)*j*.28,y+1+j,10-j,1,color)
      }
      if(x%18===9){
        box(c,x-1,y+1,3,3,'#fff3c0')
        light(c,x,y+3,13,'#ffaf30a2')
      }
    }
    return offset
  }
  function finish(street,offset,t){
    c.translate(-round((offset-(street?240:64))*.07),0)
    c.drawImage(town(street).front,0,0)
    if(street){
      cat(c,156,284,t)
      tea(c,408,286,t)
    }else cat(c,234,321,t)
    c.restore()
    const edge=c.createRadialGradient(325,180,105,325,180,368)
    edge.addColorStop(0,'#ffb23b06');edge.addColorStop(1,'#170e3a92')
    box(c,0,0,640,360,edge)
    c.save();c.globalCompositeOperation='screen'
    light(c,503-offset*.12,9,210,'#ffad5749')
    for(let i=0;i<3;i++){
      const x=498-offset*.12+36*i+Math.sin(t*.5)*4
      const shaft=c.createLinearGradient(x,0,x-111,303)
      shaft.addColorStop(0,'#ffe1942a');shaft.addColorStop(1,'#fff69a00')
      c.fillStyle=shaft;c.beginPath();c.moveTo(x,-1);c.lineTo(x+8+i*3,-1)
      c.lineTo(x-138,303);c.lineTo(x-188-i*9,303);c.fill()
    }
    for(let i=0;i<54;i++){
      const x=((i*57+t*13+11*Math.sin(i+t)+660-offset*.44)%660)-10
      box(c,x,(i*43+t*9)%360,i%3?1:3,1,'#ffec91ce')
    }
    c.restore()
  }
  function actor(id,col,x,y,side,h,t,mark=false,power=0){
    const img=sprite(id,col,h)
    h=img.height
    c.save();c.translate(round(x),round(y));c.scale(side,1)
    spot(c,0,-1,11,3,'#21152d99')
    const dx=-round(img.width*(col===3?.38:.49))
    c.save();c.transform(1,0,side*.63,.31,0,0);c.globalAlpha=.33;c.filter='brightness(.13)'
    c.drawImage(img,dx,-h);c.restore()
    if(mark){
      const top=round(-h-4+Math.sin(t*5))
      for(let j=0;j<5;j++)box(c,j-4,top+j,9-j*2,2,j===4?'#533238':'#ffdf43')
      if(power){box(c,-14,top-6,28,4,'#142534');box(c,-13,top-5,round(26*power),2,'#ffcf43')}
    }
    c.drawImage(img,dx,-h+1);c.restore()
  }
  function match(frame,t,trail,power){
    const {players,ball:b,tick}=frame
    const offset=begin(false,384+players[0].x*2+b.x*3,t)
    const X=x=>round(384+x*224/12),Y=z=>round(216+z*10.5)
    for(const x of [128,640])for(let i=0;i<3;i++)actor((i+(x===128?1:3))%6,0,x,178+i*48,x>384?-1:1,30,t)
    const items=players.map((p,id)=>({...p,id}))
    for(const s of [-12,12])for(const z of [-GOAL,GOAL])items.push({x:s,z,rock:true})
    for(const p of items.sort((a,b)=>a.z-b.z)){
      const x=X(p.x),y=Y(p.z)
      if(p.rock){
        spot(c,x,y,9,3,'#39243e75')
        box(c,x-6,y-6,12,7,'#644552');box(c,x-5,y-8,10,6,'#ac8c7b');box(c,x-4,y-8,7,2,'#ffe2ae')
        continue
      }
      const moving=Math.hypot(p.v.x,p.v.z)>.45,side=p.face.x<0?-1:1
      const col=p.follow>tick&&!['touch','cushion'].includes(p.action)?3:p.kick?1:moving?[1,0,2,0][Math.floor(p.step*.91)%4]:0
      if(moving)for(let i=0;i<6;i++){
        const f=(p.step*.5+i/6)%1
        box(c,x-side*(7+f*(6+i*2)),y-10*f*(1-f)-i%3,3,1,'#ffde97bc')
      }
      actor(p.id,col,x,y,side,38,t,!p.id,power)
    }
    for(const [i,p] of trail.entries()){
      const r=1+3*i/trail.length
      spot(c,X(p.x),Y(p.z)-p.y*22-3,r,r,'#ffdc5ca8')
    }
    const x=X(b.x),y=round(Y(b.z)-22*b.y-3)
    spot(c,x,Y(b.z),6,2,'#391b31aa')
    spot(c,x,y,5.6,5.6,'#312136');spot(c,x,y,4.7,4.7,'#fff4c9')
    box(c,x-1,y-1,3,3,'#17132d')
    for(let i=0;i<3;i++){
      const a=i*2.094+b.x*2+b.z
      box(c,x+4*Math.cos(a)-1,y+4*Math.sin(a)-1,2,2,'#231c31')
    }
    finish(false,offset,t)
  }
  let focus,lastTime
  function street(hero,walking,t){
    const x=laneX(hero.x),dt=t-lastTime
    if(focus===undefined||dt>.2||dt<0)focus=x
    const shift=x-focus
    const target=focus+Math.sign(shift)*Math.max(0,Math.abs(shift)-24)
    focus+=(target-focus)*(1-Math.exp(-dt*11)||0)
    lastTime=t
    const offset=begin(true,focus,t)
    actor(1,0,laneX(595),208,hero.x<595?-1:1,45,t)
    actor(5,0,laneX(924),202,-1,45,t)
    actor(2,0,laneX(1394),202,-1,45,t)
    captain(c,hero,laneX(hero.x),218+(hero.y-518)*.55,walking,t)
    finish(true,offset,t)
    return x=>[(laneX(x)-offset)*2.5,370]
  }
  return {match,street,square:courtyard(c,actor)}
}
