import {W,H,creek,bridges,shore,tunnels,railY,byId} from './atlas'
export const underpass=x=>tunnels.some(a=>Math.abs(x-a)<42)
export const bridge=y=>bridges.some(a=>Math.abs(y-a)<37)
export const pier=(x,y)=>Math.abs(x-byId.pier.x)<49&&y<1972
export const cape=(x,y)=>Math.abs(x-byId.light.x)<65&&y<1980
export function land(x,y){
  if(y>shore(x)-5)return pier(x,y)||cape(x,y)
  if(y>railY+20&&Math.abs(x-creek(y))<47&&!bridge(y))return false
  return Math.abs(y-railY)>22||underpass(x)
}
// Every route and every manual footstep uses the same 8 px clearance grid.
const size=8,cols=W/size,rows=H/size
const cell=(x,y)=>Math.floor(x/size)+Math.floor(y/size)*cols
const point=i=>({x:i%cols*size+4,y:Math.floor(i/cols)*size+4})
export function streets(){
  const cost=new Float32Array(rows*cols)
  for(let i=0;i<cost.length;i++){
    const {x,y}=point(i)
    if(x>18&&x<W-18&&y>38&&land(x,y))cost[i]=1.4
  }
  const free=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&cost[cell(x,y)]>0
  function fill(x,y,w,h,road=false){
    for(let j=Math.max(0,Math.floor(y/size));j<Math.min(rows,Math.ceil((y+h)/size));j++)
      for(let i=Math.max(0,Math.floor(x/size));i<Math.min(cols,Math.ceil((x+w)/size));i++){
        const k=j*cols+i
        if(cost[k])cost[k]=road?1:0
      }
  }
  function route(a,b){
    if(!free(a.x,a.y)||!free(b.x,b.y))return null
    const start=cell(a.x,a.y),end=cell(b.x,b.y),heap=[]
    const dist=new Float64Array(cost.length).fill(Infinity),prev=new Int32Array(cost.length)
    function push(k,d,from){
      dist[k]=d;prev[k]=from
      const dx=Math.abs(k%cols-end%cols),dy=Math.abs(Math.floor(k/cols)-Math.floor(end/cols))
      const item={k,d,f:d+Math.max(dx,dy)+Math.min(dx,dy)*.414}
      let i=heap.length
      while(i&&heap[(i-1)>>1].f>item.f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
      heap[i]=item
    }
    push(start,0,-1)
    while(heap.length){
      const {k,d}=heap[0],last=heap.pop()
      if(k===end){
        const path=[]
        for(let j=k;j!==-1;j=prev[j])path.push(point(j))
        path.reverse();path.push(b)
        return path
      }
      if(heap.length){
        let i=0
        while(2*i+1<heap.length){
          let j=2*i+1
          if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
          if(heap[j].f>=last.f)break
          heap[i]=heap[j];i=j
        }
        heap[i]=last
      }
      if(d>dist[k])continue
      for(let dy=-cols;dy<=cols;dy+=cols)for(let dx=-1;dx<=1;dx++){
        const to=k+dy+dx
        if(!cost[to]||!cost[k+dx]||!cost[k+dy])continue
        const nd=d+cost[to]*(dx&&dy?Math.SQRT2:1)
        if(nd<dist[to])push(to,nd,k)
      }
    }
    return null
  }
  return {fill,free,route}
}
