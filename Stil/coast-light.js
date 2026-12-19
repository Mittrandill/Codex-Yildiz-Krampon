import {palette,props} from 'yelburnu:materials'
import {createNoise2D} from 'simplex-noise'

export function noiseField(){
  let s=2906
  return createNoise2D(()=> (s=s*16807%2147483647)/2147483647)
}
const surfaces=new Map()
// 3 light bands. A low amber key strikes the right edges, and cool skylight
// keeps the shadows legible. Materials are shaded once at native resolution.
export function surface(id,plane){
  const key=id*3+plane
  if(surfaces.has(key))return surfaces.get(key)
  const [w,h,encoded]=props[id],bytes=atob(encoded)
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  const ctx=el.getContext('2d'),pixels=ctx.createImageData(w,h)
  const d=pixels.data
  for(let i=0;i<w*h;i++){
    const index=bytes.charCodeAt(i*3)
    if(index===255)continue
    const [r,g,b]=palette[index]
    const nx=(bytes.charCodeAt(i*3+1)-128)/127,ny=(bytes.charCodeAt(i*3+2)-128)/127
    const facing=nx*.83+ny*.56
    const sun=facing>.48?1:facing>-.09?.46:0
    const front=plane===2,far=plane===0
    const shade=front?.64:far?.75:.86
    const lift=front?.22:.32
    const l=shade+(sun-.35)*lift
    const rim=sun===1&&i%w>w*.32?1:0
    d[i*4]=r*l+rim*32+sun*13+7
    d[i*4+1]=g*l+rim*16+sun*10+3
    d[i*4+2]=b*(l-.12)+25+(1-sun)*16+far*17
    d[i*4+3]=255
  }
  ctx.putImageData(pixels,0,0)
  surfaces.set(key,el)
  return el
}

function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
}
export function sky(c,w,rnd){
  const noise=noiseField()
  const horizon=['#546299','#636da2','#89779e','#bc8396','#e48b7f','#ff9a76','#ffb272','#ffcd83','#ffe294']
  const sea=['#b4909b','#8c8da6','#6985a2','#537e99','#3c7591','#296883','#29577a']
  for(let y=0;y<76;y++){
    for(let x=0;x<w;){
      const dx=2+rnd(11)
      const n=noise(x*.007,y*.066)+noise(x*.024,y*.17)*.23
      const cloud=y<56&&n>.47
      const l=Math.min(8,Math.round((y+rnd(2))*.105))
      rect(c,x,y,dx,1,cloud?(n>.61?horizon[Math.max(l-2,0)]:'#ffd29c'):horizon[l])
      x+=dx
    }
  }
  const sun=411
  for(let y=-13;y<=13;y++){
    const r=Math.round(Math.sqrt(169-y*y))
    rect(c,sun-r,60+y,2*r+1,1,'#fff7c0')
  }
  for(let x=0;x<w;x++){
    const valley=Math.min(1,Math.abs(x-sun)/85)
    const hill=Math.round(5+valley*(16+13*noise(x*.012,0)+4*noise(x*.08,1)))
    rect(c,x,77-hill,1,hill,'#ad7881')
    rect(c,x,81-Math.round(hill*.61),1,Math.round(hill*.61),'#765b77')
    if(!rnd(4)&&hill>10){
      const y=77-rnd(Math.round(hill*.55))
      const dx=rnd(4)+3
      rect(c,x,y,dx,5,rnd(2)?'#ce8e7d':'#ffca96')
      rect(c,x,y-1,dx,1,'#994e58')
      rect(c,x+1,y+2,1,1,'#623e63')
    }
    if(!rnd(14)&&hill>10)rect(c,x,69-rnd(6),2,13,'#54466b')
  }
  for(let y=79;y<160;y++){
    for(let x=0;x<w;){
      const dx=rnd(10)+2
      const z=Math.round((y-79)*.08+noise(x*.043,y*.73)*1.42)
      rect(c,x,y,dx,1,sea[Math.min(6,Math.max(0,z))])
      if(!rnd(7))rect(c,x,y,dx,1,'#e3c6b951')
      x+=dx
    }
  }
  // The headland, red lantern room, whitewashed tower and dark rocks.
  for(let i=-21;i<22;i++){
    const y=roundHeight(i)
    rect(c,344+i,88-y,1,y,'#534566')
    rect(c,344+i,87-y,1,2,'#805164')
  }
  function roundHeight(i){return Math.round(2+7*(1-Math.abs(i)/21))+rnd(3)}
  rect(c,340,58,9,23,'#ffd69d');rect(c,340,58,4,23,'#ac6970')
  rect(c,340,66,9,5,'#bb4948');rect(c,340,66,4,5,'#833952')
  rect(c,338,58,13,2,'#59375a')
  rect(c,341,51,7,7,'#693555');rect(c,342,52,5,5,'#fff4a5')
  for(let i=0;i<5;i++)rect(c,344-i,47+i,i*2+1,1,'#a9384e')
  for(const [x,y,h] of [[391,115,21],[463,102,16],[304,132,25]]){
    rect(c,x-10,y,22,2,'#341f44');rect(c,x-8,y+2,18,2,'#bc5548')
    rect(c,x,y-h,1,h,'#422847')
    for(let i=0;i<h-4;i++){
      rect(c,x+1,y-h+i+1,1+Math.round(i*.47),1,'#fff0bb')
      rect(c,x-1-Math.round(i*.32),y-h+i+2,1+Math.round(i*.32),1,'#e69269')
    }
    for(let i=0;i<9;i++)rect(c,x+rnd(14)-6,y+5+i,rnd(6)+2,1,'#fff9cc68')
  }
}

export function waves(c,t){
  for(let i=0;i<85;i++){
    const f=Math.sin(i*49.31+2*t)
    const y=81+(i*31)%68
    const x=410+Math.sin(i*59)*(.3*y-10)+f*3
    if(f>-.54)rect(c,x,y,1+Math.round((f+1)*3),1,i%3?'#ffe889ca':'#fff7ba')
  }
  for(let i=0;i<4;i++){
    const x=Math.round(306+((t*8+17*i)%189)),y=19+(i*11)%24+Math.sin(t+i)*3
    const lift=Math.round(Math.sin(t*5+i))
    rect(c,x,y,3,1,'#5e435a')
    for(const s of [-1,1]){
      rect(c,x+1+s*2,y-1,2,1,'#5e435a')
      rect(c,x+1+s*4,y-1-lift,2,1,'#5e435a')
    }
  }
}

// World-anchored noise prevents flicker when the camera pans.
export function stonework(c,w,foot,street,rnd){
  const noise=noiseField()
  const stone=['#845e64','#966965','#ac7566','#b87f66','#c38a6d','#ca9474']
  rect(c,0,foot-24,w,360,'#724957')
  for(let y=foot-24;y<360;y+=8){
    for(let x=-18;x<w;){
      const dx=12+rnd(12),n=noise(x/94,y/31)*1.3+noise(x/31,y/14)
      const k=Math.max(0,Math.min(5,Math.round(3+n+rnd(2)-1)))
      rect(c,x+1,y+1,dx-1,6,stone[k])
      rect(c,x+2,y,dx-3,1,'#d89b79')
      rect(c,x+1,y+1,1,5,'#8f55595c')
      rect(c,x+2+rnd(3),y+1,4+rnd(dx-9),1,'#ffd79267')
      rect(c,x+dx-3,y+6,3,1,'#905460ab')
      for(let j=0;j<3;j++)rect(c,x+2+rnd(dx-5),y+2+rnd(4),1+rnd(3),1,j?'#602f4d3a':'#f2cd904a')
      if(rnd(9)===0){
        rect(c,x+dx-4,y+6,4,1,'#54374d')
        rect(c,x+dx-6,y+5,3,1,'#714457')
        rect(c,x+dx-7,y+6,4,1,'#ffd58788')
      }
      x+=dx
    }
  }
  if(!street)return
  for(const y of [197,286]){
    rect(c,0,y,w,3,'#694551')
    rect(c,0,y-1,w,1,'#ffd393')
    for(let x=0;x<w;x+=13){
      rect(c,x,y+1,12,5,'#ac7164')
      rect(c,x+1,y+2,11,1,'#eeae7b')
    }
  }
}
export function groundLight(c,w,foot,street,rnd){
  const noise=noiseField()
  const start=foot-9
  const map=c.createImageData(w,360-start)
  const rgba=map.data
  for(let y=start;y<360;y++)for(let x=0;x<w;x++){
    const edge=street?Math.min(y-start,334-y):Math.min(x-92,676-x,y-start,342-y)
    const grain=noise(x*.045,y*.094)+.62*noise(x*.089,y*.14)+.39*noise(x*.19,y*.26)
    const light=noise((x+y*.82)*.017,y*.008)*.72+.37*grain
    const k=light+Math.min(1,edge/48)-.66
    const i=((y-start)*w+x)*4
    const shade=k<0
    rgba[i]=shade?35:255;rgba[i+1]=shade?33:189;rgba[i+2]=shade?83:97
    rgba[i+3]=shade?(k<-.71?93:k<-.26?67:32):k>.89?55:k>.5?29:0
  }
  const tile=document.createElement('canvas');tile.width=w;tile.height=360-start
  tile.getContext('2d').putImageData(map,0,0)
  c.drawImage(tile,0,start)
  for(let i=0;i<360;i++){
    const x=rnd(w),y=street?(i%2?188+rnd(12):302+rnd(17)):(i%2?115+rnd(10):312+rnd(16))
    rect(c,x-4,y,8,2,'#3a354978')
    for(let j=0;j<5;j++){
      const h=1+rnd(5)
      rect(c,x-3+j,y-h,1,h,'#4a513d')
      rect(c,x-3+j,y-h,1,2,rnd(3)?'#99a442':'#ffd278')
    }
  }
}
