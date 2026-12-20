// Display-only helpers. No mutation of the committed game state.
export const TEN_PIPS=Object.freeze([
  [32,26],[68,26],[50,34],[32,42],[68,42],
  [32,58],[68,58],[50,66],[32,74],[68,74]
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
