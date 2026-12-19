import * as T from 'three'
import {athlete} from './players'
import {lightMap} from './pier'
import sky from './assets/koy.png'
import stone from './assets/kaldirim.png'
import home from './assets/ev.png'
import cafe from './assets/lokanta.png'
import workshop from './assets/atolye.png'

const X=x=>(x-800)*.018
export function village(canvas){
  const gl=new T.WebGLRenderer({canvas,antialias:true})
  gl.setSize(1440,810,false)
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.05,120)
  const loader=new T.TextureLoader()
  function texture(url){
    const map=loader.load(url);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    return map
  }
  const paving=texture(stone)
  paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(13,3)
  scene.background=texture(sky)
  scene.background.repeat.set(1,1.45);scene.background.offset.y=-.5
  scene.fog=new T.FogExp2(0x3f4a74,.026)
  const sun=new T.DirectionalLight(0xffdb9a,1.92)
  sun.position.set(-15,15,7);sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012
  Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-13,top:13,near:.1,far:55})
  scene.add(sun,new T.HemisphereLight(0xc2d1ff,0xffbe95,1.52))
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),glow=lightMap()
  const metal=new T.MeshStandardMaterial({color:0x263045,roughness:.45,metalness:.43})
  const bulb=new T.MeshBasicMaterial({color:0xffefa8})
  const border=new T.MeshStandardMaterial({color:0xaa7c64})
  function mesh(geo,mat,x,y,z,cast=false){
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z);obj.receiveShadow=true;obj.castShadow=cast
    scene.add(obj);return obj
  }
  function box(x,y,z,w,h,d,mat){
    const o=mesh(cube,mat,x,y,z,true);o.scale.set(w,h,d);return o
  }
  const road=mesh(plane,new T.MeshStandardMaterial({color:0x817882,map:paving,bumpMap:paving,bumpScale:.36,roughness:.61}),0,0,0)
  road.rotation.x=-Math.PI/2;road.scale.set(52,18,1)
  const foliage=[0x135644,0x59802e,0x336925,0xa92e58,0xf86267].map(color=>new T.MeshStandardMaterial({color,flatShading:true}))
  const pot=new T.MeshStandardMaterial({color:0xbe522c}),leaf=new T.IcosahedronGeometry(.2,0)
  const vase=new T.CylinderGeometry(.31,.21,.43,12)
  function planter(x,z){
    mesh(vase,pot,x,.22,z,true)
    for(let j=0;j<22;j++){
      const a=j*2.4
      const l=mesh(leaf,foliage[j<15?j%3:3+j%2],x+.23*Math.sin(a),.59+Math.sin(j*5)*.076+(j>=15?.15:0),z+.23*Math.cos(a),true)
      l.scale.setScalar(j<15?.95:.42)
    }
  }
  const facades=[home,cafe,workshop].map(url=>{
    const map=texture(url)
    return new T.MeshStandardMaterial({map,alphaTest:.4,color:0xb0b2c9,emissiveMap:map,emissive:0xffac68,emissiveIntensity:.16})
  })
  for(const [pos,i] of [[-217,1],[222,0],[924,1],[1394,2],[1824,0]]){
    const x=X(pos)
    box(x,3.27,-5.12,6.7,6.52,3.93,border)
    mesh(plane,facades[i],x,3.72,-3.1).scale.set(7.65,7.65,1)
    box(x,.09,-2.92,6.82,.18,.59,border)
    box(x,.045,-2.59,6.98,.09,.24,border)
    for(const s of [-1,1]){
      planter(x+s*3.21,-2.04)
      box(x+s*3.35,1.8,-3.01,.09,3.58,.14,metal)
    }
    if(i===1){
      const awning=[0xbe3726,0xffddb1].map(color=>new T.MeshStandardMaterial({color}))
      for(let j=0;j<21;j++){
        const sx=x+(j-10)*.31
        box(sx,3.33,-2.64,.31,.066,1.06,awning[j%2]).rotation.x=.34
        box(sx,3.05,-2.14,.31,.25,.055,awning[j%2])
      }
    }
  }
  function lamp(x,y,z,size){
    const o=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff8b29,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    o.position.set(x,y,z+.16);o.scale.setScalar(size);scene.add(o)
  }
  for(const x of [-14.4,-6.53,1.59,6.49,14.9]){
    const z=-1.76
    box(x,1.42,z,.094,2.84,.094,metal)
    box(x,.16,z,.24,.32,.24,metal)
    mesh(new T.CylinderGeometry(.19,.14,.42,6),bulb,x,2.89,z)
    mesh(new T.ConeGeometry(.29,.22,6),metal,x,3.21,z)
    lamp(x,2.89,z,2.8)
    const l=new T.PointLight(0xff922e,31,7.5);l.position.set(x,2.87,z+.3);scene.add(l)
  }
  // Seawall and iron rail across the gap between the home and the café.
  box(-4,.22,-4.9,11,.44,.45,border)
  box(-4,.99,-4.9,11,.06,.06,metal)
  for(let x=-9;x<2;x+=.42)box(x,.69,-4.9,.036,.63,.036,metal)
  const cable=new T.QuadraticBezierCurve3(new T.Vector3(-9,4.1,-2),new T.Vector3(-4,2.37,-2),new T.Vector3(1,4.1,-2))
  mesh(new T.TubeGeometry(cable,30,.014,6),metal,0,0,0)
  for(let j=0;j<18;j++){
    const {x,y,z}=cable.getPoint(j/18)
    mesh(new T.SphereGeometry(.055,10,8),bulb,x,y-.04,z);lamp(x,y-.04,z,.6)
  }
  const ring=mesh(new T.RingGeometry(.4,.425,48),bulb,0,.015,0)
  ring.rotation.x=-Math.PI/2
  const actors=[0,1,5,2].map(id=>{
    const update=athlete(scene,id)
    const shadow=mesh(plane,new T.MeshBasicMaterial({map:glow,color:0x160d19,transparent:true,depthWrite:false}),0,.01,0)
    shadow.rotation.x=-Math.PI/2;shadow.scale.setScalar(1.75)
    return (x,z,face,v,step,t,reset)=>{
      shadow.position.set(x,.01,z)
      update({x,z,face,v,step,follow:0},Math.round(t*60),t,reset)
    }
  })
  let last=-1
  return (hero,walking,t)=>{
    const x=X(hero.x),z=(hero.y-518)*.018-.48
    const velocity=walking?{x:hero.dx*.018,z:hero.dy*.018}:{x:0,z:0}
    const reset=t-last>.2;last=t
    actors[0](x,z,walking?velocity:{x:hero.facing,z:.56},velocity,hero.phase*25*.018*4.08,t,reset)
    ;[595,924,1394].forEach((pos,j)=>actors[j+1](X(pos),-1.15,{x:Math.tanh(x-X(pos)),z:.58},{x:0,z:0},0,t,reset))
    ring.position.set(x,.015,z)
    camera.position.set(x+1.56,2.42,z+5.81)
    camera.lookAt(x+.23,1.21,z-.36)
    gl.render(scene,camera)
    return pos=>{
      const p=new T.Vector3(X(pos),2.09,-1.15).project(camera)
      return [(p.x+1)*800,(1-p.y)*450]
    }
  }
}
