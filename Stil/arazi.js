import {W,H,places,shore,trail,creek,bridges,railY,tunnels,byId} from './atlas'
import {noiseField,stonework} from './coast-light'
const round=Math.round
export function layer(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  const g=el.getContext('2d');g.imageSmoothingEnabled=false;return g
}
export function box(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
}
export function oval(g,x,y,rx,ry,col){
  for(let j=-ry;j<=ry;j++){
    const w=round(rx*Math.sqrt(1-(j/(ry+.2))**2))
    box(g,x-w,y+j,2*w+1,1,col)
  }
}
export function glow(g,x,y,r,col){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,col);a.addColorStop(1,'#ff8a2300')
  box(g,x-r,y-r,r*2,r*2,a)
}
export function wooden(g,x,y,w,h){
  box(g,x-4,y-1,w+8,h+6,'#423749')
  for(let i=0;i<h;i+=9){
    box(g,x,y+i,w,8,i%2?'#b66842':'#c4784b')
    box(g,x,y+i,w,1,'#ffbb69')
    for(const d of [3,w-5])box(g,x+d,y+i+3,2,2,'#623a42')
    box(g,x+w/3+Math.sin(i)*w/4,y+i+5,w/3,1,'#93494a')
  }
}
function pitch(g,p){
  const {x,y}=p,w=p.id==='stadium'?434:345,h=202,cy=y-63
  box(g,x-w/2-8,cy-h/2-7,w+16,h+14,'#3a464f')
  for(let i=0;i<12;i++)box(g,x-w/2+i*w/12,cy-h/2,Math.ceil(w/12),h,i%2?'#528b55':'#609a53')
  g.save();g.translate(x+.5,cy+.5);g.scale(1,.72);g.strokeStyle='#fff0ad';g.lineWidth=2
  g.strokeRect(-w/2+9,-129,w-18,258);g.strokeRect(0,-129,1,258)
  g.beginPath();g.arc(0,0,51,0,Math.PI*2);g.stroke()
  for(const s of [-1,1]){
    g.strokeRect(s*(w/2-9),-79,-s*60,158);g.strokeRect(s*(w/2-9),-43,-s*24,86)
    for(let i=-31;i<33;i+=4)box(g,s*(w/2-9),i,12*s,1,'#ffebc4')
    box(g,s*(w/2-9),-32,3,66,'ivory')
  }
  g.restore()
}
export function terrain(nav,rnd){
  const g=layer(W,H),noise=noiseField()
  const grass=['#344c4d','#395d46','#557349','#71834a','#92934a','#afaa56']
  for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=5){
    const n=noise(x/87,y/57)*1.5+noise(x/22,y/17)+noise(x/9,y/9)*.68
    const k=Math.max(0,Math.min(5,round(n+(y<450?1.8:3))))
    box(g,x,y,5,4,grass[k])
    if(!rnd(4)){
      box(g,x+2,y,1,3,grass[Math.max(0,k-1)])
      box(g,x+1,y-1,2,1,grass[Math.min(5,k+1)])
      if(!rnd(19))box(g,x,y,2,2,rnd(2)?'#ffe68a':'#e8bdc5')
    }
  }
  const stone=layer(640,360)
  stonework(stone,640,24,false,rnd)
  box(stone,0,0,640,360,'#39294c79')
  const pattern=g.createPattern(stone.canvas,'repeat')
  function road(x,y,w,h){
    box(g,x-6,y-4,w+12,h+10,'#56404b')
    box(g,x-4,y-3,w+8,h+6,'#dba777')
    box(g,x,y,w,h,pattern)
    nav.fill(x,y,w,h,true)
  }
  for(const x of [82,564,1560,2450,2980,3280])road(x-38,525,76,1208)
  for(const x of [616,1100,2090,2720])road(x-30,630,60,1050)
  for(const [y,h] of [[616,59],[835,76],[1084,70],[1330,75],[1590,80],[1776,42]])road(26,y-h/2,W-52,h)
  road(1138,1120,385,472)
  for(const p of places){
    if(['house','shop','garden','civic','hut','flat','bus','market','station'].includes(p.form)){
      const {x,y}=p
      const join=[616,835,1084,1330,1590,1776].find(v=>v>=y)
      box(g,x-89,y-67,178,89,pattern)
      box(g,x-28,y,56,join-y+3,pattern);nav.fill(x-26,y,52,join-y+3,true)
    }
    if(p.form==='pitch')pitch(g,p)
  }
  for(let x=0;x<W;x++){
    const y=trail(x),edge=shore(x)
    box(g,x,y-30-rnd(9),1,69+rnd(8),'#97714f')
    box(g,x,y-24-rnd(7),1,51+rnd(6),'#c99861')
    nav.fill(x,y-22,1,45,true)
    const beach=x>1540&&x<2210
    const top=beach?1650+round(noise(x/110,1)*10)+rnd(4):edge-18
    box(g,x,top,1,edge-top,beach?'#edb876':'#745564')
    box(g,x,edge-4,1,7,beach?'#ffe6a3':'#4c4052')
    box(g,x,edge,1,H-edge,'#1e657d')
    box(g,x,edge,1,8+rnd(7),'#87d6ba')
    box(g,x,edge+14,1,16+rnd(9),'#338f98')
    if(!rnd(2))box(g,x,edge+rnd(6),5,2,'#fae8b9')
    if(beach)for(let j=0;j<3;j++)box(g,x,top+rnd(edge-top),rnd(6),1,'#b05d3a53')
  }
  // Weathered paths, clusters of wildflowers and stones under the pines.
  for(let i=0;i<12500;i++){
    const x=rnd(W),side=i%2?1:-1,y=trail(x)+side*(rnd(58))
    if(Math.abs(y-trail(x))<31){
      box(g,x,y,1+rnd(6),1,rnd(2)?'#7e413b4a':'#ffe39e62')
    }else if(!rnd(4)){
      box(g,x,y,2,4,'#456931');box(g,x+2,y+1,2,2,'#97b745')
      if(!rnd(4))box(g,x,y-1,3,2,rnd(2)?'#ffc64d':'#f49299')
    }
  }
  for(const x of tunnels){
    for(let y=trail(x);y<601;y++){
      box(g,x-35-rnd(4),y,72+rnd(4),1,'#bd885c')
      nav.fill(x-30,y,60,1,true)
    }
  }
  for(let y=railY;y<1880;y++){
    const x=creek(y)
    box(g,x-49,y,98,1,'#54384a')
    box(g,x-44,y,88,1,'#46999b')
    box(g,x-38,y,76,1,'#23748a')
    box(g,x+rnd(72)-36,y,4+rnd(12),1,'#f1e5ac57')
  }
  for(const y of bridges)wooden(g,creek(y)-82,y-42,164,81)
  const {x:lx,y:ly}=byId.pond
  for(let i=0;i<5;i++){
    const r=164-i*9,h=88-i*5
    oval(g,lx,ly-118,r,h,['#303c46','#849467','#88c5a3','#30968f','#24667a'][i])
    nav.fill(lx-r*.75,ly-118-h*.7,r*1.5,h*1.4)
  }
  for(let y=-88;y<=88;y++){
    const w=164*Math.sqrt(1-y*y/(88*88))
    nav.fill(lx-w,ly-118+y,2*w,1)
  }
  for(let i=0;i<500;i++){
    const a=i*2.47,x=lx+Math.cos(a)*(162+rnd(11)),y=ly-118+Math.sin(a)*(84+rnd(11))
    oval(g,x,y,5,3,'#483a4f');oval(g,x,y-2,4,2,rnd(2)?'#907469':'#807567')
    if(rnd(3))box(g,x,y-rnd(13),2,9,'#819544')
    if(!rnd(4)){
      oval(g,lx+Math.cos(a)*132,ly-118+Math.sin(a)*67,5,2,'#71a04d')
      if(!rnd(2))box(g,lx+Math.cos(a)*132,ly-120+Math.sin(a)*67,3,2,'#ffb0ad')
    }
  }
  for(let i=0;i<13000;i++){
    const x=rnd(W),y=shore(x)+6+rnd(259)
    box(g,x,y,rnd(12)+2,1,['#298fa38c','#ffdd9064','#10497791'][rnd(3)])
  }
  for(let x=0;x<W;x+=4+rnd(9)){
    if(x>1540&&x<2210||Math.abs(x-creek(1820))<56)continue
    const y=shore(x)-rnd(14)
    oval(g,x,y,9,5,'#433c53');oval(g,x,y-3,8,4,rnd(2)?'#897275':'#715565')
    box(g,x-1,y-6,6,1,'#f6ab7e')
  }
  wooden(g,1298,1780,104,189)
  for(let y=1764;y<1984;y+=9){
    for(let x=2320;x<2460;x+=14)oval(g,x+rnd(5),y,12,7,rnd(2)?'#72555d':'#936762')
  }
  box(g,2330,1768,120,207,pattern)
  for(const p of places.filter(p=>p.form==='station'))wooden(g,p.x-161,497,322,90)
  for(let i=0;i<17500;i++){
    const x=rnd(W),y=rnd(1800)
    box(g,x,y,2+rnd(4),1,rnd(2)?'#fff1a839':'#24173533')
  }
  return g
}
