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

// Coordinates in the landscape canvas, including a phone physically held upright.
export function logicalPoint(x,y,rotated,viewportWidth){
  return rotated?{x:y,y:viewportWidth-x}:{x,y};
}
export function logicalRect(r,rotated,viewportWidth){
  if(!rotated)return r;
  const left=r.top,top=viewportWidth-r.right,width=r.height,height=r.width;
  return {x:left,y:top,left,top,width,height,right:left+width,bottom:top+height};
}
// Fan about the card under the finger. Adjacent cards receive priority for
// readable ranks; distant cards may compress when the available height is short.
export function spreadStack(count,focus,desired,min,max,gap=30){
  if(count<=0)return [];
  if(count===1)return [Math.max(min,Math.min(max,desired))];
  const range=Math.max(0,max-min);
  // Reserve some room for every card on either side.
  const floor=Math.min(gap*.42,range/(count-1));
  const center=Math.max(min+focus*floor,Math.min(max-(count-1-focus)*floor,desired));
  const result=Array(count);result[focus]=center;
  for(const direction of [-1,1]){
    const n=direction<0?focus:count-focus-1;
    const available=direction<0?center-min:max-center;
    let remaining=available,at=center;
    for(let i=1;i<=n;i++){
      const step=Math.min(gap,Math.max(floor,remaining-(n-i)*floor));
      at+=direction*step;remaining-=step;result[focus+direction*i]=at;
    }
  }
  return result;
}
// Up/down scrubbing remains usable even if a long column cannot be fully fanned.
export function spreadIndex(anchor,count,y,anchorY,minY,maxY){
  const delta=y-anchorY;
  const steps=delta<0?anchor:count-1-anchor;
  if(!steps)return anchor;
  const room=Math.max(1,delta<0?anchorY-minY:maxY-anchorY);
  const spacing=Math.max(1,Math.min(26,room/steps));
  return Math.max(0,Math.min(count-1,anchor+Math.round(delta/spacing)));
}

// Device screen dimensions (CSS pixels), not the browser viewport: browser
// toolbars, rotation and fullscreen must not switch a tablet to phone mode.
export function isTabletScreen(coarse,screenWidth,screenHeight){
  if(!coarse || !Number.isFinite(screenWidth) || !Number.isFinite(screenHeight))return false;
  const short=Math.min(screenWidth,screenHeight),long=Math.max(screenWidth,screenHeight);
  return short>=600 || (short>=500 && long/short<=1.65);
}
export function mobileIndexSize(width,tablet=false){
  return tablet?Math.max(14,Math.min(30,width*.27)):Math.max(13,Math.min(26,width*.25));
}

// Prefer rank visibility over the decorative edges of face-down cards.
// In a short viewport the last card becomes shallower, without changing its width.
export function mobileStackLayout(column,width,boardHeight,tablet=false){
  const w=Math.max(1,width), available=Math.max(0,boardHeight-3);
  const buried=column.slice(0,-1);
  const opens=buried.filter(c=>c.up).length, closed=buried.length-opens;
  const natural=w/.66;
  const nominalIndex=mobileIndexSize(w,tablet);
  const preferredOpen=tablet?Math.max(22,Math.min(56,w*.49)):Math.max(20,Math.min(36,w*.40));
  const preferredClosed=tablet?Math.max(5,Math.min(24,w*.22)):Math.max(3,Math.min(10,w*.12));
  const minimumClosed=1.6;
  const readableOpen=nominalIndex+3;
  const floorHeight=Math.min(natural,Math.max(w*.78,Math.min(50,available)));
  // Use the short-card form only in crowded columns.
  const height=Math.max(0,Math.min(available,natural,
    Math.max(floorHeight,available-opens*readableOpen-closed*minimumClosed)));
  const room=Math.max(0,available-height);
  let openGap=0,closedGap=0;
  if(opens){
    closedGap=closed?Math.max(0,Math.min(preferredClosed,Math.max(minimumClosed,(room-opens*readableOpen)/closed),room/closed)):0;
    openGap=Math.max(0,Math.min(preferredOpen,(room-closed*closedGap)/opens));
  }else if(closed)closedGap=Math.min(preferredClosed,room/closed);
  let y=0;
  const tops=[],indexSizes=[];
  column.forEach((card,i)=>{
    tops.push(y);
    indexSizes.push(i===column.length-1?nominalIndex:Math.max(1,Math.min(nominalIndex,openGap-2)));
    if(i<column.length-1)y+=card.up?openGap:closedGap;
  });
  return {height,tops,indexSizes,openGap,closedGap};
}

// Keep central suit artwork inside the clear band between the two corner
// indices. Short mobile cards use proportional pip sizes, never overlapping
// the rank or another pip merely because the card has been compressed.
export function mobileFaceGeometry(width,height,rank,tablet=false){
  const w=Math.max(1,width),h=Math.max(1,height);
  const nominalIndex=mobileIndexSize(w,tablet);
  const band=Math.min(h/2,nominalIndex+4);
  const innerHeight=Math.max(0,h-2*band-2);
  const innerWidth=Math.max(1,(w-2)*.90);
  const fraction=rank===1?.47:rank===10?.215:.26;
  const verticalFraction=rank===1?.88:rank===10?.20:.24;
  const size=Math.max(0,Math.min(innerWidth*fraction,innerHeight*verticalFraction));
  return {band,size,innerHeight,innerWidth};
}

// The foundation contains compact horizontal counters on Android. They are
// launch points only, not the dimensions of the falling playing cards.
export function victoryCardRect(source,reference,board){
  const width=Math.max(1,Math.min(reference.width,board.width,board.height*.66));
  const height=width/.66;
  const x=Math.max(board.left,Math.min(board.right-width,source.left+(source.width-width)/2));
  const y=source.top;
  return {x,y,left:x,top:y,width,height,right:x+width,bottom:y+height};
}
