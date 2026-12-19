import * as T from 'three'

const library=new Map()
export function fabric(kind,color,number=0,trim='#ffdb62'){
  const key=[kind,color,number,trim].join()
  if(library.has(key))return library.get(key)
  const canvas=document.createElement('canvas')
  const shirt=kind==='shirt',hair=kind==='hair',skin=kind==='skin',shoe=kind==='boot'
  const w=canvas.width=shirt?768:256,h=canvas.height=shirt?320:128
  const c=canvas.getContext('2d')
  let seed=38237
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  function stroke(path,color,width){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath()
    for(const [x,y] of path)c.lineTo(x,y)
    c.stroke()
  }
  c.fillStyle='#'+color.toString(16).padStart(6,'0')
  c.fillRect(0,0,w,h)
  if(shirt){
    for(let i=0;i<24;i++){
      c.fillStyle=i%2?'#0219362b':'#fffae515'
      c.fillRect(i*32,0,32,h)
      c.fillStyle='#fffcdd5b';c.fillRect(i*32,0,1,h)
    }
    for(const x of [192,576]){
      c.fillStyle='#08214487';c.fillRect(x-41,0,82,h)
      for(const side of [-1,1])stroke([[x+side*66,0],[x+side*36,140],[x+side*42,h]],trim,7)
    }
    for(const x of [0,768]){
      stroke([[x-138,33],[x,95],[x+138,33]],'#031f4077',44)
      stroke([[x-138,29],[x,91],[x+138,29]],trim,8)
    }
    c.textAlign='center';c.font='900 152px Arial'
    c.lineWidth=9;c.strokeStyle='#071d36';c.fillStyle='#fff9d9'
    c.strokeText(number,384,207);c.fillText(number,384,207)
    c.font='bold 31px Arial';c.fillText('YELBURNU',384,73)
    c.font='900 65px Arial';c.fillText('★',81,149)
    c.font='900 81px Arial'
    for(const x of [0,w])c.fillText(number,x,222)
    for(const y of [h-19,h-13])stroke([[0,y],[w,y]],'#fffacc9e',2)
  }
  if(hair){
    for(let i=0;i<225;i++){
      const x=random()*w
      stroke([[x+12,0],[x,42],[x+2,89],[x+random()*16,128]],i%4?'#05082061':'#feb96947',random()*4)
    }
  }else if(skin){
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#7c301772');g.addColorStop(.46,'#ffdfa925');g.addColorStop(1,'#95361770')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  }else if(shoe){
    for(let i=0;i<4;i++){
      stroke([[23+i*8,22],[44+i*9,79]],'#0e1739',5)
      stroke([[170-i*8,22],[149-i*9,79]],'#0e1739',5)
    }
    stroke([[0,76],[w,76]],'#ffc840',6)
  }else{
    for(let y=1;y<h;y+=5)stroke([[0,y],[w,y]],'#0b173d3b',1)
    for(const x of [64,192])stroke([[x,0],[x,h]],trim,kind==='shorts'?9:3)
  }
  // Broad fold shadows remain visible in lower mip levels, weave catches light up close.
  const diffuse=c.getImageData(0,0,w,h),relief=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,u=2*Math.PI*x/w,v=y/h
    const crease=Math.sin(u*11+v*4+Math.sin(u*4+v*8)*1.4)
    const weave=((x+y)%4<2?1:-1)*.024+(random()-.5)*.11
    const cloth=crease*.095+Math.sin(v*33+Math.cos(u*4)*2)*.1*v*v+weave
    const a=skin?weave*.52:hair?Math.sin(44*u+v*5)*.26+weave:shoe?weave:cloth
    for(let j=0;j<3;j++){
      diffuse.data[i+j]*=1+a
      relief.data[i+j]=128+a*265
    }
    relief.data[i+3]=255
  }
  c.putImageData(diffuse,0,0)
  const bump=document.createElement('canvas');bump.width=w;bump.height=h
  bump.getContext('2d').putImageData(relief,0,0)
  const map=new T.CanvasTexture(canvas),bumpMap=new T.CanvasTexture(bump)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=bumpMap.anisotropy=4
  const mat=new T.MeshStandardMaterial({map,bumpMap,bumpScale:skin?.012:hair?.06:.032,roughness:shoe?.42:hair?.57:skin?.72:.83})
  library.set(key,mat)
  return mat
}
