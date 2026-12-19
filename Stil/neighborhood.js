// Small silhouettes built in world pixels. These adorn the lane and never
// change interaction coordinates or the simulated pitch.
function stamp(ctx,x,y,rows,ink){
  for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++){
    const color=ink[row[i]]
    if(color){ctx.fillStyle=color;ctx.fillRect(x+i,y+j,1,1)}
  }
}
export function cat(ctx,x,y,t){
  const ink={k:'#472137',o:'#ea792d',r:'#ab4530',a:'#ffb733',w:'#ffefb3',p:'#ff9891'}
  ctx.fillStyle='#38163791';ctx.fillRect(x+2,y+12,21,2)
  const tail=Math.round(Math.sin(t*3))
  stamp(ctx,x+17,y+6+tail,['........kk','.......kwk','.......kwk','......kok','...kkkark','kkkorrrk','roorrkk','kkkkk'],ink)
  stamp(ctx,x,y,[
    '..k.....k','..kk...kk','..kakkkak','..kpaaapk','..kaoraak...kkkkk',
    '.kaaoraoakkoaaraokk','.koaaaaaokaaroarorok','.kokkaakkkaaroaaorok',
    '.kowwpwwokoaaaaorrrk','..krwwwrokoaaaorrrk','...kkwkkrrrroorrrrk',
    '..kwwwwwkoowwwrrrk','..kkkkkkkkkkkkkkk'
  ],ink)
}
export function vine(ctx,x,y,side,rnd){
  const leaf=['#234542','#3a6844','#6b8734','#a8ab41']
  const petal=['#802046','#bf2a51','#e44665','#ff8690','#ffd294']
  const dot=(dx,dy,w,h,col)=>{
    ctx.fillStyle=col;ctx.fillRect(x+side*dx,y+dy,w,h)
  }
  for(let i=0;i<51;i++)dot(Math.round(3*Math.sin(i*.22)),i,3,3,'#5f3440')
  for(let i=0;i<68;i++){
    const a=i<36?rnd(37):rnd(9)-4
    const b=i<36?rnd(10)-5+Math.round(4*Math.sin(a*.21)):rnd(36)
    for(let j=0;j<7;j++)dot(a+rnd(8)-4,b+rnd(6)-3,3,2,leaf[rnd(4)])
    if(rnd(4)){
      dot(a-1,b+2,5,2,petal[0])
      dot(a-2,b,6,3,petal[1])
      dot(a-1,b-1,3,3,petal[2])
      dot(a,b-2,2,2,petal[3])
      if(!rnd(3))dot(a+2,b,1,1,petal[4])
    }
  }
}
export function tea(ctx,x,y,t){
  const ink={k:'#3b2436',w:'#ffedca',r:'#a32629',s:'#fb983d',b:'#94727e'}
  stamp(ctx,x,y,['.wwwww.','.bwwwb.','..brb..','..brb..','.bsrrb.','.bsrrb.','.brrrb.','wwwwwww','.kbbbk.'],ink)
  ctx.fillStyle='#ffecd592'
  for(let i=0;i<6;i++)ctx.fillRect(x+3+Math.round(Math.sin(t*3+i*.78)),y-2-i,1,1)
}
