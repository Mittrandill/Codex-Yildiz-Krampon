import * as T from 'three'

// Reconstruct nearby surfaces from the same depth buffer as the street.
// The two sampling radii separate small creases from the shade below a balcony.
const vertexShader = `
varying vec2 st;
void main(){
  st=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`
const distanceGLSL = `
varying vec2 st;
uniform sampler2D depth;
uniform vec2 limits;
float metres(vec2 p){
  return limits.x/(1.-texture2D(depth,p).r*limits.y);
}`
const contactShader =
  distanceGLSL +
  `
uniform vec2 lens;
vec3 eye(vec2 p){
  return vec3((2.*p-1.)*lens,-1.)*metres(p);
}
void main(){
  vec3 mid=eye(st);
  vec3 n=cross(dFdx(mid),dFdy(mid));
  if(dot(n,n)<1.e-15 || -mid.z>46.){ gl_FragColor=vec4(1.);return; }
  n=normalize(n);
  float ao=0.;
  vec2 direction=vec2(.874,.486);
  for(int i=0;i<16;i++){
    float t=(float(i)+.5)/16.;
    float radius=.032+.85*t*t;
    vec2 tap=st+direction*radius/(lens*max(2.,-mid.z*2.));
    vec3 delta=eye(tap)-mid;
    float d=length(delta);
    float projection=dot(n,delta)/max(.0001,d);
    ao+=max(projection-.092,0.)*(1.-smoothstep(.12,.95,d))*smoothstep(.003,.034,d);
    direction=mat2(-.73737,.67549,-.67549,-.73737)*direction;
  }
  float contact=min(.58,ao*.164)*(1.-smoothstep(20.,46.,-mid.z));
  gl_FragColor=vec4(vec3(1.-contact),1.);
}`
const finishShader =
  distanceGLSL +
  `
uniform sampler2D frameColor;
uniform sampler2D shade;
uniform vec2 texel;
void main(){
  vec3 base=texture2D(frameColor,st).rgb;
  float dist=metres(st);
  float factor=1.;
  if(dist<46.){
    float total=0.,weight=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 p=st+vec2(float(x),float(y))*texel;
      float w=1./(1.+abs(metres(p)-dist)*48.);
      total+=w*texture2D(shade,p).r;
      weight+=w;
    }
    factor=total/weight;
  }
  vec3 color=base*vec3(factor,factor,.11+.89*factor);
  float luma=dot(color,vec3(.22,.7,.08));
  color=mix(vec3(luma),color,1.066);
  color=mix(color,color*vec3(1.037,.993,.919),smoothstep(.18,.86,luma));
  color+=vec3(.0032,.0049,.011)*(1.-smoothstep(0.,.2,luma));
  color=max(color,vec3(.0));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
export function sunlight(renderer, camera) {
  const frame = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const ao = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const size = new T.Vector2()
  const uniforms = {
    frameColor: { value: frame.texture },
    depth: { value: frame.depthTexture },
    shade: { value: ao.texture },
    lens: { value: new T.Vector2() },
    limits: { value: new T.Vector2(camera.near, 1 - camera.near / camera.far) },
    texel: { value: new T.Vector2() },
  }
  const pass = (fragmentShader) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const occlusion = pass(contactShader),
    finish = pass(finishShader)
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), occlusion)
  plane.frustumCulled = false
  return (scene) => {
    renderer.getDrawingBufferSize(size)
    if (frame.width !== size.x || frame.height !== size.y) {
      frame.setSize(size.x, size.y)
      ao.setSize(Math.ceil(size.x * 0.5), Math.ceil(size.y * 0.5))
      uniforms.texel.value.set(1 / ao.width, 1 / ao.height)
    }
    const m = camera.projectionMatrix.elements
    uniforms.lens.value.set(1 / m[0], 1 / m[5])
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    plane.material = occlusion
    renderer.setRenderTarget(ao)
    renderer.render(plane, screen)
    plane.material = finish
    renderer.setRenderTarget(null)
    renderer.render(plane, screen)
  }
}
