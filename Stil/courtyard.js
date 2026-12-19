import {surface,stonework,groundLight} from './coast-light'
import {captain,advanceGait} from './captain'
import {cat,vine,tea} from './neighborhood'
import {clamp} from '../P0/src/match.ts'

const tau=Math.PI*2,round=Math.round
const cx=320,cy=205
const kid={x:169,y:183},lost={x:502,y:254}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const inside=(x,y)=>((x-cx)/68)**2+((y-cy)/34)**2<1
const box=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
function oval(g,x,y,rx,ry,color){
  for(let i=-ry;i<=ry;i++){
    const r=round(rx*Math.sqrt(1-(i/(ry+.25))**2))
    box(g,x-r,y+i,r*2+1,1,color)
  }
}
function glow(g,x,y,r,col){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,col);light.addColorStop(1,'#ff9f3500')
  box(g,x-r,y-r,r*2,r*2,light)
}
function prop(g,id,x,y,layer=1){
  const s=surface(id,layer)
  oval(g,x-4,y-1,round(s.width*.44),4,'#160f3966')
  g.drawImage(s,round(x-s.width/2),y-s.height)
}
function makeLayer(){
  const layer=document.createElement('canvas');layer.width=640;layer.height=360
  const c=layer.getContext('2d');c.imageSmoothingEnabled=false;return c
}
function district(){
  let seed=315
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
  const g=makeLayer(),front=makeLayer()
  box(g,0,0,640,360,'#44426c')
  for(let i=0;i<640;i+=47)prop(g,5+rnd(3),i,85+rnd(18),0)
  stonework(g,640,114,false,rnd)
  groundLight(g,640,111,false,rnd)
  // Mosaic courses radiate out from the old fountain.
  for(let i=0;i<5;i++){
    const r=72+i*6
    for(let j=0;j<720;j++){
      const a=j*tau/720
      box(g,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.51,3,2,i%2?'#814652':'#f6b878')
    }
  }
  for(let n=0;n<64;n++){
    const a=tau*n/64
    oval(g,cx+Math.cos(a)*85,cy+Math.sin(a)*43,3,2,n%2?'#fed597':'#4b6274')
  }
  for(const [id,x] of [[0,12],[3,162],[2,312],[4,465],[1,626]]){
    prop(g,id,x,113)
    prop(g,9,x+54,117)
    vine(g,x-66,44,1,rnd)
    if(id===4||id===3){
      box(g,x-39,27,78,16,'#321e32')
      box(g,x-38,28,76,14,'#b16c40')
      box(g,x-37,29,74,12,id===4?'#6a2134':'#215253')
      g.fillStyle='#ffdf8d';g.font='bold 9px monospace';g.textAlign='center'
      g.fillText(id===4?'ÇINAR KAHVE':'TAŞ FIRIN',x,38)
    }
  }
  for(const x of [70,238,388,567]){
    prop(g,5,x,121);prop(g,12,x-14,125);prop(g,13,x+19,123)
  }
  for(const s of [-1,1]){
    const x=cx+s*290
    for(const y of [157,215,290]){
      prop(g,5,x-8*s,y,0)
      prop(g,7,x+22*s,y+18,0)
      prop(g,9,x-24*s,y+2)
    }
    for(const y of [234,271])prop(g,14,x-s*20,y)
    prop(g,8,cx+s*185,309)
    prop(g,9,cx+s*224,307)
    prop(g,12,cx+s*140,305)
    for(let i=0;i<5;i++){
      prop(front,11,cx+s*(66+i*64),338,2)
      prop(front,9,cx+s*(70+i*62),333+rnd(6))
      prop(front,5+rnd(3),cx+s*(96+i*57),394+rnd(23),2)
    }
    for(let j=0;j<3;j++)prop(front,5,cx+s*(288+j*20),335+j*16,2)
  }
  // Produce carts frame the two sides of the pedestrian square.
  for(const x of [51,589]){
    const y=x<320?185:212
    for(const dx of [-33,33]){
      box(g,x+dx,y-53,4,55,'#462237')
      box(g,x+dx+1,y-53,1,55,'#da8852')
    }
    for(let i=0;i<11;i++){
      const tile=x-44+i*8
      const col=i%2?'#ffdfa3':x<320?'#bb393c':'#137b6a'
      box(g,tile,y-62,8,17,col);box(g,tile,y-51,8,6,'#3c1b3659')
      oval(g,tile+4,y-46,4,3,col)
    }
    box(g,x-40,y-10,80,10,'#673241')
    for(const off of [-26,0,26])prop(g,x<320?15:16,x+off,y-4)
    prop(g,14,x-25,y+6);prop(g,13,x+28,y+4)
  }
  box(g,0,0,640,360,'#171a527f')
  for(const x of [51,589]){
    const y=x<320?185:212
    glow(g,x,y-20,70,'#ffaf4aa8')
    for(let i=-3;i<=3;i++){
      oval(g,x+10*i,y-41,1,2,'#ffeb8d')
      glow(g,x+10*i,y-41,9,'#ffad4094')
    }
  }
  for(const x of [162,465]){
    for(const s of [-1,1]){
      const left=x+s*43-14
      box(g,left,69,28,23,'#ff97356b')
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        box(g,left+1+i*9,70+j*10,7,8,'#ffbd5585')
        box(g,left+2+i*9,70+j*10,1,6,'#ffe5a1bf')
      }
      glow(g,left+14,80,48,'#ff9c3258')
    }
    glow(g,x,99,70,'#ff9b3057')
  }
  for(const [x,y] of [[108,141],[533,141],[108,292],[533,292]]){
    oval(g,x,y,7,2,'#1b1237')
    box(g,x-3,y-56,6,57,'#241a33');box(g,x,y-56,1,55,'#b87855')
    box(g,x-5,y-5,10,6,'#231733');box(g,x-6,y-69,12,16,'#2a1836')
    box(g,x-4,y-67,8,12,'#ffc052');box(g,x-2,y-65,4,9,'#ffffba')
    for(let i=0;i<7;i++)box(g,x-i,y-76+i,i*2+1,1,'#412137')
    glow(g,x,y-62,44,'#ff9e39b8');glow(g,x,y,68,'#ffad4e84')
  }
  for(let x=0;x<640;x++){
    const u=(x%213)/213,y=1+round(19*4*u*(1-u))
    box(g,x,y,1,1,'#241631')
    if(x%15===0){
      box(g,x-1,y,3,3,'#593047')
      oval(g,x,y+4,2,2,'#ffe99c')
      glow(g,x,y+4,13,'#ffae38cd')
    }
  }
  const edge=front.createRadialGradient(320,181,116,320,181,369)
  edge.addColorStop(0,'#20124500');edge.addColorStop(1,'#070b3491')
  box(front,0,0,640,360,edge)
  return {ground:g.canvas,leaves:front.canvas}
}
export function fountain(g,t,x=cx,y=cy){
  g.save();g.translate(x,y)
  oval(g,-4,4,63,29,'#1813318a')
  for(let i=12;i>=0;i--)oval(g,0,-12+i,58,25,i>10?'#292043':i>3?'#755373':'#d29777')
  for(let i=0;i<22;i++){
    const angle=i*Math.PI/21
    const x=round(58*Math.cos(angle)),y=round(25*Math.sin(angle))
    box(g,x,y-11,1,10,'#402e56');box(g,x+1,y-11,1,8,'#f4b783')
  }
  oval(g,0,-12,58,25,'#fac394')
  oval(g,0,-12,53,22,'#463554');oval(g,0,-11,51,20,'#1e5676')
  oval(g,0,-10,48,18,'#239299')
  oval(g,0,-12,44,16,'#176c8a')
  oval(g,0,-12,35,12,'#1e8598')
  for(let i=0;i<16;i++){
    const a=tau*i/16
    oval(g,Math.cos(a)*55,-12+Math.sin(a)*23,2,1,'#95687a')
  }
  for(let i=0;i<65;i++){
    const x=44*Math.sin(i*17),y=15*Math.cos(i*3)
    if(x*x/2100+y*y/260<1)box(g,x,-10+y+Math.sin(i+t*3),4,1,i%2?'#43bdba':'#92dbcb')
  }
  oval(g,0,-13,20,6,'#15516c');oval(g,0,-17,15,6,'#d49777')
  box(g,-8,-44,16,27,'#774a64');box(g,-5,-43,6,26,'#d49074')
  box(g,-4,-42,2,24,'#ffd99a')
  for(const y of [-25,-33]){
    oval(g,0,y,10,3,'#533a58');oval(g,0,y-1,10,2,'#ffa55b')
    box(g,-6,y-2,5,1,'#ffefb2')
  }
  oval(g,0,-40,21,7,'#683750');oval(g,0,-43,23,7,'#fec990');oval(g,0,-44,20,5,'#3f9eac')
  box(g,-4,-60,8,17,'#cb8b66');box(g,-1,-60,2,17,'#ffe297')
  oval(g,0,-60,6,6,'#f3a74d');oval(g,-2,-62,3,2,'#fff990')
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)for(let i=0;i<24;i++){
      const f=(i+(t*24)%1)/24
      const x=(10+j*3+f*(14+j))*s
      const y=-42+j+24*f*f-4*f
      box(g,x,y,2,2,(i-round(t*25)+j)%7===0?'#fffad4':'#91fff69a')
    }
    for(let i=0;i<10;i++)box(g,s*(23+i*1.8),-18-4*Math.sin(t*7+i),1,1,'#fffad5')
  }
  glow(g,0,-54,26,'#ffbd4261')
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const f=(i/12+t*.8)%1
    box(g,s*(24+f*13),-14+f*10,round(6*f)+2,1,'#a0fbe9ac')
  }
  g.restore()
}
function ball(c,x,y){
  oval(c,x,y,8,2,'#2214319e');oval(c,x,y-6,7,7,'#17162b')
  oval(c,x,y-6,6,6,'#fff7cf')
  for(const [a,b] of [[0,0],[5,-3],[-5,-3],[1,5]])oval(c,x+a,y+b-6,2,2,'#28203c')
}

// Compute a short walking path around the fountain for taps on the far side.
function route(start,end){
  const ring=Array.from({length:16},(_,i)=>({x:cx+82*Math.cos(tau*i/16),y:cy+47*Math.sin(tau*i/16)}))
  const points=[start,...ring,end],cost=points.map(()=>Infinity),parent=[],done=new Set()
  cost[0]=0
  function clear(a,b){
    const u=(b.x-a.x)/68,v=(b.y-a.y)/34
    const k=clamp(-((a.x-cx)/68*u+(a.y-cy)/34*v)/(u*u+v*v||1),0,1)
    return !inside(a.x+k*(b.x-a.x),a.y+k*(b.y-a.y))
  }
  for(let n=0;n<points.length;n++){
    let i=-1
    for(let k=0;k<points.length;k++)if(!done.has(k)&&(i<0||cost[k]<cost[i]))i=k
    done.add(i)
    for(let j=1;j<points.length;j++){
      const d=cost[i]+distance(points[i],points[j])
      if(d<cost[j]&&clear(points[i],points[j])){cost[j]=d;parent[j]=i}
    }
  }
  const path=[]
  for(let i=points.length-1;i>0&&parent[i]!=null;i=parent[i])path.unshift(points[i])
  return path
}

export function courtyard(c,actor){
  let layers,path=[],moving=false,quest=0,text='',auto=false
  const p={x:320,y:278,direction:6}
  const nearby=()=>distance(p,kid)<49?'Deniz':quest===0&&distance(p,lost)<42?'Topu al':''
  function interact(){
    if(text){text='';return}
    const target=nearby()
    if(!target)return
    path=[];moving=false
    if(target==='Topu al'){quest=1;text='Top sende! Deniz çeşmenin solunda bekliyor.'}
    else if(quest===1){quest=2;text='Deniz · Kurtardın bizi! İlk golümü sana atacağım.'}
    else text=quest===0?'Deniz · Top manavın oraya kaçtı. Bulmama yardım eder misin?':'Deniz · Yarın yine burada oynayalım!'
  }
  function click(x,y){
    if(text){text='';return}
    let target={x:clamp(x,95,545),y:clamp(y,136,291)}
    auto=false
    if(Math.hypot(x-kid.x,y-kid.y+20)<33){target={x:kid.x+30,y:kid.y+15};auto=true}
    else if(quest===0&&distance(target,lost)<26){target={x:lost.x-18,y:lost.y};auto=true}
    if(inside(target.x,target.y))return
    path=route(p,target)
  }
  function update(dt,dx,dy,fast){
    if(text||dt<=0){moving=false;return}
    if(dx||dy){path=[];auto=false}
    const d=dt*(fast?190:81)
    if(path.length){
      const next=path[0],len=distance(next,p)
      dx=(next.x-p.x)/Math.max(d,len);dy=(next.y-p.y)/Math.max(d,len)
      if(len<=d)path.shift()
    }
    const scale=d/Math.max(1,Math.hypot(dx,dy)),ox=p.x,oy=p.y
    const x=clamp(p.x+dx*scale,95,545),y=clamp(p.y+dy*scale,136,291)
    if(!inside(x,y)){p.x=x;p.y=y}
    else if(!inside(x,p.y))p.x=x
    else if(!inside(p.x,y))p.y=y
    moving=distance(p,{x:ox,y:oy})>.001
    advanceGait(p,p.x-ox,p.y-oy,fast)
    if(!path.length&&auto){auto=false;if(!dx&&!dy)return;interact()}
  }
  function draw(t,prompt){
    layers??=district()
    c.drawImage(layers.ground,0,0)
    cat(c,466,277,t);tea(c,142,287,t)
    const target=quest===0?lost:kid
    if(quest!==2){
      const top=target.y-(quest===0?31:60)+round(2*Math.sin(t*4))
      glow(c,target.x,top,16,'#ffd65588')
      box(c,target.x-1,top,3,6,'#ffe56a');box(c,target.x-1,top+8,3,2,'#ffe56a')
    }
    const objects=[
      [cy,()=>fountain(c,t)],
      [kid.y,()=>actor(2,0,kid.x,kid.y,p.x>kid.x?1:-1,45,t)],
      [p.y,()=>captain(c,p,p.x,p.y,moving,t)]
    ]
    for(const [,drawItem] of objects.sort((a,b)=>a[0]-b[0]))drawItem()
    if(quest===0)ball(c,lost.x,lost.y)
    if(quest===2)ball(c,kid.x+18,kid.y)
    if(quest===1)ball(c,p.x+13,p.y-12)
    c.drawImage(layers.leaves,0,0)
    for(let i=0;i<36;i++){
      const x=round((i*79+t*6)%640),y=round(95+(i*59)%202+Math.sin(i+t)*6)
      if(Math.sin(t*2+i)>.1){glow(c,x,y,6,'#ffde5684');box(c,x,y,1,1,'#fff398')}
    }
    const hint=nearby()
    prompt.disabled=!text&&!hint
    prompt.textContent=text?text+'  ›':hint?'E  ·  '+hint:['Kayıp top  ·  Manavın önünü ara','Topu Deniz’e götür','✓  Kayıp top  ·  Deniz topuna kavuştu'][quest]
  }
  return {update,click,draw,interact,stop(){path=[];auto=moving=false;text=''},state:()=>({...p,quest,moving})}
}
