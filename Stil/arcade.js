import * as T from 'three'
import grassURL from './assets/cim.png'
import villageURL from './assets/koru.png'
import {GOAL,clamp} from '../P0/src/match.ts'

// Light and shade are sampled in metres by both the terrain and grass blades.
const shade = `
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
}
vec3 lighting(vec2 p,float t){
  float s=.46*noise(p*.47)+.26*noise(p*1.35)+.16*noise(4.*p+sin(t*.9)*.12)+.12*noise(13.*p);
  s+=.15*sin(p.y*.82+p.x*.18)+.09*sin(p.x*.66);
  float sun=smoothstep(.32,.5,s-.16*smoothstep(6.,10.,abs(p.y)));
  return mix(vec3(.084,.20,.61),vec3(1.07,1.04,1.12),sun);
}`
function field(scene,grass,clock){
  const geometry=new T.PlaneGeometry(68,42)
  geometry.rotateX(-Math.PI/2)
  const mat=new T.ShaderMaterial({
    uniforms:{map:{value:grass},time:clock},
    vertexShader:`
      varying vec3 world;
      void main(){ world=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:shade+`
      varying vec3 world;
      uniform float time;
      uniform sampler2D map;
      void main(){
        vec2 p=world.xz;
        vec3 turf=texture2D(map,p*.22).rgb;
        vec3 color=mix(turf,vec3(.34,.57,.109),.32)*vec3(.82,1.,1.24);
        color*=.74+.5*noise(p*.68);
        vec2 q=abs(p);
        float edge=min(abs(q.y-8.)+max(q.x-12.,0.),abs(q.x-12.)+max(q.y-8.,0.));
        float box=min(abs(q.y-3.55)+max(9.4-q.x,0.)+max(q.x-12.,0.),abs(q.x-9.4)+max(q.y-3.55,0.));
        float d=min(min(edge,box),min(q.x+max(q.y-8.,0.),abs(length(q)-2.78)));
        float chalk=1.-smoothstep(.018,.051+fwidth(d),d);
        color=mix(color,vec3(1.,.985,.78),chalk*(.44+.48*noise(82.*p)));
        gl_FragColor=vec4(color*lighting(p,time),1.);
        #include <colorspace_fragment>
      }`
  })
  scene.add(new T.Mesh(geometry,mat))
  let seed=32
  function random(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const pos=[],colors=[]
  function vert(x,y,z,r,g,b){pos.push(x,y,z);colors.push(r,g,b)}
  for(let i=0;i<41000;i++){
    const x=random()*40-20,z=random()*25-13
    const long=Math.abs(z)>8||Math.abs(x)>12
    const size=(.42+random())*(long?.19:.067),hue=random()
    for(let j=0;j<3;j++){
      const a=x+(random()-.5)*.16,dx=(random()-.48)*size,b=z+random()*.1,h=size*(.52+random()*.54)
      const w=h*.16
      vert(a-w,0,b,.088,.21,.036);vert(a+w,0,b,.093,.25,.036)
      vert(a+dx,h,b,.28+.38*hue,.52+.41*hue,.097+.15*hue)
    }
    if((long&&random()<.086)||random()<.002){
      const r=.026+random()*.027
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3
        vert(x,size,z,1,.51,.02)
        for(const da of [-.42,.42])vert(x+r*Math.cos(a+da),size+r*Math.sin(a+da),z,1,.98,.8)
      }
    }
  }
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  blades.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  scene.add(new T.Mesh(blades,new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{time:clock},
    vertexShader:shade+`
      uniform float time;varying vec3 c;
      void main(){
        vec3 p=position;p.x+=p.y*.24*sin(time*2.4+p.x*2.+p.z);
        c=color*lighting(p.xz,time);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 c;
    void main(){gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })))
}
function goal(scene,s){
  const white=new T.MeshBasicMaterial({color:0xfff4d6})
  const net=[]
  const a=12*s,b=12.92*s,height=1.04
  function bar(x,y,z,w,h,d){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),white);m.position.set(x,y,z);scene.add(m)
  }
  for(const end of [-GOAL,GOAL]){
    bar(a,.52,end,.065,height,.065)
    bar((a+b)/2,height,end,.96,.04,.04)
    bar(b,.52,end,.04,height,.04)
    for(let i=0;i<=8;i++){
      const y=height*i/8,x=a+(b-a)*i/8
      net.push(a,y,end,b,y,end,x,0,end,x,height,end)
    }
  }
  bar(a,height,0,.063,.063,GOAL*2)
  for(let i=0;i<=25;i++){
    const z=GOAL*(i/12.5-1)
    net.push(b,0,z,b,height,z,b,height,z,a,height,z)
  }
  for(let i=0;i<=8;i++){
    const y=height*i/8,x=a+(b-a)*i/8
    net.push(b,y,-GOAL,b,y,GOAL,x,height,-GOAL,x,height,GOAL)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(net,3))
  scene.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.46})))
}
export function arcade(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setSize(1600,900,false)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,16/9,.1,90)
  scene.background=new T.Color(0x96d1ff)
  const load=new T.TextureLoader(),clock={value:0}
  const grass=load.load(grassURL),town=load.load(villageURL)
  grass.colorSpace=town.colorSpace=T.SRGBColorSpace
  grass.wrapS=grass.wrapT=T.MirroredRepeatWrapping
  grass.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy())
  field(scene,grass,clock)
  const street=new T.Mesh(new T.PlaneGeometry(56,22.4),new T.MeshBasicMaterial({map:town}))
  street.position.set(0,4.94,-14)
  scene.add(street)
  goal(scene,-1);goal(scene,1)
  const focus=new T.Vector3()
  const pt=new T.Vector3()
  function project({x,z,y=0}){
    pt.set(x,y,z).project(camera)
    const k=1.64*camera.projectionMatrix.elements[5]*450/(camera.position.z-z+.08)/118
    return [800*(1+pt.x),450*(1-pt.y),clamp(k,.42,2.7)]
  }
  const render=(frame,time,reset,close,low)=>{
    const p=frame.players[0],b=frame.ball
    const span=Math.hypot(p.x-b.x,p.z-b.z)
    const near=Math.max(low?.85:0,close)*clamp(1-span/13,0,1)
    const dz=15.6+span*.57-near*7.1
    const cx=(p.x+b.x)*.5
    const cz=(p.z+b.z)*.5
    focus.lerp(new T.Vector3(cx,0,cz),reset?1:.16)
    camera.position.set(focus.x,dz*(.35-.14*near),focus.z+dz)
    camera.rotation.x=-.199+.15*near
    camera.updateMatrixWorld()
    street.position.x=focus.x*.49
    street.scale.x=Math.max(1,(camera.position.z+14)*.029)
    clock.value=time
    renderer.render(scene,camera)
    return project
  }
  render.loaded=()=>Boolean(grass.image&&town.image)
  return render
}
