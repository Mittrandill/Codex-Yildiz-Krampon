import {W,H,places,byId,trail,shore,creek,tunnels,railY} from './atlas'
import {streets,underpass,bridge} from './yollar'
import {surface} from './coast-light'
import {cat,vine} from './neighborhood'
import {captain} from './captain'
import {frames} from 'yelburnu:materials'
import s1 from './assets/sokak-a.png'
import s2 from './assets/sokak-b.png'
import {layer,box,oval,glow,terrain} from './arazi'
import {fountain} from './courtyard'
import {pole,tower,boat,station,track,train,plaque} from './simgeler'

const round=Math.round,abs=Math.abs,ink='#34283e'
export async function landscape(){
  const sheets=await Promise.all([s1,s2].map(async src=>{const img=new Image();img.src=src;await img.decode();return img}))
  let seed=5827
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
  const nav=streets(),ground=terrain(nav,rnd),objects=[]
  function put(x,y,w,h,draw,depth=0){
    objects.push({x,y,w,h,draw})
    if(depth)nav.fill(x-w,y-depth,w*2,depth+4)
  }
  function prop(id,x,y,band=1){
    const img=surface(id,band),w=round(img.width/2)
    oval(ground,x-6,y-1,w,5,'#24123365')
    put(x,y,w,img.height,g=>g.drawImage(img,x-w,y-img.height))
    if([8,10,11,12,13,14].includes(id))nav.fill(x-w+3,y-7,2*w-6,10)
  }
  function tree(x,y,band=1){
    if(!nav.free(x,y)||places.some(p=>abs(x-p.x)<42&&abs(y-p.y)<55))return
    oval(ground,x-17,y-3,48,16,'#2015374a')
    prop(5+rnd(3),x,y,band);nav.fill(x-9,y-6,18,12)
    if(!rnd(3)&&y>565)prop(9,x-7,y+3)
  }
  function lamp(x,y){
    glow(ground,x,y,71,'#ffab438c')
    put(x,y,6,66,g=>pole(g,x,y),4)
  }
  function building(p,i){
    const {x,form,id,name}=p,y=p.y-24
    const home=p.kind==='Evler',upper=form==='flat'||form==='civic',side=i%2?1:-1
    const n=home||upper?(id==='home'?2:i%3):3+i%2,img=surface(n,1)
    const b=layer(196,216)
    function floor(d){
      b.drawImage(img,98-round(img.width/2),216-d-img.height)
    }
    if(upper)floor(51)
    floor(0)
    if(upper){
      b.drawImage(img,0,img.height-61,img.width,61,98-round(img.width/2),104,img.width,61)
      box(b,19,153,158,12,ink);box(b,20,154,156,3,'#dc994f')
      for(let j=0;j<18;j++)box(b,23+j*9,142,3,14,'#4b3436')
      box(b,18,140,160,4,'#694039');box(b,18,140,160,1,'#ffd28a')
    }
    // Distinct roof tiles and shutters while retaining the shaded stonework.
    const data=b.getImageData(0,0,196,216),rgba=data.data
    for(let k=0;k<rgba.length;k+=4){
      if(!rgba[k+3])continue
      const yy=Math.floor(k/784)
      if(yy<(upper?92:143)&&rgba[k]>rgba[k+1]*1.65){
        const tint=[[1,1,1],[.44,.95,1.7],[.81,.62,1.1],[.93,1.14,.91],[.58,.75,1.55]][i%5]
        for(let a=0;a<3;a++)rgba[k+a]*=tint[a]
      }
    }
    b.putImageData(data,0,0)
    if(i%3!==1||home)vine(b,98-side*65,151,side,rnd)
    for(const s of [-1,1]){
      const u=98+s*44
      box(b,u-11,174,23,17,'#ffb54353')
      glow(b,u,182,46,'#ffa33a78')
    }
    if(!home||id==='home')plaque(b,98,143,id==='home'?'Evimiz':name,i%2?'#813142':'#125058')
    else plaque(b,98,154,form==='flat'?name:p.people,i%2?'#484160':'#125058')
    if(id==='school'||id==='academy'){
      oval(b,98,89,15,15,ink);oval(b,98,89,12,12,'#ffe3a7')
      for(let j=0;j<12;j++)box(b,98+Math.sin(j*Math.PI/6)*10,89+Math.cos(j*Math.PI/6)*10,2,2,ink)
      box(b,98,82,2,8,ink);box(b,93,89,7,2,ink)
      for(const s of [-1,1]){
        box(b,97+s*72,96,3,98,'#73403b')
        box(b,99+s*72,99,20,14,'#b92e45')
        oval(b,106+s*72,106,4,4,'#fff1c4');oval(b,108+s*72,105,3,3,'#b92e45')
      }
    }
    if(id==='clinic'){
      box(b,86,59,24,24,'#ffe5bd');box(b,95,62,6,18,'#ae283f');box(b,89,68,18,6,'#ae283f')
    }
    oval(ground,x-10,y-3,91,14,'#20133390')
    put(x,y,78,upper?176:122,g=>g.drawImage(b.canvas,x-98,y-216),upper?108:82)
    prop(9,x+side*53,y+4)
    if(home){
      prop(17,x-46*side,y+17)
      for(const s of [-1,1])prop(i%2?10:11,x+64*s,y+29)
      if(id==='home')put(x+33,y+14,18,16,(g,t)=>cat(g,x+20,y,t))
    }else{
      prop(id==='bread'?15:id==='store'||id==='farm'?16:12,x-51*side,y+10)
      prop(id==='wood'||id==='sell'?14:13,x+66*side,y+7)
    }
    if(id==='farm'||id==='home'){
      for(let j=0;j<4;j++){
        box(ground,x-66,p.y+19+j*8,37,7,'#753c35')
        for(let k=0;k<5;k++){
          const u=x-65+k*7,v=p.y+17+j*8
          box(ground,u,v,5,5,'#405336');box(ground,u+2,v-2,2,5,'#a9b93e')
          if(rnd(2))box(ground,u+1,v,3,3,'#ff6642')
        }
      }
    }
    if(id!=='lab'&&id!=='water')tree(x+96*side,y-1)
    if(id==='home'||id==='school'||id==='farm'||id==='clinic'||id==='bikes')tree(x+106,y-3)
    if(i%2===0)lamp(x-80*side,y+40)
  }
  function person(x,y,i){
    const index=i%2,[sx,sy,w,h]=frames[2+index][i%3][0]
    put(x,y,14,h,(g,t)=>{
      oval(g,x,y,12,3,'#21133688')
      const dy=Math.sin(t*2+i)>0?0:1
      g.drawImage(sheets[index],sx,sy,w,h,x-round(w/2),y-h+dy,w,h-dy)
    })
  }
  for(const [i,p] of places.entries()){
    const {x,y,form,name}=p
    if(['house','garden','flat','civic','hut','shop'].includes(form))building(p,i)
    if(p.people&&p.kind!=='Evler'&&form!=='pier')person(x+(i%2?-37:37),y+12,i)
    if(form==='pitch'){
      const extent=p.id==='stadium'?208:165
      for(let j=-extent;j<extent-16;j+=24){
        box(ground,x+j,y-185,24,18,ink)
        for(let k=0;k<3;k++)box(ground,x+j+1,y-185+k*6,22,4,j%16>0?'#bd4545':'#4a8394')
      }
      for(const s of [-1,1]){
        lamp(x+extent*s,y-160)
        person(x+s*97,y-53,i+s)
      }
      oval(ground,x,y-61,6,6,'#fff0be');oval(ground,x,y-61,2,2,ink)
      put(x,y+38,65,20,g=>plaque(g,x,y+26,name))
    }
    if(form==='fountain'){
      const cy=y-62
      for(let j=0;j<5;j++)for(let a=0;a<6.29;a+=.008){
        const r=73+j*6
        box(ground,x+Math.cos(a)*r,cy+Math.sin(a)*r*.51,3,2,j%2?'#6b394b':'#ffca84')
      }
      put(x,cy,62,73,(g,t)=>fountain(g,t,x,cy));nav.fill(x-60,cy-28,120,53)
      for(const s of [-1,1]){
        lamp(x+119*s,cy+58);prop(8,x+116*s,cy-28);tree(x+126*s,cy-65)
        prop(9,x+150*s,cy-16)
      }
    }
    if(['water','light','mill'].includes(form)){
      const v=y-30
      put(x,v,form==='mill'?43:30,185,(g,t)=>tower(g,x,v,form,t),35)
    }
    if(form==='station')put(x,y-27,145,90,g=>station(g,x,y-27,name))
    if(form==='bus'||form==='market'){
      const bus=form==='bus'
      for(let j=bus?0:-1;j<=(bus?0:1);j++){
        const u=x+95*j,v=y-27+(j?12:0)
        put(u,v,46,75,g=>{
          for(const s of [-1,1])box(g,u+s*40,v-44,4,45,ink)
          for(let k=-4;k<=4;k++){
            const color=k%2?'#fff2bb':bus?'#357874':j?'#a44a32':'#bb3550'
            box(g,u+k*10-5,v-59,10,21,color);oval(g,u+k*10,v-39,5,4,color)
          }
          if(!j)plaque(g,u,v-56,name)
          if(!bus)box(g,u-39,v-11,78,12,'#703c3b')
        },12)
        if(bus)prop(8,u,v+1)
        else for(let k=-1;k<2;k++)prop(k?16:15,u+k*24,v+1)
      }
    }
    if(form==='rest'||form==='pond'){
      prop(8,x-49,y-26);lamp(x+108,y-24)
      put(x+18,y-26,65,72,g=>{box(g,x+16,y-89,4,63,ink);plaque(g,x+18,y-78,name)})
    }
    if(form==='cave'){
      const b=layer(190,110)
      for(let j=0;j<128;j++){
        const u=rnd(151)-75,v=round(99-Math.sqrt(77*77-u*u)*rnd(100)/100)
        oval(b,95+u,v,14,10,'#34293c');oval(b,95+u,v-4,13,8,rnd(2)?'#64576e':'#756375')
      }
      oval(b,95,98,34,53,'#20182f');oval(b,95,101,27,44,'#121029')
      put(x,y-26,82,110,g=>g.drawImage(b.canvas,x-95,y-136),60)
      for(const s of [-1,1])lamp(x+s*46,y-18)
    }
    if(form==='beach'){
      for(const j of [-2,-1,1,2]){
        const u=x+95*j,v=y+Math.sin(j)*26|0
        put(u,v,32,65,g=>{
          box(g,u,v-50,3,51,ink)
          for(let k=-3;k<=3;k++){
            const top=v-54+Math.abs(k)*3,col=k%2?'#fbdc93':j<0?'#a63e49':'#239591'
            box(g,u+k*10-5,top,10,v-37-top,col);oval(g,u+k*10,v-37,5,4,col)
          }
        })
        box(ground,u-33,v-4,24,37,j%2?'#b44652':'#429593')
        box(ground,u-33,v-1,24,3,'#ffe5ae')
      }
    }
    if(form==='pier')for(const s of [-1,1])for(const v of [1828,1958])lamp(x+44*s,v)
  }
  // Leave gaps on both sides of the winding trail, tunnel mouths and stream.
  for(let y=26;y<449;y+=39)for(let x=rnd(40);x<W;x+=34+rnd(33)){
    const v=y+rnd(23)
    if(abs(v-trail(x))<52||tunnels.some(a=>abs(x-a)<56)&&v>trail(x))continue
    if(places.some(p=>p.y<420&&abs(x-p.x)<103&&abs(v-p.y)<125))continue
    tree(x,v,rnd(3))
  }
  for(let y=552;y<1720;y+=53){
    tree(26,y,2);tree(W-20,y,2)
    if(!bridge(y))for(const s of [-1,1])tree(creek(y)+s*77,y,2)
  }
  for(const y of [693,933,1164,1432,1664])for(let x=100;x<W;x+=52+rnd(52)){
    if(places.some(p=>abs(x-p.x)<(p.form==='pitch'?250:86)&&abs(y-p.y)<180))continue
    if(x>1100&&x<1530&&y>1100&&y<1600||tunnels.some(a=>abs(x-a)<58))continue
    tree(x,y+rnd(28))
  }
  for(let i=0;i<45;i++)tree(110+rnd(400),1634+rnd(173))
  for(const x of [1190,1510]){
    for(let y=1400;y<1577;y+=42)tree(x,y)
    prop(8,x,1483);lamp(x,1579)
  }
  for(const x of [621,1116,1620,2140,2720,3260])for(const y of [863,1108,1378,1626])lamp(x,y)
  for(let x=12;x<W;x+=56)if(!underpass(x)&&x<830||x>1170&&x<2600&&!underpass(x)||x>3050&&!underpass(x))tree(x,534+rnd(29))
  for(const [x,y,col] of [[1160,1940,'#ae4339'],[1505,1908,'#1c7872'],[2705,1960,'#994846'],[3020,1910,'#ad4d32'],[3200,1970,'#11665b']])
    put(x,y,59,73,(g,t)=>boat(g,x,y,t,col))
  for(const x of [1309,1390]){
    prop(14,x,1895);prop(13,x,1872)
  }
  // The strings are overhead. The posts are on the pavement, clear of doorsteps.
  function festoon(x,y,w){
    const lights=layer(w+24,54)
    for(let i=0;i<w;i++){
      const v=11+round(22*Math.sin(i*Math.PI/w))
      box(lights,12+i,v,1,1,ink)
      if(i%15===6){
        oval(lights,12+i,v+3,2,2,'#fff594')
        glow(lights,12+i,v+3,12,'#ffb136bf')
      }
    }
    put(x+round(w/2),y+39,w/2,48,g=>g.drawImage(lights.canvas,x-12,y-11))
  }
  for(const [x,y,w] of [[681,1095,235],[916,1095,231],[1147,1095,230],[1377,1095,202],[652,1394,217],[869,1394,228],[1193,1435,165],[1358,1435,155],[210,1380,274],[1025,1763,246],[1271,1763,231]]){
    festoon(x,y,w)
    for(const u of [x,x+w])put(u,y+80,3,80,g=>{box(g,u-1,y-3,3,83,ink);box(g,u+1,y,1,79,'#955449')})
  }
  put(W/2,railY+14,W/2,93,g=>track(g,0,W))
  objects.sort((a,b)=>a.y-b.y)
  const map=layer(W/4,H/4)
  map.scale(.25,.25);map.imageSmoothingEnabled=true
  map.drawImage(ground.canvas,0,0)
  for(const o of objects)o.draw(map,0)
  const shade=layer(640,360),v=shade.createRadialGradient(320,180,85,320,180,378)
  v.addColorStop(0,'#210b3700');v.addColorStop(1,'#0b0a3887');box(shade,0,0,640,360,v)
  const sparks=Array.from({length:56},()=>[rnd(640),rnd(360)])
  function draw(g,left,top,p,t,moving,path,tx,riding){
    g.save();g.translate(-left,-top)
    g.drawImage(ground.canvas,left,top,640,360,left,top,640,360)
    box(g,left,top,640,360,'#281a4d42')
    for(const [x,y] of sparks){
      const u=left+(x+640-left%640)%640,v=top+(y+360-top%360)%360
      if((v>shore(u)&&abs(u-1350)>55&&abs(u-2390)>70)||((u-1600)/130)**2+((v-byId.pond.y+118)/62)**2<1)
        box(g,u+Math.cos(t+x)*6,v,9,1,'#ffebadbb')
    }
    for(let i=0;i<path.length;i+=2){
      const {x,y}=path[i]
      oval(g,x,y,3,2,'#61354c');oval(g,x,y-1,2,2,'#ffe577')
    }
    let drawn=false
    const paint=()=>{captain(g,p,p.x,p.y,moving,t);drawn=true}
    for(const o of objects){
      if(o.y<top-13||o.y-o.h>top+360||o.x+o.w+60<left||o.x-o.w-60>left+640)continue
      if(!drawn&&!riding&&o.y>p.y)paint()
      if(o.y>p.y&&p.y>o.y-o.h-8&&abs(p.x-o.x)<o.w+13&&o.y!==railY+14)g.globalAlpha=.39
      o.draw(g,t);g.globalAlpha=1
      if(o.y===railY+14&&o.w===W/2)train(g,tx)
    }
    if(!drawn&&!riding)paint()
    if(riding)plaque(g,tx,railY-82,'Yolculuk')
    for(const [x,y] of sparks){
      const u=left+(x+640-left%640)%640,v=top+(y+360-top%360)%360
      if(Math.sin(t*1.4+y)>.58){
        const a=u+Math.sin(t+x)*7,b=v+Math.cos(t+y)*4
        box(g,a,b,2,1,'#ffe39a');glow(g,a,b,8,'#ffad3466')
      }
    }
    g.restore();g.drawImage(shade.canvas,0,0)
  }
  return {nav,map:map.canvas,draw}
}
