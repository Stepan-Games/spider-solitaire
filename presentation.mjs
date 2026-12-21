// Display-only helpers. No mutation of the committed game state.
export const TEN_PIPS=Object.freeze([
  [30,17],[70,17],[50,27],[30,38],[70,38],
  [30,62],[70,62],[50,73],[30,83],[70,83]
].map(Object.freeze));

export function initialDealOrder(columns){
  const order=[];
  for(let index=0;index<Math.max(0,...columns.map(c=>c.length));index++)
    for(let col=0;col<columns.length;col++)
      if(index<columns[col].length)order.push({col,index});
  return order;
}
export function extraDealOrder(columns){
  return columns.map((c,col)=>({col,index:c.length}));
}

// The engine may remove a completed sequence immediately during deal(). Render
// the pre-removal arrangement during the animation, then show the final state.
export function dealPresentation(before,after){
  if(before.completed.length===after.completed.length)return after;
  const stock=before.stock.slice();
  const columns=before.columns.map(c=>[...c,{...stock.pop(),up:true}]);
  return {...after,columns,stock,completed:before.completed.slice()};
}

// Reconstruct only the visual instant between a legal drop and auto-collection.
export function movePresentation(before,after,{from,index,to}){
  const columns=before.columns.map(c=>c.slice());
  columns[to].push(...columns[from].splice(index));
  if(columns[from].length)columns[from][columns[from].length-1]={...columns[from].at(-1),up:true};
  return {...after,columns,completed:before.completed.slice()};
}
export function collectionOrder(view,after){
  const order=[];
  view.columns.forEach((column,col)=>{
    const end=after.columns[col].length;
    for(let i=column.length;i>=end+13;i-=13)
      order.push({col,start:i-13,slot:view.completed.length+order.length});
  });
  return order;
}
export function stackScale(column,space,up,down){
  const total=column.slice(0,-1).reduce((s,c)=>s+(c.up?up:down),0);
  return total?Math.min(1,Math.max(0,space)/total):1;
}

// A single rebound followed by a fade before a second contact.
export function victoryFrames(r,height,i){
  const turn=9*Math.sin(i*1.76+.4);
  const drift=r.width*(.62*Math.sin(i*2.39)-.24);
  const side=(i%2?1:-1)*r.width*.34;
  const lift=Math.min(r.height*.34,height*.083);
  const frames=[];
  for(let n=0;n<=60;n++){
    const offset=n/60,t=Math.min(1,n/42),u=Math.max(0,(n-42)/18);
    const angle=turn*t*(1-u*.7);
    const a=angle*Math.PI/180;
    const floor=height-(r.height*(1+Math.cos(a))+r.width*Math.abs(Math.sin(a)))/2;
    const y=r.y+(floor-r.y)*(.12*t+.88*t*t)-lift*4*u*(1-u);
    const x=r.x+drift*t+side*u;
    frames.push({offset,transform:'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg)',opacity:Math.min(1,2*(1-u))});
  }
  return frames;
}
