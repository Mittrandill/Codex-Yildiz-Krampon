import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {athlete} from './players'
import {GOAL,clamp} from '../P0/src/match.ts'
import skyUrl from './assets/koy.png'
import woodUrl from './assets/ahsap.png'

function sea(sky) {
  const geo=new T.PlaneGeometry(168,110,200,130)
  geo.rotateX(-Math.PI/2)
  const mat=new T.ShaderMaterial({
    uniforms:{t:{value:0},sky:{value:sky}},
    vertexShader:`
      varying vec3 w;
      uniform float t;
      void main(){
        vec3 p=position;
        p.y+=.12*sin(p.z*1.56+t*1.66+p.x*.38)+.055*sin(p.x*2.4-p.z*2.2+t*2.);
        w=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:`
      varying vec3 w;
      uniform sampler2D sky;
      uniform float t;
      float swell(vec2 p){
        float h=0.,a=1.;
        for(int i=0;i<6;i++){
          h+=a*sin(p.x+sin(p.y+t)+t*(1.4+float(i)*.32));
          p=mat2(1.41,1.17,-1.17,1.41)*p;
          a*=.58;
        }
        return h;
      }
      void main(){
        vec2 p=w.zx*vec2(1.95,.84);
        float h=swell(p);
        vec2 n=vec2(swell(p+vec2(.07,0.))-h,swell(p+vec2(0.,.08))-h);
        vec3 ray=normalize(w-cameraPosition);
        float u=.5+ray.x*.54+n.y*.055;
        vec3 r=texture2D(sky,vec2(u,clamp(.425+abs(ray.y)*.85+n.x*.17,.35,.98))).rgb;
        vec3 col=vec3(.001,.023,.059)+vec3(.0,.033,.028)*h*.33+r*(.24+.36*n.x);
        col+=vec3(1.,.38,.09)*exp(-abs(u-.635)*96.)*max(.0,h)*.53;
        col+=vec3(.35,.63,.83)*smoothstep(.36,.87,n.x);
        col+=vec3(.43,.68,.98)*pow(max(0.,dot(reflect(ray,normalize(vec3(n.y*.41,1.,n.x*.3))),normalize(vec3(.62,.35,-1.)))),98.);
        col=mix(col,texture2D(sky,vec2(.5+ray.x*.62,.39+n.x*.02)).rgb,smoothstep(35.,95.,-w.z));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const ocean=new T.Mesh(geo,mat);ocean.position.set(0,-.66,-40)
  return ocean
}
export function lightMap(){
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,1,48,48,48)
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.17,'#ffffff87')
  grad.addColorStop(.55,'#ffffff28');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
  return new T.CanvasTexture(c)
}
function football(){
  const ball=new T.Group()
  const mesh=new T.Mesh(new T.SphereGeometry(.198,24,18),new T.MeshStandardMaterial({color:0xfffce6}))
  mesh.castShadow=true;ball.add(mesh)
  const verts=new T.IcosahedronGeometry(1).attributes.position,seen=new Set()
  for(let i=0;i<verts.count;i++){
    const v=new T.Vector3().fromBufferAttribute(verts,i)
    if(seen.has(v.toArray().join()))continue
    seen.add(v.toArray().join())
    const patch=new T.Mesh(new T.CircleGeometry(.083,5),new T.MeshStandardMaterial({color:0x071120}))
    patch.position.copy(v).multiplyScalar(.202);patch.lookAt(v);ball.add(patch)
  }
  return ball
}
export function pier(canvas){
  const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  gl.setSize(1440,810,false)
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(51,16/9,.08,160)
  const load=new T.TextureLoader()
  const sky=load.load(skyUrl),wood=load.load(woodUrl)
  sky.colorSpace=wood.colorSpace=T.SRGBColorSpace
  scene.background=sky
  sky.repeat.set(1,1.37);sky.offset.y=-.624
  wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(6,5);wood.anisotropy=8
  const seaMesh=sea(sky);scene.add(seaMesh)
  const hemi=new T.HemisphereLight(0xd8e5ff,0xffb985,1.28)
  const sun=new T.DirectionalLight(0xc4d8ff,2.04)
  sun.position.set(9,13,-12)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.022
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:49})
  scene.add(sun,hemi)
  const fill=new T.DirectionalLight(0xffbb76,1.28);fill.position.set(-10,8,4);scene.add(fill)
  function mesh(g,m,x,y,z){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o
  }
  const floor=new T.PlaneGeometry(27,18.6)
  const mirror=new Reflector(floor,{textureWidth:768,textureHeight:432,multisample:0,clipBias:.001,color:0x999999})
  mirror.rotation.x=-Math.PI/2;mirror.position.y=-.012;scene.add(mirror)
  const deck=mesh(floor,new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.26,color:0xb5a0a1,roughness:.41,transparent:true,opacity:.81,depthWrite:false}),0,0,0)
  deck.rotation.x=-Math.PI/2;deck.receiveShadow=true;deck.renderOrder=-3
  const line=new T.MeshBasicMaterial({color:0xffedd1,transparent:true,opacity:.64})
  function chalk(x,z,w,d){
    const m=mesh(new T.PlaneGeometry(w,d),line,x,.01,z);m.rotation.x=-Math.PI/2
  }
  chalk(0,0,.055,16)
  mesh(new T.RingGeometry(2.74,2.8,96),line,0,.01,0).rotation.x=-Math.PI/2
  const white=new T.MeshStandardMaterial({color:0xffe8b3,flatShading:true})
  const glow=lightMap()
  const metal=new T.MeshStandardMaterial({color:0x2a2226,metalness:.6})
  const post=new T.MeshStandardMaterial({color:0x75402a,map:wood})
  const rope=new T.MeshStandardMaterial({color:0xba8957})
  const bulb=new T.MeshBasicMaterial({color:0xffefaa})
  for(const s of [-1,1]){
    chalk(0,8*s,24,.06);chalk(12*s,0,.06,16)
    chalk(9.5*s,0,.05,7)
    for(const d of [-1,1]){
      chalk(10.75*s,d*3.5,2.5,.055)
      const m=mesh(new T.DodecahedronGeometry(.35,0),white,12*s,.167,d*GOAL)
      m.scale.set(1,.81,.84);m.rotation.y=s*d;m.castShadow=true
    }
    for(let i=0;i<=8;i++){
      const x=i*3.25-13,z=9.04*s
      mesh(new T.CylinderGeometry(.132,.175,2,12),post,x,-.11,z)
      for(const y of [.38,.72])mesh(new T.CylinderGeometry(.153,.153,.084,12),metal,x,y,z)
      if(i<8){
        const strand=new T.QuadraticBezierCurve3(new T.Vector3(x,.62,z),new T.Vector3(x+1.625,-.07,z),new T.Vector3(x+3.25,.62,z))
        mesh(new T.TubeGeometry(strand,12,.032,6),rope,0,0,0)
      }
      if(s<0&&i%2===0){
        mesh(new T.CylinderGeometry(.07,.118,1.95,12),metal,x,1.57,z)
        mesh(new T.CylinderGeometry(.157,.125,.41,6),bulb,x,2.63,z)
        mesh(new T.ConeGeometry(.265,.26,6),metal,x,2.958,z)
        const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff8d2b,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
        sprite.position.set(x,2.66,z+.17);sprite.scale.set(2.3,2.3,1);scene.add(sprite)
        const light=new T.PointLight(0xff8d33,27,9);light.position.set(x,2.67,z+.32);scene.add(light)
      }
    }
  }
  const players=Array.from({length:6},(_,i)=>athlete(scene,i))
  const shadows=Array.from({length:7},(_,i)=>{
    const size=i===6?.73:1.6
    const o=mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color:0x01070b,map:glow,transparent:true,depthWrite:false}),0,.025,0)
    o.rotation.x=-Math.PI/2;o.renderOrder=1;return o
  })
  const ball=football();scene.add(ball)
  const ring=mesh(new T.RingGeometry(.48,.53,64),new T.MeshBasicMaterial({color:0xffd640}),0,.031,0);ring.rotation.x=-Math.PI/2
  const marker=mesh(new T.ConeGeometry(.11,.17,4),ring.material,0,0,0);marker.rotation.z=Math.PI
  let focus=new T.Vector3()
  return (frame,time,reset,close,near)=>{
    const {players:ps,ball:b,tick}=frame,me=ps[0]
    players.forEach((update,i)=>update(ps[i],tick,time,reset))
    for(const [i,p] of [...ps,b].entries())shadows[i].position.set(p.x,.025,p.z)
    ring.position.set(me.x,.035,me.z);marker.position.set(me.x,2.24+.06*Math.sin(time*5),me.z)
    ball.position.set(b.x,b.y+.075,b.z);ball.rotation.set(b.z*4,0,-b.x*4)
    const span=Math.hypot(me.x-b.x,me.z-b.z)
    focus.lerp(new T.Vector3(clamp(.5*(me.x+b.x),-9,9),0,clamp(.5*(me.z+b.z),-5.5,7)),reset?1:.15)
    const d=11.3-4.6*close+span*.55+Math.max(0,-focus.z)*.2
    if(near){
      camera.position.set(me.x-2.25,1.48,me.z+3.15)
      camera.lookAt(me.x+.36,.96,me.z)
    }else{
      camera.position.set(focus.x,d*.45,focus.z+d)
      camera.rotation.set(-.276,0,0)
    }
    seaMesh.material.uniforms.t.value=time
    gl.render(scene,camera)
  }
}
