import * as T from 'three'
import {fabric} from './fabric'
const sphere=new T.SphereGeometry(1,16,12)
const mats=new Map()
function body(root,geo,color,x,y,z){
  if(color.isMaterial)mats.set(color,color)
  else if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.73}))
  const m=new T.Mesh(geo,mats.get(color))
  root.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true
  return m
}
function oval(root,color,x,y,z,w,h,d){
  const m=body(root,sphere,color,x,y,z)
  m.scale.set(w,h,d);return m
}
function joint(root,x,y,z){
  const m=new T.Group();root.add(m);m.position.set(x,y,z);return m
}
function tube(root,color,x,y,z,top,bottom,h,depth=1){
  const m=body(root,new T.CylinderGeometry(top,bottom,h,18),color,x,y,z)
  m.scale.z=depth;return m
}
const torso=new T.LatheGeometry([[.205,.021],[.219,.058],[.198,.089],[.19,.195],[.228,.337],[.244,.425],[.212,.458],[.119,.49]].map(([x,y])=>new T.Vector2(x,y)),32)
export function athlete(scene,id){
  const home=id<3, pony=id===1||id===5
  const skin=fabric("skin",[0xd99162,0xe9a877,0xad5c35,0xd68b57,0xab5536,0xe8a26a][id])
  const hair=fabric("hair",[0x231a21,0x331d18,0x94522a,0x511e14,0x201721,0xac5422][id])
  const color=home?0x019f98:0xf44222, trim=home?'#ffcd3b':'#fff8db'
  const pants=fabric('shorts',home?0xffedce:0x112039,0,home?'#008481':'#fc5338')
  const kit=fabric('knit',color,0,trim)
  const shirt=fabric('shirt',color,[10,7,11,5,2,8][id],trim)
  const boot=fabric('boot',id?0xf4edd0:0xff630d)
  const root=joint(scene,0,0,0), hips=joint(root,0,.81,0), chest=joint(hips,0,0,0)
  oval(hips,pants,0,.003,0,.209,.126,.144)
  body(chest,torso,shirt,0,0,0).scale.z=.64
  tube(chest,trim,0,.035,0,.216,.216,.019,.71)
  tube(chest,trim,0,.491,0,.113,.14,.03,.86)
  tube(chest,skin,0,.54,0,.084,.093,.11)
  chest.scale.set(.84,.97,.86)
  hips.scale.x=.94
  const head=joint(chest,0,.681,.025)
  head.scale.set(.82,.63,.76)
  oval(head,skin,0,0,0,.185,.22,.183)
  oval(head,hair,0,.084,-.056,.203,.205,.186)
  const count=[23,17,15,19,30,17][id]
  for(let i=0;i<count;i++){
    const a=i*2.4+id,fringe=Math.max(0,Math.sin(a))
    const b=.062+.037*Math.cos(i*7.3)+fringe*.093
    const length=[.138,.106,.096,.142,.082,.114][id]
    const lock=oval(head,hair,.154*Math.cos(a),b,.15*Math.sin(a)-.036,.062,length,.071)
    lock.rotation.z=.31*Math.cos(a)+(id%2?-.42:.45)
    lock.rotation.x=.25*fringe
  }
  if(pony){
    oval(head,trim,0,.18,-.217,.072,.072,.064)
    oval(head,hair,0,.03,-.336,.102,.238,.098).rotation.x=.48
  }
  oval(head,skin,0,-.052,.174,.026,.026,.024)
  oval(head,0x77372b,0,-.106,.158,.035,.006,.007)
  const limbs=[]
  for(const s of [-1,1]){
    oval(head,skin,s*.18,-.028,.003,.035,.054,.038)
    oval(head,0x291926,s*.074,-.022,.165,.018,.027,.012)
    oval(head,0xffecd3,s*.075,-.017,.177,.005,.005,.003)
    oval(head,hair,s*.079,.023,.16,.04,.009,.013).rotation.z=s*.12
    const arm=joint(chest,s*.228,.42,0)
    arm.scale.y=1.06
    oval(arm,kit,0,0,0,.085,.085,.083)
    tube(arm,kit,0,-.084,0,.085,.076,.175)
    tube(arm,trim,0,-.165,0,.079,.078,.028)
    tube(arm,skin,0,-.243,0,.06,.051,.147)
    const elbow=joint(arm,0,-.307,0)
    oval(elbow,skin,0,0,0,.052,.055,.052)
    tube(elbow,skin,0,-.111,0,.055,.035,.225)
    oval(elbow,skin,0,-.26,.007,.048,.078,.046)
    const leg=joint(hips,s*.098,0,0)
    leg.scale.x=.92
    tube(leg,pants,0,-.087,0,.111,.114,.21)
    tube(leg,kit,0,-.184,0,.115,.115,.017)
    tube(leg,skin,0,-.295,0,.088,.063,.235)
    const knee=joint(leg,0,-.41,0)
    oval(knee,skin,0,0,0,.067,.071,.073)
    tube(knee,kit,0,-.226,0,.069,.04,.37)
    tube(knee,trim,0,-.067,0,.073,.073,.031)
    const ankle=joint(knee,0,-.41,0)
    oval(ankle,boot,0,-.013,.054,.064,.057,.129)
    oval(ankle,0x192134,0,-.054,.056,.066,.019,.13)
    for(let j=0;j<3;j++)oval(ankle,0xfff6d1,0,.04-j*.002,.063+j*.019,.042,.005,.005)
    limbs.push({s,arm,elbow,leg,knee,ankle})
  }
  root.scale.setScalar([1.09,.99,1.04,1.07,1.02,1][id])
  let yaw=home?Math.PI/2:-Math.PI/2,cycle=id*.17,lastStep=0,lastTick=-1
  return (p,tick,t,reset)=>{
    root.position.set(p.x,0,p.z)
    const target=Math.atan2(p.face.x,p.face.z),delta=target-yaw
    const dt=tick-lastTick
    if(reset||dt<0||dt>12){lastStep=p.step;yaw=target;cycle=id*.17}
    else yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*.32))
    root.rotation.y=yaw
    const speed=Math.hypot(p.v.x,p.v.z)
    const move=T.MathUtils.smoothstep(speed,0,1.7)
    const run=T.MathUtils.smoothstep(speed,1.6,5.8)
    // The simulation stores 0.068 step units per m/s per 60 Hz tick.
    const stride=1.38+1.31*run
    cycle=(cycle+Math.max(0,p.step-lastStep)/(4.08*stride*root.scale.x))%1
    lastStep=p.step;lastTick=tick
    const phase=cycle*Math.PI*2
    const contact=p.follow>tick&&!['touch','cushion'].includes(p.action)
    const lead=p.kick?Math.max(0,p.kick.at-tick):0
    const wind=p.kick?Math.sin(Math.PI*Math.min(1,lead/13)):0
    const follow=contact?1-(p.follow-tick)/12:0
    const strike=contact?Math.sin(Math.PI*(.22+.78*follow)):0
    const kick=wind+strike
    const stance=.54-.24*run
    hips.position.y=.867+move*(.032*Math.cos(phase*2-stance*2*Math.PI)-.043)-.052*kick
    const idle=(1-move)*Math.sin(t*2.6+id*1.7)
    hips.rotation.y=.07*Math.sin(phase)*move
    chest.rotation.x=.045+.23*run+.09*move-.18*strike+.012*idle
    chest.position.y=.006*idle
    chest.rotation.y=-.21*Math.cos(phase)*move+.32*(strike-wind)
    chest.rotation.z=.085*kick+.018*idle
    head.rotation.x=-.76*chest.rotation.x
    head.rotation.y=-chest.rotation.y*.7
    for(const {s,arm,elbow,leg,knee,ankle} of limbs){
      const f=(cycle+(s>0?0:.5))%1
      const swing=Math.max(0,(f-stance)/(1-stance))
      const reach=stance*stride*.5
      const forward=f<=stance?reach-stride*f:-reach*Math.cos(swing*Math.PI)
      const lift=Math.sin(swing*Math.PI)*(.12+run*.235)*(1+.43*Math.cos(swing*Math.PI))
      let z=move*forward+s*.064*(1-move)
      let y=.074+move*lift
      if(s>0){
        z+=-.53*wind+.66*strike
        y+=.28*wind+strike*(.12+.5*Math.sin(follow*Math.PI))
      }
      // Two equal leg segments meet at a forward-facing knee. Hold the sole
      // horizontal throughout support and let the heel rise on the return.
      const down=hips.position.y-y
      const bend=Math.acos(Math.min(.9999,Math.hypot(z,down)/.82))
      leg.rotation.z=s*(.095-.056*move)
      leg.rotation.x=-Math.atan2(z,down)-bend
      knee.rotation.x=2*bend
      ankle.rotation.x=-leg.rotation.x-knee.rotation.x+lift*move*1.85
      arm.rotation.x=.16+forward*move*(1.11+.65*run)+s*((wind-strike)*.44+.062*idle)
      arm.rotation.z=s*(.14+.085*move+.64*kick)
      elbow.rotation.x=-.31-move*(.38+run*.67)
    }
  }
}
