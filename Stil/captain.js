// Each heading is clockwise from east. Distances are measured in world pixels.
const tau=2*Math.PI,round=Math.round
const ink='#1a1526',deep='#123547',teal='#075d61',sea='#0a8681',rim='#60c8a5'
const gold='#ffbd38',light='#ffed99',white='#fff3cc',shade='#b48a76'
const skin='#ed995a',peach='#ffd392',tan='#b35e44'
const hair={a:ink,b:'#261e2a',c:'#3e3037',d:'#604244',e:'#98634a'}
const fringe=[
 '        aa     aa',
 '    a  abba  aaba',
 '    baaabbaabbcba aa',
 '   abccbcbbccdcbaaba',
 ' aaaccdcbbcccccbbcba',
 '  abcccbbccddcbbcbaa',
 ' abccbbbcccccbcccccba',
 'aabcbbbccbbbbbbcddcbaa',
 ' abbbbcbbbcbbbbbbccba',
 '  abbbabbbaabbabbbbaa',
 ' abbbabbbaaaababbaba',
 ' aabaabbba  aaaabbaa',
 '  aa  aba     a aa',
 '       a'
]
function print(c,rows,x,y,palette){
  rows.forEach((line,j)=>{
    for(let i=0;i<line.length;i++)if(palette[line[i]]){
      c.fillStyle=palette[line[i]];c.fillRect(x+i,y+j,1,1)
    }
  })
}

export function advanceGait(p,dx,dy,running){
  const d=Math.hypot(dx,dy)
  if(d<.001)return
  p.direction=(round(Math.atan2(dy,dx)*8/tau)+8)%8
  p.running=running
  p.cycle=((p.cycle||0)+d/(running?65:39))%1
}

function pose(direction,mode,step){
  const c=document.createElement('canvas')
  c.width=64;c.height=66
  const g=c.getContext('2d');g.translate(32,55)
  const dx=Math.cos(direction*tau/8),dy=Math.sin(direction*tau/8)
  const profile=Math.abs(dx)>.9,back=dy<-.2
  const run=mode===2,move=mode!==0,angle=step*tau/16
  const bounce=move?round((run?3:1.6)*Math.sin(angle)**2):step===1?1:0
  const hip=-17-bounce+(run?2:0),lean=run?3:0
  const shoulder=hip-9+round(lean*dy*.5)
  const point=(side,fore,h)=>[round(side*dy+fore*dx),round(h+.46*(fore*dy-side*dx))]
  function blob([x,y],rx,ry,color){
    g.fillStyle=color
    for(let i=-ry;i<=ry;i++){
      const r=round(rx*Math.sqrt(1-(i/(ry+.25))**2))
      g.fillRect(x-r,y+i,r*2+1,1)
    }
  }
  function line(a,b,r,color){
    const n=Math.max(1,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))
    for(let i=0;i<=n;i++)blob([round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n)],r,r,color)
  }
  const pair=dx>=0?[1,-1]:[-1,1]
  function limb(s){
    const f=(step/16+(s===1?0:.5))%1
    const stance=run?.355:.5
    const swing=Math.max(0,(f-stance)/(1-stance))
    const reach=stance*(run?65:39)/2
    const stride=move?(f<=stance?reach-(run?65:39)*f:-reach*Math.cos(swing*Math.PI)):s*1.5
    const lift=move?(run?10:5)*Math.sin(swing*Math.PI)*(1.12-.37*swing):0
    const root=point(s*3,0,hip),ankle=point(s*(move?3:4),stride,-2-lift)
    // Solve the knee in the sagittal plane, then project the joint to the sprite.
    const down=-2-lift-hip
    const bend=Math.sqrt(Math.max(0,8.15**2-(down*down+stride*stride)/4))
    const len=Math.hypot(stride,down)||1
    const knee=point(s*3.5,stride*.5+bend*down/len,hip+down*.5-bend*stride/len)
    const toe=point(s*(move?3:4),stride+3,-1-lift)
    const bright=(s===pair[1])
    line(root,knee,3,ink);line(knee,ankle,2,ink)
    line(root,knee,2,bright?peach:skin)
    const sock=[knee[0],knee[1]+1]
    line(sock,ankle,1,bright?sea:teal)
    blob(sock,2,1,deep);blob(sock,1,0,gold)
    line(ankle,toe,2,ink);line(ankle,toe,1,'#e65b25')
    blob([toe[0],toe[1]-1],1,0,light)
    const hem=[round((root[0]+knee[0])*.5),round((root[1]+knee[1])*.5)]
    line(root,hem,3,ink);line(root,hem,2,bright?white:shade)
    blob([hem[0]+1,hem[1]],0,1,teal)
  }
  function arm(s){
    const a=move?-Math.cos(angle)*s:0
    const start=point(s*6,lean,shoulder+1)
    const elbow=point(s*8,lean+a*(run?6:4)-1,shoulder+6-(run?2:0))
    const wrist=point(s*8,lean+a*(run?8:6)+(run?3:1),shoulder+(run?4-a*5:11-Math.abs(a)*2))
    const sleeve=[round((start[0]+elbow[0])*.5),round((start[1]+elbow[1])*.5)]
    line(start,elbow,2,ink);line(elbow,wrist,2,ink)
    line(start,elbow,1,skin);line(elbow,wrist,1,s===pair[1]?peach:skin)
    blob(wrist,1,1,peach)
    line(start,sleeve,3,ink);line(start,sleeve,2,sea)
    blob([sleeve[0],sleeve[1]+1],2,0,gold)
  }
  limb(pair[0]);limb(pair[1])
  arm(pair[0])
  const chest=point(0,lean,shoulder)
  const waist=point(0,0,hip-2)
  line(waist,chest,profile?5:6,ink)
  line(waist,chest,profile?4:5,teal)
  line([waist[0]+1,waist[1]-1],[chest[0]+1,chest[1]],3,sea)
  blob([0,hip+1],profile?4:6,2,ink)
  blob([0,hip+1],profile?3:5,1,white)
  blob([0,hip-1],profile?3:5,0,gold)
  blob([chest[0]+2,chest[1]-2],2,1,rim)
  blob([chest[0],chest[1]-3],3,1,gold)
  if(!back&&!profile)print(g,[' a ','aaa',' a '],chest[0]+1,shoulder+1,{a:light})
  arm(pair[1])
  if(back)print(g,[' a  aa ','aa a  a',' a a  a',' a a  a',' a  aa '],chest[0]-3,shoulder+1,{a:white})
  const hx=chest[0]+round(dx*(run?2:1)),hy=shoulder-11
  blob([hx,hy],9,9,ink)
  blob([hx,hy],8,8,hair.b)
  const side=Math.sign(round(dx))
  if(!back){
    const fx=hx+(profile?4:2)*side,fy=hy+3
    blob([fx,fy],profile?5:7,6,ink)
    blob([fx,fy],profile?4:6,5,skin)
    blob([fx+side,fy+1],profile?4:5,4,peach)
    for(const offset of profile?[side*3]:[-3,3]){
      const eye=[fx+offset+side,fy]
      blob(eye,1,move||step!==2?2:0,ink)
      if(move||step!==2)blob([eye[0],eye[1]-1],0,0,white)
    }
    blob([fx+side*2,fy+3],1,0,tan)
    blob([fx-(side||1)*3,fy+2],1,0,skin)
    if(side)blob([fx-side*5,fy+1],1,2,skin)
  }else if(side)blob([hx+side*8,hy+4],1,2,skin)
  g.save();g.translate(hx,hy)
  if(side<0)g.scale(-1,1)
  if(back){
    blob([0,2],8,6,hair.b)
    for(let i=-7;i<8;i+=3)blob([i,4+(i%2)],1,3,hair.c)
    blob([0,7],5,1,hair.b)
  }
  print(g,fringe,-11,-12,hair)
  if(profile)blob([-4,0],3,4,hair.b)
  g.restore()
  return c
}

const cache=new Map()
export function captain(c,p,x,y,moving,t){
  const mode=moving?(p.running?2:1):0
  const frame=moving?Math.floor(16*(p.cycle||0)):t%3.7>3.56?2:Math.sin(t*3)>.5?1:0
  const dir=p.direction??1,key=dir*48+mode*16+frame
  if(!cache.has(key))cache.set(key,pose(dir,mode,frame))
  const sprite=cache.get(key)
  c.save();c.translate(round(x),round(y));c.imageSmoothingEnabled=false
  c.fillStyle='#21142e90';c.beginPath();c.ellipse(0,0,11,3,0,0,tau);c.fill()
  c.save();c.transform(1,0,.62,.29,0,0);c.globalAlpha=.33;c.filter='brightness(.1)'
  c.drawImage(sprite,-32,-55);c.restore()
  c.drawImage(sprite,-32,-55)
  c.fillStyle='#ffdc59'
  const top=-58+round(Math.sin(t*4))
  for(let j=0;j<5;j++)c.fillRect(j-4,top+j,9-j*2,1)
  c.restore()
}
