import {readFileSync} from 'node:fs'
import {PNG} from 'pngjs'
import gifenc from 'gifenc'
import assert from 'node:assert/strict'

// The file:// demo needs origin-clean texture data for lighting. Pack the
// original albedo, transparency mask and tangent normals during the build.
export const coast=['family-house','george-house','adam-family-house','bakery','cafe','tree','tree-rounded','tree-upright','bench','flowers','yard-fence-h','yard-wall-h','yard-planter','barrel','crate','shop-bread','shop-produce','yard-mailbox']
function read(name){
  return PNG.sync.read(readFileSync('assets/'+name+'.png'))
}
function frames(name){
  const {width,height,data}=read(name)
  const visible=(x,y)=>data[(y*width+x)*4+3]>=128
  function runs(w,h,transpose){
    const spans=[]
    let start=-1
    for(let x=0;x<=w;x++){
      let used=false
      for(let y=0;x<w&&y<h&&!used;y++)used=transpose?visible(y,x):visible(x,y)
      if(used&&start<0)start=x
      if(!used&&start>=0){spans.push([start,x]);start=-1}
    }
    return spans
  }
  const cols=runs(width,height,false),rows=runs(height,width,true)
  assert.equal(cols.length,4,name)
  assert.equal(rows.length,3,name)
  return rows.map(([top,bottom])=>cols.map(([left,right])=>{
    let x1=width,x2=0,y1=height,y2=0
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(visible(x,y)){
      x1=Math.min(x1,x);x2=Math.max(x2,x)
      y1=Math.min(y1,y);y2=Math.max(y2,y)
    }
    assert(x2>x1&&y2>y1,name)
    return [x1,y1,x2-x1+1,y2-y1+1]
  }))
}
function materials(){
  const objects=coast.map(name=>{
    const {width,height,data}=read('coast/'+name)
    const n=read('normals/'+name+'_n')
    assert.equal(n.width,width,name)
    assert.equal(n.height,height,name)
    return {width,height,data,n:n.data}
  })
  const texels=Uint8Array.from(Buffer.concat(objects.map(o=>o.data)))
  // Use a single indexed palette for all foreground and background props.
  for(let i=0;i<texels.length;i+=4)texels[i+3]=texels[i+3]<128?0:255
  const palette=gifenc.quantize(texels,96,{format:'rgba4444',oneBitAlpha:true})
  const indices=gifenc.applyPalette(texels,palette,'rgba4444')
  let cursor=0
  const props=objects.map(({width,height,n,data})=>{
    const pixels=Buffer.alloc(width*height*3)
    for(let i=0;i<width*height;i++){
      pixels[i*3]=data[4*i+3]<128?255:indices[cursor+i]
      pixels[i*3+1]=n[4*i];pixels[i*3+2]=n[4*i+1]
    }
    cursor+=width*height
    return [width,height,pixels.toString('base64')]
  })
  return {palette,props,frames:['forma-a','forma-b','sokak-a','sokak-b'].map(frames)}
}
export const pixelPack={
  name:'pixel-materials',
  setup(build){
    build.onResolve({filter:/^yelburnu:materials$/},()=>({path:'town',namespace:'pixel'}))
    build.onLoad({filter:/.*/,namespace:'pixel'},()=>({contents:JSON.stringify(materials()),loader:'json'}))
  }
}
