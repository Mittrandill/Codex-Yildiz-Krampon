import {box,oval,glow} from './arazi'
import {railY,tunnels} from './atlas'
const ink='#312439',gold='#ffcc70',cream='#ffe9af',red='#ae3740'
export function plaque(g,x,y,name,color='#135159'){
  g.font='bold 10px "Segoe UI",sans-serif';g.textAlign='center'
  const title=name.toLocaleUpperCase('tr'),w=Math.ceil(g.measureText(title).width/2)+6
  box(g,x-w-2,y-12,w*2+4,19,ink);box(g,x-w-1,y-11,w*2+2,16,'#c4864d')
  box(g,x-w,y-10,w*2,14,color)
  g.fillStyle=cream;g.fillText(title,x,y+1)
}
export function bulb(g,x,y){
  box(g,x-3,y-4,6,9,'#f08132');box(g,x-1,y-3,3,7,cream)
  glow(g,x,y,43,'#ff9d2f99')
}
export function pole(g,x,y){
  box(g,x-2,y-47,5,48,ink);box(g,x-5,y-5,11,6,'#372437')
  box(g,x+1,y-46,1,43,'#95524a')
  box(g,x-6,y-62,13,18,ink);box(g,x-4,y-60,9,14,gold)
  box(g,x-8,y-63,17,3,ink);box(g,x-3,y-67,7,6,ink)
  bulb(g,x,y-53)
}
export function tower(g,x,y,kind,t){
  const mill=kind==='mill',water=kind==='water'
  if(water){
    for(const s of [-1,1]){
      box(g,x+37*s-4,y-90,9,91,ink)
      for(let i=0;i<77;i++)box(g,x+(i-38)*s,y-i,5,2,'#824b40')
    }
    for(let i=0;i<65;i++)oval(g,x,y-83-i,49,8,i%21===0?'#4d444c':i===64?'#eda965':'#95715a')
    for(let i=-44;i<48;i+=8)box(g,x+i,y-143,2,56,'#f8c38a5c')
    plaque(g,x,y-112,'Yelburnu')
    return
  }
  const h=mill?91:140
  for(let i=0;i<h;i++){
    const w=Math.round((mill?45:31)-i*.1),band=!mill&&Math.floor(i/27)%2===1
    box(g,x-w-2,y-i,w*2+4,1,ink);box(g,x-w,y-i,w*2,1,band?red:'#dda56e')
    box(g,x-w,y-i,14,1,'#38224865');box(g,x+2,y-i,w-3,1,band?'#e65c43':cream)
    if(i%7===0)box(g,x-w,y-i,w,1,'#45204445')
  }
  box(g,x-11,y-30,22,30,ink);box(g,x-8,y-27,16,27,'#864137')
  box(g,x+4,y-12,3,3,gold)
  const top=y-h
  if(!mill){
    box(g,x-28,top-7,56,9,ink);box(g,x-18,top-36,36,31,ink)
    box(g,x-14,top-32,28,22,gold);box(g,x-5,top-32,10,22,cream)
    for(let i=-25;i<=25;i+=5)box(g,x+i,top-16,2,13,ink)
    box(g,x-27,top-16,55,2,ink)
    glow(g,x,top-21,83,'#ffcb4dca')
  }
  for(let i=0;i<24;i++){
    const w=(mill?54:25)-i*(mill?2:1)
    box(g,x-w,top-(mill?0:36)-i,2*w,1,i%5?red:'#763042')
    box(g,x+2,top-(mill?0:36)-i,w-2,1,i%5?'#e56634':'#c64639')
  }
  if(mill){
    for(let j=0;j<4;j++){
      const a=t*.4+j*Math.PI/2
      for(let i=0;i<=77;i++){
        const dx=x+Math.cos(a)*i,dy=top+9+Math.sin(a)*i
        for(let k=0;k<(i>14?14:2);k++)box(g,dx-k*Math.sin(a),dy+k*Math.cos(a),2,2,k<2?ink:i%10===0?'#a45d3f':cream)
      }
    }
    oval(g,x,top+9,6,6,ink);oval(g,x,top+9,3,3,gold)
  }
}
export function boat(g,x,y,t,col){
  const v=y+Math.round(2*Math.sin(t*2+x))
  oval(g,x,y+3,57,11,'#19335490')
  for(let j=0;j<10;j++)box(g,x-45+j*9,v+8+Math.sin(t*4+j)*2,7,1,'#aff6ce8c')
  box(g,x-29,v-36,58,23,ink);box(g,x-26,v-34,52,20,cream)
  for(let j=-2;j<=2;j++)box(g,x+j*10-4,v-31,8,10,'#225071')
  box(g,x-34,v-40,68,5,col);box(g,x-31,v-41,62,1,cream)
  box(g,x-2,v-68,3,28,'#6a3f44');box(g,x-2,v-67,16,9,red)
  for(let i=0;i<20;i++){
    const r=51-Math.floor(i*.72)
    box(g,x-r,v+i-19,2*r,1,i<2||i>16?ink:i<6?cream:i===8?gold:col)
  }
  for(const d of [-24,0,24]){
    oval(g,x+d,v-10,6,6,ink);oval(g,x+d,v-10,3,3,'#95737b')
  }
  bulb(g,x,v-40)
}
export function station(g,x,y,name){
  for(const s of [-1,1]){
    box(g,x+s*110-3,y-48,6,49,ink)
    box(g,x+s*110,y-44,1,42,gold)
    bulb(g,x+s*95,y-39)
  }
  for(let i=0;i<22;i++)box(g,x-135+i,y-48-i,270-i*2,1,i%5===0?ink:i%5===1?'#83b29a':'#386561')
  box(g,x-138,y-51,276,5,ink)
  plaque(g,x,y-45,name)
  oval(g,x,y-70,13,13,ink);oval(g,x,y-70,11,11,cream)
  box(g,x,y-78,2,10,ink);box(g,x,y-70,7,2,ink)
}
export function track(g,x,width){
  const y=railY
  box(g,x,y-18,width,46,'#38283c')
  for(let i=x;i<x+width;i+=8){
    box(g,i,y-17,5,31,'#955c44');box(g,i,y-17,1,29,'#ca9052')
  }
  for(const dy of [-12,7]){
    box(g,x,y+dy,width,5,'#423649');box(g,x,y+dy,width,2,'#d2b2a3')
  }
  for(const a of tunnels){
    for(const s of [-1,1]){
      box(g,a+s*48-7,y+8,14,34,ink)
      for(let i=0;i<4;i++)box(g,a+s*48-6,y+9+i*8,12,7,'#866463')
      bulb(g,a+s*41,y+22)
    }
    box(g,a-56,y+12,112,7,'#a36850');box(g,a-56,y+12,112,2,gold)
  }
}
export function train(g,x){
  const y=railY+5
  for(let j=-1;j<=1;j++){
    const a=x+j*121
    box(g,a-61,y-8,123,4,ink)
    for(const s of [-1,1]){
      oval(g,a+s*40,y-1,8,7,ink);oval(g,a+s*40,y-1,4,4,'#84615a')
    }
    box(g,a-60,y-54,120,49,ink);box(g,a-58,y-52,116,44,red)
    box(g,a-58,y-49,116,26,'#edb972')
    box(g,a-58,y-20,116,2,gold)
    for(let i=-52;i<49;i+=18){
      box(g,a+i,y-46,15,21,ink);box(g,a+i+1,y-44,13,17,'#376274')
      box(g,a+i+2,y-44,11,4,cream);box(g,a+i+3,y-42,2,13,'#ffce838c')
      if((i+52)%36)box(g,a+i+2,y-35,7,8,'#21263e')
    }
    box(g,a-56,y-60,112,8,ink);box(g,a-54,y-60,108,4,'#8d7774')
    box(g,a-29,y-63,58,4,'#614656')
    if(j)bulb(g,a+j*56,y-14)
    else plaque(g,a,y-10,'Yelburnu',red)
  }
}
